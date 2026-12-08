import { useEffect } from 'react';
import { useLocation } from 'react-router';

const SITE = 'https://ziro-design.vercel.app';
const SITE_NAME = 'Ziro Design';

function setAttrMeta(attr, name, content) {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

export default function SEO({ title, description, canonical, robots = 'index, follow' }) {
  const location = useLocation();
  const url = canonical || `${SITE}${location.pathname}`;

  useEffect(() => {
    if (title) document.title = title;

    setAttrMeta('name', 'description', description || '');
    setAttrMeta('name', 'robots', robots);

    setLink('canonical', url);

    setAttrMeta('property', 'og:title', title || '');
    setAttrMeta('property', 'og:description', description || '');
    setAttrMeta('property', 'og:type', 'website');
    setAttrMeta('property', 'og:url', url);
    setAttrMeta('property', 'og:site_name', SITE_NAME);

    setAttrMeta('name', 'twitter:card', 'summary_large_image');
    setAttrMeta('name', 'twitter:title', title || '');
    setAttrMeta('name', 'twitter:description', description || '');
  }, [title, description, url, robots, location.pathname]);

  return null;
}
