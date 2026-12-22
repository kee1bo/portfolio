import { Link, NavLink, useLocation } from 'react-router-dom';

const Header = () => {
  const { pathname } = useLocation();
  return (
    <header className="top">
      {pathname !== '/' && (
        <Link to="/" className="name">
          Neerudi Sai Vikas
        </Link>
      )}
      <nav aria-label="Site">
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/writing">Writing</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
  );
};

export default Header;
