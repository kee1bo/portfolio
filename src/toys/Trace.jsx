import { useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { clamp, mix, sin, PI } from '../line/pen';

const SHEET = [
  ['', 'A', 'B', 'C'],
  ['1', 'Cash and debt', 'This quarter', 'Last quarter'],
  ['2', 'Opening cash', '18,450,000.00', '17,120,000.00'],
  ['3', 'Subscriptions', '3,275,000.00', '2,940,000.00'],
  ['4', 'Fees payable', '612,500.00', '598,000.00'],
  ['5', 'Reserved for the lender', '4,000,000.00', '4,000,000.00'],
];
const NUMBERS = {
  cash: { text: '18,450,000.00', cells: ['B2'], say: 'Read by the model from sheet “Cash”, cell B2.' },
  fees: { text: '612,500.00', cells: ['B4'], say: 'Read by the model from sheet “Cash”, cell B4.' },
  free: { text: '17,112,500.00', cells: ['B2', 'B3', 'B4', 'B5'], say: 'Nobody read this one. Code calculated it: B2 + B3 − B4 − B5.' },
};

const Trace = () => {
  const box = useRef(null);
  const [pick, setPick] = useState(null);
  const [lit, setLit] = useState([]);
  const run = useRef({ id: null, t: 0, lit: 0 });

  const choose = id => {
    run.current = { id, t: 0, lit: 0 };
    setPick(id);
    setLit([]);
    wake();
  };

  const draw = useRef(null);
  draw.current = (put, r, time, dt) => {
    const q = run.current, el = box.current;
    if (!q.id) return;
    const cells = NUMBERS[q.id].cells, b = el.querySelector(`[data-number="${q.id}"]`).getBoundingClientRect();
    const spots = cells.map(c => el.querySelector(`[data-cell="${c}"]`).getBoundingClientRect());
    const span = 0.75 + 0.45 * cells.length;
    q.t = put.still ? 1 : Math.min(1, q.t + dt / span);
    if (q.t < 1) wake();
    // out of the number, down the side of the sheet, and into each cell in turn
    const pts = [], Y = b.bottom + 3;
    const bez = (a, c1, c2, d, n) => {
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        pts.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * d[k]));
      }
    };
    for (let i = 0; i <= 16; i++) pts.push([mix(b.left, b.right, i / 16), Y]);
    pts.push([b.right, Y]);
    let from = [b.right, Y];
    // words below the number? run along the gap between lines until clear of them
    const words = document.createRange();
    words.selectNodeContents(el.querySelector('.report'));
    const clear = Math.max(0, ...[...words.getClientRects()].filter(w => w.top > b.top + 12).map(w => w.right));
    if (clear > b.right) {
      from = [Math.min(clear + 10, put.w - 30), Y];
      for (let i = 1; i <= 24; i++) pts.push([mix(b.right, from[0], i / 24), Y]);
    }
    const stops = [];
    spots.forEach((s, i) => {
      const side = s.right + 1, to = [side - 6, s.top + s.height / 2], out = i ? 34 : 46;
      if (!i) bez(from, [from[0] + (r.width < 500 ? 22 : 70), Y + 4], [side + (r.width < 500 ? 22 : 90), to[1] - 40], to, 46);
      else bez(from, [from[0] + out, from[1] + 2], [to[0] + out, to[1] - 2], to, 22);
      stops.push(pts.length);
      from = to;
    });
    const head = pts.length * (q.t < 1 ? 1 - Math.pow(1 - q.t, 2.2) : 1);
    const reached = stops.filter(s => head >= s - 1).length;
    if (reached !== q.lit) {
      q.lit = reached;
      setLit(cells.slice(0, reached));
    }
    for (let i = 0; i < head - 1; i++) {
      const u = i / pts.length;
      put(pts[i][0], pts[i][1] + (put.still ? 0 : 1.2 * sin(time * 1.4 + i * 0.12) * sin(clamp(u) * PI)), i < 17 ? 1.7 : 2.6 + 1.6 * clamp(1 - (head - i) / 7));
    }
  };
  useToy(box, draw);

  const Num = ({ id }) => (
    <button type="button" className="num" data-number={id} aria-pressed={pick === id} onClick={() => choose(id)}>{NUMBERS[id].text}</button>
  );

  return (
    <Frame
      title="Pull a number"
      hint="Choose any figure in the sentence and follow it down."
      result={pick ? NUMBERS[pick].say : 'Three numbers. Two were read, one was calculated.'}
      note="The figures and the sheet are made up for this page."
    >
      <div className="toy-box trace" ref={box}>
        <p className="report">
          The fund opened with <Num id="cash" /> in cash, owes <Num id="fees" /> in fees, and has <Num id="free" /> free to pay investors who want to leave.
        </p>
        <table>
          <caption>Sheet “Cash”, sample</caption>
          <thead>
            <tr>{SHEET[0].map((h, i) => (i ? <th key={h} scope="col">{h}</th> : <td key="corner" />))}</tr>
          </thead>
          <tbody>
            {SHEET.slice(1).map(([n, ...cells]) => (
              <tr key={n}>
                <th scope="row">{n}</th>
                {cells.map((c, i) => {
                  const id = `${'ABC'[i]}${n}`;
                  return <td key={id} data-cell={id} className={lit.includes(id) ? 'lit' : ''}>{c}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
};

export default Trace;
