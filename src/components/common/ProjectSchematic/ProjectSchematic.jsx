import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import styles from './ProjectSchematic.module.css';

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Bespoke Procedural "Reverse Flow" Fluid & Sea-Foam Shader Plates for each system.
 * Uses the exact same organic Voronoi sea-foam lace, ridged spray streaks, and
 * abyssal black water as the Hero, bounded by a fractal-warped non-rectangular
 * organic mask so every plate emerges naturally out of the dark void without
 * stiff geometric shapes or boxy borders.
 */
const FRAGMENT_SHADER = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_pattern;
uniform float u_seed;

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
  for (int i = 0; i < 5; i++) {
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
  for (int i = 0; i < 5; i++) {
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
  return 1.0 - smoothstep(0.02, 0.24, sqrt(f2) - sqrt(f1));
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uv = v_uv;
  vec2 c = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.2 + u_seed;

  vec2 warp = vec2(fbm(c * 4.5 + t * 0.4), fbm(c * 4.5 - t * 0.35 + 5.2));
  float lace = clamp(
    foamLace(c * 18.0 + warp * 2.6 - t * 0.5) * 0.72 +
    foamLace(c * 42.0 + warp * 3.4 + t * 0.7) * 0.52,
    0.0,
    1.0
  );

  float lum = 0.0;

  // PATTERN 0: Bitemporal Colliding Shear Currents (Reservoir / Altium)
  if (u_pattern < 0.5) {
    float shear = c.y + 0.22 * sin(c.x * 3.2 + warp.x * 2.2) + (warp.y - 0.5) * 0.26;
    float eyeDist = length(c + (warp - 0.5) * 0.14);
    float crest = exp(-pow(shear / 0.055, 2.0)) * (0.65 + 0.55 * lace);
    float streaksA = pow(ridgedFbm(vec2(c.x * 3.0 - t * 0.9, shear * 18.0)), 3.0) * exp(-abs(shear) * 4.5);
    float eyeHalo = exp(-pow((eyeDist - 0.14) / 0.032, 2.0)) * (0.7 + 0.4 * lace);
    float eyeVoid = 1.0 - 0.85 * smoothstep(0.13, 0.04, eyeDist);
    lum = (crest + streaksA * 0.75 + eyeHalo) * eyeVoid;
  }
  // PATTERN 1: Ragged Acoustic Surge & Parting Wake (Voice CX / VoiceOps)
  else if (u_pattern < 1.5) {
    vec2 src = vec2(-0.18 * aspect, 0.0) + (warp - 0.5) * 0.09;
    vec2 rel = c - src;
    float r = length(rel) + (warp.x - 0.5) * 0.16;
    float ang = atan(rel.y, rel.x);
    float arcMask = smoothstep(2.2, 0.3, abs(ang));
    float waves = sin(r * 26.0 - t * 3.4 + warp.y * 2.5) * 0.5 + 0.5;
    waves = pow(waves, 4.5) * exp(-r * 1.45) * arcMask;
    float leadFront = exp(-pow((r - 0.38) / 0.045, 2.0)) * arcMask;
    float spray = pow(ridgedFbm(vec2(ang * 7.0, r * 4.0 - t * 1.2)), 3.2) * exp(-r * 1.6) * 0.55;
    lum = (waves * (0.55 + 0.65 * lace) + leadFront * (0.75 + 0.4 * lace) + spray);
  }
  // PATTERN 2: Braided Tributary Rapids & Confluence (Course Engine / RAG)
  else if (u_pattern < 2.5) {
    float b1 = c.y - 0.18 * exp(-c.x * 1.8) + (warp.x - 0.5) * 0.22;
    float b2 = c.y + 0.18 * exp(-c.x * 1.8) + (warp.y - 0.5) * 0.22;
    float b3 = c.y + (warp.x - warp.y) * 0.16;
    float s1 = exp(-pow(b1 / 0.042, 2.0));
    float s2 = exp(-pow(b2 / 0.042, 2.0));
    float s3 = exp(-pow(b3 / 0.036, 2.0)) * smoothstep(-0.15, 0.35, c.x);
    float spray = pow(ridgedFbm(vec2(c.x * 2.6 - t * 1.1, c.y * 16.0 + warp.x * 3.0)), 2.8) * 0.5;
    lum = (s1 + s2 + s3) * (0.58 + 0.58 * lace) + spray * clamp(s1 + s2 + s3 + 0.2, 0.0, 1.0);
  }
  // PATTERN 3: Spiraling Singularity Vortex (21M SLM / RL Quant)
  else {
    vec2 vc = c + (warp - 0.5) * 0.08;
    float r = length(vc);
    float a = atan(vc.y, vc.x) + 1.45 / (r + 0.16) - t * 0.55;
    vec2 spiralUV = vec2(cos(a), sin(a)) * r * 12.0;
    float arms = pow(ridgedFbm(vec2(a * 2.8, log(r + 0.08) * 3.5 - t * 0.8)), 2.8);
    float rim = exp(-pow((r - 0.13) / 0.03, 2.0)) * (0.8 + 0.4 * lace);
    float coreVoid = smoothstep(0.05, 0.125, r);
    lum = (arms * exp(-r * 1.8) * (0.6 + 0.6 * lace) + rim) * coreVoid;
  }

  // Irregular, non-perfect fractal-feathered outer boundary so zero boxy edges appear
  float edgeNoise = (fbm(uv * 5.2 + u_seed) - 0.5) * 0.28;
  float radialDist = length((uv - 0.5) * vec2(1.05, 1.12)) + edgeNoise;
  float organicShapeMask = 1.0 - smoothstep(0.28, 0.54, radialDist);

  lum = clamp(lum * organicShapeMask, 0.0, 1.0);
  lum = lum * lum * (3.0 - 2.0 * lum) * 0.3 + lum * 0.7;
  vec3 col = mix(vec3(0.031), vec3(0.97), lum);

  gl_FragColor = vec4(col, lum);
}
`;

const PATTERN_BY_SLUG = {
  'reservoir-evergreen-analytics': { pattern: 0.0, seed: 1.4 },
  'altium-evergreen-funds': { pattern: 0.0, seed: 8.7 },
  'realtime-voice-cx-agent': { pattern: 1.0, seed: 3.1 },
  'voiceops-call-intelligence': { pattern: 1.0, seed: 11.2 },
  'island-wayland-voice-runtime': { pattern: 1.0, seed: 19.4 },
  'autonomous-course-engine': { pattern: 2.0, seed: 5.6 },
  'scholar-hybrid-rag': { pattern: 2.0, seed: 14.3 },
  'cairn-private-credit-monitor': { pattern: 2.0, seed: 22.8 },
  'first-principles-slm-compression': { pattern: 3.0, seed: 7.9 },
  'hierarchical-rl-quant-engine': { pattern: 3.0, seed: 16.5 },
  'invoice-layout-clustering-cv': { pattern: 2.0, seed: 27.1 },
  'commercial-truck-parking-cv': { pattern: 0.0, seed: 31.4 },
  'enterprise-doc-forensics': { pattern: 3.0, seed: 36.2 },
};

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

const ProjectSchematic = ({ slug, variant = 'default', className = '' }) => {
  const canvasRef = useRef(null);
  const spec = PATTERN_BY_SLUG[slug] || { pattern: 0.0, seed: 2.2 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext('webgl', { alpha: true, antialias: false }) ||
      canvas.getContext('experimental-webgl', { alpha: true });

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
    const uPattern = gl.getUniformLocation(program, 'u_pattern');
    const uSeed = gl.getUniformLocation(program, 'u_seed');

    let rafId = null;
    let isVisible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.max(1, Math.floor(rect.width * scale));
      canvas.height = Math.max(1, Math.floor(rect.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = timeMs => {
      if (isVisible) {
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, timeMs * 0.001 + 8.0);
        gl.uniform1f(uPattern, spec.pattern);
        gl.uniform1f(uSeed, spec.seed);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(draw);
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

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (io) io.disconnect();
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [spec.pattern, spec.seed]);

  const frameClass = [
    styles.schematicFrame,
    variant === 'large' ? styles.schematicFrameLarge : '',
    variant === 'hero' ? styles.schematicFrameHero : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={frameClass} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.fluidCanvas} />
    </div>
  );
};

ProjectSchematic.propTypes = {
  slug: PropTypes.string.isRequired,
  variant: PropTypes.string,
  className: PropTypes.string,
};

export default ProjectSchematic;
