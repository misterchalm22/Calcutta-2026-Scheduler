import type { Language } from '../../data/i18n';

interface DisclaimerBannerProps {
    lang?: Language;
}

export function DisclaimerBanner({ lang = 'en' }: DisclaimerBannerProps) {
    return (
        <div className="disclaimer">
            ⚠️ <strong>
                {lang === 'fr' ? 'Outil de planification seulement' : 'Scheduling Tool Only'}
            </strong> — {lang === 'fr'
                ? 'Cette application aide à la planification. Les résultats officiels sont maintenus par les organisateurs.'
                : 'This app helps with planning. Official results are maintained by tournament organizers.'}
        </div>
    );
}
