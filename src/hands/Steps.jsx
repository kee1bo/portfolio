import { useEffect, useRef, useState } from 'react';
import Hand from './Hand';

const NAMES = ['Outline', 'Slides', 'Quiz', 'Voiceover'];
const MOODS = ['passes', 'fails once', 'keeps failing'];
const LIMIT = 3;
const list = names => names.join(', ').replace(/, ([^,]*)$/, ' and $1');
const wait = ms => new Promise(done => setTimeout(done, ms));

const Steps = () => {
  const [moods, setMoods] = useState([0, 0, 1, 0]);
  const [runs, setRuns] = useState(null); // per step: list of 'work' | 'ok' | 'no'
  const [end, setEnd] = useState('');
  const turn = useRef(0);
  useEffect(() => () => { turn.current = -1; }, []);

  const build = async () => {
    const mine = ++turn.current;
    const log = NAMES.map(() => []);
    const show = () => setRuns(log.map(l => [...l]));
    setEnd('');
    show();
    for (let s = 0; s < NAMES.length; s++) {
      for (let attempt = 1; ; attempt++) {
        log[s].push('work');
        show();
        await wait(520);
        if (turn.current !== mine) return;
        const good = moods[s] === 0 || (moods[s] === 1 && attempt === 2);
        log[s][attempt - 1] = good ? 'ok' : 'no';
        show();
        await wait(260);
        if (turn.current !== mine) return;
        if (good) break;
        if (attempt === LIMIT) {
          const kept = NAMES.slice(0, s);
          setEnd(`It stopped after three tries at the ${NAMES[s].toLowerCase()}.${kept.length ? ` ${list(kept)} ${kept.length > 1 ? 'are' : 'is'} saved.` : ''}`);
          return;
        }
      }
    }
    const again = NAMES.filter((_, s) => log[s].length > 1);
    setEnd(again.length ? `Done. Only the ${list(again).toLowerCase()} had to be written again.` : 'Done. Nothing had to be written twice.');
  };

  return (
    <Hand
      title="Break one step"
      how="Choose what goes wrong, then build the course. Watch what gets written again, and what doesn’t."
      note="A made-up run, slowed down so you can see it. The limit of three tries is the real one."
    >
      <ol className="steps">
        {NAMES.map((name, s) => (
          <li key={name}>
            <div className="steps-tries" aria-hidden="true">
              {[0, 1, 2].map(t => <i key={t} className={runs?.[s][t] ? `is-${runs[s][t]}` : undefined} />)}
            </div>
            <b>{name}</b>
            <button
              type="button"
              className="quiet"
              aria-label={`${name}: ${MOODS[moods[s]]}. Change`}
              onClick={() => {
                turn.current++;
                setRuns(null);
                setEnd('');
                setMoods(moods.map((m, i) => (i === s ? (m + 1) % 3 : m)));
              }}
            >
              {MOODS[moods[s]]}
            </button>
          </li>
        ))}
      </ol>
      <div className="hand-row">
        <button type="button" className="act" onClick={build}>Build the course</button>
        <p className="hand-result" aria-live="polite">{end}</p>
      </div>
    </Hand>
  );
};

export default Steps;
