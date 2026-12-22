import { useMemo, useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { seeded, mix, clamp, smooth } from '../line/pen';

const RUNS = 2000, SHOWN = 21, LO = 2.8, HI = 6.8;
const SHARE = [0.44, 0.24, 0.16, 0.10, 0.06];
// each quarter, each of five brokers has a mood between 0.7 and 1.8 times normal
const moods = (() => {
  const r = seeded(4242);
  const mood = () => (r() < 0.6 ? r(0.7, 1.0) : r(1.2, 1.8));
  return Array.from({ length: RUNS }, () => ({ m: SHARE.map(mood), e: r(-1, 1) + r(-1, 1) }));
})();
const MEAN = 0.6 * 0.85 + 0.4 * 1.5;

const Fan = () => {
  const box = useRef(null), shape = useRef(null);
  const [together, setTogether] = useState(70);
  const sorted = useMemo(() => {
    const k = together / 100;
    return moods.map(q => 4.6 * SHARE.reduce((s, w, i) => s + w * (1 + k * (q.m[i] / MEAN - 1)), 0) + q.e * 0.07).sort((a, b) => a - b);
  }, [together]);
  const at = q => sorted[Math.min(RUNS - 1, Math.floor(q * RUNS))];
  const low = at(0.05), high = at(0.95);

  const draw = useRef(null);
  draw.current = (put, r, time, dt) => {
    const goal = Array.from({ length: SHOWN }, (_, i) => at((i + 0.5) / SHOWN));
    shape.current ||= goal.slice();
    const s = shape.current, x0 = r.left + r.width * 0.10, x1 = r.right - (r.width < 500 ? 46 : 74);
    let moving = false;
    goal.forEach((g, i) => {
      const d = g - s[i];
      if (Math.abs(d) > 0.004) moving = true;
      s[i] += put.still ? d : d * Math.min(1, dt * 7);
    });
    if (moving) wake();
    const Y = v => r.bottom - 16 - clamp((v - LO) / (HI - LO)) * (r.height - 32), y0 = Y(4.6);
    put(-20, y0, 3);
    const order = goal.map((_, i) => i).sort((a, b) => Math.abs(b - SHOWN / 2) - Math.abs(a - SHOWN / 2));
    order.forEach((i, n) => {
      const mid = 1 - Math.abs(i / (SHOWN - 1) * 2 - 1), y1 = Y(s[i]);
      const far = 0.86 + 0.14 * Math.abs(Math.sin(i * 12.9));
      const p = t => put(mix(x0, x1, t * far), mix(y0, y1, Math.pow(t, 1.35)) + r.height * 0.075 * Math.sin(t * 7 + i * 2.4) * t * (1 - t) * (0.25 + together / 130), mix(3.2, mix(0.75, 1.5, mid), smooth(0, 0.35, t)), mix(1, mix(0.32, 0.95, mid * mid), smooth(0, 0.35, t)));
      for (let k = 0; k <= 22; k++) p(k / 22);
      if (n < SHOWN - 1) for (let k = 22; k >= 0; k -= 2) p(k / 22);
    });
  };
  useToy(box, draw);

  return (
    <Frame
      title="How sure are you?"
      hint="Each strand is one way the quarter could go. Change how strongly investors with the same broker act together."
      result={`In 9 out of 10 simulated quarters, between ${low.toFixed(1)}% and ${high.toFixed(1)}% of the fund asks to leave.`}
      note={`A small copy of the idea with made-up numbers: ${RUNS.toLocaleString('en-US')} simulated quarters, ${SHOWN} of them drawn.`}
      controls={
        <label className="slide">
          <span>Each for themselves</span>
          <input type="range" min="0" max="100" value={together} onChange={e => { setTogether(+e.target.value); wake(); }} aria-label="How strongly investors with the same broker act together" />
          <span className="val">All together</span>
        </label>
      }
    >
      <div className="toy-box fan" ref={box}>
        {[3, 4, 5, 6].map(v => <span key={v} className="tick" style={{ bottom: `calc(16px + (100% - 32px) * ${(v - LO) / (HI - LO)})` }}>{v}%</span>)}
      </div>
    </Frame>
  );
};

export default Fan;
