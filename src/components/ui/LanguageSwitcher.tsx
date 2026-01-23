import type { Language } from '../../data/i18n';

interface LanguageSwitcherProps {
    lang: Language;
    onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ lang, onChange }: LanguageSwitcherProps) {
    return (
        <div style={{
            display: 'flex',
            background: 'var(--bg-surface-subtle)',
            padding: '2px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border-subtle)',
            fontSize: '0.75rem'
        }}>
            <button
                onClick={() => onChange('en')}
                style={{
                    padding: '2px 8px',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: lang === 'en' ? 'var(--bg-surface)' : 'transparent',
                    color: lang === 'en' ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontWeight: lang === 'en' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontSize: 'inherit'
                }}
            >
                EN
            </button>
            <button
                onClick={() => onChange('fr')}
                style={{
                    padding: '2px 8px',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: lang === 'fr' ? 'var(--bg-surface)' : 'transparent',
                    color: lang === 'fr' ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontWeight: lang === 'fr' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontSize: 'inherit'
                }}
            >
                FR
            </button>
        </div>
    );
}
