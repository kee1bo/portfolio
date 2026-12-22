import { useState } from 'react';
import Hand from './Hand';
import { usePlay } from './usePlay';

const REPLY = [
  ['You have two things today.', 550, 1500],
  ['A call at ten, and the dentist at four.', 700, 2200],
  ['It will probably rain, so take the good jacket.', 800, 2500],
]; // words, time to make them, time to say them

const plan = together => {
  let made = 0;
  let free = 0;
  const all = REPLY.reduce((s, r) => s + r[1], 0);
  return REPLY.map(([text, make, say]) => {
    const from = made;
    made += make;
    const start = Math.max(free, together ? all : made);
    free = start + say;
    return { text, make: [from, made], say: [start, free] };
  });
};
const PLANS = { early: plan(false), whole: plan(true) };
const LENGTH = Math.max(...Object.values(PLANS).map(p => p[2].say[1]));

const Sentences = () => {
  const [way, setWay] = useState('whole');
  const lines = PLANS[way];
  const { time, play, reset } = usePlay(lines[2].say[1]);
  const x = ms => `${(ms / LENGTH) * 100}%`;
  const first = lines[0].say[0];

  return (
    <Hand
      title="Start before you have finished"
      how="The same reply, spoken two ways. Watch how long it says nothing at first."
      note="A made-up reply with made-up timings close to the real ones. No sound, only the timing."
    >
      <div className="choice" role="group" aria-label="How to speak">
        {[['whole', 'Prepare it all, then speak'], ['early', 'One sentence at a time']].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={way === id} onClick={() => { reset(); setWay(id); }}>{label}</button>
        ))}
      </div>
      <div className="sentences">
        {lines.map(l => {
          const said = time === null ? 0 : Math.min(1, Math.max(0, (time - l.say[0]) / (l.say[1] - l.say[0])));
          const made = time === null ? 0 : Math.min(1, Math.max(0, (time - l.make[0]) / (l.make[1] - l.make[0])));
          return (
            <div key={l.text}>
              <p>{l.text.split(' ').map((w, i, all) => <span key={i} className={time !== null && said > i / all.length ? 'is-said' : undefined}>{w} </span>)}</p>
              <div className="sentences-track" aria-hidden="true">
                <i className="is-made" style={{ left: x(l.make[0]), width: x((l.make[1] - l.make[0]) * made) }} />
                <i style={{ left: x(l.say[0]), width: x((l.say[1] - l.say[0]) * said) }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="hand-row">
        <button type="button" className="act" onClick={play}>{time === null ? 'Ask it something' : 'Ask again'}</button>
        <p className="hand-result tabular">{time === null ? 'Dim is preparing, bright is speaking.' : <>First word after <b>{(Math.min(time, first) / 1000).toFixed(2)} s</b></>}</p>
      </div>
    </Hand>
  );
};

export default Sentences;
