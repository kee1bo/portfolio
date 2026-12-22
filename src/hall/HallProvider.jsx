import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { HallContext } from './HallContext';

const root = () => document.documentElement;

// Holds the single canvas and WebGL context for the whole site. The words are
// already on the page; if the hall cannot start, they simply stay as they are.
const HallProvider = ({ children }) => {
  const canvas = useRef(null);
  const engine = useRef(null);
  const wanted = useRef(null);
  const [status, setStatus] = useState('waiting'); // waiting | ready | none

  useEffect(() => {
    let gone = false;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const giveUp = () => {
      if (gone) return;
      engine.current = null;
      root().classList.add('no-hall');
      setStatus('none');
    };
    import('./engine')
      .then(({ createEngine }) => {
        if (gone) return;
        const made = createEngine(canvas.current, { calm });
        if (!made) {
          giveUp();
          return;
        }
        made.onFail = giveUp;
        engine.current = made;
        setStatus('ready');
        made.show(wanted.current);
      })
      .catch(giveUp);
    return () => {
      gone = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  const show = useCallback(scene => {
    wanted.current = scene;
    if (scene?.type !== 'journey') root().classList.remove('lit');
    engine.current?.show(scene);
  }, []);

  const value = useMemo(
    () => ({
      status,
      show,
      engine: () => engine.current,
      enter: () => engine.current?.enter() ?? Promise.resolve(),
    }),
    [status, show]
  );

  return (
    <HallContext.Provider value={value}>
      <canvas ref={canvas} className="hall-canvas" aria-hidden="true" />
      {children}
    </HallContext.Provider>
  );
};

HallProvider.propTypes = { children: PropTypes.node.isRequired };

export default HallProvider;
