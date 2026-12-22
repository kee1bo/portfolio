import { useEffect, useMemo, useRef, useState } from 'react';
import { useScene } from '../hall/HallContext';
import Through from '../parts/Through';
import { projects } from '../data/words';

const KEYS = projects.map(p => p.key);
const FRAME = { size: 0.6, shift: 0.52, phoneSize: 0.57, phoneRise: 0.53 };

const ProjectsPage = () => {
  const [key, setKey] = useState(KEYS[0]);
  const list = useRef(null);
  const pointed = useRef(false);
  const scene = useMemo(() => ({ type: 'page', key, keys: KEYS, frame: FRAME }), [key]);
  useScene(scene);

  // The mirror shows whichever project you are looking at.
  useEffect(() => {
    const rows = [...list.current.querySelectorAll('[data-key]')];
    const look = () => {
      if (pointed.current) return;
      const wide = window.innerWidth > window.innerHeight;
      const line = window.innerHeight * (wide ? 0.42 : 0.6);
      const nearest = rows.reduce((best, row) => {
        const r = row.getBoundingClientRect();
        const gap = Math.abs(r.top + r.height / 2 - line);
        return gap < best.gap ? { gap, key: row.dataset.key } : best;
      }, { gap: Infinity, key: KEYS[0] });
      setKey(nearest.key);
    };
    const scroll = () => {
      pointed.current = false;
      look();
    };
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  const point = k => () => {
    pointed.current = true;
    setKey(k);
  };
  const row = p => (
    <li key={p.slug} data-key={p.key} className={p.key === key ? 'is-shown' : undefined}>
      <Through to={`/projects/${p.slug}`} onFocus={point(p.key)} onPointerMove={point(p.key)}>
        <span className="row-title">{p.title}</span>
        <span className="row-line">{p.line}</span>
      </Through>
    </li>
  );

  return (
    <div className="index" id="content" ref={list}>
      <h1 tabIndex={-1}>Projects</h1>
      <p className="index-lead">Some for clients, some because I wanted to know how a thing works. Each one has a mirror.</p>
      <ul>{projects.filter(p => p.hall || p.period).map(row)}</ul>
      <h2>Smaller ones</h2>
      <ul>{projects.filter(p => !p.hall && !p.period).map(row)}</ul>
    </div>
  );
};

export default ProjectsPage;
