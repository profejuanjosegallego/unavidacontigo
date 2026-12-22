import { mk, noise, hash, hex, R, type G } from './draw';

export const T = 16;
export type Suelo = 'cesped' | 'prado' | 'otono' | 'camino' | 'piedra' | 'agua' | 'mar' | 'arena' | 'humeda' | 'madera' | 'maderaC' | 'baldosa' | 'terrazo' | 'marmol' | 'nieve' | 'asfalto' | 'plaza' | 'pista' | 'cancha' | 'alfombra' | 'puente' | 'vacio' | 'negro' | 'tierra';
type RGB = [number, number, number];
const p = (...c: string[]): RGB[] => c.map(hex);
const PAL: Record<Suelo, RGB[]> = {
  cesped: p('#4f8f4d', '#5fa254', '#74b55d'), prado: p('#5f9a58', '#74b060', '#90c56c'), otono: p('#9a7a3e', '#b8924a', '#cfae5c'),
  camino: p('#cda46e', '#dfbb84', '#ecd09d', '#b58a59'), tierra: p('#8f6444', '#a87a52', '#bc9064', '#75503a'), piedra: p('#8f8aa0', '#a5a0b4', '#bab6c6', '#6f6a82'),
  agua: p('#2c5f9c', '#3b77b5', '#5a9acb', '#9fd4ea'), mar: p('#1f7f9e', '#2f9cb3', '#58bfc4', '#b9f0e6'),
  arena: p('#e8c98f', '#f3dba6', '#faeac0', '#d4b078'), humeda: p('#c9a673', '#d6b581', '#dfc293', '#b89464'),
  madera: p('#a56a42', '#b87b4d', '#c78c5b', '#8a5536'), maderaC: p('#c99a68', '#d8ad79', '#e4bf8d', '#b08253'), baldosa: p('#d9e2e4', '#e9f0ef', '#f6faf7', '#bccaca'),
  terrazo: p('#d3cdc1', '#ddd8cd', '#e8e4da', '#5a5550'), marmol: p('#dcd6dd', '#e9e4e9', '#f6f3f6', '#c3bbc8'), nieve: p('#d5e0f0', '#e6eef8', '#f8fbff', '#b9c8e0'),
  asfalto: p('#54526a', '#5e5c75', '#6a6882', '#4a485e'), plaza: p('#c9b3a0', '#d6c2ae', '#e2d1bd', '#a99380'),
  pista: p('#a9402f', '#bb4c38', '#c95a44', '#8f3327'), cancha: p('#4a9a4a', '#5bab52', '#69b85b', '#3f8841'), alfombra: p('#a32c3f', '#b83a4c', '#c94f5e', '#d9a441'),
  puente: p('#9a6843', '#ae7a50', '#bf8c60', '#6f472f'), vacio: p('#1c1530', '#1c1530', '#1c1530', '#1c1530'), negro: p('#120d20', '#120d20', '#120d20', '#120d20'),
};
/** Altura visual: los bordes proyectan sombra sobre lo más bajo. */
const ALTO: Partial<Record<Suelo, number>> = { cesped: 3, prado: 3, otono: 3, nieve: 3, camino: 2, tierra: 2, arena: 2, humeda: 1, plaza: 2, piedra: 2, agua: 0, mar: 0, puente: 4, asfalto: 1, pista: 2, cancha: 2 };
const LISOS = new Set<Suelo>(['madera', 'maderaC', 'baldosa', 'terrazo', 'marmol', 'alfombra', 'puente', 'vacio', 'negro', 'pista', 'asfalto', 'plaza', 'cancha']);

function color(t: Suelo, x: number, y: number): RGB {
  const P = PAL[t], r = hash(x, y, 3), n = noise(x / 22, y / 18, 5) + (r - 0.5) * 0.16;
  switch (t) {
    case 'cesped': case 'prado': case 'otono': return n > 0.62 ? P[2] : n < 0.36 ? P[0] : P[1];
    case 'camino': case 'tierra': case 'arena': case 'humeda': return r < 0.018 ? P[3] : n > 0.6 ? P[2] : n < 0.34 ? P[0] : P[1];
    case 'nieve': return r < 0.008 ? P[3] : n > 0.5 ? P[2] : n < 0.32 ? P[0] : P[1];
    case 'agua': case 'mar': { const w = Math.sin(y * 0.55 + noise(x / 14, y / 7, 9) * 9); return w > 0.985 ? P[3] : w > 0.72 ? P[2] : w < -0.55 ? P[0] : P[1]; }
    case 'madera': case 'maderaC': case 'puente': {
      const v = t === 'puente', a = v ? x : y, b = v ? y : x, f = Math.floor(a / 8);
      if (((a % 8) + 8) % 8 === 7) return P[3];
      if (!v && (b + f * 37) % 52 === 0) return P[3];
      const g = hash(Math.floor(b / 7), f * 5 + (a % 8), 2); return g > 0.86 ? P[2] : g < 0.12 ? P[0] : hash(f, 1, 8) > 0.5 ? P[1] : g > 0.5 ? P[1] : P[0];
    }
    case 'baldosa': { const c = (Math.floor(x / 16) + Math.floor(y / 16)) & 1; return x % 16 === 0 || y % 16 === 0 ? P[3] : c ? P[1] : (x % 16 < 3 && y % 16 < 3) ? P[2] : P[0]; }
    case 'marmol': return x % 32 === 0 || y % 32 === 0 ? P[3] : noise(x / 9 + y / 14, y / 6, 4) > 0.72 ? P[0] : r > 0.96 ? P[2] : P[1];
    case 'terrazo': { const q = hash(x >> 1, y >> 1, 6); return q < 0.022 ? [128, 122, 116] : q < 0.08 ? [196, 180, 158] : q < 0.2 ? [245, 243, 238] : n > 0.5 ? P[1] : P[0]; }
    case 'piedra': case 'plaza': { const f = Math.floor(y / 8), o = (f & 1) * 8, s = Math.floor((x + o) / 16); if (y % 8 === 0 || (x + o) % 16 === 0) return P[3]; const q = hash(s, f, 7); return y % 8 === 1 ? P[2] : q > 0.66 ? P[2] : q < 0.33 ? P[0] : P[1]; }
    case 'asfalto': return r < 0.03 ? P[3] : r > 0.97 ? P[2] : n > 0.55 ? P[1] : P[0];
    case 'pista': return r < 0.06 ? P[3] : r > 0.9 ? P[2] : n > 0.5 ? P[1] : P[0];
    case 'cancha': return (Math.floor(x / 48) & 1) ? (r > 0.85 ? P[2] : P[1]) : (r > 0.85 ? P[1] : P[0]);
    case 'alfombra': return (x + y) % 8 === 0 && (x - y) % 8 === 0 ? P[2] : r > 0.92 ? P[0] : P[1];
    default: return P[1];
  }
}

export interface Cuarto { x: number; y: number; w: number; h: number; piso: Suelo; pared: string; pared2?: string; zocalo?: string; estilo?: 'rayas' | 'liso' | 'ladrillo' | 'puntos' | 'troncos' }

/** Terreno pintado por celdas de medio tile con bordes orgánicos. */
export class Terreno {
  readonly nx: number; readonly ny: number; private a: Suelo[];
  cuartos: Cuarto[] = [];
  /** Pasos abiertos entre cuartos (en tiles). */
  pasos: { x: number; y: number; w: number; h: number; piso: Suelo }[] = [];
  constructor(readonly w: number, readonly h: number, base: Suelo, public organico = true) { this.nx = w * 2; this.ny = h * 2; this.a = new Array(this.nx * this.ny).fill(base); }
  set(cx: number, cy: number, t: Suelo): void { if (cx >= 0 && cy >= 0 && cx < this.nx && cy < this.ny) this.a[cy * this.nx + cx] = t; }
  /** Suelo en coordenadas de tile. */
  get(tx: number, ty: number): Suelo { const x = Math.min(this.nx - 1, Math.max(0, Math.floor(tx * 2))), y = Math.min(this.ny - 1, Math.max(0, Math.floor(ty * 2))); return this.a[y * this.nx + x]; }
  rect(t: Suelo, x: number, y: number, w: number, h: number): this { for (let j = y * 2; j < (y + h) * 2; j++) for (let i = x * 2; i < (x + w) * 2; i++) this.set(Math.floor(i), Math.floor(j), t); return this; }
  ovalo(t: Suelo, cx: number, cy: number, rx: number, ry: number): this { for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const a = (i / 2 + 0.25 - cx) / rx, b = (j / 2 + 0.25 - cy) / ry; if (a * a + b * b <= 1) this.set(i, j, t); } return this; }
  camino(t: Suelo, pts: [number, number][], ancho = 2): this {
    for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3) + 1; for (let i = 0; i <= n; i++) this.ovalo2(t, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, ancho / 2); }
    return this;
  }
  private ovalo2(t: Suelo, cx: number, cy: number, r: number): void { for (let j = Math.floor((cy - r) * 2); j <= (cy + r) * 2; j++) for (let i = Math.floor((cx - r) * 2); i <= (cx + r) * 2; i++) if (Math.hypot(i / 2 + 0.25 - cx, j / 2 + 0.25 - cy) <= r) this.set(i, j, t); }
  cuarto(c: Cuarto): this { this.cuartos.push(c); this.rect(c.piso, c.x, c.y, c.w, c.h); return this; }

  pintar(): HTMLCanvasElement {
    const W = this.w * T, H = this.h * T, { c, g } = mk(W, H), img = g.createImageData(W, H), d = img.data, tipos: Suelo[] = new Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let t = this.a[(y >> 3) * this.nx + (x >> 3)];
      if (this.organico) {
        const sx = x + (noise(x / 7, y / 7, 21) - 0.5) * 9, sy = y + (noise(x / 7, y / 7, 22) - 0.5) * 9;
        const o = this.a[Math.min(this.ny - 1, Math.max(0, sy >> 3)) * this.nx + Math.min(this.nx - 1, Math.max(0, sx >> 3))];
        if (!LISOS.has(t) && !LISOS.has(o)) t = o;
      }
      tipos[y * W + x] = t;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, t = tipos[i]; let k = color(t, x, y), f = 1; const a = ALTO[t] ?? 2;
      if (this.organico) {
        const up = y > 0 ? tipos[i - W] : t, up3 = y > 3 ? tipos[i - 3 * W] : t, dn = y < H - 1 ? tipos[i + W] : t, lf = x > 0 ? tipos[i - 1] : t;
        if (up3 !== t && (ALTO[up3] ?? 2) > a) f = a === 0 ? 0.68 : 0.82;
        if (dn !== t && (ALTO[dn] ?? 2) < a) f = 0.72; else if (up !== t && (ALTO[up] ?? 2) < a && a >= 3) f = 1.13; else if (lf !== t && (ALTO[lf] ?? 2) > a) f = 0.86;
        if (a === 0 && ((up !== t && (ALTO[up] ?? 2) > 0) || (dn !== t && (ALTO[dn] ?? 2) > 0))) { k = PAL[t][3]; f = 1; }
      }
      d[i * 4] = Math.min(255, k[0] * f); d[i * 4 + 1] = Math.min(255, k[1] * f); d[i * 4 + 2] = Math.min(255, k[2] * f); d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    this.detalles(g); this.cuartos.forEach((q) => paredes(g, q));
    this.pasos.forEach((q) => { for (let y = q.y * T; y < (q.y + q.h) * T; y++) for (let x = q.x * T; x < (q.x + q.w) * T; x++) { const k = color(q.piso, x, y); R(g, `rgb(${k[0]},${k[1]},${k[2]})`, x, y); } R(g, '#2a1f3d', q.x * T, q.y * T - 3, q.w * T, 3); R(g, 'rgba(30,15,45,.25)', q.x * T, q.y * T, q.w * T, 3); });
    return c;
  }

  private detalles(g: G): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const t = this.get(x + 0.5, y + 0.5), r = hash(x, y, 77), X = x * T + Math.floor(hash(x, y, 1) * 9), Y = y * T + 3 + Math.floor(hash(x, y, 2) * 8);
      if (['a', 'b'].some((_, k) => this.get(x + k * 0.5, y + k * 0.5) !== t)) continue;
      if (t === 'cesped' || t === 'prado' || t === 'otono') {
        const o = t === 'otono' ? '#8a6a34' : '#3f7d45', l = t === 'otono' ? '#e3c46c' : '#93cc72';
        if (r < 0.3) { R(g, o, X, Y, 1, 3); R(g, o, X + 2, Y - 1, 1, 4); R(g, o, X + 4, Y, 1, 3); R(g, l, X + 1, Y, 1, 2); R(g, l, X + 3, Y, 1, 2); }
        else if (r < 0.4) { const c = ['#ffffff', '#ffd166', '#f7a1c0', '#c9b2ff'][Math.floor(hash(x, y, 8) * 4)]; for (const [a, b] of [[0, 0], [5, 3], [2, 6]]) { R(g, c, X + a, Y + b, 3, 1); R(g, c, X + a + 1, Y + b - 1, 1, 3); R(g, '#e8973e', X + a + 1, Y + b); } }
      } else if ((t === 'arena' || t === 'camino') && r < 0.07) { R(g, '#b9905c', X, Y, 3, 2); R(g, '#f7e6bd', X, Y, 2, 1); }
      else if (t === 'nieve' && r < 0.14) { R(g, '#ffffff', X, Y, 5, 1); R(g, '#c4d3ea', X, Y + 1, 6, 1); }
    }
  }
}

export function paredes(g: G, q: Cuarto): void {
  const X = q.x * T, Y = q.y * T, W = q.w * T, H = q.h * T, h = 44, b = q.pared, b2 = q.pared2 ?? b, z = q.zocalo ?? '#7a4d34', techo = '#2a1f3d';
  R(g, b, X, Y, W, h);
  if (q.estilo === 'rayas') for (let x = 0; x < W; x += 16) R(g, b2, X + x, Y, 8, h);
  if (q.estilo === 'puntos') for (let y = 6; y < h; y += 8) for (let x = 0; x < W; x += 12) R(g, b2, X + x + ((y / 8) & 1) * 6, Y + y, 2, 2);
  if (q.estilo === 'ladrillo') for (let y = 0; y < h; y += 5) for (let x = -8; x < W; x += 9) { const r = hash(x, y, 4), xx = Math.max(0, x + ((y / 5) & 1) * 4); R(g, r > 0.7 ? b2 : r < 0.25 ? '#b98a44' : b, X + xx, Y + y, 8, 4); R(g, '#a77a3c', X + xx, Y + y + 4, 9, 1); }
  if (q.estilo === 'troncos') for (let y = 0; y < h; y += 8) { R(g, b2, X, Y + y, W, 2); R(g, '#5e3a28', X, Y + y + 7, W, 1); for (let x = 5; x < W; x += 37) R(g, '#6d452e', X + x + (y % 16) * 2, Y + y + 3, 6, 1); }
  R(g, 'rgba(255,245,220,.16)', X, Y + 5, W, 2); R(g, 'rgba(30,15,50,.22)', X, Y, W, 5);
  R(g, z, X, Y + h - 6, W, 6); R(g, 'rgba(255,255,255,.22)', X, Y + h - 6, W, 1); R(g, 'rgba(30,15,45,.25)', X, Y + h, W, 5);
  R(g, techo, X - 6, Y - 8, W + 12, 8); R(g, '#43335f', X - 6, Y - 8, W + 12, 2); R(g, techo, X - 6, Y - 8, 6, H + 14); R(g, techo, X + W, Y - 8, 6, H + 14); R(g, techo, X - 6, Y + H, W + 12, 8); R(g, '#43335f', X, Y + H, W, 2);
  R(g, 'rgba(30,15,45,.18)', X, Y + h, 4, H - h);
}
