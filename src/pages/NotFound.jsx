import { Link } from 'react-router-dom';
import { EYES } from '../data/eyes';
import { usePicture } from '../gen/stage';

const LOST = EYES['enterprise-doc-forensics'];

const NotFound = () => {
  usePicture(LOST);
  return (
    <div className="hero lost">
      <div>
        <h1>This page was an illusion.</h1>
        <p className="lead">The page you were after isn’t here. It may have moved, or it may never have been.</p>
        <p className="ways">
          <Link className="go" to="/">
            Back to the start
          </Link>
          <Link className="go quiet" to="/projects">
            All projects
          </Link>
        </p>
      </div>
    </div>
  );
};

export default NotFound;
