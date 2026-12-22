import { recuerdo, rutaFoto, fechaTexto, RECUERDOS } from '../data'; import { save } from './SaveManager'; import { audio } from './AudioManager'; import { logro } from './AchievementManager'; import { escribir } from './DialogueManager'; import { h, ico, capa, boton, espera } from '../ui/dom';

const faltantes = new Set<string>();
/** Fotografía real, completa y sin deformar; si no carga, un marco pixelado con mensaje. */
export function foto(id: string, cls = ''): HTMLElement {
  const r = recuerdo(id), marco = h('figure.foto' + cls), img = h<'img'>('img', { alt: r.titulo, decoding: 'async' }); img.draggable = false;
  img.addEventListener('error', () => { if (!faltantes.has(r.archivo)) { faltantes.add(r.archivo); console.warn('Fotografía faltante:', r.archivo); } marco.classList.add('falta'); marco.replaceChildren(ico('camara', 64), h('p', {}, 'Este recuerdo vive en el corazón. Su fotografía llegará pronto.')); }, { once: true });
  img.src = rutaFoto(r.archivo); marco.append(img); return marco;
}
export function precargar(ids: string[]): void { ids.forEach((i) => { new Image().src = rutaFoto(recuerdo(i).archivo); }); }

/** Desbloquea y presenta un recuerdo; resuelve cuando Laura lo guarda en el álbum. */
export async function mostrarRecuerdo(id: string): Promise<void> {
  const r = recuerdo(id); audio.atenuar(true); audio.sfx('recuerdo');
  const destello = capa('.destello', [h('div.latido', {}, ico('corazon', 128))], { etiqueta: 'Nuevo recuerdo' }); await espera(save.cfg.menosMovimiento ? 500 : 1300);
  const txt = h('p.rtxt'), f = fechaTexto(r.fecha); let i = 0, e: ReturnType<typeof escribir>, res!: () => void; const fin = new Promise<void>((x) => (res = x));
  const pinta = () => { b.lastChild!.textContent = 'Seguir'; e = escribir(txt, '«' + r.mensajes[i] + '»'); void e.fin.then(() => { if (i === r.mensajes.length - 1) b.lastChild!.textContent = 'Guardar en el álbum'; }); };
  const avanza = () => { if (!e.listo()) { e.saltar(); return; } if (i < r.mensajes.length - 1) { i++; audio.sfx('pagina'); pinta(); } else res(); };
  const b = boton([ico('libro', 24), 'Seguir'], avanza);
  const c = capa('.recuerdo', [h('div.rcaja', {}, foto(id), h('div.rinfo', {}, h('small', {}, 'Recuerdo desbloqueado'), h('h2', {}, r.titulo), f && h('div.rfecha', {}, f), txt, h('div.rbot', {}, b)))], { ok: avanza, etiqueta: r.titulo });
  destello.cerrar(); pinta(); b.focus({ preventScroll: true }); await fin;
  save.agregar('recuerdos', id); c.cerrar(); audio.atenuar(false); if (save.p.recuerdos.length === RECUERDOS.length) logro('coleccionistas');
}
