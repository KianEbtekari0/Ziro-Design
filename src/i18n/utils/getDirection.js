import { getDirection as resolveDirection } from '../config';

/**
 * Returns the text direction for a language code.
 * Kept in its own module so non-React code can use it without importing the
 * provider or React itself.
 */
export function getDirection(language) {
  return resolveDirection(language);
}

export function isRtl(language) {
  return getDirection(language) === 'rtl';
}
