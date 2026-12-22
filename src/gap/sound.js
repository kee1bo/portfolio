import { clamp, ss } from './engine.js';

/** A low room, a phone line, and a breath of the wave. Nothing is created until someone asks for it. */
export function createSound() {
  const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(), limit = c.createDynamicsCompressor();
  out.gain.value = 0;
  out.connect(limit).connect(c.destination);
  const buffer = c.createBuffer(2, c.sampleRate * 6, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = buffer.getChannelData(k), n = (c.sampleRate * 0.5) | 0;
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = b * 3.2;
    }
    for (let i = 0; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n);
  }
  const noise = (type, f, q) => {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buffer;
    s.loop = true;
    s.loopEnd = 5.5;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(out);
    s.start(0, Math.random() * 5);
    return { f: b.frequency, g: g.gain };
  };
  const tone = f => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f;
    g.gain.value = 0;
    o.connect(g).connect(out);
    o.start();
    return { f: o.frequency, g: g.gain };
  };
  const room = noise('lowpass', 150, 0.4), wire = noise('bandpass', 1500, 1.1), wind = noise('bandpass', 260, 0.7);
  const low = tone(55), beat = tone(55.35), fifth = tone(82.6), hum = tone(120), a1 = tone(220), a2 = tone(329.6);
  let on = false;
  return {
    toggle() {
      on = !on;
      if (on) c.resume();
      out.gain.setTargetAtTime(on ? 0.8 : 0, c.currentTime, 0.4);
      if (!on) setTimeout(() => on || c.suspend(), 1800);
      return on;
    },
    sleep: () => c.suspend(),
    wake: () => on && c.resume(),
    follow(F, vy, now) {
      if (!on) return;
      const t = c.currentTime, s = (p, v, k = 0.25) => p.setTargetAtTime(v, t, k);
      const i = F.i ?? 3, g = F.g ?? 0, z = Math.min(1, Math.abs(vy) / 80), depth = clamp(-F.cam[1] / 664), breath = 0.5 + 0.5 * Math.sin(now / 3600);
      const top = i === 0 ? 1 - ss(0, 0.5, g) : i > 6 ? 1 : 0, hush = F.hush ? 1 : 0, f = 55 * (1 - 0.32 * depth), body = (1 - top) * (1 - hush * 0.93);
      const answer = i === 6 ? ss(0.5, 1, g) : i === 7 ? 1 : i === 8 ? 0.6 : 0;
      s(room.g, 0.5 * (1 - hush * 0.85));
      s(wire.g, 0.05 * top + (top ? 0.09 * (F.line?.voice || 0) : 0));
      s(hum.g, 0.02 * top);
      s(wind.g, (0.9 * z + 0.1 * breath * (1 - top)) * (1 - hush));
      s(wind.f, 180 + 520 * z);
      s(low.f, f, 0.6);
      s(beat.f, f * 1.0065, 0.6);
      s(fifth.f, f * 1.5, 0.6);
      s(low.g, 0.16 * body);
      s(beat.g, 0.14 * body * breath);
      s(fifth.g, 0.05 * body * (1 - breath));
      s(a1.g, 0.035 * answer, 0.5);
      s(a2.g, 0.02 * answer, 0.7);
    },
  };
}
