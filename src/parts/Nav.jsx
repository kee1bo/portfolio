import { Link, NavLink, useLocation } from 'react-router-dom';

const Nav = () => {
  const { pathname } = useLocation();
  const home = pathname === '/';

  return (
    <header className="nav">
      <a className="skip" href="#content">Skip to the content</a>
      {!home && <Link className="nav-home" to="/" state={{ resume: true }}>The hall</Link>}
      <nav aria-label="Main">
        <NavLink to="/projects" end>Projects</NavLink>
        <Link to="/#notes">Writing</Link>
        <Link to="/#end">Contact</Link>
      </nav>
    </header>
  );
};

export default Nav;
