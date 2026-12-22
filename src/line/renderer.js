// WebGL2 renderer for the liquid line.
//
// Every stroke is a chain of round cones written into a float texture as a
// signed distance (MAX blending = union). A blurred copy of that field is
// joined back in, which only ever adds liquid where two edges meet at an inner
// corner: crossings, drops and necks get a surface-tension fillet while thin
// strokes stay crisp. The last pass turns distance into an anti-aliased,
// softly lit, snow-white body.

const TEX_W = 1024;
export const PAD = 9; // css px of field kept around every stroke

const LINE_VS = `#version 300 es
precision highp float;
uniform highp sampler2D uP, uA, uP2, uA2;
uniform vec2 uRes;
uniform vec4 uCam;      // cx, cy, zoom, focal
uniform vec2 uMid, uPar;
uniform vec4 uCam2;
uniform vec2 uMid2;
uniform vec4 uRange;    // from, to, from2, to2
uniform float uCount, uMorph, uTime, uLive, uFlow, uWidth, uHead, uBright;
uniform vec4 uTrail[8]; // x, y, dx, dy (css px)
out vec2 vP;
flat out vec4 vS;
flat out vec4 vK;       // r0, r1, b0, b1
flat out float vM;

vec4 at(highp sampler2D t, float i) {
  int n = int(floor(i));
  vec4 a = texelFetch(t, ivec2(n % ${TEX_W}, n / ${TEX_W}), 0);
  vec4 b = texelFetch(t, ivec2((n + 1) % ${TEX_W}, (n + 1) / ${TEX_W}), 0);
  return mix(a, b, fract(i));
}
vec4 project(vec4 p, vec4 cam, vec2 mid) {
  float k = cam.w / (cam.w + p.z);
  vec2 q = (p.xy - cam.xy + uPar * p.z) * cam.z * k + mid;
  float fine = pow(cam.z, .62), z = mix(fine, cam.z, smoothstep(4., 9., p.w));
  return vec4(q, p.w * z * mix(1., k, .8), p.w);
}
void point(float u, out vec4 o, out vec2 bm) {
  float i = mix(uRange.x, uRange.y, u);
  vec4 p = at(uP, i), a = at(uA, i);
  vec4 q = project(p, uCam, uMid);
  if (uMorph > 0.) {
    float j = mix(uRange.z, uRange.w, u);
    float m = clamp(uMorph * 1.6 - u * .6, 0., 1.);
    m = m * m * m * (m * (m * 6. - 15.) + 10.);
    vec4 q2 = project(at(uP2, j), uCam2, uMid2), a2 = at(uA2, j);
    q = mix(q, q2, m);
    a = mix(a, a2, m);
    q.z *= 1. + .35 * sin(m * 3.14159);
  }
  float s = a.y, t = uTime;
  float hang = a.w;
  // slow surface sway; tied to place, so strokes that retrace each other agree
  vec2 h = p.xy;
  q.xy += uLive * vec2(
    1.2 * sin(h.y * .011 + h.x * .004 + t * .7) + .6 * sin(h.y * .027 - t * .9),
    1.6 * sin(h.x * .009 - t * .6) + .8 * sin(h.x * .023 + h.y * .005 + t * 1.1));
  q.x += hang * uLive * 6. * sin(t * .9 + h.x * .005);
  // the hand of the visitor, remembered for a moment like honey does
  for (int k = 0; k < 8; k++) {
    vec2 d = q.xy - uTrail[k].xy;
    q.xy += uTrail[k].zw * exp(-dot(d, d) / 8100.);
  }
  // mass travels along the line in slow swells
  float f1 = fract((s - t * 46.) / 1150.) - .5, f2 = fract((s - t * 30. + 400.) / 2570.) - .5;
  float bead = .75 * exp(-f1 * f1 * 520.) + 1.35 * exp(-f2 * f2 * 1500.) + .10 * sin(s * .021 - t * .5);
  q.z *= 1. + uFlow * bead * smoothstep(7., 3., q.w) * smoothstep(.5, 1.6, q.w);
  float end = max(0., 1. - abs(uRange.y - i) / 9.);
  q.z += uHead * end * end;
  o = vec4(q.xy, q.z * uWidth, a.x * uBright);
  bm = vec2(a.z, q.w);
}
void main() {
  float n = max(1., uCount), k = float(gl_InstanceID);
  vec4 a, b; vec2 ma, mb;
  point(k / n, a, ma);
  point(min(1., (k + 1.) / n), b, mb);
  int id = gl_VertexID;
  vec2 c = vec2(float(id & 1), float(id >> 1)) * 2. - 1.;
  vec2 d = b.xy - a.xy; float L = length(d);
  d = L > 1e-3 ? d / L : vec2(1., 0.);
  float e = max(a.z, b.z) + ${PAD}.;
  vec2 q = mix(a.xy, b.xy, c.x * .5 + .5) + d * c.x * e + vec2(-d.y, d.x) * c.y * e;
  if (a.z <= 0. || b.z <= 0. || L > 900.) q = vec2(-1e5);
  vP = q; vS = vec4(a.xy, b.xy); vK = vec4(a.z, b.z, a.w, b.w); vM = ma.x;
  gl_Position = vec4(q / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

const LINE_FS = `#version 300 es
precision highp float;
in vec2 vP; flat in vec4 vS; flat in vec4 vK; flat in float vM;
out vec4 o;
void main() {
  vec2 ab = vS.zw - vS.xy, ap = vP - vS.xy;
  float t = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0., 1.);
  float r = mix(vK.x, vK.y, t);
  float d = r - length(ap - ab * t);
  if (d < -${PAD}.) discard;
  float c = smoothstep(-5., -.2, d);
  o = vec4(d, mix(vK.z, vK.w, t) * c, r * c, vM * c);
}`;

const QUAD_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uT; uniform vec2 uD; out vec4 o;
void main() {
  float s = texture(uT, vUv).r * .227;
  s += (texture(uT, vUv + uD * 1.385).r + texture(uT, vUv - uD * 1.385).r) * .3162;
  s += (texture(uT, vUv + uD * 3.231).r + texture(uT, vUv - uD * 3.231).r) * .0703;
  o = vec4(s, 0., 0., 1.);
}`;

const OUT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uT, uB;
uniform vec2 uPx;        // one device pixel in uv
uniform float uDpr, uFuse, uFade;
uniform vec4 uQuiet;     // x0, x1 (fade), axis, strength
out vec4 o;
float D(vec2 q) { return max(texture(uT, q).r, texture(uB, q).r + uFuse); }
void main() {
  vec4 f = texture(uT, vUv);
  float d = max(f.r, texture(uB, vUv).r + uFuse);
  float a = smoothstep(-.62, .62, d * uDpr);
  if (a <= 0.) { o = vec4(0., 0., 0., 1.); return; }
  vec2 e = uPx * max(1., uDpr);
  vec2 g = vec2(D(vUv + vec2(e.x, 0.)) - D(vUv - vec2(e.x, 0.)), D(vUv + vec2(0., e.y)) - D(vUv - vec2(0., e.y))) * .5;
  float r = max(f.b, .5), t = clamp(d / r, 0., 1.);
  float slope = 1. - t;
  vec3 n = normalize(vec3(-g * slope, sqrt(max(0., 1. - slope * slope)) + .12));
  vec3 L = normalize(vec3(-.42, .68, .62));
  float dif = max(0., dot(n, L));
  float rim = pow(max(0., dot(n, normalize(vec3(.55, -.7, .25)))), 2.);
  float spec = pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 38.);
  float body = smoothstep(1.7, 7., r) * (1. - clamp(f.a, 0., 1.));
  float lit = .50 + .52 * dif + .30 * rim + .5 * spec;
  float v = mix(1., min(1., lit), body * .92);
  float b = clamp(f.g, 0., 1.);
  // fillets sit just outside the strokes, where stored brightness has faded
  b = max(b, .0) / max(.35, smoothstep(-5., -.2, min(f.r, 0.)));
  float k = a * min(1., b) * v * uFade;
  vec2 s = vec2(vUv.x, 1. - vUv.y);
  float w = uQuiet.z < .5 ? s.x : 1. - s.y;
  k *= 1. - uQuiet.w * (1. - smoothstep(uQuiet.x, uQuiet.y, w));
  vec3 snow = mix(vec3(.80, .87, .93), vec3(.970, .982, .990), smoothstep(.35, 1., v * b));
  o = vec4(snow * k, 1.);
}`;

const compile = (gl, vs, fs) => {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n');
    throw new Error(`Line shader failed: ${gl.getProgramInfoLog(p)} ${log}`);
  }
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
  }
  return { p, u };
};

/** A path on the GPU: two float textures, grown when a longer path arrives. */
class Slot {
  constructor(gl) {
    this.gl = gl;
    this.pos = gl.createTexture();
    this.aux = gl.createTexture();
    this.rows = 0;
    this.count = 0;
  }

  set(pos, aux, count) {
    const { gl } = this;
    const rows = Math.max(1, Math.ceil((count + 1) / TEX_W));
    const grow = rows > this.rows;
    if (grow) this.rows = rows;
    const size = TEX_W * rows * 4;
    for (const [tex, src, key] of [[this.pos, pos, 'pb'], [this.aux, aux, 'ab']]) {
      if (!this[key] || this[key].length < size) this[key] = new Float32Array(TEX_W * this.rows * 4);
      this[key].set(src.subarray(0, count * 4));
      this[key].copyWithin(count * 4, (count - 1) * 4, count * 4); // clamp the end
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (grow) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TEX_W, this.rows, 0, gl.RGBA, gl.FLOAT, null);
        for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
      }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEX_W, rows, gl.RGBA, gl.FLOAT, this[key], 0);
    }
    this.count = count;
  }

  free() {
    this.gl.deleteTexture(this.pos);
    this.gl.deleteTexture(this.aux);
  }
}

export class Renderer {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) {
      throw new Error('WebGL2 float targets unavailable');
    }
    gl.getExtension('OES_texture_float_linear');
    this.gl = gl;
    this.canvas = canvas;
    this.line = compile(gl, LINE_VS, LINE_FS);
    this.blur = compile(gl, QUAD_VS, BLUR_FS);
    this.out = compile(gl, QUAD_VS, OUT_FS);
    this.vao = gl.createVertexArray();
    this.targets = [];
  }

  slot() {
    return new Slot(this.gl);
  }

  resize(w, h, dpr) {
    const { gl } = this;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (this.canvas.width === W && this.canvas.height === H && this.targets.length) return;
    this.canvas.width = W;
    this.canvas.height = H;
    this.freeTargets();
    const make = (tw, th) => {
      const tex = gl.createTexture(), fb = gl.createFramebuffer();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
      for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w: tw, h: th };
    };
    const hw = Math.max(1, Math.round(w / 1.5)), hh = Math.max(1, Math.round(h / 1.5));
    this.targets = [make(W, H), make(hw, hh), make(hw, hh)];
  }

  freeTargets() {
    for (const t of this.targets) {
      this.gl.deleteTexture(t.tex);
      this.gl.deleteFramebuffer(t.fb);
    }
    this.targets = [];
  }

  begin(time, trail) {
    const { gl, line } = this, [f] = this.targets;
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb);
    gl.viewport(0, 0, f.w, f.h);
    gl.clearColor(-PAD, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.useProgram(line.p);
    gl.uniform2f(line.u.uRes, this.w, this.h);
    gl.uniform1f(line.u.uTime, time);
    gl.uniform4fv(line.u.uTrail, trail);
    gl.uniform1i(line.u.uP, 0);
    gl.uniform1i(line.u.uA, 1);
    gl.uniform1i(line.u.uP2, 2);
    gl.uniform1i(line.u.uA2, 3);
  }

  /** Draw slot points [from, to] through a camera; optionally morphing into `next`. */
  stroke(slot, { from = 0, to = slot.count - 1, cam, mid, par = [0, 0], live = 1, flow = 1, width = 1, head = 0, bright = 1, next = null, morph = 0 }) {
    if (!slot.count || to - from < 0.01) return;
    const { gl, line: { u } } = this;
    const bind = (unit, tex) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    };
    const b = next || { slot, from, to, cam, mid };
    bind(0, slot.pos);
    bind(1, slot.aux);
    bind(2, b.slot.pos);
    bind(3, b.slot.aux);
    gl.uniform4f(u.uCam, cam[0], cam[1], cam[2], cam[3] || 1500);
    gl.uniform4f(u.uCam2, b.cam[0], b.cam[1], b.cam[2], b.cam[3] || 1500);
    gl.uniform2f(u.uMid, mid[0], mid[1]);
    gl.uniform2f(u.uMid2, b.mid[0], b.mid[1]);
    gl.uniform2f(u.uPar, par[0], par[1]);
    gl.uniform4f(u.uRange, from, to, b.from, b.to);
    const count = Math.ceil(next ? Math.max(to - from, b.to - b.from) : to - from);
    gl.uniform1f(u.uCount, count);
    gl.uniform1f(u.uMorph, next ? morph : 0);
    gl.uniform1f(u.uLive, live);
    gl.uniform1f(u.uFlow, flow);
    gl.uniform1f(u.uWidth, width);
    gl.uniform1f(u.uHead, head);
    gl.uniform1f(u.uBright, bright);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  end({ quiet = [0, 0, 0, 0], fuse = 0.35, fade = 1 } = {}) {
    const { gl, blur, out } = this, [f, a, b] = this.targets;
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(blur.p);
    gl.uniform1i(blur.u.uT, 0);
    for (const [src, dst, dx, dy] of [[f, a, 1.25 / a.w, 0], [a, b, 0, 1.25 / a.h]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform2f(blur.u.uD, dx, dy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, f.w, f.h);
    gl.useProgram(out.p);
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b.tex);
    gl.uniform1i(out.u.uT, 0);
    gl.uniform1i(out.u.uB, 1);
    gl.uniform2f(out.u.uPx, 1 / f.w, 1 / f.h);
    gl.uniform1f(out.u.uDpr, this.dpr);
    gl.uniform1f(out.u.uFuse, fuse);
    gl.uniform1f(out.u.uFade, fade);
    gl.uniform4f(out.u.uQuiet, ...quiet);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
