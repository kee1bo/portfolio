import { Link } from 'react-router-dom';
import { usePicture } from '../gap/stage';

const NotFound = () => {
  usePicture('floor', 175);
  return (
    <div className="hero lost">
      <div>
        <h1>Nothing happened at this millisecond.</h1>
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
