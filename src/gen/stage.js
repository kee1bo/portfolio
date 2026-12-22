import { useEffect, useSyncExternalStore } from 'react';

// The one canvas behind every page. undefined = still loading, null = this browser can't, object = running
let gen, wanted = null, words = null;
const listeners = new Set();
const announce = () => listeners.forEach(l => l());
const root = () => document.documentElement.classList;

export async function startStage(canvas) {
  if (gen !== undefined) return;
  gen = null;
  let made = null;
  try {
    if (!/[?&]nogl\b/.test(location.search)) {
      const { createGen } = await import('./engine.js');
      made = createGen(canvas, {
        words: id => words?.(id),
        lost: () => {
          gen = null;
          root().remove('gl', 'journey');
          root().add('flat');
          announce();
        },
      });
    }
  } catch (error) {
    console.error(error);
  }
  gen = made;
  root().add(made ? 'gl' : 'flat');
  if (made && /[?&]debug\b/.test(location.search)) window.gen = made;
  if (made && wanted) made.go(wanted);
  announce();
}

const subscribe = l => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useGen = () => useSyncExternalStore(subscribe, () => gen, () => undefined);
export const listen = f => {
  words = f;
};
export const show = form => {
  wanted = form;
  gen?.go(form);
};

/**
 * A page's picture: its own eye at the top, darkness while you read, and at the very end
 * the next page's eye, already open. keep: stay lit on wide screens.
 */
export function usePicture(form, next, keep = false) {
  const running = useGen();
  useEffect(() => {
    wanted = form;
    if (!running) return undefined;
    let at = form, raf = 0;
    running.dim(0);
    running.go(form);
    const update = () => {
      raf = 0;
      const h = innerHeight, end = document.getElementById('next'), box = next && end?.getBoundingClientRect();
      const down = Math.min(1, Math.max(0, (scrollY / h - 0.1) / 0.5));
      const up = box ? Math.min(1, Math.max(0, (box.top / h - 0.04) / 0.38, (0.96 - box.bottom / h) / 0.4)) : 1;
      if (down >= 1 && next) {
        const should = box && box.top < h * 1.6 ? next : form;
        if (should !== at) running.place((wanted = at = should));
      } else if (at !== form) running.place((wanted = at = form));
      running.dim(keep && innerWidth > innerHeight ? 0 : Math.min(down, up));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [running, form, next, keep]);
}
