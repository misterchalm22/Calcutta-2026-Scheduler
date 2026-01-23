import { useState } from 'react';
import { getAllTeams } from '../data/teams';
import { TeamNameDisplay } from './TeamNameDisplay';
import type { Language } from '../data/i18n';

interface OpponentSelectorProps {
    matchId: string;
    selectedTeamId?: number;
    isFixed?: boolean;
    onSelect: (matchId: string, teamId: number | null) => void;
    lang: Language;
    fixedLabel?: string;
    showVs?: boolean;
}

export function OpponentSelector({
    matchId,
    selectedTeamId,
    isFixed = false,
    onSelect,
    lang,
    fixedLabel,
    showVs = false
}: OpponentSelectorProps) {

    const [isEditing, setIsEditing] = useState(false);
    const allTeams = getAllTeams();

    const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === '') {
            onSelect(matchId, null);
        } else {
            onSelect(matchId, parseInt(val));
            setIsEditing(false);
        }
    };

    const clearSelection = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSelect(matchId, null);
    };

    if (isFixed) {
        // If we know the fixed team ID, show it with tooltip
        if (selectedTeamId) {
            const team = allTeams.find(t => t.id === selectedTeamId);
            if (team) {
                return (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        {showVs && <span style={{ marginRight: '2px' }}>vs</span>}
                        <span className="text-muted" style={{ fontWeight: 'normal', fontSize: '0.9em' }}>
                            {lang === 'fr' ? '(Fixe)' : '(Fixed)'}
                        </span>
                        <TeamNameDisplay team={team} showInfoIcon={true} />
                    </div>
                );
            }
        }
        return (
            <span>
                {showVs && <span style={{ marginRight: '4px' }}>vs</span>}
                <span className="text-muted">{fixedLabel || (lang === 'fr' ? 'Adversaire prédéterminé' : 'Fixed Match')}</span>
            </span>
        );
    }

    if (selectedTeamId) {
        const team = allTeams.find(t => t.id === selectedTeamId);
        if (team) {
            return (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    {showVs && <span>vs</span>}
                    <TeamNameDisplay team={team} showInfoIcon={true} highContrast />
                    <button
                        className="btn-icon-sm"
                        onClick={clearSelection}
                        title={lang === 'fr' ? 'Effacer la sélection' : 'Clear selection'}
                        style={{
                            opacity: 0.5,
                            cursor: 'pointer',
                            border: 'none',
                            background: 'transparent',
                            padding: '0 4px',
                            fontSize: '1.2em'
                        }}
                    >
                        ✕
                    </button>
                    <style>{`
                        .btn-icon-sm:hover {
                            opacity: 1 !important;
                            color: var(--color-danger);
                        }
                    `}</style>
                </div>
            );
        }
    }

    if (isEditing) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <select
                    autoFocus
                    onBlur={() => setIsEditing(false)}
                    onChange={handleSelect}
                    value={selectedTeamId || ''}
                    style={{
                        fontSize: '0.875rem',
                        padding: '2px 4px',
                        maxWidth: '220px'
                    }}
                >
                    <option value="">{lang === 'fr' ? 'Sélectionner...' : 'Select team...'}</option>
                    {allTeams.sort((a, b) => a.displayName.localeCompare(b.displayName)).map(t => (
                        <option key={t.id} value={t.id}>{t.displayName}</option>
                    ))}
                </select>
            </div>
        );
    }

    return (
        <div
            className="opponent-placeholder"
            onClick={() => setIsEditing(true)}
            title={lang === 'fr' ? 'Cliquez pour sélectionner un adversaire' : 'Click to select opponent'}
            style={{
                cursor: 'pointer',
                color: 'var(--text-muted)',
                fontStyle: 'italic',
                fontSize: '0.875rem',
                border: '1px dashed var(--border-color)',
                padding: '2px 8px',
                borderRadius: '4px',
                display: 'inline-block',
                transition: 'all 0.2s'
            }}
        >
            {lang === 'fr' ? 'Choisir adversaire...' : 'Select opponent...'}
            <style>{`
                .opponent-placeholder:hover {
                    background: var(--bg-surface-hover);
                    border-color: var(--color-primary);
                    color: var(--color-primary);
                }
            `}</style>
        </div>
    );
}
