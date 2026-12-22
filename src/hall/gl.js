import hallSource from './hall.frag.glsl?raw';
import postSource from './post.frag.glsl?raw';
import reflectionSource from './reflections.glsl?raw';
import { REFLECTIONS } from './scenes';

const VERTEX =
  '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';

// "//@key fn" starts each reflection, so a page only compiles the ones it shows.
const PARTS = Object.fromEntries(
  reflectionSource
    .split('//@')
    .slice(1)
    .map(part => {
      const [key, fn] = part.slice(0, part.indexOf('\n')).trim().split(' ');
      return [key, { fn, code: part.slice(part.indexOf('\n') + 1) }];
    })
);

const fragmentFor = keys => {
  const code = keys.map(k => PARTS[k].code).join('\n');
  const pick = keys.map(k => `if(abs(K-${10 + REFLECTIONS.indexOf(k)}.)<.5)return ${PARTS[k].fn}(q);`).join('');
  return hallSource.trim().replace('//@reflections', `${code}\nvec3 reflection(float K,vec2 q){${pick}return vec3(0);}`);
};

const noiseData = size => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clouds = (first, octaves) => {
    const out = new Float32Array(size * size);
    let amp = 1;
    let total = 0;
    for (let o = 0, f = first; o < octaves; o++, f *= 2, amp *= 0.55) {
      const grid = new Float32Array(f * f).map(random);
      total += amp;
      for (let y = 0; y < size; y++) {
        const fy = (y * f) / size;
        const y0 = Math.floor(fy);
        const v = (fy - y0) ** 2 * (3 - 2 * (fy - y0));
        const a = (y0 % f) * f;
        const b = ((y0 + 1) % f) * f;
        for (let x = 0; x < size; x++) {
          const fx = (x * f) / size;
          const x0 = Math.floor(fx);
          const u = (fx - x0) ** 2 * (3 - 2 * (fx - x0));
          const x1 = (x0 + 1) % f;
          out[y * size + x] += amp * ((grid[a + x0] * (1 - u) + grid[a + x1] * u) * (1 - v) + (grid[b + x0] * (1 - u) + grid[b + x1] * u) * v);
        }
      }
    }
    return out.map(v => Math.min(1, Math.max(0, (v / total - 0.5) * 1.55 + 0.5)));
  };
  const a = clouds(4, 6);
  const b = clouds(5, 5);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) data.set([a[i] * 255, random() * 255, b[i] * 255, 255], i * 4);
  return data;
};

/** One context, one noise texture, one half-frame. Programs are compiled on demand and kept. */
export const createRenderer = canvas => {
  const gl = canvas.getContext('webgl2', {
    antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance',
  });
  if (!gl) return null;
  gl.getExtension('KHR_parallel_shader_compile');

  const compile = source => {
    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]].map(([type, text]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    return { program, shaders, u: null };
  };
  const ready = p => {
    if (p.u) return true;
    if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
      throw new Error(gl.getShaderInfoLog(p.shaders[1]) || gl.getProgramInfoLog(p.program) || 'shader failed');
    }
    p.u = {};
    const count = gl.getProgramParameter(p.program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(p.program, i);
      p.u[name.replace('[0]', '')] = gl.getUniformLocation(p.program, name);
    }
    return true;
  };

  const programs = new Map();
  const programFor = keys => {
    // anything already compiled that can show these will do
    for (const [known, program] of programs) if (keys.every(k => known.includes(k))) return program;
    const program = compile(fragmentFor(keys));
    programs.set(keys, program);
    return program;
  };
  const post = compile(postSource.trim());
  gl.bindVertexArray(gl.createVertexArray());

  const noise = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, noise);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseData(512));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const target = gl.createTexture();
  const frame = gl.createFramebuffer();
  let iw = 0;
  let ih = 0;
  const resize = quality => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr) || 2;
    const h = Math.round(canvas.clientHeight * dpr) || 2;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const k = Math.min(1, Math.sqrt(1.75e6 / (w * h))) * quality;
    const a = Math.max(2, Math.round(w * k));
    const b = Math.max(2, Math.round(h * k));
    if (a === iw && b === ih) return;
    iw = a;
    ih = b;
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, iw, ih, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
  };

  const INTS = new Set(['uB', 'uEye', 'uN', 'uTex', 'uS']);
  const set = (u, values) => {
    for (const [name, v] of Object.entries(values)) {
      const at = u[name];
      if (!at) continue;
      if (INTS.has(name)) gl.uniform1i(at, v);
      else if (typeof v === 'number') gl.uniform1f(at, v);
      else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(at, v[0], v[1], v[2]);
      else gl.uniform4fv(at, v);
    }
  };

  /** Draws one picture. `keys` are the reflections that may appear in it. */
  const draw = (keys, state, quality) => {
    const hall = programFor(keys);
    ready(hall);
    ready(post);
    resize(quality);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, iw, ih);
    gl.useProgram(hall.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    set(hall.u, { uTex: 0, uRes: [iw, ih], ...state });
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(post.program);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.generateMipmap(gl.TEXTURE_2D);
    set(post.u, { uS: 0, uIn: [iw, ih], uOut: [canvas.width, canvas.height], uT: state.uT, uLit: 0.65 * state.uLit });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { gl, draw, warm: programFor, size: () => [iw, ih] };
};
