import { useState } from 'react';
import Hand from './Hand';

const HONEST = { id: '79927398713', issued: '2024-03-14', expires: '2029-03-13', rent: '1200', power: '86', total: '1286' };
const FIELDS = [
  ['id', 'ID number', 'text'], ['issued', 'Issued', 'date'], ['expires', 'Expires', 'date'],
  ['rent', 'Rent', 'text'], ['power', 'Electricity', 'text'], ['total', 'Total', 'text'],
];

// The last digit of many ID numbers is worked out from the others (Luhn).
const goodId = id => /^\d{6,}$/.test(id) && [...id].reverse().reduce((sum, d, i) => {
  const n = +d * (i % 2 ? 2 : 1);
  return sum + (n > 9 ? n - 9 : n);
}, 0) % 10 === 0;

const inspect = f => {
  const found = [];
  if (!goodId(f.id)) found.push([['id'], 'The last digit of the ID does not fit the others.']);
  if (!f.issued || !f.expires || f.issued >= f.expires) found.push([['issued', 'expires'], 'It expires before it was issued.']);
  if (+f.rent + +f.power !== +f.total) found.push([['total'], `The lines add up to ${+f.rent + +f.power || 'something else'}, not ${f.total || 'nothing'}.`]);
  return found;
};

const Raking = () => {
  const [fields, setFields] = useState(HONEST);
  const found = inspect(fields);
  const wrong = new Set(found.flatMap(([names]) => names));

  return (
    <Hand
      title="Try to forge it"
      how="This document is honest. Change one thing, a digit or a date, and see if it still holds together."
      note="A made-up document. These are the same kinds of rules: a check digit, dates in order, totals that add up."
    >
      <div className="forge">
        {FIELDS.map(([name, label, type]) => (
          <label key={name} className={wrong.has(name) ? 'is-wrong' : undefined}>
            {label}
            <input type={type} value={fields[name]} aria-invalid={wrong.has(name)} inputMode={type === 'text' ? 'numeric' : undefined} onChange={e => setFields({ ...fields, [name]: e.target.value })} />
          </label>
        ))}
      </div>
      <div className="hand-row">
        <div className="hand-result" aria-live="polite">
          {found.length ? found.map(([, text]) => <p key={text}><b className="is-wrong">{text}</b></p>) : <p>Everything agrees with everything else.</p>}
        </div>
        {found.length > 0 && <button type="button" className="act" onClick={() => setFields(HONEST)}>Put it back</button>}
      </div>
    </Hand>
  );
};

export default Raking;
