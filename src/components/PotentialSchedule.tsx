/**
 * Day-based Potential Schedule Component
 * Shows what games you MIGHT play on each day of the tournament
 */

import { useMemo } from 'react';
import { Card, Button, SectionBadge } from './ui';
import { DAYS_ORDER, getMatchSource, getHumanizedMatchName } from '../logic/matches';
import type { Match } from '../types/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';
import {
    calculatePotentialSchedule,
    type MatchResult,
    type PotentialGame
} from '../logic/potentialSchedule';

interface PotentialScheduleProps {
    teamId: number;
    teamName?: string;
    pathHistory: MatchResult[];
    lang: Language;
    onClose: () => void;
}

export function PotentialSchedule({ teamId, teamName, pathHistory, lang }: PotentialScheduleProps) {
    const t = translations[lang];

    const schedule = useMemo(() => calculatePotentialSchedule(teamId, pathHistory), [teamId, pathHistory]);

    const totalGames = useMemo(() => {
        let count = 0;
        schedule.forEach(games => count += games.length);
        return count;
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

    return (
        <Card className="schedule-card">
            <div className="schedule-header">
                <h2>📅 {t.myPotentialSchedule}{teamName ? `: ${teamName}` : ''}</h2>
                <div className="schedule-summary" style={{ marginTop: 'var(--space-1)' }}>
                    <span className="game-count" style={{ fontWeight: 700 }}>{totalGames}</span>
                    {' '}
                    <span className="game-label" style={{ opacity: 0.8 }}>
                        {totalGames === 1 ? (lang === 'fr' ? 'Match possible' : 'Possible Game') : t.possibleGames}
                    </span>
                </div>
            </div>

            <p className="schedule-note">
                {lang === 'fr'
                    ? 'Bloquez ces plages horaires dans votre calendrier. Selon vos résultats, vous jouerez certains de ces matchs.'
                    : 'Block these time slots in your calendar. Based on your results, you will play some of these games.'}
            </p>

            {/* Day-by-day schedule in grid */}
            <div className="schedule-grid" style={{
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 'var(--space-6)'
            }}>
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
                                    <GameSlot key={game.match.id} game={game} lang={lang} />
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

            <div className="no-print mt-4">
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

interface GameSlotProps {
    game: PotentialGame;
    lang: Language;
}

function GameSlot({ game, lang }: GameSlotProps) {
    const { match, condition } = game;
    const isDefinite = condition === 'definite';
    const source = getMatchSource(match.id, lang);

    return (
        <div className={`game-slot ${isDefinite ? 'definite' : 'possible'}`}>
            <div className="flex flex-col" style={{ minWidth: '80px' }}>
                <div className="game-time">{match.time}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                    {lang === 'fr' ? 'Piste' : 'Sheet'} {match.sheet}
                </div>
            </div>
            <div className="game-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span className="game-id">
                        {isDefinite ? '🎯' : '❓'} {getHumanizedMatchName(match.id)}
                    </span>
                    <SectionBadge section={match.section} />
                </div>
                {source && (
                    <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)', fontWeight: 500 }}>
                        {source}
                    </div>
                )}
            </div>
        </div>
    );
}
