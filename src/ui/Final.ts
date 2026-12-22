import { h, ico, capa, boton, raiz, espera } from './dom'; import { TXT, RECUERDOS } from '../data'; import { audio } from '../systems/AudioManager'; import { save } from '../systems/SaveManager'; import { foto } from '../systems/MemoryManager';

export function carta(): Promise<void> {
  return new Promise((fin) => {
    const ps = TXT.carta.map((t, i) => h('p' + (i === 0 ? '.salu' : i > TXT.carta.length - 4 ? '.firma' : ''), {}, t)), hoja = h('div.hoja.desliza', { tabIndex: 0 }, ico('corazon', 40), ...ps);
    const c = capa('.cartaf', [hoja, h('div.cbot', {}, boton('Terminé de leer, mi amor', () => { c.cerrar(); fin(); }, '.pri'))], { ok: () => { if (hoja.scrollTop + hoja.clientHeight < hoja.scrollHeight - 12) hoja.scrollBy({ top: hoja.clientHeight * 0.7, behavior: 'smooth' }); else { c.cerrar(); fin(); } }, etiqueta: 'Carta de Juan para Laura' });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ver'); io!.unobserve(e.target); } }), { root: hoja, threshold: 0.1 }) : null; ps.forEach((p) => (io ? io.observe(p) : p.classList.add('ver'))); hoja.focus({ preventScroll: true });
  });
}
export function pregunta(): Promise<void> {
  return new Promise((fin) => { const f = () => { c.cerrar(); fin(); }; const c = capa('.panel.claro', [h('div.marco', {}, h('div.rayos', {}, ico('eterno', 96)), h('h2', {}, '¿Volverías a elegirme?'), boton('Sí, en esta vida', f, '.pri'), boton('Sí, en todas las vidas', f, '.pri'))], { etiqueta: '¿Volverías a elegirme?' }); c.el.querySelector('button')!.focus(); });
}
export async function textoCentral(t: string, ms: number, cls = ''): Promise<void> { const e = h('div.central' + cls, {}, t); raiz().append(e); await espera(40); e.classList.add('ver'); await espera(ms); e.classList.remove('ver'); await espera(900); e.remove(); }
export function continuara(op: { mapa: () => void; album: () => void; creditos: () => void }): { cerrar: () => void } {
  const fila = (a: string, b: string) => h('div.efila', {}, h('span', {}, a), h('b', {}, b));
  const c = capa('.panel.claro', [h('div.marco.ancho', {}, fila('Recuerdos desbloqueados', save.p.recuerdos.length === RECUERDOS.length ? 'todos' : `${save.p.recuerdos.length} de ${RECUERDOS.length}`), fila('Amor acumulado', 'infinito'), fila('Aventuras pendientes', 'toda una vida'), fila('Estado de nuestra historia', 'continuará'), h('h1.conti', {}, 'CONTINUARÁ…'), h('p', {}, '«Porque nuestra historia todavía tiene muchos niveles por descubrir.»'), h('div.filab', {}, boton('Ver los créditos', op.creditos, '.pri'), boton('Volver al mapa', op.mapa), boton('Álbum de recuerdos', op.album)))], { etiqueta: 'Continuará' }); c.el.querySelector('button')!.focus(); return c;
}
export function creditos(salir: () => void): void {
  const fotos = RECUERDOS.filter((r) => save.p.recuerdos.includes(r.id)), it: HTMLElement[] = [h('h1', {}, 'LAURA & JUAN'), h('h2', {}, 'UNA VIDA CONTIGO')]; let k = 0;
  const pon = () => { const r = fotos[k++]; if (r) it.push(h('div.cfoto', {}, foto(r.id), h('small', {}, r.titulo))); };
  TXT.creditos.forEach(([a, b]) => { it.push(h('div.cred', {}, a && h('small', {}, a), h('p', {}, b))); pon(); }); while (k < fotos.length) pon();
  it.push(h('p.cfin', {}, '«Programado por Juan, inspirado por Laura y construido con amor.»'), ico('corazon', 64));
  const rollo = h('div.rollo', {}, ...it), fuera = () => { vivo = false; audio.sfx('atras'); c.cerrar(); salir(); }; const caja = h('div.cventana.desliza', {}, rollo); const c = capa('.creditos', [caja, boton('Volver', fuera, '.cerrar')], { atras: fuera, etiqueta: 'Créditos' });
  let vivo = true, y = 0, ant = performance.now(), quieto = 0; const pausa = () => (quieto = performance.now() + 2500); ['wheel', 'pointerdown', 'touchmove'].forEach((e) => caja.addEventListener(e, pausa, { passive: true }));
  const anda = (t: number) => { if (!vivo) return; const d = Math.min(60, t - ant); ant = t; if (t > quieto) { y = Math.max(y, 0) + d * 0.036; if (Math.abs(caja.scrollTop - y) > 4) y = caja.scrollTop; caja.scrollTop = y; } else y = caja.scrollTop; requestAnimationFrame(anda); }; requestAnimationFrame(anda);
}
