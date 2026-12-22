// One drawing per project, article and page. Each starts at the left, ends at
// the right (or below), and never lifts the pen.
import { Pen, rotate, seeded, drift, clamp, mix, smooth, boxOf, sin, cos, PI, TAU, min, max, abs, floor, exp, sqrt, hypot } from './pen';

const near = (z, r, a = 1, b = 0.26) => mix(a, b, smooth(-r, r, z));
const thick = (z, r, a = 3.4, b = 1.2) => mix(a, b, smooth(-r, r, z));

// ---------------------------------------------------------------- opening
/** Honey poured from above, coiling into a heap, then running on. */
const pour = () => {
  const r = rotate(0, 0.40), pen = new Pen(0, -1500, 0, 3.6);
  const top = -40, loops = 10;
  pen.curve(t => [5 * sin(t * 9) * (1 - t), mix(-1500, top - 26, t), 0, mix(3.4, 5.2, t)], 260);
  pen.curve(t => {
    const a = t * TAU * loops - PI / 2;
    const R = mix(16, 176, Math.pow(t, 0.66)) + 6 * sin(a * 0.31);
    const y = top + 98 * Math.pow(t, 1.1);
    const [x, yy, z] = r(R * cos(a) * smooth(0, 0.05, t), y, R * sin(a) * smooth(0, 0.05, t));
    return [x, yy, z, mix(6.2, 10.4, Math.pow(t, 0.7)) * mix(1.08, 0.8, smooth(-160, 160, z)), near(z, 190, 1, 0.62)];
  }, 1500);
  const e = pen.end;
  pen.flow(e[0] + 330, e[1] + 26, 1, 0.02, { k: 0.5, w: 4.2, b: 1 });
  pen.mark('hold');
  pen.curve(t => [e[0] + 330 + 520 * t, e[1] + 26 + 8 * sin(t * 7) * t, 0, mix(4.2, 2.8, t)], 90);
  return pen;
};

// ---------------------------------------------------------------- projects
/** Tangle to coil: noise that learns a pattern. */
const model = () => {
  const pen = new Pen(-820, 30), cx = -300, R = 232;
  pen.flow(cx - 60, 10, 0.9, -0.3, { k: 0.5 });
  const T = 22;
  const ball = t => {
    const a = t * TAU * T, k = smooth(0, 0.05, t) * mix(1, 0.72, smooth(0.8, 1, t));
    const calm = smooth(0.55, 1, t), m = mix(1, 0.18, calm);
    const tilt = t * PI * 5 + 0.9 * drift(t * 60, 2) * m, spin = t * PI * 7.5 + 0.9 * drift(t * 47, 5) * m;
    const q = R * k * (1 - 0.34 * m * (0.5 + 0.5 * drift(t * 133, 1)));
    const u = rotate(mix(spin, PI * 7.5, calm), mix(tilt, PI * 5, calm));
    const [x, y, z] = u(q * cos(a), q * sin(a), 26 * m * sin(a * 2.3));
    return [cx + x, y, z];
  };
  const s0 = pen.end;
  pen.curve(t => {
    const [x, y, z] = ball(t), j = smooth(0, 0.012, t);
    return [mix(s0[0], x, j), mix(s0[1], y, j), z * j, thick(z, R, 2.7, 0.7), near(z, R * 0.95, 1, 0.16)];
  }, 5200);
  pen.mark('noise');
  const e = pen.end, turns = 10.5, x0 = -70, len = 640;
  pen.curve(t => {
    const a = t * TAU * turns + PI, A = 158 * Math.pow(1 - t, 0.9);
    const j = smooth(0, 0.07, t), z = A * cos(a);
    return [mix(e[0], x0 + len * t + A * 0.34 * cos(a), j), mix(e[1], A * sin(a), j), mix(e[2], z, j), thick(z, 170, 4.4, 1.5), near(z, 170, 1, 0.3)];
  }, 2200);
  pen.flow(900, 0, 1, 0, { w: 3, k: 0.4 });
  return pen;
};

/** A spiral staircase: each lesson stands on the one before. */
const stairs = () => {
  const N = 21, turn = 1.42, r0 = 40, r1 = 250, rise = 37, start = 2.25;
  const cam = rotate(0, 0.21), H = N * rise;
  const at = (r, i, h) => {
    const a = start - (i / N) * TAU * turn;
    const [x, y, z] = cam(r * cos(a), H / 2 - h, -r * sin(a));
    return [x, y, z, thick(z, 250, 3.9, 0.95), near(z, 250, 1, 0.26)];
  };
  const pen = new Pen(-820, 300);
  const first = at(r0, 0, 0);
  pen.flow(first[0], first[1], 0.6, -0.4, { z: first[2], w: first[3], b: first[4], k: 0.5 });
  const seg = (a, b, n, w = 1, l = 1) => pen.curve(t => {
    const q = at(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t));
    return [q[0], q[1], q[2], q[3] * w, q[4] * l];
  }, n);
  for (let i = 0; i < N; i++) {
    const h = i * rise;
    seg([r0, i, h], [r1, i, h], 34);                    // nose of the tread
    seg([r1, i, h], [r1, i, h - rise * 0.92], 8, 0.6, 0.7); // riser, down and back
    seg([r1, i, h - rise * 0.92], [r1, i, h], 8, 0.6, 0.7);
    seg([r1, i, h], [r1, i + 1, h], 18);                // rim
    seg([r1, i + 1, h], [r0, i + 1, h], 34, 0.55, 0.6); // back edge
    seg([r0, i + 1, h], [r0, i + 1, h + rise], 6);      // up
    if (i === 10) pen.mark('half');
  }
  seg([r0, N, H], [r1, N, H], 34);
  pen.flow(860, -400, 1, 0, { k: 0.42, w: 2.8 });
  return pen;
};

/** The sheet at the bottom of the well. Returned so the page can light the same cell. */
const well = (fall = 330) => {
  const pen = new Pen(-820, -330), cam = rotate(0, 0.40), top = -330;
  const R = 330, depth = 330, turns = 13;
  pen.flow(-R, top + 4, 0.4, 0.1, { k: 0.35, w: 2.6 });
  const s = pen.end;
  pen.curve(t => {
    const a = PI + t * TAU * turns, q = Math.pow(1 - t, 1.12), r = 5 + (R - 5) * q;
    const y = top + depth * Math.pow(1 - q, 2.1) * 1.02 + depth * 0.12 * t;
    const [x, yy, z] = cam(r * cos(a), y - top, r * sin(a)), j = smooth(0, 0.02, t);
    return [mix(s[0], x, j), mix(s[1], yy + top, j), z, thick(z, 300, 4.0, 1.1) , near(z, 300, 1, 0.22)];
  }, 3200);
  pen.mark('throat');
  const g0 = pen.end[1], floorY = g0 + fall;
  // the sheet is a skin of the same liquid: it sags where the drop lands,
  // ripples once around the dent, and hangs a little at its edges
  const flat = rotate(0.40, 0.74);
  const cw = 71, ch = 67, cols = 11, rows = 9, tc = 5, tr = 4;
  const sag = (u, v) => {
    const d = hypot(u, v * 1.05);
    return 205 * exp(-Math.pow(d / 142, 2)) - 18 * exp(-Math.pow((d - 222) / 72, 2)) + 12 * Math.pow(d / 417, 4) + 5 * drift(u / 90 + v / 70, 3);
  };
  const at = (c, r) => {
    const u = (c - tc - 0.5) * cw, v = (r - tr - 0.5) * ch;
    const [x, y, z] = flat(u, sag(u, v), -v);
    return [x, floorY + y, z];
  };
  const hit = at(tc + 0.5, tr + 0.5);
  pen.line(hit[0], hit[1] - 14, hit[2], 3.4, 1);
  pen.mark('land');
  // fill the cell until it is solid
  const e = pen.end, L = 13;
  pen.curve(t => {
    const row = min(L - 1, floor(t * L)), f = t * L - row, dir = row % 2 ? 1 - f : f;
    const q = at(tc + 0.08 + 0.84 * dir, tr + 0.09 + 0.82 * (row / (L - 1))), j = smooth(0, 0.03, t);
    return [mix(e[0], q[0], j), mix(e[1], q[1], j), mix(e[2], q[2], j), 3.9, 1, 1];
  }, 1300);
  // once round the edge, to make it square
  [[0.07, 0.08], [0.93, 0.08], [0.93, 0.92], [0.07, 0.92], [0.07, 0.08], [0.93, 0.08], [0.93, 0.92]].forEach(([u, v]) => {
    const q = at(tc + u, tr + v), a = pen.end;
    pen.curve(t => [mix(a[0], q[0], t), mix(a[1], q[1], t), mix(a[2], q[2], t), 3.4, 1, 1], 16);
  });
  pen.mark('lit');
  // strands gather weight and light towards the dent and towards the viewer
  const thin = (q, c, r) => {
    const d = hypot((c - tc - 0.5) * cw, (r - tr - 0.5) * ch), g = exp(-Math.pow(d / 155, 2));
    return [q[0], q[1], q[2], thick(q[2], 330, 2.1, 0.85) + 1.5 * g, min(1, near(q[2], 330, 0.95, 0.24) + 0.45 * g)];
  };
  const go = (c0, r0, c1, r1) => {
    const n = max(3, floor(hypot((c1 - c0) * cw, (r1 - r0) * ch) / 6));
    pen.curve(t => thin(at(mix(c0, c1, t), mix(r0, r1, t)), mix(c0, c1, t), mix(r0, r1, t)), n);
  };
  go(tc + 0.92, tr + 0.91, tc + 1, tr + 1);
  go(tc + 1, tr + 1, tc + 1, 0);
  go(tc + 1, 0, 0, 0);
  for (let r = 0; r <= rows; r++) {
    const l = r % 2 === 0;
    go(l ? 0 : cols, r, l ? cols : 0, r);
    if (r < rows) go(l ? cols : 0, r, l ? cols : 0, r + 1);
  }
  if (rows % 2) go(0, rows, cols, rows); // back along the near edge to the far corner
  for (let c = cols; c >= 0; c--) {
    const l = (cols - c) % 2 === 0;
    go(c, l ? rows : 0, c, l ? 0 : rows);
    if (c > 0) go(c, l ? 0 : rows, c - 1, l ? 0 : rows);
  }
  pen.mark('sheet');
  go(0, 0 + (cols % 2 ? rows : 0), 0, 0);
  go(0, 0, cols, 0);
  pen.flow(860, floorY + 70, 1, 0, { k: 0.4, w: 2.6, out: [1, 0.35] });
  return pen;
};

/** Question, silence, answer. */
const syllables = (t, seed) => {
  const v = abs(sin(t * PI * 2.6 + seed)) * 0.75 + abs(sin(t * PI * 5.3 + seed * 1.7)) * 0.35;
  return Math.pow(sin(clamp(t) * PI), 0.55) * (0.22 + 0.78 * Math.pow(v, 1.25));
};
const burst = (pen, x0, len, amp, turns, seed, y = 0) => pen.curve(t => {
  const a = t * TAU * turns, A = amp * syllables(t, seed), z = A * 0.8 * cos(a);
  return [x0 + len * t + A * 0.10 * cos(a), y + A * sin(a), z, thick(z, 130, 3.9, 1.5), near(z, 150, 1, 0.36)];
}, floor(turns * 64));
const voice = () => {
  const pen = new Pen(-900, 0);
  pen.line(-640, 0, 0, 2.8, 1);
  burst(pen, -640, 480, 205, 20, 0.5);
  pen.mark('asked');
  pen.line(150, 0, 0, 2.2, 1);
  pen.mark('quiet');
  burst(pen, 150, 520, 235, 21, 2.1);
  pen.line(900, 0, 0, 2.8, 1);
  return pen;
};

/** A sheaf of possible quarters leaving one present. */
const forecast = () => {
  const pen = new Pen(-860, 40), rnd = seeded(11), n = 23, len = 830, x0 = -300;
  pen.flow(x0, 0, 1, -0.06, { k: 0.4, w: 5 });
  const ends = Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n * 2 - 1;
    return { y: 300 * Math.sign(u) * Math.pow(abs(u), 1.35), z: rnd(-240, 240), k: rnd(0, 9), l: rnd(0.84, 1.06) };
  });
  // widest first, the likely middle last and brightest
  const order = ends.map((e, i) => [abs(i - n / 2), e]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  order.forEach((e, i) => {
    const mid = i / (n - 1);
    const at = t => {
      const s = Math.pow(t, 1.45), w = 17 * sin(t * PI) * drift(t * 6, e.k);
      return [x0 + len * e.l * t, e.y * s + w, e.z * s, mix(4.6, mix(0.95, 2.0, mid * mid), smooth(0, 0.42, t)), mix(1, near(e.z * s, 260, 0.92, 0.3), smooth(0, 0.35, t))];
    };
    const last = i === order.length - 1;
    pen.curve(at, 170);
    if (!last) pen.curve(t => at(1 - t), 170);
    else pen.mark('likely');
  });
  pen.flow(900, pen.end[1] + 12, 1, 0, { w: 2.8 });
  return pen;
};

/** A market as terrain: calm, climbing, storm. */
const terrain = () => {
  const rows = 13, w = 1080, pen = new Pen(-900, 210), cam = rotate(0.0, 0.60);
  const height = (u, v) => {
    const calm = 7 * drift(u * 30 + v * 3, 1);
    const climb = 150 * smooth(0.3, 0.62, u) * (0.75 + 0.25 * drift(v * 7 + u * 5, 4)) + 14 * drift(u * 26 + v * 4, 2) * smooth(0.28, 0.45, u);
    const storm = smooth(0.62, 0.74, u) * (1 - smooth(0.93, 1, u)) * (190 * Math.pow(abs(drift(u * 40 + v * 1.5, 2)), 1.1) * (0.72 + 0.28 * sin(v * 5 + 1)) + 34 * drift(u * 22 - v * 1.6, 7));
    return (calm + climb * (1 - 0.55 * smooth(0.8, 1, u)) + storm) * (0.45 + 0.55 * sin(PI * clamp(v * 0.9 + 0.08)));
  };
  const at = (u, row) => {
    const v = row / (rows - 1);
    const [x, y, z] = cam((u - 0.5) * w, 150 - height(u, v), mix(-300, 330, v));
    const fade = smooth(0, 0.04, u) * (1 - smooth(0.96, 1, u));
    return [x, y, z, mix(3.1, 0.9, v), mix(1, 0.24, Math.pow(v, 0.8)) * mix(0.35, 1, fade)];
  };
  const a = at(0, 0);
  pen.flow(a[0], a[1], 1, 0, { z: a[2], w: a[3], b: a[4] });
  // near row first; travel there and back
  for (let r = 0; r < rows; r++) {
    pen.curve(t => at(r % 2 ? 1 - t : t, r), 330);
    if (r < rows - 1) pen.curve(t => at(r % 2 ? 0 : 1, r + t), 8);
  }
  pen.flow(900, -170, 1, 0, { w: 2.6 });
  return pen;
};

/** Two searches, one by keyword and one by meaning, twisted into one answer. */
const braid = () => {
  const pen = new Pen(-880, 0, 0, 3), turns = 3.6, x0 = -560, len = 900, A = 150;
  const cam = rotate(0, 0.12);
  const env = t => Math.pow(sin(clamp(t, 0, 1) * PI * 0.985), 0.62);
  const at = (t, ph) => {
    const a = t * TAU * turns + ph, q = A * env(t);
    const [, y, z] = cam(0, q * sin(a), q * cos(a));
    return [x0 + len * t, y, z, thick(z, 150, 5.4, 1.8), near(z, 150, 1, 0.28)];
  };
  pen.line(x0, 0, 0, 3.2, 1);
  pen.curve(t => at(t, 0), 620);
  // back along the other strand, stepping across as rungs do
  const rungs = 26;
  for (let i = 0; i < rungs; i++) {
    const t0 = 1 - (i + 0.5) / rungs, t1 = 1 - (i + 1) / rungs;
    pen.curve(t => at(mix(1 - i / rungs, t0, t), PI), 14);
    const a = at(t0, PI), b = at(t0, 0);
    const rung = t => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(1.7, 0.9, sin(t * PI)), near(mix(a[2], b[2], t), 150, 0.62, 0.24)];
    pen.curve(rung, 26);
    pen.curve(t => rung(1 - t), 26);
    pen.curve(t => at(mix(t0, t1, t), PI), 14);
  }
  pen.curve(t => at(t, PI), 620);
  pen.flow(880, 0, 1, 0, { w: 6 });
  return pen;
};

/** A cairn: stones balanced by hand, a marker for whoever comes next. */
const cairn = () => {
  const pen = new Pen(-840, 300), tilt = rotate(0, 0.30);
  const stones = [
    [0, 218, 236, 78, 0.03, 6], [26, 84, 176, 60, -0.05, 5.2], [-16, -20, 138, 48, 0.07, 4.6],
    [14, -104, 98, 40, -0.08, 4.2], [-4, -176, 66, 33, 0.10, 3.6], [8, -232, 36, 25, -0.05, 3],
  ];
  pen.flow(-200, 292, 1, -0.1, { k: 0.4 });
  stones.forEach(([cx, cy, rx, ry, lean, turns], k) => {
    const T = turns + 1.5, e = pen.end;
    const shape = a => 1 + 0.05 * sin(a * 2 + k * 2) + 0.035 * sin(a * 3 + k);
    pen.curve(t => {
      const a = PI * 0.86 + t * TAU * T, v = mix(0.92, -0.92, t);
      const ring = sqrt(max(0, 1 - Math.pow(abs(v), 2.7)));
      const q = tilt(rx * ring * shape(a) * cos(a), 0, rx * 0.72 * ring * shape(a + 1) * sin(a));
      const y = cy + v * ry + q[1] + lean * q[0], j = smooth(0, 0.05, t);
      const z = q[2];
      return [mix(e[0], cx + q[0], j), mix(e[1], y, j), z, thick(z, rx * 0.8, 3.7, 1), near(z, rx * 0.75, 1, 0.13)];
    }, floor(T * (60 + rx * 0.5)));
  });
  pen.flow(860, -120, 1, 0.1, { k: 0.42, w: 2.6, out: [0.95, -0.3] });
  return pen;
};

/** Recorded calls as grooves on a record. */
const record = () => {
  const pen = new Pen(-880, 60), cam = rotate(0.0, 0.98, -0.10), turns = 15, R = 400;
  const at = t => {
    const a = PI + t * TAU * turns, r = mix(R, 74, t);
    const talk = Math.pow(clamp(0.5 + 0.8 * drift(t * 58, 3)), 1.6) * smooth(0, 0.05, t) * (1 - smooth(0.94, 1, t));
    const q = r + 10.5 * talk * sin(a * 47);
    const [x, y, z] = cam(q * cos(a), 0, q * sin(a));
    return [x, y, z, thick(z, 380, 2.7, 0.95), near(z, 380, 1, 0.24)];
  };
  const a = at(0);
  pen.flow(a[0], a[1], 0.1, 0.6, { z: a[2], k: 0.4 });
  pen.curve(at, 9800);
  const label = pen.end;
  pen.curve(t => {
    const b = PI + t * TAU * 1.0, r = mix(74, 60, t);
    const [x, y, z] = cam(r * cos(b), 0, r * sin(b));
    return [x, y, z, mix(label[3], 3.4, t), 1];
  }, 90);
  // the arm lifts away, first across the hub and then out
  pen.flow(880, -190, 1, 0.05, { k: 0.52, w: 3, out: [0.25, -1] });
  return pen;
};

/** Five kinds of invoice, sorted without being told how. */
const sheets = () => {
  const pen = new Pen(-900, 250), n = 5, sw = 210, sh = 290;
  const kinds = [
    [[0.12, 0.12, 0.5], [0.12, 0.2, 0.4], [0.12, 0.4, 0.88], [0.12, 0.5, 0.88], [0.12, 0.6, 0.88], [0.6, 0.82, 0.88]],
    [[0.55, 0.12, 0.88], [0.55, 0.2, 0.88], [0.12, 0.36, 0.7], [0.12, 0.44, 0.6], [0.12, 0.7, 0.88], [0.12, 0.8, 0.88]],
    [[0.3, 0.13, 0.7], [0.12, 0.32, 0.88], [0.12, 0.4, 0.88], [0.12, 0.48, 0.88], [0.12, 0.56, 0.88], [0.12, 0.64, 0.88], [0.3, 0.86, 0.7]],
    [[0.12, 0.14, 0.42], [0.12, 0.3, 0.42], [0.12, 0.46, 0.42], [0.12, 0.62, 0.42], [0.56, 0.78, 0.88], [0.56, 0.86, 0.88]],
    [[0.12, 0.55, 0.88], [0.12, 0.63, 0.88], [0.12, 0.71, 0.88], [0.12, 0.79, 0.88], [0.12, 0.87, 0.5]],
  ];
  for (let i = n - 1; i >= 0; i--) {
    const u = i - (n - 1) / 2, cam = rotate(-0.55, 0.06);
    const at = (x, y, w = 2.8, b = 1) => {
      const [a, c, z] = cam((x - 0.5) * sw, (y - 0.5) * sh, 0);
      const zz = z + u * 135, f = near(zz, 420, 1, 0.24);
      return [a + u * 204, c - u * 22, zz, w * mix(1.2, 0.62, smooth(-330, 330, zz)), b * f];
    };
    const seg = (x0, y0, x1, y1, w, b) => pen.curve(t => at(mix(x0, x1, t), mix(y0, y1, t), w, b), max(6, floor(hypot((x1 - x0) * sw, (y1 - y0) * sh) / 5)));
    const s = at(0, 1);
    if (i === n - 1) pen.flow(s[0], s[1], 1, 0, { z: s[2], w: s[3], b: s[4], k: 0.3 });
    else pen.line(s[0], s[1], s[2], 0.7, 0.16, 40);
    seg(0, 1, 1, 1);
    seg(1, 1, 1, 0);
    seg(1, 0, 0, 0);
    // walk down the left margin, writing each row and coming back along it
    let y = 0;
    for (const [x0, yy, x1] of kinds[i]) {
      seg(0, y, 0, yy);
      seg(0, yy, x0, yy, 0.9, 0.4);
      seg(x0, yy, x1, yy, 2.3, 0.85);
      seg(x1, yy, x0, yy, 2.3, 0.85);
      seg(x0, yy, 0, yy, 0.9, 0.4);
      y = yy;
    }
    seg(0, y, 0, 1);
  }
  pen.flow(-60, 330, 1, 0, { k: 0.5, w: 2.6, out: [0.5, 1] });
  pen.flow(900, 300, 1, 0, { w: 2.8 });
  return pen;
};

/** A truck, in and out of the yard, in one stroke. */
const truck = () => {
  const g = 210, pen = new Pen(-900, g, 0, 3);
  const P = (pts, w = 3.4) => pts.forEach(([x, y]) => pen.line(x, y, 0, w, 1));
  const wheel = (cx, r) => {
    pen.line(cx, g, 0, 3.4, 1);
    pen.curve(t => { const a = PI / 2 - t * TAU * 1; return [cx + r * cos(a), g - r + r * sin(a), 0, 3.9, 1]; }, 90);
    pen.curve(t => { const a = PI / 2 - t * TAU * 2, q = mix(r, r * 0.42, smooth(0, 0.5, t)); return [cx + q * cos(a), g - r + q * sin(a), 0, 2.2, 0.72]; }, 110);
    pen.curve(t => { const a = PI / 2, q = mix(r * 0.42, r, t); return [cx + q * cos(a), g - r + q * sin(a), 0, 1.6, 0.6]; }, 12);
  };
  const R = 47;
  // wheels sit on the road the line has been running along
  wheel(-400, R); wheel(-290, R);
  pen.line(140, g, 0, 3, 1);
  wheel(196, R); wheel(420, R);
  pen.line(500, g, 0, 3, 1);
  // and the body comes back over the top
  P([[500, g - 44]]);
  pen.flow(486, g - 128, -0.25, -1, { k: 0.4, w: 3.4 });
  pen.flow(398, g - 258, -1, -0.06, { k: 0.45, w: 3.4 });
  P([[276, g - 262], [276, g - 62]]);
  P([[232, g - 62], [232, g - 380]]);
  pen.flow(214, g - 396, -1, 0, { k: 0.5, w: 3.4 });
  P([[-446, g - 396]]);
  pen.flow(-462, g - 380, 0, 1, { k: 0.5, w: 3.4 });
  P([[-462, g - 62]]);
  P([[270, g - 62]], 2.6);
  // ribs of the trailer, walked back and forth
  for (let i = 0; i < 12; i++) {
    const x = 200 - i * 57;
    pen.curve(t => [mix(i ? x + 57 : 270, x, t), g - 62, 0, 2.6, 1], 12);
    pen.curve(t => [x, mix(g - 62, g - 374, t), 0, 1.3, 0.42], 60);
    pen.curve(t => [x, mix(g - 374, g - 62, t), 0, 1.3, 0.42], 60);
  }
  pen.curve(t => [mix(-427, 276, t), g - 62, 0, 2.6, 1], 120);
  // window, then away
  pen.curve(t => [276, mix(g - 62, g - 150, t), 0, 3, 1], 20);
  P([[312, g - 150]], 2);
  P([[312, g - 226]], 2);
  P([[388, g - 226]], 2);
  pen.flow(446, g - 150, 0.3, 1, { k: 0.4, w: 2 });
  P([[312, g - 150]], 2);
  P([[486, g - 128]], 2);
  pen.flow(500, g - 20, 0, 1, { k: 0.4, w: 3 });
  P([[500, g]], 3);
  pen.line(900, g, 0, 3, 1);
  return pen;
};

/** An engraver's rosette with one patch that does not line up. */
const rosette = () => {
  const pen = new Pen(-880, 20), R = 292, k = 31, m = 12;
  const patch = (x, y) => {
    const c = cos(0.3), s = sin(0.3), u = (x - 158) * c + (y + 92) * s, v = -(x - 158) * s + (y + 92) * c;
    return smooth(84, 80, abs(u)) * smooth(56, 52, abs(v));
  };
  const at = t => {
    const a = PI + t * TAU * m;
    const f = a * k / m;
    const r = R * (0.63 + 0.25 * cos(f) + 0.115 * cos(f * 2 + a * 0.0) );
    const x = r * cos(a), y = r * sin(a), q = patch(x, y), z = 70 * sin(f);
    return [x + q * 13, y - q * 15, z, mix(1.75, 2.1, q), mix(near(z, 80, 0.86, 0.4), 1, q)];
  };
  const a = at(0);
  pen.flow(a[0], a[1], 0.2, -1, { k: 0.4, w: 2 });
  pen.curve(at, 11000);
  pen.flow(880, 60, 1, 0, { k: 0.5, w: 2.8 });
  return pen;
};

/** The top bar of a screen, and a voice hanging from it like a drop. */
const island = () => {
  const top = -170, h = 190, w = 330, pen = new Pen(-900, top, 0, 3.2), r = h / 2;
  const arc = (cx, cy, rad, a0, a1, n = 60) => pen.curve(t => { const a = mix(a0, a1, t); return [cx + rad * cos(a), cy + rad * sin(a), 0, 4.6, 1]; }, n);
  const x0 = -w, x1 = w, k = 52;
  pen.line(x0 - k, top, 0, 4.2, 1);
  arc(x0 - k, top + k, k, -PI / 2, 0, 30);
  pen.line(x0, top + k + 26, 0, 4.6, 1);
  arc(x0 + r, top + k + 26, r, PI, PI / 2, 50);
  pen.line(x1 - r, top + k + 26 + r, 0, 4.6, 1);
  arc(x1 - r, top + k + 26, r, PI / 2, 0, 50);
  pen.line(x1, top + k, 0, 4.6, 1);
  arc(x1 + k, top + k, k, PI, PI * 1.5, 30);
  // back across under the bar, speaking, and out again
  const y = top + k + 6;
  pen.curve(t => [mix(x1 + k, x1 + 4, t), mix(top, top + 6, t), 0, 4.2, 1], 10);
  pen.line(x1 - 60, top + 8, 0, 4.2, 1);
  pen.flow(x1 - 80, y + 24, -1, 0.1, { k: 0.8, w: 2.6 });
  const s = pen.end;
  pen.curve(t => {
    const A = 70 * syllables(t, 0.9), a = t * TAU * 17, z = A * cos(a);
    return [mix(s[0], x0 + 90, t), mix(s[1], y + 26, smooth(0, 0.2, t)) + A * sin(a), z, thick(z, 70, 3.8, 1.6), near(z, 80, 1, 0.4)];
  }, 1100);
  pen.flow(x0 + 30, top + 8, 0.2, -1, { k: 0.7, w: 3 });
  pen.line(x1 + k, top, 0, 4.4, 1);
  pen.line(900, top, 0, 3.2, 1);
  return pen;
};

// ---------------------------------------------------------------- articles
/** Handwriting on the left, exact steps on the right. */
const readCompute = () => {
  const pen = new Pen(-880, 60);
  pen.flow(-640, 40, 1, 0, { w: 3 });
  const T = 13;
  pen.curve(t => {
    const a = t * TAU * T - PI / 2, h = 82 + 66 * drift(t * 31, 2), w = 34 + 14 * drift(t * 23, 6), j = smooth(0, 0.06, t) * (1 - smooth(0.94, 1, t));
    const z = 60 * cos(a);
    return [-640 + 640 * t + j * w * cos(a) * 1.5, 40 - j * (h + h * sin(a)) * 0.95 + 10 * drift(t * 9, 1) * j, z * j, mix(2.4, 3.6, 0.5 + 0.5 * cos(a + 0.6)), 1];
  }, 1900);
  pen.line(60, 40, 0, 2.8, 1);
  const s = 82;
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * s, up = 40 - 33 * (i + 1);
    pen.line(x, up, 0, 2.8, 1, 18);
    pen.line(x + s, up, 0, 2.8, 1, 18);
    pen.line(x + s, 40, 0, 2.8, 1, 18);
  }
  pen.line(900, 40, 0, 2.8, 1);
  return pen;
};

/** Effort only where the text is hard to guess. */
const patches = () => {
  const pen = new Pen(-880, 0), hard = [[-600, 5, 96], [-330, 2, 44], [-200, 9, 168], [150, 3, 66], [300, 7, 132], [590, 2, 40]];
  for (const [x, n, A] of hard) {
    pen.line(x, 0, 0, 2.6, 1);
    const len = n * 24;
    pen.curve(t => {
      const a = t * TAU * n, q = A * Math.pow(sin(t * PI), 0.6), z = q * cos(a);
      return [x + len * t + q * 0.28 * (cos(a) - 1) * sin(t * PI), q * sin(a), z, thick(z, A, 4, 1.5), near(z, A, 1, 0.34)];
    }, n * 90);
  }
  pen.line(900, 0, 0, 2.6, 1);
  return pen;
};

/** The same exchange twice: a long wait, then a short one. */
const wait = () => {
  const pen = new Pen(-880, -130);
  pen.line(-620, -130, 0, 2.8, 1);
  burst(pen, -620, 260, 104, 14, 0.6, -130);
  pen.line(380, -130, 0, 2.2, 1);
  burst(pen, 380, 220, 104, 12, 2.2, -130);
  // round the end and home again
  const r = 130;
  pen.line(640, -130, 0, 2.8, 1);
  pen.curve(t => [640 + r * sin(t * PI), -r * cos(t * PI), 0, 2.8, 1], 80);
  pen.line(560, 130, 0, 2.8, 1);
  pen.curve(t => {
    const u = 1 - t, a = u * TAU * 14, A = 104 * syllables(u, 0.6), z = A * 0.8 * cos(a);
    return [300 + 260 * u, 130 + A * sin(a), z, thick(z, 110, 3.9, 1.5), near(z, 120, 1, 0.36)];
  }, 900);
  pen.line(156, 130, 0, 2.2, 1);
  pen.curve(t => {
    const u = 1 - t, a = u * TAU * 12, A = 104 * syllables(u, 2.2), z = A * 0.8 * cos(a);
    return [-64 + 220 * u, 130 + A * sin(a), z, thick(z, 110, 3.9, 1.5), near(z, 120, 1, 0.36)];
  }, 780);
  pen.line(-560, 130, 0, 2.8, 1);
  pen.curve(t => [-560 - 68 * sin(t * PI), 198 - 68 * cos(t * PI), 0, 2.8, 1], 46);
  pen.line(860, 266, 0, 2.8, 1);
  return pen;
};

// ---------------------------------------------------------------- landing only
/** The eye. The pen retraces the lid to reach the iris, so nothing is left dangling. */
const eye = () => {
  const W = 1000, rnd = seeded(23), pen = new Pen(-900, 150);
  const lid = t => [-W / 2 + W * t, 70 - 300 * Math.pow(sin(PI * Math.pow(t, 0.86)), 0.86) + 26 * t * -1, 0];
  const low = t => [-W / 2 + W * t, 70 + 168 * Math.pow(sin(PI * Math.pow(t, 1.12)), 1.12) - 26 * t, 0];
  const I = 232, ix = -4, iy = -18, P = 90;
  const topAt = x => lid(clamp((x + W / 2) / W))[1] + 5;
  const botAt = x => low(clamp((x + W / 2) / W))[1] - 3;
  pen.flow(-W / 2, 70, 0.7, 0.35, { k: 0.4, w: 3.4 });
  // upper lid, letting out a lash every so often
  const lashes = 37;
  let t0 = 0;
  for (let i = 0; i < lashes; i++) {
    const t1 = clamp((i + 0.7 + rnd(-0.25, 0.25)) / (lashes + 0.4) * 0.93 + 0.055), a0 = t0;
    pen.curve(t => [...lid(mix(a0, t1, t)), 5.0 * Math.pow(sin(PI * clamp(mix(a0, t1, t), 0.03, 0.97)), 0.5) + 1, 1], 9);
    const [x, y] = lid(t1), out = t1 * 2 - 1;
    const len = (52 + 92 * smooth(0.1, 0.8, t1)) * rnd(0.72, 1.12) * smooth(0, 0.16, t1);
    const dx = out * 0.95 + 0.16 + rnd(-0.12, 0.12), bend = rnd(0.32, 0.58);
    // a lash leaves forward, then curls up; out and back along the same path
    const hair = u => [x + len * (dx * u + 0.12 * u), y + len * (0.16 * u - (0.72 + bend) * u * u), -40 * u, mix(3.0, 0.35, Math.pow(u, 0.8)), mix(1, 0.85, u)];
    pen.curve(hair, 26);
    pen.curve(u => hair(1 - u), 26);
    t0 = t1;
  }
  const a1 = t0;
  pen.curve(t => [...lid(mix(a1, 1, t)), mix(4, 3, t), 1], 12);
  // lower lid back, with a few short lashes
  for (let i = 0; i < 26; i++) {
    const a = 1 - i / 26, b = 1 - (i + 1) / 26;
    pen.curve(t => [...low(mix(a, b, t)), 2.6, 1], 9);
    if (i > 1 && i < 21) {
      const [x, y] = low(b), l = rnd(6, 40) * smooth(0.1, 0.4, b), o = b * 2 - 1 + 0.15;
      const hair = u => [x + l * (o * u + 0.25 * u * u), y + l * (0.9 * u - 0.25 * u * u), -20 * u, mix(1.9, 0.3, u), 0.75];
      pen.curve(hair, 9);
      pen.curve(u => hair(1 - u), 9);
    }
  }
  // the fold above the lid
  pen.curve(t => {
    const [x, y] = lid(t), s = sin(PI * t);
    return [x * 1.03, y - 74 * Math.pow(s, 0.7) - 6, 60, mix(1.2, 2.6, s), mix(0.5, 0.8, s)];
  }, 220);
  pen.curve(t => [...lid(1 - t * 0.0), 3, 1], 4);
  // retrace the lower lid to where the iris rests on it
  const tx = 0.5 + ix / W;
  pen.curve(t => [...low(mix(1, tx, t)), 2.7, 1], 90);
  const ring = (a, r, w, b, z = 30) => {
    const x = ix + r * cos(a), y = iy + r * sin(a), yy = clamp(y, topAt(x), botAt(x));
    return [x, yy, z, w, b];
  };
  pen.curve(t => ring(PI / 2 + t * TAU * 2, I + 2 * sin(t * 23), 4.2, 1), 460);
  pen.mark('iris');
  // fibres: long and short, leaning, never quite the same
  const F = 104;
  for (let i = 0; i < F; i++) {
    const a = PI / 2 + (i / F) * TAU, j = rnd(-0.02, 0.02), inn = mix(P + 9, I * 0.70, Math.pow(rnd(), 1.8)), lean = rnd(-0.07, 0.07);
    const mid = rnd(0.8, 2.1), lum = rnd(0.42, 0.95);
    const f = t => ring(a + j + lean * t + 0.012 * sin(t * 9 + i), mix(I - 5, inn, t), mix(mid, 0.7, t), mix(lum, lum * 0.75, t), 20);
    pen.curve(f, 24);
    const g = f(1), n = (i + 1) / F * TAU + PI / 2, r2 = I - 5;
    const h = ring(n, r2, mid, lum, 20);
    pen.curve(t => [mix(g[0], h[0], t), mix(g[1], h[1], t), 20, mix(0.7, mid, t), lum * 0.8], 24);
  }
  // into the pupil along a fibre
  pen.curve(t => ring(PI / 2, mix(I - 5, P, t), 1.6, 0.7, 10), 24);
  pen.curve(t => ring(PI / 2 + t * TAU * 1.62, P - 1.5 * t, 3.4, 1, 0), 260);
  // the light in it
  const c = pen.end, hx = ix - 40, hy = iy - 48;
  pen.flow(hx, hy, 0.7, -0.4, { k: 0.4, w: 13, b: 1, z: -40 });
  pen.curve(t => [hx + 10 * t, hy - 5 * t, -40, 13 + 3 * sin(t * PI), 1], 8);
  pen.mark('light');
  // and out again: the ring, a fibre, the lower lid, retraced
  const p2 = PI / 2 + TAU * 0.62;
  pen.line(c[0], c[1], 0, 3.4, 1);
  pen.curve(t => ring(p2 - t * TAU * 0.62, P - 1.5, 3.4, 1, 0), 110);
  pen.curve(t => ring(PI / 2, mix(P, I - 5, t), 1.6, 0.7, 10), 24);
  pen.curve(t => [...low(mix(tx, 1, t)), 2.7, 1], 90);
  pen.flow(900, 330, 1, 0.2, { k: 0.45, w: 2.8, out: [0.6, 0.8] });
  return pen;
};

/** Three drops, about to be let go. */
const drops = () => {
  const pen = new Pen(-900, -190), xs = [[-330, 250, 40], [20, 380, 47], [370, 205, 36]];
  const sag = x => -190 + 26 * exp(-Math.pow((x + 330) / 90, 2)) + 40 * exp(-Math.pow((x - 20) / 100, 2)) + 22 * exp(-Math.pow((x - 370) / 90, 2));
  let x0 = -900;
  xs.forEach(([x, len, R]) => {
    const a = x0;
    pen.curve(t => { const q = mix(a, x, t); return [q, sag(q), 0, 3.4 + 2.6 * exp(-Math.pow((q - x) / 46, 2)), 1]; }, floor((x - a) / 6));
    const y = sag(x);
    // neck thins, then the weight gathers
    const at = t => {
      const neck = 7.5 * exp(-t * 9) + 1.9, bulb = R * Math.pow(smooth(0.60, 1, t), 1.7);
      return [x, y + len * t, 0, neck + bulb, 1, 0, t];
    };
    pen.curve(at, 110);
    pen.curve(t => at(1 - t), 110);
    x0 = x;
  });
  pen.curve(t => { const q = mix(x0, 900, t); return [q, sag(q), 0, 3.2, 1]; }, 90);
  return pen;
};

/** Morning: the line pools into a sun and spills down the water. */
const sunrise = () => {
  const pen = new Pen(-1000, 60), R = 190;
  pen.line(-R, 60, 0, 3.2, 1);
  // solid half disc, laid in arc by arc
  const step = 7.2, n = floor(R / step);
  for (let i = 0; i < n; i++) {
    const r = R - i * step, l = i % 2 === 0;
    pen.curve(t => { const a = l ? PI + PI * t : TAU - PI * t; return [r * cos(a), 60 + r * sin(a), 0, 5.2, 1, 1]; }, max(8, floor(r * PI / 5)));
  }
  // a level base, then light leaving it, wider and fainter
  pen.curve(t => [mix(0, -R, t), 58, 0, 4.4, 1, 1], 40);
  pen.curve(t => [mix(-R, R, t), 58, 0, 4.4, 1, 1], 80);
  pen.line(R + 30, 60, 0, 3, 1);
  for (let i = 0; i < 5; i++) {
    const r = R + 30 + i * (24 + i * 7), l = i % 2 === 0, next = R + 30 + (i + 1) * (24 + (i + 1) * 7), b = 0.8 * Math.pow(0.70, i);
    pen.curve(t => { const a = l ? -PI * t : -PI + PI * t; return [r * cos(a), 60 + r * sin(a), 0, mix(2.3, 0.9, i / 6), b]; }, floor(r * PI / 6));
    if (i < 4) pen.curve(t => [(l ? -1 : 1) * mix(r, next, t), 60, 0, 1.4, b], 8);
  }
  pen.line(R, 60, 0, 3, 1);
  pen.line(760, 60, 0, 2.6, 1);
  pen.flow(330, 96, -1, 0, { k: 0.5, w: 2.4, out: [1, 0] });
  // the reflection, one long zigzag losing its light
  const rows = 11, rnd = seeded(5);
  let x = pen.end[0], y = 96;
  for (let i = 0; i < rows; i++) {
    const u = i / (rows - 1), half = mix(235, 34, Math.pow(u, 0.8)) * rnd(0.78, 1.12), side = i % 2 ? 1 : -1;
    const tx = side * half + rnd(-14, 14), y1 = y + 0, sx = x, w = mix(5.4, 2.4, u);
    pen.curve(t => [mix(sx, tx, t), y1 + 3 * sin(t * 9 + i), 0, w * Math.pow(sin(clamp(t, 0.02, 0.98) * PI), 0.45) + 0.7, mix(1, 0.62, u)], max(10, floor(abs(tx - sx) / 5)));
    const g = 9 + i * 1.7, ty = y1 + g * 2;
    if (i < rows - 1) pen.curve(t => [tx + side * g * sin(t * PI), y1 + g * (1 - cos(t * PI)), 0, 0.9, 0.5], 14);
    x = tx;
    y = ty;
  }
  pen.flow(0, y + 30, 0, 1, { k: 0.6, w: 3 });
  pen.curve(t => [0, y + 30 + 34 * t, 0, 2 + 9 * smooth(0.3, 1, t), 1, 0, t * 0.5], 14);
  return pen;
};

/** 4 0 4, and the line runs out. */
const lost = () => {
  const pen = new Pen(-880, 60);
  pen.flow(-440, -170, 0.3, -1, { k: 0.5, w: 4.4 });
  pen.flow(-530, 60, 0.4, 0.8, { k: 0.4, w: 4.4, out: [-0.45, 0.9] });
  pen.line(-330, 60, 0, 4.4, 1);
  pen.flow(-385, -60, 0, -1, { k: 0.8, w: 4.4, out: [1, -0.1] });
  pen.line(-385, 170, 0, 4.4, 1);
  pen.flow(-170, 0, 0.1, -1, { k: 0.5, w: 4 });
  pen.curve(t => { const a = PI + t * TAU * 2.12, r = 1 + 0.05 * t; return [0 - 20 + 150 * r * cos(a), 5 + 185 * r * sin(a), 40 * sin(a), mix(4.4, 3.6, t), 1]; }, 420);
  pen.flow(330, -170, 0.3, -1, { k: 0.5, w: 4.4 });
  pen.flow(240, 60, 0.4, 0.8, { k: 0.4, w: 4.4, out: [-0.45, 0.9] });
  pen.line(440, 60, 0, 4.4, 1);
  pen.flow(385, -60, 0, -1, { k: 0.8, w: 4.4, out: [1, -0.1] });
  pen.line(385, 150, 0, 4.4, 1);
  pen.curve(t => [385, 150 + 130 * t, 0, 4.4 - 2.4 * sin(t * PI * 0.5) + 15 * smooth(0.72, 1, t), 1, 0, t], 60);
  return pen;
};

const MAKERS = {
  pour, model, stairs, well, voice, forecast, terrain, braid, cairn, record, sheets, truck, rosette, island,
  readCompute, patches, wait, eye, drops, sunrise, lost,
};

/** What each drawing should keep in frame, as [x0, y0, x1, y1]. */
const FRAMES = {
  pour: [-215, -330, 560, 250],
  model: [-560, -260, 640, 260],
  stairs: [-330, -425, 330, 465],
  well: [-470, -440, 470, 690],
  voice: [-660, -230, 690, 230],
  forecast: [-420, -330, 560, 330],
  terrain: [-600, -230, 600, 320],
  braid: [-600, -190, 400, 190],
  eye: [-560, -400, 660, 290],
  drops: [-560, -260, 560, 240],
  sunrise: [-560, -330, 560, 520],
  cairn: [-300, -340, 300, 340],
  record: [-450, -335, 450, 380],
  sheets: [-600, -215, 540, 372],
  truck: [-520, -210, 540, 240],
  rosette: [-300, -300, 300, 300],
  island: [-430, -190, 430, 90],
  readCompute: [-660, -230, 640, 90],
  patches: [-640, -180, 660, 180],
  wait: [-700, -240, 790, 300],
  lost: [-560, -210, 480, 310],
};

const cache = new Map();

/** A finished drawing: samples, named marks and the box to frame. */
export const getDrawing = name => {
  if (!cache.has(name)) {
    const d = MAKERS[name]().finish(name === 'record' || name === 'rosette' ? 4 : 5, 2);
    d.box = FRAMES[name] || boxOf(d.p);
    cache.set(name, d);
  }
  return cache.get(name);
};

export const wellDeep = () => {
  if (!cache.has('wellDeep')) {
    const d = well(1150).finish(5, 2);
    cache.set('wellDeep', d);
  }
  return cache.get('wellDeep');
};
