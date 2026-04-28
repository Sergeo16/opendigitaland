'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Language, ensureLanguage, supportedLanguages, translate } from '@/i18n/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, vars?: Record<string, string | number>, fallback?: string) => string;
  languages: typeof supportedLanguages;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const navigatorLanguage = () => {
  if (typeof window === 'undefined') return undefined;
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language;
  return nav?.slice(0, 2);
};

const cookieLanguage = () => {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(/(?:^|; )language=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
};

export function LanguageProvider({
  children,
  defaultLanguage = 'fr',
}: {
  children: React.ReactNode;
  defaultLanguage?: Language;
}) {
  // Utiliser la valeur par défaut pour éviter les différences SSR/client
  const [language, setLanguage] = useState<Language>(ensureLanguage(defaultLanguage));
  const [mounted, setMounted] = useState(false);

  // Initialiser depuis localStorage/cookies uniquement côté client après le montage
  useEffect(() => {
    setMounted(true);
    const cookieLang = cookieLanguage();
    if (cookieLang) {
      const lang = ensureLanguage(cookieLang);
      if (lang !== language) setLanguage(lang);
      return;
    }
    const stored = localStorage.getItem('language');
    if (stored) {
      const lang = ensureLanguage(stored);
      if (lang !== language) setLanguage(lang);
      return;
    }
    const nav = navigatorLanguage();
    if (nav) {
      const lang = ensureLanguage(nav);
      if (lang !== language) setLanguage(lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.cookie = `language=${language}; path=/; max-age=31536000; SameSite=Lax`;
  }, [language, mounted]);

  const t = (key: string, vars?: Record<string, string | number>, fallback?: string) =>
    translate(language, key, vars, fallback);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languages: supportedLanguages }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

export { supportedLanguages } from '@/i18n/translations';


