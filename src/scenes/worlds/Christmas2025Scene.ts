import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { texIcono } from '../../utils/tex'; import { textoCentral } from '../../ui/Final'; import { pared } from './casas';
const L: [string, number, number, string][] = [['sofa', 14, 11, 'Buscar bajo el sofá'], ['biblioteca', 4, 7.4, 'Buscar entre los libros'], ['cama', 26, 9, 'Buscar bajo las cobijas'], ['matera', 9, 7, 'Mirar tras la matera'], ['tele', 13.6, 16.8, 'Mirar tras el televisor'], ['mesaLarga', 22.6, 15.4, 'Mirar bajo la mesa'], ['caja', 3.4, 16.6, 'Abrir la caja'], ['biblioteca', 28.6, 16.6, 'Buscar en la repisa'], ['regalos', 5.8, 12, 'Revisar los regalos']]; const CON = [0, 1, 2, 5, 7];
/** Mundo 8 · Frío, tibio, caliente: los regalos escondidos. */
export class Christmas2025Scene extends WorldScene {
  private ult = '';
  constructor() { super('navidad25'); }
  protected inicio(): [number, number] { return [17, 13.6]; }
  protected tempo(): number { return 0.92; }
  protected construir(): void {
    this.oscuridad = 0.42; this.tinte = 0x8a5a9a; this.clima = 'polvo'; this.ult = ''; this.ter = new Terreno(32, 20, 'vacio', false).cuarto({ x: 2, y: 2, w: 28, h: 16, piso: 'madera', pared: '#7d4a5c', pared2: '#8a5568', estilo: 'rayas', zocalo: '#5d3442' });
    this.prop('chimenea', 17.4, 6); this.prop('arbolito4', 21.6, 7.4); [6.4, 12.6].forEach((x) => pared(this, 'ventanaNoche', x, 4.1)); this.prop('guirnalda', 12, 3.4, { z: 0 }); this.prop('guirnalda', 24, 3.4, { z: 0 }); pared(this, 'cuadro', 24.6, 3.9); pared(this, 'cuadro', 28, 3.8); this.prop('alfombraRoja', 16.4, 13); this.prop('silla', 20, 17); this.prop('silla', 25, 17); this.prop('lampara', 10.4, 7); this.prop('regalos', 19.6, 7.6, { v: 1 });
    L.forEach(([k, x, y]) => this.prop(k, x, y)); this.ponerJuan(18.8, 12, 'left'); this.secreto(0, 'carta', 7, 15.8, 'Leer la carta'); this.secreto(1, 'estrellaCaida', 28.6, 11.6, 'Mirar la estrella');
  }
  private cerca2(): number { return Math.min(...CON.filter((i) => !this.tiene('p:g' + i)).map((i) => Math.hypot(L[i][1] * T - this.laura.x, L[i][2] * T - this.laura.y))); }
  protected cadaCuadro(): void { if (this.ocupada || !this.tiene('hablo') || this.tiene('fin') || this.contarG() === 5) return; const d = this.cerca2(), t = d < 46 ? '¡Caliente, caliente!' : d < 95 ? 'Tibio, tibio…' : 'Frío, friíto…'; if (t !== this.ult) { this.ult = t; this.objetivoSuave(t); if (d < 46) audio.sfx('corazon'); } }
  private objetivoSuave(t: string): void { this.objetivo(`Busca los regalos en los muebles. Juan dice: «${t}»`); }
  private contarG(): number { return CON.filter((i) => this.tiene('p:g' + i)).length; }
  protected async historia(): Promise<void> { if (this.tiene('fin')) return this.libre(); this.contar('g', 5, 'regalo'); if (this.tiene('hablo')) this.buscar(); else { this.objetivo('Habla con Juan'); this.hablarJuan(TXT.navidad25.juan0, true, () => { this.marcar('hablo'); this.buscar(); }); } }
  private buscar(): void {
    if (this.contarG() === 5) { void this.cierre(); return; } this.hablarJuan(['No, no, no. Yo no digo nada. Bueno… mira la barra de abajo, que ahí te voy avisando.']); let v = 0;
    L.forEach(([, x, y, etq], i) => { if (this.tiene('p:g' + i)) return; this.punto('g' + i, x, y + 0.5, etq, async () => { if (!CON.includes(i)) { audio.sfx('atras'); await this.decir('narra', TXT.navidad25.vacio[v++ % 3]); return; } this.quitarPunto('g' + i); this.marcar('p:g' + i); audio.sfx('cofre'); const r = this.add.image(x * T, y * T - 12, texIcono(this, 'regalo')).setDepth(80000); this.tweens.add({ targets: r, y: r.y - 26, scale: 1.6, duration: 600, ease: 'Back.easeOut' }); this.brote(r.x, r.y - 10, 'chispa', 16); await this.espera(800); r.destroy(); const n = this.contar('g', 5); await this.decir('carta', '«' + TXT.navidad25.regalos[n - 1] + '»'); this.ult = ''; if (n === 5) await this.cierre(); }, { r: 34, meta: CON.includes(i) }); });
  }
  private async cierre(): Promise<void> { L.forEach((_, i) => this.quitarPunto('g' + i)); this.quitarPunto('juan'); this.objetivo(''); await this.escena(async () => { void textoCentral('¡Los cinco regalos!', 1300); this.laura.poner(17 * T, 9.4 * T).mirar('up'); this.juan.poner(18.4 * T, 9.4 * T); this.laura.posar('atrasmanoR'); this.juan.posar('atrasmanoL'); void this.enfocar(17.6 * T, 7 * T, 1200); this.laura.corazones(8); await this.espera(2600); }); await this.decir('juan', TXT.navidad25.fin); this.soltarCamara(); await this.completar(); }
}
