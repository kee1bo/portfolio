import { createEngine, clamp, mix, ss } from './engine.js';
import { AT, LENGTH, STOPS, place, hold, fall, landingFrame, locate, middle } from './places.js';
import { createSound } from './sound.js';

const { min, max, abs, exp, sin } = Math;

/**
 * Runs the picture behind the whole site.
 *  - landing(true): the page's scroll position drives the journey
 *  - go(name): hold one form still; moving between two forms is a short fall
 * hooks: words(stop, state) when the visible words change, clock(x) every frame on the landing page, lost()
 */
export function createGap(canvas, hooks = {}) {
  const engine = createEngine(canvas);
  if (!engine) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (matchMedia('(pointer:coarse)').matches && min(screen.width, screen.height) < 900) engine.setTier(2);

  let mode = '', x = 0, v = 0, fade = 0, vt = 0, flow = 0, born = 0, then = 0, raf = 0, camY = 0, vy = 0, jump = false;
  let shown = '', inside = 0, lastInput = -1e9, direction = 1, drift = !still, own = -1, acc = 0, lastY = 0, sound = null;
  let here = null, goal = null, tween = 1, tweenTime = 1.9, dim = 0, asleep = false, after = null;
  let px = 0, py = 0, pxt = 0, pyt = 0, blocked = () => false;
  let learnt = -1.3; // how far the slab of writing has come out of the noise
  const pageLength = () => max(1, document.documentElement.scrollHeight - innerHeight);
  const target = () => clamp(scrollY / pageLength()) * LENGTH;

  /* ---------- listening ---------- */
  const touch = () => { lastInput = performance.now(); };
  const onScroll = () => {
    const y = scrollY;
    if (abs(y - own) > 1.5) {
      touch();
      if (y !== lastY) direction = y > lastY ? 1 : -1;
    }
    lastY = y;
  };
  const onMove = e => {
    if (e.pointerType !== 'mouse') return;
    pxt = (e.clientX / innerWidth) * 2 - 1;
    pyt = (e.clientY / innerHeight) * 2 - 1;
  };
  let sizeKey = '';
  const onResize = () => {
    // phone browsers resize the window as their bars slide; only follow real changes
    const key = `${innerWidth}x${innerHeight}`, small = innerWidth === +sizeKey.split('x')[0] && abs(innerHeight - +sizeKey.split('x')[1]) < 130 && matchMedia('(pointer:coarse)').matches;
    if (key === sizeKey || small) return;
    sizeKey = key;
    engine.resize(innerWidth, innerHeight);
    if (mode === 'landing' && !still) requestAnimationFrame(() => scrollToX(x));
    wake();
  };
  const onVisible = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (document.hidden) sound?.sleep();
    else {
      sound?.wake();
      wake();
    }
  };
  const inputs = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'];
  inputs.forEach(e => addEventListener(e, touch, { passive: true }));
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisible);
  const onLost = e => {
    e.preventDefault();
    stop();
    hooks.lost?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  const scrollToX = t => {
    own = (t / LENGTH) * pageLength();
    acc = own;
    scrollTo(0, own);
  };

  /* If nobody scrolls, keep sinking, slowly. Never against the reader, and never past a place they are reading. */
  const drifting = (now, dt) => {
    acc = abs(acc - scrollY) > 3 ? scrollY : acc;
    if (!drift || still || direction < 0 || now - lastInput < 1700 || now - born < 3200 || blocked()) return;
    if (document.activeElement?.closest?.('[data-stop]')) return;
    const { i, g, h } = locate(target());
    if (i > 6 || (i === 0 && g === 0 && now - lastInput < 5000) || (i > 0 && g === 0 && h > 0.42)) return;
    acc += (pageLength() / LENGTH) * dt * ss(1700, 4200, now - lastInput) * (i === 6 ? 0.34 : g === 0 ? 0.05 : 0.085);
    own = acc;
    scrollTo(0, acc);
  };

  /* ---------- one frame ---------- */
  const landing = (now, dt) => {
    drifting(now, dt);
    const to = target(), d = to - x;
    let lit = 1;
    if (still) {
      // calm version: still pictures that cross through black
      const { i, g } = locate(to), want = middle(g > 0.5 ? i + 1 : i);
      if (abs(want - x) > 0.001) {
        lit = 0;
        if (fade < 0.03) x = want;
      }
    } else if (jump || abs(d) > 7) {
      lit = 0;
      if (fade < 0.03) {
        x = to;
        v = 0;
        jump = false;
      }
    } else {
      const o = 3.4, lim = max(1.5, abs(d) * 1.1);
      v = clamp(v + (o * o * d - 2 * o * v) * dt, -lim, lim);
      x = clamp(x + v * dt, 0, LENGTH);
    }
    const L = locate(x);
    vt += dt * (0.02 + 0.98 * (L.i === 0 ? 1 - ss(0, 0.45, L.g) : L.i > 6 ? 1 : 0));
    if (x <= 0.02) inside = 0;
    else if (x > AT[0][1] && x < AT[7][0] && !blocked()) inside += dt;
    const F = landingFrame(x, engine.wide, still);
    F.line.vt = vt;
    if (L.i === 0) F.line.voice *= still ? 1 : clamp((now - born - 500) / 2300);
    F.top = L.i === 0 || L.i > 6 ? 0 : 1;
    F.corner = hooks.corner && L.i > 0 ? 0.94 : 0;
    let on = '';
    if (lit) STOPS.forEach((s, k) => {
      if (x >= (k ? AT[k][0] - 0.1 : -1) && x <= (k === STOPS.length - 1 ? 1e9 : AT[k][1] + 0.07)) on = s;
    });
    if (on !== shown) {
      shown = on;
      hooks.words?.(on, { inside });
    }
    hooks.clock?.(x);
    return [F, lit];
  };

  const page = dt => {
    let F;
    if (goal && !still) {
      tween = min(1, tween + dt / tweenTime);
      const e = tween < 0.5 ? 2 * tween * tween : 1 - (-2 * tween + 2) ** 2 / 2;
      F = fall(here, goal, e, engine.wide, [here.y, goal.y, 1e4, 1e4, 1e4, 1e4], undefined, 0.6);
      F.motes *= 0.7;
      if (tween >= 1) settle();
    }
    if (!F) {
      F = hold(here, 0, engine.wide);
      if (here.name === 'slab') {
        learnt = still ? 1.1 : learnt + (1.1 - learnt) * (1 - exp(-dt * 0.55));
        F.grow = learnt;
      }
    }
    // the reading side stays dark the whole time, falls included
    F.top = 1;
    F.reach = 0.08;
    F.z.high = 0.12;
    const from = goal ? here.z : F.A.z, to = goal ? goal.z : F.B.z, k = ss(0.2, 0.8, F.m);
    F.z.sc = 1;
    F.z.off = [mix(from.off[0], to.off[0], k) + 0.06, mix(from.off[1], to.off[1], k)];
    F.z.poff = from.poff.map((v, j) => mix(v, to.poff[j], k) + (j ? 0.08 : 0));
    return [F, 1 - dim];
  };
  const settle = () => {
    here = place(goal.name);
    learnt = 0; // a fall arrives with it half formed
    goal = null;
    camY = NaN;
    after?.();
    after = null;
  };

  const tick = now => {
    raf = requestAnimationFrame(tick);
    const real = now - then, dt = min(0.05, real / 1000 || 0.016);
    then = now;
    if (!mode || !here && mode === 'page') return;
    if (!born) born = now;
    const [F, lit] = mode === 'landing' ? landing(now, dt) : page(dt);
    fade += (lit - fade) * (1 - exp(-dt * (lit < fade ? 9 : now - born < 4000 ? 1.6 : 4)));
    // nothing to see and nothing moving: stop drawing until something changes
    if (mode === 'page' && lit < 0.004 && fade < 0.004) {
      cancelAnimationFrame(raf);
      raf = 0;
      asleep = true;
      canvas.style.visibility = 'hidden';
      return;
    }
    px += (pxt - px) * (1 - exp(-dt * 1.6));
    py += (pyt - py) * (1 - exp(-dt * 1.6));
    flow += dt * 0.35;
    if (Number.isNaN(camY)) camY = F.cam[1];
    vy += ((still || abs(F.cam[1] - camY) > 60 ? 0 : clamp((F.cam[1] - camY) / dt, -150, 150)) - vy) * (1 - exp(-dt * 7));
    camY = F.cam[1];
    F.time = still ? 0 : now / 1000;
    if (!still) {
      const b = F.hush ? 0 : 1, onLine = F.i === 0 || (F.i > 6 && F.i < 10) ? 0 : 1, t = F.time;
      F.cam = [F.cam[0] + (sin(t * 0.13) * 0.5 + px * 1.1) * b, F.cam[1] + (sin(t * 0.17 + 1) * 0.35 - py * 0.6) * b * onLine, F.cam[2]];
    }
    F.still = still;
    F.vy = vy;
    F.fade = fade;
    F.flow = F.calm ? flow : 0;
    F.off = engine.wide ? F.z.off : F.z.poff;
    engine.render(F);
    last = F;
    sound?.follow(F, vy, now);
    if (now - born > 2500) engine.pace(real);
  };
  let last = null;
  const wake = () => {
    if (raf || document.hidden) return;
    asleep = false;
    canvas.style.visibility = '';
    then = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  onResize();

  return {
    engine, still, LENGTH,
    /** The landing page is on screen; its scroll is the depth. */
    landing(at = 0) {
      const from = mode;
      mode = 'landing';
      goal = null;
      shown = null;
      x = at;
      v = 0;
      if (from) fade = min(fade, at > AT[0][1] ? fade : 0);
      born = at > AT[0][1] ? performance.now() - 4000 : 0;
      direction = 1;
      dim = 0;
      scrollToX(at);
      touch();
      wake();
    },
    /** Hold a form still, falling to it from wherever we are. below: is it later in the gap? */
    go(name, { below = true, time = 1.9, onArrive } = {}) {
      if (mode === 'landing') {
        const { i, g } = locate(x), names = { 1: 'wave', 2: 'slab', 3: 'steps', 4: 'cells', 5: 'years', 6: 'floor' };
        here = place(names[g > 0.5 ? i + 1 : i] || 'wave');
        if (!names[i] || g > 0) fade = 0;
        if (!names[i]) here = place(name);
      }
      mode = 'page';
      shown = null;
      after = onArrive || null;
      camY = NaN;
      if (goal) here = place(tween > 0.5 ? goal.name : here.name);
      if (!here || still) {
        if (here?.name !== name) {
          fade = 0;
          learnt = -1.3;
        }
        here = place(name);
      }
      goal = null;
      if (here.name !== name) {
        goal = place(name, below ? -130 : 130);
        tween = 0;
        tweenTime = time;
      } else {
        after?.();
        after = null;
      }
      wake();
    },
    /** Swap the form without a fall. Only while the picture is dark. */
    place(name) {
      goal = null;
      after = null;
      if (here?.name !== name) learnt = 0;
      here = place(name);
      camY = NaN;
    },
    get showing() { return goal ? goal.name : here?.name; },
    /** 0 shows the form, 1 hides it (and stops drawing). */
    dim(k) {
      dim = clamp(k);
      if (dim < 0.99 && asleep) wake();
    },
    /** Cut straight to a stop on the landing page. */
    cut(i) {
      direction = 1;
      touch();
      jump = true;
      own = (middle(i) / LENGTH) * pageLength();
      scrollTo(0, own);
    },
    pauseWhen(fn) { blocked = fn; },
    get drifting() { return drift; },
    set drifting(on) {
      drift = on;
      if (on) direction = 1;
    },
    toggleSound() {
      sound ||= createSound();
      return sound.toggle();
    },
    get x() { return x; },
    get inside() { return inside; },
    destroy() {
      stop();
      inputs.forEach(e => removeEventListener(e, touch));
      removeEventListener('scroll', onScroll);
      removeEventListener('pointermove', onMove);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextlost', onLost);
    },
    /* for testing */
    debug: {
      set(t) {
        x = t;
        v = 0;
        vy = 0;
        fade = 1;
        camY = NaN;
        born = performance.now() - 6000;
        lastInput = performance.now() + 1e7;
        scrollToX(t);
      },
      cost(speed) {
        if (!last) return 0;
        if (speed !== undefined) last.vy = speed;
        engine.sync();
        const t = performance.now();
        for (let i = 0; i < 12; i++) engine.render(last);
        engine.sync();
        return (performance.now() - t) / 12;
      },
      speed(s) { vy = s; },
      arrive() { if (goal) settle(); fade = 1; },
      get tween() { return tween; },
    },
  };
}
