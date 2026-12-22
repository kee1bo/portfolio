import { NavLink } from 'react-router-dom';
import { projects } from '../data/moments';

/** The 350 ms as a ruler down the side: every project is one click away from every page. */
const Ruler = () => (
  <nav className="ruler" aria-label="All projects, by their moment in the gap">
    <ul>
      {projects.map(p => (
        <li key={p.slug} style={{ '--at': p.ms / 350 }}>
          <NavLink to={`/projects/${p.slug}`}>
            <span className="label">
              {p.short} <i>{p.ms}</i>
            </span>
            <span className="tick" />
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default Ruler;
