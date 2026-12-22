import { type Page, expect } from '@playwright/test'; import { readFileSync } from 'fs';
export const MUNDOS = JSON.parse(readFileSync('src/data/worlds.json', 'utf8')) as { id: string; scene: string; fotos: string[]; logro: string; item: { id: string } }[];
/** Registra errores de consola, excepciones y recursos rotos. */
export function vigilar(p: Page): string[] { const e: string[] = []; p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /faltante|No se pudo|interrumpida/.test(m.text()))) e.push(m.text()); }); p.on('pageerror', (x) => e.push('EXC ' + x.message + (x.stack?.split('\n')[1] ?? ''))); p.on('response', (r) => { if (r.status() >= 400) e.push(r.status() + ' ' + r.url()); }); return e; }
/** Acelera temporizadores y animaciones para recorrer la lógica completa en poco tiempo. */
export async function rapido(p: Page, k = 8): Promise<void> { await p.addInitScript((k) => { const st = window.setTimeout.bind(window); (window as any).setTimeout = (f: any, t = 0, ...a: any[]) => st(f, t / k, ...a); (window as any).__k = k; }, k); }
export async function partida(p: Page, d: object, cfg: object = { sinAnimTexto: true }): Promise<void> { await p.addInitScript(([d, c]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', '1'); localStorage.setItem('laura-y-juan:partida', JSON.stringify(d)); localStorage.setItem('laura-y-juan:config', JSON.stringify(c)); }, [d, cfg]); }
export async function abrir(p: Page): Promise<void> { await p.goto('./?prueba'); await p.waitForFunction(() => (window as any).__lj?.juego.scene.isActive('MainMenuScene')); }
export async function escena(p: Page, s: string): Promise<void> { await p.evaluate((s) => { const g = (window as any).__lj.juego; g.scene.getScenes(true).forEach((x: any) => g.scene.stop(x.scene.key)); g.scene.start(s); }, s); await p.waitForFunction((s) => (window as any).__lj.juego.scene.isActive(s) && ((window as any).__lj.juego.scene.getScene(s).laura || s === 'SunsetScene' || s === 'WorldMapScene'), s); }
/** Juega solo: se acerca a cada meta pendiente, interactúa y avanza diálogos y ventanas. */
export async function jugar(p: Page, s: string, hasta: () => Promise<boolean>, ms = 95_000): Promise<void> {
  const t0 = Date.now();
  while (!(await hasta())) {
    if (Date.now() - t0 > ms) throw new Error('Sin terminar: ' + JSON.stringify(await p.evaluate((s) => { const x = (window as any).__lj.juego.scene.getScene(s); return { ocupada: x.ocupada, metas: x.metas?.().map((m: any) => m.id), b: (window as any).__lj.save.p.banderas[x.mid], obj: document.querySelector('.hobjt')?.textContent, capas: [...document.querySelectorAll('.capa')].map((c) => c.className) }; }, s)));
    await p.evaluate((s) => {
      const L = (window as any).__lj, k = (window as any).__k ?? 1, x = L.juego.scene.getScene(s); if (!x?.sys.isActive()) return; x.time.timeScale = k; x.tweens.timeScale = k;
      const c = [...document.querySelectorAll<HTMLElement>('.capa')].filter((e) => e.style.pointerEvents !== 'none').pop();
      if (c) {
        if (c.classList.contains('destello')) return; const cielo = c.querySelector('.cielo'); if (cielo) { cielo.querySelector<HTMLElement>('.astro:not(.on)')?.click(); return; }
        if (c.querySelector('.pantalla')) { L.input.palanca.x = Math.sin(performance.now() / 420); return; }
        const pz = [...c.querySelectorAll<HTMLButtonElement>('.pieza')]; if (pz.length) { const o = ['25', '03', '2024', 'Caldo', 'Fideos', 'Carne', 'Huevo', 'Cebollín']; o.map((t) => pz.find((b) => b.textContent === t && !b.disabled)).find(Boolean)?.click(); return; }
        const b = [...c.querySelectorAll<HTMLButtonElement>('.btn:not(:disabled)')]; (b.find((q) => q.classList.contains('pri')) ?? b[0])?.click(); return;
      }
      if (document.querySelector('.dialogo')) { L.input.emitir('ok'); return; } if (x.ocupada) return;
      if (x.pasillo) { L.input.palanca.y = -1; x.laura.y -= 6; return; } if (x.corre) { x.laura.x += 40; return; } L.input.palanca.x = L.input.palanca.y = 0; if (x.mid === 'futuro' && x.etapa < 8) { x.laura.x += 30; return; }
      const m = x.metas?.()[0]; if (!m) return; const q = Math.hypot(m.x - x.laura.x, m.y - x.laura.y); if (q > 14) { const A = x.alcanzable; let o = [m.x, m.y + 4], md = 1e9; for (let r = 0; r < 44; r += 4) for (let a = 0; a < 16; a++) { const X = m.x + Math.cos(a / 2.546) * r, Y = m.y + Math.sin(a / 2.546) * r; if (!x.choca(X, Y) && r < md && (!A || true)) { md = r; o = [X, Y]; } } if (Math.hypot(o[0] - x.laura.x, o[1] - x.laura.y) > 3) { x.laura.x = o[0]; x.laura.y = o[1]; x.juan.x = m.id === 'juan' ? x.juan.x : x.laura.x; return; } } L.input.emitir('ok');
    }, s);
    await p.waitForTimeout(60);
  }
}
export { expect };
