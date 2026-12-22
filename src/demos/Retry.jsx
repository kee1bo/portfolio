import { useState } from 'react';
import Demo from './Demo';
import useTimers from './useTimers';

const STEPS = [
  ['Outline', 'Five short lessons on forklift safety'],
  ['Slides', 'Four slides for each lesson'],
  ['Quizzes', 'Three questions for each lesson'],
  ['Voiceover', 'Read aloud, slide by slide'],
  ['Package', 'One file the learning system accepts'],
];
const EMPTY = STEPS.map(() => ({ tries: 0, state: '' }));

const Retry = () => {
  const { after, clear } = useTimers(), [bad, setBad] = useState(2), [fails, setFails] = useState(1), [run, setRun] = useState(EMPTY), [end, setEnd] = useState('');
  const start = () => {
    clear();
    setEnd('');
    setRun(EMPTY);
    let t = 100;
    const set = (i, tries, state) => after(t, () => setRun(r => r.map((s, k) => (k === i ? { tries, state } : s))));
    for (let i = 0; i < STEPS.length; i++) {
      const wrong = i === bad ? fails : 0;
      for (let k = 1; k <= 3; k++) {
        set(i, k, 'working');
        t += 520;
        const ok = k > wrong;
        set(i, k, ok ? 'kept' : 'wrong');
        t += ok ? 160 : 620;
        if (ok) break;
        if (k === 3) return after(t, () => setEnd('Three tries, then it stops and asks a person. The steps before it are safe.'));
      }
    }
    return after(t, () => setEnd(fails ? `Only “${STEPS[bad][0]}” was done again. Everything before it was kept.` : 'Nothing went wrong this time.'));
  };
  return (
    <Demo title="Break one step" intro="Pick a step to go wrong, and how many times. Then build the course and watch what gets redone." note="A made-up course, and a sped-up clock.">
      <div className="row">
        <label className="field">
          Goes wrong
          <select value={bad} onChange={e => setBad(+e.target.value)}>
            {STEPS.map(([n], i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          This many times
          <select value={fails} onChange={e => setFails(+e.target.value)}>
            {[0, 1, 2, 3].map(n => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button type="button" className="press" onClick={start}>
          Build the course
        </button>
      </div>
      <ol className="steps">
        {STEPS.map(([n, d], i) => (
          <li key={n} className={run[i].state} style={{ '--i': i }}>
            <b>{n}</b>
            <span>{d}</span>
            <em>{{ working: `Try ${run[i].tries}`, wrong: 'Didn’t pass', kept: 'Kept' }[run[i].state] || ''}</em>
          </li>
        ))}
      </ol>
      <p className="verdict" aria-live="polite">
        {end || '\u00a0'}
      </p>
    </Demo>
  );
};
export default Retry;
