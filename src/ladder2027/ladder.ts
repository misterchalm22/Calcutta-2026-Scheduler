/** A feeder identifies one seat, not all teams that might eventually fill it. */
export type Feeder = { team: number } | { game: string; result: 'win' | 'loss' };
export type Game = { id: string; division: string; inputs: [Feeder, Feeder]; final: boolean };
export type Ladder = { format: 'bdcc-2026' | 'adaptive'; roster: number[]; games: Game[] };
type Seat = { from: Feeder; min: number; max: number };
type Pair = [Seat, Seat];

function engine(roster: number[], format: Ladder['format']) {
    const games: Game[] = [];
    const count = new Map<string, number>();
    const seeds = roster.map((team): Seat => ({ from: { team }, min: 0, max: 0 }));
    function game(division: string, a: Seat, b: Seat, final = false): Pair {
        const n = (count.get(division) ?? 0) + 1;
        if (!final) count.set(division, n);
        const id = final ? division + '_FINAL' : division + n;
        games.push({ id, division, inputs: [a.from, b.from], final });
        const output = (result: 'win' | 'loss'): Seat => ({
            from: { game: id, result }, min: 1 + Math.min(a.min, b.min),
            max: 1 + Math.max(a.max, b.max)
        });
        return [output('win'), output('loss')];
    }
    const round = (division: string, seats: Seat[]): Pair[] =>
        Array.from({ length: Math.floor(seats.length / 2) },
            (_, i) => game(division, seats[2 * i], seats[2 * i + 1]));
    const ladder = (): Ladder => ({ format, roster: [...roster], games });
    return { seeds, game, round, ladder };
}

/**
 * The observed BDCC five-division format. Encode the draw recipe, not the
 * MATCHES records, dates or team IDs. Input positions are the club's draw order
 * (the last seed receives the opening bye).
 */
function heritage(roster: number[]): Ladder {
    const { seeds, game, round, ladder } = engine(roster, 'bdcc-2026');
    const opening = round('A', seeds);
    const qualifier = game('A', seeds[18], opening[0][0]);
    const second = round('A', opening.slice(1).map(pair => pair[0]));
    const entry = [qualifier[0], ...second.map(pair => pair[0])];
    const aQuarter = game('A', entry[0], entry[1]);
    const aLeft = game('A', entry[2], aQuarter[0]);
    const aRight = game('A', entry[3], entry[4]);
    game('A', aLeft[0], aRight[0], true);
    const bSemi = game('B', aQuarter[1], aRight[1]);
    game('B', aLeft[1], bSemi[0], true);
    const c = round('C', second.map(pair => pair[1]));
    game('C', c[0][0], c[1][0], true);
    const dSeeds = [...opening.map(pair => pair[1]), qualifier[1]];
    const d = round('D', [...dSeeds.slice(-2), ...dSeeds.slice(0, -2)]);
    const dQuarter = game('D', d[1][0], d[2][0]);
    const dLeft = game('D', d[0][0], dQuarter[0]);
    const dRight = game('D', d[3][0], d[4][0]);
    game('D', dLeft[0], dRight[0], true);
    const ePlayIn = game('E', d[3][1], d[4][1]);
    const eLeft = game('E', d[1][1], d[2][1]);
    const eRight = game('E', d[0][1], ePlayIn[0]);
    game('E', eLeft[0], eRight[0], true);
    return ladder();
}

/**
 * Two outcome rounds produce WW/WL/LW/LL groups. Adjacent groups can
 * combine; lowest-game entrants get the deeper paths and placement games.
 */
function adaptive(roster: number[], mask: number, split = 0): Ladder | null {
    const { seeds, game, round, ladder } = engine(roster, 'adaptive');
    if (seeds.length === 2) {
        const one = game('A', seeds[0], seeds[1]);
        const two = game('A', ...one);
        game('A', ...two, true);
        return ladder();
    }
    if (seeds.length === 3) {
        const one = game('A', seeds[0], seeds[1]);
        const two = game('A', one[0], seeds[2]);
        const three = game('A', one[1], two[1]);
        const four = game('A', two[0], three[0]);
        const five = game('A', three[1], four[1]);
        game('A', four[0], five[0], true);
        return ladder();
    }
    const first = round('A', seeds);
    const upper = first.map(p => p[0]);
    const lower = first.map(p => p[1]);
    if (seeds.length % 2) upper.unshift(seeds[seeds.length - 1]);
    const up = round('A', upper), down = round('Q', lower);
    const groups = [up.map(p => p[0]), up.map(p => p[1]),
        down.map(p => p[0]), down.map(p => p[1])];
    if (upper.length % 2) groups[0].push(upper[upper.length - 1]);
    if (lower.length % 2) groups[2].push(lower[lower.length - 1]);
    const connectedPools: Seat[][] = [[]];
    groups.forEach((group, i) => {
        if (i > 0 && (mask & (1 << (i - 1)))) connectedPools.push([]);
        connectedPools[connectedPools.length - 1].push(...group);
    });
    if (split >= (1 << connectedPools.length)) return null;
    const pools: Seat[][] = [];
    for (const [i, pool] of connectedPools.entries()) {
        if (!(split & (1 << i))) pools.push(pool);
        else {
            if (pool.length < 8) return null;
            // Split a substantial outcome pool into two parallel flights
            // with no fewer than four entrants each.
            pools.push(pool.filter((_, j) => j % 2 === 0), pool.filter((_, j) => j % 2 !== 0));
        }
    }
    if (pools.length > 6 || pools.some(p => p.length < 2)) return null;
    const placement: Seat[] = [], reserves: Seat[] = [];
    const finals: { division: string; pair: Pair }[] = [];
    pools.forEach((pool, i) => {
        const division = String.fromCharCode(65 + i);
        const active = [...pool];
        while (active.length > 2) {
            // A team with a bye and less curling needs to play first.
            active.sort((a, b) => a.min - b.min || a.max - b.max);
            const [a, b] = active.splice(0, 2);
            const [winner, loser] = game(division, a, b);
            (loser.min < 3 ? placement : reserves).push(loser);
            active.push(winner);
        }
        finals.push({division, pair: [active[0], active[1]]});
    });
    if (finals.some(f => f.pair.some(s => s.min < 2))) return null;
    // All entrants at this point have played at least two games if they
    // need a placement. Consuming a feeder once rules out duplicate teams.
    while (placement.length > 0) {
        const a = placement.shift()!;
        const b = placement.shift() ?? reserves.sort((x, y) => x.max - y.max).shift();
        if (!b || Math.min(a.min, b.min) < 2) return null;
        game('P', a, b);
    }
    for (const {division, pair} of finals) game(division, ...pair, true);
    return ladder();
}

/** Enumerate every possible finish for each starting seed, without expanding all tournament outcomes. */
export function auditLadder(ladder: Ladder) {
    const routes = new Map<string, string>();
    for (const g of ladder.games) for (const input of g.inputs) {
        const key = feederKey(input);
        if (routes.has(key)) throw new Error('Feeder used twice: ' + key);
        routes.set(key, g.id);
    }
    const positions = new Map(ladder.games.map((g, i) => [g.id, i]));
    if (positions.size !== ladder.games.length) throw new Error('Duplicate game ID');
    const roster = new Set(ladder.roster);
    if (roster.size !== ladder.roster.length) throw new Error('Duplicate roster IDs');
    for (const g of ladder.games) for (const input of g.inputs) {
        if ('team' in input && !roster.has(input.team)) throw new Error('Unknown team');
        if ('game' in input && !(Number(positions.get(input.game)) < positions.get(g.id)!))
            throw new Error('Invalid or cyclic feeder: ' + input.game);
    }
    const lengths = new Map<string, Set<number>>();
    function endings(id: string | undefined): Set<number> {
        if (!id) return new Set([0]);
        const saved = lengths.get(id);
        if (saved) return saved;
        const result = new Set<number>();
        for (const outcome of ['win', 'loss'] as const) {
            for (const n of endings(routes.get(feederKey({ game: id, result: outcome })))) result.add(n + 1);
        }
        lengths.set(id, result);
        return result;
    }
    const gamesByTeam = new Map(ladder.roster.map(team =>
        [team, [...endings(routes.get(feederKey({team})))].sort((a,b) => a-b)]));
    const all = [...gamesByTeam.values()].flat();
    return {
        gamesByTeam, min: Math.min(...all), max: Math.max(...all),
        divisions: ladder.games.filter(g => g.final).map(g => g.division)
    };
}

export const feederKey = (input: Feeder) =>
    'team' in input ? 'team:' + input.team : input.game + ':' + input.result;

/** Generate alternatives for the scheduler; 19 always preserves the observed ladder. */
export function ladderCandidates(roster: readonly number[], maxGames = 6): Ladder[] {
    if (roster.length < 2 || new Set(roster).size !== roster.length ||
        roster.some(team => !Number.isSafeInteger(team))) {
        throw new Error('At least two distinct integer team IDs are required.');
    }
    const copy = [...roster];
    const candidates = copy.length === 19 ? [heritage(copy)] :
        [7, 6, 5, 3, 4, 2, 1, 0].flatMap(mask => {
            const splits = copy.length < 29 ? 1 : 16;
            return Array.from({length: splits}, (_, split) => adaptive(copy, mask, split));
        });
    return candidates.filter((item): item is Ladder => {
        if (item === null) return false;
        const audit = auditLadder(item);
        return audit.min >= 3 && audit.max <= maxGames;
    }).filter((item, i, all) =>
        all.findIndex(x => JSON.stringify(x.games) === JSON.stringify(item.games)) === i);
}
