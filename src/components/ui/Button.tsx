import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    block?: boolean;
};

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
