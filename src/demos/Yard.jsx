import { useState } from 'react';
import Demo from './Demo';

const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const bill = m => {
  const h = Math.ceil(m / 60), first = Math.min(h, 4) * 6, rest = Math.max(0, h - 4) * 4;
  return { h, total: Math.min(first + rest, 60), capped: first + rest > 60 };
};
const DAY = 24 * 60;

const Yard = () => {
  const [inn, setIn] = useState(7 * 60 + 40), [out, setOut] = useState(15 * 60 + 5), stay = Math.max(0, out - inn), b = bill(stay);
  return (
    <Demo title="Park a truck" intro="Move the arrival and the departure. Two moments at the gate are all the system needs." note="A made-up rate card: $6 an hour for the first four hours, $4 after that, $60 at most for a day.">
      <div className="yard">
        <div className="day" aria-hidden="true">
          <span className="stay" style={{ left: `${(inn / DAY) * 100}%`, width: `${(stay / DAY) * 100}%` }} />
          {[0, 6, 12, 18, 24].map(h => (
            <i key={h} style={{ left: `${(h / 24) * 100}%` }}>
              {clock(h * 60 === DAY ? 0 : h * 60)}
            </i>
          ))}
        </div>
        <label className="field">
          In at {clock(inn)}
          <input type="range" min="0" max={DAY - 5} step="5" value={inn} aria-valuetext={clock(inn)} onChange={e => (setIn(+e.target.value), +e.target.value > out && setOut(+e.target.value))} />
        </label>
        <label className="field">
          Out at {clock(out)}
          <input type="range" min="0" max={DAY - 5} step="5" value={out} aria-valuetext={clock(out)} onChange={e => (setOut(+e.target.value), +e.target.value < inn && setIn(+e.target.value))} />
        </label>
      </div>
      <p className="verdict big-number" aria-live="polite">
        <b>${b.total}</b> for {Math.floor(stay / 60)} h {stay % 60} min, billed as {b.h} {b.h === 1 ? 'hour' : 'hours'}
        {b.capped ? ', at the daily limit' : ''}.
      </p>
    </Demo>
  );
};
export default Yard;
