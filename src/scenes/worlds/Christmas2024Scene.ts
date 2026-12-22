import type Phaser from 'phaser'; import { WorldScene } from '../WorldScene'; import { Terreno, T } from '../../art/terrain'; import { TXT } from '../../data'; import { audio } from '../../systems/AudioManager'; import { texProp } from '../../utils/tex';
/** Mundo 4 · El bosque nevado y el árbol de la primera Navidad. */
export class Christmas2024Scene extends WorldScene {
  private arbol!: Phaser.GameObjects.Image; private luces2: Phaser.GameObjects.Image[] = [];
  constructor() { super('navidad24'); }
  protected inicio(): [number, number] { return [6, 25]; }
  protected construir(): void {
    this.clima = 'nieve'; this.oscuridad = 0.6; this.tinte = 0x5a62ac; this.fondo = 0x26325a; this.luces2 = [];
    this.ter = new Terreno(44, 32, 'nieve').camino('tierra', [[4, 26], [11, 24], [16, 19], [22, 17], [30, 17], [36, 22]], 2.2).camino('tierra', [[22, 17], [21, 10]], 2.4).camino('tierra', [[30, 17], [35, 9]], 1.8).ovalo('plaza', 24, 17.5, 5.5, 3.5).ovalo('agua', 11, 9, 5, 3);
    this.prop('cabana', 21, 10.2); this.prop('cabana', 36, 8.6); this.arbol = this.prop(this.tiene('fin') ? 'arbolito4' : 'arbolito0', 26, 16.4); this.ponerJuan(23.6, 17.6, 'down'); this.prop('muneco', 31, 20); this.prop('muneco', 14.4, 14.4); this.prop('banca', 21, 21.4); this.prop('regalos', 29, 15.8);
    [[17, 16.4], [30.6, 14.6], [12, 26], [35, 24], [25.4, 10.4], [19, 21.4]].forEach(([x, y]) => this.prop('farol', x, y));
    this.secreto(0, 'estrellaCaida', 40, 28, 'Mirar la estrella'); this.secreto(1, 'cofre', 4, 7, 'Abrir el cofre');
    this.regar(['pinoNieve', 'pinoNieve', 'pino'], 46, ['nieve'], 21, 2.7, [1, 4, 43, 31.6], [[6, 25, 4], [40, 28, 2.2], [4, 7, 2.2], [17, 5.5, 2], [38.5, 14, 2], [32, 27.5, 2], [6, 16, 2], [18, 27.5, 2]]); this.regar(['mataNieve', 'roca'], 24, ['nieve'], 4, 2, undefined, [[17, 5.5, 2], [38.5, 14, 2], [32, 27.5, 2], [6, 16, 2], [18, 27.5, 2]]);
    [[17, 13], [22, 13], [31, 12]].forEach(([x, y]) => this.prop('guirnalda', x, y, { z: 60 }));
    this.npc(33.4, 18.6, 3, 'familia', 'left', '—¡Feliz Navidad, Laura! La natilla ya casi está.'); this.npc(18.6, 18.6, 8, 'familia', 'right', '—Qué lindos se ven juntos.');
  }
  protected async historia(): Promise<void> {
    if (this.tiene('fin')) { this.encendido(); return this.libre(); } const ic = ['bolaRoja', 'bolaDorada', 'campana', 'corazonMadera', 'estrella'], P: [number, number][] = [[17, 5.5], [38.5, 14], [6, 16], [18, 27.5], [32, 27.5]];
    const poner = () => P.forEach(([x, y], i) => this.recoger('a' + i, ic[i], x, y, async () => { await this.decir('narra', TXT.navidad24.adornos[i]); paso(); }));
    const paso = () => { const n = this.contar('a', 5, 'bolaRoja'); if (!this.tiene('hablo')) { this.objetivo('Habla con Juan junto al árbol'); this.hablarJuan(TXT.navidad24.juan0, true, () => { this.marcar('hablo'); poner(); paso(); }); return; } if (n < 5) { this.objetivo('Busca los cinco adornos en el bosque'); this.hablarJuan(['Mira por los bordes del bosque, amor. Cada adorno tiene su lucecita.']); } else { this.quitarPunto('juan'); this.objetivo('Decora el árbol con Juan'); this.decorar(); } };
    if (this.tiene('hablo')) poner(); paso();
  }
  private decorar(): void { let n = 0; const etq = ['Colgar las bolas', 'Colgar la campanita', 'Colgar el corazón de madera', 'Poner la estrella']; const p = this.punto('arbol', 26, 17, etq[0], async () => { n++; audio.sfx(n < 4 ? 'poner' : 'estrella'); this.arbol.setTexture(texProp(this, 'arbolito' + Math.min(n, 3))); this.brote(this.arbol.x, this.arbol.y - 34, 'chispa', 14); if (n < 4) { p.etq = etq[n]; return; } this.quitarPunto('arbol'); await this.encenderTodo(); }, { r: 44, meta: true }); }
  private encendido(): void { this.arbol.setTexture(texProp(this, 'arbolito4')); this.luces2.push(this.halo(26 * T, 14.2 * T, 84, 0xffd98a, 0.6)); this.luz(0.42); }
  private async encenderTodo(): Promise<void> {
    await this.escena(async () => { await this.enfocar(25 * T, 15 * T, 900); this.luz(0.85, 900); await this.espera(1100); this.encendido(); audio.sfx('premio'); this.lluvia('chispa', 60); for (let i = 0; i < 10; i++) { const c = [0xff6b7f, 0xffd25e, 0x8fe3ff, 0xb7f09a][i % 4]; this.halo((16 + ((i * 7) % 20)) * T, (10 + ((i * 5) % 12)) * T, 34, c, 0.45); this.brote(this.arbol.x, this.arbol.y - 40, 'chispa', 10); audio.sfx('luz'); await this.espera(150); } this.laura.poner(24.6 * T, 18.4 * T).posar('manoL'); this.juan.poner(23.1 * T, 18.4 * T).posar('manoR'); this.laura.corazones(6); await this.espera(1500); });
    await this.decir('carta', TXT.navidad24.mensaje); this.soltarCamara(); await this.completar();
  }
}
