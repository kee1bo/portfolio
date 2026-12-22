import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { show, usePicture } from '../gen/stage';

/** A page of links. Whichever one you point at opens its own eye. */
const List = ({ title, lead, items, first = 0 }) => {
  const [at, setAt] = useState(first), timer = useRef(0);
  usePicture(items[first].form, undefined, true);
  const look = i => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAt(i);
      show(items[i].form);
    }, 130);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="index">
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <ul>
        {items.map((p, i) => (
          <li key={p.to} className={i === at ? 'on' : ''}>
            <Link to={p.to} onPointerEnter={() => look(i)} onFocus={() => look(i)}>
              <b>{p.title}</b>
              <span>{p.line}</span>
              {p.when && <span className="when">{p.when}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};
export default List;
