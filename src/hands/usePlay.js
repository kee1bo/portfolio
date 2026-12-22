import { useCallback, useEffect, useRef, useState } from 'react';

/** A stopwatch in milliseconds that runs once from 0 to `length`. */
export const usePlay = length => {
  const [time, setTime] = useState(null);
  const raf = useRef(0);

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = now => {
      const t = Math.min(length, Math.max(0, now - start));
      setTime(t);
      if (t < length) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [length]);
  const reset = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setTime(null);
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return { time, play, reset, running: time !== null && time < length };
};
