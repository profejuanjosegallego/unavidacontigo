import type { WorldScene } from '../WorldScene'; import { T } from '../../art/terrain';
/** Coloca un objeto colgado de la pared (y en tiles desde el borde superior del cuarto). */
export function pared(s: WorldScene, k: string, tx: number, ty: number): Phaser.GameObjects.Image { return s.prop(k, tx, ty, { solido: false, z: -ty * T + 1 }); }
export async function encender(s: WorldScene, a: number): Promise<void> { s.luz(a, 1200); await s.espera(700); }
