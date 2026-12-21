import { de, type LocaleSchema } from './de';
import { en } from './en';

export interface LocaleEntry {
  code: string;
  name: string;
  messages: LocaleSchema;
}

// Neue Sprache: Datei src/lib/i18n/<code >.ts anlegen und hier eintragen
export const LOCALES: LocaleEntry[] = [
  { code: 'de', name: 'Deutsch', messages: de },
  { code: 'en', name: 'English', messages: en },
];

const STORAGE_KEY = 'harmony_theme_studio_locale';

export function loadLocale(): string {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LOCALES.some((l) => l.code === saved)) return saved;
  }
  const browserLang = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'de';
  return LOCALES.some((l) => l.code === browserLang) ? browserLang : 'de';
}

export function saveLocale(code: string): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, code);
  }
}

export function getMessages(code: string): LocaleSchema {
  return (LOCALES.find((l) => l.code === code) ?? LOCALES[0]).messages;
}

export function formatMsg(template: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template,
  );
}