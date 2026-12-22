import Phaser from 'phaser'; import type { Dir, Quien } from '../art/characters'; import { texPersona, texSombra, texParticula, texCarro, texNpc } from '../utils/tex';

/** Personaje animado. (x, y) corresponde a los pies. */
export class Actor {
  sprite: Phaser.GameObjects.Sprite; sombra: Phaser.GameObjects.Image; dir: Dir = 'down'; pose = ''; moviendo = false; vehiculo = false; private t = 0; private par = 2; tex: string; dz = 0; bote = false;
  constructor(protected s: Phaser.Scene, public x: number, public y: number, tex: string) { this.tex = tex; this.sombra = s.add.image(x, y, texSombra(s)).setDepth(-5); this.sprite = s.add.sprite(x, y, tex, 'down0').setOrigin(0.5, 45 / 48); this.act(0); }
  mirar(d: Dir): this { this.dir = d; this.pose = ''; return this; }
  hacia(o: { x: number; y: number }): this { const dx = o.x - this.x, dy = o.y - this.y; return this.mirar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); }
  posar(p: string): this { this.pose = p; this.moviendo = false; return this; }
  poner(x: number, y: number): this { this.x = x; this.y = y; return this; }
  act(dt: number): void {
    this.t += dt; let f: string;
    if (this.vehiculo) { this.sprite.setTexture(texCarro(this.s, this.dir)).setOrigin(0.5, 0.85); }
    else {
      if (this.pose === 'saludo' || this.pose === 'fiesta') f = this.pose + (Math.floor(this.t / 220) % 2);
      else if (this.pose) f = this.pose;
      else if (this.moviendo) f = this.dir + (Math.floor(this.t / 125) % 4);
      else { this.par -= dt / 1000; if (this.par < -0.13) this.par = 2 + Math.random() * 3; f = this.par < 0 && this.dir === 'down' ? 'parpadeo' : this.dir + '0'; }
      if (this.sprite.texture.key !== this.tex) this.sprite.setTexture(this.tex, f); else if (this.sprite.frame.name !== f) this.sprite.setFrame(f);
    }
    const b = this.bote || this.pose === 'fiesta' ? Math.abs(Math.sin(this.t / 170)) * 4 : this.vehiculo && this.moviendo ? Math.floor(this.t / 90) % 2 : 0;
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y - b)).setDepth(this.y + this.dz); this.sombra.setPosition(Math.round(this.x), Math.round(this.y) - 1).setVisible(this.sprite.visible);
  }
  visible(v: boolean): this { this.sprite.setVisible(v); this.sombra.setVisible(v); return this; }
  /** Camina en línea recta (cinemáticas). */
  ir(x: number, y: number, vel = 62): Promise<void> {
    return new Promise((r) => { const d = Math.hypot(x - this.x, y - this.y); if (d < 1) return r(); this.hacia({ x, y }); this.moviendo = true; this.s.tweens.add({ targets: this, x, y, duration: (d / vel) * 1000, onComplete: () => { this.moviendo = false; r(); } }); });
  }
  corazones(n = 5): void { for (let i = 0; i < n; i++) { const p = this.s.add.image(this.x + Phaser.Math.Between(-10, 10), this.y - 36, texParticula(this.s, 'minicorazon')).setDepth(80000).setAlpha(0); this.s.tweens.add({ targets: p, y: p.y - Phaser.Math.Between(20, 40), x: p.x + Phaser.Math.Between(-12, 12), alpha: { from: 1, to: 0 }, delay: i * 130, duration: 1300, onComplete: () => p.destroy() }); } }
}
export class Protagonista extends Actor {
  constructor(s: Phaser.Scene, readonly quien: Quien, x: number, y: number, public outfit: string) { super(s, x, y, texPersona(s, quien, outfit)); }
  vestir(o: string): void { this.outfit = o; this.tex = texPersona(this.s, this.quien, o); }
}
/** Laura: la protagonista controlable. */
export class Laura extends Protagonista { constructor(s: Phaser.Scene, x: number, y: number, o: string) { super(s, 'laura', x, y, o); } }
/** Juan: acompaña a Laura siguiendo sus pasos. */
export class Juan extends Protagonista {
  sigue = false; private rastro: { x: number; y: number }[] = [];
  constructor(s: Phaser.Scene, x: number, y: number, o: string) { super(s, 'juan', x, y, o); }
  acompanar(l: Actor, dt: number, vel: number): void {
    if (!this.sigue) { this.rastro.length = 0; return; }
    const u = this.rastro[this.rastro.length - 1]; if (!u || Math.hypot(u.x - l.x, u.y - l.y) > 3) this.rastro.push({ x: l.x, y: l.y });
    if (Math.hypot(this.x - l.x, this.y - l.y) < 24) { this.moviendo = false; while (this.rastro.length > 9) this.rastro.shift(); return; }
    let paso = vel * 1.08 * dt; const x0 = this.x, y0 = this.y;
    while (paso > 0 && this.rastro.length) { const p = this.rastro[0], d = Math.hypot(p.x - this.x, p.y - this.y); if (d <= paso) { this.x = p.x; this.y = p.y; paso -= d; this.rastro.shift(); } else { this.x += ((p.x - this.x) / d) * paso; this.y += ((p.y - this.y) / d) * paso; paso = 0; } }
    const dx = this.x - x0, dy = this.y - y0; this.moviendo = Math.hypot(dx, dy) > 0.05; if (this.moviendo) { this.pose = ''; this.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
    if (Math.hypot(this.x - l.x, this.y - l.y) > 170) { this.x = l.x; this.y = l.y - 4; this.rastro.length = 0; }
  }
}
export class NPC extends Actor { constructor(s: Phaser.Scene, x: number, y: number, n: number, tema: 'fiesta' | 'ciudad' | 'familia' = 'ciudad', d: Dir = 'down') { super(s, x, y, texNpc(s, n, tema)); this.dir = d; } }
