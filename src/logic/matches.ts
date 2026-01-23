import { Match, TerminalState } from '../types/matches';
import { MATCHES, STARTING_MATCHES } from '../data/matches';

/**
 * Get a human-readable name for a match ID
 */
export function getHumanizedMatchName(matchId: string): string {
    const match = MATCHES[matchId];
    if (match && match.description && (match.description.includes('final') || match.description.includes('Final'))) {
        return match.description.replace('_', ' ');
    }

    return matchId.replace('_', ' ');
}

export const getMatchById = (id: string): Match | undefined => MATCHES[id];
export const getStartingMatch = (teamId: number): string | undefined => STARTING_MATCHES[teamId];

export const isTerminalState = (state: string | null): state is TerminalState => {
    return state === 'CHAMPION' ||
        state === 'A_WINNER' ||
        state === 'B_WINNER' ||
        state === 'C_WINNER' ||
        state === 'D_WINNER' ||
        state === 'E_WINNER' ||
        state === 'OUT';
};

export const getTerminalStateLabel = (state: TerminalState, lang: 'en' | 'fr' = 'en'): string => {
    const labels = {
        en: {
            CHAMPION: '🏆 CHAMPION!',
            A_WINNER: '🥈 A Section Runner-Up',
            B_WINNER: '🥉 B Section Winner',
            C_WINNER: '🏅 C Section Winner',
            D_WINNER: '🏅 D Section Winner',
            E_WINNER: '🏅 E Section Winner',
            OUT: '❌ Eliminated'
        },
        fr: {
            CHAMPION: '🏆 CHAMPION!',
            A_WINNER: '🥈 Finaliste Section A',
            B_WINNER: '🥉 Gagnant Section B',
            C_WINNER: '🏅 Gagnant Section C',
            D_WINNER: '🏅 Gagnant Section D',
            E_WINNER: '🏅 Gagnant Section E',
            OUT: '❌ Éliminé'
        }
    };
    return labels[lang][state];
};

export const DAYS_ORDER: Array<Match['day']> = [
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

export const getMatchSource = (matchId: string, lang: 'en' | 'fr' = 'en'): string => {
    const isFr = lang === 'fr';
    const won = isFr ? 'Gagnant' : 'Winner';
    const lost = isFr ? 'Perdant' : 'Loser';
    const of = isFr ? 'de' : 'of';

    const sources: Record<string, string> = {
        'A1': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A2': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A3': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A4': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A5': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A6': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A7': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A8': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A9': isFr ? 'Match d\'ouverture' : 'Opening Match',
        'A10': `${won} ${of} A1`,
        'A11': `${won} A2 vs ${won} A3`,
        'A12': `${won} A4 vs ${won} A5`,
        'A13': `${won} A6 vs ${won} A7`,
        'A14': `${won} A8 vs ${won} A9`,
        'A15': `${won} A10 vs ${won} A11`,
        'A16': `${won} A12 vs ${won} A14`,
        'A17': `${won} A13`,
        'A_FINAL': `${won} A15 vs ${won} A16 vs ${won} A17`,
        'B1': `${lost} A15 vs ${lost} A17`,
        'B_FINAL': `${lost} A16 vs ${won} B1`,
        'C1': `${lost} A11 vs ${lost} A12`,
        'C2': `${lost} A13 vs ${lost} A14`,
        'C_FINAL': `${won} C1 vs ${won} C2`,
        'D1': `${lost} A9 & ${lost} A10`,
        'D2': `${lost} A1 & ${lost} A2`,
        'D3': `${lost} A3 & ${lost} A4`,
        'D4': `${lost} A5 & ${lost} A6`,
        'D5': `${lost} A7 & ${lost} A8`,
        'D6': `${won} D2 vs ${won} D3`,
        'D7': `${won} D1 vs ${won} D6`,
        'D8': `${won} D4 vs ${won} D5`,
        'D_FINAL': `${won} D7 vs ${won} D8`,
        'E1': `${lost} D4 vs ${lost} D5`,
        'E2': `${lost} D2 vs ${lost} D3`,
        'E3': `${lost} D1 vs ${won} E1`,
        'E_FINAL': `${won} E2 vs ${won} E3`
    };

    return sources[matchId] || '';
};
