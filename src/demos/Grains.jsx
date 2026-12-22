import { useEffect, useRef } from 'react';

/** One grain per item, falling into the column it belongs to. columns: how many in each; limit: 0 to 1, grains past it are bright. */
const Grains = ({ columns, limit, label }) => {
  const canvas = useRef(null), state = useRef({ y: null, wake: null, columns, limit });
  useEffect(() => {
    const s = state.current, el = canvas.current, g = el.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0;
    const draw = time => {
      raf = 0;
      const dt = Math.min(0.04, (time - last) / 1000 || 0.016), r = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
      last = time;
      if (el.width !== Math.round(w * r) || el.height !== Math.round(h * r)) {
        el.width = Math.round(w * r);
        el.height = Math.round(h * r);
      }
      g.setTransform(r, 0, 0, r, 0, 0);
      g.clearRect(0, 0, w, h);
      const n = s.columns.length, cw = w / n, top = Math.max(...s.columns);
      // the most grains side by side that still lets the tallest column fit
      let across = 2;
      while (across < 14 && Math.ceil(top / across) * ((cw * 0.92) / across) > h * 0.96) across++;
      const size = (cw * 0.92) / across, d = size * 0.8;
      s.y ||= new Float32Array(3000).fill(-1);
      let i = 0, moving = false;
      for (let c = 0; c < n; c++) {
        g.fillStyle = (c + 0.5) / n > s.limit ? '#f4f7f9' : '#77828a';
        for (let k = 0; k < s.columns[c]; k++, i++) {
          const goal = (Math.floor(k / across) + 1) * size;
          // -1 means it hasn't fallen yet: start above, at a height of its own
          if (s.y[i] < 0) s.y[i] = still ? goal : h * (1.05 + ((i * 0.618) % 1) * 1.3);
          const gap = goal - s.y[i];
          if (Math.abs(gap) > 0.3) {
            s.y[i] = still ? goal : s.y[i] + gap * (1 - Math.exp(-dt * (6 + ((i * 7) % 5))));
            moving = true;
          }
          g.fillRect(c * cw + (k % across) * size, h - s.y[i], d, d);
        }
      }
      if (moving) raf = requestAnimationFrame(draw);
    };
    s.wake = () => {
      raf ||= requestAnimationFrame(draw);
    };
    // wait until it is on screen, so the fall is seen
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && s.wake(), { threshold: 0.4 });
    seen.observe(el);
    addEventListener('resize', s.wake);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      removeEventListener('resize', s.wake);
    };
  }, []);
  useEffect(() => {
    const s = state.current;
    s.columns = columns;
    s.limit = limit;
    if (s.y) s.wake?.();
  }, [columns, limit]);
  return <canvas ref={canvas} className="grains" role="img" aria-label={label} />;
};
export default Grains;
