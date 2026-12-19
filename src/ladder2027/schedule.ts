import { ladderCandidates, auditLadder } from './ladder.ts';
import type { Ladder } from './ladder.ts';

export type Draw = { id: string; starts: number; sheets: number[]; tier: 'regular' | 'wednesday' | 'overflow' };
export type Ice = { draw: string; sheet: number };
export type ScheduleOptions = {
    /** Minutes from a shared origin, with no business in the scheduler on other dates/times. */
    draws: readonly Draw[];
    saturdayFinals: string;
    sundayFinals: string;
    /** Minimum start-to-start gap, including the earlier game's duration. */
    gapMinutes: number;
    /** Actual sheet occupancy; defaults to the lesser of two hours and the required start gap. */
    gameMinutes?: number;
    pins?: Readonly<Record<string, Ice>>;
    allowSevenWithOverflow?: boolean;
    searchLimit?: number;
};

const day = 1440;
const at = (hours: number, minutes = 0) => hours * 60 + minutes;
function draw(id: string, date: number, time: number, tier: Draw['tier'] = 'regular'): Draw {
    return { id, starts: date * day + time, tier, sheets: [1, 2, 3] };
}
/** Proposed organizer template. Day 0 is the Monday start, not an ice booking. */
export function defaultDraws(): Draw[] {
    return [
        ...[-2, -1].flatMap((d, i) => [at(9), at(12), at(15)].map((time, j) =>
            draw('opening-' + i + '-' + j, d, time, 'overflow'))),
        ...['mon', 'tue', 'wed', 'thu', 'fri'].flatMap((id, i) => [
            draw(id + '-early', i, at(18, 45), i === 2 ? 'wednesday' : 'regular'),
            draw(id + '-late', i, at(21), i === 2 ? 'wednesday' : 'regular')]),
        draw('sat-early', 5, at(11)), draw('sat-finals', 5, at(13, 30)),
        draw('sun-early', 6, at(8, 30)), draw('sun-finals', 6, at(13))
    ];
}

export function verifySchedule(ladder: Ladder, draws: readonly Draw[], ice: Readonly<Record<string, Ice>>, gapMinutes: number,
    gameMinutes = Math.min(120, gapMinutes)) {
    const slots = new Map(draws.map(d => [d.id, d]));
    const occupied = new Set<string>();
    const startsBySheet = new Map<number, number[]>();
    if (Object.keys(ice).length !== ladder.games.length) throw new Error('Schedule has missing or extra games.');
    for (const g of ladder.games) {
        if (!Object.prototype.hasOwnProperty.call(ice, g.id)) throw new Error('Missing game ' + g.id);
        const placement = ice[g.id];
        const current = slots.get(placement.draw);
        const key = placement.draw + ':' + placement.sheet;
        if (!current?.sheets.includes(placement.sheet) || occupied.has(key)) {
            throw new Error('Unavailable or double-booked ice at ' + g.id);
        }
        occupied.add(key);
        const starts = startsBySheet.get(placement.sheet) ?? [];
        starts.push(current.starts);
        startsBySheet.set(placement.sheet, starts);
        for (const feeder of g.inputs) if ('game' in feeder) {
            const previous = slots.get(ice[feeder.game]?.draw);
            if (!previous || current.starts - previous.starts < gapMinutes) {
                throw new Error('Insufficient rest between ' + feeder.game + ' and ' + g.id);
            }
        }
    }
    for (const starts of startsBySheet.values()) {
        starts.sort((a,b) => a-b);
        if (starts.some((start, i) => i > 0 && start - starts[i-1] < gameMinutes))
            throw new Error('Overlapping games on the same sheet.');
    }
}

function trySchedule(ladder: Ladder, draws: Draw[], options: ScheduleOptions, overflowCap: number) {
    const pins: Record<string, Ice> = { ...options.pins };
    const gameIds = new Set(ladder.games.map(g => g.id));
    if (Object.keys(pins).some(id => !gameIds.has(id))) return { ice: null, limited: false };
    const finals = ladder.games.filter(g => g.final);
    const saturday = draws.find(d => d.id === options.saturdayFinals);
    const sunday = draws.find(d => d.id === options.sundayFinals);
    if ((saturday?.sheets.length ?? 0) + (sunday?.sheets.length ?? 0) < finals.length) {
        return { ice: null, limited: false };
    }

    const assigned = new Map<string, Ice>();
    const available = new Map(draws.map(draw => [draw.id, new Set(draw.sheets)]));
    const byDraw = new Map(draws.map(draw => [draw.id, draw]));
    const children = new Map(ladder.games.map(game => [game.id, [] as string[]]));
    for (const game of ladder.games) for (const f of game.inputs)
        if ('game' in f) children.get(f.game)!.push(game.id);

    const fixedDraw = new Map<string, string>();
    const order = ladder.format === 'bdcc-2026' ? ['A','B','E','C','D'] : finals.map(g => g.division);
    order.forEach((division, i) => {
        const id = division + '_FINAL';
        fixedDraw.set(id, i < (sunday?.sheets.length ?? 0) ? options.sundayFinals : options.saturdayFinals);
    });
    for (const [id, pin] of Object.entries(pins)) {
        if (fixedDraw.has(id) && fixedDraw.get(id) !== pin.draw) return { ice: null, limited: false };
        fixedDraw.set(id, pin.draw);
        if (!available.get(pin.draw)?.delete(pin.sheet)) return { ice: null, limited: false };
    }

    const levels = new Map<string, number>();
    for (const g of ladder.games) {
        levels.set(g.id, Math.max(0, ...g.inputs.map(f => 'game' in f ? 1 + levels.get(f.game)! : 0)));
    }
    const earliestReachable = [draws[0]?.starts ?? Infinity];
    const maxDepth = Math.max(...levels.values());
    for (let i = 1; i <= maxDepth; i++) {
        earliestReachable.push(draws.find(d => d.starts >= earliestReachable[i - 1] + options.gapMinutes)?.starts ?? Infinity);
    }

    const usedOverflow = new Map<string, number>();
    let nodes = 0, limited = false;
    function backfill(): boolean {
        if (assigned.size === ladder.games.length) return true;
        if (++nodes > (options.searchLimit ?? 20_000)) { limited = true; return false; }
        const stack = [];
        for (const g of ladder.games) {
            if (assigned.has(g.id)) continue;
            const next = children.get(g.id)!;
            if (!next.every(id => assigned.has(id))) continue;
            const deadline = Math.min(Infinity, ...next.map(id => byDraw.get(assigned.get(id)!.draw)!.starts - options.gapMinutes));
            const fixed = fixedDraw.get(g.id);
            const pin = pins[g.id];
            const choices = draws.filter(d => (!fixed || fixed === d.id) &&
                d.starts <= deadline && d.starts >= earliestReachable[levels.get(g.id)!] &&
                (pin || available.get(d.id)!.size) &&
                (d.tier !== 'overflow' || usedOverflow.has(d.id) || usedOverflow.size < overflowCap))
                .sort((a,b) => rank(a) - rank(b) || b.starts - a.starts);
            if (!choices.length) return false;
            stack.push({g, choices, deadline});
        }
        stack.sort((a,b) => Number(b.g.final) - Number(a.g.final) ||
            a.choices.length - b.choices.length || a.deadline - b.deadline ||
            levels.get(b.g.id)! - levels.get(a.g.id)!);
        const pick = stack[0];
        if (!pick) return false;
        for (const d of pick.choices) {
            const free = available.get(d.id)!;
            const pin = pins[pick.g.id];
            const sheet = pin?.sheet ?? Math.min(...free);
            if (!pin) free.delete(sheet);
            assigned.set(pick.g.id, {draw: d.id, sheet});
            const previous = usedOverflow.get(d.id) ?? 0;
            if (d.tier === 'overflow') usedOverflow.set(d.id, previous + 1);
            if (backfill()) return true;
            if (!pin) free.add(sheet);
            assigned.delete(pick.g.id);
            if (d.tier === 'overflow') {
                if (previous) usedOverflow.set(d.id, previous); else usedOverflow.delete(d.id);
            }
            if (limited) return false;
        }
        return false;
    }
    function rank(d: Draw) {
        return d.tier === 'regular' ? 0 : d.tier === 'wednesday' ? 1 : usedOverflow.has(d.id) ? 2 : 3;
    }
    return { ice: backfill() ? Object.fromEntries(assigned) : null, limited };
}

/** Search the preferred ladder shapes before extending into less desirable ice. */
export function buildSchedule(roster: readonly number[], options: ScheduleOptions) {
    const draws = [...options.draws].sort((a,b) => a.starts - b.starts);
    const gameMinutes = options.gameMinutes ?? Math.min(120, options.gapMinutes);
    if (!Number.isFinite(gameMinutes) || gameMinutes <= 0 || gameMinutes > options.gapMinutes ||
        !Number.isFinite(options.gapMinutes) || options.gapMinutes <= 0 ||
        new Set(draws.map(d => d.id)).size !== draws.length ||
        new Set(draws.map(d => d.starts)).size !== draws.length ||
        options.sundayFinals === options.saturdayFinals ||
        draws.some(d => !Number.isFinite(d.starts) || d.sheets.length > 3 || !d.sheets.length ||
            new Set(d.sheets).size !== d.sheets.length ||
            d.sheets.some(sheet => ![1,2,3].includes(sheet)) ||
            draws.some(other => other !== d && Math.abs(other.starts - d.starts) < gameMinutes &&
                d.sheets.some(sheet => other.sheets.includes(sheet))))) throw new Error('Invalid ice configuration.');
    const regular = draws.filter(d => d.tier === 'regular');
    const main = draws.filter(d => d.tier !== 'overflow');
    const extras = draws.filter(d => d.tier === 'overflow');
    const capacity = (group: Draw[]) => group.reduce((slots, d) => slots + d.sheets.length, 0);
    const minimum = Math.ceil(roster.length * 3 / 2);
    const best = (items: Ladder[]) => items.sort((a,b) => a.games.length - b.games.length);
    const six = best(ladderCandidates(roster));
    const seven = options.allowSevenWithOverflow && extras.length ?
        best(ladderCandidates(roster, 7).filter(l => auditLadder(l).max === 7)) : [];
    const base = { minimum, slots: capacity(draws), shortestCandidate: Math.min(Infinity, ...six.concat(seven).map(l => l.games.length)) };
    if (minimum > base.slots) return { ok: false as const, reason: 'capacity' as const, ...base };

    let limited = false;
    function find(group: Draw[], overflowCap: number, candidates: Ladder[]) {
        const usable = capacity(group.filter(d => d.tier !== 'overflow')) +
            group.filter(d => d.tier === 'overflow').sort((a,b) => b.sheets.length - a.sheets.length)
                .slice(0, overflowCap).reduce((n,d) => n + d.sheets.length, 0);
        for (const ladder of candidates) {
            if (ladder.games.length > usable) continue;
            const attempt = trySchedule(ladder, group, options, overflowCap);
            limited ||= attempt.limited;
            if (!attempt.ice) continue;
            verifySchedule(ladder, draws, attempt.ice, options.gapMinutes, gameMinutes);
            const used = new Set(Object.values(attempt.ice).map(x => x.draw));
            const overflowDraws = extras.filter(d => used.has(d.id)).map(d => d.id);
            if (candidates === seven && !overflowDraws.length) continue;
            return {
                ok: true as const, ladder, ice: attempt.ice, audit: auditLadder(ladder), overflowDraws,
                usedWednesday: draws.some(d => d.tier === 'wednesday' && used.has(d.id)),
                preferenceSearchLimited: limited
            };
        }
        return null;
    }
    const withinWeek = find(regular, 0, six) ?? find(main, 0, six);
    if (withinWeek) return withinWeek;
    for (const candidates of [six, seven]) {
        if (!candidates.length) continue;
        for (let count = 1; count <= extras.length; count++) {
            const found = find(draws, count, candidates);
            if (found) return found;
        }
    }
    return { ok: false as const, reason: limited ? 'search-limit' as const :
        base.shortestCandidate > base.slots ? 'format-capacity' as const : 'no-tested-format-fits' as const, ...base };
}
