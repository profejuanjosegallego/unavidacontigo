import { h, ico, raiz } from './dom'; import { input, type Accion } from '../systems/InputManager'; import { save } from '../systems/SaveManager'; import { audio } from '../systems/AudioManager'; import { RECUERDOS } from '../data';

const bot = (a: Accion, icono: string, etq: string, tecla: string) => { const b = h<'button'>('button.hbtn', { type: 'button', title: `${etq} (${tecla})`, 'aria-label': etq }, ico(icono, 24)); b.addEventListener('click', () => { b.blur(); audio.desbloquear(); input.emitir(a); }); return b; };

export class Hud {
  private el: HTMLElement; private nom = h('b.hnom'); private cor = h('span'); private rec = h('span'); private bar = h('i'); private pct = h('span.hpct'); private obj = h('span'); private corW: HTMLElement; private corI = h('span'); private accion: HTMLButtonElement; private prom = h('div.promt'); private banda: HTMLElement;
  constructor() {
    this.corW = h('span.hdat', { title: 'Encontrados en este mundo' }, this.corI, this.cor);
    this.accion = h<'button'>('button#accion', { type: 'button', 'aria-label': 'Interactuar' }, ico('corazon', 40));
    this.accion.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.desbloquear(); input.emitir('ok'); });
    this.banda = h('div.hobj', {}, h('span.hobjt', {}, this.obj), bot('pista', 'pista', 'Pista', 'H'));
    const zona = h('div#zona', { 'aria-hidden': 'true' }, h('div#palanca', {}, h('i')));
    this.el = h('div#hud', {}, h('div.htop', {}, h('div.hizq', {}, this.nom, h('div.hfila', {}, this.corW, h('span.hdat', { title: 'Recuerdos en el álbum' }, ico('camara', 20), this.rec), h('span.hbar', {}, this.bar), this.pct)), h('div.hder', {}, bot('album', 'libro', 'Álbum de recuerdos', 'R'), bot('mapa', 'mapa', 'Mapa', 'M'), bot('pausa', 'pausa', 'Pausa', 'Esc'))), this.prom, this.banda, zona, this.accion);
    raiz().append(this.el); this.joystick(zona); this.mostrar(false);
  }
  private joystick(z: HTMLElement): void {
    const base = z.firstElementChild as HTMLElement, pomo = base.firstElementChild as HTMLElement; let id = -1, cx = 0, cy = 0;
    const mover = (e: PointerEvent) => { const R = base.offsetWidth * 0.4; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } pomo.style.transform = `translate(${x * R}px,${y * R}px)`; const q = Math.min(1, m); input.palanca.x = q < 0.22 ? 0 : x; input.palanca.y = q < 0.22 ? 0 : y; };
    const fin = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; input.palanca.x = input.palanca.y = 0; pomo.style.transform = ''; base.style.transform = ''; };
    z.addEventListener('pointerdown', (e) => { if (id >= 0) return; e.preventDefault(); audio.desbloquear(); id = e.pointerId; try { z.setPointerCapture(id); } catch { /* sin captura */ } base.style.transform = ''; const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; const dx = e.clientX - cx, dy = e.clientY - cy; if (Math.hypot(dx, dy) > r.width * 0.55) { base.style.transform = `translate(${dx}px,${dy}px)`; cx = e.clientX; cy = e.clientY; } mover(e); });
    z.addEventListener('pointermove', (e) => { if (e.pointerId === id) mover(e); }); z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
  }
  /** En el mapa general solo se ven la palanca y el botón de entrar. */
  mostrar(si: boolean, mapa = false): void { this.el.classList.toggle('ver', si); this.el.classList.toggle('general', mapa); if (!si) this.prompt(''); }
  mundo(nombre: string, icono: string): void { this.nom.textContent = nombre; this.corI.replaceChildren(ico(icono, 20)); this.refrescar(); }
  cuenta(n: number, total: number): void { this.corW.style.display = total ? '' : 'none'; this.cor.textContent = `${n}/${total}`; }
  objetivo(t: string): void { if (this.obj.textContent === t) return; this.obj.textContent = t; this.banda.classList.remove('nuevo'); void this.banda.offsetWidth; this.banda.classList.add('nuevo'); }
  refrescar(): void { this.rec.textContent = `${save.p.recuerdos.length}/${RECUERDOS.length}`; const t = save.total(); this.bar.style.width = t + '%'; this.pct.textContent = t + '%'; }
  prompt(t: string): void { if (this.prom.dataset.t === t) return; this.prom.dataset.t = t; this.prom.replaceChildren(...(t ? [h('kbd', {}, 'E'), t] : [])); this.prom.classList.toggle('ver', !!t); this.accion.classList.toggle('lista', !!t); }
}
let hud: Hud | undefined;
export const elHud = (): Hud => (hud ??= new Hud());
