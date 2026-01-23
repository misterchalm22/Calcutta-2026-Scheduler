import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, translations } from '../data/i18n';

interface LanguageContextType {
    lang: Language;
    setLang: (lang: Language) => void;
    t: typeof translations[keyof typeof translations];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [lang, setLang] = useState<Language>(() => {
        const saved = localStorage.getItem('calcutta-lang');
        if (saved === 'en' || saved === 'fr') return saved;
        const browserLang = navigator.language.toLowerCase();
        return browserLang.startsWith('fr') ? 'fr' : 'en';
    });

    useEffect(() => {
        localStorage.setItem('calcutta-lang', lang);
    }, [lang]);

    const t = translations[lang];

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
