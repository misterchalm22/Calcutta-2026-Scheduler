import type { Feeder, Game, Ladder } from './ladder.ts';
import { buildSchedule, defaultDraws, verifySchedule } from './schedule.ts';
import type { Draw, Ice } from './schedule.ts';

export type IceSettings = { draws: Draw[]; saturdayFinals: string; sundayFinals: string; gameMinutes: number; gapMinutes: number; allowSevenWithOverflow: boolean };
export const defaultIce = (): IceSettings => ({
    draws: defaultDraws().filter(d => d.tier !== 'overflow'), saturdayFinals: 'sat-finals',
    sundayFinals: 'sun-finals', gameMinutes: 120, gapMinutes: 135, allowSevenWithOverflow: false,
});
export type Draft = { owner: string; revision: number; title: string; date: string; ice: IceSettings };
export type Team = { seed: number; skipEmail: string; skipName: string; name: string; players: [string, string, string, string] };
export type PublicTeam = Pick<Team, 'seed' | 'name'>;
export type Published = { version: number; title: string; date: string; gameMinutes?: number; draws: Draw[]; games: Game[];
    format: Ladder['format']; ice: Record<string, Ice>; teams: PublicTeam[] };
export type Result = { winner: number; scores?: [number, number] };
export type Scoreboard = { version: number; results: Record<string, Result> };
export type Route = { team: number; conditions: Record<string, 'win' | 'loss'> };
export type ResolvedGame = { game: Game; sides: [Route[], Route[]]; teams: [number | null, number | null]; result?: Result };

export function publicDraft(draft: Draft, teams: Team[], version: number): Published {
    const seeded = [...teams].sort((a,b) => a.seed - b.seed);
    if (new Set(seeded.map(t => t.skipEmail)).size !== seeded.length) throw new Error('duplicateSkip');
    const result = buildSchedule(seeded.map(t => t.seed), draft.ice);
    if (!result.ok) throw new Error(result.reason);
    verifySchedule(result.ladder, draft.ice.draws, result.ice, draft.ice.gapMinutes, draft.ice.gameMinutes);
    return { version, title: draft.title, date: draft.date, gameMinutes: draft.ice.gameMinutes, draws: draft.ice.draws,
        games: result.ladder.games, format: result.ladder.format, ice: result.ice,
        teams: seeded.map(t => ({ seed: t.seed, name: t.name })) };
}

export function resolveGames(games: Game[], scores: Record<string, Result> = {}): ResolvedGame[] {
    const resolved = new Map<string, ResolvedGame>();
    const out = (f: Feeder): Route[] => {
        if ('team' in f) return [{team: f.team, conditions: {}}];
        const from = resolved.get(f.game);
        if (!from) return [];
        if (from.result) {
            const resolvedTeam = f.result === 'win' ? from.result.winner : from.teams.find(t => t !== from.result?.winner);
            return resolvedTeam == null ? [] : [{team: resolvedTeam, conditions: {}}];
        }
        return from.sides.flat().map(route => ({team: route.team, conditions: {...route.conditions, [f.game]: f.result}}));
    };
    for (const game of games) {
        const sides: [Route[], Route[]] = [out(game.inputs[0]), out(game.inputs[1])];
        const fixed = (routes: Route[]) => new Set(routes.map(r => r.team)).size === 1 ? routes[0].team : null;
        const teams: [number | null, number | null] = [fixed(sides[0]), fixed(sides[1])];
        const score = scores[game.id];
        const result = teams.every(t => t != null) && teams.includes(score?.winner) ? score : undefined;
        resolved.set(game.id, {game, sides, teams, result});
    }
    return [...resolved.values()];
}

export function scheduleForTeam(games: ResolvedGame[], seed: number) {
    return games.flatMap(game => {
        const confirmed = game.teams.includes(seed);
        const routes = game.sides.flat().filter(r => r.team === seed);
        return routes.length ? [{...game, confirmed, routes}] : [];
    });
}

export function changeResult(published: Published, current: Record<string, Result>, id: string, result: Result | null) {
    const known = resolveGames(published.games, current);
    const match = known.find(row => row.game.id === id);
    if (!match || match.teams.some(t => t == null)) throw new Error('unconfirmedGame');
    if (result) {
        const winningSide = match.teams.indexOf(result.winner);
        if (winningSide < 0) throw new Error('invalidScore');
        if (result.scores && (!result.scores.every(x => Number.isInteger(x) && x >= 0 && x <= 99) ||
            result.scores[winningSide] <= result.scores[1-winningSide])) throw new Error('invalidScore');
    }
    const next = {...current};
    if (result) next[id] = result; else delete next[id];
    const recalculated = resolveGames(published.games, next);
    // Don't silently replace participants in games that already have official results.
    if (recalculated.some((game, i) => game.game.id !== id && known[i].result &&
        (!game.result || game.teams.some((t,j) => t !== known[i].teams[j])))) throw new Error('downstreamResult');
    return next;
}
