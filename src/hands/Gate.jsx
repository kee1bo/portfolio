import { useState } from 'react';
import Hand from './Hand';

const DAY = 24 * 60;
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const span = m => [Math.floor(m / 60) && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ') || '0 min';
// in cents: $6 for each started hour up to four, $4 after that, never more than $50
const bill = minutes => {
  const hours = Math.ceil(minutes / 60);
  return Math.min(5000, Math.min(hours, 4) * 600 + Math.max(0, hours - 4) * 400);
};

const Gate = () => {
  const [came, setCame] = useState(7 * 60 + 45);
  const [left, setLeft] = useState(15 * 60 + 20);
  const stay = Math.max(0, left - came);

  return (
    <Hand
      title="Be the truck"
      how="Move the moment you came in and the moment you left."
      note="The rates here are made up: $6 for each hour you start, $4 after the fourth, $50 at most."
    >
      <div className="gate" aria-hidden="true">
        <i style={{ left: `${(came / DAY) * 100}%`, width: `${(stay / DAY) * 100}%` }} />
        {[0, 6, 12, 18, 24].map(h => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, '0')}:00</span>)}
      </div>
      <div className="gate-times">
        <label className="slider">Came in<input type="range" min="0" max={DAY - 5} step="5" value={came} aria-valuetext={clock(came)} onChange={e => { const v = +e.target.value; setCame(v); setLeft(Math.max(left, v)); }} /><b>{clock(came)}</b></label>
        <label className="slider">Left<input type="range" min="0" max={DAY - 5} step="5" value={left} aria-valuetext={clock(left)} onChange={e => { const v = +e.target.value; setLeft(v); setCame(Math.min(came, v)); }} /><b>{clock(left)}</b></label>
      </div>
      <p className="hand-result" aria-live="polite">You stayed {span(stay)}. That is <b>${(bill(stay) / 100).toFixed(2)}</b>.</p>
    </Hand>
  );
};

export default Gate;
