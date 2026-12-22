import Phaser from 'phaser'; import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { texProp } from '../../utils/tex'; import { pared } from './casas';
type Mueble = { id: 'cama' | 'cocina' | 'sofa' | 'puerta'; nom: string; k: string; caja: [number, number]; sitio: [number, number]; dy?: number };
const M: Mueble[] = [
  { id: 'cama', nom: 'la cama', k: 'cama', caja: [16, 13], sitio: [4.2, 8.6] }, { id: 'cocina', nom: 'las cosas de la cocina', k: 'cocina', caja: [8.6, 15.4], sitio: [22, 6] },
  { id: 'sofa', nom: 'el sofá', k: 'sofa', caja: [25, 15.6], sitio: [13.6, 9.6] }, { id: 'puerta', nom: 'el tapete de la entrada', k: 'tapete', caja: [4, 15.2], sitio: [14, 16.4] }];
/** Mundo 3 · Desempacar y armar el primer hogar. */
export class FirstHomeScene extends WorldScene {
  private llevo: Mueble | null = null; private cargada: Phaser.GameObjects.Image | null = null;
  constructor() { super('hogar'); }
  protected inicio(): [number, number] { return [14, 14.6]; }
  protected construir(): void {
    this.clima = 'polvo'; this.llevo = null; this.cargada = null; this.ter = new Terreno(30, 20, 'vacio', false).cuarto({ x: 2, y: 2, w: 26, h: 16, piso: 'maderaC', pared: '#f3d9c0', pared2: '#efcdb0', estilo: 'rayas' }); this.ter.rect('baldosa', 19, 4.5, 9, 4.5);
    pared(this, 'ventana', 8.2, 4.1); pared(this, 'ventana', 13.6, 4.1); this.prop('puerta', 17, 4.7, { solido: false, z: -60 }); this.halo(8.2 * T, 5.8 * T, 44, 0xfff0c0, 0.35); this.halo(13.6 * T, 5.8 * T, 44, 0xfff0c0, 0.35);
    this.prop('alfombra', 13.6, 13); this.prop('matera', 26.6, 11.8); this.prop('mesa', 23, 12.6); this.prop('biblioteca', 26.4, 17.4, { z: 0 }); this.prop('lampara', 9.4, 7.8); this.ponerJuan(16.6, 9, 'down');
    [[2.9, 12.4], [3.4, 13.4], [11, 16.9], [19.6, 17], [21, 17.2]].forEach(([x, y], i) => this.prop('caja', x, y, { v: i }));
    M.forEach((m) => { if (this.tiene('p:m' + m.id)) this.prop(m.k, ...m.sitio); });
    this.secreto(0, 'libroSuelto', 24, 17, 'Abrir el libro'); this.secreto(1, 'cofre', 6.6, 6.2, 'Abrir la caja de recuerdos');
  }
  protected cadaCuadro(): void { if (this.cargada) this.cargada.setPosition(Math.round(this.laura.x), Math.round(this.laura.y - 40)).setDepth(this.laura.y + 60); }
  protected async historia(): Promise<void> { if (this.tiene('fin')) return this.libre(); if (!this.tiene('hablo')) { this.objetivo('Habla con Juan'); this.contar('m', 4, 'casa'); this.hablarJuan(TXT.hogar.juan0, true, () => { this.marcar('hablo'); this.armar(); }); } else this.armar(); }
  private armar(): void {
    this.hablarJuan(['Vas súper bien, mi amor. Primero la cama, ¿no? Bueno, primero lo que tú quieras.']); const estado = () => { this.contar('m', 4, 'casa'); this.objetivo(this.llevo ? `Lleva ${this.llevo.nom} al lugar que brilla` : 'Coge una caja y ubícala en su lugar'); }; estado();
    M.filter((m) => !this.tiene('p:m' + m.id)).forEach((m, i) => {
      const c = this.prop('caja', ...m.caja, { v: i }), brillo = this.halo(c.x, c.y - 10, 20, 0xfff0b0, 0.45);
      this.punto('caja' + m.id, ...m.caja, 'Coger: ' + m.nom, () => {
        this.quitarProp(c); brillo.destroy(); this.quitarPunto('caja' + m.id); audio.sfx('caja'); this.llevo = m; this.cargada = this.add.image(0, 0, texProp(this, 'caja', i)); this.vel = 74; const s = this.prop(m.id === 'puerta' ? 'siluetaPeq' : 'silueta', m.sitio[0], m.sitio[1]); this.tweens.add({ targets: s, alpha: 0.35, yoyo: true, repeat: -1, duration: 600 }); estado();
        this.punto('sitio', m.sitio[0], m.sitio[1] + 0.4, 'Poner aquí', async () => { this.quitarPunto('sitio'); s.destroy(); this.cargada?.destroy(); this.cargada = null; this.llevo = null; this.vel = 84; const im = this.prop(m.k, ...m.sitio); im.setScale(1, 0.2); this.tweens.add({ targets: im, scaleY: 1, duration: 420, ease: 'Back.easeOut' }); while (this.choca(this.laura.x, this.laura.y)) this.laura.y += 2; audio.sfx('poner'); this.brote(im.x, im.y - 16, 'chispa', 14); this.marcar('p:m' + m.id); await this.espera(500); await this.decir('carta', '«' + TXT.hogar[m.id][0] + '»'); estado(); if (this.contar('m', 4) === 4) await this.fin(); }, { r: 44, meta: true });
      }, { meta: true, activo: () => !this.llevo, r: 26 });
    });
    if (this.contar('m', 4) === 4) void this.fin();
  }
  private async fin(): Promise<void> { this.quitarPunto('juan'); await this.escena(async () => { this.juan.poner(this.laura.x + 60, this.laura.y); await this.juan.ir(this.laura.x + 20, this.laura.y); this.laura.posar('abrazoR'); this.juan.posar('abrazoL'); this.laura.corazones(9); audio.sfx('beso'); await this.espera(1700); }); await this.decir('juan', TXT.hogar.fin); await this.recuerdo('juntos3'); await this.completar(); }
}
