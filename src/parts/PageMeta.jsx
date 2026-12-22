import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta, SITE_URL } from '../seo/meta';

const setTag = (selector, create, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

const make = (tag, attrs) => () => Object.assign(document.createElement(tag), attrs);
const meta = (key, name) => () => {
  const el = document.createElement('meta');
  el.setAttribute(key, name);
  return el;
};

// Keeps <head> in step with client-side navigation; the pre-rendered HTML
// already carries the same tags for crawlers.
const PageMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = getPageMeta(pathname);
    const url = `${SITE_URL}${page.path}`;

    document.title = page.title;
    setTag('meta[name="description"]', meta('name', 'description'), 'content', page.description);
    setTag('meta[property="og:title"]', meta('property', 'og:title'), 'content', page.title);
    setTag('meta[property="og:description"]', meta('property', 'og:description'), 'content', page.description);
    setTag('meta[property="og:url"]', meta('property', 'og:url'), 'content', url);

    if (page.noindex) {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      setTag('meta[name="robots"]', meta('name', 'robots'), 'content', 'noindex');
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
      setTag('link[rel="canonical"]', make('link', { rel: 'canonical' }), 'href', url);
    }

    const id = 'page-jsonld';
    document.getElementById(id)?.remove();
    if (page.jsonLd) {
      const el = make('script', { type: 'application/ld+json', id })();
      el.textContent = JSON.stringify(page.jsonLd);
      document.head.appendChild(el);
    }
  }, [pathname]);

  return null;
};

export default PageMeta;
