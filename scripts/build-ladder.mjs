// Dependency-free entry point. Run with Node 22.18+ (native TS type stripping).
import { readFileSync } from 'node:fs';
import { buildSchedule, defaultDraws } from '../src/ladder2027/schedule.ts';

try {
    const arg = process.argv[2];
    if (!arg) throw new Error('Usage: npm run ladder -- <team-count | organizer.json>');
    const template = { draws: defaultDraws(), gapMinutes: 135,
        saturdayFinals: 'sat-finals', sundayFinals: 'sun-finals' };
    let roster, options;
    if (/^[0-9]+$/.test(arg)) {
        const n = Number(arg);
        if (!Number.isSafeInteger(n) || n > 40) {
            throw new Error('This ice template cannot give more than 40 teams three games. Use an organizer file for other ice.');
        }
        roster = Array.from({length: n}, (_, i) => i + 1);
        options = template;
    } else {
        const config = JSON.parse(readFileSync(arg, 'utf8'));
        roster = config.roster;
        options = { ...template, ...config.ice };
    }
    const result = buildSchedule(roster, options);
    const output = result.ok ? { ...result, audit: {
        ...result.audit, gamesByTeam: Object.fromEntries(result.audit.gamesByTeam)
    }} : { ...result, shortestCandidate: Number.isFinite(result.shortestCandidate) ? result.shortestCandidate : null };
    console.log(JSON.stringify(output, null, 2));
    if (!result.ok) process.exitCode = 2;
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
