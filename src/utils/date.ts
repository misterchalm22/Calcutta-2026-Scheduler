import type { Language } from '../data/i18n';

export const formatFullDate = (date: Date, lang: Language): string => {
    return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};
