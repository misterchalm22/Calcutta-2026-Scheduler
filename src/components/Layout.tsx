import { ReactNode } from 'react';
import { DisclaimerBanner, Header, LanguageSwitcher } from './ui';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

interface LayoutProps {
    children: ReactNode;
    teamId?: number | null;
}

export function Layout({ children, teamId }: LayoutProps) {
    const { lang, setLang, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();

    return (
        <div>
            <DisclaimerBanner lang={lang} />
            <Header
                teamId={teamId ?? undefined}
                lang={lang}
                theme={theme}
                onToggleTheme={toggleTheme}
            >
                <LanguageSwitcher lang={lang} onChange={setLang} />
            </Header>

            <main className="container">
                {children}
            </main>

            <footer className="text-center text-sm text-muted" style={{
                padding: 'var(--space-4)',
                marginTop: 'auto'
            }}>
                <p>{t.schedulingOnly}</p>
            </footer>
        </div>
    );
}
