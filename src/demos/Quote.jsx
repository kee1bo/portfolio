import { useState } from 'react';
import Demo from './Demo';

const TEXT = ['Amounts are in thousands of US dollars. ', 'Revenue for the quarter was 12,400', '. ', 'Interest paid came to 860', '. ', 'The term loan balance stood at 41,250', ' at the end of June. Management expects a stronger second half.'];
const CLAIMS = [
  { n: 'Revenue', v: '$12.4 million', q: 1, ok: true, why: 'The words are there, and 12,400 in thousands is 12.4 million. Kept.' },
  { n: 'Loan balance', v: '$41,250', q: 5, why: 'The words are there, but the page is in thousands. It should be 41.25 million. Thrown out.' },
  { n: 'Interest paid', v: '$860 thousand', q: 3, ok: true, why: 'The words are there and the scale matches. Kept.' },
  { n: 'Second-half revenue', v: '$14 million', q: -1, why: 'The page never says this. No quote, so no number. Thrown out.' },
];

const Quote = () => {
  const [at, setAt] = useState(1), c = CLAIMS[at];
  return (
    <Demo title="No quote, no number" intro="A model read this page and came back with four figures. Two of them are wrong. Pick one and check it against the page." note="A made-up borrower and a made-up page.">
      <div className="trace">
        <ul className="sums">
          {CLAIMS.map((o, i) => (
            <li key={o.n}>
              <button type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>
                <span>{o.n}</span>
                <b>{o.v}</b>
              </button>
            </li>
          ))}
        </ul>
        <div>
          <p className="paper">
            {TEXT.map((t, i) => (i === c.q ? <mark key={i}>{t}</mark> : <span key={i}>{t}</span>))}
          </p>
          <p className="verdict" aria-live="polite">
            {c.why}
          </p>
        </div>
      </div>
    </Demo>
  );
};
export default Quote;
