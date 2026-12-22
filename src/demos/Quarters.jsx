import { useMemo, useState } from 'react';
import Demo from './Demo';

const N = 2000, BINS = 40, MAX = 16;
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** 2,000 quarters. Five brokers; together says how much a broker's clients move as one. */
const simulate = (mood, together, seed) => {
  const r = random(seed), out = [];
  for (let i = 0; i < N; i++) {
    let sum = 0;
    for (let b = 0; b < 5; b++) {
      const shared = (r() + r() + r() - 1.5) * together * 1.5, own = (r() + r() + r() - 1.5) * 0.25;
      sum += mood * Math.exp(shared + own);
    }
    out.push(sum / 5);
  }
  return out.sort((a, b) => a - b);
};

const Quarters = () => {
  const [mood, setMood] = useState(5), [together, setTogether] = useState(0.5), [seed, setSeed] = useState(7), limit = 5 + 2.5;
  const { bars, low, mid, high, over } = useMemo(() => {
    const q = simulate(mood, together, seed), bins = Array(BINS).fill(0);
    q.forEach(v => bins[Math.min(BINS - 1, Math.floor((v / MAX) * BINS))]++);
    return { bars: bins, low: q[N * 0.1], mid: q[N / 2], high: q[N * 0.9], over: q.filter(v => v > limit).length };
  }, [mood, together, seed, limit]);
  const top = Math.max(...bars);
  return (
    <Demo title="Play the quarter 2,000 times" intro="Each column counts the quarters that ended there. Move the sliders and all 2,000 are played again in your browser." note="A simplified version with made-up numbers. The real one works account by account.">
      <div className="hist" role="img" aria-label={`Most likely ${mid.toFixed(1)} percent of the fund asks to leave, between ${low.toFixed(1)} and ${high.toFixed(1)} percent in most quarters.`}>
        {bars.map((b, i) => (
          <i key={i} className={((i + 0.5) / BINS) * MAX > limit ? 'over' : ''} style={{ transform: `scaleY(${b / top})` }} />
        ))}
        <span className="limit" style={{ left: `${(limit / MAX) * 100}%` }}>
          The fund can pay {limit}%
        </span>
      </div>
      <div className="axis" aria-hidden="true">
        <span>0% ask to leave</span>
        <span>{MAX}%</span>
      </div>
      <div className="row">
        <label className="field">
          How worried investors are
          <input type="range" min="2" max="9" step="0.5" value={mood} onChange={e => setMood(+e.target.value)} />
        </label>
        <label className="field">
          How much a broker’s clients move together
          <input type="range" min="0" max="1" step="0.05" value={together} onChange={e => setTogether(+e.target.value)} />
        </label>
        <button type="button" className="press" onClick={() => setSeed(seed + 1)}>
          Play again
        </button>
      </div>
      <p className="verdict" aria-live="polite">
        Most quarters land between {low.toFixed(1)}% and {high.toFixed(1)}%. In {over.toLocaleString('en-US')} of 2,000, more people ask to leave than the fund can pay.
      </p>
    </Demo>
  );
};
export default Quarters;
