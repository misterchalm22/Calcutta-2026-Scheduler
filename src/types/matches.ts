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
