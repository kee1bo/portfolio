import { useMemo, useRef, useState } from 'react';
import Demo from './Demo';
import { projects, essays } from '../data/moments';

const BACK = 4, MOST = 40, TOP = 8;
const EXAMPLES = [
  ['An easy line', 'the model reads the document'],
  ['One odd word', 'the model reads the zebra'],
  ['Pure noise', 'qzx vkjw pfgh xq'],
];
const plain = s => s.replace(/<[^>]+>/g, ' ').toLowerCase().replace(/[^a-z .,?]+/g, ' ').replace(/ +/g, ' ');

// A tiny model of this website's own words: how often each letter follows the few before it.
let counts = null;
const learn = () => {
  if (counts) return counts;
  counts = new Map();
  const book = plain([...projects.flatMap(p => [p.line, ...p.why, ...p.how.flat()]), ...essays.map(e => e.content)].join(' '));
  for (let i = BACK; i < book.length; i++)
    for (let n = 0; n <= BACK; n++) {
      const k = book.slice(i - n, i);
      let row = counts.get(k);
      if (!row) counts.set(k, (row = { total: 0, next: {} }));
      row.total++;
      row.next[book[i]] = (row.next[book[i]] || 0) + 1;
    }
  return counts;
};
/** How likely the model thought this letter was, trusting longer memories more. */
const chance = (before, letter) => {
  let p = 1 / 60;
  for (let n = 0; n <= Math.min(BACK, before.length); n++) {
    const row = learn().get(before.slice(before.length - n));
    if (row) p = ((row.next[letter] || 0) + 2 * p) / (row.total + 2);
  }
  return p;
};
const LETTERS = [...'abcdefghijklmnopqrstuvwxyz .,?'];
const bets = before => LETTERS.map(l => [l, chance(before, l)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
const say = l => (l === ' ' ? 'a space' : `“${l}”`);
// the last couple of words, never half of one
const lately = s => s.match(/(?:\S+\s+)?\S*\s*$/)[0].slice(-24).trimEnd();
const percent = p => (p < 0.01 ? 'under 1%' : `${Math.round(p * 100)}%`);

const Surprise = () => {
  const [text, setText] = useState(EXAMPLES[1][1]), [cut, setCut] = useState(3), [picked, setPicked] = useState(null);
  const row = useRef(null);
  const low = text.toLowerCase();
  const bits = useMemo(() => [...low].map((l, i) => -Math.log2(chance(low.slice(0, i), l))), [low]);
  const pieces = [];
  bits.forEach((b, i) => {
    if (!i || b > cut) pieces.push([]);
    pieces.at(-1).push(i);
  });
  // until you choose a letter, look at the one that surprised it most
  const at = picked !== null && picked < text.length ? picked : bits.indexOf(Math.max(...bits.slice(1)));
  const change = t => {
    setText(t);
    setPicked(null);
  };
  const onKey = e => {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: text.length - 1 }[e.key];
    if (to === undefined || to < 0 || to >= text.length) return;
    e.preventDefault();
    setPicked(to);
    row.current.querySelector(`[data-i="${to}"]`)?.focus();
  };
  return (
    <Demo
      title="Find the surprising letters"
      intro="A very small model reads your text and bets on each next letter. The taller the bar, the more it was surprised. Text is cut wherever a bar crosses the line."
      note="This toy only counts letters, and it learned from the words on this website, in your browser. It is not the 21M model."
    >
      <div className="row tries" role="group" aria-label="Text to try">
        {EXAMPLES.map(([name, t]) => (
          <button key={name} type="button" className={`choice${text === t ? ' on' : ''}`} aria-pressed={text === t} onClick={() => change(t)}>
            {name}
          </button>
        ))}
      </div>
      <label className="field own">
        Or write your own
        <input type="text" value={text} maxLength={MOST} onChange={e => change(e.target.value)} spellCheck="false" autoComplete="off" />
      </label>
      <div className="bits" ref={row} role="group" aria-label="Your text, letter by letter. Arrow keys move." onKeyDown={onKey} style={{ '--n': Math.max(text.length, 16), '--gaps': pieces.length, '--cut': cut / TOP }}>
        {pieces.map(p => (
          <span key={p[0]} className="piece">
            {p.map(i => (
              <button
                key={i}
                type="button"
                data-i={i}
                tabIndex={i === at ? 0 : -1}
                className={`${bits[i] > cut ? 'hot' : ''}${i === at ? ' at' : ''}`}
                onClick={() => setPicked(i)}
                onPointerEnter={e => e.pointerType === 'mouse' && setPicked(i)}
                aria-label={`${text[i] === ' ' ? 'space' : text[i]}, ${bits[i].toFixed(1)} bits of surprise`}
              >
                <span className="well">
                  <i style={{ transform: `scaleY(${Math.max(0.012, Math.min(1, bits[i] / TOP))})` }} />
                </span>
                <b>{text[i] === ' ' ? '\u00a0' : text[i]}</b>
              </button>
            ))}
          </span>
        ))}
      </div>
      <label className="field level">
        How surprised before it cuts
        <input type="range" min="0.5" max="7.5" step="0.1" value={cut} aria-valuetext={`${cut.toFixed(1)} bits, ${pieces.length} pieces`} onChange={e => setCut(+e.target.value)} />
      </label>
      <div className="readout">
        <p className="verdict" aria-live="polite">
          {text.length === 0 ? 'Write something for it to read.' : `${text.length} letters and spaces became ${pieces.length} ${pieces.length === 1 ? 'piece' : 'pieces'}. A model built this way does one round of work per piece.`}
        </p>
        {at > 0 && (
          <p className="bet">
            After “{lately(text.slice(0, at))}” it bet on{' '}
            {bets(low.slice(0, at)).map(([l, p], i) => (
              <span key={l}>
                {i ? ', ' : ''}
                <b>{say(l)}</b> {percent(p)}
              </span>
            ))}
            . It got <b>{say(text[at])}</b>, which it gave {percent(chance(low.slice(0, at), low[at]))}.
          </p>
        )}
      </div>
    </Demo>
  );
};
export default Surprise;
