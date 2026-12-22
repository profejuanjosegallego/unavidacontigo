import type Phaser from 'phaser'; import { h, raiz, espera } from '../ui/dom'; import { input } from './InputManager';
let velo: HTMLElement | undefined, ocupado = false;
const elVelo = () => { if (!velo) { velo = h('div.velo'); document.body.append(velo); } return velo; };
export async function fundido(si: boolean): Promise<void> { elVelo().classList.toggle('ver', si); await espera(470); }
/** Cambia de escena con fundido. Ignora peticiones repetidas mientras ocurre. */
export async function irA(s: Phaser.Scene, escena: string, datos: object = {}): Promise<void> {
  if (ocupado) return; ocupado = true; const quitar = input.apilar(() => undefined);
  try { await fundido(true); s.scene.start(escena, datos); await espera(120); } finally { quitar(); ocupado = false; void fundido(false); }
}
export async function titulo(t: string, sub: string): Promise<void> { const e = h('div.titulo', {}, h('h1', {}, t), h('p', {}, sub)); raiz().append(e); await espera(40); e.classList.add('ver'); await espera(2300); e.classList.remove('ver'); await espera(750); e.remove(); }
export function cine(si: boolean): void { document.body.classList.toggle('cine', si); }
