import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { useLine } from '../line';
import { groups, projectPath, projects } from '../content';

const ordered = groups.flatMap(g => projects.filter(p => p.group === g.id));

const Projects = () => {
  const [current, setCurrent] = useState(ordered[0].slug);
  const list = useRef(null);
  useLine('index', ordered.find(p => p.slug === current).drawing);

  // Without a pointer, the project nearest the reading line is the one drawn.
  useEffect(() => {
    const el = list.current;
    let queued = 0, pointed = 0;
    const update = () => {
      queued = 0;
      if (!el.isConnected) return;
      const narrow = window.innerWidth <= 860, stage = document.querySelector('.index-stage').getBoundingClientRect();
      el.style.setProperty('--cut', `${narrow ? Math.max(0, stage.bottom - el.getBoundingClientRect().top) : 0}px`);
      if (performance.now() - pointed < 400) return;
      const far = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const at = narrow ? stage.bottom + 70 + Math.max(0, far - 0.85) / 0.15 * (window.innerHeight * 0.3) : window.innerHeight * (0.22 + 0.5 * far);
      let best = null, d = 1e9;
      for (const li of el.querySelectorAll('li')) {
        const r = li.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - at);
        if (q < d) [d, best] = [q, li.dataset.slug];
      }
      if (best) setCurrent(best);
    };
    const ask = () => { queued ||= requestAnimationFrame(update); };
    const point = e => {
      const li = e.target.closest('li');
      if (!li || e.pointerType === 'touch') return;
      pointed = performance.now();
      setCurrent(li.dataset.slug);
    };
    const focus = e => {
      const li = e.target.closest('li');
      if (li) {
        pointed = performance.now();
        setCurrent(li.dataset.slug);
      }
    };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    el.addEventListener('pointermove', point);
    el.addEventListener('focusin', focus);
    ask();
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      el.removeEventListener('pointermove', point);
      el.removeEventListener('focusin', focus);
    };
  }, []);

  return (
    <>
      <main id="content" tabIndex={-1} className="index">
        <div className="index-stage" aria-hidden="true"><div data-line="stage" /></div>
        <div className="index-list" ref={list}>
          <h1>Projects</h1>
          {groups.map(g => (
            <section key={g.id}>
              <h2>{g.title}</h2>
              <ul>
                {projects.filter(p => p.group === g.id).map(p => (
                  <li key={p.slug} data-slug={p.slug} className={p.slug === current ? 'now' : ''}>
                    <Link to={projectPath(p)}>{p.name}</Link>
                    <p>{p.summary}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Projects;
