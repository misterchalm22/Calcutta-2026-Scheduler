import { PathNode } from './ui';

/**
 * Path Display Component
 * Shows the path taken through the bracket
 */
interface PathDisplayProps {
    pathHistory: Array<{ matchId: string; result: 'win' | 'loss' }>;
    currentMatchId?: string;
}

export function PathDisplay({ pathHistory, currentMatchId }: PathDisplayProps) {
    return (
        <div className="path-display mb-4">
            {pathHistory.map((item, index) => (
                <span key={item.matchId} className="flex items-center gap-2">
                    <PathNode matchId={item.matchId} result={item.result} />
                    {(index < pathHistory.length - 1 || currentMatchId) && (
                        <span className="path-arrow">→</span>
                    )}
                </span>
            ))}
            {currentMatchId && <PathNode matchId={currentMatchId} isCurrent />}
        </div>
    );
}
