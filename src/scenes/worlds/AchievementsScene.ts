import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { constelacion } from '../../minigames'; import { dialogo } from '../../systems/DialogueManager'; import { texIcono } from '../../utils/tex';
const E = Object.entries(TXT.logros.estrellas);
/** Mundo 7 · Las estrellas que hicieron posible cada sueño de Laura. */
export class AchievementsScene extends WorldScene {
  constructor() { super('logros'); }
  protected inicio(): [number, number] { return [22, 28]; }
  protected construir(): void {
    this.clima = 'petalos'; this.fondo = 0x4f8f4d; this.oscuridad = 0.22; this.tinte = 0xffb98a;
    this.ter = new Terreno(44, 32, 'cesped').rect('plaza', 20, 11, 4, 20).rect('plaza', 5, 17, 34, 3).ovalo('plaza', 22, 18.5, 6, 4).ovalo('prado', 8, 25, 6, 4).ovalo('prado', 36, 25, 6, 4).camino('camino', [[7, 17], [7, 10]], 1.8).camino('camino', [[37, 17], [37, 10]], 1.8);
    this.prop('campus', 22, 10.6); this.prop('biblioteca', 5, 9.6); this.prop('biblioteca', 8, 9.6); this.prop('banca', 11, 16.6); this.prop('banca', 33, 16.6); this.prop('banca', 14, 21.8); this.prop('banca', 30, 21.8); this.prop('banderin', 14, 15.6, { z: 90 }); this.prop('banderin', 30, 15.6, { z: 90 });
    [[18, 15], [26, 15], [18, 23], [26, 23], [5, 16], [39, 16]].forEach(([x, y]) => this.prop('farol', x, y)); this.ponerJuan(24.4, 24.6, 'down'); this.prop('escritorio', 37, 9.6); this.punto('esc', 37, 10, 'Mirar el escritorio', () => this.decir('narra', 'Un plan de estudio subrayado en tres colores. Así se cumplen los sueños: a punta de marcador y café.'), { r: 30 });
    this.npc(12.6, 18.4, 6, 'ciudad', 'right', '—¿Laura? ¡La que siempre tiene los apuntes más bonitos!'); this.npc(32, 18.8, 14, 'ciudad', 'left', '—Cuando sea grande quiero cuidar gente como ella.');
    this.secreto(0, 'libroSuelto', 3, 20.6, 'Abrir el libro'); this.secreto(1, 'florEspecial', 41, 29, 'Mirar la flor');
    const ev: [number, number, number][] = [[22, 28, 3], ...this.sitios().map(([x, y]) => [x, y, 2] as [number, number, number]), [3, 20.6, 1.8], [41, 29, 1.8]]; this.regar(['arbol', 'cerezo', 'arbol'], 26, ['cesped', 'prado'], 14, 3.4, [1, 5, 43, 31.5], ev); this.regar(['mataRosa', 'mata'], 18, ['cesped', 'prado'], 6, 2, undefined, ev); this.regar(['girasoles', 'flores', 'floresLila'], 70, ['cesped', 'prado'], 9, 1.3);
  }
  private sitios(): [number, number][] { return [[7, 12.4], [36, 26.4], [10, 26.4], [39.6, 12.4], [16, 28.6], [29, 28]]; }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) return this.libre(); const poner = () => this.sitios().forEach(([x, y], i) => this.recoger('e' + i, 'suenos', x, y, async () => { if (E[i][0] === 'Vocación') { this.laura.vestir('enfermera'); dialogo.outfit.laura = 'enfermera'; audio.sfx('premio'); this.brote(this.laura.x, this.laura.y - 20, 'minicorazon', 20); this.laura.posar('fiesta'); await this.espera(900); this.laura.mirar('down'); } await this.decir('carta', `${E[i][0]}. ${E[i][1]}`); paso(); }));
    const paso = () => { const n = this.contar('e', 6, 'suenos'); if (!this.tiene('hablo')) { this.objetivo('Habla con Juan'); this.hablarJuan(TXT.logros.juan0, true, () => { this.marcar('hablo'); poner(); paso(); }); return; } if (n < 6) { this.objetivo('Reúne las seis estrellas de tus sueños'); this.hablarJuan(['Cada estrella que encuentras me deja sin palabras. Y eso que yo hablo bastante.']); } else { this.objetivo('Une las estrellas con Juan'); this.hablarJuan(TXT.logros.constelacion, true, () => this.ceremonia()); } };
    if (this.tiene('hablo')) poner(); paso();
  }
  private async ceremonia(): Promise<void> {
    this.quitarPunto('juan'); await constelacion(E.map((e) => e[0]));
    await this.escena(async () => { this.luz(0.55, 1200); await this.enfocar(22 * T, 13 * T, 1000); this.laura.vestir('elegante'); dialogo.outfit.laura = 'elegante'; this.laura.poner(22 * T, 17 * T); this.juan.poner(24.2 * T, 13.4 * T).mirar('left'); await this.laura.ir(22 * T, 13.4 * T, 44); this.laura.mirar('down'); const d = this.add.image(this.laura.x, this.laura.y - 58, texIcono(this, 'suenos')).setDepth(90000).setScale(2); this.halo(d.x, d.y, 60, 0xe8d0ff, 0.8); this.laura.posar('fiesta'); this.juan.posar('fiesta'); audio.sfx('premio'); this.lluvia('chispa', 70); await this.espera(2400); d.destroy(); });
    this.laura.mirar('down'); this.juan.mirar('down'); await this.decir('juan', TXT.logros.fin); for (const f of ['gradoslaura', 'juntos4', 'cumpleaños3']) await this.recuerdo(f); this.soltarCamara(); this.luz(0.22); await this.completar();
  }
}
