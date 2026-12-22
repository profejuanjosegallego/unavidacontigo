import type Phaser from 'phaser'; import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { h, ico, capa, boton } from '../../ui/dom'; import { texIcono } from '../../utils/tex';
const P: [number, number][] = [[11, 9], [25, 10.4], [15, 25], [33, 22], [43, 11], [53, 31]];
/** Mundo 12 · Un paseo en carro por un mapa en miniatura, llenando el álbum de postales. */
export class FamilyTravelScene extends WorldScene {
  constructor() { super('familia'); }
  protected inicio(): [number, number] { return [6, 33]; }
  protected tempo(): number { return 0.95; }
  protected construir(): void {
    this.fondo = 0x2f9cb3; const c: [number, number][][] = [[[6, 34], [10, 30], [15, 27], [13, 19], [11, 11]], [[11, 11], [18, 13], [25, 12.6], [34, 14], [43, 13]], [[15, 27], [24, 26], [33, 24], [42, 27], [52, 32]], [[34, 14], [35, 19], [33, 24]], [[43, 13], [46, 20], [42, 27]]];
    this.ter = new Terreno(62, 40, 'cesped').ovalo('prado', 24, 19, 10, 5).ovalo('otono', 44, 7, 11, 5).ovalo('prado', 10, 8, 8, 6).rect('mar', 0, 37, 62, 3).ovalo('arena', 56, 36, 14, 6).ovalo('mar', 61, 40, 13, 6).ovalo('agua', 20, 22.6, 3, 1.6).ovalo('agua', 9.4, 23, 2.6, 3); c.forEach((p) => this.ter.camino('camino', p, 2.6));
    const base = this.ter.pintar.bind(this.ter); this.ter.pintar = () => { const k = base(), g = k.getContext('2d')!; g.fillStyle = 'rgba(255,250,230,.75)'; c.forEach((p) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [q, r] = p[i + 1], n = Math.hypot(q - a, r - b); for (let t = 0; t < n; t += 0.9) g.fillRect(Math.round((a + ((q - a) * t) / n) * T), Math.round((b + ((r - b) * t) / n) * T), 4, 2); } }); return k; };
    [[5, 7], [16.6, 8], [8, 5.6], [38, 7], [48.6, 7.6], [53, 13]].forEach(([x, y], i) => this.prop('montana', x, y, { v: i })); this.prop('pueblo', 28, 9.8); this.prop('cafetal', 30, 20.6); this.prop('cafetal', 36.8, 26.4); this.prop('mirador', 43, 9.6); this.prop('casa', 3.6, 30.6); this.prop('globo', 20, 16, { solido: false, z: 400 }); this.prop('globo', 50, 21, { solido: false, z: 400 }); [[49, 34.4], [55.6, 30], [58, 33.6], [47, 31.6]].forEach(([x, y]) => this.prop('palma', x, y)); this.prop('sombrilla', 55.4, 34.6); this.prop('castillo', 51.6, 35.4); this.prop('barco', 40, 38.6, { solido: false });
    const ev: [number, number, number][] = [[6, 33, 3], [21, 33, 2.4], ...P.map(([x, y]) => [x, y, 2.6] as [number, number, number])]; this.regar(['arbol', 'pino', 'arbol', 'cerezo'], 44, ['cesped', 'prado'], 41, 3, [1, 4, 61, 36.4], ev); this.regar(['arbolOtono'], 9, ['otono'], 3, 2.6, undefined, ev); this.regar(['flores', 'girasoles', 'mata', 'roca'], 70, ['cesped', 'prado', 'otono'], 2, 1.7, undefined, ev);
    this.secreto(0, 'cofre', 21, 33, 'Abrir el cofre'); this.ponerJuan(4, 32.6, 'down', false); if (!this.tiene('fin')) this.vel = 104;
  }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) { this.juan.visible(true); return this.libre(); } this.laura.vehiculo = true; this.juan.visible(false); const paso = async () => { const n = this.contar('t', 6, 'postal'); if (n < 6) this.objetivo('Maneja por la carretera y reúne las seis postales'); else await this.fin(); };
    P.forEach(([x, y], i) => this.recoger('t' + i, 'postal', x, y, async () => { const p = TXT.familia.postales[i]; await this.decir('carta', `${p.nombre}. ${p.texto}`); await paso(); })); await paso();
  }
  private async fin(): Promise<void> {
    this.objetivo(''); await new Promise<void>((r) => { const f = () => { c.cerrar(); r(); }; audio.sfx('premio'); const c = capa('.panel', [h('div.marco.ancho', {}, h('h2', {}, 'Álbum de viajes completo'), h('div.piezas', {}, ...TXT.familia.postales.map((p) => h('div.hueco.lleno', {}, ico('postal', 48), h('small', {}, p.nombre)))), h('p', {}, 'Seis postales y muchas páginas en blanco por llenar.'), boton('Guardar el álbum', f, '.pri'))], { atras: f, etiqueta: 'Álbum de viajes' }); c.el.querySelector('button')!.focus(); });
    await this.escena(async () => { const L = this.laura, J = this.juan, x = L.x, y = L.y; const carro: Phaser.GameObjects.Image = this.add.image(x, y - 12, 'carro:' + L.dir).setDepth(y - 1); L.vehiculo = false; L.sprite.setOrigin(0.5, 45 / 48); this.vel = 84; const dy = this.choca(x, y + 24) ? -26 : 24; L.poner(x - 12, y + dy).mirar('down').posar('fiesta'); J.visible(true).poner(x + 12, y + dy).posar('fiesta'); const im = this.add.image(x, y - 44, texIcono(this, 'mapa')).setDepth(90000).setScale(2); this.lluvia('minicorazon', 30); await this.espera(1900); im.destroy(); void carro; if (this.choca(L.x, L.y)) L.poner(x, y); }); this.laura.mirar('down'); this.juan.mirar('down');
    await this.decir('juan', TXT.familia.fin); await this.recuerdo('paseo'); await this.completar();
  }
}
