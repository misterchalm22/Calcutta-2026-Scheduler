import type { ReactNode } from 'react';

interface EmptyStateProps {
    icon?: string;
    title: string;
    description?: string;
    children?: ReactNode;
}

export function EmptyState({ icon = '📋', title, description, children }: EmptyStateProps) {
    return (
        <div className="text-center" style={{ padding: 'var(--space-8)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>{icon}</div>
            <h3>{title}</h3>
            {description && <p className="text-muted mt-2">{description}</p>}
            {children && <div className="mt-4">{children}</div>}
        </div>
    );
}
