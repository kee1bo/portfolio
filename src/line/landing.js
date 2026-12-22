// The landing journey: every drawing laid out in one world, joined into one
// path, with the shots the camera should hold along the way.
import { getDrawing, wellDeep } from './drawings';
import { Pen, pack, boxOf, sin, PI, max, min, floor } from './pen';

const LAYOUT = [
  // id, drawing, x, y
  ['top', 'pour', 0, 0],
  ['model', 'model', 2500, 320],
  ['course', 'stairs', 4850, 120],
  ['reservoir', 'well', 7150, 240],
  ['about', 'eye', 9700, 2150],
  ['phone', 'voice', 12250, 2900],
  ['writing', 'drops', 14650, 2700],
  ['contact', 'sunrise', 17200, 2850],
];

const shift = (b, x, y) => [b[0] + x, b[1] + y, b[2] + x, b[3] + y];

let world = null;

export const getWorld = () => {
  if (world) return world;
  const all = [], keys = [], stations = {};
  const follow = (i, zoom = 1) => keys.push({ i, at: 'tip', zoom });
  const shot = (i, box, side) => keys.push({ i, box, side });

  LAYOUT.forEach(([id, name, ox, oy], n) => {
    const d = name === 'well' ? wellDeep() : getDrawing(name);
    const pts = d.p, first = pts[0];
    if (n) {
      // a calm run to the next drawing
      const e = all[all.length - 1], q = all[all.length - 6];
      const pen = new Pen(e[0], e[1], e[2], e[3], e[4]);
      const l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
      pen.flow(ox + first[0], oy + first[1], 1, 0, { k: 0.42, w: first[3], out: [(e[0] - q[0]) / l, (e[1] - q[1]) / l] });
      const run = pen.finish(5, 1).p;
      const mid = max(all.length + floor(run.length / 2), all.length + 60);
      run.slice(1, -1).forEach((p, i) => {
        const t = i / run.length;
        p[1] += 9 * sin(t * PI * 5 + n) * sin(t * PI);
        all.push(p);
      });
      follow(mid, 1.0);
    }
    const start = all.length;
    for (const p of pts) {
      const c = p.slice();
      c[0] += ox;
      c[1] += oy;
      all.push(c);
    }
    const at = m => start + d.marks[m], end = all.length - 1;
    const box = d.box && shift(d.box, ox, oy);
    // hold a little past the drawing, so the line visibly leaves
    let hold = end + 36;

    if (id === 'top') {
      shot(0, box, 1);
      shot(hold, box, 1);
    } else if (id === 'reservoir') {
      const funnel = [ox - 380, oy - 420, ox + 380, oy + 130], fall = pts[d.marks.land];
      const y = oy + fall[1], x = ox + fall[0];
      const sheet = [ox - 470, y - 400, ox + 480, y + 235];
      follow(start, 1);
      shot(start + floor(0.3 * d.marks.throat), funnel, 0);
      shot(at('throat') - 260, funnel, 0);
      shot(at('land') - 30, [x - 330, y - 260, x + 330, y + 180], 0);
      shot(at('lit') - 120, [x - 300, y - 230, x + 300, y + 170], 0);
      shot(at('sheet') - 200, sheet, 1);
      shot(hold, sheet, 1);
    } else if (id === 'about') {
      const iris = [ox - 300, oy - 235, ox + 300, oy + 215];
      follow(start, 1);
      shot(start + 500, box, 0);
      shot(at('iris') - 500, box, 0);
      shot(at('iris') + 600, iris, 0);
      shot(at('light') - 500, iris, 0);
      shot(at('light'), box, 1);
      shot(hold, box, 1);
    } else {
      follow(start, 1);
      shot(start + floor((end - start) * (id === 'writing' || id === 'phone' ? 0.45 : 0.22)), box, id === 'writing' ? 0.6 : 0);
      if (id === 'contact') hold = end;
      shot(end - floor((end - start) * 0.12), box, 1);
      shot(hold, box, 1);
    }
    stations[id] = { start, end, hold, name, box };
  });

  const { pos, aux, count } = pack(all);
  // coarse bounds, for skipping what is off screen
  const CH = 128, bounds = [];
  for (let i = 0; i < count; i += CH) bounds.push(boxOf(all, i, min(count - 1, i + CH)));
  world = { pos, aux, count, keys, stations, bounds, chunk: CH, order: LAYOUT.map(l => l[0]) };
  return world;
};

/** Camera at path index i, for shots already fitted to the viewport. */
export const cameraAt = (fitted, i, tip) => {
  let k = 0;
  while (k < fitted.length - 2 && fitted[k + 1].i <= i) k++;
  const a = fitted[k], b = fitted[k + 1];
  let t = max(0, min(1, (i - a.i) / max(1, b.i - a.i)));
  t = t * t * (3 - 2 * t);
  const ax = a.at ? tip[0] : a.cx, ay = a.at ? tip[1] : a.cy;
  const bx = b.at ? tip[0] : b.cx, by = b.at ? tip[1] : b.cy;
  const w = (a.at ? 1 : 0) * (1 - t) + (b.at ? 1 : 0) * t;
  return {
    x: ax + (bx - ax) * t,
    y: ay + (by - ay) * t,
    z: Math.exp(a.lz + (b.lz - a.lz) * t),
    side: (a.side || 0) * (1 - t) + (b.side || 0) * t,
    follow: w,
  };
};
