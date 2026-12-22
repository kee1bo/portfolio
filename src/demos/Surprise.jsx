import { useMemo, useState } from 'react';
import Demo from './Demo';

const BOOK =
  'the order left the warehouse this morning and the driver said the road was clear. the order is on the truck and the truck is on the road. where is the order. the model reads the text and guesses the next letter. most of the letters are easy to guess. the hard letters are the start of a new word. when the caller asks where the order is the line goes quiet and then the model answers. the answer is in the text and the text is in the warehouse. there is a number on the order and the number is the name of the order. the morning was quiet and the warehouse was full of orders. nobody knows what the next word is but the model can guess. ';

// a tiny model of the text above: how often each letter follows the two before it
const count = {};
for (let i = 0; i < BOOK.length; i++)
  for (const n of [0, 1, 2]) {
    if (i < n) continue;
    const k = `${n}${BOOK.slice(i - n, i)}`;
    (count[k] ||= { t: 0 }).t++;
    count[k][BOOK[i]] = (count[k][BOOK[i]] || 0) + 1;
  }
const chance = (s, i) => {
  let p = 1 / 60;
  for (const n of [0, 1, 2]) {
    if (i < n) break;
    const c = count[`${n}${s.slice(i - n, i)}`];
    if (c) p = (p * 2 + (c[s[i]] || 0)) / (c.t + 2);
  }
  return p;
};

const Surprise = () => {
  const [text, setText] = useState('where is the order? zebra'), [cut, setCut] = useState(2.6);
  const bits = useMemo(() => [...text].map((_, i) => -Math.log2(chance(text.toLowerCase(), i))), [text]);
  const pieces = [];
  bits.forEach((b, i) => {
    if (!i || b > cut) pieces.push([]);
    pieces.at(-1).push(i);
  });
  return (
    <Demo title="Find the surprising letters" intro="A very small model reads your text and bets on each next letter. The taller the bar, the more it was surprised. Text is cut wherever a bar crosses the line." note="This toy learned from one paragraph, in your browser. The real research uses a far bigger model and real text.">
      <label className="field">
        Your text
        <input type="text" value={text} maxLength={44} onChange={e => setText(e.target.value)} spellCheck="false" />
      </label>
      <div className="bits" aria-hidden="true" style={{ '--cut': `${(cut / 9) * 6.4}rem` }}>
        {pieces.map(p => (
          <span key={p[0]} className="piece">
            {p.map(i => (
              <span key={i} className={bits[i] > cut ? 'hot' : ''}>
                <i style={{ height: `${Math.min(1, bits[i] / 9) * 6.4}rem` }} />
                <b>{text[i] === ' ' ? '\u00a0' : text[i]}</b>
              </span>
            ))}
          </span>
        ))}
      </div>
      <label className="field">
        How surprised before it cuts
        <input type="range" min="0.5" max="7" step="0.1" value={cut} onChange={e => setCut(+e.target.value)} />
      </label>
      <p className="verdict" aria-live="polite">
        {text.length} letters became {pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'}. The model does one round of work per piece.
      </p>
    </Demo>
  );
};
export default Surprise;
