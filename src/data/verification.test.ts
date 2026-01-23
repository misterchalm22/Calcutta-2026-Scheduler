
import { describe, it, expect } from 'vitest';
import { MATCHES, STARTING_MATCHES } from './matches';
import { getMatchSource, DAYS_ORDER } from '../logic/matches';
import type { Match } from '../types/matches';
import * as fs from 'fs';
import * as path from 'path';

// Helper to parse date/time into a comparable number (minutes from start of tournament)
const getMatchTimeValue = (match: Match): number => {
    const dayIndex = DAYS_ORDER.indexOf(match.day);
    if (dayIndex === -1) throw new Error(`Invalid day for match ${match.id}: ${match.day}`);

    // Parse time string e.g. "6:45 PM", "11:00 AM"
    const [timeStr, period] = match.time.split(' ');
    const [hoursStr, minutesStr] = timeStr.split(':');
    let hours = parseInt(hoursStr);
    const minutes = parseInt(minutesStr);

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    // value = days * 24 * 60 + hours * 60 + minutes
    return (dayIndex * 24 * 60) + (hours * 60) + minutes;
};

describe('Schedule Verification', () => {
    const reportPath = path.join(process.cwd(), 'test-results', 'ladder_verification.txt');

    // Ensure test-results dir exists
    if (!fs.existsSync(path.dirname(reportPath))) {
        fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    }

    const reportLines: string[] = [];
    const log = (msg: string) => reportLines.push(msg);

    it('should generate a human-readable report', () => {
        log("CALCUTTA 2026 SCHEDULER - VERIFICATION REPORT");
        log("=============================================\n");
    });

    it('should match code logic with text descriptions (Source of Truth)', () => {
        log("SECTION 1: Source of Truth Verification");
        log("---------------------------------------");

        let errors = 0;

        Object.values(MATCHES).forEach(match => {
            const sourceText = getMatchSource(match.id, 'en');
            log(`Checking ${match.id} (Source: "${sourceText}")...`);

            if (!sourceText) {
                // Starting matches might verify differently, but let's see. 
                // A1-A9 are starting matches, source is "Opening Match"
                if (['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'].includes(match.id)) {
                    return;
                }
            }

            // Parse source text to find expected dependencies
            // Patterns: "Winner/Loser [of] X", "Winner X vs Winner Y", "Loser X & Loser Y"
            const sources: { type: 'win' | 'loss', matchId: string }[] = [];

            // Simple regex to find match IDs with context
            // We look for patterns like "Winner [of] A1", "Loser A15"
            // We have to be careful not to double count or miss.

            // Normalized text
            const text = sourceText.replace(/ of /g, ' ');

            // Split by "vs" or "&" to get parts
            const parts = text.split(/ vs | & /);

            parts.forEach(part => {
                part = part.trim();
                if (part.includes('Winner')) {
                    const matchId = part.split(' ').pop();
                    if (matchId && MATCHES[matchId]) {
                        sources.push({ type: 'win', matchId });
                    }
                } else if (part.includes('Loser') || part.includes('Perdant')) {
                    const matchId = part.split(' ').pop();
                    if (matchId && MATCHES[matchId]) {
                        sources.push({ type: 'loss', matchId });
                    }
                }
            });

            // Now verify backwards links
            // If text says "Winner A1", then A1.winNext MUST be match.id
            // If text says "Loser A1", then A1.lossNext MUST be match.id

            sources.forEach(src => {
                const feeder = MATCHES[src.matchId];
                if (src.type === 'win') {
                    if (feeder.winNext !== match.id) {
                        log(`  [ERROR] Text says ${match.id} comes from Winner ${src.matchId}, but ${src.matchId}.winNext is ${feeder.winNext}`);
                        errors++;
                    } else {
                        log(`  [OK] verified link from Winner ${src.matchId}`);
                    }
                } else {
                    if (feeder.lossNext !== match.id) {
                        log(`  [ERROR] Text says ${match.id} comes from Loser ${src.matchId}, but ${src.matchId}.lossNext is ${feeder.lossNext}`);
                        errors++;
                    } else {
                        log(`  [OK] verified link from Loser ${src.matchId}`);
                    }
                }
            });

            if (sources.length === 0 && !['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'].includes(match.id)) {
                log(`  [WARNING] No parseable sources found in text "${sourceText}"`);
            }
        });

        expect(errors).toBe(0);
        log("\n");
    });

    it('should ensure temporal consistency (no time travel)', () => {
        log("SECTION 2: Temporal Consistency Check");
        log("-------------------------------------");

        let errors = 0;

        // Build graph: matchId -> [nextMatches]
        Object.values(MATCHES).forEach(match => {
            const currentTime = getMatchTimeValue(match);
            const nextIds = [];
            if (match.winNext && MATCHES[match.winNext]) nextIds.push({ id: match.winNext, type: 'win' });
            if (match.lossNext && MATCHES[match.lossNext]) nextIds.push({ id: match.lossNext, type: 'loss' });

            nextIds.forEach(next => {
                const nextMatch = MATCHES[next.id];
                const nextTime = getMatchTimeValue(nextMatch);

                if (nextTime <= currentTime) {
                    log(`  [ERROR] Time Travel detected!`);
                    log(`    From: ${match.id} (${match.day} ${match.time})`);
                    log(`    To (${next.type}): ${nextMatch.id} (${nextMatch.day} ${nextMatch.time})`);
                    errors++;
                } else {
                    // log(`  [OK] ${match.id} -> ${nextMatch.id} is chronologically valid`);
                }
            });
        });

        if (errors === 0) log("  All temporal paths valid.");
        expect(errors).toBe(0);
        log("\n");
    });

    it('should ensure no sheet scheduling collisions', () => {
        log("SECTION 3: Sheet Collision Check");
        log("--------------------------------");
        let errors = 0;
        const occupied = new Map<string, string>();

        Object.values(MATCHES).forEach(match => {
            // Key: "monday-6:45 PM-2"
            const key = `${match.day}-${match.time}-${match.sheet}`;
            if (occupied.has(key)) {
                log(`  [ERROR] Collision detected! Match ${match.id} conflicts with ${occupied.get(key)} on ${match.day} @ ${match.time}, Sheet ${match.sheet}`);
                errors++;
            } else {
                occupied.set(key, match.id);
            }
        });

        if (errors === 0) log("  No sheet collisions found.");
        expect(errors).toBe(0);
        log("\n");
    });

    it('should generate exhaustive team paths report', () => {
        const pathsReportPath = path.join(process.cwd(), 'test-results', 'team_paths.txt');
        const lines: string[] = [];
        const logPath = (msg: string) => lines.push(msg);

        logPath("CALCUTTA 2026 - EXHAUSTIVE TEAM PATH COMBINATIONS");
        logPath("==================================================");

        const visitedMatches = new Set<string>();

        // Helper to traverse paths
        function traverse(matchId: string, currentPath: string[], results: string[]) {
            const match = MATCHES[matchId];
            if (!match) {
                // If matchId is not in MATCHES, it might be a terminal string like 'CHAMPION'
                results.push([...currentPath, matchId].join(" -> "));
                return;
            }

            // Mark as visited
            visitedMatches.add(matchId);

            // Win path
            if (match.winNext) {
                traverse(match.winNext, [...currentPath, `${matchId} (Win)`], results);
            } else {
                results.push([...currentPath, `${matchId} (Win -> ???)`].join(" -> "));
            }

            // Loss path
            if (match.lossNext) {
                traverse(match.lossNext, [...currentPath, `${matchId} (Loss)`], results);
            } else {
                results.push([...currentPath, `${matchId} (Loss -> ???)`].join(" -> "));
            }
        }

        // Iterate through all teams 1-19
        const teamIds = Object.keys(STARTING_MATCHES).map(Number).sort((a, b) => a - b);

        teamIds.forEach(teamId => {
            const startMatchId = STARTING_MATCHES[teamId];
            logPath(`\nTEAM ${teamId} (Starts in ${startMatchId})`);
            logPath(`--------------------------------`);

            const paths: string[] = [];
            traverse(startMatchId, [], paths);

            paths.forEach(p => logPath(p));
        });

        fs.writeFileSync(pathsReportPath, lines.join('\n'));
        console.log(`Team Paths Report written to ${pathsReportPath}`);

        // REACHABILITY CHECK
        const allMatchIds = Object.keys(MATCHES);
        const unreachable = allMatchIds.filter(id => !visitedMatches.has(id));

        if (unreachable.length > 0) {
            console.error(`[ERROR] Unreachable matches found: ${unreachable.join(', ')}`);
            throw new Error(`Unreachable matches found: ${unreachable.join(', ')}`);
        } else {
            console.log("[OK] All matches are reachable from starting positions.");
        }
    });

    it('should verify starting teams consistency', () => {
        log("SECTION 4: Starting Teams Consistency");
        log("-------------------------------------");
        let errors = 0;

        Object.entries(STARTING_MATCHES).forEach(([teamIdStr, matchId]) => {
            const teamId = Number(teamIdStr);
            const match = MATCHES[matchId];

            if (!match) {
                log(`  [ERROR] Team ${teamId} starts in ${matchId}, but match does not exist.`);
                errors++;
                return;
            }

            if (!match.teams || !match.teams.includes(teamId)) {
                // Some matches might not have 'teams' array explicitly if determined by winners? 
                // But starting matches MUST have them.
                log(`  [ERROR] Team ${teamId} starts in ${matchId}, but match.teams is [${match.teams ? match.teams.join(',') : 'undefined'}]`);
                errors++;
            } else {
                // log(`  [OK] Team ${teamId} is in ${matchId}`);
            }
        });

        if (errors === 0) log("  All starting teams are correctly placed in their matches.");
        expect(errors).toBe(0);
        log("\n");
    });

    it('should write the report to disk', () => {
        fs.writeFileSync(reportPath, reportLines.join('\n'));
        console.log(`Report written to ${reportPath}`);
    });
});
