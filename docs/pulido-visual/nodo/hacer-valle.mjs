// Campamento 60 · arma la maqueta del valle (valle.html y fondos/): el pueblo de la app de verdad, recortado a 320, 390, 1440 y 1920 px, de
// día y al caer la noche, y encima el gesto del bloque dibujado en SVG (lo nuevo). La campana de verdad se esconde en el fondo y se
// redibuja en la maqueta para poder mecerla. Uso: node hacer-valle.mjs <raíz con tests/node_modules> [raíz del repo que se sirve]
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
const MOMENTOS = [['dia', 9.5], ['noche', 20.5]]; // la escena no cambia con el tema: «claro» enseña el día y «oscuro» la noche (20:30, antes de las 22)
const puerto = () => new Promise((res) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const port = await puerto();
const srv = spawn('python3', [path.join(RAIZ, 'tests', 'servidor_prueba.py'), String(port), 'anio'], { stdio: 'ignore', env: { ...process.env, FECHA_PRUEBA: '2026-11-24' } });
const url = `http://127.0.0.1:${port}`;
for (let i = 0; i < 200; i++) { try { if ((await fetch(`${url}/healthz`)).ok) break; } catch { /* aún no */ } await new Promise((r) => setTimeout(r, 200)); }
const nav = await chromium.launch();
const f = (n) => Number(n.toFixed(1));
const figs = [];
try {
  for (const [w, h] of TAM) for (const [momento, hora] of MOMENTOS) {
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
      const cam = document.querySelector('.v-ig-campana'), cs = getComputedStyle(document.documentElement);
      const o = { cam: q('.v-ig-campana'), plaza: q('.v-plaza'), pueblo: q('.v-pueblo'), bronce: rgb(getComputedStyle(cam).fill), cal: rgb(getComputedStyle(document.querySelector('.v-ig-hueco')).fill) }; // el color del hueco del campanario: oscuro de día, encendido de noche
      for (const e of document.querySelectorAll('#anotar, .dock, nav.pestanas, #barra, svg.v-capa-campana')) e.style.visibility = 'hidden';
      return o;
    });
    const clip = { x: 0, y: Math.round(g.pueblo.y - (w < 900 ? 70 : 110)), width: Math.min(w, 520), height: Math.round(g.pueblo.h + (w < 900 ? 60 : 110)) };
    const nombre = `valle-${w}-${momento}.jpg`;
    await p.screenshot({ path: path.join(AQUI, 'fondos', nombre), clip, type: 'jpeg', quality: 82 });
    figs.push({ w, momento, nombre, W: clip.width, H: clip.height, bronce: g.bronce, cal: g.cal,
      x: f(g.cam.x + g.cam.w / 2 - clip.x), y: f(g.cam.y + g.cam.h / 2 - clip.y), bw: f(g.cam.w), bh: f(g.cam.h), px: f(g.plaza.x + g.plaza.w / 2 - clip.x), py: f(g.plaza.y - clip.y) });
    await ctx.close();
  }
} finally { await nav.close(); srv.kill(); }

/** El gesto, en píxeles del recorte: `toques` pares de arcos a los lados del campanario y, si toca, un farolito que sube de la plaza. */
function gesto(g, { toques, farol }) {
  const u = g.bh / 5.8, a = 0.5;
  let d = '';
  for (let i = 0; i < toques; i++) { const r = (8 + i * 4.4) * u, dx = r * Math.cos(a - i * 0.04), dy = r * Math.sin(a - i * 0.04); d += `M${f(g.x - dx)} ${f(g.y - dy)}A${f(r)} ${f(r)} 0 0 0 ${f(g.x - dx)} ${f(g.y + dy)}M${f(g.x + dx)} ${f(g.y - dy)}A${f(r)} ${f(r)} 0 0 1 ${f(g.x + dx)} ${f(g.y + dy)}`; }
  const bx = g.x - g.bw / 2, by = g.y - g.bh / 2, rr = g.bw / 2;
  const campana = `<g class="n-capa-campana"><path class="n-campana" d="M${f(bx)} ${f(by + g.bh)}V${f(by + rr)}Q${f(bx)} ${f(by)} ${f(g.x)} ${f(by)}Q${f(bx + g.bw)} ${f(by)} ${f(bx + g.bw)} ${f(by + rr)}V${f(by + g.bh)}Z"/></g>`;
  const onda = `<g class="n-capa-onda"><path class="n-onda" d="${d}" stroke-width="${f(1.2 * u)}"/></g>`;
  let far = '';
  if (farol) { const x = g.px, y = g.py - 6 * u; far = `<g class="n-capa-farol"><circle class="n-halo" cx="${f(x)}" cy="${f(y)}" r="${f(6.5 * u)}"/><path class="n-farol" d="M${f(x - 2.4 * u)} ${f(y - 3.2 * u)}h${f(4.8 * u)}l${f(-0.8 * u)} ${f(6 * u)}h${f(-3.2 * u)}Z"/><circle class="n-llama" cx="${f(x)}" cy="${f(y + 1.5 * u)}" r="${f(1.05 * u)}"/></g>`; }
  return onda + campana + far;
}
const CASOS = [
  { id: 'comun', t: 'Un bloque cualquiera', s: 'cada ~10 min · un toque, 4 s', toques: 1, veces: 1 },
  { id: 'mil', t: 'Múltiplo de 1,000', s: 'cada ~7 días · dos toques y un farolito, 10 s', toques: 2, veces: 2, farol: true },
  { id: 'ajuste', t: 'Ajuste de dificultad', s: 'cada ~14 días · tres toques pausados, 7 s', toques: 3, veces: 3 },
];
let cuerpo = '';
for (const g of figs) {
  cuerpo += `<section class="tira solo-${g.w} de-${g.momento}" aria-label="${g.w} px, ${g.momento}">`;
  for (const c of CASOS) {
    const u = g.bh / 5.8;
    cuerpo += `<figure class="fig"><svg class="vivo" viewBox="0 0 ${g.W} ${g.H}" width="${g.W}" height="${g.H}" style="--n-cal:${g.cal};--n-bronce:${g.bronce};--n-veces:${c.veces};--dx:${f(34 * u)}px;--dy:${f(-52 * u)}px" role="img" aria-label="${c.t}: ${c.s}"><image href="fondos/${g.nombre}" width="${g.W}" height="${g.H}"/>${gesto(g, c)}</svg><svg class="lupa vivo" viewBox="${f(Math.max(0, g.x - 21 * u))} ${f(g.y - 24 * u)} ${f(42 * u)} ${f(42 * u)}" style="--n-cal:${g.cal};--n-bronce:${g.bronce};--n-veces:${c.veces}" aria-hidden="true"><image href="fondos/${g.nombre}" width="${g.W}" height="${g.H}"/>${gesto(g, { toques: c.toques })}</svg><figcaption><b>${c.t}</b> ${c.s}</figcaption></figure>`;
  }
  cuerpo += '</section>';
}
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Campamento 60 · la campana del bloque (maqueta)</title>
<link rel="stylesheet" href="nodo.css">
<style>
 body { padding: 0 0 40px; }
 h1 { padding: 18px 16px 2px; font: 600 1.375rem/1.2 var(--serif); }
 .lead { padding: 0 16px 14px; color: var(--txt2); max-width: 70ch; }
 .tira { display: none; gap: 22px; flex-wrap: wrap; }
 .fig { margin: 0; position: relative; } .fig svg { display: block; max-width: 100%; height: auto; }
 .fig svg.lupa { position: absolute; right: 10px; top: 10px; width: 132px; height: 132px; border-radius: 50%; box-shadow: 0 0 0 2px var(--s1), 0 6px 18px rgb(0 0 0 / 0.35); }
 figcaption { padding: 8px 16px 18px; color: var(--txt2); font-size: 0.9375rem; } figcaption b { display: block; color: var(--txt); font: 600 1.0625rem var(--serif); }
 @media (max-width: 359px) { :root[data-tema="claro"] .solo-320.de-dia, :root:not([data-tema="claro"]) .solo-320.de-noche { display: flex; } }
 @media (min-width: 360px) and (max-width: 1099px) { :root[data-tema="claro"] .solo-390.de-dia, :root:not([data-tema="claro"]) .solo-390.de-noche { display: flex; } }
 @media (min-width: 1100px) and (max-width: 1699px) { :root[data-tema="claro"] .solo-1440.de-dia, :root:not([data-tema="claro"]) .solo-1440.de-noche { display: flex; padding: 0 16px; } }
 @media (min-width: 1700px) { :root[data-tema="claro"] .solo-1920.de-dia, :root:not([data-tema="claro"]) .solo-1920.de-noche { display: flex; padding: 0 16px; } }
 @media (min-width: 1100px) { .fig svg { border-radius: 14px; } figcaption { padding-left: 2px; } }
</style>
<script>if (new URLSearchParams(location.search).has('quieto')) document.documentElement.classList.add('quieto');</script>
<script>document.documentElement.dataset.tema = new URLSearchParams(location.search).get('tema') ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro');</script>
</head><body>
<h1>La campana del bloque</h1>
<p class="lead">El pueblo es el de la app (recorte real a este ancho); lo nuevo es la campana que se mece y los arcos a sus lados, del color del hueco del campanario (oscuros de día, encendidos de noche) (la lupa los enseña de cerca: en la app no hay lupa). Aquí cada gesto se repite al recargar la página; en la app ocurre una vez por bloque. Con <code>&amp;quieto</code> se queda a mitad del gesto. Con <code>?tema=claro</code> se ve de día; con <code>?tema=oscuro</code>, al caer la noche (20:30). De 22:00 a 5:00 no hay gesto.</p>
${cuerpo}
</body></html>
`;
fs.writeFileSync(path.join(AQUI, 'valle.html'), html);
fs.writeFileSync(path.join(AQUI, 'fondos', 'medidas.json'), JSON.stringify(figs, null, 1));
console.log('listo', figs.length, 'fondos');
