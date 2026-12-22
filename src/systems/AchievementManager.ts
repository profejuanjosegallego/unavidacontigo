import { LOGROS } from '../data'; import { save } from './SaveManager'; import { audio } from './AudioManager'; import { h, ico, raiz, espera } from '../ui/dom';
let cola: Promise<void> = Promise.resolve();
export function aviso(icono: string, titulo: string, texto: string, sonido: 'logro' | 'estrella' | null = 'logro'): void {
  cola = cola.then(async () => { const e = h('div.aviso', { role: 'status' }, ico(icono, 40), h('div', {}, h('b', {}, titulo), h('span', {}, texto))); raiz().append(e); if (sonido) audio.sfx(sonido); await espera(30); e.classList.add('ver'); await espera(3400); e.classList.remove('ver'); await espera(350); e.remove(); });
}
export function logro(id: string): void { const l = LOGROS.find((x) => x.id === id); if (l && save.agregar('logros', id)) aviso(l.icono, 'Logro: ' + l.nombre, l.texto); }
