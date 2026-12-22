import { h, ico, capa, boton } from './dom'; import { RECUERDOS, LOGROS, MUNDOS, TXT, fechaTexto } from '../data'; import { save } from '../systems/SaveManager'; import { foto } from '../systems/MemoryManager'; import { audio } from '../systems/AudioManager';
type Pest = 'fotos' | 'secretos' | 'objetos' | 'logros';

/** Libro de recuerdos: fotos, mensajes secretos, objetos y logros. */
export function abrirAlbum(alCerrar?: () => void, inicial: Pest = 'fotos'): void {
  const cuerpo = h('div.acuerpo.desliza'), pct = h('span.apct'); let pest = inicial;
  const tabs = (([['fotos', 'camara', 'Fotos'], ['secretos', 'carta', 'Mensajes'], ['objetos', 'corazonDorado', 'Tesoros'], ['logros', 'medalla', 'Logros']]) as [Pest, string, string][]).map(([p, i, t]) => { const b = boton([ico(i, 24), h('span', {}, t)], () => { pest = p; pinta(); }, '.tab'); b.dataset.p = p; return b; });
  const cerrar = () => { audio.sfx('atras'); c.cerrar(); alCerrar?.(); };
  const tarjeta = (si: boolean, ic: string, t: string, d: string) => h('div.tarj' + (si ? '' : '.no'), {}, ico(si ? ic : 'candado', 40), h('div', {}, h('b', {}, si ? t : 'Por descubrir'), h('p', {}, si ? d : 'Sigue explorando nuestra historia.')));
  const pinta = () => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === pest))); cuerpo.scrollTop = 0; cuerpo.className = 'acuerpo desliza ' + pest;
    if (pest === 'fotos') {
      pct.textContent = `${save.p.recuerdos.length} de ${RECUERDOS.length} recuerdos · ${Math.round((save.p.recuerdos.length / RECUERDOS.length) * 100)}%`;
      cuerpo.replaceChildren(...RECUERDOS.map((r, i) => { if (!save.p.recuerdos.includes(r.id)) return h('div.lam.cerrada', { 'aria-label': 'Recuerdo pendiente' }, h('div.lhueco', {}, ico('corazonGris', 48)), h('b', {}, `Recuerdo ${i + 1}`), h('small', {}, 'Aún no lo hemos encontrado')); const b = h<'button'>('button.lam', { type: 'button' }, foto(r.id), h('b', {}, r.titulo), h('small', {}, fechaTexto(r.fecha) || '♥')); b.style.setProperty('--g', ((i * 37) % 5) - 2 + 'deg'); b.addEventListener('click', () => ver(r.id)); return b; }));
    } else if (pest === 'secretos') {
      pct.textContent = `${save.p.secretos.length} de ${TXT.secretos.length} mensajes secretos`;
      cuerpo.replaceChildren(...TXT.secretos.map((t, i) => save.p.secretos.includes(i) ? h('div.nota', {}, h('i', {}, `N.º ${i + 1}`), h('p', {}, '«' + t + '»')) : h('div.nota.no', {}, h('i', {}, `N.º ${i + 1}`), h('p', {}, 'Un mensaje escondido te espera…'))));
    } else if (pest === 'objetos') { pct.textContent = `${save.p.objetos.length} de ${MUNDOS.length} tesoros`; cuerpo.replaceChildren(...MUNDOS.map((m) => tarjeta(save.p.objetos.includes(m.item.id), m.item.id, m.item.nombre, m.item.texto))); }
    else { pct.textContent = `${save.p.logros.length} de ${LOGROS.length} logros`; cuerpo.replaceChildren(...LOGROS.map((l) => tarjeta(save.p.logros.includes(l.id), l.icono, l.nombre, l.texto))); }
  };
  const ver = (id: string) => {
    const L = RECUERDOS.filter((r) => save.p.recuerdos.includes(r.id)); let i = L.findIndex((r) => r.id === id);
    const cont = h('div.rcaja'); const muestra = () => { const r = L[i], f = fechaTexto(r.fecha); cont.replaceChildren(foto(r.id), h('div.rinfo', {}, h('small', {}, `${i + 1} de ${L.length}`), h('h2', {}, r.titulo), f && h('div.rfecha', {}, f), h('div.rtodo.desliza', {}, ...r.mensajes.map((m) => h('p', {}, '«' + m + '»'))), h('div.rbot', {}, L.length > 1 && boton('Anterior', () => ir(-1)), boton('Volver al álbum', () => v.cerrar()), L.length > 1 && boton('Siguiente', () => ir(1))))); };
    const ir = (d: number) => { i = (i + d + L.length) % L.length; audio.sfx('pagina'); muestra(); (cont.querySelectorAll('.btn')[d < 0 ? 0 : 2] as HTMLElement)?.focus(); };
    muestra(); const v = capa('.recuerdo', [cont], { atras: () => v.cerrar(), etiqueta: 'Fotografía ampliada' }); (cont.querySelectorAll('.btn')[L.length > 1 ? 1 : 0] as HTMLElement).focus();
  };
  const c = capa('.album', [h('div.libro', {}, h('header', {}, h('h2', {}, 'Álbum de recuerdos'), pct, boton('Cerrar', cerrar, '.cerrar')), h('nav', {}, ...tabs), cuerpo)], { atras: cerrar, etiqueta: 'Álbum de recuerdos' });
  pinta(); tabs[0].focus({ preventScroll: true });
}
