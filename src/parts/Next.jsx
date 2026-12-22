import { Link } from 'react-router-dom';

const Next = ({ to, ms, title, line, label }) => (
  <nav className="next" id="next" aria-label={label}>
    <Link to={to}>
      <span className="meta">
        {label}, at {ms} ms
      </span>
      <span className="title">{title}</span>
      <span className="lead">{line}</span>
    </Link>
  </nav>
);

export default Next;
