import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, isSupportedLanguage } from '../config';

const EXTERNAL_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/**
 * Reads a language prefix from a pathname.
 * `/fa/shop` -> `fa`, `/shop` -> `null`.
 */
export function getLanguageFromPath(pathname = '') {
  const firstSegment = String(pathname).split('?')[0].split('#')[0].split('/').filter(Boolean)[0];
  return isSupportedLanguage(firstSegment) ? firstSegment : null;
}

/**
 * Removes an existing language prefix while preserving slashes.
 */
export function stripLanguageFromPath(pathname = '/') {
  const path = String(pathname || '/');
  const match = path.match(/^\/(en|fa|ar|fr)(?=\/|$)/);
  if (!match) return path || '/';
  const stripped = path.slice(match[0].length);
  return stripped || '/';
}

/**
 * Prefixes an internal path with a language. Existing language prefixes are
 * replaced, external URLs and pure hashes are returned untouched.
 */
export function localizePath(path, language = DEFAULT_LANGUAGE) {
  const lang = isSupportedLanguage(language) ? language : DEFAULT_LANGUAGE;

  if (path === undefined || path === null || path === '') {
    return `/${lang}`;
  }

  const value = String(path);

  if (EXTERNAL_URL.test(value) || value.startsWith('#') || value.startsWith('mailto:')) {
    return value;
  }

  const hashIndex = value.indexOf('#');
  const hash = hashIndex === -1 ? '' : value.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? value : value.slice(0, hashIndex);

  const queryIndex = withoutHash.indexOf('?');
  const query = queryIndex === -1 ? '' : withoutHash.slice(queryIndex);
  const pathname = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);

  const source = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const existingLanguage = getLanguageFromPath(source);

  if (existingLanguage) {
    return source.replace(`/${existingLanguage}`, `/${lang}`) + query + hash;
  }

  const normalized = source === '/' ? '/' : source;
  return `/${lang}${normalized}` + query + hash;
}

/**
 * Replaces the language prefix in the current location, preserving search and
 * hash. Used by the language switcher.
 */
export function localizeLocation(location, language) {
  const pathname = location?.pathname || '/';
  const search = location?.search || '';
  const hash = location?.hash || '';
  return localizePath(`${pathname}${search}${hash}`, language);
}

export function getLanguageAlternates(pathname = '/') {
  const path = stripLanguageFromPath(pathname);
  return SUPPORTED_LANGUAGES.map((language) => ({
    language,
    path: localizePath(path, language),
  }));
}
