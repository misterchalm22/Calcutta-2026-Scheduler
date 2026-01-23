/**
 * Lock Screen Component
 * Displayed when the tournament period has ended
 */

import { WEBSITE_LOCKOUT_DATE } from '../data/config';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';
import { formatFullDate } from '../utils/date';

interface LockScreenProps {
    lang: Language;
}

export function LockScreen({ lang }: LockScreenProps) {
    const t = translations[lang];

    return (
        <div className="lock-screen">
            <div className="lock-screen-icon">🔒</div>
            <h1>{t.tournamentConcluded}</h1>
            <p className="text-muted mt-4" style={{ maxWidth: '400px' }}>
                {t.lockScreenDesc}
            </p>
            <p className="text-muted mt-4 text-sm">
                {t.lockedOn}: {formatFullDate(WEBSITE_LOCKOUT_DATE, lang)}
            </p>
            <p className="mt-6">
                <a href="https://www.baiedurfecurling.ca" target="_blank" rel="noopener noreferrer">
                    {t.visitClub} →
                </a>
            </p>
        </div>
    );
}
