import { MUNDOS, RECUERDOS, SECRETOS } from '../data';
import type { Ajustes } from './AudioManager';

const CLAVE = 'laura-y-juan', VERSION = 2;
export interface Partida {
  version: number; iniciada: boolean; intro: boolean; mundo: string; pos: Record<string, [number, number]>;
  desbloqueados: string[]; completados: string[]; recuerdos: string[]; objetos: string[]; logros: string[]; secretos: number[];
  banderas: Record<string, string[]>; codigos: number[]; final: boolean;
}
export interface Config { audio: Ajustes; textoRapido: boolean; sinAnimTexto: boolean; menosMovimiento: boolean }
const nueva = (): Partida => ({ version: VERSION, iniciada: false, intro: false, mundo: 'jardin', pos: {}, desbloqueados: ['jardin'], completados: [], recuerdos: [], objetos: [], logros: [], secretos: [], banderas: {}, codigos: [], final: false });
const cfgInicial = (): Config => ({ audio: { general: 0.8, musica: 0.75, efectos: 0.8, mudo: false }, textoRapido: false, sinAnimTexto: false, menosMovimiento: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false });

const textos = (v: unknown, ok?: (s: string) => boolean): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && (!ok || ok(x))))] : []);
const num = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

/** Guardado local versionado, tolerante a datos dañados o a la falta de localStorage. */
export class SaveManager {
  p: Partida = nueva(); cfg: Config = cfgInicial(); recuperada = false;
  constructor() { this.cargar(); }

  private leer(k: string): unknown { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch { this.recuperada = true; return null; } }
  private escribir(k: string, v: unknown): void { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('No se pudo guardar:', e); } }

  cargar(): void {
    const c = this.leer(CLAVE + ':config') as Partial<Config> | null;
    if (c && typeof c === 'object') { const b = cfgInicial(), a = (c.audio ?? {}) as Partial<Ajustes>; this.cfg = { audio: { general: num(a.general, b.audio.general), musica: num(a.musica, b.audio.musica), efectos: num(a.efectos, b.audio.efectos), mudo: !!a.mudo }, textoRapido: !!c.textoRapido, sinAnimTexto: !!c.sinAnimTexto, menosMovimiento: typeof c.menosMovimiento === 'boolean' ? c.menosMovimiento : b.menosMovimiento }; }
    const d = this.leer(CLAVE + ':partida'); if (d) this.p = this.sanear(d);
  }
  /** Valida cada campo y migra versiones anteriores: lo que no sirva vuelve a su valor inicial. */
  private sanear(d: unknown): Partida {
    const n = nueva(); if (typeof d !== 'object' || d === null || Array.isArray(d)) { this.recuperada = true; return n; }
    const o = d as Record<string, unknown>, mun = (s: string) => MUNDOS.some((m) => m.id === s);
    n.iniciada = !!o.iniciada; n.intro = !!o.intro; n.final = !!o.final; n.mundo = typeof o.mundo === 'string' && mun(o.mundo) ? o.mundo : 'jardin';
    n.completados = textos(o.completados, mun); n.desbloqueados = [...new Set(['jardin', ...textos(o.desbloqueados, mun)])]; n.recuerdos = textos(o.recuerdos, (s) => RECUERDOS.some((r) => r.id === s)); n.objetos = textos(o.objetos); n.logros = textos(o.logros);
    const enteros = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < max))] : []);
    n.secretos = enteros(o.secretos, 25); n.codigos = enteros(o.codigos, 3);
    if (o.banderas && typeof o.banderas === 'object') for (const [k, v] of Object.entries(o.banderas)) if (mun(k)) n.banderas[k] = textos(v);
    if (o.pos && typeof o.pos === 'object') for (const [k, v] of Object.entries(o.pos)) if (mun(k) && Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && isFinite(x))) n.pos[k] = [v[0], v[1]];
    return n;
  }
  guardar(): void { this.p.version = VERSION; this.escribir(CLAVE + ':partida', this.p); }
  guardarCfg(): void { this.escribir(CLAVE + ':config', this.cfg); }
  reiniciar(): void { this.p = nueva(); this.p.iniciada = true; this.guardar(); }

  tiene(m: string, b: string): boolean { return this.p.banderas[m]?.includes(b) ?? false; }
  marcar(m: string, b: string): void { const a = (this.p.banderas[m] ??= []); if (!a.includes(b)) { a.push(b); this.guardar(); } }
  agregar(k: 'desbloqueados' | 'completados' | 'recuerdos' | 'objetos' | 'logros', v: string): boolean { if (this.p[k].includes(v)) return false; this.p[k].push(v); this.guardar(); return true; }
  secreto(n: number): boolean { if (this.p.secretos.includes(n)) return false; this.p.secretos.push(n); this.guardar(); return true; }
  /** Permite revivir un mundo sin perder recuerdos, logros ni secretos. */
  revivir(m: string): void { delete this.p.banderas[m]; delete this.p.pos[m]; this.guardar(); }

  porcentaje(m: string): number {
    const s = SECRETOS[m] ?? [], sec = s.filter((n) => this.p.secretos.includes(n)).length / (s.length || 1), hecho = this.p.completados.includes(m);
    return Math.round(100 * ((hecho ? 0.8 : 0.8 * Math.min(0.9, (this.p.banderas[m]?.filter((b) => b.startsWith('p:')).length ?? 0) / 8)) + 0.2 * sec));
  }
  total(): number { return Math.round(MUNDOS.reduce((a, m) => a + this.porcentaje(m.id), 0) / MUNDOS.length); }
}
export const save = new SaveManager();
