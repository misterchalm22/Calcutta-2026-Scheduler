/**
 * Lock Screen Component
 * Displayed when the tournament period has ended
 */

import { WEBSITE_LOCKOUT_DATE } from '../data/config';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface LockScreenProps {
    lang: Language;
}

export function LockScreen({ lang }: LockScreenProps) {
    const t = translations[lang];

    const formatDate = (date: Date) => {
        return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="lock-screen">
            <div className="lock-screen-icon">🔒</div>
            <h1>{t.tournamentConcluded}</h1>
            <p className="text-muted mt-4" style={{ maxWidth: '400px' }}>
                {t.lockScreenDesc}
            </p>
            <p className="text-muted mt-4 text-sm">
                {t.lockedOn}: {formatDate(WEBSITE_LOCKOUT_DATE)}
            </p>
            <p className="mt-6">
                <a href="https://www.baiedurfecurling.ca" target="_blank" rel="noopener noreferrer">
                    {t.visitClub} →
                </a>
            </p>
        </div>
    );
}
