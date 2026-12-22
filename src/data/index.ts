import mundos from './worlds.json'; import recuerdos from './memories.json'; import logros from './achievements.json'; import rel from './relationship.json'; import textos from './dialogues.json';
export interface Mundo { id: string; scene: string; nombre: string; fecha: keyof typeof rel.fechas; lugar?: keyof typeof rel.lugares; cancion: string; outfit: string; logro: string; fotos: string[]; secreto?: boolean; item: { id: string; nombre: string; texto: string }; mapa: number[] }
export interface Recuerdo { id: string; archivo: string; titulo: string; fecha: string | null; mensajes: string[] }
export const MUNDOS = mundos as Mundo[]; export const RECUERDOS = recuerdos as Recuerdo[]; export const LOGROS = logros; export const REL = rel; export const TXT = textos;
export const mundo = (id: string): Mundo => MUNDOS.find((m) => m.id === id)!;
export const recuerdo = (id: string): Recuerdo => RECUERDOS.find((r) => r.id === id)!;
export const fechaTexto = (k: string | null): string => (k ? (rel.fechas as Record<string, { texto: string }>)[k]?.texto ?? '' : '').replace(/ (a|p)\. m\./, '\u00a0$1.\u00a0m.');
/** Ruta de una fotografía, compatible con subdirectorios de GitHub Pages. */
export const rutaFoto = (archivo: string): string => `${import.meta.env.BASE_URL}assets/photos/${encodeURIComponent(archivo)}`;
/** Cuántos mensajes secretos guarda cada mundo y desde qué número (suman 25). */
export const SECRETOS: Record<string, number[]> = { jardin: [0, 1], puente: [2, 3], hogar: [4, 5], navidad24: [6, 7], aventuras: [8, 9], equipo: [10], logros: [11, 12], navidad25: [13, 14], boda: [15, 16], playa: [17, 18], calasanz: [19, 20], familia: [21], navidad26: [22, 23], futuro: [24] };
