import { useCallback, useEffect, useRef } from 'react';

/** setTimeout and an animation loop that clean up after themselves. */
export default function useTimers() {
  const ids = useRef([]), raf = useRef(0);
  const clear = useCallback(() => {
    ids.current.forEach(clearTimeout);
    ids.current = [];
    cancelAnimationFrame(raf.current);
  }, []);
  const after = useCallback((ms, fn) => {
    ids.current.push(setTimeout(fn, ms));
  }, []);
  /** Calls fn(elapsed ms) every frame until it returns false. */
  const every = useCallback(fn => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const step = now => {
      if (fn(Math.max(0, now - start)) !== false) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => clear, [clear]);
  return { after, every, clear };
}
