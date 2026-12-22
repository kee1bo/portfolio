import { useEffect, useRef } from 'react';

const COLOUR = { ask: [244, 247, 249], answer: [255, 214, 170] };

/** The phone line from the landing page. phase: idle, ask (the caller speaks), wait (silence), answer (the agent speaks). */
const Wire = ({ phase }) => {
  const canvas = useRef(null), now = useRef({ phase, level: 0, t: 0, mix: 0, wake: null });
  useEffect(() => {
    const s = now.current, el = canvas.current, g = el.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0;
    const draw = time => {
      raf = 0;
      const dt = Math.min(0.05, (time - last) / 1000 || 0.016), talking = s.phase === 'ask' || s.phase === 'answer';
      last = time;
      s.level += ((talking ? 1 : 0) - s.level) * (1 - Math.exp(-dt * (talking ? 9 : 16)));
      if (talking) s.mix = s.phase === 'answer' ? 1 : 0;
      if (!still) s.t += dt;
      const r = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * r) || el.height !== Math.round(h * r)) {
        el.width = Math.round(w * r);
        el.height = Math.round(h * r);
      }
      g.setTransform(r, 0, 0, r, 0, 0);
      g.clearRect(0, 0, w, h);
      const [a, b, c] = COLOUR.ask.map((v, i) => Math.round(v + (COLOUR.answer[i] - v) * s.mix));
      g.beginPath();
      for (let x = 0; x <= w; x += 1.5) {
        const u = (x / w) * 2 - 1, k = x * 0.055, env = Math.exp(-((u * 1.75) ** 4)) * (0.35 + 0.65 * Math.abs(Math.sin(u * 7 + s.mix * 2 + s.t * 0.9)));
        const y = env * s.level * (Math.sin(k * 1.9 - s.t * 9) * 0.6 + Math.sin(k * 3.3 + s.t * 6) * 0.34 + Math.sin(k * 5.7 - s.t * 14) * 0.2);
        g.lineTo(x, h / 2 - y * h * 0.4);
      }
      g.lineJoin = 'round';
      g.strokeStyle = `rgba(${a},${b},${c},.16)`;
      g.lineWidth = 9;
      g.filter = 'blur(5px)';
      g.stroke();
      g.filter = 'none';
      g.strokeStyle = `rgb(${a},${b},${c})`;
      g.lineWidth = 1.5;
      g.stroke();
      if ((talking && !still) || s.level > 0.004) raf = requestAnimationFrame(draw);
    };
    s.wake = () => {
      raf ||= requestAnimationFrame(draw);
    };
    s.wake();
    addEventListener('resize', s.wake);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', s.wake);
    };
  }, []);
  useEffect(() => {
    now.current.phase = phase;
    now.current.wake?.();
  }, [phase]);
  return <canvas ref={canvas} className="wire" aria-hidden="true" />;
};
export default Wire;
