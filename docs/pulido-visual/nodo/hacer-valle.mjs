// Campamento 60 · arma la maqueta del valle (valle.html y fondos/): el pueblo de la app de verdad, recortado a 320, 390, 1440 y 1920 px, y
// encima lo nuevo dibujado en SVG: el toque del bloque (la campana que se mece, la luz del arco y los arcos a los lados) y los momentos
// raros (los farolitos del mil, del halving y del millón). La campana de verdad se esconde en el fondo y se redibuja para poder mecerla.
// La escena no cambia con el tema: «claro» enseña el día (y el atardecer en lo raro) y «oscuro» la noche de las 20:30 (antes de las 22).
// Uso: node hacer-valle.mjs <raíz con tests/node_modules> [raíz del repo que se sirve]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MODS = process.argv[2], RAIZ = process.argv[3] ?? path.resolve(AQUI, '../../..');
const { chromium } = createRequire(path.join(MODS, 'tests', 'x.js'))('playwright');
fs.mkdirSync(path.join(AQUI, 'fondos'), { recursive: true });
const TAM = [[320, 640], [390, 844], [1440, 900], [1920, 1080]];
// [nombre, hora, para qué]: el toque de cerca (pueblo) y lo raro (pueblo y cielo, más alto).
const MOMENTOS = [['dia', 9.5, 'toque'], ['noche', 20.5, 'toque'], ['atardecer', 18.3, 'raro'], ['noche', 20.5, 'raro']];
const puerto = () => new Promise((res) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const port = await puerto();
const srv = spawn('python3', [path.join(RAIZ, 'tests', 'servidor_prueba.py'), String(port), 'anio'], { stdio: 'ignore', env: { ...process.env, FECHA_PRUEBA: '2026-11-24' } });
const url = `http://127.0.0.1:${port}`;
for (let i = 0; i < 200; i++) { try { if ((await fetch(`${url}/healthz`)).ok) break; } catch { /* aún no */ } await new Promise((r) => setTimeout(r, 200)); }
const nav = await chromium.launch();
const f = (n) => Number(n.toFixed(1));
const figs = [];
try {
  for (const [w, h] of TAM) for (const [momento, hora, uso] of MOMENTOS) {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 900, hasTouch: w < 900 });
    const p = await ctx.newPage();
    await p.addInitScript(([hr]) => { for (const [k, v] of [['libro.hora', String(hr)], ['libro.dia', '2027-02-10'], ['libro.efectos', 'ninguno'], ['libro.tema', 'claro'], ['libro.avisos.preguntado', '1'], ['libro.madrugada', '0']]) localStorage.setItem(k, v); }, [hora]);
    await p.goto(`${url}/login`, { waitUntil: 'networkidle' });
    await p.fill('input[autocomplete="username"]', 'Daf3r');
    await p.fill('input[autocomplete="current-password"]', 'clave-de-prueba-12');
    await Promise.all([p.waitForURL('**/*'), p.click('button[type=submit], .guardar')]);
    await p.waitForTimeout(3000);
    for (let k = 0; k < 4 && await p.locator('dialog[open]').count(); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    const g = await p.evaluate(() => {
      const q = (s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; };
      const rgb = (c) => { const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]} ${d[1]} ${d[2]})`; };
      const cam = document.querySelector('.v-ig-campana'), cs = getComputedStyle(document.documentElement), noche = document.documentElement.dataset.cielo === 'noche';
      // Los arcos: de noche, la cal (--nieve); el resto del día, el oscuro del hueco del campanario apagado. La luz del arco: la cálida de las ventanas.
      const o = { cam: q('.v-ig-campana'), plaza: q('.v-plaza'), pueblo: q('.v-pueblo'), bronce: rgb(getComputedStyle(cam).fill), cal: noche ? rgb(cs.getPropertyValue('--nieve')) : rgb(`color-mix(in oklab, #2e2219 60%, ${cs.getPropertyValue('--monte-sombra')})`), luz: noche ? '#fff0c4' : '#ffcf7a' };
      for (const e of document.querySelectorAll('#anotar, .dock, nav.pestanas, #barra, svg.v-capa-campana')) e.style.visibility = 'hidden';
      return o;
    });
    const tel = w < 900, alto = uso === 'raro' ? (tel ? 250 : 300) : (tel ? 70 : 110);
    const clip = { x: 0, y: Math.round(g.pueblo.y - alto), width: Math.min(w, uso === 'raro' ? 700 : 520), height: Math.round(g.pueblo.h + alto - (tel ? 10 : 0)) };
    const nombre = `${uso === 'raro' ? 'cielo' : 'valle'}-${w}-${momento}.jpg`;
    await p.screenshot({ path: path.join(AQUI, 'fondos', nombre), clip, type: 'jpeg', quality: 82 });
    figs.push({ w, momento, uso, nombre, W: clip.width, H: clip.height, bronce: g.bronce, cal: g.cal, luz: g.luz,
      x: f(g.cam.x + g.cam.w / 2 - clip.x), y: f(g.cam.y + g.cam.h / 2 - clip.y), bw: f(g.cam.w), bh: f(g.cam.h), px: f(g.plaza.x + g.plaza.w / 2 - clip.x), py: f(g.plaza.y - clip.y) });
    await ctx.close();
  }
} finally { await nav.close(); srv.kill(); }

/** Un farolito de papel (halo, cuerpo y llama) en (x, y), a escala u; `oro`: el décimo del millón. */
const farol = (x, y, u, oro = false) => `<circle class="n-halo${oro ? ' oro' : ''}" cx="${f(x)}" cy="${f(y)}" r="${f((oro ? 9 : 6.5) * u)}"/><path class="n-farol${oro ? ' oro' : ''}" d="M${f(x - 2.4 * u)} ${f(y - 3.2 * u)}h${f(4.8 * u)}l${f(-0.8 * u)} ${f(6 * u)}h${f(-3.2 * u)}Z"/><circle class="n-llama" cx="${f(x)}" cy="${f(y + 1.5 * u)}" r="${f(1.05 * u)}"/>`;
/** El toque: `toques` pares de arcos a los lados del campanario, la luz que se asoma al arco y la campana. */
function toque(g, toques) {
  const u = g.bh / 5.8, a = 0.5;
  let d = '';
  for (let i = 0; i < toques; i++) { const r = (8 + i * 4.4) * u, dx = r * Math.cos(a - i * 0.04), dy = r * Math.sin(a - i * 0.04); d += `M${f(g.x - dx)} ${f(g.y - dy)}A${f(r)} ${f(r)} 0 0 0 ${f(g.x - dx)} ${f(g.y + dy)}M${f(g.x + dx)} ${f(g.y - dy)}A${f(r)} ${f(r)} 0 0 1 ${f(g.x + dx)} ${f(g.y + dy)}`; }
  const bx = g.x - g.bw / 2, by = g.y - g.bh / 2, rr = g.bw / 2;
  // El arco del campanario: algo más ancho y más alto que la campana (arte-pueblo.js: el hueco es 2.2× el ancho de la campana).
  const aw = g.bw * 1.05, ax = g.x - aw, ay = by - g.bh * 0.62, ab = by + g.bh + g.bh * 0.12;
  const luz = `<g class="n-capa-luz"><path class="n-luz" d="M${f(ax)} ${f(ab)}V${f(ay + aw)}Q${f(ax)} ${f(ay)} ${f(g.x)} ${f(ay)}Q${f(g.x + aw)} ${f(ay)} ${f(g.x + aw)} ${f(ay + aw)}V${f(ab)}Z"/></g>`;
  const campana = `<g class="n-capa-campana"><path class="n-campana" d="M${f(bx)} ${f(by + g.bh)}V${f(by + rr)}Q${f(bx)} ${f(by)} ${f(g.x)} ${f(by)}Q${f(bx + g.bw)} ${f(by)} ${f(bx + g.bw)} ${f(by + rr)}V${f(by + g.bh)}Z"/></g>`;
  return `${luz}<g class="n-capa-onda"><path class="n-onda" d="${d}" stroke-width="${f(1.2 * u)}"/></g>${campana}`;
}
/** Los farolitos de cada momento, en una o dos capas que suben enteras. */
function faroles(g, tipo) {
  const u = g.bh / 5.8, x0 = g.px, y0 = g.py - 6 * u;
  if (tipo === 'mil') return `<g class="n-capa-farol">${[[-9, 2], [0, -5], [10, 1]].map(([dx, dy]) => farol(x0 + dx * u, y0 + dy * u, u)).join('')}</g>`;
  if (tipo === 'halving') { // ocho suben; a media altura, cuatro se apagan: la mitad
    const p = [[-26, 4], [-18, -8], [-9, 3], [-2, -10], [7, 2], [14, -9], [23, 5], [30, -6]];
    return `<g class="n-capa-farol">${p.filter((_, i) => i % 2 === 0).map(([dx, dy]) => farol(x0 + dx * u, y0 + dy * u, u)).join('')}</g><g class="n-capa-farol apaga">${p.filter((_, i) => i % 2 === 1).map(([dx, dy]) => farol(x0 + dx * u, y0 + dy * u, u)).join('')}</g>`;
  }
  // el millón: diez en hilera, uno por cada cien mil, como una escalera de luz; el décimo, de oro y más grande
  let s = '';
  for (let i = 0; i < 10; i++) s += farol(x0 + (i * 11 - 30) * u, y0 - (i * 7.5 - 14) * u, i === 9 ? u * 1.5 : u, i === 9);
  return `<g class="n-capa-farol">${s}</g>`;
}
const TOQUES = [
  { id: 'comun', t: 'Un bloque cualquiera', s: 'cada ~10 min · un toque y la luz del arco, 4 s', toques: 1 },
  { id: 'ajuste', t: 'Ajuste de dificultad', s: 'cada ~14 días · tres toques pausados, 7 s', toques: 3 },
];
const RAROS = [
  { id: 'mil', t: 'Múltiplo de 1,000', s: 'cada ~7 días · dos toques y tres farolitos, 12 s', toques: 2, dy: -70, dura: 10 },
  { id: 'halving', t: 'El halving', s: 'cada ~4 años · la fiesta del pueblo: de ocho farolitos, cuatro se apagan a media altura', toques: 2, dy: -150, dura: 12, cel: ['El halving', 'bloque 1,050,000'] },
  { id: 'millon', t: 'La noche del millón', s: 'una sola vez · diez farolitos en hilera, uno por cada cien mil; el décimo, de oro', toques: 3, dy: -120, dura: 14, cel: ['El bloque 1,000,000', 'una sola vez'] },
];
const estilo = (g, c, u) => `--n-cal:${g.cal};--n-bronce:${g.bronce};--n-luz:${g.luz};--n-veces:${c.toques}${c.dy ? `;--dx:${f(26 * u)}px;--dy:${f(c.dy * u)}px;--n-dura:${c.dura}s` : ''}`;
let cuerpo = '';
for (const g of figs) {
  const u = g.bh / 5.8, lista = g.uso === 'raro' ? RAROS : TOQUES;
  cuerpo += `<section class="tira solo-${g.w} de-${g.momento === 'noche' ? 'noche' : 'dia'}" aria-label="${g.w} px, ${g.momento}">`;
  for (const c of lista) {
    const lupa = g.uso === 'raro' ? '' : `<svg class="lupa vivo" viewBox="${f(Math.max(0, g.x - 21 * u))} ${f(g.y - 24 * u)} ${f(42 * u)} ${f(42 * u)}" style="${estilo(g, c, u)}" aria-hidden="true"><image href="fondos/${g.nombre}" width="${g.W}" height="${g.H}"/>${toque(g, c.toques)}</svg>`;
    const cel = c.cel ? `<p class="red-cel cel"><small>Hoy, en la red de Bitcoin</small><b>${c.cel[0]}</b><span>${c.cel[1]}</span></p>` : '';
    cuerpo += `<figure class="fig"><svg class="vivo" viewBox="0 0 ${g.W} ${g.H}" width="${g.W}" height="${g.H}" style="${estilo(g, c, u)}" role="img" aria-label="${c.t}: ${c.s}"><image href="fondos/${g.nombre}" width="${g.W}" height="${g.H}"/>${toque(g, c.toques)}${g.uso === 'raro' ? faroles(g, c.id) : ''}</svg>${lupa}${cel}<figcaption><b>${c.t}</b> ${c.s}</figcaption></figure>`;
  }
  cuerpo += '</section>';
}
const mq = (cond, w) => `@media ${cond} { :root[data-tema="claro"] .solo-${w}.de-dia, :root:not([data-tema="claro"]) .solo-${w}.de-noche { display: flex; } }`;
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Campamento 60 · la campana del bloque (maqueta)</title>
<link rel="stylesheet" href="nodo.css">
<style>
 body { padding: 0 0 40px; }
 h1 { padding: 18px 16px 2px; font: 600 1.375rem/1.2 var(--serif); }
 .lead { padding: 0 16px 14px; color: var(--txt2); max-width: 74ch; }
 .tira { display: none; gap: 22px; flex-wrap: wrap; margin-bottom: 8px; }
 .fig { margin: 0; position: relative; max-width: 100%; } .fig svg { display: block; max-width: 100%; height: auto; }
 .fig svg.lupa { position: absolute; right: 10px; top: 10px; width: 132px; height: 132px; border-radius: 50%; box-shadow: 0 0 0 2px var(--s1), 0 6px 18px rgb(0 0 0 / 0.35); }
 .fig .cel { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); white-space: nowrap; }
 figcaption { padding: 8px 16px 18px; color: var(--txt2); font-size: 0.9375rem; max-width: 60ch; } figcaption b { display: block; color: var(--txt); font: 600 1.0625rem var(--serif); }
 ${mq('(max-width: 359px)', 320)}
 ${mq('(min-width: 360px) and (max-width: 1099px)', 390)}
 ${mq('(min-width: 1100px) and (max-width: 1699px)', 1440)}
 ${mq('(min-width: 1700px)', 1920)}
 @media (min-width: 1100px) { .tira { padding: 0 16px; } .fig svg { border-radius: 14px; } figcaption { padding-left: 2px; } }
</style>
<script>if (new URLSearchParams(location.search).has('quieto')) document.documentElement.classList.add('quieto');</script>
<script>document.documentElement.dataset.tema = new URLSearchParams(location.search).get('tema') ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro');</script>
</head><body>
<h1>La campana del bloque y los momentos raros</h1>
<p class="lead">El pueblo es el de la app (recorte real a este ancho). Lo nuevo: la campana se mece, el arco del campanario se enciende un instante y dos arcos se abren a sus lados (oscuros de día, de cal de noche); en lo raro suben farolitos. La lupa lo enseña de cerca (en la app no hay lupa). Cada gesto corre al cargar la página; en la app, una vez por bloque. Con <code>&amp;quieto</code> se queda a mitad del gesto. Con <code>?tema=claro</code>, de día (y al atardecer en lo raro); con <code>?tema=oscuro</code>, a las 20:30. De 22:00 a 5:00 no hay toque.</p>
${cuerpo}
</body></html>
`;
fs.writeFileSync(path.join(AQUI, 'valle.html'), html);
fs.writeFileSync(path.join(AQUI, 'fondos', 'medidas.json'), JSON.stringify(figs, null, 1));
console.log('listo', figs.length, 'fondos');
