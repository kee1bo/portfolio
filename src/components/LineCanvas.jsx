import { useEffect, useRef } from 'react';
import { attach } from '../line';

const LineCanvas = () => {
  const ref = useRef(null);

  useEffect(() => {
    let engine = null, gone = false;
    // A canvas that has lost its context cannot be reused, so make a fresh one.
    const canvas = document.createElement('canvas');
    ref.current.appendChild(canvas);
    import('../line/engine')
      .then(({ LineEngine }) => {
        if (gone) return;
        engine = new LineEngine(canvas);
        attach(engine);
        if (import.meta.env.DEV || window.location.search.includes('line-stats')) window.lineEngine = engine;
      })
      .catch(() => document.documentElement.classList.add('no-line'));
    return () => {
      gone = true;
      attach(null);
      engine?.destroy();
      canvas.remove();
    };
  }, []);

  return <div className="line" ref={ref} aria-hidden="true" />;
};

export default LineCanvas;
