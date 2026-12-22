import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useScene } from '../hall/HallContext';
import { getDeploymentByProject } from '../config/deployments';
import { findProject } from '../data/words';
import NotFound from './NotFound';

const isUrl = url => /^https?:\/\//i.test(url || '');

// /go/<name> sends you to a project's live demo when there is one
// (src/config/deployments.ts), and to its page when there isn't.
const Going = ({ entry, project }) => {
  const demo = isUrl(entry.liveDemoUrl) ? entry.liveDemoUrl : null;
  const scene = useMemo(() => ({ type: 'page', key: project.key }), [project.key]);
  useScene(scene);

  useEffect(() => {
    if (!demo) return undefined;
    const timer = setTimeout(() => window.location.replace(demo), 450);
    return () => clearTimeout(timer);
  }, [demo]);

  return (
    <div className="page-head page-alone" id="content">
      <h1 tabIndex={-1}>{project.title}</h1>
      <p className="page-line">{demo ? 'Taking you to the demo.' : 'There is no public demo of this one right now. The page about it is here.'}</p>
      <p className="ways">
        {demo && <a className="act" href={demo}>Open the demo</a>}
        <Link className="act" to={`/projects/${project.slug}`}>Read about it</Link>
      </p>
    </div>
  );
};

const GoPage = () => {
  const { redirectSlug } = useParams();
  const entry = getDeploymentByProject(redirectSlug);
  const project = entry && findProject(entry.projectSlug);
  return project ? <Going entry={entry} project={project} /> : <NotFound />;
};

export default GoPage;
