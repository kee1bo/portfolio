import { FLOWS } from '../data/flows';
import EyeMark from './EyeMark';

const R = 34, KINDS = { ai: 'a model', code: 'plain code', store: 'something remembered', gate: 'can say no' };

const Sign = ({ kind, pat }) => {
  if (kind === 'ai') return <EyeMark pat={pat} r={R} />;
  if (kind === 'code')
    return (
      <g>
        <rect x="-29" y="-29" width="58" height="58" fill="#020202" stroke="#f0ebe0" strokeWidth="2.6" />
        <path d="M-29 -9 -9 -29M-29 11 11 -29M-29 29 29 -29M-11 29 29 -11M9 29 29 9" stroke="#f0ebe0" strokeWidth="2.6" />
      </g>
    );
  if (kind === 'store')
    return (
      <g fill="none" stroke="#f0ebe0">
        <circle r="26" fill="#020202" strokeWidth="13" strokeDasharray="4.2 4" />
        <circle r="33" strokeWidth="2.2" />
        <circle r="19" strokeWidth="2.2" />
      </g>
    );
  if (kind === 'gate')
    return (
      <g fill="none" stroke="#f0ebe0" strokeLinecap="round">
        <circle r="35" fill="#020202" stroke="none" />
        <path d="M-36 -5Q0 25 36 -5" strokeWidth="5" />
        <path d="M-27 6 -33 17M-14 12 -18 25M0 14V28M14 12 18 25M27 6 33 17" strokeWidth="2.6" />
        <path d="M-28 -17Q0 -2 28 -17" strokeWidth="2" />
      </g>
    );
  if (kind === 'out')
    return (
      <g>
        <circle r="33" fill="#cc1420" />
        <path d="M-15 16C-13 -5 2 -17 19 -19 16 0 5 14 -15 16ZM-22 23 8 -8" fill="#020202" stroke="#f0ebe0" strokeWidth="2.4" strokeLinejoin="round" />
      </g>
    );
  return (
    <g fill="#020202" stroke="#f0ebe0" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M-15 -28H25V18H-15Z" transform="rotate(7)" />
      <path d="M-24 -26H16V26H-24Z" />
      <path d="M-16 -14H8M-16 -4H8M-16 6H8M-16 16H-2" />
    </g>
  );
};

/** A slightly bent stroke that starts and ends just outside the two signs. */
const stroke = (a, b, bend = 0) => {
  const dx = b[1] - a[1], dy = b[2] - a[2], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (a[1] + b[1]) / 2 + nx * bend * -2, my = (a[2] + b[2]) / 2 + ny * bend * -2;
  const out = (p, x, y, k) => { const d = Math.hypot(x - p[1], y - p[2]); return [p[1] + ((x - p[1]) / d) * k, p[2] + ((y - p[2]) / d) * k]; };
  const s = out(a, mx, my, R + 9), e = out(b, mx, my, R + 15), g = Math.atan2(e[1] - my, e[0] - mx), wing = t => `${(e[0] - 13 * Math.cos(g + t)).toFixed(1)} ${(e[1] - 13 * Math.sin(g + t)).toFixed(1)}`;
  return { d: `M${s.map(v => v.toFixed(1)).join(' ')}Q${mx.toFixed(1)} ${my.toFixed(1)} ${e.map(v => v.toFixed(1)).join(' ')}`, head: `M${wing(0.45)}L${e.map(v => v.toFixed(1)).join(' ')}L${wing(-0.45)}`, mid: [(s[0] + 2 * mx + e[0]) / 4, (s[1] + 2 * my + e[1]) / 4] };
};

/** How a project is put together, drawn with its own eye. On phones the drawing becomes a list. */
const Flow = ({ slug, pat }) => {
  const { nodes, edges } = FLOWS[slug], used = Object.keys(KINDS).filter(k => Object.values(nodes).some(n => n[0] === k));
  // words go above a sign when its lines leave downwards, so nothing is drawn through them
  const above = id => {
    const drops = edges.filter(([a, b]) => a === id || b === id).map(([a, b, bend = 0]) => (Math.abs(bend) >= 60 ? 99 : nodes[a === id ? b : a][2] - nodes[id][2]));
    return Math.max(...drops) > 60 && Math.min(...drops) > -61;
  };
  const ys = Object.entries(nodes).map(([id, n]) => (above(id) ? [n[2] - (n[4] ? 84 : 64), n[2] + 45] : [n[2] - 45, n[2] + 92])), top = Math.min(...ys.map(y => y[0])), end = Math.max(...ys.map(y => y[1]));
  return (
    <section className="flow">
      <h2>How it is put together</h2>
      <svg viewBox={`-35 ${top} 1080 ${end - top}`} aria-hidden="true">
        <defs>
          <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="4.5" />
          </filter>
        </defs>
        <g filter="url(#ink)">
          {edges.map(([a, b, bend, , idea], i) => {
            const s = stroke(nodes[a], nodes[b], bend);
            return (
              <g key={i} className={idea ? 'idea' : ''} fill="none" strokeLinecap="round">
                <path d={s.d} stroke="#f0ebe0" strokeWidth="2.6" />
                <path d={s.head} stroke="#f0ebe0" strokeWidth="2.6" />
              </g>
            );
          })}
          {Object.entries(nodes).map(([id, [kind, x, y]]) => (
            <g key={id} transform={`translate(${x} ${y})`}>
              <Sign kind={kind} pat={pat} />
            </g>
          ))}
        </g>
        {edges.map(([a, b, bend, label, idea], i) => {
          const s = stroke(nodes[a], nodes[b], bend);
          return (
            <g key={i}>
              {!idea && (
                <circle className="spark" r="4.5">
                  <animateMotion dur="3.6s" begin={`-${((i * 1.7) % 3.6).toFixed(1)}s`} repeatCount="indefinite" path={s.d} />
                </circle>
              )}
              {label && (
                <text className="on-line" x={s.mid[0]} y={s.mid[1] + 5}>
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {Object.entries(nodes).map(([id, [, x, y, title, detail]]) => (
          <text key={id} x={x} y={above(id) ? y - (detail ? 66 : 48) : y + 60}>
            <tspan className="t">{title}</tspan>
            <tspan x={x} dy="20">
              {detail}
            </tspan>
          </text>
        ))}
      </svg>
      <ol>
        {Object.entries(nodes)
          .filter(([, n]) => n[3])
          .map(([id, [kind, , , title, detail]]) => (
            <li key={id}>
              <svg viewBox="-40 -40 80 80" aria-hidden="true">
                <Sign kind={kind} pat={pat} />
              </svg>
              <span>
                <b>{title}</b>
                {detail}
              </span>
            </li>
          ))}
      </ol>
      <ul className="signs" aria-label="What the signs mean">
        {used.map(k => (
          <li key={k}>
            <svg viewBox="-40 -40 80 80" aria-hidden="true">
              <Sign kind={k} pat={pat} />
            </svg>
            {KINDS[k]}
          </li>
        ))}
      </ul>
    </section>
  );
};
export default Flow;
