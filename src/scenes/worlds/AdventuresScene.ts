import type Phaser from 'phaser'; import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { arcade, ordenar } from '../../minigames'; import { texProp } from '../../utils/tex';
/** Mundo 5 · Convención, arcade, ramen y una espada legendaria. */
export class AdventuresScene extends WorldScene {
  private piedra!: Phaser.GameObjects.Image;
  constructor() { super('aventuras'); }
  protected inicio(): [number, number] { return [22, 27]; }
  protected construir(): void {
    this.oscuridad = 0.34; this.tinte = 0x7a68b8; this.clima = 'polvo'; this.fondo = 0x2a2348; this.ter = new Terreno(46, 32, 'plaza').rect('asfalto', 0, 28, 46, 4).rect('cesped', 0, 0, 46, 3).rect('alfombra', 21, 12, 4, 15).rect('cesped', 2, 22, 7, 4).rect('cesped', 37, 22, 7, 4);
    [2.6, 7, 11.4].forEach((x, i) => this.prop('edificio', x, 8.4, { v: i })); [34.6, 39, 43.4].forEach((x, i) => this.prop('edificio', x, 8.4, { v: i + 1 })); this.prop('escenario', 23, 10.6); [16.4, 29.6].forEach((x) => this.prop('edificioLadrillo', x, 7.4, { v: Math.floor(x) }));
    [8, 14, 20, 26, 32, 38].forEach((x) => this.prop('banderin', x, 13.5, { z: 90 })); this.piedra = this.prop(this.tiene('p:o2') ? 'pedestalVacio' : 'pedestal', 23, 14.4);
    [0, 1, 2].forEach((i) => this.prop('arcade', 5 + i * 2.2, 14.4, { v: i })); this.prop('puestoComics', 36.4, 15); this.prop('puestoRamen', 36.4, 21); this.prop('puestoFlores', 13, 21); this.prop('mesa', 32, 22.6); this.prop('silla', 30, 22.4); this.prop('silla', 34, 23.4);
    [[17, 17], [29, 17], [17, 26.6], [29, 26.6], [3, 20], [43, 20]].forEach(([x, y]) => this.prop('farol', x, y)); [[4, 25], [7.4, 24], [39, 25], [42.4, 24]].forEach(([x, y]) => this.prop('arbol', x, y)); this.regar(['flores', 'girasoles', 'mataRosa'], 14, ['cesped'], 2, 1.6, [2, 22, 44, 26]); this.ponerJuan(24.6, 22, 'down');
    this.npc(11, 17, 2, 'ciudad', 'down', '—¡Me tomó tres meses hacer este disfraz! Vale cada puntada.'); this.npc(31, 16.6, 5, 'ciudad', 'right', '—Dicen que nadie ha podido con la espada.'); this.npc(15.6, 23, 9, 'ciudad', 'left', '—Unas flores para la señorita de la sonrisa bonita.'); this.npc(27.4, 19.6, 12, 'ciudad', 'left', '—¿Ustedes dos son pareja? ¡Se nota!'); this.npc(40.4, 17.4, 15, 'ciudad', 'left', '—Yo venía por un cómic y ya llevo ocho.');
    this.secreto(0, 'cofre', 1.8, 17.4, 'Abrir el cofre'); this.secreto(1, 'carta', 43.6, 26.6, 'Leer la nota');
  }
  protected async historia(): Promise<void> {
    this.punto('arc', 7.2, 14.9, 'Jugar arcade', async () => { await arcade(); if (!this.tiene('p:o0')) { this.marcar('p:o0'); await this.decir('narra', TXT.aventuras.arcade); await paso(); } }, { r: 40, meta: false });
    const paso = async () => {
      const n = this.contar('o', 5, 'control'); if (this.tiene('fin')) return; const falta = ['jugar en el arcade', 'la figura del puesto de cómics', 'la espada del escenario', 'el ramen'].filter((_, i) => !this.tiene('p:o' + i));
      if (n < 4) this.objetivo('Falta: ' + falta.join(', ')); else if (n === 4) { this.objetivo('Un corazón brilla en la alfombra roja'); if (!this.cosas.length) this.recoger('o4', 'corazon', 23, 19, async () => { await this.decir('narra', TXT.aventuras.corazon); await paso(); }); } else { this.objetivo('Tómate la foto con Juan'); this.hablarJuan(TXT.aventuras.fin, true, async () => { this.quitarPunto('juan'); await this.escena(async () => { this.laura.poner(this.juan.x + 22, this.juan.y).posar('fiesta'); this.juan.posar('fiesta'); await this.espera(1000); this.cameras.main.flash(300, 255, 255, 255); audio.sfx('luz'); await this.espera(700); }); await this.recuerdo('actividades'); await this.completar(); }); }
    };
    if (this.tiene('fin')) return this.libre(); if (!this.tiene('hablo')) { this.contar('o', 5, 'control'); this.objetivo('Habla con Juan'); this.hablarJuan(TXT.aventuras.juan0, true, async () => { this.marcar('hablo'); this.activar(paso); await paso(); }); } else { this.activar(paso); await paso(); }
  }
  private activar(paso: () => Promise<void>): void {
    const arc = this.puntos.find((p) => p.id === 'arc')!; Object.defineProperty(arc, 'meta', { get: () => !this.tiene('p:o0') }); if (this.contar('o', 5) < 5) { this.juan.sigue = true; this.hablarJuan(['Te sigo a donde sea, amor. Bueno, yo voto por el ramen.']); }
    if (!this.tiene('p:o1')) this.punto('fig', 36.4, 15.4, 'Ver las figuras', async () => { this.quitarPunto('fig'); audio.sfx('cofre'); this.marcar('p:o1'); await this.decir('narra', TXT.aventuras.figura); await paso(); }, { r: 38, meta: true });
    if (!this.tiene('p:o2')) { let n = 0; const p = this.punto('esp', 23, 15, 'Tirar de la espada', async () => { n++; audio.sfx('caja'); this.tweens.add({ targets: this.piedra, x: this.piedra.x + 2, yoyo: true, repeat: 3, duration: 50 }); await this.espera(300); if (n < 3) { p.etq = n === 1 ? '¡Se movió! Otra vez' : '¡Ya casi! Con todo'; return; } this.quitarPunto('esp'); this.piedra.setTexture(texProp(this, 'pedestalVacio')); audio.sfx('premio'); this.laura.posar('fiesta'); this.cameras.main.flash(250, 255, 250, 210); this.brote(23 * T, 13.4 * T, 'chispa', 24); this.marcar('p:o2'); await this.espera(900); this.laura.mirar('down'); await this.decir('narra', TXT.aventuras.espada); await paso(); }, { r: 34, meta: true }); }
    if (!this.tiene('p:o3')) this.punto('ram', 36.4, 21.4, 'Preparar ramen', async () => { await ordenar({ titulo: 'Ramen para dos', texto: 'Ayuda al chef: primero el caldo, luego los fideos, la carne, el huevo y el cebollín.', piezas: [{ t: 'Huevo' }, { t: 'Fideos' }, { t: 'Cebollín' }, { t: 'Caldo' }, { t: 'Carne' }], orden: [3, 1, 4, 0, 2], huecos: ['1', '2', '3', '4', '5'], exito: '¡Listo! Dos tazones calienticos.' }); this.quitarPunto('ram'); this.marcar('p:o3'); await this.decir('narra', TXT.aventuras.ramen); await paso(); }, { r: 38, meta: true });
  }
}
