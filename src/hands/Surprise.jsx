import { useMemo, useState } from 'react';
import Hand from './Hand';

const TEXT = `the model reads a little and then it guesses what comes next. most of the time the next letter is easy.
the end of a word is easy once you have seen the start of it. the start of the next word is harder. a name is hard. a number is hard.
i wanted to know what is inside the model so i wrote one from the start. the hall was dark and the light was mine. the mirror was half a second behind me.
the model learns that some letters follow other letters. then it learns that some words follow other words. after a while the noise begins to look like something.
the next word is always a question. sometimes the question is easy and sometimes the whole sentence turns on it. where the text is easy the model should not have to work so hard.
in the morning the light came back into the room and the words were still there. what did it learn from us, and what did we learn from it? we only know what we were trained on.
the letters in this sentence are easy to guess. the one after this is not, because i have not decided it yet. there is something in the machine that waits for the next letter.`;
const DEPTH = 5;
const LETTERS = 40;

// Counts which letter follows every short run of letters, then blends long runs
// with short ones. Small, but it is a real language model.
const learn = () => {
  const seen = new Map();
  const text = TEXT.replace(/\s+/g, ' ');
  for (let i = 0; i < text.length; i++) {
    for (let n = 0; n <= DEPTH && n <= i; n++) {
      const before = text.slice(i - n, i);
      if (!seen.has(before)) seen.set(before, { total: 0, next: new Map() });
      const entry = seen.get(before);
      entry.total++;
      entry.next.set(text[i], (entry.next.get(text[i]) || 0) + 1);
    }
  }
  return seen;
};

const surprises = (model, text) =>
  [...text].map((letter, i) => {
    let p = 1 / LETTERS;
    for (let n = 0; n <= Math.min(DEPTH, i); n++) {
      const entry = model.get(text.slice(i - n, i).toLowerCase());
      if (!entry) break;
      const kinds = entry.next.size;
      p = ((entry.next.get(letter.toLowerCase()) || 0) + kinds * 0.6 * p) / (entry.total + kinds * 0.6);
    }
    return -Math.log2(p);
  });

const Surprise = () => {
  const [text, setText] = useState('the next letter is easy to guess, until Tuesday');
  const [limit, setLimit] = useState(2.6);
  const model = useMemo(learn, []);
  const bits = useMemo(() => surprises(model, text), [model, text]);
  const starts = bits.map((b, i) => i === 0 || b > limit);
  const pieces = starts.filter(Boolean).length;

  // words stay whole when the line wraps
  const words = [];
  [...text].forEach((letter, i) => {
    if (!words.length || (letter !== ' ' && text[i - 1] === ' ')) words.push([]);
    words[words.length - 1].push(i);
  });

  return (
    <Hand
      title="How surprising is each letter?"
      how="Type anything. The taller the bar, the harder that letter was to see coming. A new piece starts wherever the bar crosses your limit."
      note="A tiny letter-counting model, trained in your browser on a few paragraphs written for it. It is not the 21M model, but the idea is the same."
    >
      <input className="hand-text" value={text} maxLength={90} aria-label="Your text" spellCheck={false} onChange={e => setText(e.target.value)} />
      <div className="surprise" aria-hidden="true" style={{ '--limit': `${limit * 0.62}rem` }}>
        {words.map(word => (
          <span key={word[0]} className="surprise-word">
            {word.map(i => (
              <span key={i} className={starts[i] ? 'is-start' : undefined}>
                <i style={{ height: `${Math.max(0.08, Math.min(bits[i], 8) * 0.62)}rem` }} />
                {text[i] === ' ' ? '\u00a0' : text[i]}
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="hand-row">
        <label className="slider">
          Limit
          <input type="range" min="0.5" max="6" step="0.1" value={limit} onChange={e => setLimit(+e.target.value)} />
        </label>
        <p className="hand-result" aria-live="polite">{text.length} letters become <b>{pieces} {pieces === 1 ? 'piece' : 'pieces'}</b>.</p>
      </div>
    </Hand>
  );
};

export default Surprise;
