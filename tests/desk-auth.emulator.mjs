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
    const draft={owner:convenor.uid,revision:0,title:'Test Calcutta',date:'2027-01-25',ice:{...defaultIce(),draws:defaultDraws()}};
    await assert.rejects(setDoc(draftDoc(skip.db),{...draft,owner:skip.uid}),expectedDenial);
    await setDoc(draftDoc(convenor.db),draft);
    await assert.rejects(getDoc(draftDoc(guest.db)),expectedDenial);
    await assert.rejects(getDoc(draftDoc(skip.db)),expectedDenial);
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
    await assert.rejects(getDocs(roster(skip.db)),expectedDenial);
    await assert.rejects(getDoc(teamDoc(skip.db,2)),expectedDenial);
    await assert.rejects(getDoc(teamDoc(guest.db)),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db,2),{name:'No'}),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db),{skipEmail:other.email}),expectedDenial);
    await assert.rejects(updateDoc(teamDoc(skip.db),{seed:2}),expectedDenial);
    await updateDoc(teamDoc(skip.db),{name:'Renamed by skip',players:['Private player','','','']});
    teams[0]=(await getDoc(teamDoc(convenor.db))).data();
    show('skip may read/write own roster only; public cannot read any private roster');
    const pub=publicDraft({...draft,revision:1},teams,1);
    await assert.rejects(setDoc(drawDoc(skip.db),{...pub,publishedAt:serverTimestamp()}),expectedDenial);
    const batch=writeBatch(convenor.db);
    batch.set(drawDoc(convenor.db),{...pub,publishedAt:serverTimestamp()});
    batch.set(scoreDoc(convenor.db),{version:1,results:{}});
    await batch.commit();
    const publicSnap = (await getDoc(drawDoc(guest.db))).data();
    assert.equal(publicSnap.games.length,44);
    assert.equal(publicSnap.teams[0].name,'Renamed by skip');
    assert.ok(!JSON.stringify(publicSnap).includes('@'));
    assert.ok(!JSON.stringify(publicSnap).includes('Private'));
    show('atomic convenor publication is guest-readable and omits private data');
    const id=pub.games[0].id;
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
    assert.ok(scheduleForTeam(computed,1).some(q=>q.confirmed));
    show('official score reaches a live anonymous client and promotes the winning team');
} finally {
    await Promise.all(clients.map(async ({app,db})=>{await terminate(db);await deleteApp(app);}));
}
