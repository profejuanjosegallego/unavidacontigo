import { h, ico, capa, boton, espera } from '../ui/dom'; import { audio } from '../systems/AudioManager'; import { TXT } from '../data'; import { input } from '../systems/InputManager'; import { icono } from '../art/icons'; import { mk, R, disc, hash } from '../art/draw';
const animo = () => TXT.animo[Math.floor(Math.random() * TXT.animo.length)];

/** Ordenar piezas tocándolas una por una. Si no coincide, se reinicia con un mensaje cariñoso. */
export function ordenar(op: { titulo: string; texto: string; piezas: { t: string; icono?: string }[]; orden: number[]; huecos: string[]; exito: string }): Promise<void> {
  return new Promise((fin) => {
    let sel: number[] = []; const msg = h('p.suave', {}, op.texto), huecos = op.huecos.map((t) => h('div.hueco', {}, h('small', {}, t), h('b')));
    const pinta = () => { huecos.forEach((q, i) => { const p = op.piezas[sel[i]]; q.lastElementChild!.replaceChildren(...(p ? [p.icono ? ico(p.icono, 32) : p.t] : [])); q.classList.toggle('lleno', !!p); }); bs.forEach((b, i) => (b.disabled = sel.includes(i))); };
    const pon = async (i: number) => { if (sel.length >= op.orden.length) return; sel.push(i); audio.sfx('poner'); pinta(); if (sel.length < op.orden.length) { (bs.find((b) => !b.disabled))?.focus(); return; } await espera(350); if (sel.every((v, k) => v === op.orden[k])) { msg.textContent = op.exito; c.el.firstElementChild!.classList.add('gana'); audio.sfx('estrella'); await espera(1500); c.cerrar(); fin(); } else { audio.sfx('error'); msg.textContent = animo(); sel = []; pinta(); bs[0].focus(); } };
    const bs = op.piezas.map((p, i) => boton([p.icono && ico(p.icono, 32), p.t], () => void pon(i), '.pieza'));
    const c = capa('.panel', [h('div.marco.ancho', {}, h('h2', {}, op.titulo), msg, h('div.huecos', {}, ...huecos), h('div.piezas', {}, ...bs))], { atras: () => { sel = []; pinta(); }, etiqueta: op.titulo }); pinta(); bs[0].focus();
  });
}

/** Máquina arcade: atrapar corazones. No se puede perder. */
export function arcade(): Promise<void> {
  return new Promise((fin) => {
    const W = 144, H = 150, { c: cv, g } = mk(W, H); cv.className = 'pix pantalla'; const META = 10; let x = W / 2, n = 0, t = 0, vivo = true, ant = performance.now(), puntero: number | null = null; const cae: { x: number; y: number; v: number; o: string }[] = [];
    const m = h('p.suave', {}, 'Mueve la canasta y atrapa diez corazones.'), marca = h('b', {}, '0 / ' + META);
    cv.addEventListener('pointerdown', (e) => { puntero = e.clientX; cv.setPointerCapture?.(e.pointerId); mueve(e); }); const mueve = (e: PointerEvent) => { if (puntero === null) return; const r = cv.getBoundingClientRect(); x = ((e.clientX - r.left) / r.width) * W; }; cv.addEventListener('pointermove', mueve); cv.addEventListener('pointerup', () => (puntero = null));
    let boti = 0; const lado = (d: number, s: string) => { const b = h<'button'>('button.btn.lado', { type: 'button', 'aria-label': d < 0 ? 'Izquierda' : 'Derecha' }, s); b.addEventListener('pointerdown', (e) => { e.preventDefault(); boti = d; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((q) => b.addEventListener(q, () => (boti = 0))); return b; };
    const c = capa('.panel', [h('div.marco.mueble', {}, h('h2', {}, 'ATRAPA CORAZONES'), cv, h('div.filab', {}, lado(-1, '◀'), marca, lado(1, '▶')), m)], { etiqueta: 'Atrapa corazones' });
    const bucle = (now: number) => {
      if (!vivo) return; const dt = Math.min(0.05, (now - ant) / 1000); ant = now; t -= dt; x = Math.max(12, Math.min(W - 12, x + (input.eje().x + boti) * 120 * dt));
      if (t <= 0) { t = 0.75; cae.push({ x: 14 + Math.random() * (W - 28), y: -12, v: 34 + Math.random() * 22 + n * 1.5, o: Math.random() > 0.2 ? 'corazon' : 'estrella' }); }
      R(g, '#15102b', 0, 0, W, H); for (let i = 0; i < 30; i++) R(g, i % 3 ? '#4a3f7a' : '#8f7fd0', hash(i, 1) * W, (hash(i, 2) * H + now / 60) % H); R(g, '#3a2a66', 0, H - 8, W, 8); R(g, '#6a4fb0', 0, H - 8, W, 1);
      for (let i = cae.length - 1; i >= 0; i--) { const k = cae[i]; k.y += k.v * dt; g.drawImage(icono(k.o), Math.round(k.x - 8), Math.round(k.y - 8)); if (k.y > H - 28 && k.y < H - 10 && Math.abs(k.x - x) < 17) { cae.splice(i, 1); n = Math.min(META, n + 1); marca.textContent = n + ' / ' + META; audio.sfx('corazon'); } else if (k.y > H + 8) { cae.splice(i, 1); m.textContent = 'Ese vuelve ahorita. Aquí nada se pierde.'; } }
      const X = Math.round(x); R(g, '#b98350', X - 13, H - 20, 26, 11); R(g, '#e4b27a', X - 14, H - 21, 28, 3); for (let i = -10; i < 12; i += 5) R(g, '#8a5a3c', X + i, H - 17, 1, 8); disc(g, '#e8385f', X, H - 14, 2);
      if (n >= META) { vivo = false; m.textContent = '¡Nuevo récord! LAU 999999'; audio.sfx('premio'); setTimeout(() => { c.cerrar(); fin(); }, 1700); return; } requestAnimationFrame(bucle);
    }; requestAnimationFrame(bucle);
  });
}

/** Unir seis estrellas para formar un corazón. */
export function constelacion(nombres: string[]): Promise<void> {
  return new Promise((fin) => {
    const P = [[50, 88], [16, 50], [28, 18], [50, 34], [72, 18], [84, 50]], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); let k = 0;
    const m = h('p.suave', {}, `Toca las estrellas en orden. Empieza por la 1: «${nombres[0]}».`), cielo = h('div.cielo');
    const une = (a: number, b: number) => { const l = document.createElementNS(NS, 'line'); ([['x1', P[a][0]], ['y1', P[a][1]], ['x2', P[b][0]], ['y2', P[b][1]]] as [string, number][]).forEach(([q, v]) => l.setAttribute(q, String(v))); svg.append(l); };
    const bs = P.map(([x, y], i) => { const b = h<'button'>('button.astro', { type: 'button', 'aria-label': `${i + 1}. ${nombres[i]}`, style: `left:${x}%;top:${y}%` }, ico('suenos', 32), h('span', {}, String(i + 1))); b.addEventListener('click', async () => { if (i !== k) { audio.sfx('error'); m.textContent = `Casi. Ahora busca «${nombres[k]}», la número ${k + 1}.`; return; } audio.sfx('corazon'); b.classList.add('on'); if (k) une(k - 1, k); k++; if (k < 6) { m.textContent = `Muy bien. Sigue la ${k + 1}: «${nombres[k]}».`; bs[k].focus(); return; } une(5, 0); cielo.classList.add('fin'); m.textContent = 'Todo lo que eres, unido, forma un corazón.'; audio.sfx('estrella'); await espera(2600); c.cerrar(); fin(); }); return b; });
    cielo.append(svg, ...bs); const c = capa('.panel', [h('div.marco.ancho', {}, h('h2', {}, 'La constelación de Laura'), cielo, m)], { etiqueta: 'La constelación de Laura' }); bs[0].focus();
  });
}
