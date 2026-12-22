import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const KEY = 'line:scroll';
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
// Old section links still land in the right place.
const ALIASES = { work: 'model', experience: 'about' };

/** Scroll so that a landing drawing is finished and its caption is showing. */
const toSection = id => {
  const el = document.getElementById(ALIASES[id] || id);
  if (!el) return false;
  const pinned = el.dataset.station ? window.innerHeight * 0.12 : 0;
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + pinned);
  return true;
};

const ScrollManager = () => {
  const location = useLocation();
  const type = useNavigationType();
  const at = useRef({ key: null, path: '/', all: null });
  const first = useRef(true);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const ref = at.current;
    const onScroll = () => {
      if (!ref.all) return;
      ref.all[ref.key] = Math.round(window.scrollY);
      if (ref.path === '/') ref.landing = ref.all[ref.key];
    };
    const save = () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(ref.all || {}));
      } catch {
        // private mode: positions simply are not kept
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
    };
  }, []);

  useIsoLayout(() => {
    const ref = at.current, initial = first.current;
    first.current = false;
    if (!ref.all) ref.all = read();
    ref.key = location.key;
    ref.path = location.pathname;
    const nav = initial ? performance.getEntriesByType('navigation')[0]?.type : null;
    const returning = initial ? nav === 'reload' || nav === 'back_forward' : type === 'POP';
    const id = location.hash.slice(1);

    if (returning && ref.all[location.key] !== undefined) window.scrollTo(0, ref.all[location.key]);
    else if (location.state?.resume && ref.landing !== undefined) window.scrollTo(0, ref.landing);
    else if (location.state?.resume && toSection(location.state.resume)) return;
    else if (!(id && toSection(id))) window.scrollTo(0, 0);

    if (!initial && type === 'PUSH' && !id) document.querySelector('main')?.focus({ preventScroll: true });
  }, [location, type]);

  return null;
};


export default ScrollManager;
