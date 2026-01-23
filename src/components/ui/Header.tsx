import type { ReactNode } from 'react';
import type { Language } from '../../data/i18n';

interface HeaderProps {
    teamName?: string;
    lang?: Language;
    children?: ReactNode;
}

export function Header({ teamName, lang = 'en', children }: HeaderProps) {
    return (
        <header className="header" style={{ position: 'relative', padding: 'var(--space-6) var(--space-4) var(--space-4)' }}>
            {children && (
                <div className="no-print" style={{ position: 'absolute', top: 'var(--space-2)', right: 'var(--space-4)' }}>
                    {children}
                </div>
            )}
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
