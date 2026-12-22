import { useMemo, useState } from 'react';
import Demo from './Demo';

const NAMES = ['Calm', 'Back and forth', 'Stormy'], SPREAD = [0.35, 0.9, 2.3], HOLD = [0.9, 0.45, 0.1], N = 240;
const TRUE = i => (i < 80 ? 0 : i < 150 ? 1 : i < 205 ? 2 : 0);

// a made-up price that changes character three times, and a real forward filter reading it
const build = () => {
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.2831853 * r());
  let price = 100, belief = [0.34, 0.33, 0.33], last = 0;
  return Array.from({ length: N }, (_, i) => {
    const k = TRUE(i), move = SPREAD[k] * gauss() + (k === 0 ? 0.12 : k === 1 ? -0.35 * last : -0.25);
    last = move;
    price += move;
    const prior = belief.map((_b, j) => belief.reduce((a, b, m) => a + b * (m === j ? 0.95 : 0.025), 0));
    const like = prior.map((p, j) => (p * Math.exp(-0.5 * (move / SPREAD[j]) ** 2)) / SPREAD[j]), z = like[0] + like[1] + like[2];
    belief = like.map(v => v / z);
    return { price, belief };
  });
};

const Moods = () => {
  const data = useMemo(build, []), [at, setAt] = useState(100), now = data[at];
  const prices = data.map(d => d.price), lo = Math.min(...prices), hi = Math.max(...prices);
  const xy = (d, i) => `${((i / (N - 1)) * 1000).toFixed(1)},${(290 - ((d.price - lo) / (hi - lo)) * 270).toFixed(1)}`;
  const hold = now.belief.reduce((a, b, i) => a + b * HOLD[i], 0), top = now.belief.indexOf(Math.max(...now.belief));
  return (
    <Demo title="Read the mood, one day at a time" intro="Drag through time. The engine only sees the bright part of the line. From that it bets on the mood, and the mood decides how much it dares to hold." note="A made-up price. The mood reading is a real, small hidden Markov filter; the holding rule is simplified.">
      <svg className="price" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={data.map(xy).join(' ')} className="later" />
        <polyline points={data.slice(0, at + 1).map(xy).join(' ')} />
        <line x1={(at / (N - 1)) * 1000} x2={(at / (N - 1)) * 1000} y1="0" y2="300" />
      </svg>
      <input className="scrub" type="range" min="4" max={N - 1} value={at} aria-label="Day" aria-valuetext={`Day ${at}. ${NAMES[top]}. Holding ${Math.round(hold * 100)} percent.`} onChange={e => setAt(+e.target.value)} />
      <div className="moods">
        {NAMES.map((n, i) => (
          <div key={n} className={i === top ? 'on' : ''}>
            <span>{n}</span>
            <i>
              <b style={{ transform: `scaleX(${now.belief[i]})` }} />
            </i>
            <em>{Math.round(now.belief[i] * 100)}%</em>
          </div>
        ))}
      </div>
      <p className="verdict">
        Day {at}. It thinks the market is {NAMES[top].toLowerCase()}, so it holds {Math.round(hold * 100)}% of what it could.
      </p>
    </Demo>
  );
};
export default Moods;
