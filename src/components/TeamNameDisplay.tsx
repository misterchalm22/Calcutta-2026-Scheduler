import { Team } from '../data/teams';
import { Tooltip } from './ui/Tooltip';
import type { Language } from '../data/i18n';

interface TeamNameDisplayProps {
    team: Team;
    lang?: Language; // For potential i18n of roles
    showInfoIcon?: boolean;
    highContrast?: boolean;
    showTeamId?: boolean;
}

export function TeamNameDisplay({
    team,
    showInfoIcon = true,
    highContrast = false,
    showTeamId = false
}: TeamNameDisplayProps) {
    // We'll use a tooltip that can be triggered by hovering the name OR clicking the icon
    // The icon provides a clear touch target for mobile
    const displayLabel = showTeamId ? `Team ${team.id}: ${team.displayName}` : team.displayName;

    const RosterContent = (
        <div style={{ textAlign: 'left', minWidth: '180px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px' }}>
                {displayLabel}
            </div>
            <div style={{ fontSize: '0.8rem', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px' }}>
                <span style={{ opacity: 0.7 }}>Skip:</span> <span style={{ fontWeight: 500 }}>{team.players.skip}</span>
                <span style={{ opacity: 0.7 }}>Third:</span> <span style={{ fontWeight: 500 }}>{team.players.third}</span>
                <span style={{ opacity: 0.7 }}>Second:</span> <span style={{ fontWeight: 500 }}>{team.players.second}</span>
                <span style={{ opacity: 0.7 }}>Lead:</span> <span style={{ fontWeight: 500 }}>{team.players.lead}</span>
            </div>
        </div>
    );

    return (
        <div
            className="team-name-display"
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
                justifyContent: 'center',
                maxWidth: '100%'
            }}
        >
            <Tooltip content={RosterContent}>
                <span style={{
                    fontWeight: highContrast ? 700 : 600,
                    cursor: 'help',
                    borderBottom: '1px dotted currentColor'
                }}>
                    {displayLabel}
                </span>
            </Tooltip>

            {showInfoIcon && (
                <Tooltip content={RosterContent}>
                    <button
                        type="button"
                        aria-label={`View roster for ${team.displayName}`}
                        style={{
                            background: 'var(--bg-surface-subtle, #edf2f7)',
                            border: '1px solid var(--border-color, #cbd5e0)',
                            borderRadius: '50%',
                            width: '18px',
                            height: '18px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.7em',
                            fontWeight: 'bold',
                            color: 'var(--text-muted, #718096)',
                            cursor: 'pointer',
                            padding: 0
                        }}
                    >
                        i
                    </button>
                </Tooltip>
            )}
        </div>
    );
}
