import { useRef, useState } from 'react';
import Demo from './Demo';
import useTimers from './useTimers';

const Behind = () => {
  const { every, after, clear } = useTimers(), cached = useRef(0), calls = useRef(3), [log, setLog] = useState([]), [wait, setWait] = useState(null), [near, setNear] = useState(false);
  const ask = remember => {
    clear();
    calls.current++;
    const have = remember && cached.current;
    setNear(!!have);
    if (have) {
      setWait(null);
      setLog(l => [{ id: calls.current, ms: 2, text: `${have} calls this week` }, ...l].slice(0, 4));
      after(720, () => {
        setNear(false);
        cached.current = calls.current;
      });
      return;
    }
    every(ms => {
      setWait(Math.min(720, ms));
      if (ms < 720) return true;
      setWait(null);
      cached.current = calls.current;
      setLog(l => [{ id: calls.current, ms: 720, text: `${calls.current} calls this week` }, ...l].slice(0, 4));
      return false;
    });
  };
  return (
    <Demo title="Answer now, refresh behind" intro="Ask the far-away database, a few times. Then ask with a memory in front of it. The waits are real." note="A made-up count. 720 ms and 2 ms are the measured before and after.">
      <div className="row">
        <button type="button" className="press" disabled={wait !== null} onClick={() => ask(false)}>
          Ask the database
        </button>
        <button type="button" className="press" disabled={wait !== null} onClick={() => ask(true)}>
          Ask the memory first
        </button>
      </div>
      <div className="trip" aria-hidden="true">
        <i style={{ left: `${wait === null ? 0 : (1 - Math.abs((wait / 720) * 2 - 1)) * 100}%`, opacity: wait === null ? 0 : 1 }} />
        <span>You</span>
        <span className={near ? 'on' : ''}>Memory</span>
        <span className={wait === null ? '' : 'on'}>Database</span>
      </div>
      <ol className="answers" aria-live="polite">
        {log.length === 0 && <li className="mute">{wait === null ? 'No questions yet.' : 'Waiting.'}</li>}
        {log.map(l => (
          <li key={l.id}>
            <b>{l.ms} ms</b>
            <span>{l.text}</span>
          </li>
        ))}
      </ol>
      <p className="mute">The remembered answer can be one question old. For a weekly count that’s a fair trade. For a bank balance it wouldn’t be.</p>
    </Demo>
  );
};
export default Behind;
