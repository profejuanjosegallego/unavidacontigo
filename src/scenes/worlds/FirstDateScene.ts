import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { texParticula } from '../../utils/tex'; import { save } from '../../systems/SaveManager';
/** Mundo 1 · Cinco corazones llevan a Laura hasta Juan. */
export class FirstDateScene extends WorldScene {
  constructor() { super('jardin'); }
  protected inicio(): [number, number] { return [5, 29]; }
  protected construir(): void {
    this.clima = 'petalos'; this.fondo = 0x3f7d45;
    this.ter = new Terreno(46, 34, 'cesped').ovalo('prado', 12, 8, 10, 6).ovalo('prado', 38, 24, 9, 6).ovalo('agua', 26, 27, 5, 3).camino('camino', [[3, 30], [9, 29], [14, 24], [12, 17], [19, 13], [26, 17], [33, 16], [37, 12]], 2.4).camino('camino', [[14, 24], [20, 22], [26, 17]], 1.8).camino('camino', [[12, 17], [8, 11]], 1.6).ovalo('plaza', 38, 11, 6.5, 5);
    this.prop('fuente', 38, 11); this.ponerJuan(38, 14, 'down', false);
    [[33.5, 8.5], [42.5, 8.5], [33.5, 15], [42.8, 15], [16.5, 25], [10, 19], [21, 11.6], [29, 18.8]].forEach(([x, y]) => this.prop('farol', x, y)); [[35, 6.6], [41, 6.6], [22.5, 11.5], [8, 9]].forEach(([x, y]) => this.prop('banca', x, y));
    for (let x = 1; x < 46; x += 2) { this.prop('cerca', x, 1.6); this.prop('cerca', x, 33.8); }
    this.prop('letrero', 6.5, 27.4); this.punto('letrero', 6.5, 27.4, 'Leer', () => this.decir('narra', 'Jardín de los Encuentros. «Sigue los corazones y no corras: lo bonito está en el camino».'));
    this.secreto(0, 'florEspecial', 7.2, 6.5, 'Oler la flor'); this.secreto(1, 'cofre', 40, 26, 'Abrir el cofre');
    this.regar(['cerezo', 'arbol', 'cerezo', 'arbol', 'arbolOtono'], 34, ['cesped', 'prado'], 11, 3.6, [1.5, 5, 45, 33], [[5, 29, 4], [7.2, 6.5, 2.5], [40, 26, 2.5], [38, 14, 3]]); this.regar(['mataRosa', 'mata', 'roca'], 26, ['cesped', 'prado'], 5, 2, undefined, [[5, 29, 3]]); this.regar(['flores', 'floresLila', 'girasoles', 'flores'], 90, ['cesped', 'prado'], 8, 1.3);
    if (!save.cfg.menosMovimiento) for (let i = 0; i < 8; i++) { const m = this.add.image(100 + i * 80, 120 + ((i * 97) % 340), texParticula(this, 'petalo')).setDepth(60001).setTint([0xffd166, 0xb79af0, 0xffffff, 0xff9dbb][i % 4]); this.tweens.add({ targets: m, scaleX: 0.2, yoyo: true, repeat: -1, duration: 130 }); this.tweens.add({ targets: m, x: m.x + 60 - (i % 3) * 50, yoyo: true, repeat: -1, duration: 3200 + i * 300, ease: 'Sine.easeInOut' }); this.tweens.add({ targets: m, y: m.y - 34, yoyo: true, repeat: -1, duration: 1500 + i * 170, ease: 'Sine.easeInOut' }); }
  }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) { this.juan.visible(true); return this.libre(); }
    const P: [number, number][] = [[9.5, 28.6], [13, 20], [8.2, 11.4], [20, 21.8], [29.5, 16.8]];
    const sigue = async () => { const n = this.contar('c', 5, 'corazon'); if (n === 5) return this.encuentro(); this.objetivo('Sigue los corazones del jardín'); };
    P.forEach(([x, y], i) => this.recoger('c' + i, 'corazon', x, y, async () => { await this.decir('narra', TXT.jardin.corazones[this.contar('c', 5) - 1]); await sigue(); })); await sigue();
  }
  private async encuentro(): Promise<void> {
    if (!this.tiene('llego')) await this.escena(async () => { this.juan.visible(true).poner(41 * T, 13 * T); await this.enfocar(38 * T, 12 * T, 1400); await this.juan.ir(38 * T, 14 * T); this.juan.mirar('down').posar('saludo'); audio.sfx('corazon'); this.juan.corazones(6); await this.espera(1500); this.juan.mirar('down'); await this.enfocar(this.laura.x, this.laura.y - 16, 900); this.soltarCamara(); this.marcar('llego'); });
    this.juan.visible(true).poner(38 * T, 14 * T); this.objetivo('Juan te espera junto a la fuente');
    this.hablarJuan(TXT.jardin.juan, true, async () => { this.quitarPunto('juan'); this.lluvia('petalo', 50); await this.recuerdo('priemracita'); await this.completar(); });
  }
}
