import { useEffect, useSyncExternalStore } from 'react';

// The one canvas behind every page. Pages say which form they want; this keeps
// a single WebGL context alive across all of them.
//   undefined = still loading, null = this browser can't, object = running
let gap, wanted = null, words = null, clock = null;
const listeners = new Set();
const announce = () => listeners.forEach(l => l());

export async function startStage(canvas) {
  if (gap !== undefined) return;
  gap = null;
  let made = null;
  try {
    if (!/[?&]nogl\b/.test(location.search)) {
      const { createGap } = await import('./gap.js');
      made = createGap(canvas, {
        corner: true,
        words: (...a) => words?.(...a),
        clock: x => clock?.(x),
        lost: () => {
          gap = null;
          document.documentElement.classList.remove('gl', 'journey');
          document.documentElement.classList.add('flat');
          announce();
        },
      });
    }
  } catch (error) {
    console.error(error);
  }
  gap = made;
  document.documentElement.classList.add(made ? 'gl' : 'flat');
  if (made && /[?&]debug\b/.test(location.search)) window.gap = made;
  if (made && wanted) made.go(wanted);
  announce();
}

export const useGap = () =>
  useSyncExternalStore(
    l => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => gap,
    () => undefined
  );

export const listen = (onWords, onClock) => {
  words = onWords;
  clock = onClock;
};

let lastMs = 0, busy = false;
/** Ask for a form. If a fall is already under way, the newest wish waits for it to land. */
export function show(form, ms = 175, time) {
  const changed = wanted !== form;
  wanted = form;
  if (!gap || busy) return;
  if (!changed && gap.showing === form) return;
  busy = true;
  gap.go(form, {
    below: ms >= lastMs,
    time,
    onArrive: () => {
      busy = false;
      if (wanted && wanted !== form) show(wanted, ms, time);
    },
  });
  lastMs = ms;
}
export const release = () => {
  wanted = null;
  busy = false;
};

/**
 * A page's picture: its own form at the top, darkness while you read, and at the
 * very end the next page's form, already waiting. keep: stay lit on wide screens.
 */
export function usePicture(form, ms, next, keep = false) {
  const running = useGap();
  useEffect(() => {
    if (!running) {
      wanted = form;
      return undefined;
    }
    let at = form, raf = 0;
    show(form, ms);
    const update = () => {
      raf = 0;
      const h = innerHeight, end = document.getElementById('next');
      const down = Math.min(1, Math.max(0, (scrollY / h - 0.06) / 0.44));
      const box = next && end?.getBoundingClientRect();
      // dark until the next page's form comes up, and dark again behind the footer
      const up = box ? Math.min(1, Math.max(0, (box.top / h - 0.04) / 0.38, (0.96 - box.bottom / h) / 0.4)) : 1;
      if (down >= 1 && next) {
        const should = box && box.top < h * 1.6 ? next.form : form;
        if (should !== at) {
          at = should;
          wanted = should;
          busy = false;
          running.place(should);
        }
      }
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
      running.dim(0);
    };
  }, [running, form, ms, next, keep]);
}
