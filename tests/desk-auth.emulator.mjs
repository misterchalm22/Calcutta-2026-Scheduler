import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, signInWithCredential, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, getDocs, collection, where,
    query, updateDoc, serverTimestamp, writeBatch, terminate, onSnapshot } from 'firebase/firestore';
import { defaultIce, publicDraft, changeResult, resolveGames, scheduleForTeam } from '../src/ladder2027/desk.ts';
import { defaultDraws } from '../src/ladder2027/schedule.ts';

const projectId = 'demo-calcutta-2027';
const settings = {apiKey:'fake-key',authDomain:projectId+'.firebaseapp.com',projectId};
const clients = [];
const expectedDenial = {code:'permission-denied'};
const sample = 'roles-' + Date.now();
const show = name => console.log('PASS '+name);
async function client(name) {
    const app=initializeApp(settings,name), auth=getAuth(app), db=getFirestore(app);
    clients.push({app,auth,db});
    connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
    connectFirestoreEmulator(db,'127.0.0.1',8080);
    if(name==='guest') return {db};
    const email=name+'@example.test';
    const login=await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({
        sub:name+'-g', email, email_verified:true, name
    })));
    assert.equal(login.user.emailVerified,true);
    return {db,uid:login.user.uid,email};
}
const draftDoc = db => doc(db,'calcuttaDrafts',sample);
const roster = db => collection(draftDoc(db),'teams');
const teamDoc = (db,n=1) => doc(roster(db),String(n));
const drawDoc = db => doc(db,'calcuttaPublished',sample);
const scoreDoc = db => doc(db,'calcuttaScores',sample);

try {
    const [convenor,skip,other,guest] = await Promise.all(['convenor','skip','other','guest'].map(client));
    // Bootstrap only on the loopback emulator, with its fake admin identity.
    const rolesURL='http://127.0.0.1:8080/v1/projects/'+projectId+'/databases/(default)/documents/calcuttaConvenors/';
    const marker = await fetch(rolesURL+convenor.uid,{method:'PATCH',
        headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
        body:JSON.stringify({fields:{fixture:{booleanValue:true}}})});
    assert.ok(marker.ok,await marker.text());
    await assert.rejects(setDoc(doc(other.db,'calcuttaConvenors',other.uid),{fixture:true}),expectedDenial);
    assert.equal((await getDoc(doc(convenor.db,'calcuttaConvenors',convenor.uid))).exists(),true);
    const draft={owner:convenor.uid,revision:0,title:'Test Calcutta',date:'2027-01-25',ice:{...defaultIce(),draws:defaultDraws(),gameMinutes:110}};
    await assert.rejects(setDoc(draftDoc(skip.db),{...draft,owner:skip.uid}),expectedDenial);
    await setDoc(draftDoc(convenor.db),draft);
    await assert.rejects(getDoc(draftDoc(guest.db)),expectedDenial);
    await assert.rejects(getDoc(draftDoc(skip.db)),expectedDenial);
    assert.equal((await getDoc(drawDoc(guest.db))).exists(),false);
    await assert.rejects(getDoc(scoreDoc(guest.db)),expectedDenial);
    show('only a bootstrapped convenor may create and read a private draft');
    const teams=Array.from({length:24},(_,i)=>({seed:i+1,skipName:'Private skip '+i,
        skipEmail:i===0?skip.email:i===1?other.email:'other'+i+'@example.test',
        name:'Team '+(i+1),players:['','','','']}));
    const seed=writeBatch(convenor.db);
    for(const team of teams) seed.set(teamDoc(convenor.db,team.seed),team);
    seed.update(draftDoc(convenor.db),{revision:1});
    await seed.commit();
    const own=await getDocs(query(roster(skip.db),where('skipEmail','==',skip.email)));
    assert.deepEqual(own.docs.map(q=>q.id),['1']);
    const otherOwn=await getDocs(query(roster(other.db),where('skipEmail','==',other.email)));
    assert.deepEqual(otherOwn.docs.map(q=>q.id),['2']);
    await assert.rejects(getDocs(roster(skip.db)),expectedDenial);
    await assert.rejects(getDoc(teamDoc(skip.db,2)),expectedDenial);
    await assert.rejects(getDoc(teamDoc(guest.db)),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db,2),{name:'No'}),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db),{skipEmail:other.email}),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db),{seed:2}),expectedDenial);
    await updateDoc(teamDoc(skip.db),{name:'Renamed by skip',players:['Private player','','','']});
    await assert.rejects(updateDoc(teamDoc(other.db),{name:'No'}),expectedDenial);
    await updateDoc(teamDoc(other.db,2),{name:'Renamed by second skip',players:['Private second player','','','']});
    teams[0]=(await getDoc(teamDoc(convenor.db))).data();
    teams[1]=(await getDoc(teamDoc(convenor.db,2))).data();
    assert.equal(teams[0].players[0],'Private player');
    assert.equal(teams[1].players[0],'Private second player');
    show('skip may read/write own roster only; public cannot read any private roster');
    const pub=publicDraft({...draft,revision:1},teams,1);
    await assert.rejects(setDoc(drawDoc(skip.db),{...pub,publishedAt:serverTimestamp()}),expectedDenial);
    await assert.rejects(setDoc(drawDoc(convenor.db),{...pub,gameMinutes:0,publishedAt:serverTimestamp()}),expectedDenial);
    await assert.rejects(setDoc(drawDoc(convenor.db),{...pub,gameMinutes:110.5,publishedAt:serverTimestamp()}),expectedDenial);
    const {gameMinutes: omittedDuration, ...olderSnapshot}=pub;
    assert.equal(omittedDuration,110);
    await setDoc(drawDoc(convenor.db),{...olderSnapshot,publishedAt:serverTimestamp()});
    assert.equal((await getDoc(drawDoc(guest.db))).data().gameMinutes,undefined);
    const batch=writeBatch(convenor.db);
    batch.set(drawDoc(convenor.db),{...pub,publishedAt:serverTimestamp()});
    batch.set(scoreDoc(convenor.db),{version:1,results:{}});
    await batch.commit();
    const publicSnap = (await getDoc(drawDoc(guest.db))).data();
    assert.equal(publicSnap.games.length,44);
    assert.equal(publicSnap.gameMinutes,110);
    assert.equal(publicSnap.teams[0].name,'Renamed by skip');
    assert.equal(publicSnap.teams[1].name,'Renamed by second skip');
    const initial = resolveGames(publicSnap.games,(await getDoc(scoreDoc(guest.db))).data().results);
    const before = scheduleForTeam(initial,1);
    const beforeOther = scheduleForTeam(initial,2);
    assert.ok(before.some(row=>row.confirmed));
    assert.ok(before.some(row=>!row.confirmed && row.routes.some(r=>Object.keys(r.conditions).length)));
    assert.ok(beforeOther.some(row=>row.confirmed) && beforeOther.some(row=>!row.confirmed));
    show('before scoring, both skips have confirmed games and possible paths on the guest schedule');
    assert.ok(!JSON.stringify(publicSnap).includes('@'));
    assert.ok(!JSON.stringify(publicSnap).includes('Private'));
    show('atomic convenor publication is guest-readable and omits private data');
    const id=pub.games[0].id;
    assert.throws(()=>changeResult(pub,{},id,{winner:2,scores:[9,4]}), /invalidScore/);
    assert.throws(()=>changeResult(pub,{},pub.games.find(g=>g.final).id,{winner:1}), /unconfirmedGame/);
    const next=changeResult(pub,{},id,{winner:1,scores:[9,4]});
    await assert.rejects(setDoc(scoreDoc(skip.db),{version:1,results:next}),expectedDenial);
    await assert.rejects(setDoc(scoreDoc(guest.db),{version:1,results:next}),expectedDenial);
    await assert.rejects(setDoc(scoreDoc(convenor.db),{version:2,results:next}),expectedDenial);
    let stop;
    const live = new Promise((resolve,reject)=>{
        stop=onSnapshot(scoreDoc(guest.db),snapshot=>{
            const results=snapshot.data()?.results;
            if(results?.[id]) resolve(results);
        },reject);
    });
    await setDoc(scoreDoc(convenor.db),{version:1,results:next});
    const publicResults=await Promise.race([live,delay(8000).then(()=>{throw Error('Publication listener timed out')})]);
    stop?.();
    const computed=resolveGames(publicSnap.games,publicResults);
    assert.equal(computed[0].result.winner,1);
    const after = scheduleForTeam(computed,1);
    const afterOther = scheduleForTeam(computed,2);
    assert.ok(after.length<before.length);
    assert.ok(afterOther.length<beforeOther.length);
    const winNext=computed.find(g=>g.game.inputs.some(f=>f.game===id && f.result==='win'));
    const lossNext=computed.find(g=>g.game.inputs.some(f=>f.game===id && f.result==='loss'));
    assert.ok(winNext.teams.includes(1));
    assert.ok(lossNext.teams.includes(2));
    assert.ok(after.find(q=>q.game.id===winNext.game.id).confirmed);
    assert.ok(afterOther.find(q=>q.game.id===lossNext.game.id).confirmed);
    show('official score reaches anonymous clients, advances both teams, and prunes impossible paths');
    const feeder = winNext.game.inputs.find(f=>f.game!==id && 'game' in f);
    assert.ok(feeder);
    const otherGame = computed.find(g=>g.game.id===feeder.game);
    assert.ok(otherGame.teams.every(t=>t!==null));
    const ready=changeResult(pub,publicResults,otherGame.game.id,{winner:otherGame.teams[0]});
    const completed=changeResult(pub,ready,winNext.game.id,{winner:1});
    await setDoc(scoreDoc(convenor.db),{version:1,results:completed});
    assert.ok((await getDoc(scoreDoc(guest.db))).data().results[winNext.game.id]);
    assert.throws(()=>changeResult(pub,completed,id,null),/downstreamResult/);
    const corrected=changeResult(pub,changeResult(pub,completed,winNext.game.id,null),id,null);
    await setDoc(scoreDoc(convenor.db),{version:1,results:corrected});
    const reconciled=resolveGames(publicSnap.games,(await getDoc(scoreDoc(guest.db))).data().results);
    assert.ok(!reconciled.find(g=>g.game.id===id).result);
    assert.ok(scheduleForTeam(reconciled,1).find(q=>q.game.id===winNext.game.id && !q.confirmed));
    show('reject unsafe result corrections; clear downstream first to restore possible paths');
} finally {
    await Promise.all(clients.map(async ({app,db})=>{await terminate(db);await deleteApp(app);}));
}
