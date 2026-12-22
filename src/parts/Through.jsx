import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { useHall } from '../hall/HallContext';

const plainClick = e => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** A link that steps through the mirror on screen before the page changes. */
const Through = ({ to, children, className, onFocus, onPointerMove }) => {
  const navigate = useNavigate();
  const { status, enter } = useHall();

  const go = e => {
    if (!plainClick(e) || status !== 'ready') return;
    e.preventDefault();
    const root = document.documentElement;
    if (root.classList.contains('entering')) return;
    root.classList.add('entering');
    enter().then(() => {
      navigate(to);
      root.classList.remove('entering');
    });
  };

  return (
    <Link to={to} className={className} onClick={go} onFocus={onFocus} onPointerMove={onPointerMove}>
      {children}
    </Link>
  );
};

Through.propTypes = {
  to: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  onFocus: PropTypes.func,
  onPointerMove: PropTypes.func,
};

export default Through;
