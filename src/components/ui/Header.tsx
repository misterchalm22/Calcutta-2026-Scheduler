import type { ReactNode } from 'react';
import type { Language } from '../../data/i18n';
import type { Theme } from '../../contexts/ThemeContext';
import { getTeamById } from '../../data/teams';
import { TeamNameDisplay } from '../TeamNameDisplay';

interface HeaderProps {
    teamId?: number;
    lang?: Language;
    theme?: Theme;
    onToggleTheme?: () => void;
    children?: ReactNode;
}

export function Header({ teamId, lang = 'en', theme, onToggleTheme, children }: HeaderProps) {
    const team = teamId ? getTeamById(teamId) : undefined;

    return (
        <header className="header" style={{
            padding: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)'
        }}>
            {/* Controls Row - Always top right, no overlap */}
            <div className="no-print" style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 'var(--space-3)',
                width: '100%'
            }}>
                {onToggleTheme && (
                    <button
                        onClick={onToggleTheme}
                        style={{
                            background: 'none',
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-full)',
                            padding: '6px 10px',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-main)',
                            lineHeight: 1
                        }}
                        title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                        aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                    >
                        {theme === 'light' ? '🌙' : '☀️'}
                    </button>
                )}
                {children}
            </div>

            {/* Title Section */}
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ marginTop: 0 }}>🥌 {lang === 'fr' ? 'Planificateur Calcutta' : 'Calcutta Planner'}</h1>
                <p className="header-subtitle">
                    {lang === 'fr' ? "Club de curling de Baie-d'Urfé" : "Baie d'Urfe Curling Club"} • 2026
                </p>
                {team && (
                    <div className="header-team">
                        <TeamNameDisplay team={team} showInfoIcon showTeamId highContrast />
                    </div>
                )}
            </div>
        </header>
    );
}
