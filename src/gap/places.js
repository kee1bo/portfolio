import { mix, mixv, ss, clamp, sub, norm } from './engine.js';

const { sin, PI, pow, max } = Math;

// How each form is looked at and lit. c = camera, t = what it looks at, L = where the light comes from,
// k = its strength, vol = light in the air, p = how much further back to stand on a phone,
// off / poff = where the subject sits in the frame (wide / phone), sc = how dark the caption side goes.
const base = { fill: 0.012, vol: 0.00060, fog: 0.0085, rad: 60, foc: 58, p: 1.25, sc: 1, high: 0, off: [0.36, 0], poff: [0, 0.3], amp: 1 };
const line = { c: [0, 0, 40], t: [0, 0, 0], L: [-0.3, 0.3, -0.9], k: 0, fill: 0, vol: 0, fog: 0.012, rad: 120, foc: 40, p: 1.25, sc: 0, high: 0, off: [0, 0.02], poff: [0, 0.1], amp: 0 };
const calm = { ...base, c: [0, 11, 62], t: [0, 4, 0], L: [-0.25, 0.3, -0.92], k: 1.7, fill: 0.008, vol: 0.00006, fog: 0.012, rad: 90, foc: 50, p: 1.05, off: [0.3, 0], high: 0.16, poff: [0, 0.46], amp: 0.17 };

export const Z = {
  ask: { ...line, poff: [0, 0.36] },
  wave: { ...base, c: [2, 12.5, 64], t: [0, -1, -6], L: [-0.5, 0.34, -0.8], k: 1.15, vol: 0.0002, fog: 0.0125, rad: 130, foc: 44, p: 1.1, sc: 0, off: [0, -0.1], poff: [0, 0] },
  frozen: { ...base, c: [-6, 14, 60], t: [0, -2, -6], L: [-0.5, 0.34, -0.8], k: 1.1, vol: 0.00016, fog: 0.0125, rad: 130, foc: 44, p: 1.1, off: [0.3, 0.04], poff: [0, 0.3] },
  slab: { ...base, c: [17, -7, 56], t: [1, 1, -9], L: [-0.8, 0.52, 0.24], k: 3.4, fill: 0.014, vol: 0.00110, fog: 0.008, rad: 46, foc: 62, p: 1.32 },
  steps: { ...base, c: [20, 42, 37], t: [0, -3, 0], L: [-0.7, 0.4, -0.45], k: 1.7, vol: 0.00100, fog: 0.011, rad: 44, foc: 50, p: 1.35, off: [0.38, -0.07] },
  cells: { ...base, c: [7, 47, 40], t: [0, -13, 0], L: [0.6, 0.42, -0.62], k: 0.8, vol: 0.00028, fog: 0.0095, rad: 75, foc: 60, p: 1.2, poff: [0, 0.32] },
  years: { ...base, c: [-8, 2, 48], t: [2, -1, -24], L: [0.62, 0.66, 0.42], k: 2.0, vol: 0.00040, fog: 0.008, rad: 62, foc: 66, p: 1.15, high: 0.16, off: [0.34, 0], poff: [0, 0.46] },
  floor: { ...base, c: [0, 9, 50], t: [0, 6.5, 0], L: [0.05, 0.2, -0.98], k: 1.5, fill: 0.004, vol: 0.00005, fog: 0.016, foc: 50, p: 1, sc: 0.9, off: [0.36, -0.12], poff: [0, 0.1] },
  answer: line,
  voice: { ...line, off: [0, 0.36], poff: [0, 0.34] },
  elapsed: { ...line, off: [0, 0.16], poff: [0, 0.2] },
  calm,
  dawn: { ...calm, c: [0, 16, 66], k: 2.1, vol: 0.00012 },
  fan: { ...base, c: [-14, 9, 60], t: [3, 0, 0], L: [-0.55, 0.6, 0.45], k: 2.7, vol: 0.00040, foc: 60, p: 1.35 },
  moods: { ...base, c: [16, 27, 58], t: [1, 1, 0], L: [-0.62, 0.55, 0.42], k: 2.7, vol: 0.00060, foc: 64, p: 1.45 },
  shelves: { ...base, c: [-16, 11, 44], t: [4, -8, -20], L: [0.55, 0.5, 0.5], k: 1.9, vol: 0.00060, fog: 0.011, foc: 50, p: 1.1 },
  cairn: { ...base, c: [10, 0, 63], t: [0, -0.5, 0], L: [-0.78, 0.5, 0.28], k: 2.5, vol: 0.00080, rad: 52, foc: 60, p: 1.12 },
  groove: { ...base, c: [-5, 24, 46], t: [0, -3, 0], L: [0.45, 0.34, -0.8], k: 2.6, vol: 0.00040, foc: 48, p: 1.45 },
  piles: { ...base, c: [-4, 19, 58], t: [0, -6, 0], L: [-0.6, 0.6, 0.25], k: 2.4, vol: 0.00080, rad: 58, foc: 68, p: 1.3, fill: 0.03 },
  yard: { ...base, c: [-34, 38, 56], t: [0, -9, 0], L: [0.62, 0.5, -0.45], k: 2.2, vol: 0.00060, fog: 0.0095, foc: 72, p: 1.2 },
  page: { ...base, c: [14, -4, 60], t: [0, 0, 0], L: [-0.7, 0.55, 0.42], k: 2.6, vol: 0.00060, rad: 52, foc: 60, p: 1.15 },
  pill: { ...base, c: [0, 1, 52], t: [0, -0.5, 0], L: [-0.55, 0.62, 0.45], k: 1.1, vol: 0.00080, foc: 50, p: 1.25 },
};
const K = { wave: 1, frozen: 1, slab: 2, steps: 3, cells: 4, years: 5, floor: 6, fan: 8, moods: 9, shelves: 10, cairn: 11, groove: 12, piles: 13, yard: 14, page: 15, pill: 16 };
export const place = (name, y = 0, z = Z[name]) => ({ name, y, z, k: K[name] ?? 1 });

const lerpZ = (a, b, t) => {
  const o = {};
  for (const k in a) o[k] = Array.isArray(a[k]) ? mixv(a[k], b[k], t) : mix(a[k], b[k], t);
  return o;
};
const pose = (p, wide) => [
  p.z.c.map((q, j) => q * (wide || (j === 1 && p.k === 1) ? 1 : p.z.p) + (j === 1 ? p.y : 0)),
  p.z.t.map((q, j) => q + (j === 1 ? p.y : 0)),
];
const FAR = [1e4, 1e4, 1e4, 1e4, 1e4, 1e4];
const blank = () => ({ m: 0, roll: 0, up: 1, head: 0, motes: 0.05, grow: 0.5, flow: 0, walls: FAR, style: 0, side: [1, 0], glow: 2, lamp: -30, tr: 0, line: null });
const noPulse = [0, 1, 0, 0];

/** Hold still at one place. creep (-.5 to .5) moves slowly towards it. */
export function hold(p, creep, wide) {
  const [cam, tgt] = pose(p, wide), n = norm(sub(tgt, cam)), q = creep * (p.k === 6 ? 1 : 3.2);
  return finish({ ...blank(), A: p, B: p, cam: cam.map((c, j) => c + n[j] * q), tgt, z: { ...p.z }, grow: creep + 0.5 });
}

// Five falls, five characters. look = where the eye goes, roll = how far the body turns,
// side = the wall that is lit (the other stays dark), glow = how much light there is.
const FALLS = [
  null,
  { look: [-0.1, -1, -0.34], roll: 0.2, side: [0.8, -0.6], glow: 1.5 },
  { look: [0.1, -1, -0.95], roll: 0.05, side: [-0.35, -0.95], glow: 1.6 },
  { look: [0, -1, -0.2], roll: 0.85, side: [0.6, 0.8], glow: 1.05, lamp: 14 },
  { look: [0.12, -1, -0.5], roll: -0.12, side: [-0.9, -0.4], glow: 1.0 },
  { look: [0, -1, -0.62], roll: 0.1, side: [1, 0.1], glow: 1.15 },
];
const STYLE = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 1, 8: 1, 9: 5, 10: 2, 11: 5, 12: 1, 13: 3, 14: 4, 15: 2, 16: 3 };

/** Fall from one place to the next; g runs 0 to 1. Works upwards too. */
export function fall(a, b, g, wide, walls, style = STYLE[b.k], spin = 1) {
  const way = FALLS[style];
  const [ca, ta] = pose(a, wide), [cb, tb] = pose(b, wide), up = b.y > a.y;
  const lead = a.k === 1 && !up ? 0.24 : 0.06, gy = clamp((g - lead) / (1 - lead));
  const yy = gy * gy * (3 - 2 * gy) * 0.5 + 0.5 * (gy < 0.5 ? 4 * gy ** 3 : 1 - pow(-2 * gy + 2, 3) / 2);
  const mid = [1.5, 0, 8.5], xz = j => mix(mix(ca[j], mid[j], ss(0, lead > 0.1 ? 0.4 : 0.34, g)), cb[j], ss(0.6, 1, g));
  const cam = [xz(0), mix(ca[1], cb[1], yy), xz(2)];
  const da = norm(sub(ta, ca)), db = norm(sub(tb, cb)), look = ss(0.02, 0.34, g) * (1 - ss(0.6, 0.98, g));
  let d = norm(mixv(da, db, ss(0.45, 0.95, g)));
  d = norm(mixv(d, norm(up ? [-0.16, 1, -0.52] : way.look), look));
  const tr = ss(0.04, 0.3, g) * (1 - ss(0.7, 0.97, g)), c0 = 1 - ss(0, 0.25, g), c1 = ss(0.68, 1, g);
  const z = lerpZ(a.z, b.z, ss(0.1, 0.92, g));
  for (const k of ['off', 'poff']) z[k] = a.z[k].map((q, j) => q * c0 + b.z[k][j] * c1);
  z.sc = a.z.sc * c0 + b.z.sc * c1;
  z.k = a.z.k * (1 - ss(0.05, 0.5, g)) + b.z.k * ss(0.42, 0.95, g) + 0.9 * tr;
  z.vol = a.z.vol * (1 - ss(0, 0.4, g)) + b.z.vol * ss(0.6, 1, g);
  z.foc *= 1 - 0.45 * tr;
  return finish({
    ...blank(), A: a, B: b, m: clamp((g - 0.03) / 0.93), cam, tgt: cam.map((q, j) => q + d[j] * 40), z, walls, tr,
    roll: sin(g * PI) * ss(0.05, 0.5, g) * way.roll * spin, style, side: way.side, glow: way.glow, lamp: way.lamp ?? -30, head: tr, up: up ? -1 : 1, motes: 0.05 + 0.2 * tr,
    grow: g < 0.5 ? 1 : 0,
  });
}

function finish(r) {
  const inA = 1 - r.m, dip = p => (p.k === 4 ? 10 : 0);
  r.centre = [0, mix(r.A.y - dip(r.A), r.B.y - dip(r.B), r.m), r.A.k === 5 && r.m < 0.05 ? -14 : 0];
  r.span = r.A.k === 1 && r.m < 0.5 ? 86 : r.A.k === 10 || r.A.k === 14 ? 74 : 58;
  const a4 = r.A.k === 4 ? (r.B.k === 4 ? 1 : ss(0.6, 0.95, inA)) : 0, b4 = r.B.k === 4 && r.A.k !== 4 ? ss(0.6, 1, r.m) : 0;
  r.hot = [0, (a4 ? r.A.y : r.B.y) - 30.8, 0, max(a4, b4) * 3.4];
  return r;
}

/* ---------- the script of the landing page ---------- */
export const STOPS = ['ask', 'one', 'slm', 'course', 'res', 'me', 'wrong', 'answer', 'voice', 'elapsed', 'notes', 'end'];
const HOLD = [0.45, 0.7, 0.95, 0.95, 0.95, 0.95, 1.7, 0.8, 0.95, 0.9, 0.9, 0.5];
const GAP = [1.7, 2.3, 2.1, 2.1, 2.1, 2.3, 3.4, 0.6, 0.7, 1.1, 0.8];
export const AT = [];
export let LENGTH = 0;
STOPS.forEach((_, i) => {
  AT.push([LENGTH, LENGTH + HOLD[i]]);
  LENGTH += HOLD[i] + (GAP[i] || 0);
});
export const middle = i => AT[i][0] + HOLD[i] * 0.45;
export const locate = t => {
  for (let i = 0; i < STOPS.length; i++) {
    if (t <= AT[i][1]) return { i, h: clamp((t - AT[i][0]) / HOLD[i]), g: 0 };
    if (i + 1 < STOPS.length && t < AT[i + 1][0]) return { i, h: 1, g: (t - AT[i][1]) / GAP[i] };
  }
  return { i: STOPS.length - 1, h: 1, g: 0 };
};

const Y = [0, 0, -130, -262, -392, -528, -664];
const DOWN = [place('ask', 0), place('wave', 0), place('slab', Y[2]), place('steps', Y[3]), place('cells', Y[4]), place('years', Y[5]), place('floor', Y[6])];
const AFTER = [place('answer'), place('voice'), place('elapsed'), place('calm'), place('dawn')];
const WALLS = Y.slice(1);
const HEIGHT = 19; // the line runs this high over the frozen sound
const rise = g => (g < 0.5 ? 0.5 * pow(g * 2, 2.2) : 1 - 0.5 * pow(2 - g * 2, 1.9));

export function landingFrame(x, wide, still) {
  const { i, h, g } = locate(x), creep = still ? 0 : h - 0.5;
  let r;
  const wire = { ly: HEIGHT, bend: 1, voice: 0, kind: 0, warm: 0, i: 1, bot: Y[6], pulse: noPulse, mirror: 0, w: 1.35 };
  if (i === 0) {
    const [ca, ta] = pose(DOWN[0], wide), [cb, tb] = pose(DOWN[1], wide), e = g * g * g * (g * (g * 6 - 15) + 10);
    const z = lerpZ(DOWN[0].z, DOWN[1].z, ss(0, 1, g));
    z.amp = pow(ss(0.12, 1, g), 1.6);
    z.k = DOWN[1].z.k * ss(0.16, 0.85, g);
    r = finish({ ...blank(), A: DOWN[1], B: DOWN[1], cam: mixv(ca, cb, e), tgt: mixv(ta, tb, e), z, motes: 0.05 * ss(0.3, 1, g) });
    Object.assign(wire, { ly: HEIGHT * ss(0.1, 0.9, g), bend: ss(0.3, 1, g), voice: 1 - ss(0.02, 0.4, g), w: 1.5 });
  } else if (i < 6) {
    r = g === 0 ? hold(DOWN[i], creep, wide) : fall(DOWN[i], DOWN[i + 1], g, wide, WALLS, i);
    wire.mirror = i === 5 ? ss(0.9, 1, r.m) : 0;
  } else if (i === 6 && g === 0) {
    r = hold(DOWN[6], creep, wide);
    r.motes = 0;
    r.hush = 1;
    wire.mirror = 1;
  } else if (i === 6) {
    // everything rushes back up, past every place in turn
    const a = DOWN[6], [ca, ta] = pose(a, wide), [cb, tb] = pose(AFTER[0], wide), y = mix(ca[1], 16, rise(g));
    let k = 6;
    while (k > 1 && y > Y[k - 1]) k--;
    const m = k > 1 ? clamp((y - Y[k]) / (Y[k - 1] - Y[k])) : 1, s0 = ss(0, 0.22, g), fin = ss(0.86, 1, g), mid = [2.5, 0, 8];
    const cam = [mix(mix(ca[0], mid[0], s0), cb[0], fin), mix(y, cb[1], fin), mix(mix(ca[2], mid[2], s0), cb[2], fin)];
    const u = ss(0.02, 0.26, g) * (1 - ss(0.8, 0.98, g));
    let d = norm(mixv(norm(sub(ta, ca)), norm(sub(tb, cb)), ss(0.8, 1, g)));
    d = norm(mixv(d, norm([-0.16, 1, -0.52]), u));
    const z = lerpZ(a.z, Z.slab, s0 * (1 - ss(0.8, 0.95, g)));
    Object.assign(z, {
      k: mix(a.z.k, 2.2, s0) * (1 - ss(0.72, 0.93, g)), fill: 0.012 * (1 - fin), vol: 0, off: mixv(a.z.off, line.off, ss(0, 0.25, g)),
      poff: mixv(a.z.poff, line.poff, ss(0, 0.25, g)), sc: a.z.sc * (1 - s0), foc: 22, rad: 90, amp: 1 - ss(0.78, 0.95, g), fog: 0.012,
    });
    r = finish({
      ...blank(), A: DOWN[max(1, k - 1)], B: DOWN[max(1, k)], m: k > 1 ? 1 - m : 0, cam, tgt: cam.map((c, j) => c + d[j] * 40), z, walls: WALLS,
      roll: -u * 0.25 * sin(g * PI), up: -1, head: 1.2 * s0 * (1 - ss(0.75, 0.92, g)), tr: s0 * (1 - fin), motes: 0.25 * s0 * (1 - fin),
      style: max(1, k - 1), side: FALLS[max(1, k - 1)].side, glow: 1.2,
    });
    r.hot[3] *= 0.3;
    Object.assign(wire, {
      ly: HEIGHT * (1 - ss(0.84, 1, g)), bend: 1 - ss(0.84, 1, g), kind: g > 0.8 ? 1 : 0, warm: ss(0.82, 1, g), voice: ss(0.9, 1, g),
      pulse: [cam[1] + 16 + 6 * sin(g * 9), 11, 2.6 * s0 * (1 - ss(0.84, 0.98, g)), 0], mirror: 1 - s0,
    });
  } else {
    const a = AFTER[i - 7], b = AFTER[Math.min(i - 6, 4)], e = ss(0, 1, g), [ca, ta] = pose(a, wide), [cb, tb] = pose(b, wide), z = lerpZ(a.z, b.z, e);
    const sea = i > 9 ? 1 : i === 9 ? e : 0;
    if (i === 9) z.k *= ss(0.3, 1, g);
    z.amp = i > 8 ? 0.17 : 0;
    r = finish({ ...blank(), A: a, B: a, cam: mixv(ca, cb, e), tgt: mixv(ta, tb, e), z, motes: 0 });
    r.calm = i > 8;
    Object.assign(wire, {
      ly: 9 * sea, bend: 0, kind: 1, warm: i < 9 ? 1 : 1 - sea, i: 1 - 0.55 * sea, w: 1.5,
      voice: i === 7 ? 1 : i === 8 ? 1 - ss(0.2, 0.9, g) * 0.96 : i === 9 ? 0.04 * (1 - e) : 0,
    });
  }
  r.line = wire;
  r.i = i;
  r.g = g;
  return r;
}

/** What the clock says at a point in the landing page: slower with depth, still at the bottom, then it runs. */
const MS = [0, 1, 96, 141, 163, 172.4, 175, 350], CREEP = [0, 0.012, 0.21, 0.06, 0.012, 0.004], DIGITS = [0, 2, 2, 3, 3, 4];
export function clockAt(x, most = 4) {
  const { i, g, h } = locate(x);
  if (i > 6) return '350';
  if (i === 6) return g === 0 ? (175).toFixed(most) : mix(175, 350, rise(g)).toFixed(g < 0.25 ? 1 : 0);
  if (i === 0) return String(g > 0.12 ? 1 : 0);
  const t = mix(MS[i], MS[i + 1], 1 - pow(1 - g, 1.7)) + CREEP[i] * (g === 0 ? h : 1 - g);
  return t.toFixed(Math.min(most, DIGITS[i]));
}
