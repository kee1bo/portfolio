import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Hand from './Hand';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const START = {
  B2: ['Cash at the start', '18450000.00'],
  B3: ['Money that came in', '2315400.50'],
  B4: ['Paid to investors', '1204999.99'],
  B5: ['Fees', '86250.10'],
};
const LINES = [
  { id: 'start', label: 'Cash at the start', cells: ['B2'] },
  { id: 'out', label: 'Everything that went out', cells: ['B4', 'B5'], sum: v => v.B4 + v.B5, how: 'B4 + B5' },
  { id: 'end', label: 'Cash at the end', cells: ['B2', 'B3', 'B4', 'B5'], sum: v => v.B2 + v.B3 - v.B4 - v.B5, how: 'B2 + B3 − B4 − B5' },
];

// Whole cents, so nothing is ever rounded. Anything that is not a plain amount is refused.
const cents = text => {
  const m = text.replace(/,/g, '').trim().match(/^(\d{1,12})(?:\.(\d{1,2}))?$/);
  return m ? BigInt(m[1]) * 100n + BigInt((m[2] || '').padEnd(2, '0')) : null;
};
const money = c => {
  const a = c < 0n ? -c : c;
  return `${c < 0n ? '−' : ''}${(a / 100n).toString().replace(/\B(?=(\d{3})+$)/g, ',')}.${(a % 100n).toString().padStart(2, '0')}`;
};

const Trace = () => {
  const [cells, setCells] = useState(() => Object.fromEntries(Object.entries(START).map(([k, [, v]]) => [k, money(cents(v))])));
  const [asked, setAsked] = useState('end');
  const [threads, setThreads] = useState([]);
  const box = useRef(null);
  const line = LINES.find(l => l.id === asked);
  const values = Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, cents(v)]));

  const measure = useCallback(() => {
    const host = box.current;
    if (!host) return;
    const o = host.getBoundingClientRect();
    const from = host.querySelector('[data-asked]').getBoundingClientRect();
    const side = o.width > 620;
    setThreads(line.cells.map(id => {
      const cell = host.querySelector(`[data-cell="${id}"]`);
      const to = (side ? cell.parentElement : cell).getBoundingClientRect();
      const a = side ? [from.right + 10 - o.left, from.top + from.height / 2 - o.top] : [from.right - 26 - o.left, from.bottom + 3 - o.top];
      const b = side ? [to.left - o.left, to.top + to.height / 2 - o.top] : [to.right - 26 - o.left, to.top - o.top];
      return side
        ? `M${a}C${a[0] + (b[0] - a[0]) * 0.55},${a[1]} ${a[0] + (b[0] - a[0]) * 0.45},${b[1]} ${b}`
        : `M${a}C${a[0] + 18},${a[1] + (b[1] - a[1]) * 0.5} ${b[0] + 18},${a[1] + (b[1] - a[1]) * 0.5} ${b}`;
    }));
  }, [line]);
  useIsoLayoutEffect(measure, [measure]);
  useEffect(() => {
    const watch = new ResizeObserver(measure);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [measure]);

  const read = l => {
    if (l.cells.some(c => values[c] === null)) return null;
    return l.sum ? l.sum(values) : values[l.cells[0]];
  };

  return (
    <Hand
      title="Ask a number where it came from"
      how="Pick a line in the report. Then change a cell in the sheet, or leave one empty, and see what the report does."
      note="A made-up fund and made-up amounts. The adding is done in whole cents, never in fractions."
    >
      <div className="trace" ref={box}>
        <svg aria-hidden="true">{threads.map((d, i) => <path key={`${asked}${i}`} d={d} pathLength="1" />)}</svg>
        <div className="trace-report">
          <h3>The report</h3>
          {LINES.map(l => {
            const value = read(l);
            return (
              <button key={l.id} type="button" aria-pressed={l.id === asked} data-asked={l.id === asked || undefined} onClick={() => setAsked(l.id)}>
                <span>{l.label}</span>
                <b className={value === null ? 'is-wrong' : undefined}>{value === null ? 'waiting for an answer' : money(value)}</b>
              </button>
            );
          })}
        </div>
        <div className="trace-sheet">
          <h3>The sheet it was read from</h3>
          <table>
            <thead><tr><td /><th scope="col">A</th><th scope="col">B</th></tr></thead>
            <tbody>
              {Object.entries(START).map(([id, [label]]) => (
                <tr key={id} className={line.cells.includes(id) ? 'is-used' : undefined}>
                  <th scope="row">{id[1]}</th>
                  <td>{label}</td>
                  <td data-cell={id}>
                    <input
                      value={cells[id]}
                      inputMode="decimal"
                      aria-label={`Cell ${id}, ${label}`}
                      aria-invalid={values[id] === null}
                      onChange={e => setCells({ ...cells, [id]: e.target.value })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="hand-result" aria-live="polite">
        {read(line) === null
          ? `${line.cells.filter(c => values[c] === null).join(' and ')} is not a number I can use, so I will not guess.`
          : line.how ? `${line.label} is ${line.how}.` : `${line.label} is cell ${line.cells[0]}, unchanged.`}
      </p>
    </Hand>
  );
};

export default Trace;
