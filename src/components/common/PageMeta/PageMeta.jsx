import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta, SITE_URL } from '../../../seo/meta';

const setTag = (selector, create, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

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
    const url = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;

    document.title = page.title;
    setTag('meta[name="description"]', meta('name', 'description'), 'content', page.description);
    setTag('meta[property="og:title"]', meta('property', 'og:title'), 'content', page.title);
    setTag('meta[property="og:description"]', meta('property', 'og:description'), 'content', page.description);
    setTag('meta[property="og:url"]', meta('property', 'og:url'), 'content', url);
    setTag(
      'link[rel="canonical"]',
      () => {
        const el = document.createElement('link');
        el.rel = 'canonical';
        return el;
      },
      'href',
      url
    );

    const script = document.getElementById('page-jsonld');
    if (page.jsonLd) {
      setTag(
        '#page-jsonld',
        () => {
          const el = document.createElement('script');
          el.type = 'application/ld+json';
          el.id = 'page-jsonld';
          return el;
        },
        'type',
        'application/ld+json'
      );
      document.getElementById('page-jsonld').textContent = JSON.stringify(page.jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [pathname]);

  return null;
};

export default PageMeta;
