import { useState } from 'react';
import Hand from './Hand';

// The last three numbers place each title by meaning: memory, search, sound.
const PAPERS = [
  ['Keeping less in the KV cache of long conversations', [0.95, 0.1, 0]],
  ['What a transformer may safely forget', [0.9, 0.15, 0]],
  ['KV stores for web search at night', [0.15, 0.6, 0]],
  ['Finding passages that answer a question', [0.1, 0.95, 0.05]],
  ['Dense and sparse retrieval, side by side', [0.05, 0.9, 0]],
  ['Retrieval of lost luggage: a field study', [0, 0.3, 0]],
  ['Recognising speech in a noisy warehouse', [0, 0.1, 0.95]],
  ['Speech marks in early printed books', [0, 0.05, 0.12]],
];
const ASKS = [
  { text: 'KV cache memory', at: [1, 0.05, 0], good: [0, 1] },
  { text: 'retrieval for questions', at: [0.05, 1, 0], good: [3, 4] },
  { text: 'speech over background sound', at: [0, 0.05, 1], good: [6] },
];
const words = text => text.toLowerCase().match(/[a-z]+/g).filter(w => w.length > 1 && !['for', 'the', 'of', 'in', 'that', 'over'].includes(w));
const rank = scores => scores.map((s, i) => [s, i]).filter(([s]) => s > 0.2).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
const length = v => Math.hypot(...v) || 1;

const search = ask => {
  const byWord = rank(PAPERS.map(([title]) => words(ask.text).filter(w => words(title).includes(w)).length));
  const byMeaning = rank(PAPERS.map(([, at]) => (at.reduce((s, x, i) => s + x * ask.at[i], 0) / length(at) / length(ask.at)) * (length(at) > 0.5 ? 1 : 0.4)));
  // reciprocal rank fusion
  const both = rank(PAPERS.map((_, i) => 60 * [byWord, byMeaning].reduce((s, list) => s + (list.includes(i) ? 1 / (60 + list.indexOf(i)) : 0), 0)));
  return [['By word', byWord], ['By meaning', byMeaning], ['Both', both]];
};

const TwoLists = () => {
  const [ask, setAsk] = useState(ASKS[0]);
  return (
    <Hand
      title="Two ways to look, and both at once"
      how="Pick a question. The bright titles are the ones that would really help."
      note="Eight made-up titles, placed by hand. The merging is the real method, reciprocal rank fusion."
    >
      <div className="choice" role="group" aria-label="Question">
        {ASKS.map(a => <button key={a.text} type="button" aria-pressed={a === ask} onClick={() => setAsk(a)}>{a.text}</button>)}
      </div>
      <div className="lists" aria-live="polite">
        {search(ask).map(([name, list]) => (
          <div key={name}>
            <h3>{name}</h3>
            <ol>{list.slice(0, 4).map(i => <li key={i} className={ask.good.includes(i) ? 'is-good' : undefined}>{PAPERS[i][0]}</li>)}</ol>
          </div>
        ))}
      </div>
    </Hand>
  );
};

export default TwoLists;
