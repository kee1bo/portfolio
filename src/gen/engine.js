import { SCENES, FINISH } from './shader.js';
import { crow, heading, wingbeat } from './crow.js';
import { WORDS, END, STOPS } from './stops.js';
const { min, max, abs, exp, PI, sqrt, sin, cos, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };


/**
 * Draws the world behind the whole site on one canvas.
 *  - landing(at): the page's scroll position is the journey
 *  - go(form): one eye and its power, for every other page
 * hooks: words(id) when the words on the landing page change, lost() if the graphics go away
 */
export function createGen(canvas, hooks = {}) {
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) return null;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode = '', shown = { pat: 0, eff: 0 }, coming = shown, turning = 1, hop = 0, fade = 0, dark = 0, said = null, raf = 0;
const best = matchMedia('(pointer:coarse)').matches ? 0.75 : 1;
let scale = best, calm = 0, raises = 0, avg = 16, wait = 0, x = 0, then = 0, born = 0, lx = 0, ly = 0, tx = 0, ty = 0, forced = null;

// the camera in the hall: [time, x, y, z, yaw, pitch, roll, lens, how far the subject sits aside]
const at = c => (c + 6) * 2.5; // the first six columns belong to the way in
const look = (t, col, roll, y, side) => [[t, 0.45 * side, y, at(col) - 0.25, 1.46 * side, 0, roll, 1.3, side], [t + 0.85, 0.62 * side, y * 0.4, at(col) + 0.05, 1.56 * side, 0, roll * 0.4, 1.3, side]];
const PATH = [
  [4.35, 0, 0.75, 11.1, 0, 0, 0, 1.15, 0], ...look(4.95, 2, -0.1, -0.25, 1),
  [6.0, 0, 1.5, at(3.9), 0, -0.3, 0.36, 0.8, 0], ...look(6.4, 6, 0.09, 0.3, -1),
  [7.45, 0, -1.1, at(7.9), 0, 0.3, -0.38, 0.72, 0], ...look(7.85, 10, -0.08, -0.2, 1),
  [8.9, 0, 2.2, at(11.9), 0, -0.44, 0.5, 0.8, 0], ...look(9.3, 14, 0.07, 0.25, -1),
  [10.75, 0, 0.35, at(16), 0, 0.02, -0.12, 0.95, 0], [11.7, 0, 0.45, at(17), 0, 0.03, 0.1, 0.82, 0],
  [12.6, 0, 0.5, at(19), 0, 0.03, PI, 0.74, 0], [13.6, 0, 0.5, at(21), 0, 0.03, PI * 1.03, 0.62, 0], [15, 0, 0.5, at(23), 0, 0.03, PI * 1.08, 0.55, 0],
];
const along = t => {
  for (let i = 1; i < PATH.length; i++)
    if (t < PATH[i][0]) {
      const a = PATH[i - 1], b = PATH[i], e = ss(a[0], b[0], t);
      return a.slice(1).map((v, j) => mix(v, b[j + 1], e));
    }
  return PATH.at(-1).slice(1);
};

/** Everything the picture needs to know at one point of the journey. */
function frame(t, clock, wide) {
  const f = { A: 0, B: 0, mix: 0, zoom: 1, open: 1, spin: clock * 0.12, red: 1, watch: 0, flood: 0, brk: 0, scrim: 0, alarm: 0, cam: [0, 0, 0], ang: [0, 0, 0, 1], off: [0, 0], near: [0, 0, 1], side: 1, perch: wide ? [0.7, -0.52] : [0.08, 0.32] };
  const aside = k => { f.off = wide ? [0.62 * k, 0.02 * abs(k)] : [0, 0.42 * abs(k)]; }, near = wide ? 0.86 : 0.58;
  if (t < 2.45) {
    // into the eye, and the eye inside it, and the one inside that
    const g = ss(0.45, 2.5, t);
    f.zoom = near * exp(g * 6.1);
    f.spin += g * 7;
    aside(1 - ss(0.35, 1, t));
    f.B = 1;
    f.mix = ss(1.75, 2.5, t);
  }
  if (t >= 1.7 && t < 4.35) {
    const g = ss(1.7, 3.3, t), h = ss(3.25, 4.35, t);
    f.cam = [mix(-3.2, 0, g), mix(mix(7.5, 1, g), 0.75, h), mix(-7, -1, g) + h * 12.1];
    f.ang = [mix(0.42, 0.04, g) * (1 - h), mix(-0.55, 0.06, g) * (1 - h), mix(-0.55, 0.05, g) * (1 - h), mix(0.8, 1.15, g)];
    if (t >= 2.45) { f.A = 1; f.B = 2; f.mix = ss(3.95, 4.5, t); }
  }
  if (t >= 4.35) {
    const [x, y, z, yaw, pitch, roll, lens, off] = along(t);
    f.cam = [x, y, z];
    f.ang = [yaw, pitch, roll, wide ? lens : lens * 0.8];
    f.scrim = ss(0.45, 0.95, abs(off));
    f.side = off < 0 ? -1 : 1;
    aside(off);
    f.A = t < 4.5 ? 1 : 2;
    f.B = 2;
    f.mix = t < 4.5 ? ss(3.95, 4.5, t) : 0;
    f.watch = f.alarm = ss(10.05, 11.3, t);
    f.spin += ss(10, 14, t) * 9;
    f.flood = ss(12.05, 13, t);
    f.brk = ss(13.55, 14.75, t);
  }
  if (t >= 14.75) Object.assign(f, { A: 3, B: 3, mix: 0, brk: 0, flood: 0, alarm: 0, scrim: wide ? 0 : ss(15.3, 15.7, t) * (1 - ss(17.1, 17.4, t)), watch: 0, cam: [0, 0, 0], ang: [0, 0, 0, 1.4], off: [0, 0] });
  if (t >= 17.5) {
    // out of the same eye, which has let go
    const g = ss(17.5, 18.9, t);
    f.B = 0;
    f.mix = ss(17.72, 18.15, t);
    f.zoom = near * exp((1 - g) * 4.8);
    f.red = 1 - ss(17.9, 18.8, t);
    f.spin = -g * 4;
    f.open = 1 - ss(18.75, 19.4, t);
    aside(ss(18.2, 18.95, t));
    if (f.mix >= 1) { f.A = 0; f.mix = 0; }
  }
  return f;
}

/* ---- the crow ---- */
const SITS = [[4.75, 5.62, 2], [6.2, 7.07, 6], [7.65, 8.52, 10], [9.1, 9.97, 14]];
const perch = col => [col % 8 === 2 ? 2.95 : -2.95, 0.8, at(col) + 1.19], BURST = 12.1, QUIET = 14.72;
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), size3 = v => Math.hypot(...v);
const turn = (x, y, a) => [x * cos(a) + y * sin(a), -x * sin(a) + y * cos(a)];
/** A point ahead of the camera: right, up, forward. */
const ahead = (f, [r, up, z]) => {
  let y, x;
  [r, up] = turn(r, up, f.ang[2] * 0.35);
  [y, z] = turn(up, z, f.ang[1]);
  [x, z] = turn(r, z, f.ang[0]);
  return add(f.cam, [x, y, z]);
};
const forward = f => ahead({ ...f, cam: [0, 0, 0] }, [0, 0, 1]);

/** Where the crow wants to be: a place to sit, or a loose circle in the air in front of you. */
function wish(t, clock, f, wide) {
  if (mode === 'page') {
    const p = [((f.perch[0] - f.off[0]) * 3) / f.ang[3], ((f.perch[1] - f.off[1]) * 3) / f.ang[3], 3], s = wide ? 1.15 : 0.72;
    return clock < hop ? { p: add(p, [0.5 * sin(clock * 2.2), 0.45 + 0.15 * sin(clock * 3), 0.7]), s } : { p, sit: true, yaw: -PI / 2 - 0.42, s };
  }
  if (t >= QUIET) return { p: [(f.perch[0] * 3) / f.ang[3], (f.perch[1] * 3) / f.ang[3], 3], sit: true, yaw: -PI / 2 - 0.42, s: wide ? 2.05 : 1.3 };
  for (const [a, b, col] of SITS) if (t >= a && t <= b) return { p: perch(col), sit: true, yaw: col % 8 === 2 ? 0.5 : -0.5, s: 0.92 };
  if (t > 10.9) return { p: add(f.cam, [0.25 * sin(clock * 0.9), 0.86 + 0.1 * sin(clock * 1.7), 3.5]), s: 0.92, face: true };
  const c = clock * 0.75;
  return { p: ahead(f, [0.75 * sin(c) - 0.95 * (1 - ss(3.2, 4, t)), 0.16 + 0.24 * sin(c * 2 + 0.6) + 0.55 * (1 - ss(3.2, 4, t)), mix(4.4, 3.2, ss(2, 4, t)) + 0.35 * cos(c)]), s: 0.92 };
}

// The bird has weight: it is steered, it is never placed.
const B = { p: null, v: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fold: 0, phase: 0, effort: 1, flare: 0, down: 0, downV: 0, head: 0, headTo: 0, nod: 0, nodTo: 0, next: 0, was: null, quiet: '' };
const toward = (a, b, rate, dt) => a + (b - a) * (1 - exp(-dt * rate));
const angle = (a, b) => a + (((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI;
function live(t, clock, dt, f, wide) {
  const w = wish(t, clock, f, wide), quiet = t >= QUIET ? mode : '';
  if (!B.p || quiet !== B.quiet || still) {
    B.p = still ? w.p : quiet ? [-5, 3.2, 11] : add(w.p, [0, 1.2, 3]);
    B.v = quiet ? [2, -0.5, -3] : [0, 0, 0];
    B.fold = still && w.sit ? 1 : 0;
    B.quiet = quiet;
  }
  // in the air it keeps pace with you; coming in to land it lets you catch up
  if (B.cam && !w.sit) { const moved = add(f.cam, B.cam, -1); if (size3(moved) < 6) B.p = add(B.p, moved, 0.88); }
  B.cam = f.cam;
  const gap = add(w.p, B.p, -1), far = size3(gap);
  if (far > 16) B.p = add(w.p, gap, -8 / far); // a long jump through the menu
  const landed = w.sit && far < 0.07 && B.fold > 0.02 || w.sit && far < 0.035;
  // steering: a spring towards the wish, softer when far away
  const k = w.sit ? 26 : 15, damp = w.sit ? 9.2 : 6.4, pull = add(gap.map(g => g * k * min(1, 2.6 / max(0.4, far)) ), B.v, -damp);
  const before = B.v;
  B.v = add(B.v, pull, dt);
  B.p = landed ? add(B.p, gap, 1 - exp(-dt * 18)) : add(B.p, B.v, dt);
  if (landed) { if (B.fold < 0.03) B.downV = 5; B.v = [0, 0, 0]; }
  const near = w.sit && !landed ? ss(2.4, 0.5, far) * 1 : 0;
  B.flare = toward(B.flare, w.sit && !landed ? 1 - ss(0.5, 2.4, far) : 0, 9, dt);
  B.fold = clamp(B.fold + (landed ? 2.6 : -4.5) * dt);
  B.downV += (-B.down * 150 - B.downV * 13) * dt; // knees
  B.down += B.downV * dt;
  // through the air: its own speed, plus the wind it is always flying into
  const wind = w.face ? [0, 0, -1.6] : forward(f).map(q => q * 2.1), air = add(B.v, wind), speed = size3(air), acc = add(B.v, before, -1).map(q => q / max(dt, 0.004));
  const [hy, hp] = heading(air), want = landed ? w.yaw : near > 0 ? angle(hy, w.yaw) * near + hy * (1 - near) : hy, old = B.yaw;
  B.yaw = angle(want, B.yaw) + (want - angle(want, B.yaw)) * (1 - exp(-dt * (landed ? 7 : 6)));
  const rate = (angle(old, B.yaw) - old) / max(dt, 0.004);
  B.roll = toward(B.roll, landed ? 0 : clamp(-rate * 0.42, -1.05, 1.05), 7, dt);
  const slow = 1 - ss(0.8, 3.2, speed);
  B.pitch = toward(B.pitch, clamp(hp * 0.75 + slow * 0.35 + B.flare * 0.75, -0.75, 1.05), 8, dt);
  // how hard it must work: climbing, braking and slow flight are expensive; otherwise it rests in a glide
  const work = 0.42 + max(0, B.v[1]) * 0.3 + max(0, acc[1]) * 0.03 + slow * 0.4 + B.flare * 0.5, rest = sin(clock * 0.83) + 0.6 * sin(clock * 1.91 + 1) > 0.75 && work < 0.62;
  B.effort = toward(B.effort, rest ? 0.02 : clamp(work, 0.35, 1), rest ? 5 : 9, dt);
  B.phase += dt * (2.5 + 1.5 * B.effort) * (B.effort < 0.12 ? 0.25 : 1);
  // a crow's head moves in quick, separate glances
  if (clock > B.next) {
    B.next = clock + 0.5 + 1.9 * Math.random();
    B.headTo = landed ? [0.15, -0.35, 0.7, 0.3, -0.1][(Math.random() * 5) | 0] : 0.25 * (Math.random() - 0.5);
    B.nodTo = landed ? 0.35 * (Math.random() - 0.45) : 0;
  }
  B.head = toward(B.head, still ? 0.2 : B.headTo, 22, dt);
  B.nod = toward(B.nod, still ? 0 : B.nodTo, 22, dt);
  const beat = wingbeat(B.phase, still ? 0 : B.effort), breath = landed ? 0.012 * sin(clock * 3.2) : 0;
  return {
    p: add(B.p, [0, (beat.heave * 0.055 * (1 - B.fold) + breath) * w.s, 0]), s: w.s, yaw: B.yaw, pitch: B.pitch + beat.heave * 0.05, roll: B.roll, fold: B.fold * B.fold * (3 - 2 * B.fold),
    ...beat, fan: clamp(0.25 + B.flare + slow * 0.4 + abs(B.roll) * 0.3), tail: landed ? 0.05 * sin(clock * 2.1) : -0.15 * B.pitch, legs: B.flare, crouch: clamp(B.down * 6, -0.4, 1),
    look: B.head - lx * 0.12, lookUp: B.nod + ly * 0.12, main: 1,
  };
}
const rnd = (i, k) => { const q = sin(i * 91.7 + k * 47.3) * 43758.5; return q - Math.floor(q); };

/** Every bird on screen now, and the pose of each. */
function birds(t, clock, dt, f, wide) {
  if (t < 2 || t > 18.15 || (t > 13.8 && t < QUIET)) return (B.p = null, []);
  if (t <= BURST || t >= QUIET) return [live(t, clock, dt, f, wide)];
  // one crow becomes all of them
  const g = (t - BURST) / 1.6, list = [], from = [0, 0.86, 3.5];
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4 + rnd(i, 1), r = 1.5 + 1.9 * rnd(i, 2), speed = 0.75 + 0.6 * rnd(i, 3);
    const spot = q => { const k = ss(-0.25, 1.05, q * speed) - ss(-0.25, 1.05, 0); return [from[0] + cos(a + k * 1.3) * r * k * 1.5, from[1] + sin(a + k * 1.3) * r * k * 0.95, from[2] + (i ? 1.5 + 7 * rnd(i, 7) : 0) * ss(-0.1, 0.12, q) - 8.5 * k * k]; };
    const p = spot(g), v = add(spot(g + 0.02), spot(g - 0.02), -1), [yaw, pitch] = heading(add(v, [0, 0, -0.05]));
    const sway = [0.09 * sin(clock * 1.7 + i), 0.08 * sin(clock * 2.3 + i * 2), 0];
    list.push({ p: add(add(f.cam, p), sway), s: 0.8 + 0.45 * rnd(i, 5), yaw, pitch: pitch * 0.7 + 0.12, roll: clamp(-sin(a) * 0.5 * cos(a + g) + 0.25 * sin(clock * 1.3 + i), -1, 1), ...wingbeat(clock * (2.9 + 1.3 * rnd(i, 6)) + rnd(i, 8), i % 5 === 0 ? 0.35 : 0.75 + 0.25 * rnd(i, 9)), fan: 0.35, main: i === 0 ? 1 : 0, fine: i === 0 });
  }
  return list;
}

// Programs compile in the background; nothing here waits for them.
const parallel = gl.getExtension('KHR_parallel_shader_compile');
const build = (vs, fs) => {
  const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([kind, src]) => {
    const o = gl.createShader(kind);
    gl.shaderSource(o, src);
    gl.compileShader(o);
    gl.attachShader(p, o);
    return o;
  });
  gl.linkProgram(p);
  const loc = {};
  let ok = null;
  return {
    p,
    u: n => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n))),
    ready() {
      if (ok !== null) return ok;
      if (parallel && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) return false;
      ok = gl.getProgramParameter(p, gl.LINK_STATUS);
      if (!ok) {
        console.error(gl.getProgramInfoLog(p), ...parts.map(o => gl.getShaderInfoLog(o)));
        rest();
        hooks.lost?.();
      }
      return ok;
    },
  };
};
const FULL = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
const finish = build(FULL, FINISH), scenes = [];
/** Scene 5 is the second eye of a page: same program as 4. */
const scene = k => (scenes[k > 4 ? 4 : k] ||= build(FULL, SCENES[k > 4 ? 4 : k]));

// the birds are drawn first, as a mask the ink shader reads
const flock = build(
  '#version 300 es\nlayout(location=0) in vec4 v;layout(location=1) in vec2 u;flat out float k;out vec2 q;void main(){gl_Position=vec4(v.xyz,1);k=v.w;q=u;}',
  '#version 300 es\nprecision mediump float;flat in float k;in vec2 q;out vec4 o;void main(){o=vec4(k,q,1);}'
);
const DATA = new Float32Array(6 * 90000), vbo = gl.createBuffer(), plain = gl.createVertexArray(), feathered = gl.createVertexArray();
gl.bindVertexArray(feathered);
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, DATA.byteLength, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
let msaa = null, mask = null, shots = [];
const picture = (w, h) => {
  const t = gl.createTexture(), f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f };
};
const makeMask = (w, h) => {
  shots.forEach(q => { gl.deleteFramebuffer(q.f); gl.deleteTexture(q.t); });
  shots = [picture(w, h), picture(w, h)];
  if (msaa) { gl.deleteFramebuffer(msaa.f); gl.deleteRenderbuffer(msaa.c); gl.deleteRenderbuffer(msaa.d); gl.deleteFramebuffer(mask.f); gl.deleteTexture(mask.t); }
  const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), n = min(4, gl.getParameter(gl.MAX_SAMPLES));
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  for (const [b, k, a] of [[c, gl.RGBA8, gl.COLOR_ATTACHMENT0], [d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, k, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, b);
  }
  msaa = { f, c, d };
  const t = gl.createTexture(), g = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, g);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  mask = { f: g, t };
};
/** Draws the birds; returns the eye that faces us as [x, y, size, how open]. */
function drawBirds(list, f, ang, ratio) {
  let n = 0, eye = null;
  const see = P => {
    let x = P[0] - f.cam[0], y = P[1] - f.cam[1], z = P[2] - f.cam[2];
    [x, z] = turn(x, z, -ang[0]);
    [y, z] = turn(y, z, -ang[1]);
    [x, y] = turn((x * ang[3]) / z, (y * ang[3]) / z, -ang[2]);
    return [f.near[0] + (x + f.off[0] - f.near[0]) * f.near[2], f.near[1] + (y + f.off[1] - f.near[1]) * f.near[2], z];
  };
  const emit = (...a) => {
    if (n + 3 > 90000) return;
    const q = [see(a[0]), see(a[1]), see(a[2])];
    if (q[0][2] < 0.2 || q[1][2] < 0.2 || q[2][2] < 0.2) return;
    let c = 0;
    for (const [x, y, z] of q) { DATA.set([x / ratio, y, 1 - 0.38 / z, a[3], a[4 + c][0], a[4 + c][1]], 6 * n++); c++; }
  };
  for (const b of list) {
    const eyes = crow(emit, b);
    if (!b.main) continue;
    for (const e of eyes) {
      const back = add(f.cam, e.at, -1), l = Math.hypot(...back), face = back.reduce((m, v, i) => m + (v / l) * e.n[i], 0), q = see(e.at);
      if (face > 0.12 && q[2] > 0.2 && (!eye || face > eye[4])) { const b = see(e.to), l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1; eye = [q[0], q[1], ((e.r * ang[3]) / q[2]) * f.near[2], ss(0.12, 0.4, face), face, (b[0] - q[0]) / l2, (b[1] - q[1]) / l2]; }
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, msaa.f);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(flock.p);
  gl.bindVertexArray(feathered);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, DATA, 0, n * 6);
  gl.drawArrays(gl.TRIANGLES, 0, n);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, mask.f);
  gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindVertexArray(plain);
  return eye;
}

const size = () => {
  const k = min(min(devicePixelRatio || 1, 1.5) * scale, sqrt((1.6e6 * scale) / (innerWidth * innerHeight)));
  canvas.width = innerWidth * k;
  canvas.height = innerHeight * k;
  gl.viewport(0, 0, canvas.width, canvas.height);
  makeMask(canvas.width, canvas.height);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
};
let sizeKey = '';
const onResize = () => {
  // phone browsers resize the window as their bars slide; only follow real changes
  const [w, h] = sizeKey.split('x').map(Number), key = `${innerWidth}x${innerHeight}`;
  if (key === sizeKey || (innerWidth === w && abs(innerHeight - h) < 130 && matchMedia('(pointer:coarse)').matches)) return;
  sizeKey = key;
  size();
  wake();
};
function draw(t, clock, since, dt) {
  const wide = innerWidth > innerHeight, f = mode === 'page' ? pageFrame(clock, wide) : frame(t, clock, wide), ratio = wide ? innerWidth / innerHeight : 1;
  if (mode === 'landing' && t < 1 && !still) {
    // it opens by itself, and now and then it blinks
    const blink = since > 4 && t < 0.3 ? exp(-(((clock % 7.3) - 6.6) ** 2) * 120) : 0;
    f.pat = floor((clock + 0.7) / 7.3) % 7; // every blink, another eye
    f.open = 0.02 + 0.98 * ss(0.5, 1.9, since) - blink;
  }
  const ang = [f.ang[0] + (t < 14.72 ? lx * 0.03 : 0), f.ang[1] + (t < 14.72 ? ly * 0.02 : 0), f.ang[2], f.ang[3]], full = innerWidth / innerHeight, flying = birds(t, clock, dt, f, wide);
  let eye = null;
  if (flying.length) {
    eye = drawBirds(flying, f, ang, full);
    if (mode === 'landing' && t > 17 && eye) { // the last way in is through its eye
      const g = ss(17.15, 18.15, t);
      f.near = [mix(eye[0], eye[0] * 1.0, g), eye[1], exp(g * 3.6)];
      const slide = [-eye[0] * g, -eye[1] * g];
      f.near = [eye[0] + slide[0] / (1 - f.near[2] || 1e-6), eye[1] + slide[1] / (1 - f.near[2] || 1e-6), f.near[2]];
      if (g > 0.001) eye = drawBirds(flying, f, ang, full);
      else f.near = [0, 0, 1];
    }
  }
  const bird = flying[0], flat = { uT: clock, uWide: wide ? 1 : 0, uMix: f.mix, uZoom: f.zoom, uOpen: f.open, uSpin: f.spin, uRed: f.red, uWatch: f.watch, uFlood: f.flood, uBreak: f.brk, uScrim: f.scrim, uSide: f.side, uFade: fade, uRad: f.rad || 1, uPat: f.pat || 0, uAlarm: still ? 0 : f.alarm, uA: f.A, uB: f.B };
  flat.uCrow = flying.length ? ss(2, 2.4, t) * (1 - ss(17.95, 18.15, t)) * (t < 14.72 ? 1 - ss(13.6, 13.8, t) : 1) : 0;
  flat.uBirdPx = bird ? ((bird.s * ang[3]) / max(0.3, size3(add(bird.p, f.cam, -1)))) * f.near[2] * canvas.height * 0.5 : 0;
  flat.uHush = max(ss(11.2, 11.5, t) * (1 - ss(12.05, 12.3, t)) * 0.8, ss(12.45, 12.75, t) * (1 - ss(13.45, 13.7, t)));
  const load = q => {
    gl.useProgram(q.p);
    for (const n in flat) if (q.u(n)) gl.uniform1f(q.u(n), flat[n]);
    gl.uniform2f(q.u('uRes'), canvas.width, canvas.height);
    gl.uniform2f(q.u('uOff'), ...f.off);
    gl.uniform2f(q.u('uLook'), clamp((lx * ratio - f.off[0]) * 0.7, -1, 1), clamp((ly - f.off[1]) * 0.7, -1, 1));
    gl.uniform3f(q.u('uCam'), ...f.cam);
    gl.uniform4f(q.u('uAng'), ...ang);
    gl.uniform3f(q.u('uPerch'), ...f.perch, mode === 'landing' && t > 14.72 ? ss(14.75, 15.3, t) : 0);
    gl.uniform3f(q.u('uNear'), ...f.near);
  };
  gl.bindVertexArray(plain);
  const breaking = f.brk > 0 && f.brk < 1, B_ = breaking ? 3 : f.B;
  [[f.A, breaking || f.mix < 1], [B_, breaking || f.mix > 0]].forEach(([k, seen], i) => {
    if (!seen) return;
    const q = scene(k), form = k === 5 ? coming : shown;
    load(q);
    gl.uniform2f(q.u('uForm'), form.pat, form.eff);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shots[i].f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  load(finish);
  [mask.t, shots[0].t, shots[1].t].forEach((x, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.uniform1i(finish.u(['uBird', 'uTA', 'uTB'][i]), i);
  });
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(finish.u('uBeak'), eye ? eye[5] : 1, eye ? eye[6] : 0);
  gl.uniform4f(finish.u('uEye'), ...(eye ? eye.slice(0, 4) : [0, 0, 0, 0]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** Is everything needed for this moment compiled? Starts the rest in the background, nearest first. */
const steps = [[0, 2.5], [1, 4.5], [2, 14.75], [3, 18.15]];
let asked = 0;
function prepared(now) {
  const base = finish.ready() && flock.ready();
  if (mode === 'page') return scene(4).ready() && base;
  const need = steps.filter(([k, end], i) => x <= end && x >= (i ? steps[i - 1][1] - 0.8 : 0) || (k === 0 && x > 17.5)).map(([k]) => k), ok = need.map(k => scene(k).ready()).every(Boolean) && base;
  if (ok && now - asked > 250) {
    asked = now;
    const next = steps.map(([k]) => k).find(k => !scenes[k]);
    if (next !== undefined && scenes.every(q => q.ready())) scene(next);
  }
  return ok;
}

function pageFrame(clock, wide) {
  const f = frame(15.2, clock, wide), R = f.rad = wide ? 0.54 : min(0.4, (innerWidth / innerHeight) * 0.74);
  f.off = wide ? [0.66, -0.02] : [0, 0.4];
  f.perch = [f.off[0] - 0.94 * R, f.off[1] + 0.56 * R];
  f.spin = clock * 0.12 + 5 * (1 - ss(0, 1, turning));
  f.scrim = 1;
  f.A = turning < 1 ? 4 : 5;
  f.B = 5;
  f.mix = turning < 1 ? turning * turning * (3 - 2 * turning) : 0;
  return f;
}
const long = () => max(1, document.documentElement.scrollHeight - innerHeight);
function tick(now) {
  raf = requestAnimationFrame(tick);
  const real = now - then, dt = min(0.05, max(0.001, real / 1000)), clock = still ? 3 : now / 1000;
  then = now;
  born ||= now;
  if (!mode) return;
  if (!prepared(now)) { // still compiling: stay dark, and start the clock when it is ready
    fade = 0;
    if (x < 0.6) born = now;
    if (mode === 'landing' && x > 0.6) x = (scrollY / long()) * END;
    if (mode === 'landing' && said !== 'eye' && x < 0.6) hooks.words?.((said = 'eye'));
    return;
  }
  let lit = 1;
  if (mode === 'landing') {
    let to = (scrollY / long()) * END;
    if (still) to = Object.values(STOPS).reduce((a, b) => (abs(b - to) < abs(a - to) ? b : a));
    if (forced === null && (still ? to !== x : abs(to - x) > 5)) {
      lit = 0; // a long jump goes through black
      if (fade < 0.04) x = to;
    } else x = forced ?? x + (to - x) * (1 - exp(-dt * 4.2));
    let on = '';
    if (lit) for (const k in WORDS) if (x >= WORDS[k][0] && x <= WORDS[k][1] && (x > 0.6 || still || now - born > 1300)) on = k;
    if (on !== said) hooks.words?.((said = on));
  } else {
    lit = 1 - dark;
    turning = min(1, turning + dt / (still ? 0.01 : 1.15));
    if (turning >= 1) shown = coming;
  }
  fade += (lit - fade) * (1 - exp(-dt * (lit < fade ? 11 : 4.5)));
  if (mode === 'page' && lit < 0.004 && fade < 0.006) {
    // nothing to see: stop drawing until something changes
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.style.visibility = 'hidden';
    return;
  }
  lx += (tx - lx) * (1 - exp(-dt * 3));
  ly += (ty - ly) * (1 - exp(-dt * 3));
  draw(mode === 'page' ? 15.2 : x, clock, forced !== null ? 9 : (now - born) / 1000, dt);
  // keep it smooth: drop sharpness before dropping frames, and take it back once things are calm
  if (real < 200 && now - born > 2500 && scenes.every(q => q.ready())) {
    avg += (real - avg) * 0.05;
    wait -= real;
    if (wait < 0 && avg > 22 && scale > 0.55) {
      scale *= 0.85;
      size();
      wait = 1500;
      avg = 16;
      calm = 0;
    } else if (avg < 17.4 && scale < best && raises < 4) {
      calm += real;
      if (calm > 5000) {
        scale = min(best, scale / 0.85);
        size();
        raises++;
        calm = 0;
        wait = 2500;
      }
    } else calm = 0;
  }
}
const wake = () => {
  if (raf || document.hidden || !gl) return;
  canvas.style.visibility = '';
  then = performance.now();
  raf = requestAnimationFrame(tick);
};
const rest = () => {
  cancelAnimationFrame(raf);
  raf = 0;
};
addEventListener('resize', onResize);
addEventListener('pointermove', e => {
  tx = (e.clientX / innerWidth) * 2 - 1;
  ty = 1 - (e.clientY / innerHeight) * 2;
}, { passive: true });
document.addEventListener('visibilitychange', () => (document.hidden ? rest() : wake()));
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  rest();
  hooks.lost?.();
});
onResize();

return {
  still,
  /** The landing page is on screen, starting at a point of the journey. */
  landing(at = 0) {
    mode = 'landing';
    x = at;
    fade = 0;
    said = null;
    born = at > 0.6 ? performance.now() - 5000 : performance.now();
    scrollTo(0, (at / END) * long());
    wake();
  },
  jump(at) { scrollTo(0, (at / END) * long()); },
  get x() { return x; },
  /** Show an eye. From another page it turns through smoke, and the crow lifts off and lands again. */
  go(form) {
    if (mode !== 'page') {
      mode = 'page';
      fade = 0;
      shown = coming = form;
      turning = 1;
      B.p = null;
    } else if (form.key !== coming.key) {
      if (turning > 0.5) shown = coming;
      coming = form;
      turning = 0;
      hop = performance.now() / 1000 + 0.75;
    }
    wake();
  },
  /** Swap the eye while the picture is dark. */
  place(form) {
    shown = coming = form;
    turning = 1;
  },
  dim(k) {
    dark = clamp(k);
    if (dark < 0.99) wake();
  },
  set(t) { forced = t; wake(); },
  get info() { return { scale, avg, w: canvas.width, h: canvas.height, mode, x }; },
};
}
