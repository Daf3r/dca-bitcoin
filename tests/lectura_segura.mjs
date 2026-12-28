// (770) Los controles que reciben el foco se ven, también al cambiar de tamaño o al cerrar una ventana.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
const vertical = { width: 390, height: 844 };
async function ensayo(caso, opciones, prueba, ruta) {
  const srv = await servidor(caso);
  try {
    const libro = await pagina(b, srv.url, { lector: true, efectos: 'ninguno', ...opciones });
    libro.p.setDefaultTimeout(30000);
    try {
      await libro.abrir(ruta);
      await prueba(libro, caso);
    } finally { await libro.cerrar(); }
  } finally { srv.parar(); }
}
const visible = (p, selector, foco = true) => p.waitForFunction(([s, exigir]) => {
  const e = document.querySelector(s);
  if (!e || (exigir && document.activeElement !== e)) return false;
  const r = e.getBoundingClientRect();
  return !!r.height && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
}, [selector, foco]);
const vista = (p, seccion) => p.click('[data-pestana="' + seccion + '"]');
async function cotizacion(p) {
  await p.click('#precio-abrir');
  await p.waitForSelector('#d-precio[open]');
}
async function convertir({ p, foto }) {
  await cotizacion(p);
  const usd = '#dpr-usd', sats = '#dpr-sats';
  for (const [texto, valor] of [['1.50', '1,933'], ['1,50', '1,933'], ['1,500.00', Math.round(1500 / 77598.24 * 1e8).toLocaleString('en-US')]]) {
    await p.fill(usd, texto);
    assert.equal(await p.inputValue(sats), valor, texto);
  }
  for (const [campo, otro] of [[usd, sats], [sats, usd]]) {
    for (const invalido of ['-5', '1e2', '1..5', '3 monedas']) {
      await p.fill(campo, invalido);
      assert.equal(await p.inputValue(otro), '');
      assert.equal(await p.getAttribute(campo, 'aria-invalid'), 'true');
      assert.ok(await p.isVisible('#dpr-error'));
      assert.equal(await p.textContent('#dpr-btc'), '');
    }
    if (campo === usd) await foto('conversor-error');
    await p.click('#dpr-rapidos button[data-usd="20"]');
    assert.ok(await p.isHidden('#dpr-error'));
    assert.equal(await p.getAttribute(campo, 'aria-invalid'), null);
  }
  await p.fill(sats, '1,933');
  assert.equal(await p.inputValue(usd), '1.50');
  await p.keyboard.press('Escape');
}
async function panel({ p, foto }, caso) {
  await cotizacion(p);
  assert.equal(await p.isVisible('#dpr-graf'), caso !== 'sinhist');
  for (const [width, height] of [[2560, 1440], [1920, 1080], [1440, 900], [1280, 720], [960, 840], [390, 844], [844, 390], [1280, 720]]) {
    await p.setViewportSize({ width, height });
    await p.waitForFunction(() => {
      const d = document.querySelector('#d-precio[open]');
      if (!d) return false;
      const r = d.getBoundingClientRect();
      return r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5;
    });
    await visible(p, '#dpr-cerrar', false);
    if (width === 960) await foto('precio-960-' + caso);
  }
  await p.focus('#dpr-cerrar');
  await p.keyboard.press('Tab');
  await p.waitForFunction(() => {
    const e = document.activeElement, r = e.getBoundingClientRect();
    return e.closest('#d-precio') && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
  await p.keyboard.press('Escape');
}
async function alGrafico({ p, foto }) {
  for (const modo of ['pestanas', 'todo']) {
    await p.setViewportSize(modo === 'todo' ? vertical : { width: 960, height: 840 });
    if (modo === 'todo') {
      await p.click('#cuenta-btn');
      await p.fill('#dc-busca', 'pantalla');
      await p.click('#dc-pestanas');
      await p.click('#dc-cerrar');
      assert.equal(await p.getAttribute('html', 'data-pestanas'), null);
    }
    for (const tecla of [false, true]) {
      await cotizacion(p);
      if (tecla) await p.press('#dpr-ver', 'Enter');
      else await p.click('#dpr-ver');
      await visible(p, '#t-mercado');
      if (tecla) await foto('destino-graficos-' + modo);
      await p.keyboard.press('Tab');
      assert.ok(await p.evaluate(() => !!document.activeElement.closest('#mercado')));
      if (!tecla) await p.click('#vistas [data-vista="valor"]');
      if (modo === 'pestanas') await vista(p, 'resumen');
    }
  }
}
const monitor = { width: 1920, height: 1080 };
try {
  await ensayo('anio', vertical, convertir);
  await ensayo('anio', monitor, panel, '/?mundo=remiendo');
  await ensayo('sinhist', monitor, panel);
  await ensayo('anio', monitor, alGrafico);
  console.log('OK 770 · Cotización, conversor y acceso al gráfico.');
} finally { await b.close(); }
