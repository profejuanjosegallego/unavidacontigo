/**
 * Banda sonora original de «Laura & Juan: una vida contigo».
 * Melodías escritas nota a nota: NOTA/duración en pulsos (r = silencio). Un acorde por compás ("C|G" = dos en el mismo compás).
 * El motivo de «Nuestro destino» (mi–sol–la) reaparece transformado en los demás temas.
 */
export type Voz = 'flauta' | 'piano' | 'arpa' | 'cuerdas' | 'campana' | 'chip' | 'caja';
export type Patron = 'arpegio' | 'arpegio16' | 'sostenido' | 'bajo' | 'bajoVivo' | 'vals' | 'roto' | 'destellos' | 'ritmo' | 'staccato' | 'grave';
export interface Parte { s: string; voz?: Voz[]; vel?: number; octava?: number; ac: [Voz | 'bajo' | 'bateria', Patron, number?][] }
export interface Cancion { titulo: string; bpm: number; pulsos: number; tono?: number; mar?: boolean; reverb: number; secciones: Record<string, { ac: string; mel: string }>; forma: Parte[] }

const destinoA = { ac: 'Am F G Em Am F Dm7|G Am', mel: 'E5/1.5 G5/.5 A5/2 G5/1 E5/1 C5/2 D5/1.5 E5/.5 G5/1 D5/1 E5/4 E5/1.5 G5/.5 A5/1 C6/1 A5/1 G5/1 E5/2 D5/1 E5/1 G5/1 D5/1 A4/4' };
const destinoB = { ac: 'F G Em Am F G Dm7 Esus4|E', mel: 'A5/2 C6/1 D6/1 D6/1.5 C6/.5 B5/2 G5/1.5 A5/.5 G5/1 E5/1 A5/4 C6/1.5 D6/.5 E6/2 D6/1 C6/1 B5/1 G5/1 A5/1.5 G5/.5 F5/1 D5/1 E5/4' };
const destinoC = { ac: 'F G Am Am F G C C', mel: 'A5/1.5 G5/.5 E5/2 D5/1 E5/1 G5/2 E5/1.5 G5/.5 A5/2 r/1 C6/1 A5/1 G5/1 A5/1 C6/1 A5/2 B5/1 A5/1 G5/2 E5/1.5 D5/.5 C5/2 C5/4' };

export const CANCIONES: Record<string, Cancion> = {
  destino: {
    titulo: 'Nuestro destino', bpm: 70, pulsos: 4, reverb: 0.55, secciones: { A: destinoA, B: destinoB, C: destinoC },
    forma: [
      { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.8], ['cuerdas', 'sostenido', 0.45]] },
      { s: 'A', voz: ['piano'], ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.7]] },
      { s: 'B', voz: ['flauta', 'cuerdas'], ac: [['piano', 'roto', 0.7], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.8], ['campana', 'destellos', 0.35]] },
      { s: 'A', voz: ['flauta'], ac: [['piano', 'roto', 0.7], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.7]] },
      { s: 'C', voz: ['arpa'], octava: 0, ac: [['cuerdas', 'sostenido', 0.6], ['bajo', 'grave', 0.6]] },
    ],
  },
  conoci: {
    titulo: 'Cuando te conocí', bpm: 88, pulsos: 3, reverb: 0.4,
    secciones: {
      A: { ac: 'C G/B Am Em F C/E Dm7 G', mel: 'G4/1 C5/1 E5/1 D5/2 B4/1 C5/1 E5/1 A5/1 G5/3 A5/1 G5/1 E5/1 G5/2 E5/1 D5/1 E5/1 A4/1 D5/3' },
      D: { ac: 'C G/B Am Em F C/E Dm7|G C', mel: 'G4/1 C5/1 E5/1 G5/2 D5/1 C5/1 E5/1 A5/1 B5/2 G5/1 A5/1 C6/1 A5/1 G5/2 E5/1 D5/1.5 E5/.5 D5/1 C5/3' },
      B: { ac: 'Am Em F C Am Em Dm7 G', mel: 'A5/2 C6/1 B5/2 G5/1 F5/1 A5/1 C6/1 G5/3 A5/2 E6/1 B5/2 G5/1 F5/1 E5/1 D5/1 G5/3' },
    },
    forma: [
      { s: 'A', voz: ['piano'], ac: [['arpa', 'vals', 0.6]] }, { s: 'D', voz: ['piano'], ac: [['arpa', 'vals', 0.6], ['cuerdas', 'sostenido', 0.4]] },
      { s: 'B', voz: ['flauta'], ac: [['piano', 'vals', 0.6], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6]] }, { s: 'D', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6]] },
      { s: 'B', voz: ['campana', 'piano'], vel: 0.7, ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.5]] }, { s: 'D', voz: ['piano'], ac: [['arpa', 'vals', 0.6], ['cuerdas', 'sostenido', 0.4]] },
    ],
  },
  beso: {
    titulo: 'El primer beso', bpm: 62, pulsos: 4, reverb: 0.65,
    secciones: {
      A: { ac: 'Bm7 G D A Bm7 G Em7 A', mel: 'F#5/1.5 A5/.5 B5/2 A5/1 F#5/1 D5/2 F#5/1.5 E5/.5 D5/1 A4/1 E5/4 F#5/1.5 A5/.5 B5/1 D6/1 B5/2 A5/1 F#5/1 G5/1 F#5/1 E5/1 B4/1 E5/4' },
      B: { ac: 'G A F#m Bm G A D D', mel: 'B5/1.5 A5/.5 B5/2 C#6/1 B5/1 A5/2 A5/1.5 B5/.5 A5/1 F#5/1 F#5/4 G5/1 A5/1 B5/1 D6/1 E6/2 C#6/2 D6/4 r/4' },
    },
    forma: [
      { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.75]] }, { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.7], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.6]] },
      { s: 'B', voz: ['cuerdas', 'flauta'], ac: [['piano', 'roto', 0.7], ['cuerdas', 'sostenido', 0.55], ['bajo', 'bajo', 0.7], ['campana', 'destellos', 0.4]] },
      { s: 'A', voz: ['piano'], ac: [['cuerdas', 'sostenido', 0.6], ['arpa', 'arpegio', 0.5]] }, { s: 'B', voz: ['campana', 'piano'], vel: 0.7, ac: [['arpa', 'arpegio16', 0.45], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.6]] },
    ],
  },
  hogar: {
    titulo: 'Mi hogar eres tú', bpm: 90, pulsos: 4, reverb: 0.3,
    secciones: {
      A: { ac: 'G D/F# Em7 C G/B C Am7 D', mel: 'B4/1 D5/1 G5/2 F#5/1 E5/1 D5/2 E5/1 G5/1 B5/1 A5/1 G5/3 E5/1 D5/1 G5/1 B5/2 C6/1 B5/1 G5/2 A5/1.5 G5/.5 E5/1 C5/1 D5/4' },
      D: { ac: 'G D/F# Em7 C G/B C D7 G', mel: 'B4/1 D5/1 G5/2 F#5/1 E5/1 D5/2 E5/1 G5/1 B5/1 D6/1 C6/3 B5/1 B5/1 A5/1 G5/2 E5/1 G5/1 C6/2 A5/1.5 G5/.5 F#5/1 A5/1 G5/4' },
      B: { ac: 'Em C G D Em C Am7 D', mel: 'B5/2 G5/1 E5/1 E5/1 G5/1 C6/2 B5/1.5 A5/.5 G5/1 D5/1 A5/4 B5/2 D6/1 B5/1 C6/2 G5/2 A5/1 B5/1 C6/1 E5/1 D5/2 F#5/2' },
    },
    forma: [
      { s: 'A', voz: ['piano'], ac: [['piano', 'roto', 0.55], ['bajo', 'bajo', 0.6]] }, { s: 'D', voz: ['flauta'], ac: [['piano', 'roto', 0.55], ['arpa', 'arpegio', 0.4], ['bajo', 'bajo', 0.7]] },
      { s: 'B', voz: ['cuerdas'], ac: [['arpa', 'arpegio', 0.65], ['cuerdas', 'sostenido', 0.4], ['bajo', 'bajo', 0.7]] }, { s: 'D', voz: ['caja'], ac: [['piano', 'roto', 0.55], ['bajo', 'bajo', 0.7]] },
      { s: 'B', voz: ['flauta'], ac: [['piano', 'roto', 0.55], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.7]] }, { s: 'D', voz: ['piano'], ac: [['arpa', 'arpegio', 0.5], ['bajo', 'bajo', 0.6]] },
    ],
  },
  aventuras: {
    titulo: 'Aventuras contigo', bpm: 132, pulsos: 4, reverb: 0.16,
    secciones: {
      A: { ac: 'C G Am F C G F G', mel: 'E5/.5 G5/.5 C6/1 G5/.5 E5/.5 G5/1 D5/.5 G5/.5 B5/1 G5/1 D5/1 C5/.5 E5/.5 A5/1 E5/.5 A5/.5 B5/1 A5/1.5 G5/.5 F5/1 A5/1 G5/.5 E5/.5 G5/.5 C6/.5 E6/1 C6/1 D6/1 B5/.5 G5/.5 B5/2 A5/.5 C6/.5 A5/.5 F5/.5 A5/1 C6/1 B5/1.5 A5/.5 G5/2' },
      B: { ac: 'Am Em F C Dm7 F G G', mel: 'A5/1 C6/.5 A5/.5 E5/1 A5/1 G5/1 B5/.5 G5/.5 E5/2 F5/.5 A5/.5 C6/1 A5/1 F5/1 E5/.5 G5/.5 C6/1 G5/2 D5/.5 F5/.5 A5/1 D6/1 C6/1 A5/1 C6/1 F5/1 A5/1 G5/.5 A5/.5 B5/.5 D6/.5 G5/1 B5/1 D6/2 G5/2' },
      C: { ac: 'F G Em Am F G C C', mel: 'A5/2 C6/1 A5/1 B5/1.5 A5/.5 G5/2 G5/1 B5/1 E6/1 B5/1 C6/2 A5/2 A5/1 C6/1 F6/1 E6/1 D6/1.5 C6/.5 B5/2 C6/.5 G5/.5 E5/.5 G5/.5 C6/2 r/4' },
    },
    forma: [
      { s: 'A', voz: ['chip'], ac: [['chip', 'staccato', 0.4], ['bajo', 'bajoVivo', 0.8], ['bateria', 'ritmo', 0.6]] }, { s: 'A', voz: ['chip', 'campana'], ac: [['chip', 'staccato', 0.4], ['bajo', 'bajoVivo', 0.8], ['bateria', 'ritmo', 0.7]] },
      { s: 'B', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.6], ['bajo', 'bajoVivo', 0.8], ['bateria', 'ritmo', 0.6]] }, { s: 'C', voz: ['chip'], ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.35], ['bajo', 'bajoVivo', 0.8], ['bateria', 'ritmo', 0.7]] },
      { s: 'B', voz: ['caja'], ac: [['chip', 'staccato', 0.35], ['bajo', 'bajo', 0.8]] }, { s: 'C', voz: ['flauta', 'chip'], vel: 0.8, ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.4], ['bajo', 'bajoVivo', 0.8], ['bateria', 'ritmo', 0.7]] },
    ],
  },
  orgulloso: {
    titulo: 'Orgulloso de ti', bpm: 80, pulsos: 4, reverb: 0.45,
    secciones: {
      A: { ac: 'D A/C# Bm G D/F# G Em7 A', mel: 'A4/1 D5/1 F#5/1.5 E5/.5 E5/3 A4/1 B4/1 D5/1 F#5/1.5 A5/.5 B5/2 G5/2 A5/1.5 F#5/.5 D5/1 F#5/1 G5/1 A5/1 B5/2 E5/1 G5/1 B5/1 G5/1 A5/4' },
      B: { ac: 'Bm G D A Bm G A D', mel: 'B5/1.5 C#6/.5 D6/2 B5/1 A5/1 G5/2 A5/1 D6/1 F#6/1 D6/1 E6/2 C#6/2 D6/1.5 C#6/.5 B5/1 F#5/1 G5/1 B5/1 D6/2 C#6/1 B5/1 A5/1 E5/1 D5/4' },
    },
    forma: [
      { s: 'A', voz: ['piano'], ac: [['piano', 'roto', 0.55]] }, { s: 'A', voz: ['cuerdas'], ac: [['piano', 'roto', 0.6], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.7]] },
      { s: 'B', voz: ['flauta', 'cuerdas'], ac: [['piano', 'roto', 0.65], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.8], ['campana', 'destellos', 0.35]] },
      { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.7], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6]] }, { s: 'B', voz: ['piano', 'campana'], vel: 0.8, ac: [['arpa', 'arpegio16', 0.45], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.8]] },
    ],
  },
  diciembre: {
    titulo: 'Diciembre a tu lado', bpm: 104, pulsos: 3, reverb: 0.4,
    secciones: {
      A: { ac: 'G C G D Em C D G', mel: 'D5/1 G5/1 B5/1 C6/1 B5/1 G5/1 D6/2 B5/1 A5/3 G5/1 B5/1 E6/1 D6/1 C6/1 G5/1 A5/1 B5/1 F#5/1 G5/3' },
      B: { ac: 'C D Bm Em C G/B Am7 D', mel: 'E6/1 D6/1 C6/1 D6/2 A5/1 B5/1 F#5/1 B5/1 G5/3 C6/1 E6/1 C6/1 B5/2 G5/1 A5/1 C6/1 E5/1 D5/2 A5/1' },
    },
    forma: [
      { s: 'A', voz: ['caja'], ac: [['arpa', 'vals', 0.6]] }, { s: 'A', voz: ['campana', 'flauta'], vel: 0.8, ac: [['arpa', 'vals', 0.6], ['cuerdas', 'sostenido', 0.45], ['bajo', 'bajo', 0.6], ['bateria', 'destellos', 0.35]] },
      { s: 'B', voz: ['flauta'], ac: [['piano', 'vals', 0.6], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6], ['bateria', 'destellos', 0.35]] }, { s: 'A', voz: ['caja', 'cuerdas'], vel: 0.85, ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.45], ['bajo', 'bajo', 0.6], ['bateria', 'destellos', 0.4]] },
      { s: 'B', voz: ['piano'], ac: [['arpa', 'arpegio', 0.55], ['cuerdas', 'sostenido', 0.45]] }, { s: 'A', voz: ['piano', 'campana'], vel: 0.75, ac: [['arpa', 'vals', 0.6], ['cuerdas', 'sostenido', 0.4], ['bajo', 'bajo', 0.6], ['bateria', 'destellos', 0.3]] },
    ],
  },
  boda: {
    titulo: 'El día que te elegí', bpm: 66, pulsos: 4, reverb: 0.6,
    secciones: {
      A: { ac: 'F C/E Dm Bb F/A Bb Gm7 C', mel: 'C5/1 F5/1 A5/2 G5/1 E5/1 C5/2 D5/1 F5/1 A5/1 C6/1 Bb5/2 D5/1 F5/1 A5/1.5 G5/.5 F5/1 C5/1 D5/1 F5/1 Bb5/2 Bb5/1 A5/1 G5/1 D5/1 G5/2 C5/2' },
      B: { ac: 'Bb C Am Dm Bb C F F', mel: 'D6/1.5 C6/.5 Bb5/2 C6/1.5 Bb5/.5 G5/2 A5/1 C6/1 E6/1 C6/1 D6/3 A5/1 D6/1 Bb5/1 F5/1 Bb5/1 C6/1 G5/1 E5/1 G5/1 A5/1.5 G5/.5 F5/2 F5/4' },
      C: { ac: 'Dm Bb C Am Dm Bb Gm7|C F', mel: 'A5/1.5 C6/.5 D6/2 C6/1 A5/1 F5/2 G5/1.5 A5/.5 C6/1 G5/1 A5/4 A5/1.5 C6/.5 D6/1 F6/1 D6/1 C6/1 A5/1 F5/1 G5/1 A5/1 C6/1 G5/1 F5/4' },
    },
    forma: [
      { s: 'A', voz: ['piano'], ac: [['piano', 'roto', 0.55], ['cuerdas', 'sostenido', 0.35]] }, { s: 'B', voz: ['cuerdas'], ac: [['arpa', 'arpegio', 0.7], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.7]] },
      { s: 'C', voz: ['flauta'], ac: [['piano', 'roto', 0.65], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.7], ['campana', 'destellos', 0.45]] }, { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6]] },
      { s: 'B', voz: ['cuerdas', 'piano'], ac: [['arpa', 'arpegio16', 0.45], ['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.8], ['campana', 'destellos', 0.45]] },
    ],
  },
  atardecer: {
    titulo: 'Nuestro atardecer', bpm: 60, pulsos: 4, reverb: 0.6, mar: true,
    secciones: {
      A: { ac: 'Em C G D Em C Am7 Bm7', mel: 'E5/1 G5/1 B5/2 A5/1 G5/1 E5/2 D5/1.5 E5/.5 G5/1 B5/1 A5/4 B5/1.5 D6/.5 E6/2 D6/1 C6/1 G5/2 A5/1.5 G5/.5 E5/1 C5/1 D5/2 F#5/2' },
      B: { ac: 'C D Bm Em C D G G', mel: 'E5/1 G5/1 C6/2 A5/1 F#5/1 D5/2 F#5/1.5 A5/.5 B5/1 F#5/1 G5/3 E5/1 G5/1 C6/1 E6/1 C6/1 D6/1 A5/1 F#5/1 A5/1 B5/1.5 A5/.5 G5/2 r/4' },
    },
    forma: [
      { s: 'A', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.75]] }, { s: 'B', voz: ['flauta'], ac: [['arpa', 'arpegio', 0.75], ['cuerdas', 'sostenido', 0.5], ['bajo', 'bajo', 0.6]] },
      { s: 'A', voz: ['piano'], ac: [['cuerdas', 'sostenido', 0.6], ['arpa', 'arpegio', 0.5], ['bajo', 'grave', 0.6]] }, { s: 'B', voz: ['arpa', 'flauta'], ac: [['cuerdas', 'sostenido', 0.6], ['bajo', 'bajo', 0.6], ['campana', 'destellos', 0.3]] },
    ],
  },
  viejitos: {
    titulo: 'Hasta que seamos viejitos', bpm: 54, pulsos: 4, tono: -2, reverb: 0.7, secciones: { A: destinoA, B: destinoB, C: destinoC },
    forma: [
      { s: 'A', voz: ['piano'], ac: [['piano', 'roto', 0.5]] }, { s: 'C', voz: ['flauta'], ac: [['piano', 'roto', 0.55], ['cuerdas', 'sostenido', 0.5], ['bajo', 'grave', 0.5]] },
      { s: 'B', voz: ['cuerdas'], ac: [['arpa', 'arpegio', 0.6], ['cuerdas', 'sostenido', 0.55], ['bajo', 'bajo', 0.6]] }, { s: 'C', voz: ['caja'], ac: [['cuerdas', 'sostenido', 0.6], ['arpa', 'arpegio', 0.45], ['bajo', 'grave', 0.6]] },
    ],
  },
};

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CAL: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7] };
export interface Acorde { raiz: number; bajo: number; notas: number[] }
export function acorde(s: string): Acorde {
  const m = /^([A-G])([#b]?)(maj7|m7|sus4|m|7|)(?:\/([A-G])([#b]?))?$/.exec(s); if (!m) throw new Error('Acorde: ' + s);
  const alt = (x?: string) => (x === '#' ? 1 : x === 'b' ? -1 : 0), raiz = PC[m[1]] + alt(m[2]);
  return { raiz, bajo: m[4] ? PC[m[4]] + alt(m[5]) : raiz, notas: CAL[m[3]].map((i) => i + raiz) };
}
export function notaMidi(s: string): number { const m = /^([A-G])([#b]?)(\d)$/.exec(s)!; return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; }
export interface Nota { t: number; d: number; m: number }
export function melodia(s: string): Nota[] { let t = 0; const o: Nota[] = []; for (const q of s.split(/\s+/)) { const [n, d] = q.split('/'); const x = parseFloat(d); if (n !== 'r') o.push({ t, d: x, m: notaMidi(n) }); t += x; } return o; }

export interface Evento { t: number; d: number; m: number; v: number; voz: Voz | 'bajo' | 'bateria' }
/** Convierte una parte en eventos (tiempo en pulsos). */
export function eventos(c: Cancion, p: Parte): { ev: Evento[]; largo: number } {
  const S = c.secciones[p.s], P = c.pulsos, tr = c.tono ?? 0, ev: Evento[] = [], comp = S.ac.split(/\s+/);
  const voces = p.voz ?? [];
  melodia(S.mel).forEach((n) => voces.forEach((v, i) => ev.push({ t: n.t, d: n.d, m: n.m + tr + (p.octava ?? 0) * 12 + (v === 'cuerdas' ? -12 : 0) + (v === 'campana' && i ? 12 : 0), v: (p.vel ?? 1) * (i ? 0.55 : 1) * (n.t % P === 0 ? 1 : 0.88), voz: v })));
  comp.forEach((cm, k) => {
    const ac = cm.split('|'), len = P / ac.length;
    ac.forEach((a, j) => {
      const A = acorde(a), t0 = k * P + j * len, N = A.notas.map((x) => x + tr), n3 = N.length, tono = (i: number) => N[((i % n3) + n3) % n3] + 12 * Math.floor(i / n3);
      for (const [voz, pat, vel = 1] of p.ac) {
        const add = (t: number, d: number, m: number, v = 1) => ev.push({ t: t0 + t, d, m, v: vel * v, voz });
        const b = 36 + (((A.bajo + tr) % 12) + 12) % 12;
        switch (pat) {
          case 'arpegio': { const f = P === 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 4, 3, 2, 1]; for (let i = 0; i < len * 2; i++) add(i / 2, 1.4, 48 + tono(f[i % f.length]), i % 4 ? 0.62 : 0.85); break; }
          case 'arpegio16': for (let i = 0; i < len * 4; i++) add(i / 4, 1, 60 + tono([0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1][i % 16]), 0.5 + (i % 4 ? 0 : 0.25)); break;
          case 'sostenido': N.slice(0, 3).forEach((x) => add(0, len * 1.02, 48 + ((x % 12) + 12) % 12 + (((x % 12) + 12) % 12 < 4 ? 12 : 0), 0.7)); break;
          case 'bajo': add(0, len * 0.95, b); if (len >= 4) add(2.5, 1.4, b + 7 > 50 ? b : b + 7, 0.55); break;
          case 'grave': add(0, len, b); break;
          case 'bajoVivo': for (let i = 0; i < len * 2; i++) add(i / 2, 0.42, b + [0, 0, 12, 0, 7, 0, 12, 7][i % 8], i % 2 ? 0.6 : 0.9); break;
          case 'vals': add(0, 1.6, 12 + b, 0.9); for (const q of [1, 2]) if (q < len) for (const i of [1, 2]) add(q, 0.9, 60 + (((N[i] % 12) + 12) % 12) - (((N[i] % 12) + 12) % 12 > 7 ? 12 : 0), 0.5); break;
          case 'roto': [0, 2, 3, 4, 5, 4, 3, 2].slice(0, len * 2).forEach((q, i) => add(i / 2, 1.8, (i ? 48 : 36) + (i ? tono(q - 1) : ((N[0] % 12) + 12) % 12), i ? 0.5 : 0.9)); break;
          case 'staccato': for (let i = 1; i < len * 2; i += 2) for (const q of [1, 2]) add(i / 2, 0.2, 60 + tono(q), 0.6); break;
          case 'destellos': if (voz === 'bateria') { for (let i = 0; i < len; i++) add(i, 0.2, 90, i ? 0.5 : 0.8); } else { add(0.5, 2, 84 + (((N[2] % 12) + 12) % 12) - 12, 0.7); if (len > 2) add(2.5, 2, 84 + (((N[1] % 12) + 12) % 12) - 12, 0.55); } break;
          case 'ritmo': for (let i = 0; i < len * 2; i++) { add(i / 2, 0.1, 42, i % 2 ? 0.7 : 0.4); if (i % 8 === 0 || i % 8 === 5) add(i / 2, 0.2, 36, 1); if (i % 4 === 2) add(i / 2, 0.15, 38, 0.8); } break;
        }
      }
    });
  });
  return { ev: ev.sort((x, y) => x.t - y.t), largo: comp.length * P };
}
