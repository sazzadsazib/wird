import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { usePreferences } from '../storage/PreferencesProvider';
import { TRANSLATIONS, type TranslationDict } from './translations';
import type { SupportedLanguage } from '../domain/types';

interface I18nContextValue {
  language: SupportedLanguage;
  locale: string;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
  formatTime: (date: Date) => string;
  formatDate: (date: Date) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const LOCALE_MAP: Record<SupportedLanguage, string> = {
  en: 'en-US',
  bn: 'bn-BD',
  ar: 'ar-SA',
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const { preferences } = usePreferences();
  const language = preferences.language;
  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';
  const locale = LOCALE_MAP[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      locale,
      dir,
      t: TRANSLATIONS[language],
      formatTime: (date: Date) =>
        new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(date),
      formatDate: (date: Date) =>
        new Intl.DateTimeFormat(locale, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(date),
    }),
    [language, locale, dir]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
