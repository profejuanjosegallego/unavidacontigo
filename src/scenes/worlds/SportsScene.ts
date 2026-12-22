import type Phaser from 'phaser'; import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { input } from '../../systems/InputManager'; import { textoCentral } from '../../ui/Final'; import { mk, R, noise, hash } from '../../art/draw'; import { texIcono } from '../../utils/tex'; import { elHud } from '../../ui/Hud';
/** Mundo 6 · Una carrera en la que la única meta es llegar juntos. */
export class SportsScene extends WorldScene {
  private corre = false; private impulso = 1; private golpe = 0; private fin?: () => void; private conos: { x: number; y: number; im: Phaser.GameObjects.Image; on: boolean }[] = []; private agua: { x: number; y: number; im: Phaser.GameObjects.Image }[] = []; private n = 0; private voz = 0;
  constructor() { super('equipo'); }
  protected inicio(): [number, number] { return [5, 16.6]; }
  protected tempo(): number { return 1.08; }
  protected bordeArriba = false;
  protected construir(): void {
    this.corre = false; this.conos = []; this.agua = []; this.fondo = 0x9fd4f2; const W = 150; this.ter = new Terreno(W, 26, 'cesped').rect('pista', 0, 13, W, 8).rect('cancha', 0, 21.5, W, 4.5); this.total = 10;
    this.regar(['arbol'], 60, ['cesped'], 3, 2.4, [1, 8.6, 149, 9.6]); [14, 24, 40, 50, 66, 76, 92, 102, 118, 128].forEach((x) => this.prop('graderia', x, 12.9)); [8, 33, 59, 85, 111, 137].forEach((x) => this.prop('poste', x, 12.9)); for (let x = 1; x < W; x += 2) if (x % 26 < 7) this.prop('cerca', x, 12.8);
    this.ponerJuan(5, 18.2, 'right'); this.prop('meta', 142, 13.4, { z: 40 }); this.prop('letrero', 2.4, 12.8); this.secreto(0, 'libroSuelto', 12, 23.4, 'Leer la libreta del entrenador'); this.npc(9, 12.9, 4, 'ciudad', 'down', '—¡Vamos, equipo! ¡Con toda!'); this.npc(144.6, 16.4, 7, 'ciudad', 'left'); this.npc(144.6, 18, 11, 'ciudad', 'left');
    if (!this.textures.exists('pistafondo')) this.textures.addCanvas('pistafondo', this.lejos(W * T)); this.add.image(0, 0, 'pistafondo').setOrigin(0).setDepth(-900);
  }
  /** Montañas y edificios de ladrillo de Medellín, más las líneas de la pista. */
  private lejos(W: number): HTMLCanvasElement {
    const { c, g } = mk(W, 26 * T); for (let y = 0; y < 116; y++) R(g, y < 40 ? '#7fc4ec' : y < 74 ? '#9bd3f1' : '#bce3f5', 0, y, W, 1);
    for (let i = 0; i < 34; i++) { const x = hash(i, 1) * W, y = 8 + hash(i, 2) * 34; for (const [a, b, w] of [[0, 4, 34], [6, 0, 20], [-4, 8, 42]]) R(g, '#fff', x + a, y + b, w, 5); }
    for (let x = 0; x < W; x++) { const a = 46 + noise(x / 120, 1) * 34, b = 66 + noise(x / 60, 5) * 26; R(g, '#7fa6a8', x, a, 1, 80); R(g, '#5f8f7c', x, b, 1, 60); if (hash(x, 3) > 0.7) R(g, '#d8a58a', x, b + 8 + hash(x, 9) * 24, 2, 2); }
    for (let x = 0; x < W; x += 26) { const h = 22 + Math.floor(hash(x, 4) * 34), q = hash(x, 5) > 0.5 ? '#b8674a' : '#c98563'; R(g, q, x, 124 - h, 21, h); R(g, '#8f4a38', x + 17, 124 - h, 4, h); for (let y = 128 - h; y < 118; y += 6) for (let k = 3; k < 16; k += 5) R(g, hash(x + k, y) > 0.4 ? '#f3e3b8' : '#6d4a50', x + k, y, 3, 3); }
    for (let i = 0; i <= 4; i++) R(g, '#fff5ea', 0, 13 * T + 2 + i * 31, W, 1); for (const x of [6.4, 142]) for (let y = 0; y < 8 * T; y += 4) for (let k = 0; k < 2; k++) R(g, (y / 4 + k) % 2 ? '#fff' : '#2a2036', x * T + k * 4, 13 * T + y, 4, 4); R(g, '#fff', 0, 21.7 * T, W, 2); return c;
  }
  protected async historia(): Promise<void> { if (this.tiene('fin')) { this.libre(); this.punto('otra', 5, 14.6, 'Correr otra vez', () => this.carrera(true), { r: 30 }); return; } this.objetivo('Habla con Juan en la línea de salida'); this.hablarJuan(TXT.equipo.juan0, true, async () => { this.quitarPunto('juan'); await this.carrera(); }); }
  protected mover(dt: number): void { if (!this.corre) super.mover(dt); }
  private async carrera(rep = false): Promise<void> {
    this.juan.sigue = false; this.n = 0; const L = this.laura, J = this.juan; this.conos.forEach((c) => c.im.destroy()); this.agua.forEach((a) => a.im.destroy()); this.conos = []; this.agua = [];
    for (let i = 0; i < 17; i++) { const x = 18 + i * 7.2, y = 14.8 + Math.floor(hash(i, 6) * 4) * 1.75; const im = this.prop('cono', x, y, { solido: false }); this.conos.push({ x: x * T, y: y * T, im, on: true }); }
    for (let i = 0; i < 20; i++) { const x = 15 + i * 6.1, y = 14.8 + Math.floor(hash(i, 12) * 4) * 1.75; if (this.conos.some((c) => Math.hypot(c.x - x * T, c.y - y * T) < 34)) continue; const im = this.add.image(x * T, y * T - 6, texIcono(this, i % 4 ? 'corazon' : 'agua')).setDepth(y * T); this.tweens.add({ targets: im, y: im.y - 4, yoyo: true, repeat: -1, duration: 500 }); this.agua.push({ x: x * T, y: y * T, im }); }
    await this.escena(async () => { L.poner(5.6 * T, 16.6 * T).mirar('right'); J.poner(5.6 * T, 18.4 * T).mirar('right'); for (const t of ['3', '2', '1', '¡Juntos!']) { audio.sfx(t.length > 1 ? 'premio' : 'boton'); void textoCentral(t, 420); await this.espera(760); } }, false);
    this.objetivo('Sube y baja de carril. Lleguen juntos a la meta'); this.registro(); this.impulso = 1; this.golpe = 0; this.voz = 0; this.corre = true; await new Promise<void>((r) => (this.fin = r)); this.corre = false; L.moviendo = J.moviendo = false;
    await this.escena(async () => { audio.sfx('premio'); this.lluvia('minicorazon', 60); this.lluvia('chispa', 40); L.posar('fiesta'); J.posar('fiesta'); await this.espera(2100); J.x = L.x + 20; J.y = L.y; L.posar('abrazoR'); J.posar('abrazoL'); L.corazones(8); await this.espera(1400); }); L.mirar('down'); J.mirar('down'); if (rep) { this.libre(); return; }
    await this.decir('juan', TXT.equipo.fin); await this.recuerdo('juntos'); await this.completar(); this.punto('otra', 5, 14.6, 'Correr otra vez', () => this.carrera(true), { r: 30 });
  }
  private registro(): void { elHud().cuenta(this.n, this.agua.length + this.n); }
  protected cadaCuadro(dt: number): void {
    if (!this.corre) return; const L = this.laura, J = this.juan, e = input.eje(); this.golpe -= dt; this.impulso += (1 - this.impulso) * dt * 0.6; const v = (this.golpe > 0 ? 30 : 92) * this.impulso; L.x += v * dt; L.y = Math.min(20.4 * T, Math.max(14 * T, L.y + e.y * 88 * dt)); L.dir = 'right'; L.pose = ''; L.moviendo = true;
    const jy = L.y > 17.4 * T ? L.y - 24 : L.y + 24; J.x += (L.x - 5 - J.x) * Math.min(1, dt * 7); J.y += (jy - J.y) * Math.min(1, dt * 3.2); J.dir = 'right'; J.pose = ''; J.moviendo = true;
    for (const c of this.conos) if (c.on && Math.abs(c.x - L.x) < 11 && Math.abs(c.y - L.y) < 9) { c.on = false; this.golpe = 0.55; audio.sfx('caja'); this.tweens.add({ targets: c.im, angle: 90, x: c.x + 14, alpha: 0, duration: 700 }); this.burbuja(TXT.equipo.tropiezo[this.voz++ % 3]); }
    for (let i = this.agua.length - 1; i >= 0; i--) { const a = this.agua[i]; if ([L, J].some((q) => Math.abs(a.x - q.x) < 14 && Math.abs(a.y - q.y) < 12)) { this.agua.splice(i, 1); this.tweens.killTweensOf(a.im); a.im.destroy(); this.brote(a.x, a.y - 8, 'minicorazon', 8); audio.sfx('corazon'); this.impulso = Math.min(1.5, this.impulso + 0.28); this.n++; this.registro(); if (this.n % 5 === 0) this.burbuja(TXT.equipo.animo[(this.n / 5 - 1) % 3]); } }
    if (L.x > 142.6 * T) this.fin?.();
  }
  private burbuja(t: string): void { void textoCentral(t, 1300, '.chico'); }
}
