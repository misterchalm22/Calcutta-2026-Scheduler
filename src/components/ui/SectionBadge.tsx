import { Badge } from './Badge';

interface SectionBadgeProps {
    section: 'A' | 'B' | 'C' | 'D' | 'E';
}

export function SectionBadge({ section }: SectionBadgeProps) {
    return <Badge section={section}>{section}</Badge>;
}
