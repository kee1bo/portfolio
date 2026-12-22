import { Link } from 'react-router-dom';
import { useLine } from '../line';

const NotFound = () => {
  useLine('page', 'lost');
  return (
    <main id="content" tabIndex={-1} className="page lost">
      <div className="stage" data-line="stage" aria-hidden="true" />
      <h1>There is no page at this address.</h1>
      <p className="lead">
        It may have moved. <Link to="/">Start from the beginning</Link> or <Link to="/projects">see all projects</Link>.
      </p>
    </main>
  );
};

export default NotFound;
