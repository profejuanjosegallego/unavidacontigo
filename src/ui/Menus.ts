import { h, ico, capa, boton } from './dom'; import { save } from '../systems/SaveManager'; import { audio } from '../systems/AudioManager'; import { abrirAlbum } from './Album';

export function ajustes(alCerrar?: () => void): void {
  const a = save.cfg.audio, guarda = () => { audio.aj = a; audio.aplicar(); save.guardarCfg(); };
  const rango = (t: string, k: 'general' | 'musica' | 'efectos') => { const v = h('output', {}, Math.round(a[k] * 100) + '%'), i = h<'input'>('input', { type: 'range', min: '0', max: '100', step: '5', value: String(Math.round(a[k] * 100)) }); i.addEventListener('input', () => { a[k] = +i.value / 100; v.textContent = i.value + '%'; guarda(); }); i.addEventListener('change', () => audio.sfx('corazon')); return h('label.aj', {}, h('span', {}, t), i, v); };
  const inter = (t: string, lee: () => boolean, pon: (b: boolean) => void) => { const b = boton('', () => { pon(!lee()); guarda(); pinta(); }, '.inter'), pinta = () => { b.textContent = lee() ? 'Sí' : 'No'; b.setAttribute('aria-pressed', String(lee())); }; b.setAttribute('aria-label', t); pinta(); return h('div.aj', {}, h('span', {}, t), b); };
  const cerrar = () => { audio.sfx('atras'); c.cerrar(); alCerrar?.(); };
  const c = capa('.panel', [h('div.marco', {}, h('h2', {}, 'Configuración'), rango('Volumen general', 'general'), rango('Música', 'musica'), rango('Efectos', 'efectos'), inter('Silencio', () => a.mudo, (b) => (a.mudo = b)), inter('Texto más rápido', () => save.cfg.textoRapido, (b) => (save.cfg.textoRapido = b)), inter('Mostrar el texto completo', () => save.cfg.sinAnimTexto, (b) => (save.cfg.sinAnimTexto = b)), inter('Reducir movimiento', () => save.cfg.menosMovimiento, (b) => (save.cfg.menosMovimiento = b)), boton('Listo', cerrar, '.pri'))], { atras: cerrar, etiqueta: 'Configuración' });
  c.el.querySelector('input')!.focus({ preventScroll: true });
}

export function confirmar(titulo: string, texto: string, si: string, no = 'Mejor no'): Promise<boolean> {
  return new Promise((r) => { const f = (b: boolean) => { c.cerrar(); r(b); }; const c = capa('.panel', [h('div.marco', {}, h('h2', {}, titulo), h('p', {}, texto), boton(no, () => f(false), '.pri'), boton(si, () => f(true)))], { atras: () => f(false), etiqueta: titulo }); c.el.querySelector('button')!.focus(); });
}

export function pausa(op: { mapa: () => void; menu: () => void; cerrar: () => void }): void {
  const cerrar = () => { c.cerrar(); op.cerrar(); };
  const c = capa('.panel', [h('div.marco', {}, h('h2', {}, 'Un respiro'), h('p.suave', {}, ico('corazon', 20), ' Todo queda guardado. Aquí te espero.'), boton('Seguir jugando', cerrar, '.pri'), boton('Ir al mapa', () => { cerrar(); op.mapa(); }), boton('Álbum de recuerdos', () => abrirAlbum()), boton('Configuración', () => ajustes()), boton('Cómo se juega', ayuda), boton('Volver al inicio', () => { cerrar(); op.menu(); }), h('p.suena', {}, 'Suena: ' + (audio.titulo || 'silencio')))], { atras: cerrar, etiqueta: 'Pausa' });
  c.el.querySelector('button')!.focus();
}

export function ayuda(): void {
  const f = (k: string, t: string) => h('div.aj', {}, h('kbd', {}, k), h('span', {}, t));
  const c = capa('.panel', [h('div.marco', {}, h('h2', {}, 'Cómo se juega'), ...(document.body.classList.contains('tactil') ? [f('Palanca', 'Caminar'), f('Corazón', 'Hablar, abrir y seguir'), f('Libro', 'Álbum de recuerdos'), f('Mapa', 'Viajar entre mundos'), f('Bombillo', 'Pedir una pista')] : [f('WASD / flechas', 'Caminar'), f('E / espacio', 'Hablar, abrir y seguir'), f('R', 'Álbum de recuerdos'), f('M', 'Mapa'), f('H', 'Pedir una pista'), f('Esc', 'Pausa')]), h('p.suave', {}, 'No hay forma de perder. Tómate tu tiempo, mi amor.'), boton('Entendido', () => c.cerrar(), '.pri'))], { atras: () => c.cerrar(), etiqueta: 'Cómo se juega' }); c.el.querySelector('button')!.focus();
}

/** Presentación del objeto especial al completar un mundo. */
export function premio(icono: string, nombre: string, texto: string, opciones: [string, () => void][]): void {
  audio.sfx('premio'); const c = capa('.panel.premio', [h('div.marco', {}, h('div.rayos', {}, ico(icono, 112)), h('small', {}, 'Tesoro encontrado'), h('h2', {}, nombre), h('p', {}, texto), ...opciones.map(([t, f], i) => boton(t, () => { c.cerrar(); f(); }, i ? '' : '.pri')))], { atras: () => { c.cerrar(); opciones[opciones.length - 1][1](); }, etiqueta: nombre }); c.el.querySelector('button')!.focus();
}
export function codigo(titulo: string, src: string, mensaje: string): Promise<void> {
  return new Promise((r) => { const f = () => { c.cerrar(); r(); }; const pre = h('pre'); src.split('\n').forEach((l, i) => { pre.append(h('i', {}, String(i + 1).padStart(2) + '  ')); l.split(/(\bwhile\b|\bconst\b|"[^"]*"|\bLaura\b|\bInfinity\b)/).forEach((t) => pre.append(h(/^(while|const)$/.test(t) ? 'span.kw' : /^"|Laura|Infinity/.test(t) ? 'span.st' : 'span', {}, t))); pre.append('\n'); }); const c = capa('.panel', [h('div.editor', {}, h('div.ebar', {}, h('b', {}, titulo)), pre, h('p', {}, '«' + mensaje + '»'), boton('Guardar en el corazón', f, '.pri'))], { atras: f, etiqueta: titulo }); c.el.querySelector('button')!.focus(); });
}
