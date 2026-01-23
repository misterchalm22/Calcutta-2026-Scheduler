import { PotentialGame } from '../logic/potentialSchedule';
import { Language } from '../data/i18n';
import { SectionBadge } from './ui';
import { getMatchSource, getHumanizedMatchName } from '../logic/matches';
import { OpponentSelector } from './OpponentSelector';

interface GameSlotProps {
    game: PotentialGame;
    lang: Language;
    opponentSelection?: number;
    onSelectOpponent: (matchId: string, teamId: number | null) => void;
    myTeamId: number;
}

export function GameSlot({ game, lang, opponentSelection, onSelectOpponent, myTeamId }: GameSlotProps) {
    const { match, condition } = game;
    const isDefinite = condition === 'definite';
    const source = getMatchSource(match.id, lang);

    const isFixedMatch = !!match.teams && match.teams.length === 2;
    const fixedOpponentId = isFixedMatch && match.teams
        ? match.teams.find(id => id !== myTeamId && id !== undefined)
        : undefined;

    return (
        <div className={`game-slot ${isDefinite ? 'definite' : 'possible'}`}>
            <div className="flex flex-col" style={{ minWidth: '80px' }}>
                <div className="game-time">{match.time}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                    {lang === 'fr' ? 'Piste' : 'Sheet'} {match.sheet}
                </div>
            </div>
            <div className="game-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <span className="game-id">
                        {isDefinite ? '🎯' : '❓'} {getHumanizedMatchName(match.id)}
                    </span>
                    <SectionBadge section={match.section} />

                    {/* Opponent Selection UI */}
                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                        <OpponentSelector
                            matchId={match.id}
                            selectedTeamId={isFixedMatch ? fixedOpponentId : opponentSelection}
                            isFixed={isFixedMatch}
                            onSelect={onSelectOpponent}
                            lang={lang}
                            showVs={true}
                        />
                    </div>
                </div>
                {source && !opponentSelection && (
                    <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)', fontWeight: 500 }}>
                        {source}
                    </div>
                )}
            </div>
        </div>
    );
}
