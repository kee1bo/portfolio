import { useState } from 'react';
import Demo from './Demo';

// five made-up layouts, drawn as blocks [x, y, w, h] on a 60 x 80 page
const KINDS = [
  ['Table in the middle', [[6, 6, 22, 6], [6, 26, 48, 4], [6, 33, 48, 4], [6, 40, 48, 4], [38, 66, 16, 6]]],
  ['Logo on top, total on the right', [[20, 6, 20, 12], [6, 28, 28, 3], [6, 34, 28, 3], [40, 28, 14, 20]]],
  ['Two columns', [[6, 8, 21, 40], [33, 8, 21, 40], [6, 56, 48, 5]]],
  ['A letter with a number in it', [[6, 14, 48, 3], [6, 20, 48, 3], [6, 26, 40, 3], [6, 32, 48, 3], [6, 38, 24, 3], [6, 60, 18, 3]]],
  ['A narrow receipt', [[18, 4, 24, 5], [18, 14, 24, 3], [18, 20, 24, 3], [18, 26, 24, 3], [18, 32, 24, 3], [18, 60, 24, 8]]],
];
const ORDER = [3, 0, 4, 1, 2, 0, 3, 2, 4, 1, 0, 2, 3, 1, 4];
const seen = [0, 0, 0, 0, 0];
const PAGES = ORDER.map((k, i) => ({ k, i, n: seen[k]++, tilt: ((i * 37) % 11) - 5 }));

const Heap = () => {
  const [sorted, setSorted] = useState(false), [at, setAt] = useState(null);
  return (
    <Demo title="Let the pile sort itself" intro="Fifteen invoices, five ways of laying them out, no labels. The machine only looks at where the blocks of ink sit." note="Made-up pages, drawn as blocks.">
      <button type="button" className="press" aria-pressed={sorted} onClick={() => setSorted(!sorted)}>
        {sorted ? 'Mix them up again' : 'Sort by shape'}
      </button>
      <svg width="0" height="0" aria-hidden="true" className="sr">
        <linearGradient id="lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6f8fa" />
          <stop offset="1" stopColor="#a3adb4" />
        </linearGradient>
      </svg>
      <div className={`heap${sorted ? ' sorted' : ''}`} aria-hidden="true">
        {PAGES.map(p => (
          <svg
            key={p.i}
            viewBox="0 0 60 80"
            className={at !== null && at !== p.k ? 'dimmed' : ''}
            style={sorted ? { '--c': p.k, '--r': p.n, '--t': '0deg' } : { '--c': p.i % 5, '--r': Math.floor(p.i / 5), '--t': `${p.tilt}deg` }}
          >
            <rect width="60" height="80" className="sheet" />
            {KINDS[p.k][1].map(([x, y, w, h], i) => (
              <rect key={i} x={x + ((p.i * 3) % 3) - 1} y={y + ((p.i * 5) % 4) - 1} width={w} height={h} />
            ))}
          </svg>
        ))}
      </div>
      <div className="row" role="group" aria-label="Point at one kind">
        {KINDS.map(([n], k) => (
          <button type="button" key={n} className={`choice${at === k ? ' on' : ''}`} aria-pressed={at === k} onClick={() => setAt(at === k ? null : k)}>
            {n}
          </button>
        ))}
      </div>
      <p className="mute">The names are mine, added after. The machine only knows that these pages belong together.</p>
    </Demo>
  );
};
export default Heap;
