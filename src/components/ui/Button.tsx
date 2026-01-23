import type { CSSProperties, ReactNode } from 'react';

interface ButtonProps {
    children: ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    block?: boolean;
    disabled?: boolean;
    className?: string;
    type?: 'button' | 'submit' | 'reset';
    style?: CSSProperties;
}

export function Button({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    block = false,
    disabled = false,
    className = '',
    type = 'button',
    style
}: ButtonProps) {
    const sizeClass = size !== 'md' ? `btn-${size}` : '';
    const blockClass = block ? 'btn-block' : '';

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            style={style}
            className={`btn btn-${variant} ${sizeClass} ${blockClass} ${className}`}
        >
            {children}
        </button>
    );
}
