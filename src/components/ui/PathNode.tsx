import { MATCHES } from '../../data/matches';

interface PathNodeProps {
    matchId: string;
    result?: 'win' | 'loss';
    isCurrent?: boolean;
}

export function PathNode({ matchId, result, isCurrent = false }: PathNodeProps) {
    let className = 'path-node';
    if (isCurrent) {
        className += ' current';
    } else if (result) {
        className += ` ${result}`;
    }

    const match = MATCHES[matchId];
    const icon = result === 'win' ? '✓' : result === 'loss' ? '✗' : '';

    return (
        <span className={className}>
            {icon && <span>{icon}</span>}
            {matchId}
            {match && (
                <span className="text-xs" style={{ opacity: 0.8, fontWeight: 500 }}>
                    ({match.date.split(',')[0].slice(0, 3)} {match.time})
                </span>
            )}
        </span>
    );
}
