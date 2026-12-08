/**
 * Central i18n configuration.
 *
 * The URL prefix is the source of truth for the active language, which keeps
 * every page shareable and crawlable. The value stored in localStorage is only
 * used for the initial visit / legacy URLs.
 */
export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_STORAGE_KEY = 'ziro.language';
export const RTL_FONT_STYLESHEET_ID = 'ziro-rtl-font';
export const RTL_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700&display=swap';

export const LANGUAGES = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    htmlLang: 'en',
    locale: 'en-US',
    ogLocale: 'en_US',
    flag: 'gb',
  },
  {
    code: 'fa',
    nativeName: 'فارسی',
    englishName: 'Persian',
    dir: 'rtl',
    htmlLang: 'fa',
    locale: 'fa-IR',
    ogLocale: 'fa_IR',
    flag: 'ir',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    dir: 'rtl',
    htmlLang: 'ar',
    locale: 'ar-SA',
    ogLocale: 'ar_SA',
    flag: 'sa',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    dir: 'ltr',
    htmlLang: 'fr',
    locale: 'fr-FR',
    ogLocale: 'fr_FR',
    flag: 'fr',
  },
];

export const SUPPORTED_LANGUAGES = LANGUAGES.map((language) => language.code);

export const LANGUAGE_BY_CODE = LANGUAGES.reduce((map, language) => {
  map[language.code] = language;
  return map;
}, {});

export function isSupportedLanguage(value) {
  return typeof value === 'string' && SUPPORTED_LANGUAGES.includes(value);
}

export function getLanguageConfig(code) {
  return LANGUAGE_BY_CODE[code] || LANGUAGE_BY_CODE[DEFAULT_LANGUAGE];
}

export function getDirection(code) {
  return getLanguageConfig(code).dir;
}

/**
 * Read the persisted language without assuming storage is available (private
 * mode, blocked cookies, iframes, etc.).
 */
export function readStoredLanguage() {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch (error) {
    return DEFAULT_LANGUAGE;
  }
}

export function persistLanguage(code) {
  if (typeof window === 'undefined' || !isSupportedLanguage(code)) return;

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch (error) {
    // Persistence is a progressive enhancement; switching still works.
  }
}

/**
 * Load the Arabic-script font only when an RTL language is active. Keeping this
 * out of the initial document avoids downloading it for English/French
 * visitors.
 */
export function ensureRtlFont() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(RTL_FONT_STYLESHEET_ID)) return;

  const preconnect = document.createElement('link');
  preconnect.rel = 'preconnect';
  preconnect.href = 'https://fonts.gstatic.com';
  preconnect.crossOrigin = 'anonymous';
  document.head.appendChild(preconnect);

  const stylesheet = document.createElement('link');
  stylesheet.id = RTL_FONT_STYLESHEET_ID;
  stylesheet.rel = 'stylesheet';
  stylesheet.href = RTL_FONT_HREF;
  document.head.appendChild(stylesheet);
}

/**
 * Category names arrive from the store API in English. We translate the known
 * taxonomy values for display while still sending the original value to the
 * API, so filtering keeps working.
 */
export const CATEGORY_KEYS = {
  Discover: 'products.categories.discover',
  Character: 'products.categories.character',
  Photo: 'products.categories.photo',
  'VFX Video': 'products.categories.vfxVideo',
  'VFX video': 'products.categories.vfxVideo',
  '3D Objects': 'products.categories.objects3d',
  Environment: 'products.categories.environment',
  Props: 'products.categories.props',
  Animation: 'products.categories.animation',
  Textures: 'products.categories.textures',
  Materials: 'products.categories.materials',
  Bundle: 'products.categories.bundle',
};

export const PROJECT_TAG_KEYS = {
  'VFX Video': 'allProjects.tags.vfx',
  'VFX video': 'allProjects.tags.vfx',
  Character: 'allProjects.tags.character',
  Photo: 'allProjects.tags.photo',
  '3D Objects': 'allProjects.tags.objects3d',
};
