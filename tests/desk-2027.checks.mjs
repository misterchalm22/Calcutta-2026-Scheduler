import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultIce, publicDraft, resolveGames, scheduleForTeam, changeResult } from '../src/ladder2027/desk.ts';
import { defaultDraws } from '../src/ladder2027/schedule.ts';

const roster = n => Array.from({length:n},(_,i)=>({
    seed:i+1,name:'Team '+(i+1),skipName:'Private Skip '+(i+1),
    skipEmail:'private'+(i+1)+'@example.test',players:['private player','','','']
}));
const example = {owner:'private-owner',revision:0,title:'Calcutta 2027',date:'2027-01-25',
    ice:{...defaultIce(),draws:defaultDraws()}};
test('24-team public snapshot has no private identities or owner ID',()=>{
    const pub=publicDraft(example,roster(24),1);
    assert.equal(pub.games.length,44);
    assert.equal(pub.teams.length,24);
    assert.ok(!JSON.stringify(pub).includes('private'));
    assert.ok(!JSON.stringify(pub).includes('@'));
    assert.ok(Object.values(pub.ice).length===44);
});
test('19 and 24 work; overflow has to be opened explicitly',()=>{
    assert.equal(publicDraft({...example,ice:defaultIce()},roster(19),1).games.length,36);
    assert.throws(()=>publicDraft({...example,ice:defaultIce()},roster(24),1), /format-capacity/);
});
test('score propagates winner and loser, pruning impossible schedule paths',()=>{
    const pub=publicDraft(example,roster(24),1);
    const opening=pub.games[0];
    assert.deepEqual(opening.inputs,[{team:1},{team:2}]);
    const original=scheduleForTeam(resolveGames(pub.games),1);
    assert.ok(original.some(e=>!e.confirmed));
    assert.ok(original.find(e=>e.game.id===opening.id)?.confirmed);
    const next=changeResult(pub,{},opening.id,{winner:1,scores:[8,4]});
    const decided=resolveGames(pub.games,next);
    assert.equal(decided[0].result?.winner,1);
    for(const row of decided) for(const [j,input] of row.game.inputs.entries()) {
        if(input.game===opening.id) assert.equal(row.teams[j],input.result==='win'?1:2);
    }
    assert.ok(scheduleForTeam(decided,1).length<original.length);
    assert.throws(()=>changeResult(pub,next,opening.id,{winner:1,scores:[4,8]}),/invalidScore/);
});
test('corrections cannot silently rewrite a completed downstream result',()=>{
    const pub=publicDraft(example,roster(8),1);
    let scores={}; let downstream;
    for(const row of resolveGames(pub.games)) {
        if(row.teams.every(t=>t!==null)) scores=changeResult(pub,scores,row.game.id,{winner:row.teams[0]});
    }
    downstream=resolveGames(pub.games,scores).find(row=>!row.result&&row.teams.every(t=>t!==null));
    assert.ok(downstream);
    scores=changeResult(pub,scores,downstream.game.id,{winner:downstream.teams[0]});
    const parent=downstream.game.inputs.find(q=>'game' in q).game;
    assert.throws(()=>changeResult(pub,scores,parent,null),/downstreamResult/);
    const cleared=changeResult(pub,scores,downstream.game.id,null);
    assert.doesNotThrow(()=>changeResult(pub,cleared,parent,null));
});
