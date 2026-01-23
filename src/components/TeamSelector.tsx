/**
 * Team Selection Component
 * Allows users to select their team from the roster
 */

import { getAllTeams, type Team } from '../data/teams';
import { Card } from './ui';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface TeamSelectorProps {
    selectedTeamId: number | null;
    onSelectTeam: (teamId: number) => void;
    lang: Language;
}

export function TeamSelector({ selectedTeamId, onSelectTeam, lang }: TeamSelectorProps) {
    const t = translations[lang];
    const teams = getAllTeams();

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value) {
            onSelectTeam(parseInt(value, 10));
        }
    };

    return (
        <Card>
            <div className="text-center mb-4">
                <h2>{t.welcome} 👋</h2>
                <p className="text-muted mt-2">
                    {t.selectTeamPrompt}
                </p>
            </div>

            <div>
                <label htmlFor="team-select">{t.yourTeam}</label>
                <select
                    id="team-select"
                    value={selectedTeamId ?? ''}
                    onChange={handleChange}
                    style={{ fontSize: 'var(--font-size-lg)' }}
                >
                    <option value="" disabled>
                        {t.chooseTeam}
                    </option>
                    {teams.map((team: Team) => (
                        <option key={team.id} value={team.id}>
                            Team {team.id}: {team.displayName}
                        </option>
                    ))}
                </select>
            </div>

            {selectedTeamId && (
                <TeamRosterPreview teamId={selectedTeamId} lang={lang} />
            )}
        </Card>
    );
}

/**
 * Team Roster Preview Component
 * Shows the team roster when a team is selected
 */
interface TeamRosterPreviewProps {
    teamId: number;
    lang: Language;
}

function TeamRosterPreview({ teamId, lang }: TeamRosterPreviewProps) {
    const t = translations[lang];
    const teams = getAllTeams();
    const team = teams.find(t => t.id === teamId);

    if (!team) return null;

    return (
        <div className="mt-4" style={{
            background: 'var(--bg-surface-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-4)'
        }}>
            <h4 className="mb-2">{t.teamRoster}</h4>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: 'var(--space-1) var(--space-3)',
                fontSize: 'var(--font-size-sm)'
            }}>
                <span className="text-muted">{t.skip}:</span>
                <span>{team.players.skip}</span>
                <span className="text-muted">{t.third}:</span>
                <span>{team.players.third}</span>
                <span className="text-muted">{t.second}:</span>
                <span>{team.players.second}</span>
                <span className="text-muted">{t.lead}:</span>
                <span>{team.players.lead}</span>
            </div>
        </div>
    );
}
