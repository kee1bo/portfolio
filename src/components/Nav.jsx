import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { config, groups, posts, postPath, profile, projectPath, projects } from '../content';

const Nav = () => {
  const { pathname, key } = useLocation();
  const dialog = useRef(null);
  const [away, setAway] = useState(false);
  const [opening, setOpening] = useState(true);
  const home = pathname === '/';
  const project = projects.find(p => pathname === projectPath(p));

  useEffect(() => {
    dialog.current?.close();
  }, [key]);

  // Inside pages the bar leaves while reading and returns on the way up.
  useEffect(() => {
    if (home) {
      // the first screen already says the name, large
      setAway(false);
      const check = () => setOpening(window.scrollY < window.innerHeight * 0.6);
      check();
      window.addEventListener('scroll', check, { passive: true });
      return () => window.removeEventListener('scroll', check);
    }
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) setAway(false);
      else if (Math.abs(y - last) > 6) setAway(y > last);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [home]);

  return (
    <header className={`bar${away ? ' away' : ''}${home && opening ? ' opening' : ''}${home ? ' home' : ''}`}>
      <Link className="who" to="/">{profile.name}</Link>
      <nav aria-label="Main">
        {!home && (
          <Link className="back" to="/" state={{ resume: project?.station || (pathname.startsWith('/blog') ? 'writing' : 'top') }}>
            Back to the line
          </Link>
        )}
        {config.sections.map(s => (
          <Link key={s.id} className="wide" to={s.path} aria-current={pathname === s.path ? 'page' : undefined}>
            {s.label}
          </Link>
        ))}
        <button type="button" className="narrow" onClick={() => dialog.current.showModal()}>Menu</button>
      </nav>

      <dialog ref={dialog} className="menu" aria-label="Menu">
        <div className="menu-top">
          <span>{profile.name}</span>
          <button type="button" onClick={() => dialog.current.close()}>Close</button>
        </div>
        {groups.map(g => (
          <section key={g.id}>
            <h2>{g.title}</h2>
            <ul>
              {projects.filter(p => p.group === g.id).map(p => (
                <li key={p.slug}><Link to={projectPath(p)}>{p.name}</Link></li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>Writing</h2>
          <ul>{posts.map(p => <li key={p.slug}><Link to={postPath(p)}>{p.title}</Link></li>)}</ul>
        </section>
        <section>
          <h2>Me</h2>
          <ul>
            <li><Link to="/#about">Where I have worked</Link></li>
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href="/assets/resume.pdf">Resume (PDF)</a></li>
          </ul>
        </section>
      </dialog>
    </header>
  );
};

export default Nav;
