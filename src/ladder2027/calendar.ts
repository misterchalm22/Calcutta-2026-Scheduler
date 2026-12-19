import type { Published, scheduleForTeam } from './desk.ts';

type CalendarMode = 'confirmed' | 'possible';
type Rows = ReturnType<typeof scheduleForTeam>;
const TIME_ZONE = 'America/Toronto'; // Montréal uses the same IANA rules.
export const LEGACY_GAME_MINUTES = 120;
const LOCAL_CLOCK = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const MINUTE = 60_000;
const ENCODER = new TextEncoder();

export function validCalendarDuration(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 30 && value <= 240;
}

function wallTimeOnUtcScale(timestamp: number): number {
    const parts = Object.fromEntries(LOCAL_CLOCK.formatToParts(timestamp)
        .map(({type, value}) => [type, Number(value)]));
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

// Draw starts are elapsed *wall-clock* minutes from the first Montréal day.
export function montrealDrawInstant(date: string, starts: number): number {
    const midnight = Date.parse(date + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(midnight) ||
        new Date(midnight).toISOString().slice(0, 10) !== date || !Number.isSafeInteger(starts)) {
        throw new RangeError('Invalid tournament date or draw start.');
    }
    const wall = midnight + starts * MINUTE;
    let guess = wall;
    for (let i = 0; i < 4; i++) {
        const delta = wall - wallTimeOnUtcScale(guess);
        if (!delta) return guess;
        guess += delta;
    }
    throw new RangeError('This draw time does not exist in Montréal.');
}

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').slice(0,15) + 'Z';
const escapeText = (s: string) => s.replace(/\\/g, '\\\\')
    .replace(/[;,]/g, c => '\\' + c).replace(/\r\n|\r|\n/g, '\\n');
const fold = (line: string) => {
    let bytes = 0, out = '';
    for (const c of line) {
        const width = ENCODER.encode(c).length;
        if (bytes + width > 75) { out += '\r\n '; bytes = 1; }
        out += c;
        bytes += width;
    }
    return out;
};

export function calendarSlots(snapshot: Published, rows: Rows, mode: CalendarMode) {
    const draws = new Map(snapshot.draws.map(draw => [draw.id, draw.starts]));
    const slots = rows.flatMap(row => {
        const ice = snapshot.ice[row.game.id];
        const starts = ice && draws.get(ice.draw);
        return starts == null ? [] : [{row, starts, sheet: ice.sheet}];
    }).sort((a,b) => a.starts - b.starts || a.row.game.id.localeCompare(b.row.game.id));
    if (mode === 'confirmed') return slots.filter(({row}) => row.confirmed && !row.result);
    // A confirmed game (including one already scored) takes this time out of the holds file.
    const used = new Set(slots.filter(({row}) => row.confirmed).map(slot => slot.starts));
    return slots.filter(slot => {
        if (slot.row.result || used.has(slot.starts)) return false;
        used.add(slot.starts);
        return true;
    });
}

export function buildTeamCalendar(
    snapshot: Published, rows: Rows, tournamentId: string, seed: number,
    mode: CalendarMode, lang: 'en' | 'fr', now = Date.now(),
) {
    const fr = lang === 'fr';
    const tentative = mode === 'possible';
    const duration = validCalendarDuration(snapshot.gameMinutes) ? snapshot.gameMinutes : LEGACY_GAME_MINUTES;
    const team = snapshot.teams.find(row => row.seed === seed)?.name ?? String(seed);
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BDCC//Calcutta 2027 Team Schedule//EN',
        'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    for (const {row, starts, sheet} of calendarSlots(snapshot, rows, mode)) {
        const start = montrealDrawInstant(snapshot.date, starts);
        const drawKey = tentative ? 'hold-' + stamp(start) : 'game-' + row.game.id;
        const statusLabel = tentative ? (fr ? 'Plage provisoire' : 'Tentative hold') : (fr ? 'Confirmé' : 'Confirmed');
        const label = tentative ? team : row.game.id + ' · ' + team;
        const note = tentative
            ? (fr ? 'Plage possible, non confirmée. Instantané : consulter le tableau pour les changements.'
                  : 'Possible time, not confirmed. Snapshot: check the ladder for changes.')
            : (fr ? 'Instantané : consulter le tableau pour les changements.'
                  : 'Snapshot: check the ladder for changes.');
        lines.push('BEGIN:VEVENT',
            'UID:calcutta-2027-' + encodeURIComponent(tournamentId) + '-' + seed + '-' + encodeURIComponent(drawKey) + '@bdcc.ca',
            'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(start),
            'DTEND:' + stamp(start + duration * MINUTE),
            'SUMMARY:' + escapeText(statusLabel + ': ' + snapshot.title + ' · ' + label),
            'DESCRIPTION:' + escapeText(note),
            ...(!tentative ? ['LOCATION:' + escapeText((fr ? 'Piste ' : 'Sheet ') + sheet)] : []),
            'STATUS:' + (tentative ? 'TENTATIVE' : 'CONFIRMED'), 'TRANSP:OPAQUE',
            'END:VEVENT');
    }
    return lines.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
}
