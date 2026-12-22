import { createRenderer } from './gl';
import { AGREEING, HALL_END, MIRRORS, REFLECTIONS, STOPS, kindOf, stopIndex } from './scenes';

const { sin, cos, min, max, abs, floor, round, hypot, exp, random } = Math;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub = (a, b) => add(a, b, -1);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => {
  const l = hypot(...a) || 1;
  return a.map(v => v / l);
};
// Springs run in small steps, so a slow frame never turns into slow motion.
const steps = (dt, move) => {
  const n = Math.ceil(dt / 0.02);
  for (let i = 0; i < n; i++) move(dt / n);
};
const basis = d => {
  const right = norm(cross([0, 1, 0], d));
  return [right, cross(d, right)];
};

const at = Object.fromEntries(STOPS.map(s => [s.id, stopIndex(s.id)]));
const EYE_OPENS = at.void + 0.56;
const JOURNEY_KEYS = STOPS.filter(s => s.project).map(s => s.id);
const PAGE_MIRROR = { c: [3.82, 1.95, 15], n: [-1, 0, 0], r: 1.35 };

// Which second of each loop to hold when motion is reduced.
const STILL = { slm: 9.5, course: 10.5, voice: 6.4, altium: 11, scholar: 6, invoice: 11, island: 6.6 };

/** Camera for a stop value: walking down the hall, then turning to face a mirror. */
const pose = (u, aspect) => {
  const i = min(STOPS.length - 1, floor(u));
  const f = u - i;
  const a = STOPS[i];
  const b = STOPS[min(STOPS.length - 1, i + 1)];
  const wide = aspect > 1;
  const view = s => {
    const d = norm(sub(s.at, s.pos));
    let foc = s.foc || 1.5;
    if (s.m && !s.foc) {
      const size = wide ? s.size * min(1, aspect / 1.45) : min(s.size, aspect * (s.side ? 0.84 : 0.8));
      foc = (size * hypot(...sub(MIRRORS[s.m].c, s.pos))) / MIRRORS[s.m].r;
    } else if (!wide) foc *= 0.72;
    const sh = !s.side ? [0, 0] : wide ? [-s.side * aspect * (s.m ? 0.36 : 0.42), 0] : [0, s.m ? 0.34 : 0.22];
    return { d, foc, sh };
  };
  const A = view(a);
  const B = view(b);
  if (b.lit && !a.lit) {
    // through the pupil: a cut, hidden in the black
    return f < 0.5
      ? { ...A, pos: a.pos, i, f, a, b }
      : { ...B, pos: add(b.pos, [0, 0, -3.2 * (1 - smooth(0.5, 1, f))]), sh: B.sh.map(v => v * smooth(0.62, 1, f)), i, f, a, b };
  }
  const e = smooth(0, 1, f);
  let pos = mix(a.pos, b.pos, e);
  const walk = b.m === 'last' ? 0 : smooth(0, 0.42, f) * (1 - smooth(0.58, 1, f));
  const d = norm(mix(mix(A.d, B.d, smooth(0.42, 0.58, f)), [0, -0.012, 1], walk));
  // step round the mirror that stands in the way
  if (a.id === 'behind' || b.id === 'behind') pos = add(pos, [-2.5 * exp(-(((pos[2] - 55) / 2.6) ** 2)), 0, 0]);
  return {
    pos,
    d,
    walk,
    foc: lerp(lerp(A.foc, B.foc, e), wide ? 1.5 : 1.1, walk * 0.9),
    sh: [0, 1].map(k => lerp(lerp(A.sh[k], B.sh[k], e), 0, walk * 0.8)),
    i, f, a, b,
  };
};

const pack = list => {
  const M = new Float32Array(36);
  const N = new Float32Array(36);
  list.forEach((m, i) => {
    M.set([...m.c, m.r], i * 4);
    N.set([...m.n, m.k], i * 4);
  });
  return { uM: M, uMn: N, uN: list.length };
};

export const createEngine = (canvas, { calm = false } = {}) => {
  const renderer = createRenderer(canvas);
  if (!renderer) return null;

  let scene = null;
  let raf = 0;
  let then = 0;
  let T = calm ? 7 : 0;
  let quality = 1;
  let veil = 1;
  let lost = false;
  const pointer = { x: 0, y: 0, seen: false };
  const stats = { ms: 0, frames: 0 };

  // carried between scenes, so stepping through a mirror is one movement
  let u = 0;
  let speed = 0;
  let jumping = false;
  let open = 0;
  let openSpeed = 0;
  let opening = null; // { side: 'panel' | 'through', done }
  let lamp = null;
  let lampSpeed = [0, 0, 0];
  let trail = [];
  let leaving = 0;
  let gaze = [0, 0];
  let drift = [0, 0];
  let driftAt = 0;
  let blink = 9;
  let view = null;
  let shown = null; // reflection on a page mirror
  let glass = 1;
  let last = '';

  const aspect = () => canvas.clientWidth / max(1, canvas.clientHeight);
  const pointerUv = asp => [((pointer.x / canvas.clientWidth) * 2 - 1) * asp, 1 - (pointer.y / canvas.clientHeight) * 2];
  const rayFrom = (v, x, y) => norm([0, 1, 2].map(k => v.d[k] * v.foc + v.r[k] * (x - v.sh[0]) + v.up[k] * (y - v.sh[1])));

  const moveOpen = dt => {
    const goal = opening ? 1 : 0;
    if (calm) open = goal;
    else {
      const k = opening?.through ? 20 : 26;
      steps(dt, h => {
        openSpeed += ((goal - open) * k - openSpeed * 9.6) * h;
        open = clamp(open + openSpeed * h);
      });
    }
    if (opening?.through && open > 0.93 && opening.done) {
      const { done } = opening;
      opening.done = null;
      done();
    }
  };

  // Into the glass: beside the words (a panel), or all the way through.
  const approach = (v, m, asp, through) => {
    if (open < 0.001) return v;
    const wide = asp > 1;
    const e = smooth(0, 1, open);
    const near = 2.35;
    const size = through ? hypot(asp, 1) * 1.12 : wide ? max(0.58 * asp, 1.25) : max(0.72, asp * 1.2);
    const sh = through ? [0, 0] : wide ? [asp * 0.5, 0] : [0, 0.62];
    return { ...v, pos: mix(v.pos, add(m.c, m.n, near), e), foc: lerp(v.foc, (size * near) / m.r, e), sh: mix(v.sh, sh, e) };
  };

  // The lamp is yours when you move, and drifts when you don't.
  const moveLamp = (v, rest, depth, asp, dt, now) => {
    const wide = asp > 1;
    const idle = calm ? 0 : 1;
    const uv = pointer.seen
      ? pointerUv(asp)
      : [
          (rest[0] + idle * (0.15 * sin(T * 0.62) + 0.05 * sin(T * 1.31))) * asp,
          rest[1] * (wide ? 1 : 0.8) + (wide ? 0 : 0.22) + idle * (0.12 * sin(T * 0.83 + 1) + 0.03 * cos(T * 1.7)),
        ];
    let want = add(v.pos, rayFrom(v, ...uv), depth * lerp(1, 0.35, open));
    want = [clamp(want[0], -3.6, 3.6), max(0.12, want[1]), want[2]];
    if (!lamp || calm || hypot(...sub(want, lamp)) > 14) {
      lamp = want;
      lampSpeed = [0, 0, 0];
      trail = [];
    } else {
      steps(dt, h => {
        lampSpeed = lampSpeed.map((s, k) => s + ((want[k] - lamp[k]) * 70 - s * 14) * h);
        lamp = add(lamp, lampSpeed, h);
      });
    }
    const past = trail.find(p => now - p.t <= 500) || { lamp, pos: v.pos };
    trail.push({ t: now, lamp: lamp.slice(), pos: v.pos.slice() });
    while (now - trail[0].t > 800) trail.shift();
    return { uv, past };
  };

  // Under the words the lamp sinks to an ember, so it never sits behind text.
  let ember = 1;
  const settleEmber = (v, asp, side, amount, dt) => {
    const [x, y] = lampUv(v).map((c, k) => c + v.sh[k]);
    const under = side
      ? asp > 1 ? smooth(0.02, -0.22, (x * -side) / asp) : smooth(-0.12, -0.32, y)
      : 1 - smooth(0.24, 0.42, hypot(x, y));
    ember = lerp(ember, 1 - 0.95 * under * amount, calm ? 1 : 1 - exp(-dt * 7));
    return ember;
  };
  const lampUv = v => {
    const l = sub(lamp, v.pos);
    const z = dot(l, v.d) / v.foc;
    return [dot(l, v.r) / z, dot(l, v.up) / z];
  };
  const breathe = v => {
    if (calm) return v;
    const still = 1 - open;
    return {
      ...v,
      pos: add(v.pos, [0.035 * sin(T * 0.31) * still, 0.022 * sin(T * 0.47), 0.04 * sin(T * 0.23) * still]),
      d: norm(add(v.d, [0.004 * sin(T * 0.29 + 1), 0.004 * sin(T * 0.37), 0])),
    };
  };
  const base = v => ({
    uRo: v.pos, uF: v.d, uR: v.r, uU: v.up, uFoc: v.foc, uShift: v.sh, uT: T,
    uLamp: lamp, uRoLag: v.pos, uLampLag: lamp, uLampAhead: lamp, uAheadI: 0, uRed: [0, -20, 0],
    uGaze: gaze, uLampUV: lampUv(v), uZE: HALL_END, uLit: 0, uPup: 1, uLid: 0, uZoom: 1, uReveal: 20, uEye: 0, uGlass: 1, uDeep: 0, uEmber: ember,
    uSpillP: [0, -9, 0], uSpillN: [0, 1, 0], uSpillC: [0, 0, 0], uSide: 1, uSideAmt: 0, uB: 5,
  });
  const spill = (m, k) => ({ uSpillP: add(m.c, m.n, 0.25), uSpillN: m.n, uSpillC: [0.9 * k, 0.96 * k, k] });

  /* ---------- the walk ---------- */
  const journey = (now, dt) => {
    const goal = scene.at();
    if (calm || jumping) {
      const to = calm ? round(goal) : goal;
      if (abs(to - u) > 0.01) {
        veil = max(0, veil - dt * 4);
        if (veil === 0) {
          u = to;
          speed = 0;
          lamp = null;
        }
      } else {
        jumping = false;
        veil = min(1, veil + dt * 3);
      }
    } else {
      const k = 5.2;
      steps(dt, h => {
        speed = clamp(speed + ((goal - u) * k * k - speed * 2 * k) * h, -1.7, 1.7);
        u = clamp(u + speed * h, 0, STOPS.length - 1);
      });
      veil = min(1, veil + dt * 2);
    }
    moveOpen(dt);

    const asp = aspect();
    const p = pose(u, asp);
    const near = u - p.i < 0.5 ? p.i : p.i + 1;
    const stop = STOPS[near];
    const off = abs(u - near);
    let v = breathe(p);
    if (stop.m) v = approach(v, MIRRORS[stop.m], asp, opening?.through ?? scene.through);
    [v.r, v.up] = basis(v.d);
    const { uv, past } = moveLamp(v, stop.lamp, lerp(stop.deep || (stop.m && stop.side ? 2.15 : 3.2), 5, p.walk || 0), asp, dt, now);
    view = v;
    settleEmber(v, asp, stop.side, smooth(0.5, 0.04, off) * (1 - open), dt);

    const lit = u > at.eye + 0.5 ? 1 : 0;
    let light = lerp(p.a.li, p.b.li, smooth(0.25, 0.85, p.f)) * 2.6 * (1 - open * 0.92);
    if (!calm && abs(u - at.lit) < 1) {
      const out = u < at.lit ? smooth(at.lit - 0.62, at.lit - 0.22, u) : 1 - smooth(at.lit + 0.2, at.lit + 0.6, u);
      const flicker = out > 0.05 && out < 0.95 ? 0.55 + 0.45 * sin(T * 47) * sin(T * 31) : 1;
      light = lerp(2.6, 0, out) * flicker;
    }
    light *= ember;

    // the lamp that has already gone on without you
    leaving = abs(u - at.ahead) < 0.2 ? leaving + dt : max(0, leaving - dt * 6);
    const gone = smooth(1.1, 5.2, calm ? 3.4 : leaving);

    // the eye
    const e = clamp(u - at.void);
    const eye = u > EYE_OPENS && u < at.eye + 0.5 ? 1 : 0;
    let lid = u < EYE_OPENS ? smooth(0.44, 0.55, e) : 1 - smooth(0.57, 0.76, e);
    if (eye) {
      blink -= dt;
      if (!calm && blink < 0) {
        lid = max(lid, -blink < 0.09 ? -blink / 0.09 : 1 - smooth(0.12, 0.42, -blink));
        if (blink < -0.45) blink = 4 + 5 * random();
      }
      if (T > driftAt) {
        driftAt = T + 0.8 + 2.6 * random();
        drift = [(random() - 0.5) * 0.06, (random() - 0.5) * 0.04];
      }
      const look = [clamp(uv[0] * 0.075, -0.1, 0.1), clamp(uv[1] * 0.055, -0.06, 0.06)];
      gaze = mix(gaze, calm ? look : add(look, drift), 1 - exp(-dt * 16));
    }
    const pass = u - at.eye;
    const reveal =
      pass > 0 && pass < 1
        ? pass < 0.5 ? (1 - smooth(0.46, 0.49, pass)) * 20 : smooth(0.52, 0.93, pass) * (hypot(asp, 1) + 0.15)
        : 20;

    const mirrors = (lit ? AGREEING : Object.values(MIRRORS))
      .filter(m => m.c[2] > v.pos[2] - 9)
      .sort((a, b) => abs(a.c[2] - v.pos[2]) - abs(b.c[2] - v.pos[2]))
      .slice(0, 9);

    let glow = {};
    if (!lit) {
      const g = STOPS.reduce((best, s, i) => ((s.project || s.id === 'lit') && abs(i - u) < abs(best - u) ? i : best), at.slm);
      const k = STOPS[g].id === 'lit' ? 2.6 * smooth(1, 0.2, abs(u - g)) : 0.42 * max(0, 1 - abs(u - g) / 1.1);
      glow = spill(MIRRORS[STOPS[g].m], k);
    }

    renderer.draw(JOURNEY_KEYS, {
      ...base(v),
      ...glow,
      ...pack(mirrors),
      uPT: calm ? (STILL[stop.id] ?? 5) : T,
      uLampI: light,
      uAheadI: light,
      uRoLag: past.pos,
      uLampLag: past.lamp,
      uLampAhead: add(lamp, [0.6 * gone, 0.15 * sin(gone * 3), 9.5 * gone * gone + 0.6 * gone]),
      uRed: [
        0.15 + 0.25 * sin(T * 0.17),
        1.9 + 0.06 * sin(T * 0.7),
        lerp(26, 41.5, smooth(at.behind - 0.5, at.behind + 0.5, u)) + (calm ? 0 : 0.5 * sin(T * 0.21)),
      ],
      uLampUV: eye ? uv : lampUv(v),
      uLit: lit,
      uZE: lit ? 400 : HALL_END,
      uPup: lerp(1, 0.42, smooth(0.1, 0.42, e)),
      uEye: eye,
      uLid: clamp(lid),
      uZoom: eye && pass > 0 ? exp(smooth(0, 0.47, pass) * 3.1) : 1,
      uReveal: reveal,
      uSide: -stop.side || 1,
      uSideAmt: stop.side ? smooth(0.5, 0.04, off) * (1 - open) : 0,
      uDeep: smooth(0.75, 0.2, abs(u - at.deep)),
      uB: abs(u - at.deep) < 0.55 ? 12 : 5,
    }, quality);

    scene.onFrame?.({
      stop: !opening && !jumping && off < (stop.id === 'eye' ? 0.07 : 0.085) ? near : -1,
      lit: lit && reveal > hypot(asp, 1) * 0.95,
      u,
      gaze: eye ? gaze : null,
    });
    canvas.style.opacity = veil;
  };

  /* ---------- one mirror, for the pages ---------- */
  const page = (now, dt) => {
    const gonePast = clamp(scene.progress ? scene.progress() : 0, 0, 1.2);
    const opacity = 1 - (aspect() > 1 ? smooth(0.3, 0.88, gonePast) : smooth(0.08, 0.5, gonePast));
    veil = min(1, veil + dt * 2.2);
    canvas.style.opacity = opacity * veil;
    if (opacity <= 0) return;
    if (scene.key !== shown) {
      glass = calm ? 0 : max(0, glass - dt * 5);
      if (glass === 0) shown = scene.key;
    } else glass = min(1, glass + dt * (calm ? 60 : 2.6));
    moveOpen(dt);

    const asp = aspect();
    const wide = asp > 1;
    const empty = shown === 'void';
    const m = { ...PAGE_MIRROR, k: empty ? 6 : kindOf(shown) };
    const { size = 0.74, shift = 0.42, rise = 0, phoneSize = 0.9, phoneRise = 0.4 } = scene.frame || {};
    const at_ = add(m.c, [0, -0.06, 0]);
    let v = {
      pos: add(at_, m.n, 4.5),
      d: [1, 0, 0],
      foc: ((wide ? size * min(1, asp / 1.5) : min(0.56, asp * phoneSize)) * 4.5) / m.r,
      sh: wide ? [asp * shift, rise + gonePast * 2] : [0, phoneRise + gonePast * 2],
    };
    v = approach(breathe(v), m, asp, true);
    [v.r, v.up] = basis(v.d);
    moveLamp(v, wide ? [0.12, 0.6] : [-0.55, 0.62], 2.15, asp, dt, now);
    settleEmber(v, asp, -1, (wide ? 1 : 0) * (1 - open), dt);
    view = { ...v, mirror: m };

    const time = calm ? (STILL[shown] ?? 5) : T;
    renderer.draw(empty ? [] : scene.keys || [shown], {
      ...base(v),
      ...spill(m, 0.42 * glass),
      ...pack([m]),
      uPT: time,
      uLampI: (empty ? 3 : 1.9) * (1 - open) * (0.35 + 0.65 * ember),
      uGlass: glass,
      uSide: 1,
      uSideAmt: 1 - open,
      uB: 4,
    }, quality);
  };

  /* ---------- the clock ---------- */
  let sum = 0;
  let count = 0;
  let rest = 0;
  // Fewer pixels when frames run late, more when there is room.
  const adapt = ms => {
    if (ms > 120) return;
    sum += ms;
    if (++count < 40) return;
    const mean = sum / count;
    sum = count = 0;
    stats.ms = mean;
    if (rest-- > 0) return;
    if (mean > 19 && quality > 0.45) {
      quality = max(0.45, quality * (mean > 28 ? 0.75 : 0.86));
      rest = 2;
    } else if (mean < 17.2 && quality < 1) {
      quality = min(1, quality * 1.08);
      rest = 6;
    }
  };
  const tick = now => {
    raf = requestAnimationFrame(tick);
    let ms = now - then;
    then = now;
    if (ms > 250 || ms <= 0) ms = 16;
    const dt = min(0.12, ms / 1000);
    if (!calm) T += dt;
    adapt(ms);
    if (calm) {
      // nothing moves by itself, so only draw when something changed
      const now_ = [scene.key, scene.at?.(), scene.progress?.(), pointer.x, pointer.y, canvas.clientWidth, canvas.clientHeight, !!opening, veil, glass, open, u, shown].join();
      if (now_ === last) return;
      last = now_;
    }
    stats.frames++;
    try {
      (scene.type === 'journey' ? journey : page)(now, dt);
    } catch (error) {
      console.error(error);
      fail();
    }
  };
  const run = () => {
    if (scene && !raf && !document.hidden && !lost) {
      then = performance.now();
      last = '';
      raf = requestAnimationFrame(tick);
    }
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  let onFail = null;
  const fail = () => {
    lost = true;
    pause();
    canvas.style.opacity = 0;
    onFail?.();
  };

  let letGo = 0;
  const onMove = e => {
    clearTimeout(letGo);
    // a finger only borrows the lamp
    if (e.pointerType === 'touch') letGo = setTimeout(() => (pointer.seen = false), 1600);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
  };
  const onLeave = () => (pointer.seen = false);
  const onVisible = () => (document.hidden ? pause() : run());
  const onLost = e => {
    e.preventDefault();
    fail();
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisible);
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    stats,
    gl: renderer.gl,
    get u() { return u; },
    get open() { return open; },
    get quality() { return quality; },
    size: renderer.size,
    failed: () => lost,
    set onFail(fn) { onFail = fn; },
    show(next) {
      const before = scene;
      scene = next;
      opening = null;
      jumping = false;
      if (!next) {
        pause();
        canvas.style.opacity = 0;
        return;
      }
      const browsing = next.keys && next.keys === before?.keys;
      if (!browsing) {
        const arriving = open > 0.9 && next.type === 'page';
        lamp = null;
        if (!arriving) {
          veil = 0;
          open = openSpeed = 0;
        }
        if (next.type === 'journey') {
          u = next.at();
          speed = 0;
        } else {
          shown = next.key;
          glass = 1;
        }
      }
      run();
    },
    /** Step into the mirror in front of you. */
    enter(through = true) {
      const outOfSight = !scene || (scene.progress?.() ?? 0) > 0.4;
      if (through && (calm || lost || document.hidden || outOfSight)) return Promise.resolve();
      return new Promise(done => {
        opening = { through, done };
      });
    },
    leave() { opening = null; },
    jump() { jumping = true; },
    /** The project whose mirror you are standing at, if any. */
    get facing() {
      const stop = STOPS[round(u)];
      return abs(u - round(u)) < 0.085 && stop.project ? stop.id : null;
    },
    /** Is this point on the glass of the mirror we have stopped at? */
    onGlass(x, y) {
      if (!view || !scene || open > 0.05) return false;
      const near = round(u);
      const m = scene.type === 'page' ? view.mirror : abs(u - near) < 0.085 && STOPS[near].project && MIRRORS[STOPS[near].m];
      if (!m) return false;
      const asp = aspect();
      const d = rayFrom(view, ((x / canvas.clientWidth) * 2 - 1) * asp, 1 - (y / canvas.clientHeight) * 2);
      const t = dot(sub(m.c, view.pos), m.n) / dot(d, m.n);
      return t > 0 && hypot(...sub(add(view.pos, d, t), m.c)) < m.r;
    },
    warm: () => renderer.warm(JOURNEY_KEYS),
    dispose() {
      pause();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextlost', onLost);
    },
  };
};

export { REFLECTIONS };
