import React, { createContext, useContext, useMemo } from 'react';
import { en } from './en';
import { si } from './si';
import { ta } from './ta';
import type { LanguageCode, TranslationDictionary } from './types';

export type { LanguageCode, TranslationDictionary };

const DICTIONARIES: Record<LanguageCode, TranslationDictionary> = {
  en,
  si,
  ta,
};

export function getDictionary(lang: LanguageCode): TranslationDictionary {
  return DICTIONARIES[lang] ?? en;
}

interface I18nContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  children: React.ReactNode;
}> = ({ language, setLanguage, children }) => {
  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: getDictionary(language),
    }),
    [language, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: en,
    };
  }
  return ctx;
}
