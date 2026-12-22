import { useState } from 'react';
import Demo from './Demo';

const FIELDS = [
  ['name', 'Account holder', 'R. Mehta'],
  ['date', 'Statement date', '31 March 2026'],
  ['open', 'Opening balance', '2,140.00'],
  ['paid', 'Paid in', '1,300.00'],
  ['spent', 'Paid out', '940.00'],
  ['close', 'Closing balance', '9,500.00'],
];

const Tamper = () => {
  const [pick, setPick] = useState(null), right = pick === 'close';
  return (
    <Demo title="Find the changed number" intro="One value on this statement was edited after it was printed. Pick the one you don’t trust." note="A made-up person and a made-up statement.">
      <div className="trace">
        <ul className={`statement${pick ? ' checked' : ''}`}>
          {FIELDS.map(([id, n, v]) => (
            <li key={id}>
              <button type="button" className={pick === id ? 'on' : ''} aria-pressed={pick === id} onClick={() => setPick(id)}>
                <span>{n}</span>
                <b className={id === 'close' ? 'edited' : ''}>{v}</b>
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {!pick && <p className="mute">Look closely. Then do the sum.</p>}
          {pick && (
            <>
              <h3>{right ? 'That’s the one.' : 'Not that one. It’s the closing balance.'}</h3>
              <ul className="clues">
                <li>
                  <b>It doesn’t add up.</b> 2,140 + 1,300 − 940 is 2,500, not 9,500.
                </li>
                <li>
                  <b>It doesn’t sit right.</b> The digits are slightly low and spaced wider than the rest.
                </li>
              </ul>
              <p className="mute">The first check is arithmetic. The second is looking. The system does both.</p>
            </>
          )}
        </div>
      </div>
    </Demo>
  );
};
export default Tamper;
