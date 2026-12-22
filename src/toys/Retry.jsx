import { useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { clamp, mix, sin, cos, TAU, smooth } from '../line/pen';

const STEPS = ['Outline', 'Slides', 'Quizzes', 'Voiceover', 'Package'];
const N = STEPS.length;

const Retry = () => {
  const box = useRef(null);
  // pos: how many steps are finished. fails: loops drawn at each step.
  const run = useRef({ on: false, pos: N, fails: [0, 1, 0, 0, 0], loop: 1, fail: false, shown: N });
  const [view, setView] = useState({ state: 'idle', step: 0, fails: 0 });

  const start = () => {
    run.current = { on: true, pos: 0, fails: [0, 0, 0, 0, 0], loop: 1, fail: false, shown: 0 };
    setView({ state: 'run', step: 0, fails: 0 });
    wake();
  };
  const fail = () => {
    if (run.current.on) run.current.fail = true;
  };

  const draw = useRef(null);
  draw.current = (put, r, time, dt) => {
    const q = run.current, sw = r.width / N, base = r.bottom - 46, rise = (r.height - 128) / (N - 1);
    const X = i => r.left + sw * i, Y = i => base - rise * i;
    if (q.on) {
      wake();
      const step = Math.min(N - 1, Math.floor(q.pos));
      if (q.loop < 1) q.loop = Math.min(1, q.loop + dt / 0.75);
      else if (q.fail) {
        q.fail = false;
        q.fails[step]++;
        q.loop = 0;
        if (q.fails[step] >= 3) {
          q.on = false;
          q.loop = 1;
          setView({ state: 'stopped', step, fails: 3 });
        } else setView({ state: 'run', step, fails: q.fails[step] });
      } else {
        q.pos = Math.min(N, q.pos + dt / 1.5);
        const now = Math.min(N - 1, Math.floor(q.pos));
        if (now !== step) setView({ state: 'run', step: now, fails: 0 });
        if (q.pos >= N) {
          q.on = false;
          setView({ state: 'done', step: N, fails: 0 });
        }
      }
    }
    put(-20, Y(0), 2.6);
    put(X(0), Y(0), 2.6);
    const R = Math.min(17, sw * 0.17);
    for (let i = 0; i < N; i++) {
      const part = clamp(q.pos - i);
      if (part <= 0) break;
      const live = i === Math.min(N - 1, Math.floor(q.pos)), loops = q.fails[i], half = X(i) + sw * 0.5;
      const run1 = clamp(part / 0.45);
      for (let k = 1; k <= 8; k++) put(mix(X(i), half, run1 * k / 8), Y(i), 2.8);
      if (part < 0.45 && !loops) break;
      // every failed check leaves a loop standing on the step
      for (let f = 0; f < loops; f++) {
        const full = f === loops - 1 && live ? smooth(0, 1, q.loop) : 1, rr = R * (1 - f * 0.24);
        for (let k = 1; k <= 30; k++) {
          const a = Math.PI / 2 - TAU * full * k / 30;
          put(half + rr * cos(a), Y(i) - rr + rr * sin(a), 2.4);
        }
      }
      if (part < 0.45) break;
      const run2 = clamp((part - 0.45) / 0.35), up = clamp((part - 0.80) / 0.20);
      for (let k = 1; k <= 8; k++) put(mix(half, X(i + 1), run2 * k / 8), Y(i), 2.8);
      if (part < 0.8) break;
      if (i < N - 1) for (let k = 1; k <= 6; k++) put(X(i + 1), mix(Y(i), Y(i + 1), up * k / 6), 2.8);
      else for (let k = 1; k <= 8; k++) put(mix(X(N), put.w + 20, up * k / 8), Y(i), 2.6);
    }
    void sin;
  };
  useToy(box, draw);

  const running = view.state === 'run';
  const result = {
    idle: 'Start a course, then make a check fail while it is climbing.',
    run: view.fails ? `${STEPS[view.step]} failed its check. Only this part is written again, attempt ${view.fails + 1} of 3.` : `Working on: ${STEPS[view.step]?.toLowerCase()}.`,
    stopped: `${STEPS[view.step]} failed three times, so it stopped. The steps before it are saved.`,
    done: 'Finished. Nothing was made twice unless its own check failed.',
  }[view.state];

  return (
    <Frame
      title="Make a check fail"
      hint="Each step is saved before the next one begins."
      result={result}
      note="A simplified model of the pipeline. Real steps take longer."
      controls={
        <>
          <button type="button" onClick={start}>{view.state === 'idle' ? 'Start a course' : 'Start again'}</button>
          <button type="button" onClick={fail} aria-disabled={!running}>Fail this check</button>
        </>
      }
    >
      <div className="toy-box steps" ref={box}>
        <ol>{STEPS.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ol>
      </div>
    </Frame>
  );
};

export default Retry;
