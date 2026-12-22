import type { Evento } from './songs';
/** Instrumentos sintetizados. Cada nota conecta a `seco` y a `eco` (reverberación). */
export interface Buses { seco: AudioNode; eco: AudioNode }
const ondas = new WeakMap<BaseAudioContext, Record<string, PeriodicWave>>();
const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();
function onda(c: BaseAudioContext, n: string, h: number[]): PeriodicWave { let m = ondas.get(c); if (!m) { m = {}; ondas.set(c, m); } return (m[n] ??= c.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]))); }
export function ruido(c: BaseAudioContext): AudioBuffer { let b = ruidos.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruidos.set(c, b); } return b; }
export const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

function env(c: BaseAudioContext, t: number, pts: [number, number][], exp = false): GainNode {
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
  for (const [dt, v] of pts) exp && v < 0.01 ? g.gain.exponentialRampToValueAtTime(0.0001, t + dt) : g.gain.linearRampToValueAtTime(Math.max(0.0001, v), t + dt);
  return g;
}
function salida(g: AudioNode, b: Buses, eco: number, c: BaseAudioContext, pan = 0): void {
  let n: AudioNode = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; }
  n.connect(b.seco); if (eco > 0) { const e = c.createGain(); e.gain.value = eco; n.connect(e); e.connect(b.eco); }
}

export function tocar(c: BaseAudioContext, b: Buses, e: Evento, t: number, d: number): void {
  const f = hz(e.m), v = e.v;
  const osc = (tipo: OscillatorType | PeriodicWave, fr: number, fin: number, det = 0) => { const o = c.createOscillator(); if (tipo instanceof PeriodicWave) o.setPeriodicWave(tipo); else o.type = tipo; o.frequency.value = fr; o.detune.value = det; o.start(t); o.stop(t + fin); return o; };
  switch (e.voz) {
    case 'flauta': {
      const fin = d + 0.25, o = osc(onda(c, 'fl', [1, 0.28, 0.12, 0.05, 0.02]), f, fin), g = env(c, t, [[0.09, 0.15 * v], [Math.max(0.12, d * 0.8), 0.12 * v], [fin, 0]]);
      o.frequency.setValueAtTime(f * 0.972, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
      if (d > 0.45) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 5; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(0, t + 0.28); a.gain.linearRampToValueAtTime(f * 0.0075, t + 0.75); l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + fin); }
      const n = c.createBufferSource(); n.buffer = ruido(c); const q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f * 2; q.Q.value = 2; const ng = env(c, t, [[0.03, 0.022 * v], [0.14, 0.006 * v], [d, 0]]); n.connect(q); q.connect(ng); n.start(t, Math.random()); n.stop(t + fin); ng.connect(g); g.gain.value = 1;
      o.connect(g); salida(g, b, 0.9, c, 0.08); break;
    }
    case 'piano': {
      const fin = Math.min(3.6, Math.max(1.1, d + 0.9)), o = osc(onda(c, 'pi', [1, 0.45, 0.26, 0.13, 0.08, 0.04, 0.03]), f, fin, -2), o2 = osc('sine', f, fin, 3), q = c.createBiquadFilter(), g = env(c, t, [[0.006, 0.19 * v], [0.16, 0.115 * v], [fin, 0]], true);
      q.type = 'lowpass'; q.frequency.setValueAtTime(Math.min(9000, f * 7), t); q.frequency.exponentialRampToValueAtTime(Math.max(300, f * 2), t + 0.7); o.connect(q); o2.connect(q); q.connect(g); salida(g, b, 0.45, c, (e.m - 64) / 90); break;
    }
    case 'arpa': {
      const fin = Math.min(2.4, 1 + d * 0.6), o = osc(onda(c, 'ar', [1, 0.32, 0.2, 0.06, 0.05]), f, fin), g = env(c, t, [[0.004, 0.13 * v], [0.09, 0.075 * v], [fin, 0]], true); o.connect(g); salida(g, b, 0.7, c, (e.m - 62) / 60); break;
    }
    case 'caja': { const fin = 1.8; for (const [r, a, dd] of [[1, 0.12, 1.8], [4, 0.03, 0.5], [6.3, 0.012, 0.25]]) { const o = osc('sine', (f * r) * 2 > 16000 ? f : f * r, fin), g = env(c, t, [[0.003, a * v], [dd, 0]], true); o.connect(g); salida(g, b, 0.7, c); } break; }
    case 'campana': { const fin = 2.6; for (const [r, a, dd] of [[1, 0.06, 2.6], [2.76, 0.022, 1.2], [5.4, 0.009, 0.5]]) { const o = osc('sine', f * r, fin), g = env(c, t, [[0.004, a * v], [dd, 0]], true); o.connect(g); salida(g, b, 0.9, c, -0.15); } break; }
    case 'cuerdas': {
      const fin = d + 0.6, q = c.createBiquadFilter(), g = env(c, t, [[Math.min(0.35, d * 0.4), 0.05 * v], [Math.max(d * 0.85, 0.4), 0.045 * v], [fin, 0]]); q.type = 'lowpass'; q.frequency.value = Math.min(3200, 900 + f * 1.4); q.Q.value = 0.3;
      osc('sawtooth', f, fin, -7).connect(q); osc('sawtooth', f, fin, 7).connect(q); q.connect(g); salida(g, b, 0.75, c); break;
    }
    case 'chip': { const fin = Math.max(0.08, d * 0.9), o = osc(onda(c, 'pu', [0.9, 0.64, 0.3, 0, 0.18, 0.21, 0.13]), f, fin + 0.05), g = env(c, t, [[0.008, 0.075 * v], [fin * 0.6, 0.05 * v], [fin + 0.05, 0]]), q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 4200; o.connect(q); q.connect(g); salida(g, b, 0.3, c); break; }
    case 'bajo': { const fin = d + 0.12, g = env(c, t, [[0.015, 0.2 * v], [Math.max(0.05, d * 0.7), 0.13 * v], [fin, 0]]); osc('triangle', f, fin).connect(g); osc('sine', f, fin).connect(g); salida(g, b, 0.05, c); break; }
    case 'bateria': {
      if (e.m === 36) { const o = osc('sine', 110, 0.2), g = env(c, t, [[0.004, 0.32 * v], [0.18, 0]], true); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); o.connect(g); salida(g, b, 0, c); break; }
      const n = c.createBufferSource(); n.buffer = ruido(c); const q = c.createBiquadFilter(), dd = e.m === 38 ? 0.13 : e.m === 90 ? 0.16 : 0.04; q.type = e.m === 38 ? 'bandpass' : 'highpass'; q.frequency.value = e.m === 38 ? 1900 : e.m === 90 ? 8200 : 7000;
      const g = env(c, t, [[0.003, (e.m === 38 ? 0.15 : 0.045) * v], [dd, 0]], true); n.connect(q); q.connect(g); n.start(t, Math.random()); n.stop(t + dd + 0.05); salida(g, b, 0.2, c, 0.15); break;
    }
  }
}

export function impulso(c: BaseAudioContext, seg = 2.6): AudioBuffer {
  const n = Math.floor(c.sampleRate * seg), b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n, a = 0.55 - 0.42 * u; y += a * ((Math.random() * 2 - 1) - y); d[i] = y * (1 - u) ** 2.6 * Math.min(1, i / 400); } }
  return b;
}
