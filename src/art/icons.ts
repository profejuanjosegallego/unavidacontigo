import { mk, ascii, outline, R, disc, type G } from './draw';
/** Iconos de 16×16: se usan como coleccionables, recompensas, logros e interfaz. */
const D: Record<string, (g: G) => void> = {
  corazon: (g) => cor(g, '#e8385f', '#ff8fa8', '#a81f48'),
  corazonDorado: (g) => cor(g, '#f0b13c', '#ffe59a', '#b4701f'),
  eterno: (g) => { cor(g, '#ff6f91', '#ffe0ea', '#c23a78'); R(g, '#ffe28a', 7, 6, 2, 5); R(g, '#ffe28a', 5, 7, 6, 2); },
  corazonGris: (g) => cor(g, '#6d6485', '#8d84a5', '#4d4564'),
  estrella: (g) => est(g, '#ffcf4a', '#fff2b0', '#d98e24'),
  suenos: (g) => est(g, '#b48cf2', '#efe0ff', '#7a54c0'),
  flor: (g) => { R(g, '#4f9a5a', 7, 9, 2, 6); R(g, '#76bf6d', 9, 11, 3, 2); for (const [x, y] of [[7, 3], [3, 5], [11, 5], [5, 8], [9, 8]]) disc(g, '#f58fb0', x, y, 2); disc(g, '#ffd25e', 7, 6, 1); R(g, '#ffd0de', 6, 2); R(g, '#ffd0de', 3, 4); },
  llave: (g) => ascii(g, ['................', '....yyyy........', '...yYYYYy.......', '..yY....Yy......', '..yY....Yy......', '..yY....Yy......', '...yYYYYy.......', '....yyyy........', '.....yY.........', '.....yY.........', '.....yYyy.......', '.....yY.........', '.....yYyyy......', '.....yY.........'], { y: '#d99a2b', Y: '#ffd968' }, 1, 1),
  control: (g) => { R(g, '#5b6bd6', 2, 5, 12, 6); R(g, '#5b6bd6', 1, 7, 3, 6); R(g, '#5b6bd6', 12, 7, 3, 6); R(g, '#8d9bf5', 3, 5, 10, 1); R(g, '#fff', 4, 7, 1, 3); R(g, '#fff', 3, 8, 3, 1); R(g, '#ff7f9f', 11, 7, 1, 1); R(g, '#ffd25e', 10, 9, 1, 1); R(g, '#7fe0a0', 12, 9, 1, 1); },
  medalla: (g) => { R(g, '#e8385f', 4, 1, 3, 6); R(g, '#4f77d0', 9, 1, 3, 6); disc(g, '#f0b13c', 7.5, 10, 4); disc(g, '#ffe08a', 7, 9, 2); R(g, '#c47c22', 7, 9, 2, 3); },
  regalo: (g) => { R(g, '#d23a55', 2, 6, 12, 8); R(g, '#ee5d73', 1, 4, 14, 3); R(g, '#ffd968', 7, 4, 2, 10); R(g, '#ffd968', 4, 1, 3, 2); R(g, '#ffd968', 9, 1, 3, 2); R(g, '#ffd968', 6, 3, 4, 1); },
  anillos: (g) => { ani(g, 5, 8); ani(g, 10, 9); R(g, '#e8fbff', 4, 2, 3, 2); R(g, '#a8e4f5', 5, 4, 1, 1); },
  anillo: (g) => { ani(g, 8, 9); R(g, '#e8fbff', 7, 3, 3, 2); },
  concha: (g) => { disc(g, '#f7b6a4', 7.5, 7, 6, 5); R(g, '#f7b6a4', 5, 12, 6, 2); for (const x of [4, 7, 10]) R(g, '#dc8578', x, 3 + Math.abs(x - 7), 1, 9 - Math.abs(x - 7)); R(g, '#ffe3d6', 5, 3, 2, 1); },
  casa: (g) => { R(g, '#f6dfb8', 3, 7, 10, 7); for (let i = 0; i < 6; i++) R(g, '#c9543f', 7 - i, 1 + i, 2 + i * 2, 1); R(g, '#8a5536', 7, 10, 3, 4); R(g, '#8fd0ee', 4, 9, 2, 2); R(g, '#ff8fa8', 7, 4, 2, 2); },
  mapa: (g) => { R(g, '#f1dfae', 1, 3, 14, 11); R(g, '#dcc589', 5, 3, 1, 11); R(g, '#dcc589', 10, 3, 1, 11); R(g, '#7fb86a', 2, 5, 3, 3); R(g, '#6db2dc', 11, 9, 3, 4); for (const [x, y] of [[4, 10], [6, 9], [8, 8], [10, 6]]) R(g, '#c9543f', x, y); R(g, '#e8385f', 11, 4, 2, 2); },
  infinito: (g) => { for (const x of [4, 11]) { disc(g, '#ff8fa8', x, 8, 4, 3); } disc(g, '#4b2450', 4, 8, 1.5, 1); disc(g, '#4b2450', 11, 8, 1.5, 1); R(g, '#ffd0de', 2, 5, 3, 1); R(g, '#ffd0de', 10, 5, 3, 1); },
  camara: (g) => { R(g, '#4a4668', 1, 4, 14, 10); R(g, '#6b668e', 1, 4, 14, 2); R(g, '#4a4668', 4, 2, 5, 2); disc(g, '#cfe6f5', 8, 9, 3); disc(g, '#5b8fc2', 8, 9, 2); R(g, '#fff', 7, 7); R(g, '#ff7f9f', 12, 6, 2, 1); },
  libro: (g) => { R(g, '#b0485f', 2, 2, 12, 12); R(g, '#fdf3dc', 4, 12, 10, 2); R(g, '#8f3149', 2, 2, 2, 12); cor(g, '#ffd968', '#fff0b8', '#ffd968', 0.5, 6, 5); },
  pausa: (g) => { R(g, '#fff4dc', 4, 3, 3, 10); R(g, '#fff4dc', 9, 3, 3, 10); },
  pista: (g) => { disc(g, '#ffd968', 7.5, 6, 4); R(g, '#fff2b0', 5, 4, 2, 2); R(g, '#d99a2b', 6, 10, 4, 2); R(g, '#8d84a5', 6, 12, 4, 2); },
  carta: (g) => { R(g, '#fdf3dc', 1, 4, 14, 9); for (let i = 0; i < 6; i++) { R(g, '#d8c193', 1 + i, 4 + i); R(g, '#d8c193', 14 - i, 4 + i); } R(g, '#e8385f', 7, 8, 2, 2); },
  candado: (g) => { R(g, '#8d84a5', 5, 2, 6, 6); R(g, '#1c1530', 6, 4, 4, 4); R(g, '#d99a2b', 3, 7, 10, 7); R(g, '#ffd968', 3, 7, 10, 1); R(g, '#5a3a1a', 7, 9, 2, 3); },
  bolaRoja: (g) => bola(g, '#d8324c', '#ff98a4'), bolaDorada: (g) => bola(g, '#eba832', '#fff0b0'),
  campana: (g) => { disc(g, '#f0b13c', 7.5, 6, 4, 4); R(g, '#f0b13c', 3, 7, 10, 4); R(g, '#ffe59a', 5, 4, 2, 5); R(g, '#c47c22', 2, 11, 12, 2); disc(g, '#8a5418', 7.5, 13, 1); R(g, '#d8324c', 5, 1, 6, 2); },
  corazonMadera: (g) => { cor(g, '#c08a55', '#e6b884', '#8a5a36'); R(g, '#6d4226', 5, 6, 1, 4); R(g, '#6d4226', 5, 9, 2, 1); R(g, '#6d4226', 9, 6, 1, 4); R(g, '#6d4226', 8, 9, 1, 1); },
  espada: (g) => { for (let i = 0; i < 9; i++) { R(g, '#dfe8f5', 5 + i, 9 - i, 2, 2); R(g, '#a9b9d6', 6 + i, 10 - i); } R(g, '#f0b13c', 3, 8, 2, 2); R(g, '#f0b13c', 6, 11, 2, 2); R(g, '#f0b13c', 4, 9, 3, 3); R(g, '#7a4ac0', 2, 12, 2, 2); R(g, '#7a4ac0', 1, 13, 2, 2); },
  ramen: (g) => { R(g, '#f6d58a', 3, 5, 10, 3); R(g, '#fff', 9, 4, 3, 3); R(g, '#ffb13c', 10, 5); R(g, '#5fae58', 4, 4, 3, 2); R(g, '#c98a6a', 6, 5, 3, 2); R(g, '#c93348', 1, 7, 14, 3); R(g, '#c93348', 3, 10, 10, 3); R(g, '#fff', 3, 8, 10, 1); R(g, '#8a1f33', 5, 13, 6, 1); R(g, '#b98a5c', 12, 0, 1, 5); R(g, '#b98a5c', 14, 0, 1, 5); },
  figura: (g) => { R(g, '#f0c49a', 6, 2, 4, 4); R(g, '#3454a8', 6, 1, 4, 3); R(g, '#e0a82e', 5, 6, 6, 5); R(g, '#c93348', 3, 6, 2, 7); R(g, '#c93348', 11, 6, 2, 7); R(g, '#3454a8', 6, 11, 2, 3); R(g, '#3454a8', 9, 11, 2, 3); R(g, '#fff', 7, 7, 2, 2); R(g, '#4a4668', 4, 14, 8, 1); },
  arcade: (g) => { R(g, '#6a3fb0', 3, 1, 10, 14); R(g, '#8fe3ff', 5, 4, 6, 4); R(g, '#ff7f9f', 7, 5, 2, 2); R(g, '#ffd25e', 4, 2, 8, 1); R(g, '#3f2575', 3, 9, 10, 2); R(g, '#e8385f', 5, 9); R(g, '#7fe0a0', 9, 9); },
  postal: (g) => { R(g, '#fffaf0', 1, 3, 14, 10); R(g, '#8fd0ee', 2, 4, 12, 5); R(g, '#7fb86a', 2, 8, 12, 4); R(g, '#5f8f9f', 5, 6, 5, 3); R(g, '#5f8f9f', 6, 5, 3, 1); R(g, '#ffd25e', 11, 5, 2, 2); },
  numero: (g) => { R(g, '#fdf3dc', 2, 2, 12, 12); R(g, '#e8385f', 2, 2, 12, 3); R(g, '#6b4a6e', 5, 7, 2, 2); R(g, '#6b4a6e', 9, 7, 2, 2); R(g, '#6b4a6e', 5, 10, 2, 2); R(g, '#e8385f', 9, 10, 2, 2); },
  arenaBrillo: (g) => { R(g, '#d4b078', 2, 9, 12, 4); R(g, '#faeac0', 4, 7, 8, 3); R(g, '#fff', 7, 2, 1, 5); R(g, '#fff', 5, 4, 5, 1); },
  agua: (g) => { R(g, '#6db2dc', 5, 4, 6, 10); R(g, '#cfe9f7', 6, 5, 1, 7); R(g, '#e8385f', 6, 2, 4, 2); R(g, '#fff', 5, 8, 6, 2); },
};
function cor(g: G, b: string, l: string, d: string, k = 1, ox = 0, oy = 0): void {
  const f = k === 1 ? ['..bbb...bbb..', '.bllbb.bbbbd.', 'bllbbbbbbbbbd', 'blbbbbbbbbbbd', 'bbbbbbbbbbbbd', '.bbbbbbbbbbd.', '..bbbbbbbbd..', '...bbbbbbd...', '....bbbbd....', '.....bbd.....', '......d......'] : ['bb.bb', 'bbbbb', '.bbb.', '..b..'];
  ascii(g, f, { b, l, d }, k === 1 ? 1 : ox, k === 1 ? 2 : oy);
}
function est(g: G, b: string, l: string, d: string): void { ascii(g, ['......b......', '.....lb......', '.....lbb.....', 'bbbbllbbbbbbd', '.bllllbbbbbd.', '..blllbbbbd..', '...bllbbbd...', '...blbbbbd...', '..bbbb.bbbd..', '..bbb...bbd..', '..b.......d..'], { b, l, d }, 1, 2); }
function ani(g: G, x: number, y: number): void { disc(g, '#e6a72f', x, y, 4); g.clearRect(x - 2, y - 2, 5, 5); R(g, '#ffe59a', x - 3, y - 2, 1, 3); R(g, '#ffe59a', x - 1, y - 4, 2, 1); }
function bola(g: G, b: string, l: string): void { disc(g, b, 7.5, 9, 5); R(g, l, 5, 6, 2, 3); R(g, '#d9d4e8', 6, 2, 4, 2); }

const cache = new Map<string, HTMLCanvasElement>();
export const ICONOS = Object.keys(D);
export function icono(n: string): HTMLCanvasElement {
  let c = cache.get(n);
  if (!c) { const q = mk(16, 16); (D[n] ?? D.corazon)(q.g); if (n !== 'pausa') outline(q.g, '#2a1930'); c = q.c; cache.set(n, c); }
  return c;
}
const urls = new Map<string, string>();
export function iconoURL(n: string): string { let u = urls.get(n); if (!u) { u = icono(n).toDataURL(); urls.set(n, u); } return u; }
