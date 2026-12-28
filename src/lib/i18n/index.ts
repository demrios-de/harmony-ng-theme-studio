import { de, type LocaleSchema } from './de';
import { en } from './en';

export type Locale = 'de' | 'en';

export const LOCALES: { code: Locale; name: string; label: string }[] = [
  { code: 'de', name: 'Deutsch', label: 'Deutsch' },
  { code: 'en', name: 'English', label: 'English' },
];

const STORAGE_KEY = 'harmony_theme_studio_locale';

export function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'de' || saved === 'en') return saved;
  } catch {
    // Ignore storage error
  }
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function saveLocale(locale: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Ignore storage error
  }
}

export function getMessages(locale: string): LocaleSchema {
  return locale === 'en' ? en : de;
}

export function formatMsg(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
