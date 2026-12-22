import { useState } from 'react';
import Hand from './Hand';

const PAGE = [
  'Harbour Mills Ltd, report for the third quarter. All amounts are in thousands of dollars.',
  'Revenue was 42,180, up from 39,905 a year earlier. Earnings before interest, tax and depreciation were 7,312.',
  'At the end of the quarter the company owed 28,400 under the term loan and held 3,150 in cash.',
];
const CLAIMS = [
  { label: 'Revenue', value: '42,180', unit: 'thousand', quote: 'Revenue was 42,180' },
  { label: 'Debt', value: '28,400', unit: 'million', quote: 'owed 28,400 under the term loan' },
  { label: 'Cash', value: '3,510', unit: 'thousand', quote: 'held 3,150 in cash' },
  { label: 'Interest paid', value: '612', unit: 'thousand', quote: 'interest paid was 612' },
];
const UNIT = PAGE.join(' ').match(/amounts are in (\w+?)s? of/)[1];

const check = c => {
  if (!PAGE.some(p => p.includes(c.quote))) return 'Those words are not on the page.';
  if (!c.quote.includes(c.value)) return `The quote says ${c.quote.match(/[\d,]+/)[0]}, not ${c.value}.`;
  if (c.unit !== UNIT) return `The page counts in ${UNIT}s, not ${c.unit}s.`;
  return null;
};

const Quote = () => {
  const [at, setAt] = useState(0);
  const claim = CLAIMS[at];
  const problem = check(claim);

  return (
    <Hand
      title="No quote, no number"
      how="A model read this page and came back with four figures. Pick each one and see if it survives."
      note="A made-up company, with mistakes put in on purpose. The check itself is real and runs here."
    >
      <div className="quote">
        <div className="quote-claims" role="group" aria-label="Figures the model returned">
          {CLAIMS.map((c, i) => (
            <button key={c.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              <span>{c.label}</span><b>{c.value} {c.unit}</b>
            </button>
          ))}
        </div>
        <div className="quote-page">
          {PAGE.map(p => {
            const i = p.indexOf(claim.quote);
            return <p key={p}>{i < 0 ? p : <>{p.slice(0, i)}<mark className={problem ? 'is-wrong' : undefined}>{claim.quote}</mark>{p.slice(i + claim.quote.length)}</>}</p>;
          })}
        </div>
      </div>
      <p className="hand-result" aria-live="polite">
        It quoted “{claim.quote}”. {problem ? <b className="is-wrong">{problem} Thrown out.</b> : <b>It matches. Kept.</b>}
      </p>
    </Hand>
  );
};

export default Quote;
