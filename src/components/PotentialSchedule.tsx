/**
 * Day-based Potential Schedule Component
 * Shows what games you MIGHT play on each day of the tournament
 */

import { useMemo } from 'react';
import { Card, Button, Badge } from './ui';
import {
    MATCHES,
    DAYS_ORDER,
    getStartingMatch,
    isTerminalState,
    type Match
} from '../data/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface PotentialScheduleProps {
    teamId: number;
    lang: Language;
    onClose: () => void;
}

interface PotentialGame {
    match: Match;
    condition: 'definite' | 'possible';
}

/**
 * Calculate all potential games for a team, organized by day
 * Uses BFS to ensure we find ALL reachable matches
 */
function calculatePotentialSchedule(teamId: number): Map<Match['day'], PotentialGame[]> {
    const schedule = new Map<Match['day'], PotentialGame[]>();

    // Initialize all days
    DAYS_ORDER.forEach(day => schedule.set(day, []));

    const startingMatchId = getStartingMatch(teamId);
    if (!startingMatchId) return schedule;

    // Track which matches we've already added to avoid duplicates
    const addedMatches = new Set<string>();

    // BFS queue: [matchId, isFirstMatch]
    const queue: Array<[string, boolean]> = [[startingMatchId, true]];

    while (queue.length > 0) {
        const [matchId, isFirst] = queue.shift()!;

        if (addedMatches.has(matchId)) continue;

        const match = MATCHES[matchId];
        if (!match) continue;

        addedMatches.add(matchId);

        // Add this match to the appropriate day
        const dayGames = schedule.get(match.day) || [];
        dayGames.push({
            match,
            condition: isFirst ? 'definite' : 'possible'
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

    // Sort games within each day by time
    schedule.forEach((games, day) => {
        games.sort((a, b) => {
            const timeToMinutes = (time: string): number => {
                const [timePart, period] = time.split(' ');
                const [hours, minutes] = timePart.split(':').map(Number);
                let h = hours;
                if (period === 'PM' && hours !== 12) h += 12;
                if (period === 'AM' && hours === 12) h = 0;
                return h * 60 + minutes;
            };
            return timeToMinutes(a.match.time) - timeToMinutes(b.match.time);
        });
        schedule.set(day, games);
    });

    return schedule;
}

export function PotentialSchedule({ teamId, lang }: PotentialScheduleProps) {
    const t = translations[lang];

    const schedule = useMemo(() => calculatePotentialSchedule(teamId), [teamId]);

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
                <h2>📅 {t.myPotentialSchedule}</h2>
                <div className="schedule-summary">
                    <span className="game-count">{totalGames}</span>
                    <span className="game-label">{t.possibleGames}</span>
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
                        <div key={day} className="schedule-day-card">
                            <div className="day-header">
                                <span className="day-name">{lang === 'fr' ? dayInfo.fr : dayInfo.en}</span>
                                <span className="day-date">{dayInfo.date}</span>
                            </div>
                            <div className="day-games">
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
                    🖨️ {lang === 'fr' ? 'Imprimer' : 'Print'}
                </Button>
            </div>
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

    return (
        <div className={`game-slot ${isDefinite ? 'definite' : 'possible'}`}>
            <div className="game-time">{match.time}</div>
            <div className="game-info">
                <span className="game-id">
                    {isDefinite ? '🎯' : '❓'} {match.id}
                </span>
                <Badge section={match.section}>{match.section}</Badge>
                <span className="game-sheet">{lang === 'fr' ? 'P' : 'Sh'}{match.sheet}</span>
            </div>
        </div>
    );
}
