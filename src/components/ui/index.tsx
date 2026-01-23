/**
 * Reusable UI Components
 * Small, focused components for consistent UI patterns
 */

import { ReactNode, CSSProperties } from 'react';
import { MATCHES } from '../../data/matches';
import type { Language } from '../../data/i18n';

// ============================================
// Badge Component
// ============================================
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

// ============================================
// Sheet Badge Component
// ============================================
interface SheetBadgeProps {
    sheet: string;
    lang?: Language;
}

export function SheetBadge({ sheet, lang = 'en' }: SheetBadgeProps) {
    return <Badge>{lang === 'fr' ? 'Piste' : 'Sheet'} {sheet}</Badge>;
}

// ============================================
// Section Badge Component
// ============================================
interface SectionBadgeProps {
    section: 'A' | 'B' | 'C' | 'D' | 'E';
}

export function SectionBadge({ section }: SectionBadgeProps) {
    return <Badge section={section}>{section}</Badge>;
}

// ============================================
// Toggle Component (Redesigned - Very Clear)
// ============================================
interface ToggleProps {
    checked: boolean;
    onChange: () => void;
    labelOn: string;
    labelOff: string;
    id: string;
}

export function Toggle({ checked, onChange, labelOn, labelOff, id }: ToggleProps) {
    const isActive = checked;
    return (
        <button
            type="button"
            id={id}
            onClick={onChange}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-4)',
                width: '100%',
                padding: 'var(--space-4)',
                background: 'var(--bg-surface)',
                border: isActive ? '2px solid var(--color-success)' : '2px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                textAlign: 'left'
            }}
        >
            {/* Toggle indicator */}
            <div style={{
                width: '52px',
                height: '32px',
                background: isActive ? 'var(--color-success)' : 'var(--text-muted)',
                borderRadius: 'var(--radius-full)',
                position: 'relative',
                flexShrink: 0,
                transition: 'background var(--transition-normal)'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '4px',
                    left: isActive ? '24px' : '4px',
                    width: '24px',
                    height: '24px',
                    background: 'white',
                    borderRadius: '50%',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'left var(--transition-normal)'
                }} />
            </div>

            {/* Label */}
            <div>
                <div style={{
                    fontWeight: 'var(--font-weight-bold)',
                    fontSize: 'var(--font-size-base)',
                    color: isActive ? 'var(--color-success)' : 'var(--text-secondary)'
                }}>
                    {isActive ? labelOn : labelOff}
                </div>
            </div>
        </button>
    );
}

// ============================================
// Card Component
// ============================================
interface CardProps {
    children: ReactNode;
    className?: string;
}

export function Card({ children, className = '' }: CardProps) {
    return (
        <div className={`card ${className}`}>
            {children}
        </div>
    );
}

// ============================================
// Button Component
// ============================================
interface ButtonProps {
    children: ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    block?: boolean;
    disabled?: boolean;
    className?: string;
    type?: 'button' | 'submit' | 'reset';
}

export function Button({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    block = false,
    disabled = false,
    className = '',
    type = 'button'
}: ButtonProps) {
    const sizeClass = size !== 'md' ? `btn-${size}` : '';
    const blockClass = block ? 'btn-block' : '';

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`btn btn-${variant} ${sizeClass} ${blockClass} ${className}`}
        >
            {children}
        </button>
    );
}

// ============================================
// Path Node Component
// ============================================
interface PathNodeProps {
    matchId: string;
    result?: 'win' | 'loss';
    isCurrent?: boolean;
}

export function PathNode({ matchId, result, isCurrent = false }: PathNodeProps) {
    let className = 'path-node';
    if (isCurrent) {
        className += ' current';
    } else if (result) {
        className += ` ${result}`;
    }

    const match = MATCHES[matchId];
    const icon = result === 'win' ? '✓' : result === 'loss' ? '✗' : '';

    return (
        <span className={className}>
            {icon && <span>{icon}</span>}
            {matchId}
            {match && (
                <span className="text-xs" style={{ opacity: 0.8, fontWeight: 500 }}>
                    ({match.date.split(',')[0].slice(0, 3)} {match.time})
                </span>
            )}
        </span>
    );
}

// ============================================
// Disclaimer Banner Component
// ============================================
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

// ============================================
// Header Component
// ============================================
interface HeaderProps {
    teamName?: string;
    lang?: Language;
    children?: ReactNode;
}

export function Header({ teamName, lang = 'en', children }: HeaderProps) {
    return (
        <header className="header" style={{ position: 'relative', padding: 'var(--space-6) var(--space-4) var(--space-4)' }}>
            {children && (
                <div className="no-print" style={{ position: 'absolute', top: 'var(--space-2)', right: 'var(--space-4)' }}>
                    {children}
                </div>
            )}
            <h1>🥌 {lang === 'fr' ? 'Planificateur Calcutta' : 'Calcutta Planner'}</h1>
            <p className="header-subtitle">
                {lang === 'fr' ? "Club de curling de Baie-d'Urfé" : "Baie d'Urfe Curling Club"} • 2026
            </p>
            {teamName && (
                <p style={{ marginTop: 'var(--space-1)', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {teamName}
                </p>
            )}
        </header>
    );
}

// ============================================
// Language Switcher Component
// ============================================
interface LanguageSwitcherProps {
    lang: Language;
    onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ lang, onChange }: LanguageSwitcherProps) {
    return (
        <div style={{
            display: 'flex',
            background: 'var(--bg-surface-subtle)',
            padding: '2px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border-subtle)',
            fontSize: '0.75rem'
        }}>
            <button
                onClick={() => onChange('en')}
                style={{
                    padding: '2px 8px',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: lang === 'en' ? 'var(--bg-surface)' : 'transparent',
                    color: lang === 'en' ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontWeight: lang === 'en' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontSize: 'inherit'
                }}
            >
                EN
            </button>
            <button
                onClick={() => onChange('fr')}
                style={{
                    padding: '2px 8px',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: lang === 'fr' ? 'var(--bg-surface)' : 'transparent',
                    color: lang === 'fr' ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontWeight: lang === 'fr' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontSize: 'inherit'
                }}
            >
                FR
            </button>
        </div>
    );
}

// ============================================
// Empty State Component
// ============================================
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
