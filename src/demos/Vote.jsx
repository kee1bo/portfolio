import { useState } from 'react';
import Demo from './Demo';

const PAPERS = [
  { t: 'Rotary position embeddings, revisited', w: 1, m: 5, good: true },
  { t: 'RoPE makers of the nineteenth century', w: 3, m: 0 },
  { t: 'Telling a model where each word sits', w: 0, m: 1, good: true },
  { t: 'Turning vectors to mark their place', w: 0, m: 2, good: true },
  { t: 'RoPE at very long context', w: 2, m: 4, good: true },
  { t: 'Where birds sit in a flock', w: 0, m: 3 },
  { t: 'Climbing knots and rope wear', w: 4, m: 0 },
  { t: 'Relative positions without tables', w: 5, m: 6, good: true },
];
const score = (p, a, b) => (a && p.w ? 1 / (6 + p.w) : 0) + (b && p.m ? 1 / (6 + p.m) : 0);

const Vote = () => {
  const [words, setWords] = useState(true), [sense, setSense] = useState(false);
  const list = PAPERS.map(p => ({ ...p, s: score(p, words, sense) })).filter(p => p.s).sort((a, b) => b.s - a.s).slice(0, 5), found = list.filter(p => p.good).length;
  return (
    <Demo title="Let two searches vote" intro="Someone searches for “RoPE positions in transformers”. Turn each search on and off, and see which papers make the first five." note="Eight made-up papers. The voting rule is the real one, reciprocal rank fusion.">
      <div className="row" role="group" aria-label="Searches">
        <button type="button" className={`choice${words ? ' on' : ''}`} aria-pressed={words} onClick={() => setWords(!words)}>
          Search the words
        </button>
        <button type="button" className={`choice${sense ? ' on' : ''}`} aria-pressed={sense} onClick={() => setSense(!sense)}>
          Search the meaning
        </button>
      </div>
      <ol className="ranked">
        {list.map(p => (
          <li key={p.t} className={p.good ? 'good' : ''}>
            <b>{p.t}</b>
            <span>
              {p.good ? 'Useful' : 'Not useful'}
              {words && p.w ? `, words #${p.w}` : ''}
              {sense && p.m ? `, meaning #${p.m}` : ''}
            </span>
          </li>
        ))}
      </ol>
      <p className="verdict" aria-live="polite">
        {list.length ? `${found} of the 5 useful papers made the list.` : 'With both searches off there is nothing to vote on.'}
      </p>
    </Demo>
  );
};
export default Vote;
