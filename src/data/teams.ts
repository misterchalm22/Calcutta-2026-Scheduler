/**
 * Team data for the 2026 Baie d'Urfe Curling Club Calcutta Tournament
 * Data extracted from official tournament roster PDF
 */

export interface Team {
    id: number;
    skip: string;
    displayName: string;
    players: {
        skip: string;
        third: string;
        second: string;
        lead: string;
    };
}

export const TEAMS: Record<number, Team> = {
    1: {
        id: 1,
        skip: "D'Armancourt",
        displayName: "D'Armancourt",
        players: {
            skip: "Alex D'Armancourt",
            third: "Laura Read",
            second: "Domenico Leopardi",
            lead: "Helene Vanasse"
        }
    },
    2: {
        id: 2,
        skip: "Michalovic (John)",
        displayName: "Michalovic (John)",
        players: {
            skip: "John Michalovic",
            third: "Ron Lacasse",
            second: "Theresa Diaz",
            lead: "Paul Corona"
        }
    },
    3: {
        id: 3,
        skip: "Wagstaff (Ron)",
        displayName: "Wagstaff (Ron)",
        players: {
            skip: "Ron Wagstaff",
            third: "Scott Moon",
            second: "Mathieu Primeau",
            lead: "Stephanie Abraham"
        }
    },
    4: {
        id: 4,
        skip: "Cohen",
        displayName: "Cohen",
        players: {
            skip: "Sheldon Cohen",
            third: "Shelley Walsh",
            second: "Brigitte Provencher",
            lead: "Philip Schumacher"
        }
    },
    5: {
        id: 5,
        skip: "Read (Robbie)",
        displayName: "Read (Robbie)",
        players: {
            skip: "Robbie Read",
            third: "Cassie Wight",
            second: "Marianne Schweitzer",
            lead: "Saraline Grenier"
        }
    },
    6: {
        id: 6,
        skip: "Reid (Geoff)",
        displayName: "Reid (Geoff)",
        players: {
            skip: "Geoff Reid",
            third: "Jason MacLennan",
            second: "Phil Marlatt",
            lead: "Christoph Safferling"
        }
    },
    7: {
        id: 7,
        skip: "Casey (Patrick)",
        displayName: "Casey (Patrick)",
        players: {
            skip: "Patrick Casey",
            third: "Todd Rubin",
            second: "Travis Chalmers",
            lead: "Roger Collins"
        }
    },
    8: {
        id: 8,
        skip: "Read (Sam)",
        displayName: "Read (Sam)",
        players: {
            skip: "Samantha Read",
            third: "Bill Howe",
            second: "Michael Foy",
            lead: "Glenn Sparling"
        }
    },
    9: {
        id: 9,
        skip: "Lesage",
        displayName: "Lesage",
        players: {
            skip: "Pierre Lesage",
            third: "John Cameron",
            second: "Ralph Williams",
            lead: "Graham Smith"
        }
    },
    10: {
        id: 10,
        skip: "Boyes",
        displayName: "Boyes",
        players: {
            skip: "Bob Boyes",
            third: "Kelley O'Rourke",
            second: "Nick Merendina",
            lead: "Ann-Marie Tourneur"
        }
    },
    11: {
        id: 11,
        skip: "Goyer",
        displayName: "Goyer",
        players: {
            skip: "Marie-Claude Goyer",
            third: "Mike Marak",
            second: "Sean Hughes",
            lead: "Kathy Roulet"
        }
    },
    12: {
        id: 12,
        skip: "Brown",
        displayName: "Brown",
        players: {
            skip: "Maria Brown",
            third: "Cynthia Buckley",
            second: "Angela Ponnudurai",
            lead: "Stephanie Belhumeur"
        }
    },
    13: {
        id: 13,
        skip: "Barthakur",
        displayName: "Barthakur",
        players: {
            skip: "Ankur Barthakur",
            third: "Steve Campbell",
            second: "Francois Collins",
            lead: "Darlene McLean"
        }
    },
    14: {
        id: 14,
        skip: "Lawton",
        displayName: "Lawton",
        players: {
            skip: "Fred Lawton",
            third: "Nick Drouin",
            second: "Troy Olynyk",
            lead: "Natalie Symchych"
        }
    },
    15: {
        id: 15,
        skip: "Ekdom-Delorme",
        displayName: "Ekdom-Delorme",
        players: {
            skip: "Karla Ekdom-Delorme",
            third: "Rex Hygate",
            second: "Manuel Valente",
            lead: "Donna Dalton"
        }
    },
    16: {
        id: 16,
        skip: "Wagstaff (Aaron)",
        displayName: "Wagstaff (Aaron)",
        players: {
            skip: "Aaron Wagstaff",
            third: "Mike Thunack",
            second: "Yves Boissonnault-Francoeur",
            lead: "Cathy Jaynes"
        }
    },
    17: {
        id: 17,
        skip: "Michalovic (Alisha)",
        displayName: "Michalovic (Alisha)",
        players: {
            skip: "Alisha Michalovic",
            third: "Nigel Roulet",
            second: "Mervin Hunter",
            lead: "Kathryn MacLennan"
        }
    },
    18: {
        id: 18,
        skip: "Lasalle",
        displayName: "Lasalle",
        players: {
            skip: "Earl Lasalle",
            third: "Marc Chretien",
            second: "Charles Quesnel",
            lead: "Krista Muis"
        }
    },
    19: {
        id: 19,
        skip: "Lewis",
        displayName: "Lewis",
        players: {
            skip: "Alex Lewis",
            third: "Susan Bartlett",
            second: "Matt Levesque",
            lead: "Martin Beauchamp"
        }
    }
};

export const getTeamById = (id: number): Team | undefined => TEAMS[id];

export const getTeamDisplayName = (id: number): string => {
    const team = TEAMS[id];
    return team ? `Team ${id}: ${team.displayName}` : `Team ${id}`;
};

export const getAllTeams = (): Team[] => Object.values(TEAMS);

// Pre-calculated sorted teams for efficient UI rendering
const SORTED_TEAMS = Object.freeze(
    Object.values(TEAMS).sort((a, b) => a.displayName.localeCompare(b.displayName))
);

export const getSortedTeams = (): Team[] => [...SORTED_TEAMS];
