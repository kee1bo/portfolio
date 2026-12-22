import { useEffect, useMemo, useRef, useState } from 'react';
import Frame from './Frame';
import { useToy, wake } from '../line';
import { posts, projects } from '../content';
import { clamp, mix } from '../line/pen';

const LONG = 'the model reads the invoice and the model finds the total';
const SHORT = 'the model finds the total';

/** A tiny letter-guessing model: counts which letter follows the last few, in this site's own text. */
const learn = () => {
  const text = [...projects, ...posts].flatMap(p => p.sections.flatMap(s => s.body)).join(' ').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/ +/g, ' ');
  const counts = new Map();
  for (let i = 4; i < text.length; i++) {
    for (let k = 0; k <= 4; k++) {
      const key = text.slice(i - k, i);
      let row = counts.get(key);
      if (!row) counts.set(key, (row = { n: 0 }));
      row[text[i]] = (row[text[i]] || 0) + 1;
      row.n++;
    }
  }
  return counts;
};
const surprise = (counts, text) => [...text].map((c, i) => {
  let p = 1 / 27;
  for (let k = 0; k <= Math.min(4, i); k++) {
    const row = counts.get(text.slice(i - k, i));
    if (row) p = ((row[c] || 0) + 3 * p) / (row.n + 3);
  }
  return -Math.log2(p);
});

const Surprise = () => {
  const box = useRef(null);
  const [text, setText] = useState(LONG);
  const [cut, setCut] = useState(3);
  const model = useRef(null);
  const [bits, setBits] = useState(null);

  useEffect(() => {
    const pick = () => setText(window.innerWidth < 760 ? SHORT : LONG);
    pick();
    window.addEventListener('resize', pick);
    return () => window.removeEventListener('resize', pick);
  }, []);
  useEffect(() => {
    model.current ||= learn();
    setBits(surprise(model.current, text));
    wake();
  }, [text]);

  const starts = useMemo(() => (bits ? bits.map((b, i) => i === 0 || b > cut) : []), [bits, cut]);
  const pieces = starts.filter(Boolean).length, top = 7;

  const draw = useRef(null);
  draw.current = (put, r) => {
    if (!bits) return;
    const spans = box.current.querySelectorAll('.letters span'), H = r.height - 74, base = r.top + H + 8;
    const y = v => base - clamp(v / top) * H;
    const pts = [[-20, base], [r.left - 6, base]];
    spans.forEach((s, i) => {
      const q = s.getBoundingClientRect(), x = q.left + q.width / 2;
      pts.push([x, y(bits[i] ?? 0), bits[i] > cut]);
    });
    pts.push([r.right + 6, base], [put.w + 20, base]);
    // a smooth curve through every letter
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], n = i === 0 || i === pts.length - 2 ? 4 : 8;
      for (let k = i ? 1 : 0; k <= n; k++) {
        const t = k / n, s = t * t * (3 - 2 * t), hot = mix(a[2] ? 1 : 0, b[2] ? 1 : 0, s);
        put(mix(a[0], b[0], t), mix(a[1], b[1], s), mix(1.7, 3.5, hot), mix(0.62, 1, hot));
      }
    }
  };
  useToy(box, draw);

  return (
    <Frame
      title="Cut where it is surprising"
      hint="The line shows how hard each letter was to guess. Drag the level: wherever the line rises above it, a new piece begins."
      result={bits ? `${pieces} ${pieces === 1 ? 'piece' : 'pieces'} for ${text.length} letters and spaces.` : ''}
      note="The guesses come from a tiny letter-counting model that just learned from the text of this website, in your browser. It is not my 21M model."
      controls={
        <label className="slide">
          <span>Level</span>
          <input type="range" min="0.3" max="6.8" step="0.05" value={cut} onChange={e => { setCut(+e.target.value); wake(); }} aria-valuetext={`${cut.toFixed(1)} bits, ${pieces} pieces`} />
          <span className="val">{cut.toFixed(1)} bits</span>
        </label>
      }
    >
      <div className="toy-box letters-box" ref={box}>
        <div className="level" style={{ bottom: `calc(66px + (100% - 74px) * ${Math.min(1, cut / top)})` }} />
        <p className="letters" aria-label={text}>
          {[...text].map((c, i) => <span key={i} className={starts[i] && i ? 'cut' : ''} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>)}
        </p>
      </div>
    </Frame>
  );
};

export default Surprise;
