import { Badge } from './Badge';
import type { Language } from '../../data/i18n';

interface SheetBadgeProps {
    sheet: string;
    lang?: Language;
}

export function SheetBadge({ sheet, lang = 'en' }: SheetBadgeProps) {
    return (
        <Badge>
            {lang === 'fr' ? 'Piste' : 'Sheet'} {sheet}
        </Badge>
    );
}
