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
    const tooltipRef = useRef<HTMLDivElement>(null);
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
            const viewportPadding = 8;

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

            const tooltipRect = tooltipRef.current?.getBoundingClientRect();
            if (tooltipRect) {
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                if (position === 'top' || position === 'bottom') {
                    const minLeft = viewportPadding + tooltipRect.width / 2;
                    const maxLeft = viewportWidth - viewportPadding - tooltipRect.width / 2;
                    if (maxLeft >= minLeft) {
                        left = Math.min(Math.max(left, minLeft), maxLeft);
                    } else {
                        left = viewportWidth / 2;
                    }

                    if (position === 'top') {
                        const minTop = viewportPadding + tooltipRect.height;
                        top = Math.max(top, minTop);
                    } else {
                        const maxTop = viewportHeight - viewportPadding - tooltipRect.height;
                        top = Math.min(top, maxTop);
                    }
                } else {
                    const minTop = viewportPadding + tooltipRect.height / 2;
                    const maxTop = viewportHeight - viewportPadding - tooltipRect.height / 2;
                    if (maxTop >= minTop) {
                        top = Math.min(Math.max(top, minTop), maxTop);
                    } else {
                        top = viewportHeight / 2;
                    }

                    if (position === 'left') {
                        const minLeft = viewportPadding + tooltipRect.width;
                        left = Math.max(left, minLeft);
                    } else {
                        const maxLeft = viewportWidth - viewportPadding - tooltipRect.width;
                        left = Math.min(left, maxLeft);
                    }
                }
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
            const rafId = window.requestAnimationFrame(updatePosition);
            window.addEventListener('scroll', updatePosition, true);
            window.addEventListener('resize', updatePosition);
            return () => {
                window.cancelAnimationFrame(rafId);
                window.removeEventListener('scroll', updatePosition, true);
                window.removeEventListener('resize', updatePosition);
                if (timeoutRef.current !== null) {
                    clearTimeout(timeoutRef.current);
                }
            };
        }
        return () => {
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [isVisible, position]);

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
                    ref={tooltipRef}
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
                    border: 1px solid var(--border-color, #4A5568);
                    max-width: min(90vw, 320px);
                    white-space: normal;
                    overflow-wrap: break-word;
                    word-break: break-word;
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
