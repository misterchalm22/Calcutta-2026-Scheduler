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
        disclaimerTitle: 'Personal Scheduling Tool Only',
        disclaimerText: 'This app is provided to help plan your week. The schedule shown here may be wrong; BDCC maintains the official dates and times. Contact Travis Chalmers if there are errors with the match schedules.',
        disclaimerCompact: 'Personal Scheduling Tool Only - Unofficial',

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
        schedule: 'Schedule',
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
        champion: 'A Champion!',
        aWinner: 'A Champion!',
        bWinner: 'B Champion!',
        cWinner: 'C Champion!',
        dWinner: 'D Champion!',
        eWinner: 'E Champion!',
        eliminated: 'Eliminated',
        congratulations: 'Congratulations on a great tournament!',
        betterLuck: 'Better luck next time!',

        // Schedule View
        myPotentialSchedule: 'Potential Schedule',
        possibleGames: 'Possible Games',
        noGames: 'No games scheduled',
        ifWin: 'If WIN',
        ifLoss: 'If LOSS',
        definiteGame: 'Definite Game',
        possibleGame: 'Possible Game',
        potentialTimes: 'Potential Times',
        calendarExport: 'Add to Calendar (.ics)',
        calendarExportHintPrimary: 'Possible games export as free; confirmed games export as busy.',
        calendarExportHintSecondary: 'Re-import updates existing events but does not remove games you did not play.',
        calendarStatus: 'Status',
        calendarConfirmed: 'Confirmed',
        calendarTentative: 'Tentative',
        calendarOpponent: 'Opponent',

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

        // Lock Screen
        tournamentConcluded: 'Tournament Concluded',
        lockScreenDesc: 'The 2026 Calcutta tournament has ended. This app was provided to help plan your week, and the schedule shown here may be incorrect; refer to the official schedule for game dates, times, and sheets.',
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
        disclaimerTitle: 'Outil de planification personelle seulement',
        disclaimerText: 'Cette application est fournie pour aider à planifier votre semaine. L\'horaire affiché ici peut être inexact; le BDCC maintient les dates et heures officielles. Contactez Travis Chalmers s\'il y a des erreurs dans les horaires des matchs.',
        disclaimerCompact: 'Outil personnel de planification seulement - non officiel',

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
        schedule: 'Horaire',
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
        champion: 'Champion A!',
        aWinner: 'Champion A!',
        bWinner: 'Champion B!',
        cWinner: 'Champion C!',
        dWinner: 'Champion D!',
        eWinner: 'Champion E!',
        eliminated: 'Éliminé',
        congratulations: 'Félicitations pour un excellent tournoi!',
        betterLuck: 'Meilleure chance la prochaine fois!',

        // Schedule View
        myPotentialSchedule: 'Horaire potentiel',
        possibleGames: 'Matchs possibles',
        noGames: 'Aucun match prévu',
        ifWin: 'Si VICTOIRE',
        ifLoss: 'Si DÉFAITE',
        definiteGame: 'Match confirmé',
        possibleGame: 'Match possible',
        potentialTimes: 'Heures possibles',
        calendarExport: 'Ajouter au calendrier (.ics)',
        calendarExportHintPrimary: 'Les matchs possibles sont libres; les matchs confirmés sont occupés.',
        calendarExportHintSecondary: 'Réimporter met à jour les événements existants, sans supprimer les matchs que vous n\'avez pas joués.',
        calendarStatus: 'Statut',
        calendarConfirmed: 'Confirmé',
        calendarTentative: 'Tentatif',
        calendarOpponent: 'Adversaire',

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

        // Lock Screen
        tournamentConcluded: 'Tournoi terminé',
        lockScreenDesc: 'Le tournoi Calcutta 2026 est terminé. Cette application était fournie pour aider à planifier votre semaine, et l\'horaire affiché ici peut être inexact; référez-vous à l\'horaire officiel pour les dates, heures et pistes des matchs.',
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
