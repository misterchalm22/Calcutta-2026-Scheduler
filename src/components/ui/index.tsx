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
    return (
        <button
            type="button"
            id={id}
            onClick={onChange}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-4)',
                width: '100%',
                background: checked ? 'rgba(76, 175, 80, 0.15)' : 'rgba(244, 67, 54, 0.1)',
                border: `3px solid ${checked ? 'var(--color-success)' : 'var(--color-error)'}`,
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                textAlign: 'left'
            }}
        >
            {/* Toggle indicator */}
            <div style={{
                width: '60px',
                height: '34px',
                background: checked ? 'var(--color-success)' : 'var(--color-gray-400)',
                borderRadius: 'var(--radius-full)',
                position: 'relative',
                flexShrink: 0,
                transition: 'background var(--transition-fast)'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '3px',
                    left: checked ? '29px' : '3px',
                    width: '28px',
                    height: '28px',
                    background: 'white',
                    borderRadius: '50%',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'left var(--transition-fast)'
                }} />
            </div>

            {/* Label */}
            <div>
                <div style={{
                    fontWeight: 700,
                    fontSize: 'var(--font-size-lg)',
                    color: checked ? 'var(--color-success-dark)' : 'var(--color-error-dark)'
                }}>
                    {checked ? labelOn : labelOff}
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
            {match && <span className="text-xs">({match.time})</span>}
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
}

export function Header({ teamName, lang = 'en' }: HeaderProps) {
    return (
        <header className="header">
            <h1>🥌 {lang === 'fr' ? 'Planificateur Calcutta' : 'Calcutta Planner'}</h1>
            <p className="header-subtitle">
                {lang === 'fr' ? "Club de curling de Baie-d'Urfé" : "Baie d'Urfe Curling Club"} • 2026
            </p>
            {teamName && (
                <p className="mt-2">
                    <strong>{teamName}</strong>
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
            justifyContent: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2)'
        }}>
            <button
                onClick={() => onChange('en')}
                style={{
                    padding: 'var(--space-2) var(--space-4)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    background: lang === 'en' ? 'var(--color-blue)' : 'var(--bg-tertiary)',
                    color: lang === 'en' ? 'white' : 'var(--text-primary)',
                    fontWeight: lang === 'en' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                }}
            >
                English
            </button>
            <button
                onClick={() => onChange('fr')}
                style={{
                    padding: 'var(--space-2) var(--space-4)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    background: lang === 'fr' ? 'var(--color-blue)' : 'var(--bg-tertiary)',
                    color: lang === 'fr' ? 'white' : 'var(--text-primary)',
                    fontWeight: lang === 'fr' ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                }}
            >
                Français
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
