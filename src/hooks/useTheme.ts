import { useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';

export function useTheme() {
    // Default to light as per user request
    const [theme, setTheme] = useState<Theme>(() => {
        const saved = localStorage.getItem('calcutta-theme');
        return (saved === 'dark' || saved === 'light') ? saved : 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;

        // Remove the previous class and add the new one
        root.classList.remove('light', 'dark');
        root.classList.add(theme);

        // Also set explicit data-attribute for CSS selectors
        root.setAttribute('data-theme', theme);

        localStorage.setItem('calcutta-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    return { theme, toggleTheme };
}
