import { useMemo, useState } from 'react';
import Hand from './Hand';

// Each sheet is three measurements: where the title sits, where the table
// starts, and how wide the table is. The five recipes are hidden from the sorter.
const RECIPES = [[0.1, 0.35, 0.95], [0.75, 0.4, 0.9], [0.45, 0.62, 0.6], [0.12, 0.7, 0.92], [0.78, 0.68, 0.45]];
const COUNT = 40;
const FIRST = [16, 14, 27, 2, 9];

const makeSheets = () => {
  let s = 911;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: COUNT }, (_, i) => ({
    id: i,
    at: RECIPES[Math.floor(random() * 5)].map(v => Math.min(1, Math.max(0.04, v + (random() - 0.5) * 0.14))),
    x: random(), y: random(), turn: (random() - 0.5) * 50,
  }));
};
const gap = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
const nearest = (at, centres) => centres.reduce((best, c, i) => (gap(at, c) < gap(at, centres[best]) ? i : best), 0);

// k-means: put each sheet with its nearest pile, then move every pile to its middle.
const sortOnce = (sheets, centres) => {
  const home = sheets.map(s => nearest(s.at, centres));
  const moved = centres.map((c, i) => {
    const mine = sheets.filter((_, n) => home[n] === i);
    return mine.length ? c.map((_, d) => mine.reduce((sum, m) => sum + m.at[d], 0) / mine.length) : c;
  });
  return { home, centres: moved };
};
// It has to start somewhere, so it starts with five sheets, and not lucky ones.
const firstCentres = sheets => FIRST.map(i => sheets[i].at);

const Sheet = ({ at: [title, top, wide] }) => (
  <svg viewBox="0 0 30 40" aria-hidden="true">
    <rect width="30" height="40" />
    <rect className="ink" x={3 + title * 13} y="4" width="11" height="3.4" />
    {[0, 1, 2, 3].map(i => <rect key={i} className="ink faint" x="3" y={top * 28 + 4 + i * 3.2} width={24 * wide} height="1.5" />)}
  </svg>
);

const Piles = () => {
  const sheets = useMemo(makeSheets, []);
  const [round, setRound] = useState({ n: 0, home: null, centres: null, changed: 0 });

  const sort = () => {
    const next = sortOnce(sheets, round.centres || firstCentres(sheets));
    const changed = round.home ? next.home.filter((h, i) => h !== round.home[i]).length : COUNT;
    setRound({ n: round.n + 1, ...next, changed });
  };
  const settled = round.n > 0 && round.changed === 0;
  const seen = Array(5).fill(0);

  return (
    <Hand
      title="Sort them without reading them"
      how="Forty invoices, all mixed up. Sort them once, then again, until nothing wants to move."
      note="Made-up sheets, drawn from three measurements each. The sorting is real and is never told what the kinds are."
    >
      <div className="piles" aria-hidden="true">
        {sheets.map((s, i) => {
          const pile = round.home?.[i];
          const depth = round.home ? seen[pile]++ : 0;
          const place = round.home
            ? { left: `${pile * 20 + 5}%`, top: `${6 + depth * 4.6}%`, rotate: '0deg', zIndex: depth }
            : { left: `${s.x * 88}%`, top: `${s.y * 70}%`, rotate: `${s.turn}deg` };
          return <div key={s.id} style={place}><Sheet at={s.at} /></div>;
        })}
      </div>
      <div className="hand-row">
        <button type="button" className="act" onClick={settled ? () => setRound({ n: 0, home: null, centres: null, changed: 0 }) : sort}>
          {settled ? 'Mix them up' : round.n ? 'Sort again' : 'Sort them'}
        </button>
        <p className="hand-result" aria-live="polite">
          {!round.n ? 'It can see where the ink is, not what it says.' : settled ? <><b>Nothing moved.</b> These are the five kinds.</> : round.n === 1 ? 'A first guess at five piles.' : <><b>{round.changed}</b> changed piles.</>}
        </p>
      </div>
    </Hand>
  );
};

export default Piles;
