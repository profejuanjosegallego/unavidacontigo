// Revisa la partitura: compases completos y notas fuertes consonantes con su acorde. Uso: node tests/musica.test.mjs
import { build } from 'vite'; import { mkdtempSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path'; import { pathToFileURL } from 'url';
const out = mkdtempSync(join(tmpdir(), 'lj-'));
await build({ logLevel: 'error', configFile: false, publicDir: false, build: { outDir: out, lib: { entry: 'src/audio/songs.ts', formats: ['es'], fileName: () => 's.mjs' } } });
const { CANCIONES, melodia, acorde, eventos } = await import(pathToFileURL(join(out, 's.mjs')).href);
let mal = 0;
for (const [id, c] of Object.entries(CANCIONES)) {
  let dur = 0;
  for (const p of c.forma) dur += eventos(c, p).largo * 60 / c.bpm;
  for (const [s, S] of Object.entries(c.secciones)) {
    const comp = S.ac.split(' '), n = melodia(S.mel), tot = S.mel.split(' ').reduce((a, q) => a + +q.split('/')[1], 0);
    if (tot !== comp.length * c.pulsos) { mal++; console.log('COMPAS', id, s, tot, comp.length * c.pulsos); }
    for (const x of n) { if (x.t % c.pulsos) continue; const a = acorde(comp[Math.floor(x.t / c.pulsos)].split('|')[0]); if (Math.min(...a.notas.map((k) => { const d = (((x.m - k) % 12) + 12) % 12; return Math.min(d, 12 - d); })) === 1) { mal++; console.log('ROCE', id, s, 'compas', x.t / c.pulsos + 1, x.m, comp[Math.floor(x.t / c.pulsos)]); } }
  }
  console.log(id.padEnd(11), c.titulo.padEnd(28), Math.round(dur) + ' s por vuelta');
}
process.exit(mal ? 1 : 0);
