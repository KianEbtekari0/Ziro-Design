import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  ensureRtlFont,
  getLanguageConfig,
  isSupportedLanguage,
  persistLanguage,
  readStoredLanguage,
} from './config';
import { I18nContext } from './I18nContext';
import { getLanguageFromPath, localizeLocation, localizePath } from './utils/localizePath';
import { formatNumber, translate } from './utils/translate';

function applyDocumentLanguage(language) {
  if (typeof document === 'undefined') return;
  const config = getLanguageConfig(language);
  const root = document.documentElement;

  root.lang = config.htmlLang;
  root.dir = config.dir;
  root.setAttribute('data-lang', config.code);

  if (config.dir === 'rtl') {
    ensureRtlFont();
  }
}

export default function I18nProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const pathLanguage = getLanguageFromPath(location.pathname);
  const [preferredLanguage, setPreferredLanguage] = useState(readStoredLanguage);

  // The URL is authoritative once a prefix exists. Otherwise we keep the
  // persisted preference until the migration effect below adds the prefix.
  const language = pathLanguage || preferredLanguage;
  const languageConfig = getLanguageConfig(language);

  useLayoutEffect(() => {
    applyDocumentLanguage(language);
  }, [language]);

  // Keep localStorage in sync when a shared URL opens another language.
  useLayoutEffect(() => {
    if (!pathLanguage) return;
    persistLanguage(pathLanguage);
    setPreferredLanguage((current) => (current === pathLanguage ? current : pathLanguage));
  }, [pathLanguage]);

  // Migrate legacy, unprefixed URLs (including previously indexed links) to the
  // language-prefixed route without a full reload.
  useLayoutEffect(() => {
    if (pathLanguage) return;

    const target = localizeLocation(location, preferredLanguage || DEFAULT_LANGUAGE);
    navigate(target, { replace: true });
  }, [pathLanguage, location, preferredLanguage, navigate]);

  const setLanguage = useCallback(
    (nextLanguage) => {
      if (!isSupportedLanguage(nextLanguage)) return;

      persistLanguage(nextLanguage);
      setPreferredLanguage(nextLanguage);
      applyDocumentLanguage(nextLanguage);

      if (nextLanguage === language && pathLanguage) return;

      navigate(localizeLocation(location, nextLanguage), { replace: true });
    },
    [language, pathLanguage, location, navigate]
  );

  const t = useCallback(
    (key, values, fallback) => translate(language, key, values, fallback),
    [language]
  );

  const localize = useCallback((path) => localizePath(path, language), [language]);

  const formatNumberForLanguage = useCallback(
    (value, options) => formatNumber(language, value, options),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      languageConfig,
      dir: languageConfig.dir,
      locale: languageConfig.locale,
      languages: LANGUAGES,
      setLanguage,
      t,
      localizePath: localize,
      formatNumber: formatNumberForLanguage,
    }),
    [language, languageConfig, setLanguage, t, localize, formatNumberForLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
