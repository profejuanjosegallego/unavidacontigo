// Fotografía mapas completos. Uso: node tests/recorrido.mjs carpeta [Escena...]
import { chromium } from '@playwright/test'; import { readFileSync } from 'fs';
const [, , dir, ...f] = process.argv; const M = JSON.parse(readFileSync('src/data/worlds.json', 'utf8')); const esc = f.length ? f : ['MainMenuScene', 'WorldMapScene', ...M.map((m) => m.scene)];
const b = await chromium.launch({ channel: 'chrome' }); const base = process.env.URL ?? 'http://localhost:5199/?prueba';
const uno = async (s) => {
  const mapa = M.some((m) => m.scene === s) || s === 'WorldMapScene'; const p = await b.newPage({ viewport: { width: 1000, height: 660 } }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU|WebGL|GL Driver/.test(m.text()) && console.log(s, m.type(), m.text().slice(0, 300))); p.on('pageerror', (e) => console.log(s, 'PAGEERR', e.message, e.stack?.split('\n')[1]));
  await p.addInitScript((M) => { localStorage.setItem('laura-y-juan:partida', JSON.stringify({ version: 2, iniciada: true, intro: true, mundo: 'jardin', desbloqueados: M.map((m) => m.id), completados: [], banderas: Object.fromEntries(M.map((m) => [m.id, ['visto', 'hablo']])) })); }, M);
  await p.goto(base); await p.waitForFunction(() => window.__lj?.juego.scene.isActive('MainMenuScene')); if (s !== 'MainMenuScene') await p.evaluate((s) => { const g = window.__lj.juego; g.scene.stop('MainMenuScene'); g.scene.start(s); }, s); await p.waitForTimeout(700);
  if (mapa) await p.evaluate((s) => { const g = window.__lj.juego, sc = g.scene.getScene(s), t = sc.ter ?? { w: 60, h: 40 }; const w = t.w * 16; g.scale.setZoom(1000 / Math.min(w, 1000)); g.scale.resize(Math.min(w, 1500), t.h * 16); if (w > 1000) g.scale.setZoom(1000 / Math.min(w, 1500)); }, s);
  await p.waitForTimeout(mapa ? 3600 : 1500); if (mapa) await p.addStyleTag({ content: '#ui{display:none}' }); await p.waitForTimeout(150); await p.screenshot({ path: `${dir}/${s}.png` }); await p.close();
};
for (let i = 0; i < esc.length; i += 4) await Promise.all(esc.slice(i, i + 4).map((s) => uno(s).catch((e) => console.log(s, 'FALLO', e.message.slice(0, 200))))); await b.close();
