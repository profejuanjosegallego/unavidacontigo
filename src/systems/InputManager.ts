export type Accion = 'ok' | 'atras' | 'mapa' | 'album' | 'pausa' | 'arriba' | 'abajo' | 'izq' | 'der' | 'pista';
type Manejador = (a: Accion) => boolean | void;
const TECLAS: Record<string, Accion> = { KeyE: 'ok', Space: 'ok', Enter: 'ok', KeyM: 'mapa', KeyR: 'album', Escape: 'pausa', KeyH: 'pista', ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo', ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der' };

/** Teclado, joystick virtual y botones táctiles en un solo lugar. La capa superior de la pila recibe primero las acciones. */
export class InputManager {
  private pila: Manejador[] = []; private abajo = new Set<Accion>(); palanca = { x: 0, y: 0 }; tactil = false;
  constructor() {
    window.addEventListener('keydown', (e) => {
      const a = TECLAS[e.code]; if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null, boton = el?.tagName === 'BUTTON', rango = el?.tagName === 'INPUT';
      if (rango && (a !== 'pausa')) return;
      if (boton && (e.code === 'Enter' || e.code === 'Space')) { if (e.repeat) e.preventDefault(); return; }
      e.preventDefault(); if (!e.repeat) this.emitir(a); this.abajo.add(a);
    });
    window.addEventListener('keyup', (e) => { const a = TECLAS[e.code]; if (a) this.abajo.delete(a); });
    window.addEventListener('blur', () => this.soltar());
    window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.tactil = true; document.body.classList.toggle('tactil', this.tactil || matchMedia('(pointer: coarse)').matches); }, true);
    if (matchMedia('(pointer: coarse)').matches) { this.tactil = true; document.body.classList.add('tactil'); }
  }
  soltar(): void { this.abajo.clear(); this.palanca.x = this.palanca.y = 0; }
  apilar(m: Manejador): () => void { this.pila.push(m); this.soltar(); return () => { const i = this.pila.indexOf(m); if (i >= 0) this.pila.splice(i, 1); this.soltar(); }; }
  emitir(a: Accion): void { for (let i = this.pila.length - 1; i >= 0; i--) if (this.pila[i](a) !== false) return; }
  eje(): { x: number; y: number } {
    let x = this.palanca.x, y = this.palanca.y; const d = (a: Accion) => (this.abajo.has(a) ? 1 : 0);
    x += d('der') - d('izq'); y += d('abajo') - d('arriba'); const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y };
  }
}
export const input = new InputManager();
