import type en from './locales/en.json';

export type Locale = 'en' | 'ru';

type DeepStringRecord<T> = {
  [K in keyof T]: T[K] extends Record<string, unknown>
    ? DeepStringRecord<T[K]>
    : string;
};

export type TranslationSchema = DeepStringRecord<typeof en>;

type NestedKeys<T> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? `${K}.${NestedKeys<T[K]>}`
    : K;
}[keyof T & string];

export type TranslationKey = NestedKeys<TranslationSchema>;

export type TranslationParams = Record<string, string | number>;