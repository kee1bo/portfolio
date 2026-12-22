import {
  GRAIN_V, GRAIN_F, LINE_V, LINE_F, MOTE_V, MOTE_F, QUAD_V, VOL_F, DOWN_F, UP_F, DOF_F, COMP_F, WALL_V, WALL_F,
} from './shaders.js';

const { min, max, abs, sin, cos, PI, hypot, tan, sqrt, round } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mixv = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const norm = a => {
  const l = hypot(...a) || 1;
  return a.map(v => v / l);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
};

const WARM = [1, 0.74, 0.47];
// Quality steps: render scale, grains, multisampling. The first that holds 60 fps wins.
const TIERS = [
  { s: 1, n: 1000000, a: 4 },
  { s: 0.86, n: 800000, a: 4 },
  { s: 0.75, n: 560000, a: 2 },
  { s: 0.62, n: 380000, a: 2 },
  { s: 0.5, n: 240000, a: 0 },
];

/** One WebGL2 context that draws whatever frame it is handed. Returns null if it can't. */
export function createEngine(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(type);
      gl.shaderSource(o, '#version 300 es\n' + src);
      gl.compileShader(o);
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    const loc = {};
    p.u = n => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n)));
    return p;
  };
  const P = {
    grain: program(GRAIN_V, GRAIN_F), line: program(LINE_V, LINE_F), mote: program(MOTE_V, MOTE_F), wall: program(WALL_V, WALL_F),
    vol: program(QUAD_V, VOL_F), down: program(QUAD_V, DOWN_F), up: program(QUAD_V, UP_F),
    dof: program(QUAD_V, DOF_F), comp: program(QUAD_V, COMP_F),
  };
  for (const k in P)
    if (!gl.getProgramParameter(P[k], gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(P[k]).map(s => gl.getShaderInfoLog(s)).join('\n');
      console.error('gap shader', k, gl.getProgramInfoLog(P[k]), logs);
      return null;
    }
  gl.bindVertexArray(gl.createVertexArray());

  const set = (p, o) => {
    for (const n in o) {
      const l = p.u(n), v = o[n];
      if (l === null) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
      else if (v.length === 2) gl.uniform2fv(l, v);
      else if (v.length === 3) gl.uniform3fv(l, v);
      else if (v.length === 4) gl.uniform4fv(l, v);
      else gl.uniform1fv(l, v);
    }
  };
  const seti = (p, o) => {
    for (const n in o) if (p.u(n) !== null) gl.uniform1i(p.u(n), o[n]);
  };

  const texture = (w, h, format, filter) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  };
  const target = (w, h) => {
    w = max(2, w | 0);
    h = max(2, h | 0);
    const x = texture(w, h, gl.RGBA16F, gl.LINEAR), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
    return { x, f, w, h };
  };

  const SH = 1024, shadowTex = texture(SH, SH, gl.DEPTH_COMPONENT24, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const shadowFb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);

  let tier = 0, w = 0, h = 0, T = {}, cssW = 0, cssH = 0;
  const free = o => {
    gl.deleteFramebuffer(o.f);
    if (o.x) gl.deleteTexture(o.x);
    if (o.c) {
      gl.deleteRenderbuffer(o.c);
      gl.deleteRenderbuffer(o.d);
    }
  };
  const resize = (W = cssW, H = cssH) => {
    cssW = W;
    cssH = H;
    const q = TIERS[tier];
    const r = min(min(devicePixelRatio || 1, 1.5) * q.s, sqrt((1.75e6 * q.s * q.s) / (W * H)));
    w = max(2, round(W * r));
    h = max(2, round(H * r));
    canvas.width = w;
    canvas.height = h;
    const old = T, f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer();
    const samples = min(q.a, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (const [rb, fmt, at] of [[c, gl.RGBA16F, gl.COLOR_ATTACHMENT0], [d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, rb);
    }
    T = {
      ms: { f, c, d }, main: target(w, h), dof: target(w / 2, h / 2), vol: target(w / 4, h / 4), vol2: target(w / 4, h / 4),
      b1: target(w / 4, h / 4), b2: target(w / 8, h / 8), b3: target(w / 16, h / 16), b4: target(w / 16, h / 16),
    };
    for (const k in old) free(old[k]);
  };

  const into = (f, fw, fh) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, fw, fh);
  };
  const bind = (unit, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  /**
   * F: { A, B: {k, y}, m, cam, tgt, roll, z (light and lens), off, up, head, hot, line, motes, walls,
   *      grow, flow, centre, span, vy, time, fade, top }
   */
  const render = F => {
    const z = F.z, q = TIERS[tier], N = q.n, wide = cssW > cssH, { cam, off } = F;
    const f = norm(sub(F.tgt, cam)), x0 = norm(cross(f, [0, 1, 0])), y0 = cross(x0, f), rl = F.roll || 0;
    const X = x0.map((c, j) => c * cos(rl) + y0[j] * sin(rl)), Y = y0.map((c, j) => c * cos(rl) - x0[j] * sin(rl));
    const speed = min(1, abs(F.vy) / 90), fov = ((wide ? 46 : 60) * PI) / 180 * (1 + 0.22 * speed);
    const ty = tan(fov / 2), tx = (ty * w) / h, near = 0.3, far = 420;
    const view = new Float32Array([X[0], Y[0], -f[0], 0, X[1], Y[1], -f[1], 0, X[2], Y[2], -f[2], 0, -dot(X, cam), -dot(Y, cam), dot(f, cam), 1]);
    const VP = mul(new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0]), view);
    const L = norm(z.L), C = F.centre, hs = F.span, lx = norm(cross([0, 1, 0.01], L)), ly = cross(L, lx), rg = 130;
    const SM = new Float32Array([
      lx[0] / hs / 2, ly[0] / hs / 2, -L[0] / rg / 2, 0, lx[1] / hs / 2, ly[1] / hs / 2, -L[1] / rg / 2, 0,
      lx[2] / hs / 2, ly[2] / hs / 2, -L[2] / rg / 2, 0, 0.5 - dot(lx, C) / hs / 2, 0.5 - dot(ly, C) / hs / 2, 0.5 + dot(L, C) / rg / 2, 1,
    ]);
    const lit = z.k > 0.001 || F.head > 0.01 || z.fill > 0.0005, line = F.line;

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    if (lit) {
      gl.useProgram(P.grain);
      set(P.grain, {
        uVP: VP, uSM: SM, uCam: cam, uL: L, uC: C, uOff: off, uYA: F.A.y, uYB: F.B.y, uM: F.m, uF: h / 2 / ty, uK: z.k, uFill: z.fill,
        uFog: z.fog, uAmp: max(0.0001, z.amp), uFlow: F.flow, uGrow: F.grow, uT: F.time, uSc: 1.6 * sqrt(1e6 / N), uMax: h * 0.018, uRad: z.rad,
        uHot: F.hot, uHotC: WARM, uHead: [0, cam[1] - 15 * F.up, 0, F.head * 0.8], uUp: F.up, uBias: F.span * 0.0092, uAsp: max(0.62, tx * 1.38),
      });
      seti(P.grain, { uA: F.A.k, uB: F.B.k, uS: 3, uPass: 1 });
      bind(3, null);
      into(shadowFb, SH, SH);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, N >> 1);
    }
    bind(3, shadowTex);
    into(T.ms.f, w, h);
    gl.clearColor(0, 0, 0, 400);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (lit) {
      seti(P.grain, { uPass: 0 });
      gl.drawArrays(gl.POINTS, 0, N);
    }
    if (F.head > 0.01 && F.style) {
      const cols = N > 5e5 ? 440 : 220;
      gl.useProgram(P.wall);
      set(P.wall, {
        uVP: VP, uOff: off, uCam: cam, uUp: F.up, uCols: cols, uD: F.walls, uFog: 0.012, uSide: F.side, uZ: f,
        uHead: [F.side[0] * -5, cam[1] + F.lamp * F.up, F.side[1] * -5, F.head * F.glow], uHot: F.hot, uHotC: WARM,
      });
      seti(P.wall, { uStyle: F.style });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (cols + 1) * 2, 420);
    }
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    if (F.motes > 0.01) {
      gl.useProgram(P.mote);
      set(P.mote, { uVP: VP, uCam: cam, uOff: off, uV: F.vy, uI: F.motes, uT: F.time });
      gl.drawArrays(gl.LINES, 0, N > 5e5 ? 5000 : 2400);
    }
    if (line && line.i > 0.005) {
      const n = 2600;
      gl.useProgram(P.line);
      set(P.line, {
        uVP: VP, uCam: cam, uOff: off, uRes: [w, h], uLy: line.ly, uBend: line.bend, uVoice: line.voice, uVt: line.vt,
        uW: max(1.6, (h / 810) * line.w), uI: line.i * 1.25, uBot: line.bot, uKind: line.kind, uFlip: 0, uPulse: line.pulse, uN: n, uWarm: line.warm, uFoc: z.foc,
      });
      // the line keeps its own focus, whatever is behind it
      gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN);
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
      if (line.mirror > 0.01) {
        gl.disable(gl.DEPTH_TEST);
        set(P.line, { uFlip: 1, uI: 0.28 * line.mirror, uPulse: [0, 1, 0, 0] });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
      }
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.main.f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

    const seed = round(F.time * 60) % 64;
    into(T.vol.f, T.vol.w, T.vol.h);
    if (lit) {
      gl.useProgram(P.vol);
      bind(0, T.main.x);
      seti(P.vol, { uTex: 0, uS: 3 });
      set(P.vol, { uSM: SM, uCam: cam, uX: X, uY: Y, uZ: f, uL: L, uC: C, uOff: off, uTan: [tx, ty], uVol: z.vol, uRad: z.rad, uSeed: (seed * 0.618) % 1, uFog: z.fog, uHot: F.hot, uHotC: WARM });
      tri();
    } else {
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    const pass = (p, s, d, k, th) => {
      gl.useProgram(p);
      into(d.f, d.w, d.h);
      bind(0, s.x);
      seti(p, { uTex: 0 });
      set(p, { uPx: [k / s.w, k / s.h], uTh: th });
      tri();
    };
    pass(P.up, T.vol, T.vol2, 1.6, 0);
    // blur away from the point we are falling towards
    let vz = dot([0, F.vy <= 0 ? -1 : 1, 0], f);
    const vd = [0, F.vy <= 0 ? -1 : 1, 0];
    if (abs(vz) < 0.12) vz = 0.12 * (vz < 0 ? -1 : 1);
    gl.useProgram(P.dof);
    bind(0, T.main.x);
    seti(P.dof, { uTex: 0 });
    set(P.dof, {
      uAsp: [w / h, 1], uVan: [(dot(vd, X) / vz / tx + off[0]) * 0.5 + 0.5, (dot(vd, Y) / vz / ty + off[1]) * 0.5 + 0.5],
      uFoc: z.foc, uCoc: 0.17, uMot: F.still ? 0 : speed * 0.065,
    });
    into(T.dof.f, T.dof.w, T.dof.h);
    tri();
    pass(P.down, T.main, T.b1, 1.5, 0.55);
    pass(P.down, T.b1, T.b2, 1, 0);
    pass(P.down, T.b2, T.b3, 1, 0);
    pass(P.up, T.b3, T.b4, 1.4, 0);
    gl.useProgram(P.comp);
    [T.main.x, T.dof.x, T.vol2.x, null, T.b2.x, T.b4.x].forEach((x, i) => x && bind(i, x));
    seti(P.comp, { uTex: 0, uDof: 1, uVolT: 2, uB1: 4, uB2: 5 });
    set(P.comp, { uRes: [w, h], uSeed: seed, uFade: F.fade, uScrim: z.sc, uWide: wide ? 1 : 0, uExp: 1.15, uTop: F.top, uHigh: z.high || 0, uCorner: F.corner || 0, uReach: F.reach || 0 });
    into(null, w, h);
    tri();
  };

  // keep it smooth: drop quality quickly, raise it rarely
  let avg = 16, wait = 0, calm = 0, raises = 0, floorTier = 0;
  const pace = ms => {
    if (ms > 200) return;
    avg += (ms - avg) * 0.05;
    wait -= ms;
    if (wait > 0) return;
    if (avg > 21.5 && tier < TIERS.length - 1) {
      tier++;
      resize();
      wait = 1500;
      avg = 16;
      calm = 0;
    } else if (avg < 17.2 && tier > floorTier && raises < 2) {
      calm += ms;
      if (calm > 9000) {
        raises++;
        tier--;
        resize();
        wait = 4000;
        calm = 0;
      }
    } else calm = 0;
  };

  return {
    render, resize, pace,
    get wide() { return cssW > cssH; },
    get tier() { return tier; },
    setTier(t, lock) {
      tier = t;
      floorTier = lock ? 0 : t - 1;
      if (lock) wait = 1e9;
      if (cssW) resize();
    },
    sync() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
    info() {
      const e = gl.getExtension('WEBGL_debug_renderer_info');
      return `${e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)} ${w}x${h} tier ${tier}`;
    },
  };
}
