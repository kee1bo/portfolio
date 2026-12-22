import { useEffect, useMemo, useRef, useState } from 'react';
import Hand from './Hand';

const RUNS = 2000;
const BINS = 44;
const TOP = 11; // percent
const LIMIT = 5;
const BROKERS = [[0.34, 3.4], [0.24, 4.4], [0.18, 3.0], [0.14, 5.2], [0.1, 3.8]]; // share of the fund, usual request in %

const maker = seed => {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
};

// Every quarter each broker's clients share a mood; the slider says how much.
const play = together => {
  const normal = maker(20261);
  return Array.from({ length: RUNS }, () => {
    const market = normal();
    return BROKERS.reduce((sum, [share, usual]) => {
      const mood = together * (0.55 * market + 0.83 * normal());
      const own = 0.12 * normal();
      return sum + share * usual * Math.exp(0.62 * mood + own - 0.19 * together * together);
    }, 0);
  });
};

const Quarters = () => {
  const [together, setTogether] = useState(0.5);
  const [shown, setShown] = useState(RUNS);
  const raf = useRef(0);
  const runs = useMemo(() => play(together), [together]);

  const replay = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / 2400);
      setShown(Math.round(RUNS * t * t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const bins = Array(BINS).fill(0);
  for (let i = 0; i < shown; i++) bins[Math.min(BINS - 1, Math.floor((runs[i] / TOP) * BINS))]++;
  const sorted = [...runs].sort((a, b) => a - b);
  const full = Array(BINS).fill(0);
  runs.forEach(r => full[Math.min(BINS - 1, Math.floor((r / TOP) * BINS))]++);
  const tallest = Math.max(...full);
  const over = Math.round((runs.filter(r => r > LIMIT).length / RUNS) * 100);

  return (
    <Hand
      title="Play the quarter two thousand times"
      how="Each quarter, some investors ask for their money back. Change how much the clients of one broker move together, and watch the edges, not the middle."
      note="Five made-up brokers and a made-up limit. The 2,000 quarters are really played, in your browser."
    >
      <div className="quarters" aria-hidden="true">
        {bins.map((n, i) => <i key={i} className={((i + 0.5) / BINS) * TOP > LIMIT ? 'is-over' : undefined} style={{ height: `${(n / tallest) * 100}%` }} />)}
        <span style={{ left: `${(LIMIT / TOP) * 100}%` }}>the fund planned for {LIMIT}%</span>
      </div>
      <div className="axis" aria-hidden="true"><span>0% ask to leave</span><span>{TOP}%</span></div>
      <div className="hand-row">
        <label className="slider">
          Move together
          <input type="range" min="0" max="1" step="0.05" value={together} onChange={e => { cancelAnimationFrame(raf.current); setShown(RUNS); setTogether(+e.target.value); }} />
        </label>
        <button type="button" className="act" onClick={replay}>Play them again</button>
      </div>
      <p className="hand-result" aria-live="polite">
        Nine quarters in ten land between {sorted[RUNS * 0.05].toFixed(1)}% and {sorted[RUNS * 0.95].toFixed(1)}%. <b>{over}%</b> of them go past the plan.
      </p>
    </Hand>
  );
};

export default Quarters;
