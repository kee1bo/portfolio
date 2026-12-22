import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const places = new Map();

// New pages start at the top with focus on their heading; going back returns
// to where you were. The hall looks after its own place.
const Arrive = () => {
  const { pathname, key } = useLocation();
  const how = useNavigationType();
  const first = useRef(true);

  useEffect(() => {
    const keep = () => places.set(key, window.scrollY);
    window.addEventListener('scroll', keep, { passive: true });
    return () => window.removeEventListener('scroll', keep);
  }, [key]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (pathname === '/') return;
    window.scrollTo(0, how === 'POP' ? (places.get(key) ?? 0) : 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [pathname, key, how]);

  return null;
};

export default Arrive;
