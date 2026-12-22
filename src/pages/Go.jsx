import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';
import { useLine } from '../line';
import { findDeployment, liveUrl } from '../config/deployments';
import { findProject, projectPath } from '../content';

const Page = ({ project }) => {
  useLine('page', project.drawing);
  const url = liveUrl(project.slug);

  useEffect(() => {
    if (url) window.location.replace(url);
  }, [url]);

  return (
    <main id="content" tabIndex={-1} className="page lost">
      <div className="stage" data-line="stage" aria-hidden="true" />
      <h1>{project.name}</h1>
      <p className="lead">
        {url ? <>Taking you to the demo. If nothing happens, <a href={url}>open it here</a>.</> : <>There is no public demo of this yet. <Link to={projectPath(project)}>Read how it works</Link> instead.</>}
      </p>
    </main>
  );
};

const Go = () => {
  const d = findDeployment(useParams().redirectSlug);
  return d ? <Page project={findProject(d.projectSlug)} /> : <NotFound />;
};

export default Go;
