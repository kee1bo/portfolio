import { useEffect, useRef, useState } from 'react';
import Hand from './Hand';

const FAR = 720;
const NEAR = 2;

const Remember = () => {
  const [remembering, setRemembering] = useState(true);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const known = useRef(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const read = () => {
    if (busy) return;
    const took = remembering && known.current ? NEAR : FAR;
    setBusy(true);
    timer.current = setTimeout(() => {
      known.current = true;
      setLog(l => [...l, { id: l.length, took }].slice(-7));
      setBusy(false);
    }, took);
  };
  const last = log[log.length - 1];

  return (
    <Hand
      title="Ask twice"
      how="Open the same customer a few times. Then turn the remembering off and do it again."
      note="The waits are real time, using the two speeds I measured. The customer is made up."
    >
      <div className="choice" role="group" aria-label="Remembering">
        {[[true, 'Remember'], [false, 'Ask the database every time']].map(([value, label]) => (
          <button key={label} type="button" aria-pressed={remembering === value} onClick={() => { setRemembering(value); known.current = false; setLog([]); }}>{label}</button>
        ))}
      </div>
      <div className="reads" aria-hidden="true">
        {log.map(r => <div key={r.id}><i style={{ width: `${Math.max(0.35, (r.took / FAR) * 100)}%` }} /><span>{r.took} ms</span></div>)}
        {busy && <div className="is-busy"><i /></div>}
      </div>
      <div className="hand-row">
        <button type="button" className="act" onClick={read} aria-disabled={busy}>Open the customer</button>
        <p className="hand-result" aria-live="polite">{busy ? 'Waiting.' : last ? <>That took <b>{last.took} ms</b>.</> : 'Nothing is remembered yet.'}</p>
      </div>
    </Hand>
  );
};

export default Remember;
