/**
 * Tournament bracket and match data for the 2026 Calcutta
 * SOURCE: Official PDF draw from teams-and-schedule/2026_calcutta_draw.pdf
 * 
 * Tournament dates: Monday January 26 - Sunday February 1, 2026
 * 
 * BRACKET STRUCTURE FROM PDF:
 * - A Section: Main bracket, losers drop to D or C sections
 * - B Section: Losers from A15, A16, A17 play here
 * - C Section: Losers from A11, A12, A13, A14 play here  
 * - D Section: Losers from A1-A10 play here, losers drop to E
 * - E Section: Last chance from D section losers
 */

export interface Match {
    id: string;
    section: 'A' | 'B' | 'C' | 'D' | 'E';
    day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
    date: string;
    time: string;
    sheet: string;
    teams?: [number, number];
    winNext: string | null;
    lossNext: string | null;
    description?: string;
}

export type TerminalState =
    | 'CHAMPION'
    | 'A_WINNER'
    | 'B_WINNER'
    | 'C_WINNER'
    | 'D_WINNER'
    | 'E_WINNER'
    | 'OUT';

export const MATCHES: Record<string, Match> = {
    // ============================================
    // A SECTION - Round 1 - MONDAY
    // From PDF: Each match shows "Loser [destination]"
    // ============================================
    'A1': {
        id: 'A1',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '6:45 PM',
        sheet: '2',
        teams: [1, 15],  // D'Armancourt vs Ekdom-Delorme
        winNext: 'A10',
        lossNext: 'D2',
        description: 'A Round 1'
    },
    'A2': {
        id: 'A2',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '9:00 PM',
        sheet: '3',
        teams: [17, 16],  // Michalovic (Alisha) vs Wagstaff (Aaron)
        winNext: 'A11',
        lossNext: 'D2',
        description: 'A Round 1'
    },
    'A3': {
        id: 'A3',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '9:00 PM',
        sheet: '2',
        teams: [6, 7],  // Reid (Geoff) vs Casey (Patrick)
        winNext: 'A11',
        lossNext: 'D3',
        description: 'A Round 1'
    },
    'A4': {
        id: 'A4',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '9:00 PM',
        sheet: '1',
        teams: [8, 2],  // Read (Sam) vs Michalovic (John)
        winNext: 'A12',
        lossNext: 'D3',
        description: 'A Round 1'
    },
    'A5': {
        id: 'A5',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '6:45 PM',
        sheet: '1',
        teams: [14, 11],  // Lawton vs Goyer
        winNext: 'A12',
        lossNext: 'D4',
        description: 'A Round 1'
    },
    'A6': {
        id: 'A6',
        section: 'A',
        day: 'monday',
        date: 'Monday, January 26',
        time: '6:45 PM',
        sheet: '3',
        teams: [13, 9],  // Barthakur vs Lesage
        winNext: 'A13',
        lossNext: 'D4',
        description: 'A Round 1'
    },

    // A SECTION - Round 1 continued - TUESDAY
    'A7': {
        id: 'A7',
        section: 'A',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '9:00 PM',
        sheet: '3',
        teams: [19, 5],  // Lewis vs Read (Robbie)
        winNext: 'A13',
        lossNext: 'D5',
        description: 'A Round 1'
    },
    'A8': {
        id: 'A8',
        section: 'A',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '6:45 PM',
        sheet: '2',
        teams: [3, 18],  // Wagstaff (Ron) vs Lasalle
        winNext: 'A14',
        lossNext: 'D5',
        description: 'A Round 1'
    },
    'A9': {
        id: 'A9',
        section: 'A',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '6:45 PM',
        sheet: '1',
        teams: [12, 4],  // Brown vs Cohen
        winNext: 'A14',
        lossNext: 'D1',
        description: 'A Round 1'
    },

    // A SECTION - Round 2
    'A10': {
        id: 'A10',
        section: 'A',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '9:00 PM',
        sheet: '1',
        teams: [10, undefined as unknown as number],  // Boyes + Winner A1
        winNext: 'A15',
        lossNext: 'D1',
        description: 'A Round 2'
    },
    'A11': {
        id: 'A11',
        section: 'A',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '6:45 PM',
        sheet: '1',
        winNext: 'A15',
        lossNext: 'C1',
        description: 'A Round 2'
    },
    'A12': {
        id: 'A12',
        section: 'A',
        day: 'wednesday',
        date: 'Wednesday, January 28',
        time: '6:45 PM',
        sheet: '2',
        winNext: 'A17',
        lossNext: 'C1',
        description: 'A Round 2'
    },
    'A13': {
        id: 'A13',
        section: 'A',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '6:45 PM',
        sheet: '2',
        winNext: 'A17',
        lossNext: 'C2',
        description: 'A Round 2'
    },
    'A14': {
        id: 'A14',
        section: 'A',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '9:00 PM',
        sheet: '2',
        winNext: 'A17',
        lossNext: 'C2',
        description: 'A Round 2'
    },

    // A SECTION - Semifinals/Quarterfinals
    // From PDF: A15 has 3 possible feeders, loser goes to B1
    'A15': {
        id: 'A15',
        section: 'A',
        day: 'friday',
        date: 'Friday, January 30',
        time: '6:45 PM',
        sheet: '3',
        winNext: 'A16',
        lossNext: 'B1',
        description: 'A Semifinal'
    },
    // A16: Winner goes to A FINAL, loser to B FINAL
    'A16': {
        id: 'A16',
        section: 'A',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '11:00 AM',
        sheet: '1',
        winNext: 'A_FINAL',
        lossNext: 'B_FINAL',
        description: 'A Semifinal'
    },
    // A17: Winner goes to A16, loser to B1
    'A17': {
        id: 'A17',
        section: 'A',
        day: 'friday',
        date: 'Friday, January 30',
        time: '6:45 PM',
        sheet: '1',
        winNext: 'A16',
        lossNext: 'B1',
        description: 'A Quarterfinal'
    },

    // A FINAL
    'A_FINAL': {
        id: 'A_FINAL',
        section: 'A',
        day: 'sunday',
        date: 'Sunday, February 1',
        time: '1:00 PM',
        sheet: '2',
        winNext: 'CHAMPION',
        lossNext: 'A_WINNER',
        description: 'Championship Final'
    },

    // ============================================
    // B SECTION - From A15/A16/A17 losers
    // ============================================
    'B1': {
        id: 'B1',
        section: 'B',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '11:00 AM',
        sheet: '2',
        winNext: 'B_FINAL',
        lossNext: 'OUT',
        description: 'B Semifinal'
    },
    'B_FINAL': {
        id: 'B_FINAL',
        section: 'B',
        day: 'sunday',
        date: 'Sunday, February 1',
        time: '1:00 PM',
        sheet: '1',
        winNext: 'B_WINNER',
        lossNext: 'OUT',
        description: 'B Final'
    },

    // ============================================
    // C SECTION - From A11-A14 losers
    // ============================================
    'C1': {
        id: 'C1',
        section: 'C',
        day: 'friday',
        date: 'Friday, January 30',
        time: '9:00 PM',
        sheet: '2',
        winNext: 'C_FINAL',
        lossNext: 'OUT',
        description: 'C Semifinal'
    },
    'C2': {
        id: 'C2',
        section: 'C',
        day: 'friday',
        date: 'Friday, January 30',
        time: '9:00 PM',
        sheet: '3',
        winNext: 'C_FINAL',
        lossNext: 'OUT',
        description: 'C Semifinal'
    },
    'C_FINAL': {
        id: 'C_FINAL',
        section: 'C',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '1:30 PM',
        sheet: '1',
        winNext: 'C_WINNER',
        lossNext: 'OUT',
        description: 'C Final'
    },

    // ============================================
    // D SECTION - From A1-A10 losers
    // ============================================
    'D1': {
        id: 'D1',
        section: 'D',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '9:00 PM',
        sheet: '3',
        winNext: 'D6',
        lossNext: 'E3',
        description: 'D Round 1'
    },
    'D2': {
        id: 'D2',
        section: 'D',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '9:00 PM',
        sheet: '2',
        winNext: 'D6',
        lossNext: 'E2',
        description: 'D Round 1'
    },
    'D3': {
        id: 'D3',
        section: 'D',
        day: 'tuesday',
        date: 'Tuesday, January 27',
        time: '6:45 PM',
        sheet: '3',
        winNext: 'D7',
        lossNext: 'E2',
        description: 'D Round 1'
    },
    'D4': {
        id: 'D4',
        section: 'D',
        day: 'wednesday',
        date: 'Wednesday, January 28',
        time: '6:45 PM',
        sheet: '3',
        winNext: 'D8',
        lossNext: 'E1',
        description: 'D Round 1'
    },
    'D5': {
        id: 'D5',
        section: 'D',
        day: 'wednesday',
        date: 'Wednesday, January 28',
        time: '6:45 PM',
        sheet: '1',
        winNext: 'D8',
        lossNext: 'E1',
        description: 'D Round 1'
    },
    'D6': {
        id: 'D6',
        section: 'D',
        day: 'friday',
        date: 'Friday, January 30',
        time: '6:45 PM',
        sheet: '2',
        winNext: 'D_FINAL',
        lossNext: 'OUT',
        description: 'D Semifinal'
    },
    'D7': {
        id: 'D7',
        section: 'D',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '6:45 PM',
        sheet: '3',
        winNext: 'D_FINAL',
        lossNext: 'OUT',
        description: 'D Semifinal'
    },
    'D8': {
        id: 'D8',
        section: 'D',
        day: 'friday',
        date: 'Friday, January 30',
        time: '9:00 PM',
        sheet: '1',
        winNext: 'D_FINAL',
        lossNext: 'OUT',
        description: 'D Semifinal'
    },
    'D_FINAL': {
        id: 'D_FINAL',
        section: 'D',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '1:30 PM',
        sheet: '2',
        winNext: 'D_WINNER',
        lossNext: 'OUT',
        description: 'D Final'
    },

    // ============================================
    // E SECTION - Last chance from D losers
    // ============================================
    'E1': {
        id: 'E1',
        section: 'E',
        day: 'thursday',
        date: 'Thursday, January 29',
        time: '9:00 PM',
        sheet: '1',
        winNext: 'E3',
        lossNext: 'OUT',
        description: 'E Round 1'
    },
    'E2': {
        id: 'E2',
        section: 'E',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '1:30 PM',
        sheet: '3',
        winNext: 'E_FINAL',
        lossNext: 'OUT',
        description: 'E Semifinal'
    },
    'E3': {
        id: 'E3',
        section: 'E',
        day: 'saturday',
        date: 'Saturday, January 31',
        time: '11:00 AM',
        sheet: '3',
        winNext: 'E_FINAL',
        lossNext: 'OUT',
        description: 'E Semifinal'
    },
    'E_FINAL': {
        id: 'E_FINAL',
        section: 'E',
        day: 'sunday',
        date: 'Sunday, February 1',
        time: '1:00 PM',
        sheet: '3',
        winNext: 'E_WINNER',
        lossNext: 'OUT',
        description: 'E Final'
    }
};

// Team starting matches from PDF
export const STARTING_MATCHES: Record<number, string> = {
    1: 'A1',   // D'Armancourt
    2: 'A4',   // Michalovic (John)
    3: 'A8',   // Wagstaff (Ron)
    4: 'A9',   // Cohen
    5: 'A7',   // Read (Robbie)
    6: 'A3',   // Reid (Geoff)
    7: 'A3',   // Casey (Patrick)
    8: 'A4',   // Read (Sam)
    9: 'A6',   // Lesage
    10: 'A10', // Boyes (has bye)
    11: 'A5',  // Goyer
    12: 'A9',  // Brown
    13: 'A6',  // Barthakur
    14: 'A5',  // Lawton
    15: 'A1',  // Ekdom-Delorme
    16: 'A2',  // Wagstaff (Aaron)
    17: 'A2',  // Michalovic (Alisha)
    18: 'A8',  // Lasalle
    19: 'A7'   // Lewis
};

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
