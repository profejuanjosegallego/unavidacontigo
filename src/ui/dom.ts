import { iconoURL } from '../art/icons';
import { audio } from '../systems/AudioManager';
import { input } from '../systems/InputManager';

type Hijo = Node | string | null | undefined | false;
/** Crea un elemento: h('button.clase#id', {onclick}, hijos...) */
export function h<K extends keyof HTMLElementTagNameMap = 'div'>(sel: string, props: Record<string, unknown> = {}, ...hijos: Hijo[]): HTMLElementTagNameMap[K] {
  const m = /^([a-z0-9]*)/.exec(sel)!, e = document.createElement(m[1] || 'div') as HTMLElement;
  sel.replace(/\.([\w-]+)/g, (_, c) => { e.classList.add(c); return ''; }); const id = /#([\w-]+)/.exec(sel); if (id) e.id = id[1];
  for (const [k, v] of Object.entries(props)) { if (k === 'style') e.setAttribute('style', String(v)); else if (k.includes('-') || k === 'role') e.setAttribute(k, String(v)); else (e as unknown as Record<string, unknown>)[k] = v; }
  e.append(...hijos.filter((x): x is Node | string => !!x)); return e as HTMLElementTagNameMap[K];
}
export const ico = (n: string, t = 24, alt = ''): HTMLImageElement => { const i = h<'img'>('img.pix', { src: iconoURL(n), width: t, height: t, alt }); i.draggable = false; return i; };
export const raiz = (): HTMLElement => document.getElementById('ui')!;
export const espera = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
export function boton(txt: Hijo | Hijo[], fn: () => void, cls = ''): HTMLButtonElement {
  const b = h<'button'>('button.btn' + cls, { type: 'button' }, ...(Array.isArray(txt) ? txt : [txt]));
  b.addEventListener('click', (e) => { e.stopPropagation(); audio.desbloquear(); audio.sfx('boton'); if (document.activeElement === b && !b.closest('.capa')) b.blur(); fn(); }); return b;
}

/** Ventana modal con navegación por teclado (flechas, Enter, Escape). */
export function capa(cls: string, contenido: Hijo[], op: { atras?: () => void; ok?: () => void; etiqueta?: string } = {}): { el: HTMLElement; cerrar: () => void } {
  const el = h('div.capa' + cls, { role: 'dialog', 'aria-modal': 'true', 'aria-label': op.etiqueta ?? 'Ventana' }, ...contenido);
  raiz().append(el); requestAnimationFrame(() => el.classList.add('ver'));
  const foco = () => [...el.querySelectorAll<HTMLElement>('button:not(:disabled), input')].filter((x) => x.offsetParent !== null);
  const quitar = input.apilar((a) => {
    if (a === 'pausa' || a === 'atras') { op.atras?.(); return; }
    if (a === 'ok') { if (op.ok) op.ok(); else (document.activeElement as HTMLElement | null)?.click?.(); return; }
    const d = a === 'der' || a === 'abajo' ? 1 : a === 'izq' || a === 'arriba' ? -1 : 0; if (!d) return;
    const f = foco(); if (!f.length) { el.querySelector('.desliza')?.scrollBy({ top: d * 90, behavior: 'smooth' }); return; }
    const i = f.indexOf(document.activeElement as HTMLElement); f[(i + d + f.length) % f.length].focus();
  });
  let viva = true;
  return { el, cerrar: () => { if (!viva) return; viva = false; quitar(); el.classList.remove('ver'); el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), 260); } };
}
