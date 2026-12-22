// The crow: a small 3D bird rebuilt every frame from feathers, so it can fly, land and fold its wings.
const { sin, cos, PI, hypot, atan2, min, max } = Math;
const mix = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const norm = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const spin = (yaw, pitch, roll) => {
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
  return ([x, y, z]) => {
    [x, y] = [x * cr - y * sr, x * sr + y * cr];
    [y, z] = [y * cp + z * sp, -y * sp + z * cp];
    return [x * cy + z * sy, y, -x * sy + z * cy];
  };
};
const LEAF = [[0, 0.55], [0.3, 1], [0.66, 0.96], [0.88, 0.62], [1, 0.05]];

/**
 * One wingbeat. phase runs 0 to 1: a long downstroke with the wing stretched, then a quick
 * upstroke with the wrist folded so the wing slips back up through the air.
 */
export function wingbeat(phase, effort) {
  phase -= Math.floor(phase);
  const D = 0.58, down = phase < D, u = down ? phase / D : (phase - D) / (1 - D), w = down ? cos(u * PI) : -cos(u * PI), rush = sin(u * PI);
  const amp = 0.16 + 0.66 * effort;
  return {
    a1: 0.16 + amp * w,
    a2: 0.12 + amp * w * 1.05 + (down ? 0.42 : -1.05) * rush * effort,
    ext: 1 - (down ? 0.05 : 0.8 * rush) * min(1, effort * 1.5),
    load: (down ? rush : -0.45 * rush) * effort + 0.22 * (1 - effort),
    sweep: (down ? 0.22 * w : -0.1 * w) * effort,
    heave: (down ? rush : -rush * 0.8) * effort,
  };
}

/**
 * emit(a, b, c, shade) receives world triangles. Returns both eyes: where they are and which way they face.
 * fold: 0 open wings, 1 folded. a1, a2: angles of arm and hand. ext: how stretched the wing is. load: air
 * pressing on the feathers. fan: tail. legs: reaching out to land. look, lookUp: the head, on its own.
 */
export function crow(emit, { p, s, yaw, pitch = 0, roll = 0, fold = 0, a1 = 0.1, a2 = 0.1, ext = 1, load = 0, sweep = 0, fan = 0, tail = 0, legs = 0, crouch = 0, fine = true, look = 0, lookUp = 0 }) {
  const stand = min(1, fold * 1.6);
  const body = spin(yaw, mix(pitch, 0.62 - crouch * 0.35, fold), roll * (1 - fold)), O = add(p, [0, (0.33 - 0.1 * crouch) * s * stand, 0]);
  const put = v => add(O, body(v), s), tri = (a, b, c, k, ua, ub, uc) => emit(put(a), put(b), put(c), k, ua, ub, uc);
  const feather = (base, dir, n, len, wide, k, bend = 0) => {
    dir = norm(dir);
    const side = norm(cross(dir, n)), row = LEAF.map(([l, w]) => { const m = add(add(base, dir, l * len), n, (bend - 0.05) * l * l * len); return [add(m, side, wide * w), add(m, side, -wide * w)]; });
    for (let i = 0; i < row.length - 1; i++) { const l = LEAF[i][0], m = LEAF[i + 1][0]; tri(row[i][0], row[i][1], row[i + 1][0], k, [l, 0], [l, 1], [m, 0]); tri(row[i][1], row[i + 1][1], row[i + 1][0], k, [l, 1], [m, 1], [m, 0]); }
  };
  const tube = (rings, k, map = put) => {
    const N = fine ? 28 : 10, cut = fine ? 5 : 1, full = [];
    rings.forEach((R, i) => { // round the profile off between the given rings
      const a = rings[max(0, i - 1)], c = rings[min(rings.length - 1, i + 1)], d = rings[min(rings.length - 1, i + 2)];
      for (let q = 0; q < (i < rings.length - 1 ? cut : 1); q++) { const t = q / cut; full.push(R.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t * t + (3 * v - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
    });
    const pts = full.map(([x, y, z, rx, ry]) => Array.from({ length: N }, (_, i) => map([x + cos((i / N) * 2 * PI) * max(0, rx), y + sin((i / N) * 2 * PI) * max(0, ry), z])));
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < N; i++) { const q = (i + 1) % N, u = j / pts.length, v = (j + 1) / pts.length, x = i / N, y = (i + 1) / N; emit(pts[j][i], pts[j][q], pts[j + 1][i], k, [u, x], [u, y], [v, x]); emit(pts[j][q], pts[j + 1][q], pts[j + 1][i], k, [u, y], [v, y], [v, x]); }
  };
  tube([[0, 0.02, -0.46, 0.02, 0.015], [0, 0, -0.32, 0.085, 0.07], [0, -0.02, -0.12, 0.145, 0.135], [0, -0.02, 0.06, 0.155, 0.15], [0, 0.015, 0.2, 0.12, 0.125], [0, 0.05, 0.3, 0.085, 0.095]], 0.5);
  for (let i = -3; i <= 3; i++) feather([i * 0.013, 0.02 - Math.abs(i) * 0.004, -0.34], [i * mix(0.09 + 0.16 * fan, 0.03, fold), -0.04 - tail - 0.45 * fan * (1 - fold), -1], [0, 1, 0], mix(0.42, 0.47, fold) - Math.abs(i) * 0.022, 0.042, 0.62 + 0.05 * ((i + 4) % 3));
  for (const g of [1, -1]) {
    const S = [g * 0.1, 0.07, 0.14], reach = 0.44 * mix(0.6, 1, ext);
    const open = [S[0] + g * cos(a1) * reach, S[1] + sin(a1) * reach, S[2] + 0.12 + sweep * 0.4 + 0.07 * (1 - ext)], shut = [g * 0.15, 0.03, 0.2];
    const Wr = mixv(open, shut, fold), n1 = norm(mixv([-g * sin(a1), cos(a1), 0], [g, 0.35, 0.05], fold)), n2 = norm(mixv([-g * sin(a2), cos(a2), 0], [g, 0.3, 0.02], fold));
    const out = [g * cos(a2), sin(a2), 0];
    for (let i = 0; i < 9; i++) { // the hand: long fingers that open at the tip
      const u = i / 8, th = mix(0.1, 1.78, u) * mix(0.42, 1, ext) + sweep, dir = norm(mixv([out[0] * sin(th), out[1] * sin(th), -cos(th)], [g * -0.03, -0.02 - u * 0.05, -1], fold));
      feather(add(add(Wr, n2, -0.004 * i), [0, -0.012 * i * fold, -0.03 * i * fold]), dir, n2, mix(mix(0.43, 0.74, sin(min(1, u * 1.15) * PI * 0.6)), 0.6 + 0.022 * i, fold), mix(0.052, 0.04, fold), 0.1 + 0.08 * (i % 4), load * (0.1 + 0.34 * u) * (1 - fold));
    }
    for (let i = 0; i < 8; i++) { // the arm
      const u = i / 7, base = mixv(mixv(S, Wr, u), [g * (0.125 + 0.035 * sin(u * PI)), 0.075 - 0.05 * u, 0.17 - 0.36 * u], fold); // folded, they lie like tiles
      feather(add(base, n1, 0.006), mixv([g * 0.12 * u, 0, -1], [g * -0.02, -0.1 - 0.06 * u, -1], fold), n1, mix(0.36 + 0.07 * u, 0.36 - 0.012 * i, fold), 0.056, 0.2 + 0.09 * (i % 3), load * 0.16 * (1 - fold));
      feather(add(base, n1, 0.014), mixv([g * 0.15 * u, 0, -1], [g * -0.02, -0.12, -1], fold), n1, mix(0.19, 0.17, fold), mix(0.05, 0.062, fold), 0.42 + 0.1 * (i % 2));
    }
    if (fold < 0.6) feather(add(S, [0, 0, 0.03]), add(Wr, S, -1), n1, hypot(...add(Wr, S, -1)) * 1.1, 0.045 * (1 - fold), 0.56);
    if (stand > 0.2 || legs > 0.05) {
      const on = add(p, body([g * 0.07, 0, 0]).map((v, j) => (j === 1 ? 0 : v)), s), hip = put([g * 0.06, -0.12, -0.05]), foot = mixv(put([g * 0.075, -0.14 - 0.24 * legs, -0.12 + 0.3 * legs]), on, stand), f = norm([sin(yaw), 0, cos(yaw)]), w = s * 0.011;
      const bar = (a, b, q) => { const d = norm(cross(add(b, a, -1), q)); emit(add(a, d, w), add(a, d, -w), add(b, d, w), 0.7, [0, 0], [0, 0], [0, 0]); emit(add(a, d, -w), add(b, d, -w), add(b, d, w), 0.7, [0, 0], [0, 0], [0, 0]); };
      bar(hip, foot, f); bar(hip, foot, [f[2], 0, -f[0]]);
      for (const t of [-0.5, 0, 0.5, PI]) bar(foot, add(foot, [sin(yaw + t), -0.12, cos(yaw + t)], s * 0.09), [0, 1, 0]);
    }
  }
  const neck = put([0, 0.085, 0.31]), head = spin(yaw + look, mix(pitch * 0.4, 0.05 + lookUp, fold), roll * 0.3 * (1 - fold)), at = v => add(neck, head(v), s);
  tube([[0, -0.05, -0.1, 0.088, 0.09], [0, 0, 0, 0.1, 0.105], [0, 0.03, 0.09, 0.09, 0.09], [0, 0.03, 0.155, 0.058, 0.06], [0, 0.026, 0.18, 0.04, 0.042]], 0.5, at);
  tube([[0, 0.028, 0.165, 0.042, 0.043], [0, 0.026, 0.25, 0.03, 0.034], [0, 0.012, 0.33, 0.016, 0.02], [0, -0.02, 0.385, 0.002, 0.003]], 0.85, at);
  return [1, -1].map(g => ({ at: at([g * 0.082, 0.047, 0.108]), to: at([g * 0.06, 0.036, 0.2]), n: norm(head([g, 0.06, 0.3])), r: 0.0235 * s }));
}
export const heading = v => [atan2(v[0], v[2]), max(-0.7, min(0.7, atan2(v[1], hypot(v[0], v[2]))))];
