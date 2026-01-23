/**
 * Day-based Potential Schedule Component
 * Shows what games you MIGHT play on each day of the tournament
 */

import { useMemo } from 'react';
import { Card, Button } from './ui';
import { DAYS_ORDER } from '../logic/matches';
import type { Match } from '../types/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';
import {
    calculatePotentialSchedule,
    type MatchResult,
    type PotentialGame
} from '../logic/potentialSchedule';
import { buildCalendarIcs, downloadCalendarIcs, getCalendarFileName } from '../utils/calendar';

import { GameSlot } from './GameSlot';

interface PotentialScheduleProps {
    teamId: number;
    teamName?: string;
    pathHistory: MatchResult[];
    lang: Language;
    onClose: () => void;
    opponentSelections: Record<string, number>;
    onSelectOpponent: (matchId: string, teamId: number | null) => void;
}

export function PotentialSchedule({
    teamId,
    teamName,
    pathHistory,
    lang,
    opponentSelections,
    onSelectOpponent
}: PotentialScheduleProps) {
    const t = translations[lang];

    const schedule = useMemo(() => calculatePotentialSchedule(teamId, pathHistory), [teamId, pathHistory]);

    const totalGames = useMemo(() => {
        let count = 0;
        schedule.forEach(games => count += games.length);
        return count;
    }, [schedule]);
    const calendarGames = useMemo(() => {
        const flattened: PotentialGame[] = [];
        schedule.forEach(games => flattened.push(...games));
        return flattened;
    }, [schedule]);

    const dayLabels: Record<Match['day'], { en: string; fr: string; date: string }> = {
        monday: { en: 'Monday', fr: 'Lundi', date: 'January 26' },
        tuesday: { en: 'Tuesday', fr: 'Mardi', date: 'January 27' },
        wednesday: { en: 'Wednesday', fr: 'Mercredi', date: 'January 28' },
        thursday: { en: 'Thursday', fr: 'Jeudi', date: 'January 29' },
        friday: { en: 'Friday', fr: 'Vendredi', date: 'January 30' },
        saturday: { en: 'Saturday', fr: 'Samedi', date: 'January 31' },
        sunday: { en: 'Sunday', fr: 'Dimanche', date: 'February 1' }
    };

    const handleDownloadCalendar = () => {
        if (calendarGames.length === 0) return;
        const icsContent = buildCalendarIcs(calendarGames, {
            teamId,
            teamName,
            opponentSelections,
            lang
        });
        const filename = getCalendarFileName({ teamId, teamName });
        downloadCalendarIcs(icsContent, filename);
    };

    return (
        <Card className="schedule-card">
            {/* Header section with instructions */}
            <div className="schedule-header">
                <h2>📅 {t.myPotentialSchedule}{teamName ? `: ${teamName}` : ''}</h2>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div className="schedule-summary" style={{ marginTop: 'var(--space-1)' }}>
                        <span className="game-count" style={{ fontWeight: 700 }}>{totalGames}</span>
                        {' '}
                        <span className="game-label" style={{ opacity: 0.8 }}>
                            {totalGames === 1 ? (lang === 'fr' ? 'Match possible' : 'Possible Game') : t.possibleGames}
                        </span>
                    </div>
                    {/* Guidance Tooltip Icon */}
                    <div className="text-muted" style={{ fontSize: '0.9em' }}>
                        ℹ️ {lang === 'fr'
                            ? 'Cliquez sur "Choisir adversaire" pour personnaliser votre horaire.'
                            : 'Click "Select opponent" to customize your schedule.'}
                    </div>
                </div>
            </div>

            <p className="schedule-note">
                {lang === 'fr'
                    ? 'Bloquez ces plages horaires dans votre calendrier. Selon vos résultats, vous jouerez certains de ces matchs.'
                    : 'Block these time slots in your calendar. Based on your results, you will play some of these games.'}
            </p>

            {/* Day-by-day schedule in grid */}
            <div className="schedule-grid">
                {DAYS_ORDER.map(day => {
                    const games = schedule.get(day) || [];
                    if (games.length === 0) return null;

                    const dayInfo = dayLabels[day];

                    return (
                        <div key={day} className="schedule-day-card" style={{ boxShadow: 'var(--shadow-md)' }}>
                            <div className="day-header" style={{ padding: 'var(--space-4)' }}>
                                <span className="day-name" style={{ fontSize: 'var(--font-size-base)' }}>
                                    {lang === 'fr' ? dayInfo.fr : dayInfo.en}
                                </span>
                                <span className="day-date">{dayInfo.date}</span>
                            </div>
                            <div className="day-games" style={{ padding: 'var(--space-3)' }}>
                                {games.map(game => (
                                    <GameSlot
                                        key={game.match.id}
                                        game={game}
                                        lang={lang}
                                        opponentSelection={opponentSelections[game.match.id]}
                                        onSelectOpponent={onSelectOpponent}
                                        myTeamId={teamId}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="schedule-legend">
                <span>🎯 {lang === 'fr' ? 'Confirmé' : 'Confirmed'}</span>
                <span>❓ {lang === 'fr' ? 'Possible' : 'Possible'}</span>
            </div>

            <div className="no-print mt-4" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <Button variant="secondary" block onClick={handleDownloadCalendar} disabled={totalGames === 0}>
                    📆 {t.calendarExport}
                </Button>
                <div className="calendar-export-hint text-xs text-muted">
                    <div>{t.calendarExportHintPrimary}</div>
                    <div>{t.calendarExportHintSecondary}</div>
                </div>
                <Button variant="secondary" block onClick={() => window.print()}>
                    🖨️ {lang === 'fr' ? 'Imprimer / Sauvegarder PDF' : 'Print / Save as PDF'}
                </Button>
            </div>

            {/* Floating Print Button for Mobile */}
            <button
                className="btn btn-fab no-print"
                onClick={() => window.print()}
                title={lang === 'fr' ? 'Imprimer' : 'Print'}
                style={{
                    position: 'fixed',
                    bottom: '24px',
                    right: '24px',
                    zIndex: 100
                }}
            >
                🖨️
            </button>
        </Card>
    );
}
