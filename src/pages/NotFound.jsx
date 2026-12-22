import { Link } from 'react-router-dom';
import { useScene } from '../hall/HallContext';

const EMPTY = { type: 'page', key: 'void' };

const NotFound = () => {
  useScene(EMPTY);
  return (
    <div className="page-head page-alone" id="content">
      <h1 tabIndex={-1}>This one shows nothing.</h1>
      <p className="page-line">There is no page at this address. It may have moved, or it was never here.</p>
      <p className="ways">
        <Link className="act" to="/">Go to the hall</Link>
        <Link className="act" to="/projects">See the projects</Link>
      </p>
    </div>
  );
};

export default NotFound;
