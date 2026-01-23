/**
 * Main Application Component
 * Orchestrates the tournament scheduler app - Bilingual (EN/FR)
 */

import { useState, useEffect } from 'react';
import { isWebsiteLocked } from './data/config';
import { getTeamDisplayName } from './data/teams';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useGameState } from './hooks/useGameState';
import type { Language } from './data/i18n';
import { translations } from './data/i18n';

// Components
import { Header, DisclaimerBanner, Button, LanguageSwitcher } from './components/ui';
import { TeamSelector } from './components/TeamSelector';
import { MatchCard } from './components/MatchCard';
import { PotentialSchedule } from './components/PotentialSchedule';
import { SettingsPanel } from './components/SettingsPanel';
import { LockScreen } from './components/LockScreen';

type View = 'simulator' | 'schedule' | 'settings';

export default function App() {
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
        clearAllData
    } = useLocalStorage();

    const {
        terminalState,
        currentMatchInfo,
        pathHistory,
        isSimulating,
        recordResult,
        startSimulation,
        exitSimulation,
        reset,
        undoLast,
        canUndo
    } = useGameState(teamId, results, addResult, clearResults, removeLastResult);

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
            <LanguageSwitcher lang={lang} onChange={setLang} />
            <Header teamName={teamName} lang={lang} />

            <main className="container">
                {/* PROMINENT DATA SAVE TOGGLE - Always visible when team selected */}
                {teamId && (
                    <div className={`data-save-banner ${saveEnabled ? 'enabled' : 'disabled'} no-print`}>
                        <div className="data-save-info">
                            <div className="data-save-title">
                                {lang === 'fr' ? 'Sauvegarde des données' : 'Data Storage'}
                            </div>
                            <div className="data-save-desc">
                                {saveEnabled
                                    ? (lang === 'fr' ? 'Vos résultats seront mémorisés' : 'Your results will be remembered')
                                    : (lang === 'fr' ? 'Rien ne sera sauvegardé' : 'Nothing will be saved')}
                            </div>
                        </div>
                        <button
                            className={`data-save-toggle ${saveEnabled ? 'on' : 'off'}`}
                            onClick={toggleSaveEnabled}
                        >
                            {saveEnabled ? 'ON' : 'OFF'}
                        </button>
                    </div>
                )}

                {/* Team not selected */}
                {!teamId && (
                    <TeamSelector
                        selectedTeamId={teamId}
                        onSelectTeam={setTeamId}
                        lang={lang}
                    />
                )}

                {/* Team selected */}
                {teamId && (
                    <>
                        {/* Navigation */}
                        <nav style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr auto',
                            gap: 'var(--space-2)',
                            marginBottom: 'var(--space-4)'
                        }} className="no-print">
                            <Button
                                variant={currentView === 'simulator' ? 'primary' : 'outline'}
                                onClick={() => {
                                    exitSimulation();
                                    setCurrentView('simulator');
                                }}
                            >
                                {t.simulator}
                            </Button>
                            <Button
                                variant={currentView === 'schedule' ? 'primary' : 'outline'}
                                onClick={() => setCurrentView('schedule')}
                            >
                                {t.schedule}
                            </Button>
                            <Button
                                variant={currentView === 'settings' ? 'primary' : 'outline'}
                                onClick={() => setCurrentView('settings')}
                            >
                                ⚙
                            </Button>
                        </nav>

                        {/* Mode toggle for simulator */}
                        {currentView === 'simulator' && (
                            <div style={{
                                display: 'flex',
                                gap: 'var(--space-2)',
                                marginBottom: 'var(--space-4)',
                                justifyContent: 'center'
                            }} className="no-print">
                                <Button
                                    variant={!isSimulating ? 'success' : 'outline'}
                                    size="sm"
                                    onClick={exitSimulation}
                                >
                                    {t.trackResults}
                                </Button>
                                <Button
                                    variant={isSimulating ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={startSimulation}
                                >
                                    {t.whatIfMode}
                                </Button>
                            </div>
                        )}

                        {/* Content */}
                        {currentView === 'simulator' && (
                            <MatchCard
                                matchInfo={currentMatchInfo}
                                terminalState={terminalState}
                                pathHistory={pathHistory}
                                isSimulating={isSimulating}
                                onRecordResult={recordResult}
                                onReset={reset}
                                onUndo={undoLast}
                                canUndo={canUndo}
                                lang={lang}
                            />
                        )}

                        {currentView === 'schedule' && (
                            <PotentialSchedule
                                teamId={teamId}
                                lang={lang}
                                onClose={() => setCurrentView('simulator')}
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
                    </>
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
