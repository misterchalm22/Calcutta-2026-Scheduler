/**
 * Internationalization (i18n) support
 * English and French translations
 */

export type Language = 'en' | 'fr';

export const translations = {
    en: {
        // Header & Branding
        appTitle: 'Calcutta Planner',
        clubName: "Baie d'Urfe Curling Club",
        clubSubtitle: "Baie d'Urfe Curling Club • 2026",

        // Disclaimer
        disclaimerTitle: 'Scheduling Tool Only',
        disclaimerText: 'This app helps with planning. Official results are maintained by tournament organizers.',

        // Team Selector
        welcome: 'Welcome!',
        selectTeamPrompt: 'Select your team to explore your potential tournament schedule',
        yourTeam: 'Your Team',
        chooseTeam: 'Choose your team...',
        teamRoster: 'Team Roster',
        skip: 'Skip',
        third: 'Third',
        second: 'Second',
        lead: 'Lead',

        // Navigation
        simulator: 'Simulator',
        schedule: 'My Schedule',
        settings: 'Settings',
        trackResults: 'Track Results',
        whatIfMode: 'What-If Mode',

        // Match Card
        game: 'Game',
        vs: 'vs',
        sheet: 'Sheet',
        section: 'Section',
        weWon: 'We WON',
        weLost: 'We LOST',
        undoLast: 'Undo Last',
        startOver: 'Start Over',
        tryAnotherPath: 'Try Another Path',

        // Terminal States
        champion: 'CHAMPION!',
        aWinner: 'A Section Runner-Up',
        bWinner: 'B Section Winner',
        cWinner: 'C Section Winner',
        dWinner: 'D Section Winner',
        eWinner: 'E Section Winner',
        eliminated: 'Eliminated',
        congratulations: 'Congratulations on a great tournament!',
        betterLuck: 'Better luck next time!',

        // Schedule View
        myPotentialSchedule: 'My Potential Schedule',
        possibleGames: 'Possible Games',
        noGames: 'No games scheduled',
        ifWin: 'If WIN',
        ifLoss: 'If LOSS',
        definiteGame: 'Definite Game',
        possibleGame: 'Possible Game',
        potentialTimes: 'Potential Times',

        // Days
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
        sunday: 'Sunday',

        // Settings
        settingsTitle: 'Settings',
        saveData: 'Save Data to Browser',
        saveDataDesc: 'Remember your team and results between visits',
        dataOn: 'ON - Your data is saved',
        dataOff: 'OFF - Data not saved',
        dataWillExpire: 'Data will auto-delete on',
        siteAvailable: 'Site available until',
        changeTeam: 'Change Team',
        clearData: 'Clear All Data',
        confirmClear: 'Are you sure you want to clear all saved data?',
        language: 'Language',

        // Simulation Mode
        simulationMode: 'Simulation Mode',
        simulationDesc: 'Exploring "what if" scenarios',
        potentialOutcome: 'This is a potential outcome',

        // Lock Screen
        tournamentConcluded: 'Tournament Concluded',
        lockScreenDesc: 'The 2026 Calcutta tournament has ended and this scheduling tool is no longer available.',
        lockedOn: 'Website locked on',
        visitClub: 'Visit Baie d\'Urfe Curling Club',

        // Footer
        schedulingOnly: 'For scheduling assistance only. Not official results.'
    },

    fr: {
        // Header & Branding
        appTitle: 'Planificateur Calcutta',
        clubName: "Club de curling de Baie-d'Urfé",
        clubSubtitle: "Club de curling de Baie-d'Urfé • 2026",

        // Disclaimer
        disclaimerTitle: 'Outil de planification seulement',
        disclaimerText: 'Cette application aide à la planification. Les résultats officiels sont maintenus par les organisateurs du tournoi.',

        // Team Selector
        welcome: 'Bienvenue!',
        selectTeamPrompt: 'Sélectionnez votre équipe pour explorer votre horaire potentiel',
        yourTeam: 'Votre équipe',
        chooseTeam: 'Choisissez votre équipe...',
        teamRoster: 'Composition de l\'équipe',
        skip: 'Capitaine',
        third: 'Troisième',
        second: 'Deuxième',
        lead: 'Premier',

        // Navigation
        simulator: 'Simulateur',
        schedule: 'Mon horaire',
        settings: 'Paramètres',
        trackResults: 'Suivre les résultats',
        whatIfMode: 'Mode hypothétique',

        // Match Card
        game: 'Match',
        vs: 'vs',
        sheet: 'Piste',
        section: 'Section',
        weWon: 'On a GAGNÉ',
        weLost: 'On a PERDU',
        undoLast: 'Annuler',
        startOver: 'Recommencer',
        tryAnotherPath: 'Essayer un autre chemin',

        // Terminal States
        champion: 'CHAMPION!',
        aWinner: 'Finaliste Section A',
        bWinner: 'Gagnant Section B',
        cWinner: 'Gagnant Section C',
        dWinner: 'Gagnant Section D',
        eWinner: 'Gagnant Section E',
        eliminated: 'Éliminé',
        congratulations: 'Félicitations pour un excellent tournoi!',
        betterLuck: 'Meilleure chance la prochaine fois!',

        // Schedule View
        myPotentialSchedule: 'Mon horaire potentiel',
        possibleGames: 'Matchs possibles',
        noGames: 'Aucun match prévu',
        ifWin: 'Si VICTOIRE',
        ifLoss: 'Si DÉFAITE',
        definiteGame: 'Match confirmé',
        possibleGame: 'Match possible',
        potentialTimes: 'Heures possibles',

        // Days
        monday: 'Lundi',
        tuesday: 'Mardi',
        wednesday: 'Mercredi',
        thursday: 'Jeudi',
        friday: 'Vendredi',
        saturday: 'Samedi',
        sunday: 'Dimanche',

        // Settings
        settingsTitle: 'Paramètres',
        saveData: 'Sauvegarder dans le navigateur',
        saveDataDesc: 'Mémoriser votre équipe et résultats entre les visites',
        dataOn: 'ACTIVÉ - Vos données sont sauvegardées',
        dataOff: 'DÉSACTIVÉ - Données non sauvegardées',
        dataWillExpire: 'Les données seront supprimées le',
        siteAvailable: 'Site disponible jusqu\'au',
        changeTeam: 'Changer d\'équipe',
        clearData: 'Effacer toutes les données',
        confirmClear: 'Êtes-vous sûr de vouloir effacer toutes les données?',
        language: 'Langue',

        // Simulation Mode
        simulationMode: 'Mode simulation',
        simulationDesc: 'Exploration de scénarios hypothétiques',
        potentialOutcome: 'Ceci est un résultat potentiel',

        // Lock Screen
        tournamentConcluded: 'Tournoi terminé',
        lockScreenDesc: 'Le tournoi Calcutta 2026 est terminé et cet outil de planification n\'est plus disponible.',
        lockedOn: 'Site verrouillé le',
        visitClub: 'Visiter le Club de curling de Baie-d\'Urfé',

        // Footer
        schedulingOnly: 'Pour l\'aide à la planification seulement. Pas les résultats officiels.'
    }
} as const;

export type TranslationKey = keyof typeof translations.en;

export const useTranslation = (lang: Language) => {
    const t = (key: TranslationKey): string => {
        return translations[lang][key] || translations.en[key] || key;
    };
    return { t, lang };
};
