import { mk, R, outline, tri, disc, rng, type G, type Lienzo } from './draw';

export type Dir = 'down' | 'up' | 'left' | 'right';
export type Quien = 'laura' | 'juan';
type T3 = [string, string, string];
export interface Look {
  piel: T3; pelo: T3; peinado: 'largo' | 'mono' | 'cola' | 'corto';
  top: T3; manga: 0 | 1 | 2; abajo: T3; estilo: 'pantalon' | 'corto' | 'falda' | 'gala'; zapato: string;
  gorro?: 'gorra' | 'navidad' | 'sombrero'; gorroC?: T3; gafas?: boolean; rubor?: boolean; cejas?: boolean;
  velo?: boolean; ramo?: boolean; corbatin?: string; saco?: string; cuello?: string;
  patron?: 'flores' | 'estrellas' | 'rayo' | 'nieve' | 'corazon' | 'enfermera' | 'botones' | 'raya'; patronC?: string; florPelo?: string;
}

const PL: T3 = ['#d9a184', '#f6cfae', '#ffe3c9'], PJ: T3 = ['#b57a55', '#dba278', '#f0bf97'];
const NEGRO: T3 = ['#15101f', '#2a2036', '#54436b'], CANAS: T3 = ['#3b3447', '#6d6478', '#b9b2c0'], BLANCO: T3 = ['#b9b3c4', '#e6e2ea', '#ffffff'];
const JEAN = tri('#35548c'), MARINO = tri('#28335e');
const L0 = { piel: PL, pelo: NEGRO, peinado: 'largo' as const, rubor: true, zapato: '#f4ece2' };
const J0 = { piel: PJ, pelo: NEGRO, peinado: 'corto' as const, cejas: true, zapato: '#2b2230' };

export const LOOKS: Record<Quien, Record<string, Look>> = {
  laura: {
    casual: { ...L0, top: tri('#f5b9c4'), manga: 1, abajo: JEAN, estilo: 'pantalon' },
    cita: { ...L0, top: tri('#fbf4ea'), manga: 1, abajo: JEAN, estilo: 'pantalon', patron: 'flores', patronC: '#b98a5c' },
    casa: { ...L0, top: tri('#b9bcc6'), manga: 1, abajo: tri('#5d5a86'), estilo: 'pantalon', gafas: true },
    deporte: { ...L0, peinado: 'cola', top: tri('#34323f'), manga: 1, abajo: tri('#4a4859'), estilo: 'pantalon', gorro: 'gorra', gorroC: tri('#34323f'), patron: 'rayo', patronC: '#a8e63c', zapato: '#ff8fb0' },
    elegante: { ...L0, top: tri('#2c3764'), manga: 1, abajo: tri('#2b2740'), estilo: 'pantalon', patron: 'estrellas', patronC: '#fff0cf', zapato: '#d9a441' },
    geek: { ...L0, top: tri('#33457f'), manga: 2, abajo: JEAN, estilo: 'pantalon', patron: 'corazon', patronC: '#ff7f9f' },
    enfermera: { ...L0, peinado: 'cola', top: tri('#4fb3b0'), manga: 1, abajo: tri('#4fb3b0'), estilo: 'pantalon', patron: 'enfermera', patronC: '#ffffff' },
    playa: { ...L0, top: tri('#ff9d7a'), manga: 0, abajo: tri('#ffb48f'), estilo: 'falda', patron: 'flores', patronC: '#fff2c9', florPelo: '#ff5f8a', zapato: '#c98b56' },
    navidad: { ...L0, top: tri('#c93348'), manga: 2, abajo: tri('#33463f'), estilo: 'pantalon', patron: 'nieve', patronC: '#fff', gorro: 'navidad', zapato: '#7a4a34' },
    boda: { ...L0, peinado: 'mono', top: ['#d3cbdc', '#fbf8fb', '#ffffff'], manga: 0, abajo: ['#cfc8dc', '#f7f3f8', '#ffffff'], estilo: 'gala', velo: true, ramo: true, florPelo: '#fff' },
    madura: { ...L0, pelo: ['#241c30', '#4a4056', '#a69db0'], top: tri('#a06cb0'), manga: 2, abajo: tri('#4b4a6e'), estilo: 'falda', gafas: true, zapato: '#6b3f36' },
    anciana: { ...L0, peinado: 'mono', pelo: BLANCO, top: tri('#b99ad6'), manga: 2, abajo: tri('#77679c'), estilo: 'falda', gafas: true, zapato: '#6b3f36', patron: 'botones', patronC: '#fff0cf' },
  },
  juan: {
    casual: { ...J0, top: MARINO, manga: 1, abajo: tri('#3a4a72'), estilo: 'pantalon', patron: 'botones', patronC: '#c9d2f0' },
    cita: { ...J0, top: tri('#ece8f6'), manga: 1, abajo: tri('#3a4a72'), estilo: 'pantalon', cuello: '#2f6b57', patron: 'botones', patronC: '#8f8aa8' },
    casa: { ...J0, top: tri('#b58a4a'), manga: 2, abajo: tri('#4d4a5c'), estilo: 'pantalon', patron: 'botones', patronC: '#5d4023' },
    deporte: { ...J0, top: tri('#5b7496'), manga: 1, abajo: tri('#2f2d3a'), estilo: 'corto', gorro: 'gorra', gorroC: tri('#eef0f6'), patron: 'rayo', patronC: '#c8f03c', zapato: '#c8f03c' },
    elegante: { ...J0, top: tri('#eee9e4'), manga: 2, saco: '#2d3f74', abajo: tri('#2c2f4a'), estilo: 'pantalon', patron: 'botones', patronC: '#a8a3b5' },
    geek: { ...J0, top: tri('#f4f1ee'), manga: 1, abajo: JEAN, estilo: 'pantalon', patron: 'corazon', patronC: '#e0304a' },
    enfermera: { ...J0, top: tri('#eee9e4'), manga: 2, saco: '#2d3f74', abajo: tri('#2c2f4a'), estilo: 'pantalon' },
    playa: { ...J0, top: tri('#b4bac4'), manga: 1, abajo: tri('#e3c795'), estilo: 'corto', patron: 'botones', patronC: '#f7f7fa', zapato: '#a8744a' },
    navidad: { ...J0, top: tri('#2f7a54'), manga: 2, abajo: tri('#3c3a50'), estilo: 'pantalon', patron: 'nieve', patronC: '#fff', gorro: 'navidad' },
    boda: { ...J0, top: tri('#f5f2f7'), manga: 2, saco: '#26407c', abajo: tri('#26407c'), estilo: 'pantalon', corbatin: '#e0962c', zapato: '#6b3a26' },
    madura: { ...J0, pelo: CANAS, top: tri('#4d6f8f'), manga: 2, abajo: tri('#4a4658'), estilo: 'pantalon', patron: 'botones', patronC: '#dbe6f0', gafas: true },
    anciana: { ...J0, pelo: BLANCO, top: tri('#a9764b'), manga: 2, abajo: tri('#5d5666'), estilo: 'pantalon', gafas: true, patron: 'botones', patronC: '#f2ddb0', zapato: '#4a3230' },
  },
};

type Pose = '' | 'parpadeo' | 'saludo0' | 'saludo1' | 'fiesta0' | 'fiesta1' | 'manoL' | 'manoR' | 'abrazo' | 'beso' | 'sentado';

function patron(g: G, L: Look, x: number, y: number, w: number): void {
  const c = L.patronC ?? '#fff';
  switch (L.patron) {
    case 'flores': R(g, c, x + 2, y + 3, 2, 1); R(g, c, x + w - 4, y + 5, 2, 1); R(g, c, x + 4, y + 8, 2, 1); R(g, c, x + w - 3, y + 1); R(g, c, x + 7, y + 6); break;
    case 'estrellas': [[2, 2], [8, 3], [4, 6], [10, 7], [2, 9], [7, 9]].forEach(([a, b]) => R(g, c, x + a, y + b)); break;
    case 'rayo': R(g, c, x + 8, y + 2, 2, 1); R(g, c, x + 7, y + 3, 2, 1); R(g, c, x + 8, y + 4, 2, 1); R(g, c, x + 2, y + 8, 5, 2); break;
    case 'nieve': for (let i = 1; i < w - 1; i += 2) { R(g, c, x + i, y + 3); R(g, c, x + i + (i % 4 ? 0 : 1), y + 5); } R(g, c, x, y + 7, w, 1); break;
    case 'corazon': R(g, c, x + 4, y + 3, 2, 2); R(g, c, x + 8, y + 3, 2, 2); R(g, c, x + 4, y + 4, 6, 2); R(g, c, x + 5, y + 6, 4, 1); R(g, c, x + 6, y + 7, 2, 1); break;
    case 'enfermera': R(g, '#3a3547', x + 4, y, 1, 5); R(g, '#3a3547', x + 9, y, 1, 4); R(g, '#d7d9e4', x + 4, y + 5, 2, 2); R(g, c, x + 9, y + 5, 3, 3); R(g, '#e0304a', x + 10, y + 5, 1, 3); R(g, '#e0304a', x + 9, y + 6, 3, 1); break;
    case 'botones': R(g, c, x + 6, y + 2); R(g, c, x + 6, y + 5); R(g, c, x + 6, y + 8); break;
  }
}

function brazo(g: G, L: Look, x: number, y: number, dy: number, w = 4): void {
  const t = L.saco ? tri(L.saco) : L.top;
  R(g, L.piel[1], x, y + dy, w, 11);
  const m = L.manga === 2 ? 9 : L.manga === 1 ? 5 : 0;
  if (m) { R(g, t[1], x, y + dy, w, m); R(g, t[0], x, y + dy + m - 1, w, 1); R(g, t[0], x + w - 1, y + dy, 1, m); }
  R(g, L.piel[0], x, y + dy + 10, w, 1);
}

function frontal(g: G, L: Look, f: number, pose: Pose, atras: boolean): void {
  const y = f === 1 || f === 3 ? -1 : 0, mujer = L.peinado !== 'corto';
  const sent = pose === 'sentado', oy = sent ? 5 : 0, Y = y + oy;
  const P = L.piel, H = L.pelo;
  // velo y cabello posterior
  if (L.velo && !atras) { R(g, '#e9e3f3', 12, 14 + Y, 24, 24); R(g, '#d8d0e8', 12, 34 + Y, 24, 4); }
  if (L.peinado === 'largo' && !atras) { R(g, H[0], 13, 12 + Y, 22, 17); R(g, H[0], 14, 29 + Y, 20, 1); }
  // piernas
  if (L.estilo !== 'gala') {
    const piel = L.estilo === 'corto' || L.estilo === 'falda';
    [[18, 1], [25, 3]].forEach(([x, k]) => {
      const up = f === k ? 2 : 0, h = sent ? 4 : 9;
      R(g, L.abajo[1], x, 34 + Y, 5, h - up); R(g, L.abajo[0], x + 4, 34 + Y, 1, h - up);
      if (piel) { R(g, P[1], x, (L.estilo === 'corto' ? 38 : 36) + Y, 5, h - up - (L.estilo === 'corto' ? 4 : 2)); }
      R(g, L.zapato, x - (x < 22 ? 1 : 0), 42 - up + (sent ? 0 : 0), 6, 3); R(g, 'rgba(0,0,0,.25)', x - (x < 22 ? 1 : 0), 44 - up, 6, 1);
    });
  }
  // torso
  const t = L.top;
  R(g, t[1], 17, 24 + Y, 14, 11); R(g, t[0], 28, 25 + Y, 3, 10); R(g, t[2], 18, 25 + Y, 2, 7); R(g, t[0], 17, 34 + Y, 14, 1);
  if (L.estilo === 'falda') { R(g, L.abajo[1], 16, 33 + Y, 16, 3); R(g, L.abajo[1], 15, 36 + Y, 18, sent ? 3 : 4); R(g, L.abajo[0], 15, (sent ? 38 : 39) + Y, 18, 1); R(g, L.abajo[0], 21, 35 + Y, 1, 4); R(g, L.abajo[0], 27, 35 + Y, 1, 4); }
  if (L.estilo === 'gala') {
    for (let i = 0; i < 12; i++) { const w = 14 + Math.min(14, Math.round(i * 1.5)); R(g, L.abajo[1], 24 - w / 2, 33 + i + y, w, 1); R(g, L.abajo[0], 24 + w / 2 - 3, 33 + i + y, 3, 1); if (i > 1) { R(g, L.abajo[0], 20 - i / 4, 33 + i + y); R(g, L.abajo[0], 27 + i / 4, 33 + i + y); } if (i % 3 === 1) { R(g, '#e3dbe9', 24 - w / 2 + 3, 33 + i + y, 2, 1); R(g, '#fff', 24, 33 + i + y, 2, 1); } }
    R(g, '#c9bfd6', 17, 32 + Y, 14, 1);
  }
  if (atras) { if (L.saco) { const s = tri(L.saco); R(g, s[1], 17, 24 + Y, 14, 12); R(g, s[0], 24, 30 + Y, 1, 6); R(g, s[0], 29, 25 + Y, 2, 11); } }
  else {
    if (L.manga === 0) { R(g, P[1], 17, 24 + Y, 14, 2); R(g, t[1], 18, 24 + Y, 2, 2); R(g, t[1], 28, 24 + Y, 2, 2); R(g, P[1], 21, 26 + Y, 6, 1); }
    R(g, P[0], 22, 23 + Y, 4, 3); R(g, P[1], 22, 24 + Y, 4, 1);
    if (L.saco) { const s = tri(L.saco); R(g, s[1], 17, 24 + Y, 4, 12); R(g, s[1], 27, 24 + Y, 4, 12); R(g, s[0], 20, 26 + Y, 1, 10); R(g, s[2], 27, 26 + Y, 1, 6); R(g, s[0], 30, 25 + Y, 1, 11); if (L.corbatin) { R(g, s[1], 20, 30 + Y, 8, 6); R(g, s[0], 24, 30 + Y, 1, 6); } }
    if (L.cuello) { R(g, L.cuello, 19, 24 + Y, 3, 2); R(g, L.cuello, 26, 24 + Y, 3, 2); }
    if (!L.saco || L.patron) patron(g, L.saco ? { ...L, patron: 'botones' } : L, L.saco ? 18 : 17, 24 + Y, 14);
    if (L.corbatin) { R(g, L.corbatin, 21, 25 + Y, 2, 3); R(g, L.corbatin, 25, 25 + Y, 2, 3); R(g, '#a8641a', 23, 26 + Y, 2, 1); R(g, '#fff', 28, 27 + Y, 2, 2); R(g, '#f7a8bf', 28, 26 + Y, 2, 1); }
    if (L.estilo === 'gala') { R(g, '#e3dbe9', 19, 27 + Y); R(g, '#e3dbe9', 23, 28 + Y); R(g, '#e3dbe9', 27, 27 + Y); R(g, '#e3dbe9', 21, 30 + Y); R(g, '#e3dbe9', 26, 30 + Y); }
  }
  // brazos
  const arribaL = pose.startsWith('fiesta'), arribaR = arribaL || pose.startsWith('saludo'), k = pose.endsWith('1') ? 1 : 0;
  const tm = L.saco ? tri(L.saco) : t;
  const alto = (x: number) => { R(g, P[1], x, 13 + Y - k * 2, 4, 13); if (L.manga) R(g, tm[1], x, (L.manga === 2 ? 17 : 20) + Y - k * 2, 4, L.manga === 2 ? 9 : 6); };
  if (arribaL) alto(11); else if (pose === 'manoL') { R(g, tm[1], 13, 25 + Y, 4, 5); R(g, L.manga === 2 ? tm[1] : P[1], 9, 29 + Y, 5, 3); R(g, P[1], 6, 30 + Y, 4, 3); }
  else brazo(g, L, 13, 25 + Y, f === 1 ? 1 : f === 3 ? -1 : 0);
  if (arribaR) alto(33); else if (pose === 'manoR') { R(g, tm[1], 31, 25 + Y, 4, 5); R(g, L.manga === 2 ? tm[1] : P[1], 34, 29 + Y, 5, 3); R(g, P[1], 38, 30 + Y, 4, 3); }
  else brazo(g, L, 31, 25 + Y, f === 3 ? 1 : f === 1 ? -1 : 0);
  if (L.ramo && !atras && !arribaL) { ramo(g, 20, 29 + Y); }
  // cabeza
  R(g, P[1], 17, 8 + Y, 14, 15); R(g, P[1], 15, 10 + Y, 18, 11); R(g, P[1], 16, 9 + Y, 16, 13);
  R(g, P[0], 18, 22 + Y, 12, 1); R(g, P[0], 31, 18 + Y, 1, 3); R(g, P[2], 17, 13 + Y, 2, 3);
  if (atras) {
    R(g, H[1], 17, 5 + Y, 14, 2); R(g, H[1], 15, 7 + Y, 18, mujer ? 14 : 11); R(g, H[1], 16, 6 + Y, 16, mujer ? 16 : 13); R(g, H[2], 18, 7 + Y, 6, 1); R(g, H[2], 17, 8 + Y, 3, 1);
    R(g, H[0], 16, 17 + Y, 16, 2); if (!mujer) { R(g, P[0], 18, 20 + Y, 12, 3); }
    if (L.peinado === 'largo') { R(g, H[1], 14, 10 + Y, 20, 18); R(g, H[0], 14, 26 + Y, 20, 3); R(g, H[2], 17, 11 + Y, 5, 1); for (let i = 17; i < 33; i += 4) R(g, H[0], i, 15 + Y, 1, 12); }
    if (L.peinado === 'mono') { disc(g, H[1], 24, 17 + Y, 5, 4); R(g, H[2], 21, 15 + Y, 4, 1); R(g, H[0], 20, 20 + Y, 8, 1); }
    if (L.peinado === 'cola') { R(g, H[1], 21, 15 + Y, 6, 13); R(g, H[0], 25, 16 + Y, 2, 12); R(g, '#ff8fb0', 21, 15 + Y, 6, 1); }
    if (L.velo) { R(g, '#ebe5f4', 17, 18 + Y, 14, 20); R(g, '#d8d0e8', 20, 20 + Y, 1, 18); R(g, '#d8d0e8', 27, 20 + Y, 1, 18); }
    if (L.florPelo) flores(g, L.florPelo, 20, 13 + Y);
  } else {
    if (!mujer) { R(g, P[1], 14, 15 + Y, 1, 4); R(g, P[1], 33, 15 + Y, 1, 4); R(g, H[1], 18, 5 + Y, 12, 1); R(g, H[1], 16, 6 + Y, 16, 2); R(g, H[1], 15, 8 + Y, 18, 3); R(g, H[1], 15, 11 + Y, 3, 1); R(g, H[1], 22, 11 + Y, 3, 1); R(g, H[1], 29, 11 + Y, 4, 1); R(g, H[0], 15, 11 + Y, 1, 4); R(g, H[0], 32, 11 + Y, 1, 4); R(g, H[2], 19, 7 + Y, 6, 1); R(g, H[2], 18, 8 + Y, 2, 1); R(g, H[0], 16, 10 + Y, 16, 1); }
    else {
      R(g, H[1], 18, 5 + Y, 12, 1); R(g, H[1], 16, 6 + Y, 16, 2); R(g, H[1], 15, 8 + Y, 18, 2); R(g, H[2], 19, 7 + Y, 7, 1); R(g, H[2], 17, 8 + Y, 3, 1);
      R(g, H[1], 15, 10 + Y, 5, 2); R(g, H[1], 15, 12 + Y, 3, 2); R(g, H[1], 24, 10 + Y, 9, 1); R(g, H[1], 27, 11 + Y, 6, 1); R(g, H[1], 30, 12 + Y, 3, 2); R(g, H[0], 22, 9 + Y, 1, 1);
      if (L.peinado === 'largo') { R(g, H[1], 13, 9 + Y, 3, 19); R(g, H[1], 32, 9 + Y, 3, 19); R(g, H[0], 15, 14 + Y, 1, 14); R(g, H[0], 34, 12 + Y, 1, 16); R(g, H[2], 13, 13 + Y, 1, 4); R(g, H[2], 33, 13 + Y, 1, 3); }
      else { R(g, H[1], 15, 12 + Y, 1, 5); R(g, H[1], 32, 12 + Y, 1, 5); }
      if (L.florPelo) flores(g, L.florPelo, 30, 9 + Y);
    }
    // rostro
    const cerr = pose === 'parpadeo' || pose === 'fiesta1';
    [19, 27].forEach((x) => {
      if (cerr) { R(g, '#3b2434', x - 1, 17 + Y, 4, 1); return; }
      R(g, '#2c1b2b', x, 15 + Y, 2, 4); R(g, '#fff', x, 15 + Y); R(g, '#6b4032', x + 1, 17 + Y);
      if (mujer) { R(g, '#2c1b2b', x === 19 ? x - 1 : x + 2, 15 + Y); }
    });
    if (L.cejas) { const c = L.pelo[0] === BLANCO[0] ? '#cfcad6' : '#2a1c2b'; R(g, c, 18, 13 + Y, 4, 1); R(g, c, 26, 13 + Y, 4, 1); }
    else { R(g, '#5a3f4a', 19, 13 + Y, 2, 1); R(g, '#5a3f4a', 27, 13 + Y, 2, 1); }
    R(g, P[0], 23, 18 + Y, 2, 1);
    if (L.rubor) { R(g, '#f59fa2', 17, 19 + Y, 2, 1); R(g, '#f59fa2', 29, 19 + Y, 2, 1); }
    const boca = mujer ? '#d2465e' : '#8f3f3f';
    R(g, boca, 22, 20 + Y, 4, 1); R(g, boca, 21, 19 + Y, 1, 1); R(g, boca, 26, 19 + Y, 1, 1); if (pose.startsWith('fiesta') || pose.startsWith('saludo')) { R(g, '#fff', 22, 20 + Y, 4, 1); R(g, boca, 22, 21 + Y, 4, 1); }
    if (L.gafas) { const c = '#5b2a48'; [18, 26].forEach((x) => { R(g, c, x, 14 + Y, 5, 1); R(g, c, x, 19 + Y, 5, 1); R(g, c, x - 1, 15 + Y, 1, 4); R(g, c, x + 4, 15 + Y, 1, 4); }); R(g, c, 23, 16 + Y, 2, 1); }
  }
  gorro(g, L, Y, atras ? 'up' : 'down');
}

function flores(g: G, c: string, x: number, y: number): void {
  R(g, c, x, y, 3, 2); R(g, c, x + 1, y - 1, 2, 1); R(g, '#ffd36b', x + 1, y); R(g, '#8fc48a', x + 3, y + 1); R(g, '#8fc48a', x - 1, y + 2);
}
function ramo(g: G, x: number, y: number): void {
  R(g, '#4f9a5a', x - 1, y + 3, 10, 2); R(g, '#f58fb0', x, y, 3, 3); R(g, '#ffb7cb', x + 3, y - 1, 3, 3); R(g, '#ee6f9b', x + 5, y + 1, 3, 3); R(g, '#fff', x + 2, y + 3); R(g, '#fff', x + 7, y); R(g, '#fff', x - 1, y + 2);
  R(g, '#4f9a5a', x + 3, y + 5, 2, 3); R(g, '#e6e6fa', x + 2, y + 5, 4, 1);
}
function gorro(g: G, L: Look, Y: number, d: 'down' | 'up' | 'right'): void {
  if (!L.gorro) return;
  if (L.gorro === 'navidad') {
    const r = tri('#d23248'); const x = d === 'right' ? -1 : 0;
    R(g, r[1], 17 + x, 5 + Y, 14, 4); R(g, r[1], 19 + x, 3 + Y, 11, 2); R(g, r[1], 22 + x, 2 + Y, 9, 1); R(g, r[0], 26 + x, 4 + Y, 5, 3); R(g, r[2], 19 + x, 5 + Y, 4, 1);
    const bx = d === 'right' ? 13 : 31; R(g, r[1], bx - (d === 'right' ? 0 : 1), 3 + Y, 4, 5); R(g, '#fff', bx, 7 + Y, 4, 4); R(g, '#e3dce8', bx + 2, 9 + Y, 2, 2);
    R(g, '#fff', 15 + x, 8 + Y, 18, 3); R(g, '#e3dce8', 15 + x, 10 + Y, 18, 1);
  } else {
    const c = L.gorroC ?? tri('#fff');
    R(g, c[1], 17, 4 + Y, 14, 2); R(g, c[1], 15, 6 + Y, 18, 5); R(g, c[2], 18, 5 + Y, 6, 1); R(g, c[0], 15, 10 + Y, 18, 1);
    if (d === 'down') { R(g, c[0], 15, 11 + Y, 18, 2); R(g, c[1], 16, 11 + Y, 16, 1); R(g, L.patronC ?? '#fff', 23, 7 + Y, 2, 2); }
    if (d === 'right') { R(g, c[1], 28, 10 + Y, 9, 1); R(g, c[0], 28, 11 + Y, 9, 1); }
  }
}

function lateral(g: G, L: Look, f: number, pose: Pose): void {
  const y = f === 1 || f === 3 ? -1 : 0, P = L.piel, H = L.pelo, mujer = L.peinado !== 'corto', t = L.top;
  const paso = f === 1 ? 1 : f === 3 ? -1 : 0;
  if (L.velo) { R(g, '#e3dcf0', 11, 14 + y, 9, 26); R(g, '#d0c7e2', 11, 36 + y, 9, 4); }
  if (L.peinado === 'largo') { R(g, H[0], 14, 14 + y, 8, 15); }
  if (L.estilo !== 'gala') {
    const pier = (x: number, col: string, up: number) => {
      const largo = L.estilo === 'corto' ? 4 : L.estilo === 'falda' ? 2 : 9;
      R(g, col, x, 34 + y, 5, 9 - up); if (largo < 9) R(g, P[1], x, 34 + largo + y, 5, 9 - largo - up);
      R(g, L.zapato, x, 42 - up, 7, 3); R(g, 'rgba(0,0,0,.25)', x, 44 - up, 7, 1);
    };
    pier(21 - paso * 4, L.abajo[0], paso === 1 ? 2 : 0); pier(21 + paso * 4, L.abajo[1], paso === -1 ? 2 : 0);
  }
  // brazo trasero
  if (paso) R(g, L.manga === 2 ? (L.saco ? tri(L.saco)[0] : t[0]) : P[0], 22 + paso * 4, 26 + y, 4, 8);
  R(g, t[1], 19, 24 + y, 11, 11); R(g, t[0], 19, 25 + y, 2, 10); R(g, t[2], 28, 26 + y, 1, 6); R(g, t[0], 19, 34 + y, 11, 1);
  if (L.saco) { const s = tri(L.saco); R(g, s[1], 19, 24 + y, 9, 12); R(g, s[0], 19, 25 + y, 2, 11); if (L.corbatin) R(g, L.corbatin, 28, 25 + y, 2, 2); }
  if (L.estilo === 'falda') { R(g, L.abajo[1], 18, 33 + y, 13, 3); R(g, L.abajo[1], 17, 36 + y, 15, 4); R(g, L.abajo[0], 17, 39 + y, 15, 1); R(g, L.abajo[0], 22, 35 + y, 1, 4); }
  if (L.estilo === 'gala') for (let i = 0; i < 12; i++) { const a = Math.round(i * 1.1), b = Math.round(i * 0.5); R(g, L.abajo[1], 19 - a, 33 + i + y, 11 + a + b, 1); R(g, L.abajo[0], 19 - a, 33 + i + y, 3, 1); if (i % 3 === 1) R(g, '#e3dbe9', 24, 33 + i + y, 2, 1); }
  if (L.patron === 'nieve') { R(g, '#fff', 20, 31 + y, 10, 1); R(g, '#fff', 21, 28 + y); R(g, '#fff', 27, 28 + y); }
  if (L.patron === 'flores' || L.patron === 'estrellas') { R(g, L.patronC!, 21, 27 + y); R(g, L.patronC!, 27, 30 + y); R(g, L.patronC!, 23, 32 + y); }
  R(g, P[0], 23, 23 + y, 4, 2);
  if (L.cuello) R(g, L.cuello, 23, 24 + y, 6, 2);
  // brazo delantero
  const tm = L.saco ? tri(L.saco) : t;
  if (pose === 'abrazo' || pose === 'beso') { R(g, tm[1], 23, 25 + y, 5, 4); R(g, L.manga === 2 ? tm[1] : P[1], 27, 26 + y, 7, 4); R(g, P[1], 33, 26 + y, 4, 4); R(g, tm[0], 24, 29 + y, 9, 1); }
  else { brazo(g, L, 22 - paso * 3, 25 + y, paso ? -1 : 0); if (L.ramo) ramo(g, 27, 28 + y); }
  // cabeza
  R(g, P[1], 18, 8 + y, 13, 15); R(g, P[1], 17, 10 + y, 15, 11); R(g, P[1], 32, 17 + y, 1, 2); R(g, P[0], 20, 22 + y, 9, 1);
  R(g, H[1], 18, 5 + y, 11, 1); R(g, H[1], 16, 6 + y, 15, 2); R(g, H[1], 15, 8 + y, 17, 2); R(g, H[2], 20, 7 + y, 6, 1);
  if (!mujer) { R(g, H[1], 15, 10 + y, 8, 4); R(g, H[1], 23, 10 + y, 9, 1); R(g, H[0], 16, 14 + y, 5, 4); R(g, P[1], 21, 15 + y, 3, 4); R(g, P[0], 22, 16 + y, 1, 2); }
  else {
    R(g, H[1], 15, 10 + y, 9, 11); R(g, H[1], 24, 10 + y, 7, 1); R(g, H[1], 24, 11 + y, 3, 1); R(g, H[0], 23, 12 + y, 1, 8);
    if (L.peinado === 'largo') { R(g, H[1], 14, 11 + y, 9, 17); R(g, H[0], 14, 27 + y, 9, 2); R(g, H[2], 16, 11 + y, 4, 1); R(g, H[0], 19, 15 + y, 1, 12); }
    if (L.peinado === 'mono') { R(g, P[1], 22, 14 + y, 3, 5); disc(g, H[1], 14, 14 + y, 4, 4); R(g, H[2], 12, 12 + y, 3, 1); }
    if (L.peinado === 'cola') { R(g, P[1], 22, 14 + y, 3, 5); R(g, H[1], 11, 13 + y, 5, 12); R(g, H[0], 11, 22 + y, 4, 4); R(g, '#ff8fb0', 14, 13 + y, 2, 3); }
    if (L.florPelo) flores(g, L.florPelo, 20, 10 + y);
  }
  if (pose === 'beso' || pose === 'abrazo') { R(g, '#3b2434', 26, 17 + y, 4, 1); } else { R(g, '#2c1b2b', 27, 15 + y, 2, 4); R(g, '#fff', 28, 15 + y); }
  if (L.cejas) R(g, L.pelo[0] === BLANCO[0] ? '#cfcad6' : '#2a1c2b', 26, 13 + y, 4, 1); else R(g, '#5a3f4a', 27, 13 + y, 2, 1);
  if (L.rubor) R(g, '#f59fa2', 25, 19 + y, 2, 1);
  R(g, mujer ? '#d2465e' : '#8f3f3f', 29, 20 + y, 3, 1);
  if (L.gafas) { const c = '#5b2a48'; R(g, c, 26, 14 + y, 5, 1); R(g, c, 26, 19 + y, 5, 1); R(g, c, 25, 15 + y, 1, 4); R(g, c, 30, 15 + y, 1, 4); R(g, c, 21, 16 + y, 4, 1); }
  gorro(g, L, y, 'right');
}

export const FRAME = 48;
export const POSES = ['parpadeo', 'saludo0', 'saludo1', 'fiesta0', 'fiesta1', 'manoL', 'manoR', 'sentado', 'atrasmanoL', 'atrasmanoR'] as const;
export interface Hoja { c: HTMLCanvasElement; frames: { n: string; x: number; y: number }[] }

export function hojaDe(L: Look): Hoja {
  const S = FRAME, H = mk(S * 8, S * 4), frames: Hoja['frames'] = [];
  let i = 0;
  const put = (n: string, d: (g: G) => void, flip = false) => {
    const f: Lienzo = mk(S, S); d(f.g); outline(f.g, '#2a1930');
    const x = (i % 8) * S, y = Math.floor(i / 8) * S; i++;
    if (flip) { H.g.save(); H.g.translate(x + S, y); H.g.scale(-1, 1); H.g.drawImage(f.c, 0, 0); H.g.restore(); } else H.g.drawImage(f.c, x, y);
    frames.push({ n, x, y });
  };
  for (let k = 0; k < 4; k++) put('down' + k, (g) => frontal(g, L, k, '', false));
  for (let k = 0; k < 4; k++) put('up' + k, (g) => frontal(g, L, k, '', true));
  for (let k = 0; k < 4; k++) put('right' + k, (g) => lateral(g, L, k, ''));
  for (let k = 0; k < 4; k++) put('left' + k, (g) => lateral(g, L, k, ''), true);
  POSES.forEach((p) => p.startsWith('atras') ? put(p, (g) => frontal(g, L, 0, p.slice(5) as Pose, true)) : put(p, (g) => frontal(g, L, 0, p as Pose, false)));
  put('abrazoR', (g) => lateral(g, L, 0, 'abrazo')); put('abrazoL', (g) => lateral(g, L, 0, 'abrazo'), true);
  put('besoR', (g) => lateral(g, L, 0, 'beso')); put('besoL', (g) => lateral(g, L, 0, 'beso'), true);
  put('atrassentado', (g) => frontal(g, L, 0, 'sentado', true));
  return { c: H.c, frames };
}

/** Personaje secundario aleatorio pero estable según la semilla. */
export function lookNpc(seed: number, tema: 'fiesta' | 'ciudad' | 'familia' = 'ciudad'): Look {
  const r = rng(seed * 7919 + 13), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const mujer = r() > 0.5;
  const tops = tema === 'fiesta' ? ['#6d5a9e', '#c97b9b', '#4f7f8f', '#d6a65a', '#8a4d62', '#5c8a68', '#3c4470'] : ['#e07a5f', '#81b29a', '#f2cc8f', '#6d8fd1', '#c77dba', '#5fb0b7', '#d9d4e8'];
  return {
    piel: pick([PL, PJ, tri('#a8714a'), tri('#eec09a')]), pelo: pick([NEGRO, tri('#5a3a2c'), CANAS, tri('#8a5a3a'), BLANCO]),
    peinado: mujer ? pick(['largo', 'mono', 'cola'] as const) : 'corto', top: tri(pick(tops)), manga: pick([1, 2] as const),
    abajo: tri(pick(['#3a4a72', '#4a4658', '#6b4f5a', '#2f3a4a'])), estilo: mujer && r() > 0.5 ? 'falda' : 'pantalon',
    zapato: '#3a2a30', rubor: mujer, cejas: !mujer, gafas: r() > 0.75, saco: tema === 'fiesta' && !mujer ? pick(['#3a3a4d', '#4a4038', '#2f3f5a']) : undefined,
  };
}

/** Retrato para las cajas de diálogo (56×56). */
export function retrato(L: Look): HTMLCanvasElement {
  const { c, g } = mk(56, 56), P = L.piel, H = L.pelo, mujer = L.peinado !== 'corto', t = L.saco ? tri(L.saco) : L.top;
  if (L.velo) { R(g, '#e6dff2', 8, 14, 40, 42); R(g, '#d5cce6', 8, 46, 40, 10); }
  if (L.peinado === 'largo') { R(g, H[0], 9, 16, 38, 32); R(g, H[0], 11, 48, 34, 2); }
  if (L.peinado === 'cola') { R(g, H[0], 40, 22, 7, 24); }
  R(g, t[1], 12, 45, 32, 11); R(g, t[1], 9, 48, 38, 8); R(g, t[0], 40, 48, 7, 8); R(g, t[2], 13, 47, 3, 6);
  if (L.manga === 0) { R(g, P[1], 9, 47, 38, 5); R(g, L.top[1], 15, 45, 4, 8); R(g, L.top[1], 37, 45, 4, 8); }
  if (L.saco) { R(g, L.top[1], 22, 45, 12, 11); R(g, t[0], 21, 46, 1, 10); R(g, t[0], 34, 46, 1, 10); }
  R(g, P[0], 23, 40, 10, 7); R(g, P[1], 24, 42, 8, 4);
  if (L.cuello) { R(g, L.cuello, 17, 44, 7, 4); R(g, L.cuello, 32, 44, 7, 4); }
  if (L.patron === 'flores') [[14, 50], [20, 53], [36, 50], [41, 53], [28, 52]].forEach(([x, y]) => { R(g, L.patronC!, x, y, 2, 1); R(g, L.patronC!, x, y + 1); });
  if (L.patron === 'estrellas') [[14, 50], [20, 53], [36, 50], [41, 52], [28, 53]].forEach(([x, y]) => { R(g, L.patronC!, x, y, 1, 3); R(g, L.patronC!, x - 1, y + 1, 3, 1); });
  if (L.patron === 'nieve') for (let x = 11; x < 46; x += 4) R(g, '#fff', x, 51, 2, 1);
  if (L.patron === 'enfermera') { R(g, '#3a3547', 19, 45, 2, 9); R(g, '#3a3547', 35, 45, 2, 9); R(g, '#fff', 38, 50, 5, 5); R(g, '#e0304a', 40, 50, 1, 5); R(g, '#e0304a', 38, 52, 5, 1); }
  if (L.patron === 'corazon') { R(g, L.patronC!, 24, 51, 3, 2); R(g, L.patronC!, 29, 51, 3, 2); R(g, L.patronC!, 24, 52, 8, 3); }
  if (L.corbatin) { R(g, L.corbatin, 22, 47, 5, 5); R(g, L.corbatin, 29, 47, 5, 5); R(g, '#a8641a', 27, 48, 2, 3); R(g, '#fff', 38, 49, 4, 3); R(g, '#f7a8bf', 38, 48, 3, 2); }
  // rostro
  R(g, P[1], 16, 10, 24, 32); R(g, P[1], 13, 14, 30, 23); R(g, P[1], 14, 12, 28, 27); R(g, P[0], 18, 41, 20, 1); R(g, P[0], 40, 30, 2, 7); R(g, P[0], 38, 37, 2, 3); R(g, P[2], 16, 20, 3, 5);
  if (!mujer) { R(g, P[1], 11, 23, 2, 7); R(g, P[1], 43, 23, 2, 7); R(g, H[1], 18, 4, 20, 2); R(g, H[1], 15, 6, 26, 4); R(g, H[1], 13, 9, 30, 6); R(g, H[1], 13, 15, 4, 2); R(g, H[1], 24, 15, 5, 1); R(g, H[1], 37, 15, 6, 2); R(g, H[0], 13, 16, 2, 7); R(g, H[0], 41, 16, 2, 7); R(g, H[2], 19, 7, 10, 1); R(g, H[2], 17, 9, 5, 1); R(g, H[2], 26, 9, 5, 1); }
  else {
    R(g, H[1], 18, 4, 20, 2); R(g, H[1], 15, 6, 26, 4); R(g, H[1], 13, 9, 30, 4); R(g, H[2], 18, 7, 13, 1); R(g, H[2], 15, 9, 6, 1);
    R(g, H[1], 13, 13, 9, 3); R(g, H[1], 13, 16, 5, 4); R(g, H[1], 26, 13, 17, 2); R(g, H[1], 32, 15, 11, 2); R(g, H[1], 37, 17, 6, 4); R(g, H[0], 23, 10, 1, 4);
    if (L.peinado === 'largo') { R(g, H[1], 9, 13, 6, 34); R(g, H[1], 41, 13, 6, 34); R(g, H[0], 14, 20, 1, 26); R(g, H[0], 41, 20, 1, 26); R(g, H[2], 10, 18, 2, 7); R(g, H[2], 44, 18, 1, 6); }
    else { R(g, H[1], 12, 14, 2, 12); R(g, H[1], 42, 14, 2, 12); R(g, '#ffe08a', 12, 32, 2, 2); R(g, '#ffe08a', 42, 32, 2, 2); if (L.peinado === 'mono') { disc(g, H[1], 28, 3, 7, 3); } }
    if (L.florPelo) { flores(g, L.florPelo, 38, 12); flores(g, L.florPelo, 41, 16); }
  }
  [19, 32].forEach((x) => { R(g, '#fff', x, 24, 5, 5); R(g, '#3b2230', x + 1, 24, 3, 5); R(g, '#7a4a36', x + 2, 27, 2, 2); R(g, '#fff', x + 1, 24, 1, 2); R(g, '#2c1b2b', x - (mujer && x === 19 ? 1 : 0), 23, mujer ? 6 : 5, 1); });
  const ce = L.pelo[0] === BLANCO[0] ? '#cfcad6' : '#241826';
  if (L.cejas) { R(g, ce, 18, 19, 7, 2); R(g, ce, 31, 19, 7, 2); } else { R(g, ce, 19, 20, 5, 1); R(g, ce, 32, 20, 5, 1); }
  R(g, P[0], 27, 29, 3, 2); if (L.rubor) { R(g, '#f7a5a5', 16, 31, 4, 2); R(g, '#f7a5a5', 36, 31, 4, 2); }
  const b = mujer ? '#cf3f5a' : '#93423f'; R(g, b, 22, 33, 1, 1); R(g, b, 33, 33, 1, 1); R(g, b, 23, 34, 10, 1); R(g, '#fff', 24, 35, 8, 2); R(g, b, 24, 37, 8, 1);
  if (L.gafas) { const q = '#5b2a48'; [17, 30].forEach((x) => { R(g, q, x, 22, 9, 1); R(g, q, x, 30, 9, 1); R(g, q, x - 1, 23, 1, 7); R(g, q, x + 9, 23, 1, 7); }); R(g, q, 27, 25, 2, 1); }
  if (L.gorro === 'navidad') { const r = tri('#d23248'); R(g, r[1], 16, 3, 24, 8); R(g, r[1], 20, 1, 22, 3); R(g, r[0], 34, 3, 8, 6); R(g, '#fff', 12, 10, 32, 5); R(g, '#e3dce8', 12, 14, 32, 1); R(g, r[1], 41, 3, 6, 10); R(g, '#fff', 41, 12, 7, 7); }
  if (L.gorro === 'gorra') { const q = L.gorroC!; R(g, q[1], 15, 3, 26, 4); R(g, q[1], 12, 7, 32, 8); R(g, q[2], 17, 5, 10, 1); R(g, q[0], 10, 15, 36, 3); R(g, q[1], 12, 14, 32, 2); R(g, L.patronC!, 27, 7, 2, 4); R(g, L.patronC!, 25, 9, 4, 1); }
  outline(g, '#2a1930');
  return c;
}
