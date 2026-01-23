import { Card, Button, PathNode } from './ui';
import type { TerminalState } from '../types/matches';
import { getTerminalStateLabel } from '../logic/matches';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface TerminalStateCardProps {
    state: TerminalState;
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    onReset: () => void;
    onUndo: () => void;
    canUndo: boolean;
    lang: Language;
}

export function TerminalStateCard({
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
