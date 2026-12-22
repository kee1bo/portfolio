import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import styles from './RiverCanvas.module.css';

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_mode;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123);
}

float hash1(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash1(i + vec2(0.0, 0.0)), hash1(i + vec2(1.0, 0.0)), u.x),
    mix(hash1(i + vec2(0.0, 1.0)), hash1(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.04;
    a *= 0.5;
  }
  return v;
}

float ridgedFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  float weight = 1.0;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
    n = n * n * weight;
    weight = clamp(n * 1.8, 0.0, 1.0);
    v += n * a;
    p = rot * p * 2.12;
    a *= 0.5;
  }
  return v;
}

float foamLace(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float f1 = 8.0;
  float f2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < f1) {
        f2 = f1;
        f1 = d;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  float edge = sqrt(f2) - sqrt(f1);
  return 1.0 - smoothstep(0.02, 0.24, edge);
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uv = v_uv;

  // =========================================================================
  // MODE 2: HORIZON SURF (Closing Contact Monolith)
  // =========================================================================
  if (u_mode > 1.5) {
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = u_time * 0.18;
    vec2 flowDir = normalize(vec2(-0.48, 0.87));
    vec2 perpDir = vec2(-flowDir.y, flowDir.x);

    float s = dot(p - vec2(0.68 * aspect, 0.34), flowDir);
    float psi = dot(p, perpDir);
    float phi = dot(p, flowDir);

    float warp = (fbm(vec2(psi * 4.2, t * 0.3)) - 0.5) * 0.16
               + (ridgedFbm(vec2(psi * 12.0, phi * 3.0 - t * 0.5)) - 0.5) * 0.05;
    float d = s + warp;

    vec2 laceWarp = vec2(fbm(p * 7.0 - flowDir * t * 0.6), fbm(p * 7.0 + 3.4));
    float lace = clamp(
      foamLace(p * 22.0 + laceWarp * 2.6 - flowDir * t * 0.8) * 0.75 +
      foamLace(p * 52.0 + laceWarp * 3.4 - flowDir * t * 1.1) * 0.5,
      0.0,
      1.0
    );

    float streaks = pow(clamp(ridgedFbm(vec2(psi * 24.0, phi * 2.5 - t * 1.1)), 0.0, 1.0), 3.4);
    float crest = exp(-pow((d + 0.01) / 0.042, 2.0)) * (0.62 + 0.5 * lace);
    float wake = exp(-max(-d, 0.0) * 6.0) * step(d, 0.02) * lace * 0.78;
    float spray = streaks * exp(-max(-d, 0.0) * 2.8) * 0.45 * step(d, 0.05);

    float lum = crest + wake + spray;
    // Keep left copy zone clean dark obsidian
    lum *= smoothstep(0.18 * aspect, 0.62 * aspect, p.x);
    lum *= smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.78, uv.y);
    gl_FragColor = vec4(vec3(clamp(lum, 0.0, 0.92)), 1.0);
    return;
  }

  // =========================================================================
  // MODE 1: AMBIENT MISTY MONOLITHS & UPSTREAM CURRENTS (Lower Page Body)
  // =========================================================================
  if (u_mode >= 0.5) {
    vec2 p = vec2(uv.x * aspect * 2.0, uv.y * 2.4);
    float t = u_time * 0.1;

    vec2 warp = vec2(fbm(p + vec2(0.0, -t)), fbm(p + vec2(4.2, t * 0.5)));
    float mist = fbm(p * 1.3 + warp * 1.7);
    vec2 streamUV = vec2(p.x * 5.0 + warp.x * 2.4, p.y * 0.65 - t * 1.5);
    float threads = pow(clamp(ridgedFbm(streamUV), 0.0, 1.0), 3.4);

    float lum = mist * 0.055 + threads * 0.13;
    lum *= smoothstep(0.0, 0.14, uv.y) * smoothstep(1.0, 0.86, uv.y);
    gl_FragColor = vec4(vec3(lum), clamp(lum * 1.35, 0.0, 1.0));
    return;
  }

  // =========================================================================
  // MODE 0: AERIAL "REVERSE FLOW" SURGING OCEAN & PARTING BOW-SHOCK (Hero)
  // =========================================================================
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = u_time * 0.22;

  vec2 flowDir = normalize(vec2(0.56, -0.828));
  vec2 perpDir = vec2(-flowDir.y, flowDir.x);

  vec2 anchor = vec2(0.63 * aspect, 0.36);
  vec2 ptr = vec2(u_pointer.x * aspect, u_pointer.y);

  vec2 rel = p - anchor;
  float s = dot(rel, flowDir);
  float l = dot(rel, perpDir);
  float rDist = length(rel);

  float R0 = 0.068;
  float r2 = max(dot(rel, rel), 0.0018);
  vec2 deflectedRel = rel + (R0 * R0 / r2) * vec2(rel.x, rel.y);
  float psi = dot(deflectedRel, perpDir);
  float phi = dot(deflectedRel, flowDir);

  vec2 dPtr = p - ptr;
  float ptrWake = exp(-length(dPtr) * 5.5) * 0.045;

  float surfLine = s;
  float bowIndent = 0.115 * exp(-(l * l) / 0.016) - 0.045 * exp(-(l * l) / 0.12);
  float edgeWarp = (fbm(vec2(psi * 5.5, t * 0.35)) - 0.5) * 0.115
                 + (ridgedFbm(vec2(psi * 15.0 - t * 0.2, phi * 3.0)) - 0.5) * 0.044;

  float d = surfLine - bowIndent + edgeWarp - ptrWake;

  // Anisotropic flow-stretched spray streaks
  vec2 streakUV1 = vec2(psi * 26.0, phi * 2.4 - t * 1.45);
  vec2 streakUV2 = vec2(psi * 52.0 + 3.7, phi * 3.8 - t * 1.95);
  float streaks = pow(
    clamp(ridgedFbm(streakUV1) * 0.72 + ridgedFbm(streakUV2) * 0.42, 0.0, 1.0),
    3.6
  );

  float surgeAccel = exp(-max(-d, 0.0) * 3.4);
  float wakeFocus = 1.0 + 1.35 * exp(-(l * l) / 0.09) * smoothstep(0.45, -0.35, s);

  // Heavily warped porous Voronoi sea-foam lace
  vec2 laceWarp = vec2(fbm(deflectedRel * 9.0 - flowDir * t * 0.8), fbm(deflectedRel * 9.0 + 4.1));
  float laceCoarse = foamLace(deflectedRel * 28.0 + laceWarp * 2.8 - flowDir * t * 1.1);
  float laceFine   = foamLace(deflectedRel * 64.0 + laceWarp * 3.8 - flowDir * t * 1.5);
  float seaLace = clamp(laceCoarse * 0.72 + laceFine * 0.55, 0.0, 1.0);

  float crestBand = exp(-pow((d + 0.012) / 0.036, 2.0)) * (0.68 + 0.52 * seaLace);
  float thickTurbulence = exp(-max(-d, 0.0) * 9.5) * step(d, 0.015) * seaLace * 0.92;

  float ringRadius = 0.062 + 0.009 * fbm(vec2(atan(rel.y, rel.x) * 3.0, t * 0.9));
  float bowShield = exp(-pow((rDist - ringRadius) / 0.016, 2.0))
                  * smoothstep(0.08, -0.05, s + 0.02);
  float innerCalm = 1.0 - 0.84 * smoothstep(ringRadius * 0.92, ringRadius * 0.32, rDist);

  float shockRipples = sin((rDist - ringRadius) * 135.0 - u_time * 2.5) * 0.5 + 0.5;
  float rippleMask = exp(-abs(rDist - ringRadius * 1.28) * 28.0) * 0.42;

  // Silky organic shallow wet-slate reflection beyond the surf (zero grid dots or stiff polygons!)
  float shallowMask = smoothstep(-0.005, 0.028, d);
  vec2 shallowWarp = vec2(fbm(p * 6.5 + t * 0.12), fbm(p * 6.5 - 2.7 - t * 0.1));
  float silkyRipples = ridgedFbm(p * 9.0 + shallowWarp * 2.6) * 0.11;
  float washLine = exp(-pow((d - 0.058 - 0.026 * (shallowWarp.x - 0.5)) / 0.01, 2.0))
                 * (0.28 + 0.25 * silkyRipples);
  float wetBase = (0.045 + silkyRipples + washLine) * exp(-max(d, 0.0) * 2.2);

  // Smooth continuous fine water mist spray (no quantized pixel grid)
  float fineMist = pow(vnoise(p * 190.0 - flowDir * t * 4.0), 14.0) * surgeAccel * 0.42;

  float oceanSide = 0.016
                  + streaks * (0.22 + 0.72 * surgeAccel) * wakeFocus
                  + thickTurbulence;

  float lum = mix(oceanSide, wetBase, shallowMask);
  lum += crestBand * 0.96;
  lum += bowShield * 0.95 + shockRipples * rippleMask;
  lum += fineMist;
  lum *= innerCalm;

  float textSafe = 1.0 - 0.52 * smoothstep(0.56 * aspect, 0.18 * aspect, p.x)
                              * smoothstep(0.28, 0.68, uv.y);
  lum *= mix(1.0, textSafe, step(0.0, -d - 0.06));

  float bottomFade = smoothstep(0.0, 0.16, uv.y);
  float topVignette = smoothstep(1.0, 0.88, uv.y) * 0.35 + 0.65;
  lum = lum * bottomFade * topVignette;

  lum = clamp(lum, 0.0, 1.0);
  lum = lum * lum * (3.0 - 2.0 * lum) * 0.35 + lum * 0.65;
  vec3 col = mix(vec3(0.02), vec3(0.98), clamp(lum, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
`;

const compileShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const RiverCanvas = ({ variant = 'hero', className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isAlpha = variant === 'ambient';
    const gl =
      canvas.getContext('webgl', { alpha: isAlpha, antialias: false }) ||
      canvas.getContext('experimental-webgl', { alpha: isAlpha });

    if (!gl) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uPointer = gl.getUniformLocation(program, 'u_pointer');
    const uMode = gl.getUniformLocation(program, 'u_mode');

    let pointer = { x: 0.63, y: 0.36, tx: 0.63, ty: 0.36 };
    let rafId = null;
    let isVisible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const maxDpr = variant === 'hero' ? 1.5 : 1.15;
      const scale = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.floor(rect.width * scale));
      canvas.height = Math.max(1, Math.floor(rect.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onPointerMove = e => {
      if (reduceMotion || !isVisible) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.height <= 0) return;
      pointer.tx = (e.clientX - rect.left) / rect.width;
      pointer.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const modeVal = variant === 'hero' ? 0.0 : variant === 'horizon' ? 2.0 : 1.0;

    const render = timeMs => {
      if (isVisible) {
        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, timeMs * 0.001 + 12.0);
        gl.uniform2f(uPointer, pointer.x, pointer.y);
        gl.uniform1f(uMode, modeVal);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (io) io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.canvas} ${className}`}
      aria-hidden="true"
    />
  );
};

RiverCanvas.propTypes = {
  variant: PropTypes.oneOf(['hero', 'ambient', 'horizon']),
  className: PropTypes.string,
};

export default RiverCanvas;
