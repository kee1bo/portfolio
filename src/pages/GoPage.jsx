import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';
import { getDeploymentByProject } from '../config/deployments';
import { projects } from '../data/moments';
import { usePicture } from '../gap/stage';

// /go/<demo>: sends you to the live demo once src/config/deployments.ts has a URL for it.
const Waiting = ({ project, live }) => {
  usePicture(project.form, project.ms);
  useEffect(() => {
    if (!live) return undefined;
    const t = setTimeout(() => location.replace(live), 450);
    return () => clearTimeout(t);
  }, [live]);
  return (
    <div className="hero">
      <div>
        <h1>{project.plainTitle}</h1>
        <p className="lead">{live ? 'Taking you to the live demo.' : 'There is no public demo of this one yet. The project page explains it, with something to try.'}</p>
        <p className="ways">
          {live ? (
            <a className="go" href={live}>
              Go now
            </a>
          ) : (
            <Link className="go" to={`/projects/${project.slug}`}>
              Open the project
            </Link>
          )}
          <Link className="go quiet" to="/projects">
            All projects
          </Link>
        </p>
      </div>
    </div>
  );
};

const GoPage = () => {
  const { redirectSlug } = useParams(), entry = getDeploymentByProject(redirectSlug), project = entry && projects.find(p => p.slug === entry.projectSlug);
  if (!project) return <NotFound />;
  return <Waiting project={project} live={/^https?:\/\//i.test(entry.liveDemoUrl) ? entry.liveDemoUrl : ''} />;
};

export default GoPage;
