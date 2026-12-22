// Uso: node tests/foto.mjs salida.png url [ancho] [alto]
import { chromium } from '@playwright/test';
const [, , out, url, w = 1280, h = 720] = process.argv;
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text())); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url); await p.waitForFunction(() => document.title === 'listo', null, { timeout: 20000 });
await p.screenshot({ path: out }); await b.close();
