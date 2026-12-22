import Phaser from 'phaser';
import { Terreno, T, type Suelo } from '../art/terrain'; import { PROPS } from '../art/props'; import { rng } from '../art/draw'; import type { Dir } from '../art/characters';
import { texProp, texIcono, texLuz, texParticula, liberarNpcs } from '../utils/tex'; import { Laura, Juan, NPC, type Actor } from '../entities/Actor';
import { mundo, MUNDOS, TXT, SECRETOS, fechaTexto, REL, type Mundo } from '../data';
import { save } from '../systems/SaveManager'; import { audio } from '../systems/AudioManager'; import { input, type Accion } from '../systems/InputManager'; import { dialogo, type Hablante } from '../systems/DialogueManager';
import { mostrarRecuerdo, precargar } from '../systems/MemoryManager'; import { logro, aviso } from '../systems/AchievementManager'; import { irA, titulo, cine } from '../systems/TransitionManager';
import { elHud } from '../ui/Hud'; import { abrirAlbum } from '../ui/Album'; import { pausa, premio } from '../ui/Menus';

export interface Rect { x: number; y: number; w: number; h: number; on?: boolean }
export interface Punto { id: string; x: number; y: number; r: number; etq: string; fn: () => void | Promise<void>; meta?: boolean; activo: () => boolean; img?: Phaser.GameObjects.Image }
export interface Coleccion { id: string; x: number; y: number; img: Phaser.GameObjects.Image; luz: Phaser.GameObjects.Image; fn: () => void | Promise<void>; meta: boolean }
export type Clima = 'petalos' | 'nieve' | 'luciernagas' | 'hojas' | 'polvo' | null;
export interface Opc { v?: number; dx?: number; dy?: number; solido?: boolean; z?: number; escala?: number }

/** Base de todos los mundos: terreno, objetos, colisiones, interacción, compañía de Juan, progreso y HUD. */
export abstract class WorldScene extends Phaser.Scene {
  m!: Mundo; ter!: Terreno; laura!: Laura; juan!: Juan; npcs: NPC[] = []; solidos: Rect[] = []; puntos: Punto[] = []; cosas: Coleccion[] = []; ocupada = 0; vel = 84; camara: { x: number; y: number } | null = null;
  protected clima: Clima = null; protected fondo = 0x1c1530; private osc?: Phaser.GameObjects.Rectangle; protected oscuridad = 0; protected tinte = 0x3a3c86; private marca!: Phaser.GameObjects.Image; private brujula!: Phaser.GameObjects.Image; private brujT = 0; private quieto = 0; private quitar: (() => void) | null = null; private cerca: Punto | null = null; private pasos = 0; private viva = false; protected total = 0; private luces: Phaser.GameObjects.Image[] = [];
  constructor(readonly mid: string) { super(mundo(mid).scene); }

  /** Dibuja el terreno y coloca los objetos. */
  protected abstract construir(): void;
  /** Hilo de la historia: debe poder retomarse según las banderas guardadas. */
  protected abstract historia(): Promise<void>;
  /** Punto inicial de Laura (en tiles). */
  protected abstract inicio(): [number, number];
  protected cadaCuadro(_dt: number): void { /* opcional */ }

  init(): void { this.m = mundo(this.mid); this.npcs = []; this.solidos = []; this.puntos = []; this.cosas = []; this.ocupada = 0; this.camara = null; this.cerca = null; this.quieto = 0; this.brujT = 0; this.vel = 84; this.osc = undefined; this.luces = []; this.total = 0; this.viva = true; }
  create(): void {
    liberarNpcs(this);
    this.construir();
    if (this.textures.exists('suelo')) this.textures.remove('suelo'); this.textures.addCanvas('suelo', this.ter.pintar()); this.add.image(0, 0, 'suelo').setOrigin(0).setDepth(-1000);
    this.bordes();
    this.ter.cuartos.forEach((q) => { const X = q.x * T, Y = q.y * T, W = q.w * T, H = q.h * T; this.solidos.push({ x: X - 8, y: Y - 8, w: W + 16, h: 52 }, { x: X - 16, y: Y, w: 18, h: H }, { x: X + W - 2, y: Y, w: 18, h: H }, { x: X, y: Y + H - 1, w: W, h: 16 }); });
    const pos = save.p.pos[this.mid], ini = this.inicio(), ok = pos && this.completo === false && !this.choca(pos[0], pos[1]); const [x, y] = ok ? pos : [ini[0] * T, ini[1] * T];
    this.laura = new Laura(this, x, y, this.m.outfit); if (!this.juan?.sprite?.active) this.juan = new Juan(this, x, y, this.m.outfit); dialogo.outfit = { laura: this.m.outfit, juan: this.m.outfit };
    this.marca = this.add.image(0, 0, texIcono(this, 'corazon')).setDepth(85000).setVisible(false); this.brujula = this.add.image(0, 0, texIcono(this, 'corazonDorado')).setDepth(85001).setVisible(false);
    if (this.oscuridad > 0) this.osc = this.add.rectangle(0, 0, 10, 10, this.tinte).setOrigin(0).setScrollFactor(0).setDepth(70000).setBlendMode(Phaser.BlendModes.MULTIPLY).setAlpha(this.oscuridad);
    this.particulas(); this.cameras.main.setBackgroundColor(this.fondo).setRoundPixels(true);
    const hud = elHud(); hud.mundo(this.m.nombre, 'corazon'); hud.cuenta(0, 0); hud.objetivo(''); hud.mostrar(true);
    this.quitar = input.apilar((a) => this.accion(a)); this.events.once('shutdown', () => { this.viva = false; this.quitar?.(); this.quitar = null; this.guardarPos(); elHud().mostrar(false); cine(false); this.juan = null as unknown as Juan; });
    save.p.mundo = this.mid; save.guardar(); audio.musica(this.m.cancion, this.tempo()); precargar(this.m.fotos); this.update(0, 0);
    void this.arrancar();
  }
  protected tempo(): number { return 1; }
  get completo(): boolean { return save.p.completados.includes(this.mid) && this.tiene('fin'); }
  get visitado(): boolean { return save.p.completados.includes(this.mid); }
  private async arrancar(): Promise<void> {
    const vis = this.tiene('visto'); this.ocupada++; await titulo(this.m.nombre, fechaTexto(this.m.fecha) + (this.m.lugar ? ' · ' + REL.lugares[this.m.lugar] : '')); if (!this.viva) return; this.ocupada--;
    if (!vis) { const t = (TXT as unknown as Record<string, { inicio: string[] }>)[this.mid].inicio; await this.decir('narra', t); this.marcar('visto'); }
    if (this.viva) await this.historia();
  }

  // ---- progreso ----
  tiene(b: string): boolean { return save.tiene(this.mid, b); }
  marcar(b: string): void { save.marcar(this.mid, b); elHud().refrescar(); }
  objetivo(t: string): void { elHud().objetivo(t); this.quieto = 0; }
  contar(prefijo: string, total: number, icono?: string): number { const n = save.p.banderas[this.mid]?.filter((b) => b.startsWith('p:' + prefijo)).length ?? 0; if (icono) elHud().mundo(this.m.nombre, icono); elHud().cuenta(n, total); elHud().refrescar(); return n; }
  async recuerdo(id: string): Promise<void> { this.ocupada++; await mostrarRecuerdo(id); this.ocupada--; elHud().refrescar(); }
  async decir(q: Hablante, t: string | string[]): Promise<void> { this.ocupada++; this.laura.moviendo = false; await dialogo.decir(q, t); this.ocupada--; }
  /** Bloquea el control mientras corre una escena guiada. */
  async escena(fn: () => Promise<void>, barras = true): Promise<void> { this.ocupada++; this.laura.moviendo = false; if (barras) cine(true); try { await fn(); } finally { this.ocupada--; if (barras) cine(false); } }
  espera(ms: number): Promise<void> { return new Promise((r) => this.time.delayedCall(ms, r)); }
  enfocar(x: number, y: number, ms = 900): Promise<void> { const c = this.cameras.main, d = (this.camara = { x: c.scrollX + c.width / 2, y: c.scrollY + c.height / 2 }); return new Promise((r) => this.tweens.add({ targets: d, x, y, duration: ms, ease: 'Sine.easeInOut', onComplete: () => r() })); }
  soltarCamara(): void { this.camara = null; }

  /** Entrega la recompensa, desbloquea el siguiente mundo y ofrece continuar. */
  async completar(): Promise<void> {
    const nuevo = !this.visitado; save.agregar('objetos', this.m.item.id); save.agregar('completados', this.mid); this.marcar('fin'); const i = MUNDOS.findIndex((x) => x.id === this.mid), sig = MUNDOS[i + 1];
    if (sig) save.agregar('desbloqueados', sig.id); elHud().refrescar(); this.laura.posar('fiesta'); this.juan.posar('fiesta'); this.lluvia('minicorazon', 26);
    this.ocupada++; await new Promise<void>((r) => premio(this.m.item.id, this.m.item.nombre, this.m.item.texto, [[sig ? 'Seguir nuestra historia' : 'Ir al mapa', () => { r(); if (nuevo) logro(this.m.logro); void irA(this, 'WorldMapScene', { foco: sig?.id ?? this.mid, nuevo: sig && nuevo }); }], ['Quedarme otro ratico', () => { r(); if (nuevo) logro(this.m.logro); }]]));
    this.ocupada--; this.laura.mirar('down'); this.juan.mirar('down'); this.libre();
  }
  /** Modo libre: el mundo ya fue completado. */
  libre(): void { this.objetivo('Explora con calma. Con el mapa puedes ir a otro recuerdo.'); elHud().cuenta(0, 0); this.juan.sigue = true; this.hablarJuan((TXT as unknown as Record<string, { despues: string[] }>)[this.mid].despues); }
  hablarJuan(t: string[], meta = false, luego?: () => void | Promise<void>): void {
    this.quitarPunto('juan'); const j = this.juan;
    this.punto('juan', 0, 0, 'Hablar con Juan', async () => { j.hacia(this.laura); this.laura.hacia(j); await this.decir('juan', t); j.corazones(3); audio.sfx('corazon'); if (luego) await luego(); }, { meta, r: 30, movil: j });
  }

  // ---- construcción ----
  ponerJuan(tx: number, ty: number, d: Dir = 'down', visible = true): void { this.juan = new Juan(this, tx * T, ty * T, this.m.outfit); this.juan.mirar(d).visible(visible); }
  prop(k: string, tx: number, ty: number, o: Opc = {}): Phaser.GameObjects.Image {
    const d = PROPS[k], x = Math.round(tx * T), y = Math.round(ty * T), im = this.add.image(x, y + 1, texProp(this, k, o.v ?? Math.floor((tx * 7 + ty * 13) % 5))).setOrigin(0.5, 1).setDepth(d.plano ? -500 : y + (o.z ?? 0)); if (o.escala) im.setScale(o.escala);
    if (d.s && o.solido !== false) { const r: Rect = { x: x - d.s[0] / 2, y: y - d.s[1], w: d.s[0], h: d.s[1] }; this.solidos.push(r); im.setData('solido', r); }
    if (d.luz) { const l = this.halo(x, y + d.luz[0], d.luz[1], d.luz[2]); im.setData('luz', l); }
    im.once('destroy', () => { const s = im.getData?.('solido') as Rect | undefined; if (s) s.on = false; }); return im;
  }
  quitarProp(im: Phaser.GameObjects.Image): void { const s = im.getData('solido') as Rect | undefined; if (s) s.on = false; (im.getData('luz') as Phaser.GameObjects.Image | undefined)?.destroy(); im.destroy(); }
  halo(x: number, y: number, r: number, c = 0xffd98a, a = 0.5): Phaser.GameObjects.Image { const l = this.add.image(x, y, texLuz(this)).setScale(r / 64).setTint(c).setAlpha(a).setBlendMode(Phaser.BlendModes.ADD).setDepth(70001); l.setData('a', a); this.luces.push(l); return l; }
  luz(nivel: number, ms = 900): void { if (this.osc) this.tweens.add({ targets: this.osc, alpha: nivel, duration: ms }); }
  /** Prolonga el suelo por fuera del mapa para que las pantallas altas no muestren un borde plano. */
  private bordes(): void {
    if (this.ter.cuartos.length) return; const W = this.ter.w * T, H = this.ter.h * T, M = 400;
    const franja = (s: Suelo, y: number) => { const k = 'borde:' + s; if (!this.textures.exists(k)) this.textures.addCanvas(k, new Terreno(16, 16, s).pintar()); this.add.tileSprite(-M, y, W + M * 2, M, k).setOrigin(0).setDepth(-1001); };
    if (this.bordeArriba) franja(this.ter.get(1, 0.5), -M); franja(this.ter.get(1, this.ter.h - 0.5), H);
  }
  protected bordeArriba = true;
  /** Riega objetos al azar sobre un tipo de suelo, lejos de caminos y de otros objetos. */
  regar(ks: string[], n: number, suelo: Suelo[], semilla: number, sep = 1.6, zona: [number, number, number, number] = [1, 3, this.ter.w - 1, this.ter.h - 0.5], evitar: [number, number, number][] = []): void {
    const r = rng(semilla), pts: [number, number][] = []; let k = 0;
    for (let i = 0; i < n * 14 && k < n; i++) {
      const x = zona[0] + r() * (zona[2] - zona[0]), y = zona[1] + r() * (zona[3] - zona[1]), kind = ks[Math.floor(r() * ks.length)], d = PROPS[kind], hw = (d.s?.[0] ?? 8) / 32 + 0.45;
      if ([[0, 0], [-hw, 0], [hw, 0], [0, -0.8], [0, 0.6]].some(([a, b]) => !suelo.includes(this.ter.get(x + a, y + b)))) continue;
      if (pts.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < sep) || evitar.some(([a, b, q]) => Math.hypot(a - x, b - y) < q)) continue;
      if (d.s && this.solidos.some((s) => x * T + d.s![0] / 2 + 12 > s.x && x * T - d.s![0] / 2 - 12 < s.x + s.w && y * T + 10 > s.y && y * T - d.s![1] - 14 < s.y + s.h)) continue;
      pts.push([x, y]); this.prop(kind, x, y, { v: Math.floor(r() * 9) }); k++;
    }
  }
  npc(tx: number, ty: number, n: number, tema: 'fiesta' | 'ciudad' | 'familia' = 'ciudad', d: Dir = 'down', frase?: string): NPC { const p = new NPC(this, tx * T, ty * T, n, tema, d); this.npcs.push(p); this.solidos.push({ x: p.x - 7, y: p.y - 7, w: 14, h: 8 }); if (frase) this.punto('npc' + n, p.x / T, p.y / T, 'Hablar', async () => { const a = p.dir; p.hacia(this.laura); await this.decir('narra', frase); p.mirar(a); }, { r: 26 }); return p; }
  punto(id: string, tx: number, ty: number, etq: string, fn: Punto['fn'], o: { r?: number; meta?: boolean; activo?: () => boolean; img?: Phaser.GameObjects.Image; movil?: Actor } = {}): Punto {
    const p = { id, x: tx * T, y: ty * T, r: o.r ?? 28, etq, fn, meta: o.meta, activo: o.activo ?? (() => true), img: o.img } as Punto; if (o.movil) { const a = o.movil; Object.defineProperty(p, 'x', { get: () => a.x }); Object.defineProperty(p, 'y', { get: () => a.y }); } this.puntos.push(p); return p;
  }
  quitarPunto(id: string): void { this.puntos = this.puntos.filter((p) => p.id !== id); if (this.cerca?.id === id) this.cerca = null; }
  /** Objeto que se recoge al tocarlo. No aparece si ya se tiene. */
  recoger(id: string, icono: string, tx: number, ty: number, fn: () => void | Promise<void>, meta = true): void {
    if (this.tiene('p:' + id)) return; const x = tx * T, y = ty * T, img = this.add.image(x, y - 8, texIcono(this, icono)).setDepth(y + 2), luz = this.halo(x, y - 8, 22, 0xfff0b0, 0.5);
    this.tweens.add({ targets: img, y: y - 13, yoyo: true, repeat: -1, duration: 800, ease: 'Sine.easeInOut' }); this.tweens.add({ targets: luz, alpha: 0.2, yoyo: true, repeat: -1, duration: 700 }); this.cosas.push({ id, x, y, img, luz, fn, meta });
  }
  /** Mensaje secreto escondido en un objeto. */
  secreto(i: number, k: string, tx: number, ty: number, etq = 'Mirar de cerca'): void {
    const n = SECRETOS[this.mid][i], im = this.prop(k, tx, ty), brillo = this.add.image(im.x + 5, im.y - 14, texParticula(this, 'chispa')).setDepth(im.depth + 1); this.tweens.add({ targets: brillo, alpha: 0, scale: 0.4, yoyo: true, repeat: -1, duration: 620 }); if (save.p.secretos.includes(n)) brillo.setVisible(false);
    this.punto('sec' + n, tx, ty, etq, async () => { const nuevo = save.secreto(n); brillo.setVisible(false); if (k === 'cofre') im.setTexture(texProp(this, 'cofreAbierto')); audio.sfx(k === 'cofre' ? 'cofre' : 'estrella'); this.brote(im.x, im.y - 10, 'chispa', 9); await this.decir('carta', '«' + TXT.secretos[n] + '»'); if (nuevo) { elHud().refrescar(); aviso('carta', 'Mensaje secreto', `Llevas ${save.p.secretos.length} de 25. Está guardado en el álbum.`, null); } });
  }

  // ---- efectos ----
  brote(x: number, y: number, k: 'chispa' | 'minicorazon' | 'petalo', n = 12): void { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, d = Phaser.Math.Between(14, 32), p = this.add.image(x, y, texParticula(this, k)).setDepth(80000); this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, alpha: 0, duration: Phaser.Math.Between(450, 900), ease: 'Quad.easeOut', onComplete: () => p.destroy() }); } }
  lluvia(k: 'minicorazon' | 'petalo' | 'chispa', n = 40): void { const c = this.cameras.main; for (let i = 0; i < n; i++) { const p = this.add.image(Phaser.Math.Between(0, c.width), -8, texParticula(this, k)).setScrollFactor(0).setDepth(82000); this.tweens.add({ targets: p, y: c.height + 10, x: p.x + Phaser.Math.Between(-40, 40), delay: Phaser.Math.Between(0, 1800), duration: Phaser.Math.Between(2200, 4200), onComplete: () => p.destroy() }); } }
  private particulas(): void {
    if (!this.clima || save.cfg.menosMovimiento) return; const k = this.clima, cam = this.cameras.main;
    const tex = k === 'petalos' ? 'petalo' : k === 'nieve' ? 'copo' : k === 'hojas' ? 'hoja' : 'chispa', n = k === 'nieve' ? 46 : k === 'luciernagas' ? 26 : k === 'polvo' ? 14 : 22; const W = () => cam.width + 20, H = () => cam.height + 20;
    const ps = Array.from({ length: n }, () => ({ o: this.add.image(0, 0, texParticula(this, tex)).setDepth(k === 'luciernagas' || k === 'polvo' ? 70002 : 60000), x: Math.random() * 900, y: Math.random() * 700, f: Math.random() * 9, v: 0.6 + Math.random() * 0.8 })); if (k === 'luciernagas') ps.forEach((p) => p.o.setTint(0xe6ff9a).setBlendMode(Phaser.BlendModes.ADD));
    this.events.on('update', (t: number, d: number) => { const s = d / 1000; for (const p of ps) { const u = t / 1000 + p.f; if (k === 'luciernagas' || k === 'polvo') { p.x += Math.sin(u * 0.7) * 12 * s; p.y += Math.cos(u * 0.9) * 10 * s - (k === 'polvo' ? 3 * s : 0); p.o.setAlpha((Math.sin(u * 2.1) + 1) * (k === 'polvo' ? 0.25 : 0.5)); } else { p.y += (k === 'nieve' ? 26 : 20) * p.v * s; p.x += (k === 'nieve' ? Math.sin(u) * 10 : 14 + Math.sin(u * 1.6) * 20) * s; p.o.setAngle(k === 'nieve' ? 0 : Math.round(Math.sin(u * 2) * 2) * 45); } const mx = (((p.x - cam.scrollX) % W()) + W()) % W(), my = (((p.y - cam.scrollY) % H()) + H()) % H(); p.o.setPosition(Math.round(cam.scrollX + mx - 10), Math.round(cam.scrollY + my - 10)); } });
  }

  // ---- control ----
  choca(x: number, y: number): boolean {
    const l = x - 6, r = x + 6, t = y - 6, b = y + 1; if (l < 4 || r > this.ter.w * T - 4 || t < 6 || b > this.ter.h * T - 3) return true;
    for (const [a, c] of [[l, t], [r, t], [l, b], [r, b]]) if (this.noPisa(this.ter.get(a / T, c / T))) return true;
    if (this.ter.pasos.some((p) => x > p.x * T - 4 && x < (p.x + p.w) * T + 4 && t > p.y * T && b < (p.y + p.h) * T)) return false;
    return this.solidos.some((s) => s.on !== false && l < s.x + s.w && r > s.x && t < s.y + s.h && b > s.y);
  }
  protected noPisa(s: Suelo): boolean { return s === 'agua' || s === 'mar' || s === 'vacio' || s === 'negro'; }
  private accion(a: Accion): void {
    if (this.ocupada) return;
    if (a === 'ok') { const p = this.cerca; if (p) { this.ocupada++; this.laura.moviendo = false; elHud().prompt(''); void Promise.resolve(p.fn()).finally(() => { this.ocupada--; }); } return; }
    if (a === 'mapa') { audio.sfx('pagina'); void irA(this, 'WorldMapScene', { foco: this.mid }); }
    else if (a === 'album') { this.ocupada++; audio.sfx('pagina'); abrirAlbum(() => this.ocupada--); }
    else if (a === 'pausa') { this.ocupada++; this.guardarPos(); audio.sfx('atras'); pausa({ cerrar: () => this.ocupada--, mapa: () => void irA(this, 'WorldMapScene', { foco: this.mid }), menu: () => void irA(this, 'MainMenuScene') }); }
    else if (a === 'pista') this.darPista();
  }
  metas(): { x: number; y: number }[] { return [...this.cosas.filter((c) => c.meta), ...this.puntos.filter((p) => p.meta && p.activo())]; }
  private masCerca<Q extends { x: number; y: number }>(l: Q[]): Q | undefined { return l.slice().sort((a, b) => Math.hypot(a.x - this.laura.x, a.y - this.laura.y) - Math.hypot(b.x - this.laura.x, b.y - this.laura.y))[0]; }
  darPista(): void { if (this.masCerca(this.metas())) { this.brujT = 7; this.quieto = 0; audio.sfx('estrella'); } else audio.sfx('atras'); }
  private guardarPos(): void { if (this.laura && !this.ocupada) { save.p.pos[this.mid] = [Math.round(this.laura.x), Math.round(this.laura.y)]; } save.guardar(); }
  protected mover(dt: number): void {
    const e = input.eje(), L = this.laura; L.moviendo = false; if (!e.x && !e.y) return;
    const paso = this.vel * dt, nx = L.x + e.x * paso, ny = L.y + e.y * paso; let bx = false, by = false;
    if (e.x && !this.choca(nx, L.y)) L.x = nx; else bx = !!e.x; if (e.y && !this.choca(L.x, ny)) L.y = ny; else by = !!e.y;
    // desliza alrededor de las esquinas
    if (bx && Math.abs(e.y) < 0.3) for (const s of [-1, 1]) if (!this.choca(nx, L.y + s * 7) && !this.choca(L.x, L.y + s * paso * 0.7)) { L.y += s * paso * 0.7; break; }
    if (by && Math.abs(e.x) < 0.3) for (const s of [-1, 1]) if (!this.choca(L.x + s * 7, ny) && !this.choca(L.x + s * paso * 0.7, L.y)) { L.x += s * paso * 0.7; break; }
    L.pose = ''; L.dir = Math.abs(e.x) > Math.abs(e.y) ? (e.x > 0 ? 'right' : 'left') : e.y > 0 ? 'down' : 'up'; L.moviendo = true;
    this.pasos += dt; if (this.pasos > 0.3) { this.pasos = 0; audio.sfx('paso'); }
  }
  update(t: number, d: number): void {
    const dt = Math.min(0.05, d / 1000), L = this.laura; if (!L) return;
    if (!this.ocupada) { this.mover(dt); for (let i = this.cosas.length - 1; i >= 0; i--) { const c = this.cosas[i]; if (Math.hypot(c.x - L.x, c.y - 4 - L.y) < 17) { this.cosas.splice(i, 1); this.tweens.killTweensOf([c.img, c.luz]); c.luz.destroy(); this.tweens.add({ targets: c.img, y: c.y - 38, alpha: 0, duration: 650, onComplete: () => c.img.destroy() }); this.brote(c.x, c.y - 10, 'chispa'); audio.sfx('corazon'); this.marcar('p:' + c.id); this.quieto = 0; this.ocupada++; L.moviendo = false; void Promise.resolve(c.fn()).finally(() => { this.ocupada--; }); break; } } }
    this.cadaCuadro(dt); this.juan.acompanar(L, dt, this.vel); L.act(d); this.juan.act(d); this.npcs.forEach((n) => n.act(d));
    // interacción más cercana
    let mejor: Punto | null = null, md = 1e9; if (!this.ocupada) for (const p of this.puntos) { if (!p.activo()) continue; const q = Math.hypot(p.x - L.x, (p.y - L.y) * 1.1); if (q < p.r && q - (p.meta ? 6 : 0) < md) { md = q - (p.meta ? 6 : 0); mejor = p; } }
    this.cerca = mejor; elHud().prompt(mejor?.etq ?? ''); this.marca.setVisible(!!mejor); if (mejor) this.marca.setPosition(Math.round(mejor.x), Math.round(mejor.y - (mejor.id === 'juan' ? 54 : mejor.img ? mejor.img.height + 8 : 34) + Math.sin(t / 180) * 2));
    // pista: un corazón dorado señala el camino
    if (!this.ocupada) { this.quieto += dt; if (this.quieto > 45) this.darPista(); } const g = this.brujT > 0 ? this.masCerca(this.metas()) : undefined; this.brujT -= dt; this.brujula.setVisible(!!g && !this.ocupada); if (g) { const a = Math.atan2(g.y - L.y, g.x - L.x), r = Math.min(34 + Math.sin(t / 160) * 4, Math.hypot(g.x - L.x, g.y - L.y)); this.brujula.setPosition(Math.round(L.x + Math.cos(a) * r), Math.round(L.y - 18 + Math.sin(a) * r)); }
    // cámara
    const c = this.cameras.main, W = this.ter.w * T, H = this.ter.h * T, f = this.camara ?? { x: L.x, y: L.y - 16 }; const cx = c.width >= W ? (W - c.width) / 2 : Phaser.Math.Clamp(f.x - c.width / 2, 0, W - c.width), cy = c.height >= H ? (H - c.height) / 2 : Phaser.Math.Clamp(f.y - c.height / 2, 0, H - c.height); c.setScroll(Math.round(cx), Math.round(cy)); this.osc?.setSize(c.width + 2, c.height + 2);
    const pul = 1 + Math.sin(t / 420) * 0.05; for (const l of this.luces) if (l.active && !this.tweens.isTweening(l)) l.setAlpha((l.getData('a') as number) * pul);
  }
}
