import { PAT } from '../data/eyes';

const { cos, sin, PI } = Math, at = (r, a) => `${(r * cos(a)).toFixed(1)} ${(r * sin(a)).toFixed(1)}`;
/** One blade between two angles that change with the distance from the middle, repeated n times. */
const blades = (n, lo, hi, from = 25, to = 92) => {
  const steps = Array.from({ length: 13 }, (_, i) => from + ((to - from) * i) / 12);
  return Array.from({ length: n }, (_, k) => {
    const t = (k * 2 * PI) / n - PI / 2;
    return `M${[...steps.map(r => at(r, t + lo(r / 100))), ...steps.reverse().map(r => at(r, t + hi(r / 100)))].join('L')}Z`;
  }).join('');
};
const fall = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return 1 - t * t * (3 - 2 * t);
};
const hook = n => blades(n, r => (0.78 - r) * 4.6 - 0.05, r => (0.78 - r) * 4.6 + 0.55 * (r - 0.4), 42, 72) + Array.from({ length: n }, (_, k) => { const t = (k * 2 * PI) / n - PI / 2 + 0.3; const [x, y] = at(62, t).split(' ').map(Number); return `M${x - 15} ${y}a15 15 0 1 0 30 0a15 15 0 1 0 -30 0`; }).join('');
const pin = w => blades(3, r => 1.5 * (r - 0.25) - w * fall(0.22, 0.93, r), r => 1.5 * (r - 0.25) + w * 0.8 * fall(0.22, 0.93, r));
const BLACK = {
  hooks: hook(3), one: hook(1), two: hook(2), pinwheel: pin(0.8),
  scythes: blades(3, r => 2.3 * (r - 1) - 0.62 * (1 - fall(0.2, 0.8, r)), r => 2.3 * (r - 1) + 0.62 * (1 - fall(0.2, 0.8, r)), 25, 90),
  shuriken: blades(4, r => 0.35 * r, r => 0.35 * r + 1.15 * fall(0.2, 0.94, r)),
  eternal: pin(0.55), spokes: blades(6, r => -0.3 * fall(0.25, 0.95, r) - 0.02, r => 0.3 * fall(0.25, 0.95, r) + 0.02),
  fan: blades(3, r => -0.08 / r, r => 0.08 / r, 25, 74) + blades(3, () => -0.55, () => 0.55, 66, 79),
};
const circles = rs => rs.map(r => <circle key={r} r={r} fill="none" stroke="#020202" strokeWidth="6" />);

/** The same eyes as in the shader, small enough to use as a symbol. */
const EyeMark = ({ pat, r = 30 }) => {
  const name = Object.keys(PAT).find(k => PAT[k] === pat);
  return (
    <g transform={`scale(${r / 104})`}>
      <circle r="104" fill="#020202" stroke="#f0ebe0" strokeWidth="7" />
      <circle r="91" fill={name === 'star' ? '#020202' : '#cc1420'} />
      {(name === 'star' || name === 'eternal') && [0, 60, 120].map(a => <ellipse key={a} rx="86" ry="33" transform={`rotate(${a})`} fill={name === 'star' ? '#cc1420' : 'none'} stroke="#020202" strokeWidth="6" />)}
      {name === 'rings' && [30, 150, 270].map(a => (
        <g key={a} transform={`rotate(${a})`} fill="none" stroke="#020202" strokeWidth="11">
          <circle cx="56" r="14" />
          <path d="M70 0H92" />
        </g>
      ))}
      {(name === 'ripples' || name === 'moon') && circles([42, 57, 72])}
      {name === 'moon' && [0, 1, 2].flatMap(k => [0, 120, 240].map(a => <circle key={`${k}${a}`} r="7" transform={`rotate(${a + k * 60}) translate(${42 + 15 * k} 0)`} />))}
      {name === 'spiral' && <path d={blades(2, r => 4.2 * Math.log(r), r => 4.2 * Math.log(r) + 1.3)} />}
      {BLACK[name] && <path d={BLACK[name]} fill="#020202" />}
      <circle r="27" fill="#020202" />
      <circle r="17" fill="none" stroke="#f0ebe0" strokeWidth="4" />
    </g>
  );
};
export default EyeMark;
