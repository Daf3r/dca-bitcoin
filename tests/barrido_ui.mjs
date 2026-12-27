// Barrido visual y de diseño (manual, tarda varios minutos; no corre en el CI).
// Recorre los escenarios del servidor de pruebas en varios tamaños, en claro y oscuro, y comprueba en cada uno:
// consola limpia, sin scroll horizontal, saldo visible con su cifra, nada del contenido fuera de la pantalla y
// zonas de toque de al menos 48 px. Además, en tres escenarios, repite con letra muy grande y alto contraste. Guarda capturas de lo que falla en tests/barrido/ (ignorado por git).
// Uso: node tests/barrido_ui.mjs [rapido]   (SOLO=hoy,mil limita los escenarios; ESTADOS=archivo anota ahí cada combinación revisada)   (PYTHON=ruta/python si Flask no está en python3)
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conCalma } from './calma.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PYTHON = process.env.PYTHON || 'python3';
const SALIDA = path.join(AQUI, 'barrido');
fs.mkdirSync(SALIDA, { recursive: true });

const TODOS = ['hoy', 'dos', 'tres', 'nueve', 'anio', 'largo', 'ballena', 'mil', 'vacio', 'sinprecio', 'sinhist'];
const ESCENARIOS = process.env.SOLO ? TODOS.filter((e) => process.env.SOLO.split(',').includes(e)) : TODOS; // SOLO=hoy,mil para revisar unos pocos
// Incluye teléfonos acostados (568×320, 667×375, 844×390) y un monitor ultra ancho (3440×1440).
const ANCHOS_TODOS = [[320, 640], [375, 812], [568, 320], [667, 375], [768, 1024], [844, 390], [1024, 768], [1280, 800], [1920, 1080], [2560, 1300], [3440, 1440]];
const ANCHOS_BREVE = [[320, 640], [768, 1024], [844, 390], [1280, 800]];
const rapido = process.argv.includes('rapido');
const CON_LETRA = ['hoy', 'anio', 'mil']; // escenarios que también se revisan con letra muy grande y alto contraste

const puertoLibre = () => new Promise((res) => {
  const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); });
});
async function servidor(escenario) {
  // (Campamento 61) Como en test_ui: si el puerto lo ocupó otra prueba que corre a la vez, otro puerto; y /healthz debe ser de este.
  for (let intento = 0; intento < 3; intento++) {
    const port = await puertoLibre(), id = randomUUID();
    const hijo = spawn(PYTHON, [path.join(AQUI, 'servidor_prueba.py'), String(port), escenario], { stdio: 'ignore', env: { ...process.env, PRUEBA_ID: id } });
    const url = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 200 && hijo.exitCode === null; i++) {
      try { const r = await fetch(`${url}/healthz`); if (r.ok && r.headers.get('x-prueba-id') === id) return { url, parar: () => hijo.kill() }; } catch { /* aún no */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    hijo.kill();
  }
  throw new Error(`no arrancó el escenario ${escenario}`);
}

/** Lo que se mide dentro de la página una vez cargada. */
const medir = () => {
  const vw = document.documentElement.clientWidth;
  const out = { scrollX: document.documentElement.scrollWidth > vw, saldo: null, fuera: [], toque: [] };
  const s = document.querySelector('#s-sats .od-num');
  if (s) { const r = s.getBoundingClientRect(); out.saldo = { txt: document.querySelector('#s-sats .sr').textContent, w: Math.round(r.width), h: Math.round(r.height) }; }
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  // Contenido del cuerpo que se sale por la derecha o por la izquierda (los SVG de las escenas y gráficos se recortan a propósito).
  for (const el of document.querySelectorAll('.cuerpo *')) {
    if (el.closest('svg') || el.closest('.lienzo') || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    // (Campamento 69) Lo que va dentro de una tira que se desliza de lado a propósito (las vistas de «Tu historia», las fechas del nodo) no
    // está «fuera»: la tira sí debe caber entera en la pantalla. Fallaba así en `main` a 320 px.
    if (r.right > vw + 1 || r.left < -1) {
      let tira = el.parentElement;
      while (tira && !(/auto|scroll/.test(getComputedStyle(tira).overflowX) && tira.scrollWidth > tira.clientWidth + 1)) tira = tira.parentElement;
      if (tira) { const t = tira.getBoundingClientRect(); if (t.right <= vw + 1 && t.left >= -1) continue; }
    }
    // Los cuadros de una animación (el farolero de la barra, el cronista) van en una lámina larga que su ventana recorta: es un adorno sin
    // texto, y lo que debe caber entero en la pantalla es la ventana.
    if ((r.right > vw + 1 || r.left < -1) && el.closest('[aria-hidden="true"]') && !el.textContent.trim()) {
      let v = el.parentElement;
      while (v.parentElement && !/hidden|clip/.test(getComputedStyle(v).overflowX)) v = v.parentElement; // la ventana puede estar más arriba (la foto de la parada)
      if (/hidden|clip/.test(getComputedStyle(v).overflowX)) { const t = v.getBoundingClientRect(); if (t.right <= vw + 1 && t.left >= -1) continue; }
    }
    if (r.right > vw + 1 || r.left < -1) out.fuera.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}`);
  }
  // Zonas de toque: botones, resúmenes y enlaces propios de la interfaz (no los enlaces dentro de un texto corrido).
  for (const el of document.querySelectorAll('button, summary, a.f-tx, a.enlace, label.enlace, input[type=checkbox]')) {
    if (!visible(el) || el.closest('dialog:not([open])') || el.closest('.sr')) continue;
    const r = el.getBoundingClientRect();
    // (697) Una tabla más baja que su zona de toque la alarga con un `::before`, como el letrero del prado: se mide lo que de verdad recibe el dedo, arriba y abajo.
    const z = getComputedStyle(el, '::before'), alto = z.content !== 'none' && z.position === 'absolute' ? parseFloat(z.height) : 0;
    if (r.height < 47.5 && r.width >= 47.5 && alto >= 47.5) {
      const x = r.left + r.width / 2, y = r.top + r.height / 2, llega = (d) => { const q = document.elementFromPoint(x, y + d); return !q || el.contains(q); };
      // Si ni el centro recibe el toque (cargando, con una hoja abierta, a mitad del paso de una pestaña a otra), vale la zona declarada. Que nada tape el letrero lo mira letrero.mjs.
      if (!llega(0) || (llega(-23) && llega(23))) continue;
    }
    if (Math.min(r.width, r.height) < 47.5) out.toque.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  return out;
};

// `PESTANAS=1 node tests/barrido_ui.mjs rapido`: en vez de «todo junto» recorre cada pestaña (Resumen, Gráficos, Historia, Movimientos).
const pestanasModo = process.env.PESTANAS === '1';
const TABS = pestanasModo ? ['resumen', 'graficos', 'historia', 'movimientos'] : [null];
const fallos = [];
let revisados = 0;
const navegador = conCalma(await chromium.launch());
try {
  for (const esc of ESCENARIOS) {
    const srv = await servidor(esc);
    try {
      const anchos = rapido || esc !== 'anio' ? ANCHOS_BREVE : ANCHOS_TODOS;
      for (const [w, h] of anchos) {
        for (const [esquema, variante] of [['light', ''], ['dark', ''], ...(CON_LETRA.includes(esc) ? [['light', ' letra muy grande y alto contraste'], ['dark', ' letra muy grande y alto contraste']] : [])]) {
          const ctx = await navegador.newContext({ viewport: { width: w, height: h }, colorScheme: esquema });
          const p = await ctx.newPage();
          await p.addInitScript(([hh, pes]) => { try { localStorage.setItem('libro.hora', String(hh)); localStorage.setItem('libro.avisos.preguntado', '1'); if (!pes) localStorage.setItem('libro.pestanas', 'todo'); } catch { /* sin almacenamiento */ } }, [esquema === 'light' ? 6 : 22, pestanasModo]);
          if (variante) await p.addInitScript(() => { try { localStorage.setItem('libro.letra', 'muy-grande'); localStorage.setItem('libro.contraste', 'alto'); } catch { /* sin almacenamiento */ } });
          const consola = [];
          p.on('console', (m) => ['error', 'warning'].includes(m.type()) && consola.push(m.text()));
          p.on('pageerror', (e) => consola.push(`pageerror ${e.message}`));
          await p.goto(`${srv.url}/login`, { waitUntil: 'networkidle' });
          await p.fill('input[autocomplete="username"]', 'Daf3r');
          await p.fill('input[autocomplete="current-password"]', 'clave-de-prueba-12');
          await Promise.all([p.waitForURL('**/'), p.click('button[type=submit], .guardar')]);
          await p.waitForTimeout(3000);
          for (const tab of TABS) {
            if (tab) { await p.click(`#pestanas [data-pestana="${tab}"]`); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600); } // arriba del todo, como en «todo junto»: la mini-cabecera (44 px a propósito) solo sale al bajar
            if (tab) await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); // con la máquina cargada, la app baja a la pestaña después de haber subido
            const m = await p.evaluate(medir);
            const etiqueta = `${esc} ${w}×${h} ${esquema}${variante}${tab ? ` [${tab}]` : ''}`;
            const problemas = [];
            const ruido = esc === 'sinhist' ? /503/ : esc === 'sinprecio' ? /503/ : /$^/; // lo esperado en esos escenarios
            const raros = consola.filter((c) => !ruido.test(c));
            if (raros.length) problemas.push(`consola: ${raros[0].slice(0, 120)}`);
            if (m.scrollX) problemas.push('scroll horizontal');
            if (!m.saldo || m.saldo.w <= 0 || m.saldo.h <= 0 || !m.saldo.txt) problemas.push(`saldo no visible (${JSON.stringify(m.saldo)})`);
            if (m.fuera.length) problemas.push(`fuera de la pantalla: ${[...new Set(m.fuera)].slice(0, 4).join(', ')}`);
            if (m.toque.length) problemas.push(`zona de toque pequeña: ${[...new Set(m.toque)].slice(0, 4).join('; ')}`);
            revisados++;
            if (process.env.ESTADOS) fs.appendFileSync(process.env.ESTADOS, `${etiqueta}\n`); // (campamento 61) para comparar dos corridas
            if (problemas.length) {
              fallos.push(`${etiqueta}: ${problemas.join(' | ')}`);
              await p.screenshot({ path: path.join(SALIDA, `${etiqueta.replace(/[ ×]/g, '_')}.png`), fullPage: false });
            }
          }
          await ctx.close();
        }
      }
    } finally {
      srv.parar();
    }
    process.stdout.write(`${esc} ✔  `);
  }
} finally {
  await navegador.close();
}
console.log(`\n\n${revisados} combinaciones revisadas.`);
if (fallos.length) {
  console.log(`\n${fallos.length} con problemas:`);
  for (const f of fallos) console.log(`  - ${f}`);
  process.exit(1);
}
console.log('Todo en orden.');
