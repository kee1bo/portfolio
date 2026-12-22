import { useState } from 'react';
import Demo from './Demo';
import useTimers from './useTimers';

const SAY = [['It’s going to rain after four.', 600, 1900], ['You have one meeting before that.', 1500, 2100], ['So if you want to walk, go now.', 2700, 1900]];
const WRITTEN = 3300, END = 9500;
// when each sentence is spoken: early = as soon as it exists, late = after the whole reply exists
const plan = early => {
  let t = early ? 0 : WRITTEN;
  return SAY.map(([text, ready, long]) => {
    const from = Math.max(t, early ? ready : WRITTEN);
    t = from + long;
    return { text, from, to: t };
  });
};
const WAYS = [['Wait for all of it', plan(false)], ['Start with the first sentence', plan(true)]];

const Early = () => {
  const { every } = useTimers(), [t, setT] = useState(0);
  const play = () =>
    every(ms => {
      setT(Math.min(ms, END));
      return ms < END;
    });
  return (
    <Demo title="Start talking early" intro="The same reply, spoken two ways. Press play and watch which one leaves you waiting." note="A made-up reply. The first sentence starts at 0.6 s, as it does on my laptop at the slowest. The other times are examples.">
      <button type="button" className="press" onClick={play}>
        Play both
      </button>
      <div className="early">
        {WAYS.map(([name, parts]) => {
          const now = parts.filter(p => t >= p.from).at(-1);
          return (
            <div key={name}>
              <h3>{name}</h3>
              <div className="track" aria-hidden="true">
                {parts.map(p => (
                  <span key={p.text} style={{ left: `${(p.from / END) * 100}%`, width: `${((p.to - p.from) / END) * 100 - 0.4}%` }}>
                    <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, (t - p.from) / (p.to - p.from)))})` }} />
                  </span>
                ))}
              </div>
              <p className="line-said">{now ? `“${now.text}”` : <span className="mute">{t ? `Silence, ${(t / 1000).toFixed(1)} s` : 'Not started'}</span>}</p>
            </div>
          );
        })}
      </div>
    </Demo>
  );
};
export default Early;
