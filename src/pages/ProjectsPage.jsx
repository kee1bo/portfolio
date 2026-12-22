import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../data/moments';
import { show, usePicture } from '../gap/stage';

const ProjectsPage = () => {
  const [at, setAt] = useState(3), timer = useRef(0), held = projects[at];
  usePicture(projects[3].form, 175, undefined, true);

  // whichever project you point at takes the picture
  const look = i => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAt(i);
      show(projects[i].form, projects[i].ms, 1.25);
    }, 140);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="index">
      <h1>Projects</h1>
      <p className="lead">
        Thirteen things I’ve built. I gave each one a moment inside the 350 milliseconds. The order is mine, not a ranking.
      </p>
      <ol>
        {projects.map((p, i) => (
          <li key={p.slug} className={p === held ? 'on' : ''}>
            <Link to={`/projects/${p.slug}`} onPointerEnter={() => look(i)} onFocus={() => look(i)}>
              <span className="ms">{p.ms} ms</span>
              <span className="what">
                <b>{p.plainTitle}</b>
                <span>{p.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ProjectsPage;
