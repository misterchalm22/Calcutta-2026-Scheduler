/**
 * Custom hook for game/bracket navigation state
 * Separates game logic from UI components
 *
 * TODO: Refactor this file.
 * - Extract pure logic functions (`calculateCurrentMatch`, `getOpponentDisplay`, `getAllPossiblePaths`) to `src/logic/`.
 * - Keep this hook focused on state management and React integration.
 */

import { useCallback, useMemo } from 'react';
import { MATCHES } from '../data/matches';
import {
    getStartingMatch,
    isTerminalState,
} from '../logic/matches';
import type { TerminalState } from '../types/matches';
import { getTeamDisplayName } from '../data/teams';
import type { GameResult } from './useLocalStorage';

export interface GameState {
    currentMatchId: string | null;
    teamId: number | null;
    history: GameResult[];
    terminalState: TerminalState | null;
}

export interface MatchInfo {
    id: string;
    date: string;
    time: string;
    sheet: string;
    section: string;
    description?: string;
    opponentDisplay: string;
    isFixed: boolean;
    opponentId?: number;
}

/**
 * Get the opponent display name for a match
 */
const getOpponentDisplay = (matchId: string, teamId: number, selections: Record<string, number> = {}): string => {
    const match = MATCHES[matchId];
    if (!match) return 'Unknown';

    if (match.teams) {
        const opponentId = match.teams.find(id => id !== teamId && id !== undefined);
        if (opponentId) {
            return getTeamDisplayName(opponentId);
        }
    }

    // Check if user has selected an opponent for this match
    if (selections[matchId]) {
        return getTeamDisplayName(selections[matchId]);
    }

    // Later rounds do not have concrete opponents yet
    return match.description || `Winner of previous match`;
};

/**
 * Calculate current match from history
 */
const calculateCurrentMatch = (
    teamId: number,
    history: GameResult[]
): { matchId: string | null; terminalState: TerminalState | null } => {
    const startingMatch = getStartingMatch(teamId);
    if (!startingMatch) {
        return { matchId: null, terminalState: null };
    }

    let currentMatchId: string = startingMatch;

    for (const result of history) {
        const match = MATCHES[currentMatchId];
        if (!match) break;

        const nextId: string | null = result.result === 'win' ? match.winNext : match.lossNext;

        if (!nextId || isTerminalState(nextId)) {
            return { matchId: null, terminalState: nextId as TerminalState };
        }

        currentMatchId = nextId;
    }

    return { matchId: currentMatchId, terminalState: null };
};

export function useGameState(
    teamId: number | null,
    results: GameResult[],
    addResult: (matchId: string, result: 'win' | 'loss') => void,
    clearResults: () => void,
    removeLastResult: () => void,
    opponentSelections: Record<string, number> = {}
) {
    // Derive current bracket position from recorded results
    const gameState = useMemo(() => {
        if (!teamId) {
            return { matchId: null, terminalState: null };
        }
        return calculateCurrentMatch(teamId, results);
    }, [teamId, results]);

    // Map current match id to renderable details
    const currentMatchInfo = useMemo((): MatchInfo | null => {
        if (!gameState.matchId || !teamId) return null;

        const match = MATCHES[gameState.matchId];
        if (!match) return null;

        return {
            id: match.id,
            date: match.date,
            time: match.time,
            sheet: match.sheet,
            section: match.section,
            description: match.description,
            opponentDisplay: getOpponentDisplay(match.id, teamId, opponentSelections),
            // Calculate opponentId if it exists (either fixed or selected)
            opponentId: (() => {
                // 1. Check fixed teams
                if (match.teams) {
                    const opId = match.teams.find(id => id !== teamId && id !== undefined);
                    if (opId) return opId;
                }
                // 2. Check selection
                if (opponentSelections[match.id]) {
                    return opponentSelections[match.id];
                }
                return undefined;
            })(),
            isFixed: !!match.teams && match.teams.length === 2 && match.teams.every(t => t !== undefined)
        };
    }, [gameState.matchId, teamId, opponentSelections]);

    // Persist a win/loss for the current match
    const recordResult = useCallback((result: 'win' | 'loss') => {
        if (!gameState.matchId) return;
        addResult(gameState.matchId, result);
    }, [gameState.matchId, addResult]);

    // Clear all recorded results
    const reset = useCallback(() => {
        clearResults();
    }, [clearResults]);

    // Remove the most recent result
    const undoLast = useCallback(() => {
        removeLastResult();
    }, [removeLastResult]);

    // Build the resolved path taken so far
    const pathHistory = useMemo(() => {
        if (!teamId) return [];

        const path: Array<{ matchId: string; result: 'win' | 'loss' }> = [];
        let currentId: string | undefined = getStartingMatch(teamId);

        for (const result of results) {
            if (currentId) {
                path.push({ matchId: currentId, result: result.result });
                const match = MATCHES[currentId];
                if (match) {
                    const nextId = result.result === 'win' ? match.winNext : match.lossNext;
                    currentId = (!nextId || isTerminalState(nextId)) ? undefined : nextId;
                }
            }
        }

        return path;
    }, [teamId, results]);

    return {
        currentMatchId: gameState.matchId,
        terminalState: gameState.terminalState,
        currentMatchInfo,
        pathHistory,
        recordResult,
        reset,
        undoLast,
        canUndo: results.length > 0
    };
}

/**
 * Get all possible paths through the bracket for a team
 */
export function getAllPossiblePaths(teamId: number): Array<{
    results: Array<'win' | 'loss'>;
    outcome: TerminalState;
    matches: string[];
}> {
    const paths: Array<{
        results: Array<'win' | 'loss'>;
        outcome: TerminalState;
        matches: string[];
    }> = [];

    const startingMatch = getStartingMatch(teamId);
    if (!startingMatch) return paths;

    function explorePath(
        matchId: string,
        currentResults: Array<'win' | 'loss'>,
        currentMatches: string[]
    ) {
        const match = MATCHES[matchId];
        if (!match) return;

        // Explore win path
        const winNext = match.winNext;
        if (isTerminalState(winNext)) {
            paths.push({
                results: [...currentResults, 'win'],
                outcome: winNext,
                matches: [...currentMatches, matchId]
            });
        } else if (winNext) {
            explorePath(winNext, [...currentResults, 'win'], [...currentMatches, matchId]);
        }

        // Explore loss path
        const lossNext = match.lossNext;
        if (isTerminalState(lossNext)) {
            paths.push({
                results: [...currentResults, 'loss'],
                outcome: lossNext,
                matches: [...currentMatches, matchId]
            });
        } else if (lossNext) {
            explorePath(lossNext, [...currentResults, 'loss'], [...currentMatches, matchId]);
        }
    }

    explorePath(startingMatch, [], []);

    return paths;
}
