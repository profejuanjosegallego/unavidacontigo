import { CANCIONES, eventos, type Cancion, type Evento } from '../audio/songs';
import { tocar, impulso, ruido, type Buses } from '../audio/instruments';

export type Sfx = 'texto' | 'boton' | 'atras' | 'corazon' | 'cofre' | 'recuerdo' | 'logro' | 'premio' | 'error' | 'paso' | 'caja' | 'poner' | 'luz' | 'estrella' | 'beso' | 'fuego' | 'campanas' | 'salto' | 'pagina' | 'abrir';
export interface Ajustes { general: number; musica: number; efectos: number; mudo: boolean }

class Reproductor {
  readonly g: GainNode; private seco: GainNode; private eco: GainNode; private parte = 0; private ev: Evento[] = []; private i = 0; private t0: number; private largo = 0; private spb: number; private mar?: AudioBufferSourceNode; muerto = false;
  constructor(private c: AudioContext, private s: Cancion, sal: AudioNode, rev: AudioNode, tempo: number, fade: number) {
    this.g = c.createGain(); this.g.gain.setValueAtTime(0.0001, c.currentTime); this.g.gain.linearRampToValueAtTime(1, c.currentTime + fade); this.g.connect(sal);
    this.seco = c.createGain(); this.seco.connect(this.g); this.eco = c.createGain(); this.eco.gain.value = s.reverb;
    const e2 = c.createGain(); e2.gain.setValueAtTime(0.0001, c.currentTime); e2.gain.linearRampToValueAtTime(1, c.currentTime + fade); this.eco.connect(e2); e2.connect(rev); this.salEco = e2;
    this.spb = 60 / (s.bpm * tempo); this.t0 = c.currentTime + 0.15; this.cargar();
    if (s.mar) this.olas();
  }
  private salEco: GainNode;
  private cargar(): void { const r = eventos(this.s, this.s.forma[this.parte]); this.ev = r.ev; this.largo = r.largo; this.i = 0; }
  avanzar(hasta: number): void {
    if (this.muerto) return;
    const b: Buses = { seco: this.seco, eco: this.eco };
    for (let guard = 0; guard < 600; guard++) {
      if (this.i >= this.ev.length) { const fin = this.t0 + this.largo * this.spb; if (fin > hasta) return; this.t0 = fin; this.parte = (this.parte + 1) % this.s.forma.length; this.cargar(); continue; }
      const e = this.ev[this.i], t = this.t0 + e.t * this.spb; if (t > hasta) return; this.i++;
      if (t < this.c.currentTime - 0.05) continue;
      tocar(this.c, b, e, Math.max(this.c.currentTime, t + Math.random() * 0.006), e.d * this.spb);
    }
  }
  private olas(): void {
    const n = this.c.createBufferSource(), f = this.c.createBiquadFilter(), g = this.c.createGain(), l = this.c.createOscillator(), a = this.c.createGain();
    n.buffer = ruido(this.c); n.loop = true; f.type = 'lowpass'; f.frequency.value = 620; g.gain.value = 0.05; l.frequency.value = 0.11; a.gain.value = 0.035; l.connect(a); a.connect(g.gain); n.connect(f); f.connect(g); g.connect(this.g); n.start(); l.start(); this.mar = n;
  }
  parar(fade: number): void {
    this.muerto = true; const t = this.c.currentTime;
    for (const p of [this.g.gain, this.salEco.gain]) { p.cancelScheduledValues(t); p.setValueAtTime(Math.max(0.0001, p.value), t); p.linearRampToValueAtTime(0.0001, t + fade); }
    setTimeout(() => { try { this.mar?.stop(); this.g.disconnect(); this.salEco.disconnect(); } catch { /* ya detenido */ } }, fade * 1000 + 400);
  }
}

/** Música y efectos. Ningún error de audio debe interrumpir el juego. */
export class AudioManager {
  private c?: AudioContext; private gen!: GainNode; private mus!: GainNode; private efe!: GainNode; private duck!: GainNode; private rev!: ConvolverNode;
  private rep?: Reproductor; actual = ''; private pend?: [string, number, number]; private timer = 0;
  aj: Ajustes = { general: 0.8, musica: 0.75, efectos: 0.8, mudo: false };

  get activo(): boolean { return this.c?.state === 'running'; }
  get titulo(): string { return CANCIONES[this.actual]?.titulo ?? ''; }

  /** Debe llamarse dentro de un gesto del usuario. */
  desbloquear(): void {
    try {
      if (!this.c) {
        const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!C) return;
        const c = this.c = new C({ latencyHint: 'playback' });
        const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3.5; comp.attack.value = 0.01; comp.release.value = 0.25; comp.connect(c.destination);
        this.gen = c.createGain(); this.gen.connect(comp); this.mus = c.createGain(); this.duck = c.createGain(); this.duck.connect(this.mus); this.mus.connect(this.gen); this.efe = c.createGain(); this.efe.connect(this.gen);
        this.rev = c.createConvolver(); this.rev.buffer = impulso(c); const rg = c.createGain(); rg.gain.value = 1.5; this.rev.connect(rg); rg.connect(this.duck);
        this.aplicar(true); this.timer = window.setInterval(() => this.tick(), 90);
        document.addEventListener('visibilitychange', () => { if (!this.c) return; if (document.hidden) void this.c.suspend().catch(() => undefined); else void this.c.resume().catch(() => undefined); });
      }
      if (this.c.state !== 'running' && !document.hidden) void this.c.resume().catch(() => undefined);
      if (this.pend) { const p = this.pend; this.pend = undefined; this.musica(...p); }
    } catch (e) { console.warn('Audio no disponible:', e); }
  }
  private tick(): void { try { if (this.c?.state === 'running') this.rep?.avanzar(this.c.currentTime + 0.45); } catch (e) { console.warn('Música interrumpida:', e); window.clearInterval(this.timer); } }

  musica(id: string, tempo = 1, fade = 1.8): void {
    if (!CANCIONES[id]) return;
    if (!this.c) { this.actual = id; this.pend = [id, tempo, fade]; return; }
    if (this.rep && !this.rep.muerto && this.actual === id) return;
    try { this.rep?.parar(fade); this.actual = id; this.rep = new Reproductor(this.c, CANCIONES[id], this.duck, this.rev, tempo, fade); this.tick(); } catch (e) { console.warn('No se pudo iniciar la música:', e); }
  }
  silencio(fade = 1.5): void { this.pend = undefined; this.rep?.parar(fade); this.rep = undefined; this.actual = ''; }
  /** Baja suavemente la música mientras se muestra un recuerdo. */
  atenuar(si: boolean): void { if (!this.c) return; const t = this.c.currentTime, g = this.duck.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(si ? 0.38 : 1, t + (si ? 0.7 : 1.6)); }
  aplicar(ya = false): void {
    if (!this.c) return; const t = this.c.currentTime, k = ya ? 0.001 : 0.12;
    this.gen.gain.setTargetAtTime(this.aj.mudo ? 0 : this.aj.general ** 1.5, t, k); this.mus.gain.setTargetAtTime(this.aj.musica ** 1.5 * 1.1, t, k); this.efe.gain.setTargetAtTime(this.aj.efectos ** 1.5, t, k);
  }

  sfx(n: Sfx): void {
    const c = this.c; if (!c || c.state !== 'running' || this.aj.mudo) return;
    try {
      const b: Buses = { seco: this.efe, eco: this.rev }, t = c.currentTime + 0.01;
      const sec = (voz: Evento['voz'], ns: number[], paso: number, d: number, v = 1) => ns.forEach((m, i) => tocar(c, b, { t: 0, d, m, v, voz }, t + i * paso, d));
      const bip = (tipo: OscillatorType, f0: number, f1: number, d: number, v: number, t1 = 0) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t + t1); o.frequency.exponentialRampToValueAtTime(f1, t + t1 + d); g.gain.setValueAtTime(0.0001, t + t1); g.gain.linearRampToValueAtTime(v, t + t1 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + t1 + d); o.connect(g); g.connect(this.efe); o.start(t + t1); o.stop(t + t1 + d + 0.02); };
      const aire = (f: number, d: number, v: number, t1 = 0, tipo: BiquadFilterType = 'bandpass') => { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido(c); q.type = tipo; q.frequency.value = f; g.gain.setValueAtTime(v, t + t1); g.gain.exponentialRampToValueAtTime(0.0001, t + t1 + d); s.connect(q); q.connect(g); g.connect(this.efe); s.start(t + t1, Math.random()); s.stop(t + t1 + d); };
      switch (n) {
        case 'texto': bip('triangle', 620 + Math.random() * 90, 560, 0.035, 0.035); break;
        case 'boton': bip('triangle', 660, 880, 0.09, 0.12); break;
        case 'atras': bip('triangle', 620, 420, 0.1, 0.1); break;
        case 'corazon': sec('campana', [76, 81, 88], 0.07, 0.6, 1.5); break;
        case 'cofre': sec('arpa', [60, 64, 67, 72, 76, 79], 0.06, 0.6, 1.2); break;
        case 'recuerdo': sec('campana', [64, 69, 71, 76, 81, 83, 88], 0.11, 1.6, 1.3); sec('cuerdas', [57, 64, 69], 0, 2.4, 1.3); break;
        case 'logro': sec('caja', [79, 84, 86, 91], 0.09, 0.8, 1); break;
        case 'premio': sec('piano', [60, 64, 67], 0.12, 0.5, 0.9); sec('campana', [84, 88, 91, 96], 0.12, 1.2, 1.2); sec('cuerdas', [60, 67, 72, 76], 0, 2.2, 1.3); break;
        case 'error': sec('piano', [64, 62], 0.14, 0.4, 0.6); break;
        case 'paso': aire(900, 0.04, 0.02); break;
        case 'caja': bip('sine', 160, 90, 0.12, 0.25); aire(600, 0.06, 0.08); break;
        case 'poner': bip('sine', 130, 70, 0.16, 0.3); sec('arpa', [67, 72, 76], 0.07, 0.5, 1); break;
        case 'luz': bip('square', 1300, 900, 0.03, 0.05); sec('campana', [79, 86], 0.06, 0.8, 1); break;
        case 'estrella': sec('campana', [72, 76, 79, 84, 88, 91], 0.045, 0.9, 1.2); break;
        case 'beso': sec('arpa', [62, 66, 69, 74, 78, 81, 86], 0.09, 1.4, 1.2); sec('campana', [90, 93, 98], 0.25, 1.6, 0.9); break;
        case 'fuego': bip('sine', 300, 900, 0.35, 0.05); aire(1200, 0.7, 0.13, 0.35, 'lowpass'); break;
        case 'campanas': [0, 0.55, 1.1, 1.65, 2.2].forEach((dt, i) => [55, 67].forEach((m) => tocar(c, b, { t: 0, d: 2, m: m + (i % 2 ? 5 : 0), v: 2.2, voz: 'campana' }, t + dt, 2))); break;
        case 'salto': bip('triangle', 380, 760, 0.12, 0.12); break;
        case 'pagina': aire(2600, 0.13, 0.07); break;
        case 'abrir': sec('arpa', [55, 62, 67, 71, 74, 79], 0.05, 0.8, 1); break;
      }
    } catch { /* un efecto fallido nunca detiene el juego */ }
  }
}
export const audio = new AudioManager();
