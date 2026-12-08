import { DEFAULT_LANGUAGE, getLanguageConfig } from '../config';
import translations from '../translations';

/**
 * Resolves a dot-separated key (`home.heroTitle`) inside a nested object.
 */
export function getTranslationValue(source, key) {
  if (!source || !key) return undefined;

  return String(key)
    .split('.')
    .reduce((value, segment) => {
      if (value === undefined || value === null) return undefined;
      return value[segment];
    }, source);
}

export function hasTranslation(language, key) {
  const value = getTranslationValue(translations[language], key);
  return typeof value === 'string';
}

/**
 * Replaces {{name}} placeholders. Missing values are left visible instead of
 * rendering "undefined", which makes missing data easier to spot in QA.
 */
export function interpolate(template, values = {}) {
  if (typeof template !== 'string') return template;

  return template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, name) => {
    const value = getTranslationValue(values, name);
    return value === undefined || value === null ? match : String(value);
  });
}

/**
 * Translation with graceful fallbacks:
 *   1. active language
 *   2. English
 *   3. the key itself (never a blank label)
 */
export function translate(language, key, values = {}, fallback) {
  const activeValue = getTranslationValue(translations[language], key);
  const englishValue = getTranslationValue(translations[DEFAULT_LANGUAGE], key);
  const template =
    typeof activeValue === 'string'
      ? activeValue
      : typeof englishValue === 'string'
        ? englishValue
        : fallback || key;

  return interpolate(template, values);
}

export function formatNumber(language, value, options = {}) {
  const { locale } = getLanguageConfig(language);

  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch (error) {
    return String(value);
  }
}

export function formatCurrency(language, value, currency = 'USD') {
  if (value === undefined || value === null || value === '') return '';

  const raw = String(value).replace(/[^\d.,-]/g, '');
  const numeric = Number(raw.replace(/,/g, ''));
  if (!Number.isFinite(numeric)) return String(value);

  return formatNumber(language, numeric, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  });
}
