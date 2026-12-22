import { useState } from 'react';
import Hand from './Hand';
import { usePlay } from './usePlay';

const ASK = 1500;
const ANSWER = 2100;
const WAYS = [
  { id: 'before', label: 'One step after another', gap: 2500 },
  { id: 'after', label: 'Overlapping', gap: 350 },
];
const PEOPLE = [
  { name: 'Asha', orders: { 4417: 'at the dock, leaves at six', 4420: 'packed this morning' } },
  { name: 'Ben', orders: { 5102: 'on the road, due tomorrow' } },
];
const LONGEST = ASK + WAYS[0].gap + ANSWER;

const wave = (from, to, seed, now) => {
  const points = [];
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const t = i / n;
    const talk = Math.sin(t * Math.PI) ** 0.5 * (0.35 + 0.65 * Math.abs(Math.sin(t * 9 + seed)));
    points.push([x, talk * Math.sin(i * 1.9 + seed + now / 90)]);
  }
  return points;
};

const Call = ({ gap, time }) => {
  const x = ms => (ms / LONGEST) * 1000;
  const all = [[0, 0], ...wave(0, x(ASK), 1, time ?? 0), ...wave(x(ASK + gap), x(ASK + gap + ANSWER), 4, time ?? 0)];
  const line = [...all, [1000, 0]].map(([px, y]) => `${px.toFixed(1)},${(50 - y * 40).toFixed(1)}`).join(' ');
  const at = time === null ? 1000 : x(Math.min(time, ASK + gap + ANSWER));
  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline className="call-ghost" points={line} />
      <clipPath id={`call-${gap}`}><rect width={at} height="100" /></clipPath>
      <polyline points={line} clipPath={`url(#call-${gap})`} />
    </svg>
  );
};

const Silence = () => {
  const [way, setWay] = useState(WAYS[0]);
  const { time, play, reset } = usePlay(ASK + way.gap + ANSWER);
  const [who, setWho] = useState(0);
  const [order, setOrder] = useState('4417');
  const found = PEOPLE[who].orders[order];
  const quiet = time === null ? null : Math.min(way.gap, Math.max(0, time - ASK));

  return (
    <Hand
      title="Sit through the silence"
      how="Place the same call twice. The question and the answer don’t change, only the gap between them."
      note="Drawn at real speed. The long gap is the whole wait of the simple way. The short one is only the wait for the model’s first word; on a real call, hearing and speaking add a little more. The people and orders are made up."
    >
      <div className="choice" role="group" aria-label="Which call">
        {WAYS.map(w => (
          <button key={w.id} type="button" aria-pressed={w === way} onClick={() => { reset(); setWay(w); }}>{w.label}</button>
        ))}
      </div>
      <div className="call"><Call gap={way.gap} time={time} /></div>
      <div className="hand-row">
        <button type="button" className="act" onClick={play}>{time === null ? 'Place the call' : 'Call again'}</button>
        <p className="hand-result tabular">
          {quiet === null ? 'Listen to how long nothing takes.' : time < ASK ? '“Where is my order?”' : <><b>{(quiet / 1000).toFixed(2)} s</b> {way.gap > 1000 ? 'of silence' : 'to the model’s first word'}</>}
        </p>
      </div>

      <h3 className="hand-second">Now try to get someone else’s order</h3>
      <div className="lock">
        <div>
          <p id="lock-who">Who is calling</p>
          <div className="choice" role="group" aria-labelledby="lock-who">
            {PEOPLE.map((p, i) => <button key={p.name} type="button" aria-pressed={i === who} onClick={() => setWho(i)}>{p.name}</button>)}
          </div>
        </div>
        <div>
          <p id="lock-what">What they ask for</p>
          <div className="choice" role="group" aria-labelledby="lock-what">
            {['4417', '4420', '5102'].map(o => <button key={o} type="button" aria-pressed={o === order} onClick={() => setOrder(o)}>{o}</button>)}
          </div>
        </div>
        <p className="lock-says" aria-live="polite">
          <span>The search only looks inside {PEOPLE[who].name}’s orders.</span>
          <b className={found ? undefined : 'is-wrong'}>{found ? `Order ${order} is ${found}.` : `Nothing found for ${order}.`}</b>
        </p>
      </div>
    </Hand>
  );
};

export default Silence;
