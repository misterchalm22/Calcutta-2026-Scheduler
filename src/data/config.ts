/**
 * Tournament configuration
 * 
 * Tournament: Baie d'Urfe Curling Club Calcutta 2026
 * Dates: Monday January 26 - Sunday February 1, 2026
 */

// Tournament dates
export const TOURNAMENT_START_DATE = new Date('2026-01-26T00:00:00');
export const TOURNAMENT_END_DATE = new Date('2026-02-01T23:59:59');

// Website becomes inaccessible 2 weeks after tournament ends
export const WEBSITE_LOCKOUT_DATE = new Date(
    TOURNAMENT_END_DATE.getTime() + 14 * 24 * 60 * 60 * 1000
); // February 15, 2026

// Saved data auto-expires 3 weeks after tournament
export const DATA_EXPIRY_DATE = new Date(
    TOURNAMENT_END_DATE.getTime() + 21 * 24 * 60 * 60 * 1000
); // February 22, 2026

export const CLUB_NAME = "Baie d'Urfe Curling Club";
export const CLUB_NAME_FR = "Club de curling de Baie-d'Urfé";
export const TOURNAMENT_YEAR = 2026;
export const TOURNAMENT_NAME = "Calcutta";

/**
 * Tournament day dates for display
 */
export const TOURNAMENT_DAYS = {
    monday: new Date('2026-01-26'),
    tuesday: new Date('2026-01-27'),
    wednesday: new Date('2026-01-28'),
    thursday: new Date('2026-01-29'),
    friday: new Date('2026-01-30'),
    saturday: new Date('2026-01-31'),
    sunday: new Date('2026-02-01')
} as const;

/**
 * Check if the current date is past the website lockout date
 */
export const isWebsiteLocked = (): boolean => {
    return new Date() > WEBSITE_LOCKOUT_DATE;
};

/**
 * Check if stored data should be expired
 */
export const isDataExpired = (savedAt: number): boolean => {
    return new Date() > DATA_EXPIRY_DATE || savedAt < Date.now() - 21 * 24 * 60 * 60 * 1000;
};

/**
 * Format a tournament date
 */
export const formatTournamentDate = (date: Date, lang: 'en' | 'fr'): string => {
    return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });
};

/**
 * Get days until tournament starts (negative if already started)
 */
export const getDaysUntilTournament = (): number => {
    const now = new Date();
    const diffTime = TOURNAMENT_START_DATE.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Get days until website lockout
 */
export const getDaysUntilLockout = (): number => {
    const now = new Date();
    const diffTime = WEBSITE_LOCKOUT_DATE.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
