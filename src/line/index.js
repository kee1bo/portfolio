// The one line shared by every page. React pages say what they want drawn;
// the engine arrives a moment later and picks up the latest request.
import { useEffect, useLayoutEffect } from 'react';

const state = { engine: null, scene: null, toys: new Map() };
let nextId = 1;

export const attach = engine => {
  state.engine = engine;
  if (!engine) return;
  for (const [id, t] of state.toys) t.off = engine.addWidget(id, t.el, t.draw);
  if (state.scene) engine.setScene(state.scene);
};

export const wake = () => state.engine?.wake();

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Ask for a scene: { kind: 'landing' | 'page' | 'index', drawing }. */
export const useLine = (kind, drawing) => {
  useIsoLayout(() => {
    state.scene = { kind, drawing };
    state.engine?.setScene(state.scene);
  }, [kind, drawing]);
};

/** Let a hands-on piece draw with the same liquid. */
export const useToy = (ref, drawRef) => {
  useEffect(() => {
    const id = nextId++;
    const t = { el: ref.current, draw: (...a) => drawRef.current?.(...a) };
    state.toys.set(id, t);
    if (state.engine) t.off = state.engine.addWidget(id, t.el, t.draw);
    return () => {
      t.off?.();
      state.toys.delete(id);
    };
  }, [ref, drawRef]);
};
