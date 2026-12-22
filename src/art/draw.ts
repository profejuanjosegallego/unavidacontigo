/** Utilidades de dibujo pixel a pixel (sin antialiasing). */
export type G = CanvasRenderingContext2D;
export interface Lienzo { c: HTMLCanvasElement; g: G }

export function mk(w: number, h: number): Lienzo {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  return { c, g };
}

/** Rectángulo sólido. */
export function R(g: G, col: string, x: number, y: number, w = 1, h = 1): void {
  g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(x: number, y: number, s = 0): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ruido suave 0..1 */
export function noise(x: number, y: number, s = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}

export function disc(g: G, col: string, cx: number, cy: number, rx: number, ry = rx): void {
  g.fillStyle = col;
  for (let y = Math.ceil(-ry); y <= ry; y++) {
    const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1))));
    g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}

/** Volumen sombreado con textura (follaje, arbustos, piedras). pal: oscuro → claro */
export function ball(g: G, pal: string[], cx: number, cy: number, rx: number, ry: number, seed = 1, tex = 0.9): void {
  for (let y = Math.floor(-ry - 1); y <= ry + 1; y++) for (let x = Math.floor(-rx - 1); x <= rx + 1; x++) {
    const nx = x / rx, ny = y / ry, d = nx * nx + ny * ny;
    const n = noise((x + cx) / 2.6, (y + cy) / 2.2, seed);
    if (d > 0.82 + n * 0.3) continue;
    const l = -nx * 0.42 - ny * 0.75 + (n - 0.5) * tex + 0.08;
    const i = l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0;
    R(g, pal[Math.min(i, pal.length - 1)], cx + x, cy + y);
  }
}

/** Contorno de 1px alrededor de todo lo opaco. */
export function outline(g: G, col = '#2b1b33', x0 = 0, y0 = 0, w = g.canvas.width, h = g.canvas.height): void {
  const d = g.getImageData(x0, y0, w, h).data;
  const op = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
  g.fillStyle = col;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!op(x, y) && d[(y * w + x) * 4 + 3] < 40 && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) g.fillRect(x0 + x, y0 + y, 1, 1);
}

export function line(g: G, col: string, x0: number, y0: number, x1: number, y1: number, w = 1): void {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) R(g, col, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w);
}

/** Dibuja un mapa ASCII con paleta ('.' y ' ' = transparente). */
export function ascii(g: G, rows: string[], pal: Record<string, string>, x = 0, y = 0): void {
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) R(g, c, x + i, y + j); } });
}

export function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number): string {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
/** Tres tonos a partir de uno: sombra, base, luz. */
export function tri(c: string): [string, string, string] {
  return [mix(c, '#241536', 0.32), c, mix(c, '#fff4d8', 0.35)];
}
