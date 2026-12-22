import { useState } from 'react';
import Demo from './Demo';

const START = { B2: 18450, B3: 6200, B4: 1150, B5: 9800, B6: 2300 };
const ROWS = [['B2', 'Opening cash'], ['B3', 'Money in'], ['B4', 'Interest received'], ['B5', 'Paid to investors'], ['B6', 'Fees']];
const SUMS = [
  { id: 'in', name: 'Total coming in', from: ['B3', 'B4'], how: 'B3 + B4', f: c => c.B3 + c.B4 },
  { id: 'out', name: 'Total going out', from: ['B5', 'B6'], how: 'B5 + B6', f: c => c.B5 + c.B6 },
  { id: 'end', name: 'Closing cash', from: ['B2', 'B3', 'B4', 'B5', 'B6'], how: 'B2 + B3 + B4 − B5 − B6', f: c => c.B2 + c.B3 + c.B4 - c.B5 - c.B6 },
];
const show = n => n.toLocaleString('en-US');

const Trace = () => {
  const [cells, setCells] = useState(START), [at, setAt] = useState('in');
  const sum = SUMS.find(s => s.id === at), gap = sum.from.filter(k => cells[k] === null);
  return (
    <Demo title="Ask a number where it came from" intro="Pick a number in the report and the cells behind it light up. Then change a cell, or empty it, and see what the report does." note="Made-up figures for a made-up fund, in thousands.">
      <div className="trace">
        <div>
          <h3>The report</h3>
          <ul className="sums">
            {SUMS.map(s => {
              const missing = s.from.some(k => cells[k] === null);
              return (
                <li key={s.id}>
                  <button type="button" className={s.id === at ? 'on' : ''} aria-pressed={s.id === at} onClick={() => setAt(s.id)}>
                    <span>{s.name}</span>
                    <b>{missing ? 'Waiting' : show(s.f(cells))}</b>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="verdict" aria-live="polite">
            {gap.length ? `${gap.join(' and ')} is empty. It stops here and asks. It won’t guess.` : `${sum.how}. Added by code, not by the model.`}
          </p>
        </div>
        <div>
          <h3>The file it came from</h3>
          <table className="cells">
            <tbody>
              {ROWS.map(([k, n]) => (
                <tr key={k} className={sum.from.includes(k) ? 'lit' : ''}>
                  <th scope="row">
                    <span>{k}</span> {n}
                  </th>
                  <td>
                    <input
                      inputMode="numeric"
                      aria-label={`${n}, cell ${k}`}
                      value={cells[k] === null ? '' : show(cells[k])}
                      onChange={e => {
                        const d = e.target.value.replace(/\D/g, '').slice(0, 7);
                        setCells({ ...cells, [k]: d === '' ? null : +d });
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Demo>
  );
};
export default Trace;
