import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MATCHES, STARTING_MATCHES } from '../src/data/matches.ts';
import { auditLadder, ladderCandidates, feederKey } from '../src/ladder2027/ladder.ts';
import { buildSchedule, defaultDraws, verifySchedule } from '../src/ladder2027/schedule.ts';

const ids = n => Array.from({length: n}, (_, i) => i + 1);
const policy = {draws: defaultDraws(), saturdayFinals: 'sat-finals', sundayFinals: 'sun-finals', gapMinutes: 135};
const historicalSeeds = Object.values(MATCHES).flatMap(m => (m.teams ?? []).filter(Number.isInteger));

test('19-team recipe matches all historical input seats, successors and finals', () => {
    const [ladder] = ladderCandidates(historicalSeeds);
    const routes = Object.fromEntries(ladder.games.flatMap(g => g.inputs.map(f => [feederKey(f), g.id])));
    assert.equal(ladder.format, 'bdcc-2026');
    assert.equal(ladder.games.length, 36);
    assert.deepEqual(auditLadder(ladder).divisions, ['A','B','C','D','E']);
    for (const g of ladder.games) {
        const original = MATCHES[g.id];
        assert.ok(original, g.id);
        assert.equal(g.division, original.section);
        assert.deepEqual(g.inputs.filter(x => 'team' in x).map(x => x.team), (original.teams ?? []).filter(Number.isInteger));
        assert.equal(routes[g.id + ':win'] ?? (g.final ? g.division + '_WINNER' : 'OUT'), original.winNext);
        assert.equal(routes[g.id + ':loss'] ?? 'OUT', original.lossNext);
    }
    assert.deepEqual(Object.fromEntries(historicalSeeds.map(n => [n, routes['team:' + n]])), STARTING_MATCHES);
    assert.deepEqual(auditLadder(ladder).gamesByTeam.get(10), [3,4]);
});

test('replays all 36 official day/time and sheet assignments unchanged', () => {
    const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    const draws = new Map(), pins = {};
    for (const m of Object.values(MATCHES)) {
        const [hour, minute, suffix] = m.time.match(/^(\d+):(\d+) (AM|PM)$/).slice(1);
        const starts = days.indexOf(m.day) * 1440 + (Number(hour) % 12 + (suffix === 'PM' ? 12 : 0)) * 60 + Number(minute);
        const id = m.day + ' ' + m.time;
        draws.set(id, { id, starts, sheets: [1,2,3], tier: m.day === 'wednesday' ? 'wednesday' : 'regular' });
        pins[m.id] = {draw: id, sheet: Number(m.sheet)};
    }
    const built = buildSchedule(historicalSeeds, {
        draws: [...draws.values()], pins, saturdayFinals: 'saturday 1:30 PM', sundayFinals: 'sunday 1:00 PM', gapMinutes: 135
    });
    assert.ok(built.ok, JSON.stringify(built));
    assert.deepEqual(built.ice, pins);
    assert.equal(built.audit.min, 3);
    assert.equal(built.audit.max, 5);
    assert.ok(built.usedWednesday);
});

// Independently simulate complete brackets, checking that no team plays itself
// and that actual counts respect the bounds with different outcomes.
function play(ladder, variant) {
    const results = new Map(), counts = new Map(ladder.roster.map(n => [n,0]));
    let state = variant + 1;
    for (const g of ladder.games) {
        const pair = g.inputs.map(f => 'team' in f ? f.team : results.get(f.game)[f.result]);
        assert.notEqual(pair[0], pair[1], g.id);
        for (const team of pair) counts.set(team, counts.get(team) + 1);
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        const index = state >>> 31;
        results.set(g.id, {win: pair[index], loss: pair[1-index]});
    }
    for (const n of counts.values()) assert.ok(n >= 3 && n <= 6);
}

test('all roster sizes 2–33 generate certified ice schedules; test varied full outcomes', () => {
    for (let n=2; n<=33; n++) {
        const built = buildSchedule(ids(n), policy);
        assert.ok(built.ok, 'roster ' + n + ': ' + JSON.stringify(built));
        assert.ok(built.audit.min >= 3 && built.audit.max <= 6, 'roster ' + n);
        verifySchedule(built.ladder, policy.draws, built.ice, policy.gapMinutes);
        assert.deepEqual(buildSchedule(ids(n), policy).ice, built.ice);
        for (let trial=0; trial<32; trial++) play(built.ladder, trial);
    }
});

test('choose regular ice, then Wednesday, then opening overflow; closing blocks are absent', () => {
    const standard = buildSchedule(ids(20), policy), plus = buildSchedule(ids(22), policy);
    const large = buildSchedule(ids(25), policy);
    assert.equal(standard.usedWednesday, false);
    assert.deepEqual(standard.overflowDraws, []);
    assert.equal(plus.usedWednesday, true);
    assert.deepEqual(plus.overflowDraws, []);
    assert.deepEqual(large.overflowDraws.length, 2);
    assert.ok(policy.draws.some(x => x.id === 'sun-early'));
    assert.ok(!policy.draws.some(x => /awards|dinner/.test(x.id)));
    assert.equal(policy.draws.filter(x => x.tier !== 'overflow').length * 3, 42);
    assert.equal(policy.draws.length * 3, 60);
});

test('reports hard capacity, tested-format capacity, or search limit separately', () => {
    assert.equal(buildSchedule(ids(41), policy).reason, 'capacity');
    assert.equal(buildSchedule(ids(40), policy).reason, 'format-capacity');
    assert.equal(buildSchedule(ids(8), {...policy, searchLimit: 1}).reason, 'search-limit');
    assert.throws(() => buildSchedule([1,1], policy), /distinct/);
    assert.throws(() => buildSchedule([1], policy), /At least two/);
    assert.throws(() => buildSchedule(ids(4), {...policy, draws:[...policy.draws, policy.draws[0]]}), /Invalid ice/);
});

test('independent verifier catches a sheet collision and insufficient rest', () => {
    const built = buildSchedule(ids(19), policy);
    assert.throws(() => verifySchedule(built.ladder, policy.draws,
        {...built.ice, A1: built.ice.A2}, 135), /double-booked/);
    assert.throws(() => verifySchedule(built.ladder, policy.draws, built.ice, 5000), /Insufficient rest/);
});

test('organizer CLI returns machine-readable schedule and meaningful status for a fuller roster', () => {
    const run = spawnSync(process.execPath, ['scripts/build-ladder.mjs','24'], {encoding:'utf8'});
    assert.equal(run.status,0, run.stderr);
    const payload = JSON.parse(run.stdout);
    assert.equal(payload.ladder.roster.length,24);
    assert.equal(Object.keys(payload.ice).length,44);
    assert.ok(Object.hasOwn(payload.audit.gamesByTeam, '24'));
    const fail = spawnSync(process.execPath, ['scripts/build-ladder.mjs','40'], {encoding:'utf8'});
    assert.equal(fail.status,2);
    assert.equal(JSON.parse(fail.stdout).reason,'format-capacity');
});
