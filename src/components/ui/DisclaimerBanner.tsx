import { useEffect, useState } from 'react';
import type { Language } from '../../data/i18n';
import { translations } from '../../data/i18n';

interface DisclaimerBannerProps {
    lang?: Language;
}

export function DisclaimerBanner({ lang = 'en' }: DisclaimerBannerProps) {
    const t = translations[lang];
    const [isCompact, setIsCompact] = useState(false);

    useEffect(() => {
        const updateCompact = () => {
            const isNarrow = window.matchMedia('(max-width: 640px)').matches;
            setIsCompact(isNarrow && window.scrollY > 24);
        };

        updateCompact();
        window.addEventListener('scroll', updateCompact, { passive: true });
        window.addEventListener('resize', updateCompact);

        return () => {
            window.removeEventListener('scroll', updateCompact);
            window.removeEventListener('resize', updateCompact);
        };
    }, []);

    return (
        <div className={`disclaimer ${isCompact ? 'disclaimer-compact' : ''}`}>
            <span className="disclaimer-long">
                ⚠️ <strong>{t.disclaimerTitle}</strong> — {t.disclaimerText}
            </span>
            <span className="disclaimer-short">
                ⚠️ <strong>{t.disclaimerCompact}</strong>
            </span>
        </div>
    );
}
