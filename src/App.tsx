/**
 * Main Application Component
 * Orchestrates the tournament scheduler app - Bilingual (EN/FR)
 *
 * TODO: Refactor this file.
 * - Decompose this component. It handles too many concerns (Routing, Layout, State Initialization).
 * - Move layout structure to a `Layout` component.
 * - Move context providers (Theme, Language) to a wrapper or `index.tsx`.
 * - Consider using a proper Router if navigation complexity increases.
 */

import { useState, useEffect } from 'react';
import { isWebsiteLocked, DATA_EXPIRY_DATE } from './data/config';
import { getTeamDisplayName } from './data/teams';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useGameState } from './hooks/useGameState';
import type { Language } from './data/i18n';
import { translations } from './data/i18n';
import { useTheme } from './hooks/useTheme';

// UI components
import { Header, DisclaimerBanner, Button, LanguageSwitcher } from './components/ui';
import { TeamSelector } from './components/TeamSelector';
import { MatchCard } from './components/MatchCard';
import { PotentialSchedule } from './components/PotentialSchedule';
import { SettingsPanel } from './components/SettingsPanel';
import { LockScreen } from './components/LockScreen';

type View = 'simulator' | 'schedule' | 'settings';

export default function App() {
    const { theme, toggleTheme } = useTheme();
    const [currentView, setCurrentView] = useState<View>('simulator');
    const [lang, setLang] = useState<Language>(() => {
        const saved = localStorage.getItem('calcutta-lang');
        if (saved === 'en' || saved === 'fr') return saved;
        const browserLang = navigator.language.toLowerCase();
        return browserLang.startsWith('fr') ? 'fr' : 'en';
    });

    useEffect(() => {
        localStorage.setItem('calcutta-lang', lang);
    }, [lang]);

    const t = translations[lang];

    if (isWebsiteLocked()) {
        return <LockScreen lang={lang} />;
    }

    const {
        teamId,
        results,
        saveEnabled,
        setTeamId,
        addResult,
        removeLastResult,
        clearResults,
        toggleSaveEnabled,
        clearAllData,
        setOpponentSelection,
        opponentSelections
    } = useLocalStorage();

    const {
        terminalState,
        currentMatchInfo,
        pathHistory,
        recordResult,
        reset,
        undoLast,
        canUndo
    } = useGameState(teamId, results, addResult, clearResults, removeLastResult, opponentSelections);

    const handleChangeTeam = () => {
        setTeamId(null);
        clearResults();
        setCurrentView('simulator');
    };

    const handleClearData = () => {
        clearAllData();
        setCurrentView('simulator');
    };

    const teamName = teamId ? getTeamDisplayName(teamId) : undefined;

    return (
        <div>
            <DisclaimerBanner lang={lang} />
            <Header teamId={teamId ?? undefined} lang={lang} theme={theme} onToggleTheme={toggleTheme}>
                <LanguageSwitcher lang={lang} onChange={setLang} />
            </Header>

            <main className="container">
                {/* Team selection view */}
                {!teamId && (
                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                        <TeamSelector
                            selectedTeamId={teamId}
                            onSelectTeam={setTeamId}
                            lang={lang}
                        />
                    </div>
                )}

                {/* Main dashboard once a team is selected */}
                {teamId && (
                    <div className="dashboard">
                        {/* Sidebar: actions and current match */}
                        <aside className="dashboard-left">
                            <div className={`data-save-banner ${saveEnabled ? 'enabled' : 'disabled'} no-print`}>
                                <div className="data-save-info">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                        <div className="data-save-title">
                                            {lang === 'fr' ? 'Sauvegarde' : 'Storage'}
                                        </div>
                                        {saveEnabled && (
                                            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', fontWeight: 600 }}>
                                                • {lang === 'fr' ? 'Activé' : 'Active'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="data-save-desc" style={{ marginTop: '2px' }}>
                                        {saveEnabled
                                            ? `${lang === 'fr' ? 'Expire le' : 'Expires'} ${new Date(DATA_EXPIRY_DATE).toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', { month: 'short', day: 'numeric' })}`
                                            : (lang === 'fr' ? 'Rien ne sera sauvegardé' : 'Not saving results')}
                                    </div>
                                </div>
                                <button
                                    className={`data-save-toggle ${saveEnabled ? 'on' : 'off'}`}
                                    onClick={toggleSaveEnabled}
                                >
                                    {saveEnabled ? 'ON' : 'OFF'}
                                </button>
                            </div>

                            <nav style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr auto',
                                gap: 'var(--space-2)'
                            }} className="no-print">
                                <Button
                                    variant={currentView !== 'settings' ? 'primary' : 'outline'}
                                    onClick={() => setCurrentView('simulator')}
                                    block
                                >
                                    Dashboard
                                </Button>
                                <Button
                                    variant={currentView === 'settings' ? 'primary' : 'outline'}
                                    onClick={() => setCurrentView('settings')}
                                >
                                    ⚙
                                </Button>
                            </nav>

                            {currentView !== 'settings' && (
                                <MatchCard
                                    matchInfo={currentMatchInfo}
                                    terminalState={terminalState}
                                    pathHistory={pathHistory}
                                    onRecordResult={recordResult}
                                    onReset={reset}
                                    onUndo={undoLast}
                                    canUndo={canUndo}
                                    lang={lang}
                                    opponentSelection={opponentSelections[currentMatchInfo?.id || '']}
                                    onSelectOpponent={setOpponentSelection}
                                />
                            )}

                            {currentView === 'settings' && (
                                <SettingsPanel
                                    saveEnabled={saveEnabled}
                                    onToggleSave={toggleSaveEnabled}
                                    onClearData={handleClearData}
                                    onChangeTeam={handleChangeTeam}
                                    lang={lang}
                                />
                            )}
                        </aside>

                        {/* Main content: schedule projection */}
                        <main className="dashboard-right">
                            <PotentialSchedule
                                teamId={teamId}
                                teamName={teamName}
                                pathHistory={pathHistory}
                                lang={lang}
                                onClose={() => setCurrentView('simulator')}
                                opponentSelections={opponentSelections}
                                onSelectOpponent={setOpponentSelection}
                            />
                        </main>
                    </div>
                )}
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
