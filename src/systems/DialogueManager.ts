import { h, raiz } from '../ui/dom';
import { input } from './InputManager';
import { audio } from './AudioManager';
import { save } from './SaveManager';
import { LOOKS, retrato, type Quien } from '../art/characters';

/** Escribe texto letra a letra; resuelve al terminar. `saltar()` completa de inmediato. */
export function escribir(el: HTMLElement, texto: string, sonido = true): { fin: Promise<void>; saltar: () => void; listo: () => boolean } {
  // el texto completo ocupa su lugar desde el inicio para que la caja no salte
  const vis = h('span'), ocu = h('span.oculto', { 'aria-hidden': 'true' }); el.replaceChildren(vis, ocu); el.setAttribute('aria-label', texto);
  let i = 0, ok = false, res!: () => void, timer = 0; const fin = new Promise<void>((r) => (res = r));
  const acabar = () => { if (ok) return; ok = true; clearTimeout(timer); vis.textContent = texto; ocu.textContent = ''; res(); };
  const paso = () => { i++; vis.textContent = texto.slice(0, i); ocu.textContent = texto.slice(i); if (sonido && i % 3 === 1 && texto[i - 1] !== ' ') audio.sfx('texto'); if (i >= texto.length) return acabar(); const c = texto[i - 1]; timer = window.setTimeout(paso, (save.cfg.textoRapido ? 12 : 27) * (c === '.' || c === '?' || c === '!' ? 7 : c === ',' || c === ':' ? 4 : 1)); };
  if (save.cfg.sinAnimTexto || !texto) acabar(); else paso();
  return { fin, saltar: acabar, listo: () => ok };
}

export type Hablante = Quien | 'narra' | 'carta';
const retratos = new Map<string, string>();
export class DialogueManager {
  outfit: Record<Quien, string> = { laura: 'casual', juan: 'casual' };
  private retratoURL(q: Quien): string { const k = q + this.outfit[q]; let u = retratos.get(k); if (!u) { u = retrato(LOOKS[q][this.outfit[q]] ?? LOOKS[q].casual).toDataURL(); retratos.set(k, u); } return u; }

  decir(quien: Hablante, lineas: string | string[]): Promise<void> {
    const L = Array.isArray(lineas) ? lineas : [lineas];
    return new Promise((fin) => {
      const per = quien === 'laura' || quien === 'juan', txt = h('p.dtxt'), sig = h('span.dsig', {}, '▼');
      const caja = h('div.dialogo.' + quien, { role: 'dialog', 'aria-live': 'polite' }, per && h('div.dret', {}, h<'img'>('img.pix', { src: this.retratoURL(quien as Quien), alt: '' })), h('div.dcont', {}, per && h('div.dnom', {}, quien === 'laura' ? 'Laura' : 'Juan'), txt, sig));
      const fondo = h('div.dfondo', {}, caja); raiz().append(fondo); document.body.classList.add('hablando');
      let i = -1, e: ReturnType<typeof escribir> | undefined, tope = 0;
      const sigue = () => {
        if (performance.now() - tope < 120) return; tope = performance.now();
        if (e && !e.listo()) { e.saltar(); return; }
        i++; if (i >= L.length) { quitar(); fondo.remove(); document.body.classList.remove('hablando'); fin(); return; }
        if (i) audio.sfx('pagina'); caja.classList.remove('espera'); e = escribir(txt, L[i]); void e.fin.then(() => caja.classList.add('espera'));
      };
      const quitar = input.apilar((a) => { if (a === 'ok' || a === 'der' || a === 'abajo') sigue(); });
      fondo.addEventListener('pointerdown', (ev) => { ev.preventDefault(); audio.desbloquear(); sigue(); }); sigue();
    });
  }
}
export const dialogo = new DialogueManager();
