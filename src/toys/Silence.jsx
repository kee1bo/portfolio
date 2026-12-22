import { useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { clamp, mix, sin, cos, PI, TAU, abs, exp, smooth } from '../line/pen';

const ASK = 1.25, ANSWER = 1.7;
const speech = (t, k) => Math.pow(sin(clamp(t) * PI), 0.5) * (0.25 + 0.75 * Math.pow(abs(sin(t * 8 + k)) * 0.7 + abs(sin(t * 17 + k * 2)) * 0.35, 1.2));

const Silence = () => {
  const box = useRef(null), clock = useRef(null);
  const run = useRef({ t: -1, wait: 2.5, level: [0, 0] });
  const [state, setState] = useState('idle');

  const start = wait => {
    run.current = { t: 0, wait, level: [0, 0], said: false };
    setState('busy');
    wake();
  };

  const draw = useRef(null);
  draw.current = (put, r, time, dt) => {
    const q = run.current, y = r.top + r.height * 0.52, w = r.width, amp = r.height * 0.36;
    if (q.t >= 0) {
      q.t += put.still ? 0.016 : dt;
      wake();
    }
    const t = q.t, quietFrom = ASK, quietTo = ASK + q.wait;
    const asking = t >= 0 && t < ASK + 0.15, answering = t > quietTo && t < quietTo + ANSWER;
    // voices rise and die away instead of switching
    q.level[0] += ((asking ? 1 : t < 0 ? 0.22 : 0.10) - q.level[0]) * Math.min(1, dt * 9);
    q.level[1] += ((answering ? 1 : t > quietTo ? 0.22 : t < 0 ? 0.22 : 0.0) - q.level[1]) * Math.min(1, dt * 9);
    const waited = clamp(t - quietFrom, 0, q.wait), silent = t > quietFrom && t < quietTo;
    if (clock.current) clock.current.textContent = t < quietFrom ? '' : `${waited.toFixed(1 + (q.wait < 1))} s`;
    if (t > quietTo + ANSWER) {
      q.t = -1;
      setState(q.wait > 1 ? 'slow' : 'fast');
    }
    const x0 = r.left, burst = (from, to, level, k) => {
      const turns = (to - from) * w / (w < 500 ? 13 : 19), n = Math.round(turns * 14);
      for (let i = 1; i <= n; i++) {
        const u = i / n, a = u * TAU * turns, A = amp * level * speech(u, k + time * 1.5), z = cos(a);
        put(x0 + w * mix(from, to, u), y + A * sin(a), mix(1.6, 3.3, 0.5 - 0.5 * z), mix(0.5, 1, 0.5 - 0.5 * z));
      }
    };
    put(-20, y, 2.4);
    put(x0 + w * 0.02, y, 2.4);
    burst(0.02, 0.34, q.level[0], 0.6);
    const flat = 26;
    for (let i = 1; i <= flat; i++) {
      const u = i / flat;
      put(x0 + w * mix(0.34, 0.66, u), y + 5 * exp(-Math.pow((u - 0.5) * 9, 2)) * (silent ? 1 : 0), silent ? 2.0 : 2.3);
    }
    burst(0.66, 0.98, q.level[1], 2.4);
    put(put.w + 20, y, 2.4);
    // the wait gathers as a drop, and lets go when the answer comes
    if (t > quietFrom) {
      const mid = x0 + w * 0.5, g = smooth(0, 2.5, waited), over = t - quietTo;
      const R = 2.4 + 12 * g;
      if (over < 0) {
        const L = 6 + 46 * g * g;
        put.lift();
        for (let k = 0; k <= 8; k++) {
          const u = k / 8;
          put(mid, y + 3 + L * u, mix(3.4, R, smooth(0.25, 1, u)) * (1 - 0.35 * g * sin(u * PI)));
        }
      } else if (over < 0.75) {
        const L = 6 + 46 * g * g + 40 * over + 420 * over * over, s = 1 - smooth(0.4, 0.75, over);
        put.lift();
        put(mid, y + L - R * 0.4 * s, R * 0.8 * s);
        put(mid, y + L, R * s);
      }
    }
  };
  useToy(box, draw);

  const results = {
    idle: 'Choose one and listen to the gap with your eyes.',
    busy: 'Listening…',
    slow: 'Two and a half seconds. Long enough to say “hello, are you there?”',
    fast: 'About a third of a second. You barely notice it.',
  };

  return (
    <Frame
      title="Feel the wait"
      hint="The left voice is the caller. The right voice is the agent."
      result={results[state]}
      note="An illustration at real speed. 350 ms is the median time until the model’s first words; the spoken voice follows slightly after."
      controls={
        <>
          <button type="button" onClick={() => start(2.5)}>Ask, and wait 2.5 s</button>
          <button type="button" onClick={() => start(0.35)}>Ask, and wait 350 ms</button>
        </>
      }
    >
      <div className="toy-box wave" ref={box}><output ref={clock} aria-hidden="true" /></div>
    </Frame>
  );
};

export default Silence;
