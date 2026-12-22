import { WorldScene } from '../WorldScene'; import { Terreno, T, type Suelo } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { ordenar } from '../../minigames'; import { texParticula, texLuz } from '../../utils/tex';
/** Mundo 2 · Tres fragmentos forman la fecha del primer beso. */
export class FirstKissScene extends WorldScene {
  constructor() { super('puente'); }
  protected inicio(): [number, number] { return [6, 24]; }
  protected construir(): void {
    this.clima = 'petalos'; this.oscuridad = 0.62; this.tinte = 0x4a4fa0; this.fondo = 0x101a38;
    this.ter = new Terreno(44, 32, 'cesped').camino('agua', [[22, -2], [23, 8], [21, 16], [23, 24], [22, 34]], 9).camino('camino', [[4, 25], [9, 22], [12, 16], [17, 15]], 2.2).camino('camino', [[27, 15], [34, 14], [38, 9]], 2.2).camino('camino', [[9, 22], [8, 12], [11, 6]], 1.6).camino('camino', [[34, 14], [36, 23]], 1.6).rect('puente', 16, 13.5, 12, 3);
    for (let x = 17; x <= 27; x += 2) { this.prop('baranda', x, 13.6); this.prop('baranda', x, 17.1); }
    [[15.4, 13], [28.6, 13], [15.4, 18.2], [28.6, 18.2], [7, 21], [37, 22], [10, 8]].forEach(([x, y]) => this.prop('farol', x, y)); this.prop('banca', 34, 11.6); this.prop('banca', 9.5, 18.8); this.ponerJuan(16.8, 15.4, 'left');
    const lu = this.add.image(22 * T, 5 * T, texLuz(this)).setScale(0.5).setTint(0xfff6d0).setDepth(70003), l2 = this.add.ellipse(22 * T, 5 * T, 26, 20, 0xfff8dc, 0.85).setDepth(70003); this.tweens.add({ targets: [lu, l2], scaleX: '*=0.8', yoyo: true, repeat: -1, duration: 1300 });
    for (let i = 0; i < 46; i++) { const x = 18 * T + ((i * 53) % 130), y = ((i * 83) % (31 * T)); if (this.ter.get(x / T, y / T) !== 'agua') continue; const p = this.add.image(x, y, texParticula(this, 'chispa')).setDepth(70002).setAlpha(0); this.tweens.add({ targets: p, alpha: 0.7, yoyo: true, repeat: -1, duration: 700 + (i % 5) * 200, delay: i * 130 }); }
    this.secreto(0, 'carta', 11, 5.2, 'Abrir la carta'); this.secreto(1, 'florEspecial', 40, 27, 'Mirar la flor');
    this.regar(['cerezo', 'cerezo', 'arbol', 'pino'], 34, ['cesped'], 31, 3.3, [1, 4, 43, 31.5], [[6, 24, 4], [11, 5.2, 2], [40, 27, 2], [36, 25, 2.5], [6, 10, 2.5]]); this.regar(['mataRosa', 'roca', 'mata'], 22, ['cesped'], 7, 2, undefined, [[36, 25, 2], [6, 10, 2]]); this.regar(['floresLila', 'flores', 'floresLila'], 80, ['cesped'], 3, 1.3);
  }
  protected noPisa(s: Suelo): boolean { return super.noPisa(s); }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) return this.libre();
    const paso = async () => { const n = this.contar('f', 3, 'numero'); if (!this.tiene('hablo')) { this.objetivo('Habla con Juan al borde del puente'); this.hablarJuan(TXT.puente.juan0, true, async () => { this.marcar('hablo'); poner(); await paso(); }); return; } if (n < 3) { this.objetivo('Busca los tres fragmentos de la fecha'); this.hablarJuan(['Uno brilla cerca del sendero de arriba, otro abajo… y el último cruzó el puente, amor.']); } else { this.objetivo('Arma la fecha con Juan'); this.hablarJuan(TXT.puente.listo, true, () => this.fecha()); } };
    const poner = () => ([[6, 10, '25'], [12.6, 27, '03'], [36, 25, '2024']] as [number, number, string][]).forEach(([x, y, t], i) => this.recoger('f' + i, 'numero', x, y, async () => { await this.decir('narra', `Encontraste un fragmento: «${t}».`); await paso(); }));
    if (this.tiene('hablo')) poner(); await paso();
  }
  private async fecha(): Promise<void> {
    this.quitarPunto('juan');
    await ordenar({ titulo: 'La fecha que guardamos', texto: 'Toca los fragmentos en orden: día, mes y año.', piezas: [{ t: '2024' }, { t: '25' }, { t: '03' }], orden: [1, 2, 0], huecos: ['Día', 'Mes', 'Año'], exito: '25 de marzo de 2024.' });
    await this.escena(async () => {
      const L = this.laura, J = this.juan; void this.enfocar(22 * T, 14 * T, 1600); if (L.x < 22 * T) { L.poner(16.6 * T, 15.2 * T); J.poner(27.4 * T, 15.2 * T); } else { L.poner(17 * T, 15.2 * T); J.poner(27 * T, 15.2 * T); } J.mirar('left'); L.mirar('right'); await this.espera(1500);
      await Promise.all([L.ir(21.1 * T, 15.2 * T, 34), J.ir(22.9 * T, 15.2 * T, 34)]); L.mirar('right'); J.mirar('left'); await this.espera(900); L.posar('besoR'); J.posar('besoL'); audio.sfx('beso'); this.tweens.add({ targets: L, x: 21.35 * T, duration: 500 }); this.tweens.add({ targets: J, x: 22.62 * T, duration: 500 });
      this.lluvia('minicorazon', 46); this.lluvia('chispa', 30); for (let i = 0; i < 4; i++) { this.brote(22 * T, 13 * T, i % 2 ? 'chispa' : 'minicorazon', 16); await this.espera(650); }
    });
    await this.decir('carta', TXT.puente.mensaje); this.soltarCamara(); await this.completar();
  }
}
