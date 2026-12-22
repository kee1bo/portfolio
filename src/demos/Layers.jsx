import { useState } from 'react';
import Demo from './Demo';

const KINDS = ['full', 'reindex', 'reuse'];
const SAYS = { full: 'takes its own notes', reindex: 'borrows the notes, picks for itself', reuse: 'borrows the notes and the picks' };
const repeat = pattern => Array.from({ length: 12 }, (_, i) => pattern[i % pattern.length]);
const PRESETS = [
  ['Every layer on its own', repeat(['full'])],
  ['Every second layer', repeat(['full', 'reuse'])],
  ['A mix of the three', repeat(KINDS)],
];

const Layers = () => {
  const [layers, setLayers] = useState(PRESETS[2][1]);
  const full = layers.filter(k => k === 'full').length, saved = Math.round((1 - full / 12) * 100), longer = 12 / full;
  // the first layer has nobody to borrow from, so it always keeps its own
  const turn = i => i && setLayers(l => l.map((k, j) => (j === i ? KINDS[(KINDS.indexOf(k) + 1) % 3] : k)));
  return (
    <Demo
      title="Let the layers share"
      intro="Twelve layers, reading left to right. A solid column is a full set of notes held in memory. Press a layer to change what it does."
      note="This is only the arithmetic of memory. How much the model forgets when its layers share is the part I still have to measure."
    >
      <div className="row tries" role="group" aria-label="Ways to share">
        {PRESETS.map(([name, set]) => {
          const on = set.every((k, i) => k === layers[i]);
          return (
            <button key={name} type="button" className={`choice${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setLayers(set)}>
              {name}
            </button>
          );
        })}
      </div>
      <ol className="layers">
        {layers.map((k, i) => (
          <li key={i}>
            <button type="button" className={k} onClick={() => turn(i)} disabled={i === 0} aria-label={`Layer ${i + 1}: ${k}, ${SAYS[k]}`}>
              <i />
              <span>{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      <ul className="kinds">
        {KINDS.map(k => (
          <li key={k} className={k}>
            <i />
            <span>
              <b>{k[0].toUpperCase() + k.slice(1)}</b> {SAYS[k]}
            </span>
          </li>
        ))}
      </ul>
      <p className="verdict" aria-live="polite">
        {full === 12
          ? 'All 12 layers keep their own notes. This is how a normal model works.'
          : `${full} of 12 layers ${full === 1 ? 'keeps' : 'keep'} notes: ${saved}% less memory. The same memory would hold a conversation ${Number.isInteger(longer) ? longer : `about ${longer.toFixed(1)}`} times as long.`}
      </p>
    </Demo>
  );
};
export default Layers;
