// Campamento 132 · Coste del desenfoque con el valle y la hoja en movimiento.
// Ejecutar solo en el servidor temporal de una versión conocida. Las variantes
// de CSS viven en esta página de prueba y desaparecen al acabar cada tramo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { intervalosDe, resumenFotogramas } from '../app/static/lib.js';

const srv = await servidor('anio', process.env.REFERENCIA);
const browser = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(browser, srv.url, {
    width: 430, height: 873, dia: '2026-12-12', efectos: 'todos',
  });
  try {
    await abrir('/');
    await p.waitForFunction(() => !document.querySelector('#m-yo.anda'));
    const medir = async (nombre, selector, reglas) => {
      await p.waitForSelector(selector);
      await p.waitForTimeout(950);
      const orden = Object.keys(reglas);
      for (let i = 0; i < 3; i++) {
        for (const variante of i % 2 ? orden.slice().reverse() : orden) {
          const { marcas, ...estado } = await p.evaluate(async ({ selector, css }) => {
            const hoja = new CSSStyleSheet();
            hoja.replaceSync(css);
            document.adoptedStyleSheets.push(hoja);
            try {
              const root = document.querySelector(selector);
              const filtros = selector === '#hoja'
                ? ['.hoja-fondo', '.hoja-panel'].map(s => getComputedStyle(root.querySelector(s)).backdropFilter)
                : [getComputedStyle(root, '::backdrop').backdropFilter];
              await new Promise(r => setTimeout(r, 460));
              const marcas = [];
              await new Promise(resolve => requestAnimationFrame(function paso(ts) {
                marcas.push(ts);
                if (ts - marcas[0] < 1500) requestAnimationFrame(paso);
                else resolve();
              }));
              const activos = document.getAnimations().filter(a => a.playState === 'running');
              return {
                marcas, filtros, animaciones: activos.length, efectos: document.documentElement.dataset.efectos,
                ligero: document.documentElement.hasAttribute('data-ligero'), visible: root.checkVisibility(),
              };
            } finally {
              document.adoptedStyleSheets.pop();
            }
          }, { selector, css: reglas[variante] });
          assert.equal(estado.efectos, 'todos');
          assert.ok(estado.visible);
          assert.equal(estado.ligero, false, 'El modo ligero ya prescinde de estos filtros');
          const d = intervalosDe(marcas);
          const { fps, peor } = resumenFotogramas(d);
          const mas50 = d.filter(ms => ms > 50.01).length;
          console.log(JSON.stringify({ nombre, variante, tanda: i + 1, ...estado, fps, peor, mas50 }));
        }
      }
      await p.keyboard.press('Escape');
      await p.waitForSelector(selector, { state: 'hidden' });
      await p.waitForTimeout(550);
    };
    await p.click('#anotar');
    // Se pueden repetir las cuatro condiciones aun si la versión local
    // ya tiene un solo filtro. El último tramo es el control sin filtros.
    const fondo = '#hoja .hoja-fondo { backdrop-filter: blur(5px) }';
    const panel = '#hoja .hoja-panel { backdrop-filter: blur(18px) saturate(1.15) }';
    const sinFondo = '#hoja .hoja-fondo { backdrop-filter: none }';
    const sinPanel = '#hoja .hoja-panel { backdrop-filter: none }';
    await medir('Anotar', '#hoja', {
      ambos: fondo + panel, soloPanel: sinFondo + panel,
      soloFondo: fondo + sinPanel, sinFiltros: sinFondo + sinPanel,
    });
    await p.evaluate(() => document.querySelector('#t-recibo').click());
    await medir('Comprobante', '#d-comp', {
      fondo: '#d-comp::backdrop { backdrop-filter: blur(5px) }',
      sinFiltros: '#d-comp::backdrop { backdrop-filter: none }',
    });
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.waitForSelector('#lienzo .g-linea');
    await p.evaluate(() => document.querySelector('#g-ampliar').click());
    await medir('Ampliar', '#d-grafico', {
      fondo: '#d-grafico::backdrop { backdrop-filter: blur(5px) }',
      sinFiltros: '#d-grafico::backdrop { backdrop-filter: none }',
    });
  } finally { await cerrar(); }
} finally { await browser.close(); srv.parar(); }
