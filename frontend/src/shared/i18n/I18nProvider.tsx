import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext } from './I18nContext';
import en from './locales/en.json';
import ru from './locales/ru.json';
import type {
  Locale,
  TranslationKey,
  TranslationParams,
  TranslationSchema,
} from './types';

const STORAGE_KEY = 'task4_locale';

const DICTIONARIES: Record<Locale, TranslationSchema> = {
  en,
  ru,
};

function getInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {

  }

  return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

function resolveKey(dict: TranslationSchema, key: string): string {
  const parts = key.split('.');
  let current: unknown = dict;

  for (const part of parts) {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      return key;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : key;
}

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {

    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => {
      const template = resolveKey(DICTIONARIES[locale], key);
      if (!params) return template;

      return template.replace(/\{\{(\w+)\}\}/g, (_, paramKey: string) =>
        paramKey in params ? String(params[paramKey]) : `{{${paramKey}}}`,
      );
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
