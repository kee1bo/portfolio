// Runs the line: decides which path is on screen, how much of it is drawn,
// where the camera is, and how one page's drawing pours into the next.
import { Renderer } from './renderer';
import { getDrawing, wellDeep } from './drawings';
import { getWorld, cameraAt } from './landing';
import { Pen, pack, clamp, mix, smooth, seeded, min, max, abs, floor, hypot, exp, sin, cos, PI } from './pen';

const F = 1500;
const ease = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
const pxWidth = (w, z) => w * mix(Math.pow(z, 0.62), z, smooth(4, 9, w));
// The landing's well falls further than the one on its page.
const deepIndex = j => {
  const a = getDrawing('well').marks, b = wellDeep().marks;
  if (j <= a.throat) return j;
  if (j >= a.land) return j - a.land + b.land;
  return mix(b.throat, b.land, (j - a.throat) / (a.land - a.throat));
};
const lerpArr = (a, i, k) => {
  const n = floor(i), f = i - n, m = min(a.length / 4 - 1, n + 1);
  return a[n * 4 + k] * (1 - f) + a[m * 4 + k] * f;
};

export class LineEngine {
  constructor(canvas) {
    this.r = new Renderer(canvas);
    this.canvas = canvas;
    this.main = this.r.slot();    // the current page's path
    this.ghost = this.r.slot();   // whatever we are leaving
    this.path = this.r.slot();    // combined path while pouring
    this.sprites = this.r.slot(); // drops
    this.widgets = new Map();
    this.trail = new Float32Array(32);
    this.touches = [];
    this.pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, nx: 0, ny: 0, sx: 0, sy: 0, last: 0 };
    this.spriteBuf = { pos: new Float32Array(1600), aux: new Float32Array(1600) };
    this.scene = null;
    this.view = null;
    this.trans = null;
    this.time = 40;
    this.then = 0;
    this.awake = 0;
    this.cost = 0;
    this.dprCap = 1.5;
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.on = (target, type, fn, opt) => {
      target.addEventListener(type, fn, opt);
      (this.off ||= []).push(() => target.removeEventListener(type, fn, opt));
    };
    this.on(window, 'resize', () => this.resize());
    this.on(window, 'pointermove', e => this.move(e), { passive: true });
    this.on(window, 'scroll', () => this.wake(), { passive: true });
    this.on(document, 'visibilitychange', () => this.wake());
    this.on(this.still, 'change', () => { this.resize(); this.wake(); });
    this.on(canvas, 'webglcontextlost', e => {
      e.preventDefault();
      this.dead = true;
      document.documentElement.classList.add('no-line');
    });
    this.observer = new ResizeObserver(() => this.measureSoon());
    this.frame = this.frame.bind(this);
    this.resize();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.late);
    this.observer.disconnect();
    for (const f of this.off) f();
    for (const s of [this.main, this.ghost, this.path, this.sprites]) s.free();
    for (const w of this.widgets.values()) w.slot.free();
    this.r.freeTargets();
    this.r.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // ------------------------------------------------------------ input
  move(e) {
    const p = this.pointer, now = performance.now();
    if (e.pointerType === 'touch') return;
    const dt = max(8, now - p.last), dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.nx = e.clientX / this.w * 2 - 1;
    p.ny = e.clientY / this.h * 2 - 1;
    if (p.x > -9e3 && dt < 120) {
      const sp = hypot(dx, dy) / dt; // px per ms
      if (sp > 0.05 && (!this.touches.length || now - this.touches[0].t > 55)) {
        const push = min(30, 9 + sp * 11) / (hypot(dx, dy) || 1);
        this.touches.unshift({ x: e.clientX, y: e.clientY, dx: dx * push, dy: dy * push, t: now });
        this.touches.length = min(8, this.touches.length);
      }
    }
    p.x = e.clientX;
    p.y = e.clientY;
    p.last = now;
    this.wake();
  }

  updateTrail(now) {
    this.trail.fill(0);
    if (this.still.matches) return;
    this.touches.forEach((q, i) => {
      const a = (now - q.t) / 1000, k = (1 - exp(-a * 11)) * exp(-a * 1.7) * 0.72;
      this.trail.set([q.x, q.y, q.dx * k, q.dy * k], i * 4);
    });
    while (this.touches.length && now - this.touches[this.touches.length - 1].t > 3200) this.touches.pop();
  }

  // ------------------------------------------------------------ layout
  resize() {
    this.w = document.documentElement.clientWidth || innerWidth;
    this.h = innerHeight;
    this.dpr = min(devicePixelRatio || 1, this.dprCap);
    this.r.resize(this.w, this.h, this.dpr);
    this.wide = this.w > this.h * 0.95 && this.w > 760;
    this.thin = this.wide ? 1 : 0.74; // small drawings need finer strokes
    this.split = this.h < 700 ? 0.44 : 0.5; // phones: drawing above, words below
    this.measure();
    this.wake();
  }

  measureSoon() {
    clearTimeout(this.late);
    this.late = setTimeout(() => { this.measure(); this.wake(); }, 60);
  }

  /** Where a held drawing sits on screen. */
  stage(side) {
    const { w, h } = this;
    if (!side) return [w * 0.06, h * 0.1, w * 0.94, h * 0.9];
    return this.wide ? [w * 0.40, h * 0.13, w * 0.965, h * 0.88] : [w * 0.05, h * 0.10, w * 0.95, h * this.split];
  }

  fit(box, rect) {
    const z = min((rect[2] - rect[0]) / (box[2] - box[0]), (rect[3] - rect[1]) / (box[3] - box[1]), 1.9);
    return {
      z,
      cx: (box[0] + box[2]) / 2 - ((rect[0] + rect[2]) / 2 - this.w / 2) / z,
      cy: (box[1] + box[3]) / 2 - ((rect[1] + rect[3]) / 2 - this.h / 2) / z,
    };
  }

  measure() {
    const s = this.scene;
    if (!s || this.dead) return;
    if (s.kind === 'landing') this.measureLanding(s);
    else if (s.kind === 'index') s.cam = null;
    else this.measurePage(s);
    for (const w of this.widgets.values()) w.rect = null;
  }

  measureLanding(s) {
    const W = s.world, unit = this.wide ? min(1.15, this.w / 1280) : 0.62;
    s.fitted = W.keys.map(k => {
      if (k.at) return { i: k.i, at: 1, lz: Math.log(k.zoom * unit), side: 0, cx: 0, cy: 0 };
      const side = k.side || 0, a = this.fit(k.box, this.stage(0)), b = this.fit(k.box, this.stage(1));
      return { i: k.i, side, cx: mix(a.cx, b.cx, side), cy: mix(a.cy, b.cy, side), lz: Math.log(mix(a.z, b.z, side)) };
    });
    // scroll position -> path index
    const map = [];
    const y0 = scrollY;
    W.order.forEach((id, n) => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect(), top = r.top + y0, end = max(top + 1, top + r.height - this.h), st = W.stations[id];
      if (n) {
        const [ps, pi] = map[map.length - 1];
        map.push([mix(ps, top, 0.36), mix(pi, st.start, 1)]);
      }
      map.push([n ? top + this.h * 0.08 : 0, st.hold, id]);
      map.push([end, st.hold + 2, id]);
    });
    s.map = map;
  }

  landingIndex(y) {
    const m = this.scene.map;
    if (!m?.length) return 0;
    let k = 0;
    while (k < m.length - 2 && m[k + 1][0] <= y) k++;
    const [a, i] = m[k], [b, j] = m[k + 1] || m[k];
    return mix(i, j, clamp((y - a) / max(1, b - a)));
  }

  /** Lay a page's drawing into its stage, then run the line down the margin. */
  measurePage(s) {
    const y0 = scrollY, stage = document.querySelector('[data-line="stage"]');
    if (!stage) return;
    const r = stage.getBoundingClientRect(), d = getDrawing(s.drawing);
    const rect = [r.left, r.top + y0, r.right, r.bottom + y0], b = d.box;
    const z = min((rect[2] - rect[0]) / (b[2] - b[0]), (rect[3] - rect[1]) / (b[3] - b[1]), 1.45);
    const ox = (rect[0] + rect[2]) / 2 - (b[0] + b[2]) / 2 * z, oy = (rect[1] + rect[3]) / 2 - (b[1] + b[3]) / 2 * z;
    const place = p => [ox + p[0] * z, oy + p[1] * z, p[2] * z, pxWidth(p[3], z) * this.thin, p[4], p[5], p[6]];
    const W = this.w, first = place(d.p[0]);
    const pts = [];
    // enter from the edge of the screen: straight in, or above or below the words
    const entry = this.wide && stage.dataset.entry;
    let j0 = 0;
    if (entry) {
      j0 = max(0, d.p.findIndex(p => p[0] >= b[0] - 4));
      const a = place(d.p[j0]), c = place(d.p[j0 + 5]), l = hypot(c[0] - a[0], c[1] - a[1]) || 1;
      const y = entry === 'over' ? rect[1] + 22 : rect[3] + 6;
      const pen = new Pen(-30, y, 0, 2.6, 1);
      pen.line(max(-20, rect[0] - 150), y, 0, 2.6, 1);
      pen.flow(a[0], a[1], (c[0] - a[0]) / l, (c[1] - a[1]) / l, { k: 0.45, z: a[2], w: a[3], b: a[4] });
      pts.push(...pen.finish(5, 1).p.slice(0, -1));
    } else {
      const n0 = max(0, floor((first[0] + 30) / 5));
      for (let i = 0; i < n0; i++) pts.push([-30 + i * 5, first[1], first[2], first[3], 1, 0, 0]);
    }
    const start = pts.length, margin = W - (this.wide ? max(26, W * 0.028) : 9);
    const tailed = !!document.querySelector('[data-line="next"]');
    // the way out starts after the last point that is still inside the frame
    const exit = d.p.findLastIndex(p => p[0] <= b[2]);
    for (let j = j0; j < d.p.length; j++) {
      const q = place(d.p[j]);
      if (tailed && j > exit && q[0] > margin - 90) break;
      pts.push(q);
    }
    s.j0 = j0;
    s.jN = j0 + pts.length - 1 - start;
    const drawn = pts.length - 1;
    const nextEl = document.querySelector('[data-line="next"]');
    s.tail = null;
    if (nextEl) {
      const n = nextEl.getBoundingClientRect(), ny = n.bottom + y0 + (this.wide ? 16 : 10);
      const e = pts[drawn], pen = new Pen(e[0], e[1], e[2], e[3], e[4]);
      const k = pts[drawn - 4], l = hypot(e[0] - k[0], e[1] - k[1]) || 1;
      const turn = max(e[1] + 150, rect[3] + 10);
      const w = this.wide ? 1.5 : 1.15, dim = 0.62;
      pen.flow(margin, turn, 0, 1, { k: 0.55, w, b: dim, out: [(e[0] - k[0]) / l, (e[1] - k[1]) / l] });
      const len = max(10, ny - 130 - turn);
      pen.curve(t => [margin + (this.wide ? 5 : 2) * sin(t * len / 210) * smooth(0, 0.02, t), turn + len * t, 0, w, dim], max(4, floor(len / 6)));
      pen.flow(margin - 130, ny, -1, 0, { k: 0.6, w: 2.6, b: 1, out: [0, 1] });
      pen.line(max(n.left - 4, 14), ny, 0, 3.4, 1);
      const tail = pen.finish(6, 1).p.slice(1);
      pts.push(...tail);
      s.tail = { turn, ny };
    }
    s.pts = pts;
    s.start = start;
    s.drawn = drawn;
    s.count = pts.length;
    const k = pack(pts);
    s.pos = k.pos;
    s.aux = k.aux;
    if (!this.trans) this.main.set(k.pos, k.aux, k.count);
    s.anchors = this.findAnchors(pts, 0, start + 40);
    s.idx = null;
  }

  pageTarget(s) {
    if (!s.tail) return s.count - 1;
    const y = scrollY, H = this.h, full = document.documentElement.scrollHeight - H;
    if (y > full - 60) return s.count - 1;
    const line = y + H * 0.74;
    if (line < s.tail.turn) return s.drawn + (s.count - s.drawn) * 0.0 + min(60, s.count - s.drawn - 1);
    let i = s.drawn;
    // the tail only ever goes down, so walk it coarsely
    while (i < s.count - 1 && s.pts[i][1] < line) i += 3;
    return min(i, s.count - 1);
  }

  /** Places where liquid would gather: bright, thick, and lowest nearby. */
  findAnchors(p, from, to) {
    const rnd = seeded(77), out = [];
    let last = from;
    for (let i = from + 40; i < to - 40; i += 4) {
      const q = p[i];
      if (q[4] < 0.8 || q[3] < 1.7 || q[5] || q[6] || i - last < 260) continue;
      if (q[1] < p[i - 14][1] - 0.2 || q[1] < p[i + 14][1] - 0.2 || abs(p[i + 14][1] - p[i - 14][1]) > 7) continue;
      last = i + rnd(0, 240);
      out.push({ i, T: rnd(15, 30), o: rnd(0, 30), R: rnd(4.6, 7.4), L: rnd(34, 74) });
    }
    return out;
  }

  // ------------------------------------------------------------ scenes
  /** Show a page. The first one draws itself; later ones pour out of the last. */
  setScene(next) {
    if (this.dead) return;
    const old = this.scene, view = this.view;
    if (old && next.kind === 'index' && old.kind === 'index') {
      if (old.drawing !== next.drawing) this.swap(next.drawing);
      return;
    }
    const snap = view && this.snapshot();
    this.scene = { ...next, tip: 0, vel: 0, born: this.time };
    const s = this.scene;
    this.observer.disconnect();
    this.trans = null;
    if (s.kind === 'landing') {
      s.world = getWorld();
      this.main.set(s.world.pos, s.world.aux, s.world.count);
      if (!s.world.anchors) {
        const pts = [], { pos, aux, count } = s.world;
        for (let i = 0; i < count; i++) pts.push([pos[i * 4], pos[i * 4 + 1], pos[i * 4 + 2], pos[i * 4 + 3], aux[i * 4], aux[i * 4 + 2], aux[i * 4 + 3]]);
        const { top, about, writing, contact } = s.world.stations;
        // liquid gathers under open strokes, not inside the heap, the iris, the drops or the sun
        s.world.anchors = [[top.end - 170, about.start], [about.end, writing.start], [writing.end, contact.start + 60]]
          .flatMap(([a, b]) => this.findAnchors(pts, a, b));
      }
      s.anchors = s.world.anchors;
      this.measureLanding(s);
      s.tip = snap || scrollY > this.h * 0.5 ? this.landingIndex(scrollY) : 0;
      s.intro = !snap && scrollY <= this.h * 0.5 ? 0 : 1;
    } else if (s.kind === 'index') {
      this.loadIndex(s);
      s.tip = snap ? s.count - 1 : 0;
    } else {
      this.measurePage(s);
      s.tip = snap ? s.drawn : 0;
    }
    const main = document.querySelector('main');
    if (main) this.observer.observe(main);
    if (this.still.matches) {
      this.fadeIn = 0;
      s.tip = 1e9;
    } else if (snap) {
      const here = s.kind === 'landing' ? this.stationName(s.tip) : s.drawing;
      this.begin(snap, here && here === snap.name && snap.same);
    }
    this.wake();
  }

  loadIndex(s) {
    const d = getDrawing(s.drawing), k = pack(d.p);
    Object.assign(s, { d, pts: d.p, pos: k.pos, aux: k.aux, count: k.count, start: 0, drawn: k.count - 1, cam: null });
    this.main.set(k.pos, k.aux, k.count);
    s.anchors = [];
  }

  /** On the project index one drawing melts into another. */
  swap(drawing) {
    const s = this.scene, snap = this.snapshot();
    s.drawing = drawing;
    this.loadIndex(s);
    s.tip = s.count - 1;
    if (this.still.matches) this.fadeIn = 0;
    else if (snap) {
      this.begin(snap, true, 0.95);
      this.trans.swap = true;
    }
    this.wake();
  }

  /** The visible stroke, frozen in screen space. */
  snapshot() {
    const v = this.view;
    if (!v) return null;
    if (this.trans?.kind === 'morph') {
      // freeze a half-finished morph so it can be interrupted
      const t = this.trans, n = t.a.length;
      const pts = t.a.map((a, k) => {
        const m = ease(t.t * 1.6 - k / (n - 1) * 0.6);
        return a.map((x, j) => (j === 7 ? x : mix(x, t.b[k][j], m)));
      });
      return { pts, name: null };
    }
    const pts = [], span = v.to - v.from, step = max(1, span / 5200);
    for (let i = v.from; i <= v.to; i += step) pts.push(this.at(v, i));
    return pts.length > 8 ? { pts, name: v.name, same: this.aligned(v, v.name) } : null;
  }

  /** The current drawing sampled point for point, whichever page it is on. */
  aligned(v, name) {
    if (!name) return null;
    const s = this.scene, d = getDrawing(name), last = d.p.length - 1;
    let to = j => j, a = 0, b = last;
    if (s.kind === 'landing') {
      const st = Object.values(s.world.stations).find(q => q.name === name), n = st.end - st.start;
      to = j => st.start + min(n, name === 'well' ? deepIndex(j) : j);
      if (v.to < to(floor(last * 0.9))) return null; // still being drawn
    } else if (s.kind === 'page') {
      [a, b] = [s.j0, s.jN];
      to = j => s.start + j - s.j0;
    }
    const pts = [], N = 5000;
    for (let k = 0; k <= N; k++) pts.push(this.at(v, to(clamp(k / N * last, a, b))));
    return pts;
  }

  /** CPU copy of the vertex projection: [x, y, z, w, b, matte, hang, s] in css px. */
  at(v, i) {
    const { pos, aux, cam, mid, par } = v, z = lerpArr(pos, i, 2), k = F / (F + z), w = lerpArr(pos, i, 3);
    return [
      (lerpArr(pos, i, 0) - cam[0] + par[0] * z) * cam[2] * k + mid[0],
      (lerpArr(pos, i, 1) - cam[1] + par[1] * z) * cam[2] * k + mid[1],
      0, pxWidth(w, cam[2]) * mix(1, k, 0.8) * (this.scene.kind === 'page' ? 1 : this.thin), lerpArr(aux, i, 0), lerpArr(aux, i, 2), lerpArr(aux, i, 3), lerpArr(aux, i, 1),
    ];
  }

  begin(snap, same, dur) {
    const s = this.scene;
    if (same) {
      const v0 = this.sceneView(), a = same === true ? snap.pts : same;
      let b = same === true ? null : this.aligned(v0, s.drawing || snap.name);
      if (!b) {
        b = [];
        for (let k = 0; k < a.length; k++) b.push(this.at(v0, mix(v0.from, v0.to, k / (a.length - 1))));
      }
      const g = pack(a), h = pack(b);
      this.ghost.set(g.pos, g.aux, g.count);
      this.path.set(h.pos, h.aux, h.count);
      this.trans = { kind: 'morph', a, b, t: 0, dur: dur || 1.35, scroll: scrollY, page: s.kind === 'page' };
      if (s.kind === 'page') {
        s.from = s.start;
        s.tip = s.start + s.jN - s.j0;
      }
      return;
    }
    // Pour: old stroke, a connecting run, then the new drawing, as one path in
    // screen space through which a window slides.
    const v = this.sceneView(), into = [];
    const span = v.to - v.from, step = max(1, span / 6500);
    for (let i = v.from; i <= v.to; i += step) into.push(this.at(v, i));
    if (into.length < 4) return;
    const a = snap.pts, e = a[a.length - 1], q = a[max(0, a.length - 6)], b = into[0], c = into[3];
    const la = hypot(e[0] - q[0], e[1] - q[1]) || 1, lb = hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const lim = p => [clamp(p[0], -260, this.w + 260), clamp(p[1], -260, this.h + 260)];
    const from = lim(e), to = lim(b);
    const pen = new Pen(from[0], from[1], 0, e[3], e[4]);
    // crossing the whole screen? go round below it, not through the words
    if (from[0] > this.w * 0.75 && to[0] < this.w * 0.25) pen.flow(this.w * 0.5, this.h + 160, -1, 0, { k: 0.5, w: 2.4, out: [(e[0] - q[0]) / la, (e[1] - q[1]) / la] });
    pen.flow(to[0], to[1], (c[0] - b[0]) / lb, (c[1] - b[1]) / lb, { k: 0.5, w: max(2.4, b[3]), b: 1, out: pen.p.length > 1 ? undefined : [(e[0] - q[0]) / la, (e[1] - q[1]) / la] });
    const join = pen.finish(6, 0).p;
    const all = [...a, ...join, ...into], k = pack(all);
    this.path.set(k.pos, k.aux, k.count);
    this.trans = { kind: 'pour', t: 0, dur: 1.7, old: a.length, join: join.length, count: k.count, pos: k.pos, aux: k.aux, scroll: scrollY, page: s.kind === 'page' };
  }

  // ------------------------------------------------------------ frame
  /** What the current page would show right now, ignoring transitions. */
  sceneView() {
    const s = this.scene, mid = [this.w / 2, this.h / 2], still = this.still.matches;
    const calm = still ? 0 : this.trans ? 0 : clamp((this.time - (s.settled ?? this.time)) / 1.2);
    const par = [this.pointer.sx * 0.085 * calm + 0.028 * sin(this.time * 0.21) * calm, this.pointer.sy * 0.06 * calm + 0.02 * sin(this.time * 0.17) * calm];
    if (s.kind === 'landing') {
      const W = s.world, tip = clamp(s.tip, 1, W.count - 1);
      const t = [lerpArr(W.pos, tip, 0), lerpArr(W.pos, tip, 1)];
      const c = cameraAt(s.fitted, tip, t);
      // keep the head of the line on screen while travelling
      const mx = this.w * 0.36 / c.z, my = this.h * 0.34 / c.z, g = 1 - c.side;
      c.x += (max(0, t[0] - c.x - mx) + min(0, t[0] - c.x + mx)) * g;
      c.y += (max(0, t[1] - c.y - my) + min(0, t[1] - c.y + my)) * g;
      const cam = [c.x, c.y, c.z, F], X = this.w / 2 / c.z * 1.3 + 60, Y = this.h / 2 / c.z * 1.3 + 60;
      const seen = b => b[2] > c.x - X && b[0] < c.x + X && b[3] > c.y - Y && b[1] < c.y + Y;
      const last = floor(tip / W.chunk);
      let k = last;
      for (let j = last; j >= 0; j--) if (seen(W.bounds[j])) k = j;
        else if (last - j > 90 && k - j > 24) break;
      return { pos: W.pos, aux: W.aux, cam, mid, par, from: k * W.chunk, to: tip, side: c.side, name: this.stationName(tip), slot: this.main };
    }
    if (s.kind === 'index') {
      if (!s.cam) {
        const el = document.querySelector('[data-line="stage"]');
        if (el) {
          const r = el.getBoundingClientRect(), f = this.fit(s.d.box, [r.left, r.top, r.right, r.bottom]);
          s.cam = [f.cx, f.cy, f.z, F];
          s.edge = r.left / this.w;
        } else s.cam = [0, 0, 1, F];
      }
      return { pos: s.pos, aux: s.aux, cam: s.cam, mid, par, from: 0, to: clamp(s.tip, 0, s.count - 1), side: 0, name: s.drawing, slot: this.main };
    }
    const cam = [this.w / 2, scrollY + this.h / 2, 1, F];
    return { pos: s.pos, aux: s.aux, cam, mid, par, from: s.from || 0, to: clamp(s.tip, 0, s.count - 1), side: 0, name: s.drawing, slot: this.main };
  }

  stationName(i) {
    const { stations, order } = this.scene.world;
    for (const id of order) if (i >= stations[id].start - 40 && i <= stations[id].end + 60) return stations[id].name;
    return null;
  }

  wake() {
    this.awake = performance.now();
    if (!this.raf && !document.hidden && !this.dead) {
      this.then = 0;
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  frame(now) {
    this.raf = 0;
    if (document.hidden || this.dead) return;
    const still = this.still.matches;
    // nothing is happening: half the frames are plenty
    this.tick = (this.tick || 0) + 1;
    const idle = now - this.awake > 5000 && !this.trans && this.tick % 2;
    if (!still) this.raf = requestAnimationFrame(this.frame);
    if (idle || !this.scene) return;
    const raw = this.then ? (now - this.then) / 1000 : 0.016, dt = min(0.034, raw);
    this.then = now;
    this.adapt(raw, now);
    if (!still) this.time += dt;
    const p = this.pointer;
    p.sx += (p.nx - p.sx) * min(1, dt * 2.6);
    p.sy += (p.ny - p.sy) * min(1, dt * 2.6);
    this.advance(dt, still);
    this.updateTrail(now);
    this.draw(dt, still);
    if (still && (this.fadeIn ?? 1) < 1) this.raf = requestAnimationFrame(this.frame);
  }

  /** Trade resolution for smoothness on slow machines, and take it back later. */
  adapt(raw, now) {
    if (now - this.awake > 4500) return; // idle runs at half rate on purpose
    // capped, so one long stall cannot trigger this but a slow machine does
    this.cost = mix(this.cost || 0.016, min(raw, 0.1), 0.02);
    this.warm = (this.warm || 0) + 1;
    const set = d => {
      this.dprCap = d;
      this.dpr = min(devicePixelRatio || 1, d);
      this.warm = 0;
      this.r.resize(this.w, this.h, this.dpr);
    };
    if (this.warm > 180 && this.cost > 0.0235 && this.dpr > 0.8) {
      this.drops = (this.drops || 0) + 1;
      set(max(0.75, this.dpr - 0.25));
    } else if (this.warm > 420 && this.cost < 0.0185 && this.dprCap < min(devicePixelRatio || 1, 1.5) && this.drops < 3) {
      set(min(1.5, this.dprCap + 0.25));
    }
  }

  advance(dt, still) {
    const s = this.scene, y = scrollY;
    if (this.trans) {
      const t = this.trans;
      t.t += dt / t.dur;
      if (t.t >= 1) {
        this.trans = null;
        s.settled = this.time;
        if (s.kind === 'page') this.main.set(s.pos, s.aux, s.count);
      }
    }
    if (s.kind === 'landing') {
      // a long jump (menu, back button) pours instead of racing past everything
      if (s.y !== undefined && abs(y - s.y) > this.h * 1.6 && !still && !this.trans) {
        const snap = this.snapshot();
        s.tip = this.landingIndex(y);
        s.vel = 0;
        s.intro = 1;
        if (snap) this.begin(snap, false);
      }
      s.y = y;
      const goal = this.landingIndex(y);
      if (still) {
        // hold the finished drawing nearest to the reader
        const { order, stations } = s.world;
        let best = order[0];
        for (const id of order) if (stations[id].start + 20 < goal) best = id;
        if (s.best !== best) {
          s.best = best;
          this.fadeIn = 0;
        }
        s.tip = stations[best].hold;
      } else if (s.intro < 1) {
        s.intro = min(1, s.intro + dt / 2.6);
        const e = s.intro, h = s.world.stations.top.hold;
        s.tip = max(h * (e < 0.3 ? 0.17 * Math.pow(e / 0.3, 1.6) : 0.17 + 0.83 * (1 - Math.pow(1 - (e - 0.3) / 0.7, 2))), 2);
        if (y > this.h * 0.4) s.intro = 1;
        if (s.intro >= 1) s.settled = this.time;
      } else {
        if (this.trans) s.tip = goal;
        s.vel += ((goal - s.tip) * 26 - s.vel * 10.2) * dt;
        s.tip = clamp(s.tip + s.vel * dt, 2, s.world.count - 1);
      }
      s.settled ??= this.time;
      return;
    }
    const goal = s.kind === 'index' ? s.count - 1 : this.pageTarget(s);
    if (still) s.tip = goal;
    else if (this.trans) s.tip = s.kind === 'page' ? (s.from ? s.start + s.jN - s.j0 : s.drawn) : s.count - 1;
    else if (!s.settled) {
      s.grow = min(1, (s.grow || 0) + dt / 2.1);
      s.tip = s.drawn * ease(s.grow * 0.5 + 0.5 * smooth(0, 1, s.grow));
      if (s.grow >= 1) s.settled = this.time;
    } else {
      if (s.from) s.from = s.from < 1 ? 0 : s.from * exp(-dt * 7);
      s.vel += ((goal - s.tip) * 34 - s.vel * 11.5) * dt;
      s.tip = clamp(s.tip + s.vel * dt, 2, s.count - 1);
    }
  }

  draw(dt, still) {
    const { r, trans: t } = this, live = still ? 0 : this.wide ? 1 : 0.65, view = this.sceneView();
    if (still) this.fadeIn = min(1, (this.fadeIn ?? 1) + 0.06);
    r.begin(still ? 30 : this.time, this.trail);
    const common = { live, flow: still ? 0.4 : 1, head: 1.6 };
    if (t?.kind === 'morph') {
      const dy = t.page ? scrollY - t.scroll : 0, n = this.ghost.count - 1;
      r.stroke(this.ghost, { ...common, from: 0, to: n, cam: [0, 0, 1, F], mid: [0, 0], head: 0, morph: t.t, next: { slot: this.path, from: 0, to: n, cam: [0, dy, 1, F], mid: [0, 0] } });
    } else if (t?.kind === 'pour') {
      const head = ease(clamp(t.t * 1.12)), tail = ease(clamp((t.t + 0.03) / 0.42));
      const a = t.old * 0.985, b = t.count - 1;
      const dy = t.page ? scrollY - t.scroll : 0;
      r.stroke(this.path, { ...common, from: min(tail * (t.old + t.join - 1), mix(a, b, head) - 12), to: mix(a, b, head), cam: [0, dy, 1, F], mid: [0, 0], head: 3 });
    } else {
      r.stroke(view.slot, { ...common, from: view.from, to: view.to, cam: view.cam, mid: view.mid, par: view.par, width: this.scene.kind === 'page' ? 1 : this.thin });
      if (!still) this.drips(view);
    }
    for (const w of this.widgets.values()) this.drawWidget(w, dt, live);
    // keep the line off the words: fade it out over the caption side
    const shown = !t || t.swap ? 1 : smooth(0, 0.4, t.t), q = view.side * shown, { kind, edge } = this.scene;
    let quiet = [0, 0, 0, 0];
    if (kind === 'landing') quiet = this.wide ? [0.33, 0.43, 0, q] : [this.split - 0.045, this.split + 0.03, 1, q];
    else if (kind === 'index' && edge > 0.2) quiet = [edge - 0.03, edge + 0.06, 0, shown];
    r.end({
      quiet,
      fade: still ? this.fadeIn : 1,
    });
    this.view = { ...view, cam: view.cam.slice() };
  }

  // ------------------------------------------------------------ drops
  drips(v) {
    const { pos, aux } = this.spriteBuf, T = this.time, s = this.scene;
    let n = 0, shown = 0;
    const put = (x, y, w, b = 1) => {
      if (n >= 398) return;
      pos.set([x, y, 0, w], n * 4);
      aux.set([b, 0, 0, 0], n * 4);
      n++;
    };
    const lift = () => put(0, 0, -1); // zero width: the renderer skips the joint
    const zone = this.scene.kind === 'landing' && v.side > 0.5;
    for (const d of s.anchors || []) {
      if (d.i < v.from || d.i > v.to - 40 || shown > 5) continue;
      const p = this.at(v, d.i), S = 1;
      if (p[0] < 10 || p[0] > this.w - 10 || p[1] < 0 || p[1] > this.h || p[4] < 0.75) continue;
      if (zone && this.wide && p[0] < this.w * 0.44) continue;
      const u = (T + d.o) % d.T, hang = d.T - 2.6, R = d.R * S, L = d.L * S, x = p[0];
      if (u < hang * 0.35) continue;
      shown++;
      const y = p[1] + p[3] * 0.2, w0 = p[3];
      if (u < hang) {
        // gathering: swells, then sags under its own weight
        const m = ease((u - hang * 0.35) / (hang * 0.65)), sag = (R * 1.5 + L * 0.30 * m) * m + sin(T * 2.1 + d.o) * 0.5 * m;
        for (let k = 0; k <= 7; k++) {
          const q = k / 7;
          put(x, y + sag * q, mix(w0 * (1 + 0.25 * m), R * m, smooth(0.15, 1, q)) * (1 - 0.30 * m * sin(q * PI)));
        }
        lift();
      } else {
        const a = u - hang;
        const base = R * 1.5 + L * 0.30;
        if (a < 0.95) {
          // stretching to a thread
          const q = a / 0.95, y1 = base + L * 0.95 * q * q, thread = R * 0.62 * Math.pow(1 - q, 1.7) + 0.35;
          for (let k = 0; k <= 11; k++) {
            const f = k / 11, neck = Math.pow(sin(clamp(f * 0.94) * PI), 0.45);
            put(x, y + y1 * f, mix(mix(w0 * 1.25, R, smooth(0.55, 1, f)), thread, neck * smooth(0.1, 0.8, q + 0.25)));
          }
          lift();
        } else {
          const b = a - 0.95, fall = base + L * 0.95 + 70 * b + 520 * b * b, out = 1 - smooth(0.45, 0.85, b);
          if (out > 0.02) {
            const wob = 1 + 0.22 * exp(-b * 5) * cos(b * 26), R1 = R * 0.96 * Math.sqrt(out);
            put(x, y + fall - R1 * 0.5 * wob, R1 * 0.74, out);
            put(x, y + fall, R1 / Math.sqrt(wob), out);
            lift();
          }
          // what is left springs back
          const back = exp(-b * 4.6) * cos(b * 13), stub = max(0, L * 0.42 * back);
          for (let k = 0; k <= 5; k++) put(x, y + (stub + 1) * k / 5, mix(w0 * 1.2, 0.9, k / 5));
          lift();
          if (b < 0.3) {
            put(x, y + mix(base + L * 0.55, base + L * 0.75, b / 0.3), 1.7 * (1 - b / 0.3));
            put(x, y + mix(base + L * 0.55, base + L * 0.75, b / 0.3) + 0.5, 1.7 * (1 - b / 0.3));
            lift();
          }
        }
      }
    }
    if (n > 1) {
      this.sprites.set(pos, aux, n);
      this.r.stroke(this.sprites, { cam: [0, 0, 1, F], mid: [0, 0], live: 0, flow: 0 });
    }
  }

  // ------------------------------------------------------------ toys
  /** A hands-on piece: `draw(put, box, time, dt)` lays out its own strokes. */
  addWidget(id, el, draw) {
    const slot = this.r.slot();
    this.widgets.set(id, { el, draw, slot, buf: { pos: new Float32Array(4 * 512), aux: new Float32Array(4 * 512) } });
    this.wake();
    return () => {
      slot.free();
      this.widgets.delete(id);
    };
  }

  drawWidget(w, dt, live) {
    const r = w.el.getBoundingClientRect();
    if (r.bottom < -80 || r.top > this.h + 80 || !r.width) return;
    let n = 0, s = 0, px = 0, py = 0, up = true;
    const put = (x, y, width = 2.4, bright = 1, matte = 0) => {
      if (n * 4 + 8 > w.buf.pos.length) {
        for (const k of ['pos', 'aux']) {
          const big = new Float32Array(w.buf[k].length * 2);
          big.set(w.buf[k]);
          w.buf[k] = big;
        }
      }
      if (!up) s += hypot(x - px, y - py);
      const { pos, aux } = w.buf, i = n * 4;
      pos[i] = x; pos[i + 1] = y; pos[i + 2] = 0; pos[i + 3] = width;
      aux[i] = bright; aux[i + 1] = s; aux[i + 2] = matte; aux[i + 3] = 0;
      n++;
      px = x; py = y; up = false;
    };
    put.lift = () => { put(px, py, -1); up = true; };
    put.w = this.w;
    put.still = !live;
    w.draw(put, r, this.time, dt);
    if (n < 2) return;
    w.slot.set(w.buf.pos, w.buf.aux, n);
    this.r.stroke(w.slot, { cam: [0, 0, 1, F], mid: [0, 0], live: live * 0.35, flow: live * 0.6 });
  }
}
