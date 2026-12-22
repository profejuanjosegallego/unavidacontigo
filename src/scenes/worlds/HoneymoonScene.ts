import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { irA } from '../../systems/TransitionManager'; import { save } from '../../systems/SaveManager'; import { texParticula } from '../../utils/tex'; import { mk, R } from '../../art/draw';
/** Mundo 10 · Conchas, arena y un atardecer en Santa Marta. */
export class HoneymoonScene extends WorldScene {
  constructor() { super('playa'); }
  protected inicio(): [number, number] { return [9, 12]; }
  protected construir(): void {
    this.fondo = 0x2f9cb3; this.oscuridad = 0.42; this.tinte = 0xff9f8a; this.ter = new Terreno(52, 30, 'arena').rect('mar', 0, 21, 52, 9).rect('humeda', 0, 19.6, 52, 1.6).rect('cesped', 0, 0, 52, 6.5).camino('camino', [[10, 5], [12, 9], [20, 11]], 2).ovalo('cesped', 44, 6, 9, 3);
    this.prop('hotel', 11, 8.4); [[19, 14.6], [26, 13.6], [35, 14.4]].forEach(([x, y]) => { this.prop('sombrilla', x, y); this.prop('asoleadora', x + 2.4, y + 0.8); this.prop('asoleadora', x - 2.2, y + 0.8); }); this.prop('hamaca', 42.5, 11.4, { solido: false }); this.prop('palma', 40.4, 11.8); this.prop('palma', 44.6, 11.8); this.prop('castillo', 30.4, 17.6); this.prop('mesaBrindis', 22.8, 9.6); this.prop('barco', 12, 25.4, { solido: false }); this.prop('barco', 38, 24.2, { solido: false });
    [[3, 10], [5.6, 14], [17, 8.6], [24, 8], [29, 8.6], [34, 8], [48, 12.4], [50, 9], [1.6, 17]].forEach(([x, y]) => this.prop('palma', x, y)); this.regar(['mataRosa', 'mata'], 16, ['cesped'], 4, 2); this.regar(['flores', 'girasoles'], 30, ['cesped'], 6, 1.3); this.ponerJuan(11, 12.6, 'down');
    if (!this.textures.exists('ola')) { const { c, g } = mk(256, 12); for (let x = 0; x < 256; x++) { const y = 4 + Math.sin(x / 9) * 2 + Math.sin(x / 23) * 1.6; R(g, 'rgba(255,255,255,.9)', x, y, 1, 2); R(g, 'rgba(185,240,230,.65)', x, y + 2, 1, 5); } this.textures.addCanvas('ola', c); }
    for (let k = 0; k < 3; k++) { const o = this.add.tileSprite(0, (20.4 + k * 2.6) * T, 52 * T, 12, 'ola').setOrigin(0).setDepth(-600).setAlpha(k ? 0.4 : 0.95); this.tweens.add({ targets: o, y: o.y + 9, tilePositionX: 60 * (k % 2 ? -1 : 1), yoyo: true, repeat: -1, duration: 2400 + k * 500, ease: 'Sine.easeInOut' }); }
    for (let i = 0; i < 40; i++) { const p = this.add.image(((i * 137) % 830), 22.4 * T + ((i * 53) % 110), texParticula(this, 'chispa')).setDepth(70002).setAlpha(0).setTint(0xffd98a); this.tweens.add({ targets: p, alpha: 0.9, yoyo: true, repeat: -1, delay: i * 90, duration: 600 + (i % 4) * 200 }); }
    this.secreto(0, 'cofre', 49.6, 15.6, 'Abrir el cofre'); this.secreto(1, 'carta', 2.6, 18.6, 'Abrir la botella');
  }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) return this.libre(); const P: [number, number, boolean][] = [[16, 17.6, false], [24, 18.4, true], [33, 11, false], [38.4, 18, true], [47, 18.4, true]];
    const paso = async () => { const n = this.contar('k', 5, 'concha'); if (n < 5) { this.objetivo('Busca cinco conchas por la playa'); return; } this.objetivo('Siéntate con Juan frente al mar'); this.juan.sigue = false; this.hablarJuan(TXT.playa.atardecer, true, () => this.sol()); };
    const di = async () => { const n = this.contar('k', 5, 'concha'); await this.decir('carta', '«' + TXT.playa.conchas[n - 1] + '»'); await paso(); };
    const poner = () => { this.juan.sigue = true; this.hablarJuan(['Contigo hasta buscar conchas es un planazo.']); P.forEach(([x, y, b], i) => { if (!b) this.recoger('k' + i, 'concha', x, y, di); else if (!this.tiene('p:k' + i)) { const h = this.halo(x * T, y * T - 4, 20, 0xffe59a, 0.6), a = this.add.image(x * T, y * T - 6, this.arena()).setDepth(-10); this.punto('k' + i, x, y, 'Cavar en la arena', async () => { this.quitarPunto('k' + i); for (let q = 0; q < 3; q++) { audio.sfx('paso'); this.brote(a.x, a.y, 'chispa', 5); await this.espera(230); } a.destroy(); h.destroy(); audio.sfx('corazon'); this.marcar('p:k' + i); await di(); }, { r: 24, meta: true }); } }); };
    if (!this.tiene('hablo')) { this.contar('k', 5, 'concha'); this.objetivo('Habla con Juan'); this.hablarJuan(TXT.playa.juan0, true, async () => { this.marcar('hablo'); poner(); await paso(); }); } else { poner(); await paso(); }
  }
  private arena(): string { if (!this.textures.exists('i:arenaB')) { const { c, g } = mk(16, 10); R(g, '#d4b078', 1, 4, 14, 5); R(g, '#faeac0', 3, 2, 10, 4); R(g, '#fff', 7, 1, 2, 3); this.textures.addCanvas('i:arenaB', c); } return 'i:arenaB'; }
  private async sol(): Promise<void> { this.quitarPunto('juan'); save.marcar('playa', 'sol'); await irA(this, 'SunsetScene', { tipo: 'playa' }); }
}
