import { Link, NavLink, useLocation } from 'react-router-dom';
import { projects, essays } from '../data/moments';

const momentOf = path => {
  const slug = path.split('/')[2];
  return [...projects, ...essays].find(m => m.slug === slug)?.ms;
};

const Header = () => {
  const { pathname } = useLocation(), ms = momentOf(pathname);
  return (
    <header className="top">
      <Link to="/" className="name">
        Neerudi Sai Vikas
      </Link>
      {pathname === '/' ? (
        <p className="clock" aria-hidden="true">
          <b id="clock">0</b> ms
        </p>
      ) : (
        ms !== undefined && (
          <p className="clock">
            <b>{ms}</b> ms
          </p>
        )
      )}
      <nav aria-label="Site">
        <NavLink to="/projects">Projects</NavLink>
        <Link to="/#writing">Writing</Link>
        <Link to="/#experience" className="wide-only">
          Experience
        </Link>
        <Link to="/#contact">Contact</Link>
      </nav>
    </header>
  );
};

export default Header;
