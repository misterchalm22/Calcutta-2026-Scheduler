import type { Match } from '../types/matches';
import type { PotentialGame } from '../logic/potentialSchedule';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';
import { getHumanizedMatchName, getMatchSource } from '../logic/matches';
import { getTeamById, getTeamDisplayName } from '../data/teams';
import { TOURNAMENT_NAME, TOURNAMENT_YEAR } from '../data/config';

type CalendarExportOptions = {
    teamId: number;
    teamName?: string;
    opponentSelections: Record<string, number>;
    lang: Language;
};

const FINAL_DURATION_MINUTES = 180;
const DEFAULT_DURATION_MINUTES = 150;
const CALENDAR_LOCATION = "Curling club de Baie-d'Urfé, 63 Rue Churchill, Baie-d'Urfé, QC H9X 3N4, Canada";

const MONTH_INDEX: Record<string, number> = {
    January: 0,
    February: 1,
    March: 2,
    April: 3,
    May: 4,
    June: 5,
    July: 6,
    August: 7,
    September: 8,
    October: 9,
    November: 10,
    December: 11
};

const pad = (value: number): string => value.toString().padStart(2, '0');

const parseTime = (time: string): { hours: number; minutes: number } => {
    const [timePart, period] = time.split(' ');
    const [rawHours, rawMinutes] = timePart.split(':').map(Number);
    let hours = rawHours;
    if (period === 'PM' && rawHours !== 12) hours += 12;
    if (period === 'AM' && rawHours === 12) hours = 0;
    return { hours, minutes: rawMinutes };
};

const getMatchStartDate = (match: Match): Date => {
    const datePart = match.date.split(',')[1]?.trim() || '';
    const [monthName, dayValue] = datePart.split(' ');
    const monthIndex = MONTH_INDEX[monthName] ?? 0;
    const day = Number(dayValue);
    const { hours, minutes } = parseTime(match.time);
    return new Date(TOURNAMENT_YEAR, monthIndex, day, hours, minutes, 0);
};

const isFinalMatch = (match: Match): boolean => match.id.includes('_FINAL');

const formatLocalDateTime = (date: Date): string => {
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
};

const formatUtcDateTime = (date: Date): string => {
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
};

const escapeIcsText = (value: string): string => {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r?\n/g, '\\n');
};

const foldIcsLine = (line: string): string[] => {
    const maxLength = 75;
    if (line.length <= maxLength) return [line];

    const segments: string[] = [];
    let position = 0;
    while (position < line.length) {
        const segmentLength = position === 0 ? maxLength : maxLength - 1;
        const chunk = line.slice(position, position + segmentLength);
        segments.push(position === 0 ? chunk : ` ${chunk}`);
        position += segmentLength;
    }
    return segments;
};

const getOpponentId = (
    match: Match,
    myTeamId: number,
    opponentSelections: Record<string, number>
): number | undefined => {
    if (match.teams && match.teams.length === 2) {
        const opponentFromMatch = match.teams.find(id => typeof id === 'number' && id !== myTeamId);
        if (opponentFromMatch) return opponentFromMatch;
    }
    return opponentSelections[match.id];
};

const getOpponentLabel = (
    match: Match,
    myTeamId: number,
    opponentSelections: Record<string, number>
): string | undefined => {
    const opponentId = getOpponentId(match, myTeamId, opponentSelections);
    if (!opponentId) return undefined;
    const opponent = getTeamById(opponentId);
    return opponent ? getTeamDisplayName(opponent.id) : undefined;
};

const slugify = (value: string): string => {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

export const getCalendarFileName = ({ teamId, teamName }: { teamId: number; teamName?: string }): string => {
    const slugged = teamName ? slugify(teamName) : '';
    const baseName = slugged || `team-${teamId}`;
    return `calcutta-${TOURNAMENT_YEAR}-${baseName}.ics`;
};

export const buildCalendarIcs = (games: PotentialGame[], options: CalendarExportOptions): string => {
    const t = translations[options.lang];
    const dtStamp = formatUtcDateTime(new Date());
    const lastModified = dtStamp;
    const teamLabel = options.teamName || getTeamDisplayName(options.teamId);

    const uniqueGames: PotentialGame[] = [];
    const seen = new Set<string>();
    for (const game of games) {
        if (seen.has(game.match.id)) continue;
        seen.add(game.match.id);
        uniqueGames.push(game);
    }

    uniqueGames.sort((a, b) => getMatchStartDate(a.match).getTime() - getMatchStartDate(b.match).getTime());

    const lines: string[] = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        `PRODID:-//${TOURNAMENT_NAME} Planner//EN`,
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH'
    ];

    for (const game of uniqueGames) {
        const match = game.match;
        const start = getMatchStartDate(match);
        const durationMinutes = isFinalMatch(match) ? FINAL_DURATION_MINUTES : DEFAULT_DURATION_MINUTES;
        const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
        const opponentLabel = getOpponentLabel(match, options.teamId, options.opponentSelections);
        const matchLabel = getHumanizedMatchName(match.id);
        const summaryBase = opponentLabel
            ? `${teamLabel} vs ${opponentLabel} (${matchLabel})`
            : `${teamLabel} - ${matchLabel}`;
        const statusLabel = game.condition === 'definite' ? t.calendarConfirmed : t.calendarTentative;
        const summary = `${statusLabel}: ${summaryBase}`;
        const status = game.condition === 'definite' ? 'CONFIRMED' : 'TENTATIVE';
        const transparency = game.condition === 'definite' ? 'OPAQUE' : 'TRANSPARENT';
        const busyStatus = game.condition === 'definite' ? 'BUSY' : 'FREE';
        const sequence = game.condition === 'definite' ? 2 : 1;
        const source = getMatchSource(match.id, options.lang);
        const descriptionLines = [
            `${t.game}: ${matchLabel}`,
            `${t.section}: ${match.section}`,
            `${t.sheet}: ${match.sheet}`,
            opponentLabel ? `${t.calendarOpponent}: ${opponentLabel}` : null,
            source ? `Source: ${source}` : null,
            `${t.calendarStatus}: ${game.condition === 'definite' ? t.calendarConfirmed : t.calendarTentative}`
        ].filter(Boolean);

        lines.push(
            'BEGIN:VEVENT',
            `UID:calcutta-${TOURNAMENT_YEAR}-${options.teamId}-${match.id}@calcutta-planner`,
            `DTSTAMP:${dtStamp}`,
            `LAST-MODIFIED:${lastModified}`,
            `SEQUENCE:${sequence}`,
            `DTSTART:${formatLocalDateTime(start)}`,
            `DTEND:${formatLocalDateTime(end)}`,
            `SUMMARY:${escapeIcsText(summary)}`,
            `DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
            `LOCATION:${escapeIcsText(CALENDAR_LOCATION)}`,
            `STATUS:${status}`,
            `TRANSP:${transparency}`,
            `X-MICROSOFT-CDO-BUSYSTATUS:${busyStatus}`,
            `CATEGORIES:${escapeIcsText(TOURNAMENT_NAME)}`,
            'END:VEVENT'
        );
    }

    lines.push('END:VCALENDAR');

    return lines.flatMap(foldIcsLine).join('\r\n') + '\r\n';
};

export const downloadCalendarIcs = (icsContent: string, filename: string): void => {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
};
