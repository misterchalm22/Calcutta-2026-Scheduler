import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface TooltipProps {
    content: React.ReactNode;
    children: React.ReactNode;
    position?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
}

export function Tooltip({ content, children, position = 'top', delay = 200 }: TooltipProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<number | null>(null);

    const updatePosition = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            // Simple positioning logic
            // Note: This calculates position relative to viewport (fixed).
            // We'll use position: fixed on the tooltip.

            let top = 0;
            let left = 0;

            const gap = 8; // space between trigger and tooltip

            switch (position) {
                case 'top':
                    top = rect.top - gap;
                    left = rect.left + rect.width / 2;
                    break;
                case 'bottom':
                    top = rect.bottom + gap;
                    left = rect.left + rect.width / 2;
                    break;
                case 'left':
                    top = rect.top + rect.height / 2;
                    left = rect.left - gap;
                    break;
                case 'right':
                    top = rect.top + rect.height / 2;
                    left = rect.right + gap;
                    break;
            }

            setCoords({ top, left });
        }
    };

    const show = () => {
        updatePosition();
        timeoutRef.current = window.setTimeout(() => setIsVisible(true), delay);
    };

    const hide = () => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setIsVisible(false);
    };

    useEffect(() => {
        if (isVisible) {
            window.addEventListener('scroll', updatePosition, true);
            window.addEventListener('resize', updatePosition);
        }
        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [isVisible]);

    return (
        <div
            className="tooltip-container"
            ref={triggerRef}
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
            style={{ position: 'relative', display: 'inline-flex' }}
        >
            {children}
            {isVisible && createPortal(
                <div
                    className={`tooltip-content tooltip-${position}`}
                    style={{
                        top: coords.top,
                        left: coords.left,
                        position: 'fixed'
                    }}
                >
                    {content}
                </div>,
                document.body
            )}
            <style>{`
                .tooltip-content {
                    background-color: #2D3748;
                    color: #FFFFFF;
                    padding: 8px 12px;
                    border-radius: var(--radius-md);
                    font-size: 0.875rem;
                    z-index: 9999; /* Higher than likely anything else */
                    box-shadow: var(--shadow-lg);
                    pointer-events: none;
                    white-space: nowrap;
                    border: 1px solid var(--border-color, #4A5568);
                    min-width: max-content;
                    opacity: 0;
                    animation: tooltip-fade-in 0.15s forwards;
                }
                @keyframes tooltip-fade-in {
                    to { opacity: 1; }
                }

                .tooltip-top { transform: translateX(-50%) translateY(-100%); }
                .tooltip-bottom { transform: translateX(-50%); }
                .tooltip-left { transform: translate(-100%, -50%); }
                .tooltip-right { transform: translateY(-50%); }

                @media print {
                    .tooltip-content { display: none !important; }
                }
            `}</style>
        </div>
    );
}
