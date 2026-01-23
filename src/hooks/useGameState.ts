/**
 * Custom hook for game/bracket navigation state
 * Separates game logic from UI components
 */

import { useState, useCallback, useMemo } from 'react';
import {
    MATCHES,
    getStartingMatch,
    isTerminalState,
    type TerminalState
} from '../data/matches';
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
}

/**
 * Get the opponent display name for a match
 */
const getOpponentDisplay = (matchId: string, teamId: number): string => {
    const match = MATCHES[matchId];
    if (!match) return 'Unknown';

    if (match.teams) {
        const opponentId = match.teams.find(id => id !== teamId && id !== undefined);
        if (opponentId) {
            return getTeamDisplayName(opponentId);
        }
    }

    // For later rounds, show generic description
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
    removeLastResult: () => void
) {
    const [isSimulating, setIsSimulating] = useState(false);
    const [simulationHistory, setSimulationHistory] = useState<GameResult[]>([]);

    // Determine which history to use (actual results or simulation)
    const activeHistory = isSimulating ? simulationHistory : results;

    // Calculate current position in bracket
    const gameState = useMemo(() => {
        if (!teamId) {
            return { matchId: null, terminalState: null };
        }
        return calculateCurrentMatch(teamId, activeHistory);
    }, [teamId, activeHistory]);

    // Get current match info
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
            opponentDisplay: getOpponentDisplay(match.id, teamId)
        };
    }, [gameState.matchId, teamId]);

    // Record a result (either actual or simulation)
    const recordResult = useCallback((result: 'win' | 'loss') => {
        if (!gameState.matchId) return;

        if (isSimulating) {
            setSimulationHistory(prev => [
                ...prev,
                { matchId: gameState.matchId!, result, timestamp: Date.now() }
            ]);
        } else {
            addResult(gameState.matchId, result);
        }
    }, [gameState.matchId, isSimulating, addResult]);

    // Start simulation mode
    const startSimulation = useCallback(() => {
        setIsSimulating(true);
        setSimulationHistory([]);
    }, []);

    // Exit simulation mode
    const exitSimulation = useCallback(() => {
        setIsSimulating(false);
        setSimulationHistory([]);
    }, []);

    // Reset (clears either simulation or actual results)
    const reset = useCallback(() => {
        if (isSimulating) {
            setSimulationHistory([]);
        } else {
            clearResults();
        }
    }, [isSimulating, clearResults]);

    // Undo last result
    const undoLast = useCallback(() => {
        if (isSimulating) {
            setSimulationHistory(prev => prev.slice(0, -1));
        } else {
            removeLastResult();
        }
    }, [isSimulating, removeLastResult]);

    // Get path taken so far
    const pathHistory = useMemo(() => {
        if (!teamId) return [];

        const path: Array<{ matchId: string; result: 'win' | 'loss' }> = [];
        let currentId: string | undefined = getStartingMatch(teamId);

        for (const result of activeHistory) {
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
    }, [teamId, activeHistory]);

    return {
        currentMatchId: gameState.matchId,
        terminalState: gameState.terminalState,
        currentMatchInfo,
        pathHistory,
        isSimulating,
        recordResult,
        startSimulation,
        exitSimulation,
        reset,
        undoLast,
        canUndo: activeHistory.length > 0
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

        // Try winning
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

        // Try losing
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
