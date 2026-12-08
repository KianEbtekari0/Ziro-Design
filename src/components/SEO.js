import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { DEFAULT_LANGUAGE, LANGUAGES, getLanguageConfig } from '../i18n/config';
import { useTranslation } from '../i18n/hooks/useTranslation';
import {
  getLanguageAlternates,
  localizePath,
  stripLanguageFromPath,
} from '../i18n/utils/localizePath';

export const SITE_URL = 'https://ziro-design.vercel.app';
const SITE_NAME = 'Ziro Design';
const GENERATED_ATTR = 'data-ziro-seo';

function setAttrMeta(attr, name, content) {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
  el.setAttribute(GENERATED_ATTR, 'true');
}

function setLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
  el.setAttribute(GENERATED_ATTR, 'true');
}

function clearAlternates() {
  document
    .querySelectorAll(`link[rel="alternate"][${GENERATED_ATTR}]`)
    .forEach((node) => node.remove());
}

function clearLocaleAlternates() {
  document
    .querySelectorAll(`meta[property="og:locale:alternate"][${GENERATED_ATTR}]`)
    .forEach((node) => node.remove());
}

function absoluteUrl(pathname) {
  try {
    return new URL(pathname, SITE_URL).toString();
  } catch (error) {
    return `${SITE_URL}${pathname}`;
  }
}

/**
 * Resolves either a canonical absolute URL (legacy API) or a path prop into an
 * unprefixed route path, so hreflang/canonical URLs can be regenerated for the
 * active language.
 */
function resolvePath({ path, canonical, pathname }) {
  if (path) return stripLanguageFromPath(path);

  if (canonical) {
    try {
      const url = new URL(canonical, SITE_URL);
      return stripLanguageFromPath(url.pathname);
    } catch (error) {
      return stripLanguageFromPath(canonical);
    }
  }

  return stripLanguageFromPath(pathname);
}

export default function SEO({
  title,
  description,
  canonical,
  path,
  robots = 'index, follow',
  type = 'website',
}) {
  const location = useLocation();
  const { language } = useTranslation();
  const languageConfig = getLanguageConfig(language);
  const basePath = resolvePath({ path, canonical, pathname: location.pathname });
  const localizedPath = localizePath(basePath, language);
  const url = absoluteUrl(localizedPath);

  useEffect(() => {
    if (title) document.title = title;

    setAttrMeta('name', 'description', description || '');
    setAttrMeta('name', 'robots', robots);
    setLink('canonical', url);

    setAttrMeta('property', 'og:title', title || '');
    setAttrMeta('property', 'og:description', description || '');
    setAttrMeta('property', 'og:type', type);
    setAttrMeta('property', 'og:url', url);
    setAttrMeta('property', 'og:site_name', SITE_NAME);
    setAttrMeta('property', 'og:locale', languageConfig.ogLocale);

    clearLocaleAlternates();
    LANGUAGES.filter((item) => item.code !== language).forEach((item) => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:locale:alternate');
      meta.content = item.ogLocale;
      meta.setAttribute(GENERATED_ATTR, 'true');
      document.head.appendChild(meta);
    });

    setAttrMeta('name', 'twitter:card', 'summary_large_image');
    setAttrMeta('name', 'twitter:title', title || '');
    setAttrMeta('name', 'twitter:description', description || '');

    clearAlternates();
    getLanguageAlternates(basePath).forEach((alternate) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = alternate.language;
      link.href = absoluteUrl(alternate.path);
      link.setAttribute(GENERATED_ATTR, 'true');
      document.head.appendChild(link);
    });

    const defaultLink = document.createElement('link');
    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = absoluteUrl(localizePath(basePath, DEFAULT_LANGUAGE));
    defaultLink.setAttribute(GENERATED_ATTR, 'true');
    document.head.appendChild(defaultLink);
  }, [title, description, url, robots, language, languageConfig.ogLocale, basePath, type]);

  return null;
}
