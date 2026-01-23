/**
 * Match Card Component
 * Displays current match information and action buttons
 *
 * TODO: Refactor this file. It contains multiple components (MatchCard, PathDisplay, TerminalStateCard)
 * that should be split into their own files. Separation of concerns is needed here.
 */

import { Card, Button, SectionBadge, PathNode } from './ui';
import type { MatchInfo } from '../hooks/useGameState';
import type { TerminalState } from '../types/matches';
import { getTerminalStateLabel, getMatchSource, getHumanizedMatchName } from '../logic/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

import { OpponentSelector } from './OpponentSelector';

interface MatchCardProps {
    matchInfo: MatchInfo | null;
    terminalState: TerminalState | null;
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    onRecordResult: (result: 'win' | 'loss') => void;
    onReset: () => void;
    onUndo: () => void;
    canUndo: boolean;
    lang: Language;
    opponentSelection?: number;
    onSelectOpponent: (matchId: string, teamId: number | null) => void;
}

export function MatchCard({
    matchInfo,
    terminalState,
    pathHistory,
    onRecordResult,
    onReset,
    onUndo,
    canUndo,
    lang,
    opponentSelection,
    onSelectOpponent
}: MatchCardProps) {
    const t = translations[lang];

    // Terminal state renders a summary instead of a match card
    if (terminalState) {
        return (
            <TerminalStateCard
                state={terminalState}
                pathHistory={pathHistory}
                onReset={onReset}
                onUndo={onUndo}
                canUndo={canUndo}
                lang={lang}
            />
        );
    }

    if (!matchInfo) {
        return (
            <Card>
                <div className="text-center text-muted">
                    {lang === 'fr'
                        ? 'Impossible de déterminer le prochain match. Veuillez recommencer.'
                        : 'Unable to determine next match. Please reset and try again.'}
                </div>
            </Card>
        );
    }

    // Determine if the opponents are fixed (from match.teams in data)
    // MatchInfo doesn't explicitly tell us if it's fixed, but we can infer it.
    // If the opponent display name was derived from static data (not selection/description), it's fixed.
    // Actually simpler: we can check MATCHES data by ID.
    // But we don't want to import MATCHES here if we can avoid it.
    // However, OpponentSelector takes an isFixed prop.
    // Let's assume matches with 'teams' property are fixed.
    // We'll perform a quick check using the OpponentSelector logic by passing !matchInfo.isFixed
    // BUT we need to know that from parent or check the data.
    // Since we are inside the component view, let's just make OpponentSelector robust or...
    // Wait, OpponentSelector displays "Fixed Match" if isFixed=true.
    // We want to replace the big "vs XYZ" text with the selector if it's NOT fixed.

    // We should probably pass `isFixed` on `MatchInfo`?
    // Let's check `useGameState`. It returns `MatchInfo`.
    // I can update `MatchInfo` to include `isFixed` or `hasFixedOpponent`.

    return (
        <Card>
            {/* Path visualization */}
            {pathHistory.length > 0 && (
                <PathDisplay pathHistory={pathHistory} currentMatchId={matchInfo.id} />
            )}

            {/* Match info with emphasis on time and opponent */}
            <div className="text-center py-6" style={{ borderBottom: '1px solid var(--color-divider)', marginBottom: 'var(--space-8)' }}>
                <div className="match-id" style={{ marginBottom: 'var(--space-1)', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {getHumanizedMatchName(matchInfo.id)}
                </div>
                {getMatchSource(matchInfo.id, lang) && (
                    <div className="text-muted mb-6" style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500, fontStyle: 'italic' }}>
                        {getMatchSource(matchInfo.id, lang)}
                    </div>
                )}

                {/* Full date and time */}
                <div style={{
                    fontSize: 'var(--font-size-lg)',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: 'var(--space-1)'
                }}>
                    {matchInfo.date}
                </div>
                <div className="match-time" style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-main)', margin: 'var(--space-4) 0' }}>
                    {matchInfo.time}
                </div>

                <div className="match-opponent" style={{ fontSize: '1.25rem', marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ marginRight: '8px' }}>{t.vs}</div>
                    <OpponentSelector
                        matchId={matchInfo.id}
                        selectedTeamId={matchInfo.isFixed ? matchInfo.opponentId : opponentSelection}
                        isFixed={matchInfo.isFixed}
                        onSelect={onSelectOpponent}
                        lang={lang}
                        fixedLabel={matchInfo.opponentDisplay}
                    />
                </div>

                <div className="flex gap-4 justify-center">
                    <span className="badge" style={{ padding: 'var(--space-1) var(--space-3)' }}>
                        {lang === 'fr' ? 'Piste' : 'Sheet'} {matchInfo.sheet}
                    </span>
                    <SectionBadge section={matchInfo.section as 'A' | 'B' | 'C' | 'D' | 'E'} />
                </div>
            </div>

            {/* Result actions */}
            <div className="mt-8">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
                    <Button
                        variant="success"
                        size="lg"
                        onClick={() => onRecordResult('win')}
                        style={{ padding: 'var(--space-5) var(--space-4)', fontSize: '1.2rem' }}
                    >
                        {t.weWon} 🏆
                    </Button>
                    <Button
                        variant="danger"
                        size="lg"
                        onClick={() => onRecordResult('loss')}
                        style={{ padding: 'var(--space-5) var(--space-4)', fontSize: '1.2rem' }}
                    >
                        {t.weLost} <span style={{ color: 'white', marginLeft: '4px', fontWeight: 800 }}>✕</span>
                    </Button>
                </div>

                <div style={{ marginTop: 'var(--space-6)' }}>
                    <Button
                        variant="outline"
                        onClick={onReset}
                        block
                        style={{ background: 'var(--bg-surface-subtle)', borderColor: 'var(--color-border)' }}
                    >
                        🔄 {t.startOver}
                    </Button>
                    {canUndo && (
                        <Button variant="outline" onClick={onUndo} block className="mt-2" style={{ border: 'none', color: 'var(--text-muted)' }}>
                            ↩️ {t.undoLast}
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
}

/**
 * Path Display Component
 * Shows the path taken through the bracket
 */
interface PathDisplayProps {
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    currentMatchId: string;
}

function PathDisplay({ pathHistory, currentMatchId }: PathDisplayProps) {
    return (
        <div className="path-display mb-4">
            {pathHistory.map((item, index) => (
                <span key={item.matchId} className="flex items-center gap-2">
                    <PathNode matchId={item.matchId} result={item.result} />
                    {index < pathHistory.length - 1 && <span className="path-arrow">→</span>}
                </span>
            ))}
            {pathHistory.length > 0 && <span className="path-arrow">→</span>}
            <PathNode matchId={currentMatchId} isCurrent />
        </div>
    );
}

/**
 * Terminal State Card Component
 * Shows when tournament path is complete
 */
interface TerminalStateCardProps {
    state: TerminalState;
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    onReset: () => void;
    onUndo: () => void;
    canUndo: boolean;
    lang: Language;
}

function TerminalStateCard({
    state,
    pathHistory,
    onReset,
    onUndo,
    canUndo,
    lang
}: TerminalStateCardProps) {
    const t = translations[lang];
    const isWinner = state !== 'OUT';
    const label = getTerminalStateLabel(state, lang);

    return (
        <Card>
            {/* Path taken */}
            {pathHistory.length > 0 && (
                <div className="path-display mb-4">
                    {pathHistory.map((item, index) => (
                        <span key={item.matchId} className="flex items-center gap-2">
                            <PathNode matchId={item.matchId} result={item.result} />
                            {index < pathHistory.length - 1 && <span className="path-arrow">→</span>}
                        </span>
                    ))}
                </div>
            )}

            <div className="terminal-state">
                <div className="terminal-state-icon">
                    {isWinner ? '🎉' : '😢'}
                </div>
                <h2 className="terminal-state-title" style={{
                    color: isWinner ? 'var(--color-success)' : 'var(--text-secondary)'
                }}>
                    {label}
                </h2>
                <p className="text-muted mt-2">
                    {isWinner ? t.congratulations : t.betterLuck}
                </p>
            </div>

            <div className="flex gap-3 mt-6">
                {canUndo && (
                    <Button variant="outline" onClick={onUndo} className="flex-1">
                        ↩️ {t.undoLast}
                    </Button>
                )}
                <Button variant="primary" onClick={onReset} block={!canUndo}>
                    🔄 {t.startOver}
                </Button>
            </div>
        </Card>
    );
}
