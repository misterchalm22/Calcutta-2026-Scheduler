import { MATCHES } from '../data/matches';
import type { Match } from '../types/matches';
import { DAYS_ORDER, getStartingMatch, isTerminalState } from './matches';

export type MatchResult = { matchId: string; result: 'win' | 'loss' };

export interface PotentialGame {
    match: Match;
    condition: 'definite' | 'possible';
}

const timeToMinutes = (time: string): number => {
    const [timePart, period] = time.split(' ');
    const [hours, minutes] = timePart.split(':').map(Number);
    let h = hours;
    if (period === 'PM' && hours !== 12) h += 12;
    if (period === 'AM' && hours === 12) h = 0;
    return h * 60 + minutes;
};

const sortSchedule = (schedule: Map<Match['day'], PotentialGame[]>) => {
    schedule.forEach((games, day) => {
        games.sort((a, b) => timeToMinutes(a.match.time) - timeToMinutes(b.match.time));
        schedule.set(day, games);
    });
    return schedule;
};

export function calculatePotentialSchedule(
    teamId: number,
    pathHistory: MatchResult[]
): Map<Match['day'], PotentialGame[]> {
    const schedule = new Map<Match['day'], PotentialGame[]>();

    // Initialize all days
    DAYS_ORDER.forEach(day => schedule.set(day, []));

    const startingMatchId = getStartingMatch(teamId);
    if (!startingMatchId) return schedule;

    // Track which matches we've already added to avoid duplicates
    const addedMatches = new Set<string>();

    // 1. Add all recorded matches as definite
    let currentId: string | undefined = startingMatchId;
    for (const historyItem of pathHistory) {
        if (!currentId) break;
        const match: Match | undefined = MATCHES[currentId];
        if (!match) break;

        const dayGames = schedule.get(match.day) || [];
        dayGames.push({ match, condition: 'definite' });
        schedule.set(match.day, dayGames);
        addedMatches.add(currentId);

        const nextId: string | null = historyItem.result === 'win' ? match.winNext : match.lossNext;
        currentId = (!nextId || isTerminalState(nextId)) ? undefined : nextId;
    }

    // 2. BFS queue: [matchId, isFirstMatch]
    // Start exploration from the next unresolved match to mark possibles
    if (!currentId) return sortSchedule(schedule);

    const queue: Array<[string, boolean]> = [[currentId, true]];

    while (queue.length > 0) {
        const [matchId, isFirst] = queue.shift()!;

        if (addedMatches.has(matchId)) continue;

        const match: Match | undefined = MATCHES[matchId];
        if (!match) continue;

        addedMatches.add(matchId);

        // Add this match to the schedule with definite/possible flag
        const dayGames = schedule.get(match.day) || [];
        dayGames.push({
            match,
            condition: isFirst && pathHistory.length === 0 ? 'definite' : 'possible'
        });
        schedule.set(match.day, dayGames);

        // Add win path to queue
        if (match.winNext && !isTerminalState(match.winNext)) {
            queue.push([match.winNext, false]);
        }

        // Add loss path to queue
        if (match.lossNext && !isTerminalState(match.lossNext)) {
            queue.push([match.lossNext, false]);
        }
    }

    return sortSchedule(schedule);
}
