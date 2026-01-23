import type { CSSProperties, ReactNode } from 'react';

interface BadgeProps {
    children: ReactNode;
    section?: 'A' | 'B' | 'C' | 'D' | 'E';
    className?: string;
    style?: CSSProperties;
}

export function Badge({ children, section, className = '', style }: BadgeProps) {
    const sectionClass = section ? `badge-section-${section.toLowerCase()}` : '';
    return (
        <span className={`badge ${sectionClass} ${className}`} style={style}>
            {children}
        </span>
    );
}
