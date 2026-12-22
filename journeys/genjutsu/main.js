import { FRAG } from './shader.js';
import { crow, heading, wingbeat } from './crow.js';
const { min, max, abs, exp, PI, sqrt, sin, cos } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

// when each set of words is on screen
const WORDS = {
  eye: [-1, 0.55], moon: [2.5, 3.35], p0: [5.0, 5.75], p1: [6.45, 7.2], p2: [7.9, 8.65], p3: [9.35, 10.1],
  wrong: [11.35, 12.1], sure: [12.6, 13.5], check: [14.75, 15.4], me: [15.65, 16.5], notes: [16.7, 17.1], end: [18.9, 99],
};
const END = 19.4, STOPS = Object.values(WORDS).map(([a, b]) => (a < 0 ? 0 : b > 50 ? END : (a + b) / 2));

// the camera in the hall: [time, x, y, z, yaw, pitch, roll, lens, how far the subject sits aside]
const at = c => (c + 6) * 2.5; // the first six columns belong to the way in
const look = (t, col, roll, y) => [[t, 0.55, y, at(col) - 0.25, 1.46, 0, roll, 1.35, 1], [t + 0.85, 0.75, y * 0.4, at(col) + 0.05, 1.56, 0, roll * 0.4, 1.35, 1]];
const PATH = [
  [4.35, 0, 0.75, 11.1, 0, 0, 0, 1.15, 0], ...look(4.95, 2, -0.1, -0.25),
  [6.0, -0.9, 1.5, at(4), 0.55, -0.32, 0.34, 0.8, 0.4], ...look(6.4, 6, 0.09, 0.3),
  [7.45, -0.4, -1.1, at(8), 0.42, 0.3, -0.36, 0.72, 0.4], ...look(7.85, 10, -0.08, -0.2),
  [8.9, 0.2, 2.2, at(12), 0.4, -0.46, 0.5, 0.8, 0.4], ...look(9.3, 14, 0.07, 0.25),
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
  const f = { A: 0, B: 0, mix: 0, zoom: 1, open: 1, spin: clock * 0.12, red: 1, watch: 0, flood: 0, brk: 0, scrim: 0, alarm: 0, cam: [0, 0, 0], ang: [0, 0, 0, 1], off: [0, 0], near: [0, 0, 1], perch: wide ? [0.7, -0.52] : [0.08, 0.32] };
  const aside = k => { f.off = (wide ? [0.62, 0.02] : [0, 0.42]).map(v => v * k); }, near = wide ? 0.86 : 0.58;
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
    f.scrim = ss(0.45, 0.95, off);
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
const perch = col => [2.95, 0.80, at(col) + 1.19], BURST = 12.1, QUIET = 14.72;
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
  if (t >= QUIET) return { p: [(f.perch[0] * 3) / f.ang[3], (f.perch[1] * 3) / f.ang[3], 3], sit: true, yaw: -PI / 2 - 0.42, s: wide ? 2.05 : 1.3 };
  for (const [a, b, col] of SITS) if (t >= a && t <= b) return { p: perch(col), sit: true, yaw: 0.5, s: 0.92 };
  if (t > 10.9) return { p: add(f.cam, [0.25 * sin(clock * 0.9), 0.86 + 0.1 * sin(clock * 1.7), 3.5]), s: 0.92, face: true };
  const c = clock * 0.75;
  return { p: ahead(f, [0.75 * sin(c) - 0.95 * (1 - ss(3.2, 4, t)), 0.16 + 0.24 * sin(c * 2 + 0.6) + 0.55 * (1 - ss(3.2, 4, t)), mix(4.4, 3.2, ss(2, 4, t)) + 0.35 * cos(c)]), s: 0.92 };
}

// The bird has weight: it is steered, it is never placed.
const B = { p: null, v: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fold: 0, phase: 0, effort: 1, flare: 0, down: 0, downV: 0, head: 0, headTo: 0, nod: 0, nodTo: 0, next: 0, was: null, quiet: false };
const toward = (a, b, rate, dt) => a + (b - a) * (1 - exp(-dt * rate));
const angle = (a, b) => a + (((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI;
function live(t, clock, dt, f, wide) {
  const w = wish(t, clock, f, wide), quiet = t >= QUIET;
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

const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) {
  document.documentElement.classList.add('flat');
  throw new Error('No WebGL2: showing the plain page');
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shader = (kind, src) => {
  const s = gl.createShader(kind);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  return s;
};
const prog = gl.createProgram();
gl.attachShader(prog, shader(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));
gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
gl.linkProgram(prog);
gl.useProgram(prog);
const loc = {}, u = n => (loc[n] ??= gl.getUniformLocation(prog, n));

// the birds are drawn first, as a mask the ink shader reads
const flock = gl.createProgram();
gl.attachShader(flock, shader(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec4 v;layout(location=1) in vec2 u;flat out float k;out vec2 q;void main(){gl_Position=vec4(v.xyz,1);k=v.w;q=u;}'));
gl.attachShader(flock, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float;flat in float k;in vec2 q;out vec4 o;void main(){o=vec4(k,q,1);}'));
gl.linkProgram(flock);
const DATA = new Float32Array(6 * 90000), vbo = gl.createBuffer(), plain = gl.createVertexArray(), feathered = gl.createVertexArray();
gl.bindVertexArray(feathered);
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, DATA.byteLength, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
let msaa = null, mask = null;
const makeMask = (w, h) => {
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
      if (face > 0.12 && q[2] > 0.2 && (!eye || face > eye[4])) eye = [q[0], q[1], ((e.r * ang[3]) / q[2]) * f.near[2], ss(0.12, 0.4, face), face];
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, msaa.f);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(flock);
  gl.bindVertexArray(feathered);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, DATA, 0, n * 6);
  gl.drawArrays(gl.TRIANGLES, 0, n);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, mask.f);
  gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(prog);
  gl.bindVertexArray(plain);
  return eye;
}

document.body.style.height = `${END * 95 + 100}vh`;
let scale = 1, avg = 16, wait = 0, x = 0, then = 0, born = 0, lx = 0, ly = 0, tx = 0, ty = 0, forced = null;
const size = () => {
  const k = min(min(devicePixelRatio || 1, 1.5) * scale, sqrt((1.6e6 * scale) / (innerWidth * innerHeight)));
  canvas.width = innerWidth * k;
  canvas.height = innerHeight * k;
  gl.viewport(0, 0, canvas.width, canvas.height);
  makeMask(canvas.width, canvas.height);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
};
addEventListener('resize', size);
size();
addEventListener('pointermove', e => {
  tx = (e.clientX / innerWidth) * 2 - 1;
  ty = 1 - (e.clientY / innerHeight) * 2;
}, { passive: true });
const long = () => max(1, document.documentElement.scrollHeight - innerHeight);
document.querySelectorAll('[data-to]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  x = STOPS[Object.keys(WORDS).indexOf(a.dataset.to)];
  scrollTo(0, (x / END) * long());
}));

function draw(t, clock, since, dt) {
  const wide = innerWidth > innerHeight, f = frame(t, clock, wide), ratio = wide ? innerWidth / innerHeight : 1;
  if (t < 1 && !still) {
    // it opens by itself, and now and then it blinks
    const blink = since > 4 && t < 0.3 ? 0.9 * exp(-(((clock % 7.3) - 6.6) ** 2) * 160) : 0;
    f.open = 0.02 + 0.98 * ss(0.5, 1.9, since) - blink;
  }
  const ang = [f.ang[0] + (t < 14.72 ? lx * 0.03 : 0), f.ang[1] + (t < 14.72 ? ly * 0.02 : 0), f.ang[2], f.ang[3]], full = innerWidth / innerHeight, flying = birds(t, clock, dt, f, wide);
  let eye = null;
  if (flying.length) {
    eye = drawBirds(flying, f, ang, full);
    if (t > 17 && eye) { // the last way in is through its eye
      const g = ss(17.15, 18.15, t);
      f.near = [mix(eye[0], eye[0] * 1.0, g), eye[1], exp(g * 3.6)];
      const slide = [-eye[0] * g, -eye[1] * g];
      f.near = [eye[0] + slide[0] / (1 - f.near[2] || 1e-6), eye[1] + slide[1] / (1 - f.near[2] || 1e-6), f.near[2]];
      if (g > 0.001) eye = drawBirds(flying, f, ang, full);
      else f.near = [0, 0, 1];
    }
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, mask.t);
  gl.uniform1i(u('uBird'), 0);
  gl.uniform1f(u('uCrow'), flying.length ? ss(2, 2.4, t) * (1 - ss(17.95, 18.15, t)) * (t < 14.72 ? 1 - ss(13.6, 13.8, t) : 1) : 0);
  const bird = flying[0];
  gl.uniform1f(u('uBirdPx'), bird ? ((bird.s * ang[3]) / max(0.3, size3(add(bird.p, f.cam, -1)))) * f.near[2] * canvas.height * 0.5 : 0);
  gl.uniform1f(u('uHush'), max(ss(11.2, 11.5, t) * (1 - ss(12.05, 12.3, t)) * 0.8, ss(12.45, 12.75, t) * (1 - ss(13.45, 13.7, t))));
  gl.uniform4f(u('uEye'), ...(eye ? eye.slice(0, 4) : [0, 0, 0, 0]));
  gl.uniform3f(u('uPerch'), ...f.perch, t > 14.72 ? ss(14.75, 15.3, t) : 0);
  gl.uniform3f(u('uNear'), ...f.near);
  gl.uniform2f(u('uRes'), canvas.width, canvas.height);
  gl.uniform2f(u('uOff'), ...f.off);
  gl.uniform2f(u('uLook'), clamp((lx * ratio - f.off[0]) * 0.7, -1, 1), clamp((ly - f.off[1]) * 0.7, -1, 1));
  gl.uniform3f(u('uCam'), ...f.cam);
  gl.uniform4f(u('uAng'), ...ang);
  const all = { uT: clock, uWide: wide ? 1 : 0, uA: f.A, uB: f.B, uMix: f.mix, uZoom: f.zoom, uOpen: f.open, uSpin: f.spin, uRed: f.red, uWatch: f.watch, uFlood: f.flood, uBreak: f.brk, uScrim: f.scrim, uAlarm: still ? 0 : f.alarm };
  for (const n in all) gl.uniform1f(u(n), all[n]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const words = document.querySelectorAll('.w');
function tick(now) {
  requestAnimationFrame(tick);
  const real = now - then, dt = min(0.05, real / 1000);
  then = now;
  born ||= now;
  let to = (scrollY / long()) * END;
  if (still) to = STOPS.reduce((a, b) => (abs(b - to) < abs(a - to) ? b : a));
  x = forced ?? (still || abs(to - x) > 5 ? to : x + (to - x) * (1 - exp(-dt * 4.2)));
  lx += (tx - lx) * (1 - exp(-dt * 3));
  ly += (ty - ly) * (1 - exp(-dt * 3));
  words.forEach(w => {
    const [a, b] = WORDS[w.dataset.id];
    w.classList.toggle('on', x >= a && x <= b && (x > 0.6 || still || forced !== null || now - born > 1300));
  });
  draw(x, still ? 3 : now / 1000, forced !== null ? 9 : (now - born) / 1000, dt);
  // keep it smooth: drop sharpness before dropping frames
  if (real < 200 && now - born > 2500) {
    avg += (real - avg) * 0.05;
    wait -= real;
    if (wait < 0 && avg > 22 && scale > 0.4) {
      scale *= 0.8;
      size();
      wait = 1200;
      avg = 16;
    }
  }
}
requestAnimationFrame(tick);
window.gen = { set(t) { forced = t; }, get info() { return { scale, avg, w: canvas.width, h: canvas.height }; } };
