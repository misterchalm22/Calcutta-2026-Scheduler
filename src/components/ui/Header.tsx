import type { ReactNode } from 'react';
import type { Language } from '../../data/i18n';
import type { Theme } from '../../hooks/useTheme';

interface HeaderProps {
    teamName?: string;
    lang?: Language;
    theme?: Theme;
    onToggleTheme?: () => void;
    children?: ReactNode;
}

export function Header({ teamName, lang = 'en', theme, onToggleTheme, children }: HeaderProps) {
    return (
        <header className="header" style={{ position: 'relative', padding: 'var(--space-6) var(--space-4) var(--space-4)' }}>
            <div className="no-print" style={{
                position: 'absolute',
                top: 'var(--space-2)',
                right: 'var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)'
            }}>
                {onToggleTheme && (
                    <button
                        onClick={onToggleTheme}
                        style={{
                            background: 'none',
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-full)',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-main)'
                        }}
                        title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                    >
                        {theme === 'light' ? '🌙' : '☀️'}
                    </button>
                )}
                {children}
            </div>

            <h1>🥌 {lang === 'fr' ? 'Planificateur Calcutta' : 'Calcutta Planner'}</h1>
            <p className="header-subtitle">
                {lang === 'fr' ? "Club de curling de Baie-d'Urfé" : "Baie d'Urfe Curling Club"} • 2026
            </p>
            {teamName && (
                <p style={{ marginTop: 'var(--space-1)', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {teamName}
                </p>
            )}
        </header>
    );
}
