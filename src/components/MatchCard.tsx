/**
 * Match Card Component
 * Displays current match information and action buttons
 */

import { Card, Button, SectionBadge, PathNode } from './ui';
import type { MatchInfo } from '../hooks/useGameState';
import type { TerminalState } from '../data/matches';
import { getTerminalStateLabel } from '../data/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface MatchCardProps {
    matchInfo: MatchInfo | null;
    terminalState: TerminalState | null;
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    isSimulating: boolean;
    onRecordResult: (result: 'win' | 'loss') => void;
    onReset: () => void;
    onUndo: () => void;
    canUndo: boolean;
    lang: Language;
}

export function MatchCard({
    matchInfo,
    terminalState,
    pathHistory,
    isSimulating,
    onRecordResult,
    onReset,
    onUndo,
    canUndo,
    lang
}: MatchCardProps) {
    const t = translations[lang];

    // Show terminal state if tournament path is complete
    if (terminalState) {
        return (
            <TerminalStateCard
                state={terminalState}
                pathHistory={pathHistory}
                onReset={onReset}
                onUndo={onUndo}
                canUndo={canUndo}
                isSimulating={isSimulating}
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

    return (
        <Card>
            {/* Simulation indicator */}
            {isSimulating && (
                <div style={{
                    background: 'var(--color-info)',
                    color: 'white',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 'var(--space-4)',
                    textAlign: 'center',
                    fontSize: 'var(--font-size-sm)'
                }}>
                    🔮 {t.simulationMode} — {t.simulationDesc}
                </div>
            )}

            {/* Path visualization */}
            {pathHistory.length > 0 && (
                <PathDisplay pathHistory={pathHistory} currentMatchId={matchInfo.id} />
            )}

            {/* Match info card */}
            <div className="match-card">
                <div className="match-id">
                    {t.game} {matchInfo.id}
                </div>

                {/* Full date and time - very prominent */}
                <div style={{
                    fontSize: 'var(--font-size-xl)',
                    fontWeight: 700,
                    color: 'var(--color-blue)',
                    marginBottom: 'var(--space-2)'
                }}>
                    {matchInfo.date}
                </div>
                <div className="match-time">
                    {matchInfo.time}
                </div>

                <div className="match-opponent">
                    {t.vs} <strong>{matchInfo.opponentDisplay}</strong>
                </div>

                <div className="flex gap-3 justify-center mb-4">
                    <span className="badge">{lang === 'fr' ? 'Piste' : 'Sheet'} {matchInfo.sheet}</span>
                    <SectionBadge section={matchInfo.section as 'A' | 'B' | 'C' | 'D' | 'E'} />
                </div>
            </div>

            {/* Action buttons */}
            <div className="mt-4">
                <div className="flex gap-3">
                    <Button
                        variant="success"
                        size="lg"
                        onClick={() => onRecordResult('win')}
                        className="flex-1"
                    >
                        {t.weWon} 🏆
                    </Button>
                    <Button
                        variant="danger"
                        size="lg"
                        onClick={() => onRecordResult('loss')}
                        className="flex-1"
                    >
                        {t.weLost} ❌
                    </Button>
                </div>

                <div className="flex gap-3 mt-3">
                    {canUndo && (
                        <Button variant="outline" onClick={onUndo} className="flex-1">
                            ↩️ {t.undoLast}
                        </Button>
                    )}
                    <Button variant="secondary" onClick={onReset} className="flex-1">
                        🔄 {t.startOver}
                    </Button>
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
    isSimulating: boolean;
    lang: Language;
}

function TerminalStateCard({
    state,
    pathHistory,
    onReset,
    onUndo,
    canUndo,
    isSimulating,
    lang
}: TerminalStateCardProps) {
    const t = translations[lang];
    const isWinner = state !== 'OUT';
    const label = getTerminalStateLabel(state, lang);

    return (
        <Card>
            {isSimulating && (
                <div style={{
                    background: 'var(--color-info)',
                    color: 'white',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 'var(--space-4)',
                    textAlign: 'center',
                    fontSize: 'var(--font-size-sm)'
                }}>
                    🔮 {t.simulationMode} — {t.potentialOutcome}
                </div>
            )}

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
                    🔄 {isSimulating ? t.tryAnotherPath : t.startOver}
                </Button>
            </div>
        </Card>
    );
}
