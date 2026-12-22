import { createContext, useCallback, useContext } from 'react';
import ar from './ar.json';
import en from './en.json';

/**
 * The site's two languages. All interface text lives in en.json and ar.json,
 * under the same keys. Body names stay in Arabic, as in the data file.
 *
 * Text may hold placeholders such as {count}; t() fills them in. A key ending
 * in _one (English only) is used instead of the plain key when count is 1.
 */
export const LOCALES = {
  en: { dictionary: en, dir: 'ltr', dateLocale: 'en-GB' },
  ar: { dictionary: ar, dir: 'rtl', dateLocale: 'ar-LB-u-nu-latn' }, // Arabic month names, Western digits
};

export const DEFAULT_LOCALE = 'en';

export function isLocale(value) {
  return Object.hasOwn(LOCALES, value);
}

/** The text at a dotted key ("sieve.steps.0.label"), or undefined. */
function lookup(dictionary, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dictionary);
}

/** Looks up a key and fills in its {placeholders}. A missing key shows as the key itself. */
export function translate(locale, key, vars) {
  const { dictionary } = LOCALES[locale];
  const text =
    (vars?.count === 1 ? lookup(dictionary, `${key}_one`) : undefined) ??
    lookup(dictionary, key) ??
    lookup(LOCALES[DEFAULT_LOCALE].dictionary, key) ??
    key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] == null ? match : String(vars[name])));
}

export const LocaleContext = createContext(DEFAULT_LOCALE);

/** The current language: 'en' | 'ar'. */
export function useLocale() {
  return useContext(LocaleContext);
}

/** Returns t(key, vars) for the current language. */
export function useT() {
  const locale = useLocale();
  return useCallback((key, vars) => translate(locale, key, vars), [locale]);
}

/** "2026-09-30" → "30 September 2026" / "30 أيلول 2026" */
export function formatDate(isoDate, locale) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString(LOCALES[locale].dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
