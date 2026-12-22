import { useMemo, useState } from 'react';
import Hand from './Hand';

const DAYS = 240;
const KINDS = [
  { name: 'Calm', spread: 0.45, drift: 0.1, hold: 0.9 },
  { name: 'Unsettled', spread: 1.15, drift: 0, hold: 0.45 },
  { name: 'Storm', spread: 2.7, drift: -0.25, hold: 0.1 },
];
const TRUE_KIND = d => (d < 80 ? 0 : d < 125 ? 1 : d < 165 ? 2 : d < 200 ? 1 : 0);
const STAY = 0.95;

const makeDays = () => {
  let s = 4243;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  return Array.from({ length: DAYS }, (_, d) => KINDS[TRUE_KIND(d)].drift + KINDS[TRUE_KIND(d)].spread * normal());
};

// Forward filter of a three-state hidden Markov model: each day's belief uses
// yesterday's belief and today's move, and nothing later.
const believe = moves => {
  let b = [1 / 3, 1 / 3, 1 / 3];
  return moves.map(move => {
    const next = KINDS.map((k, j) => {
      const prior = b.reduce((sum, p, i) => sum + p * (i === j ? STAY : (1 - STAY) / 2), 0);
      return prior * (Math.exp(-0.5 * ((move - k.drift) / k.spread) ** 2) / k.spread);
    });
    const total = next.reduce((x, y) => x + y, 0);
    b = next.map(x => x / total);
    return b;
  });
};

const Weather = () => {
  const [day, setDay] = useState(118);
  const { path, belief } = useMemo(() => {
    const moves = makeDays();
    let price = 100;
    const prices = moves.map(m => (price *= 1 + m / 100));
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    return { path: prices.map((p, d) => [(d / (DAYS - 1)) * 1000, 190 - ((p - low) / (high - low)) * 170]), belief: believe(moves) };
  }, []);
  const now = belief[day];
  const hold = now.reduce((sum, p, i) => sum + p * KINDS[i].hold, 0);

  return (
    <Hand
      title="What kind of day is it?"
      how="Drag through the year. It only knows what is to the left of the line, just like you would have."
      note="Made-up prices and made-up rules for how much to hold. The guessing is a real three-state model running on this page."
    >
      <svg className="weather" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={path.slice(0, day + 1).join(' ')} />
        <line x1={path[day][0]} x2={path[day][0]} y1="0" y2="200" />
      </svg>
      <input className="wide-range" type="range" min="5" max={DAYS - 1} value={day} aria-label="Day of the year" aria-valuetext={`Day ${day + 1}`} onChange={e => setDay(+e.target.value)} />
      <div className="beliefs">
        {KINDS.map((k, i) => (
          <div key={k.name}>
            <span>{k.name}</span>
            <i style={{ transform: `scaleX(${now[i]})` }} />
            <b>{Math.round(now[i] * 100)}%</b>
          </div>
        ))}
      </div>
      <p className="hand-result" aria-live="polite">Day {day + 1}. It would hold <b>{Math.round(hold * 100)}%</b> and keep the rest aside.</p>
    </Hand>
  );
};

export default Weather;
