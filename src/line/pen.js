// Geometry helpers. A drawing is one continuous stroke: a list of
// [x, y, z, width, brightness, matte, hang] samples. y grows downwards and z
// grows away from the viewer.

export const { sin, cos, PI, min, max, abs, floor, hypot, exp, sqrt, atan2 } = Math;
export const TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Small deterministic random source, so every visit draws the same line. */
export const seeded = seed => {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return (a = 0, b = 1) => a + (b - a) * next();
};

/** Smooth 1D noise built from incommensurate sines. */
export const drift = (t, k = 0) => (sin(t * 1.0 + k) + sin(t * 1.73 + k * 2.1) * 0.7 + sin(t * 2.91 + k * 0.7) * 0.45) / 2.15;

export const rotate = (yaw, pitch, roll = 0) => {
  const [a, b, c, d, e, f] = [cos(yaw), sin(yaw), cos(pitch), sin(pitch), cos(roll), sin(roll)];
  return (x, y, z) => {
    const x1 = x * a + z * b, z1 = -x * b + z * a;
    const y1 = y * c - z1 * d, z2 = y * d + z1 * c;
    return [x1 * e - y1 * f, x1 * f + y1 * e, z2];
  };
};

const W = 2.5;

export class Pen {
  constructor(x = 0, y = 0, z = 0, w = W, b = 1) {
    this.p = [[x, y, z, w, b, 0, 0]];
    this.marks = {};
  }

  get end() {
    return this.p[this.p.length - 1];
  }

  /** Direction of travel at the end of the stroke. */
  get heading() {
    const b = this.end;
    for (let i = this.p.length - 2; i >= 0; i--) {
      const a = this.p[i], l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 1) return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    }
    return [1, 0];
  }

  mark(name) {
    this.marks[name] = this.p.length - 1;
    return this;
  }

  /** Add f(t) for t in (0, 1]; missing width and brightness carry over. */
  curve(f, n) {
    for (let i = 1; i <= n; i++) {
      const q = f(i / n), e = this.end;
      this.p.push([q[0], q[1], q[2] ?? 0, q[3] ?? e[3], q[4] ?? e[4], q[5] ?? 0, q[6] ?? 0]);
    }
    return this;
  }

  /** Straight run, easing width and brightness. */
  line(x, y, z = 0, w, b, n) {
    const e = this.end;
    const steps = n || max(2, floor(hypot(x - e[0], y - e[1], z - e[2]) / 5));
    return this.curve(t => [mix(e[0], x, t), mix(e[1], y, t), mix(e[2], z, t), mix(e[3], w ?? e[3], t), mix(e[4], b ?? e[4], t)], steps);
  }

  /** Flow to a point, leaving in the current direction and arriving along (hx, hy). */
  flow(x, y, hx = 1, hy = 0, { k = 0.45, z = 0, w = W, b = 1, out } = {}) {
    const e = this.end, [ox, oy] = out || this.heading;
    const l = hypot(x - e[0], y - e[1]) * k;
    const c1 = [e[0] + ox * l, e[1] + oy * l], c2 = [x - hx * l, y - hy * l];
    return this.curve(t => {
      const u = 1 - t, a = u * u * u, q = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      const s = t * t * (3 - 2 * t);
      return [a * e[0] + q * c1[0] + c * c2[0] + d * x, a * e[1] + q * c1[1] + c * c2[1] + d * y, mix(e[2], z, s), mix(e[3], w, s), mix(e[4], b, s)];
    }, max(8, floor((l / k) / 5)));
  }

  /** Even spacing plus rounded corners; returns the finished drawing. */
  finish(step = 5, round = 2) {
    const out = [], src = this.p, at = {};
    const names = Object.entries(this.marks).sort((a, b) => a[1] - b[1]);
    let carry = 0, m = 0;
    out.push(src[0].slice());
    for (let i = 1; i < src.length; i++) {
      const a = src[i - 1], b = src[i];
      const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      let d = step - carry;
      while (d <= l) {
        const t = d / l;
        out.push(a.map((v, k) => v + (b[k] - v) * t));
        d += step;
      }
      carry = l - (d - step);
      while (m < names.length && names[m][1] <= i) at[names[m++][0]] = out.length - 1;
    }
    let p = out;
    for (let r = 0; r < round; r++) {
      p = p.map((q, i) => {
        if (i === 0 || i === p.length - 1) return q;
        const a = p[i - 1], b = p[i + 1];
        return q.map((v, k) => v * 0.5 + (a[k] + b[k]) * 0.25);
      });
    }
    return { p, marks: at };
  }
}

/** Bounding box of a slice of a drawing: [x0, y0, x1, y1]. */
export const boxOf = (p, from = 0, to = p.length - 1) => {
  const b = [1e9, 1e9, -1e9, -1e9];
  for (let i = from; i <= to; i++) {
    b[0] = min(b[0], p[i][0]);
    b[1] = min(b[1], p[i][1]);
    b[2] = max(b[2], p[i][0]);
    b[3] = max(b[3], p[i][1]);
  }
  return b;
};

/** Pack samples for the GPU: positions + width, and brightness, arc length, matte, hang. */
export const pack = (p, s0 = 0) => {
  const n = p.length, pos = new Float32Array(n * 4), aux = new Float32Array(n * 4);
  let s = s0;
  for (let i = 0; i < n; i++) {
    const q = p[i];
    if (i) s += hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1], q[2] - p[i - 1][2]);
    pos.set([q[0], q[1], q[2], q[3]], i * 4);
    aux.set([q[4], q[7] ?? s, q[5], q[6]], i * 4);
  }
  return { pos, aux, count: n };
};
