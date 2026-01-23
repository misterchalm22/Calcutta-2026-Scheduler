/**
 * Custom hook for localStorage with auto-expiry support
 * Handles serialization, deserialization, and data expiration
 */

import { useState, useEffect, useCallback } from 'react';
import { isDataExpired } from '../data/config';

const STORAGE_KEY = 'calcutta-2026-data';

export interface GameResult {
    matchId: string;
    result: 'win' | 'loss';
    timestamp: number;
}

export interface StoredData {
    teamId: number | null;
    results: GameResult[];
    opponentSelections?: Record<string, number>;
    savedAt: number;
    saveEnabled: boolean;
}

const DEFAULT_DATA: StoredData = {
    teamId: null,
    results: [],
    opponentSelections: {},
    savedAt: Date.now(),
    saveEnabled: true
};

/**
 * Load stored data from localStorage, checking for expiry
 */
const loadStoredData = (): StoredData => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return DEFAULT_DATA;

        const parsed: StoredData = JSON.parse(stored);

        // Check if data should be expired
        if (isDataExpired(parsed.savedAt)) {
            localStorage.removeItem(STORAGE_KEY);
            return DEFAULT_DATA;
        }

        return parsed;
    } catch {
        // If parsing fails, return defaults
        return DEFAULT_DATA;
    }
};

/**
 * Save data to localStorage
 */
const saveStoredData = (data: StoredData): void => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            ...data,
            savedAt: Date.now()
        }));
    } catch {
        // localStorage might be full or disabled
        console.warn('Failed to save to localStorage');
    }
};

/**
 * Clear all stored data
 */
const clearStoredData = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        console.warn('Failed to clear localStorage');
    }
};

export function useLocalStorage() {
    const [data, setData] = useState<StoredData>(() => loadStoredData());

    // Persist to localStorage only when saving is enabled
    useEffect(() => {
        if (data.saveEnabled) {
            saveStoredData(data);
        }
    }, [data]);

    const setTeamId = useCallback((teamId: number | null) => {
        setData(prev => ({ ...prev, teamId }));
    }, []);

    const addResult = useCallback((matchId: string, result: 'win' | 'loss') => {
        setData(prev => ({
            ...prev,
            results: [...prev.results, { matchId, result, timestamp: Date.now() }]
        }));
    }, []);

    const removeLastResult = useCallback(() => {
        setData(prev => ({
            ...prev,
            results: prev.results.slice(0, -1)
        }));
    }, []);

    const clearResults = useCallback(() => {
        setData(prev => ({ ...prev, results: [] }));
    }, []);

    const toggleSaveEnabled = useCallback(() => {
        setData(prev => {
            const newEnabled = !prev.saveEnabled;
            if (!newEnabled) {
                // Clear persisted data when disabling saves
                clearStoredData();
            }
            return { ...prev, saveEnabled: newEnabled };
        });
    }, []);

    const setOpponentSelection = useCallback((matchId: string, teamId: number | null) => {
        setData(prev => {
            const currentSelections = prev.opponentSelections || {};
            if (teamId === null) {
                const { [matchId]: _, ...rest } = currentSelections;
                return { ...prev, opponentSelections: rest };
            }
            return {
                ...prev,
                opponentSelections: { ...currentSelections, [matchId]: teamId }
            };
        });
    }, []);

    const clearOpponentSelections = useCallback(() => {
        setData(prev => ({ ...prev, opponentSelections: {} }));
    }, []);

    const clearAllData = useCallback(() => {
        clearStoredData();
        setData(DEFAULT_DATA);
    }, []);

    return {
        teamId: data.teamId,
        results: data.results,
        opponentSelections: data.opponentSelections || {},
        saveEnabled: data.saveEnabled,
        setTeamId,
        addResult,
        removeLastResult,
        clearResults,
        setOpponentSelection,
        clearOpponentSelections,
        toggleSaveEnabled,
        clearAllData
    };
}
