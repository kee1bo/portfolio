import { useMemo, useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { seeded, mix, smooth } from '../line/pen';

const DAYS = 220, LOOK = 18;
// a made-up price: calm, then climbing, then rough
const PRICE = (() => {
  const r = seeded(91), g = () => (r() + r() + r() - 1.5) * 1.4, p = [100];
  for (let i = 1; i < DAYS; i++) {
    const [m, s] = i < 78 ? [0.0, 0.32] : i < 148 ? [0.62, 0.5] : [-0.28, 3.3];
    p.push(p[i - 1] + m + s * g());
  }
  return p;
})();

/** Only looks backwards from `day`. */
const read = day => {
  const w = PRICE.slice(Math.max(0, day - LOOK), day + 1), d = w.slice(1).map((v, i) => v - w[i]);
  const mean = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length);
  if (sd > 1.25) return { name: 'rough', risk: 0.15 };
  if (mean > 0.27) return { name: 'climbing', risk: 1 };
  return { name: 'calm', risk: 0.5 };
};

const Regime = () => {
  const box = useRef(null);
  const [day, setDay] = useState(176);
  const seen = useMemo(() => PRICE.map((_, i) => (i < LOOK ? { name: 'calm', risk: 0.5 } : read(i))), []);
  const lo = Math.min(...PRICE) - 4, hi = Math.max(...PRICE) + 4, now = seen[day];
  const head = useRef(176);

  const draw = useRef(null);
  draw.current = (put, r, time, dt) => {
    const d = day - head.current;
    head.current += put.still ? d : d * Math.min(1, dt * 12);
    if (Math.abs(d) > 0.02) wake();
    const X = i => mix(r.left, r.right, i / (DAYS - 1)), Y = i => r.bottom - 14 - (PRICE[i] - lo) / (hi - lo) * (r.height - 28);
    put(-20, Y(0), 2);
    let w = 2;
    const end = head.current;
    for (let i = 0; i < Math.ceil(end); i++) {
      const a = Y(i), b = Y(Math.min(DAYS - 1, i + 1)), last = Math.min(1, end - i);
      w += (mix(1.1, 4.4, seen[i].risk) - w) * 0.14;
      for (let k = 1; k <= 3; k++) {
        const t = k / 3 * last;
        put(mix(X(i), X(i + 1), t), mix(a, b, smooth(0, 1, t)), w + (end - i < 1.2 ? 2.2 * t : 0));
      }
    }
  };
  useToy(box, draw);

  return (
    <Frame
      title="What would you have known?"
      hint="Drag through the days. The line shows only the past, and it grows thicker when the system would take more risk."
      result={`Day ${day}: the last ${LOOK} days look ${now.name}, so it takes ${now.risk > 0.8 ? 'more' : now.risk < 0.3 ? 'very little' : 'some'} risk.`}
      note="Made-up prices and a much simpler rule than the real model. It judges each day only from the days before it."
      controls={
        <label className="slide across">
          <span>Day</span>
          <input type="range" min={LOOK} max={DAYS - 1} value={day} onChange={e => { setDay(+e.target.value); wake(); }} />
          <span className="val">{day}</span>
        </label>
      }
    >
      <div className="toy-box regime" ref={box} />
    </Frame>
  );
};

export default Regime;
