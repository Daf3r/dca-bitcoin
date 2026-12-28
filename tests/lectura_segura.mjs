// (770) Los controles que reciben el foco se ven, también al cambiar de tamaño o al cerrar una ventana.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
const vertical = { width: 390, height: 844 }, horizontal = { width: 844, height: 390 };
const movil = { ...vertical, tema: 'oscuro', config: { letra: 'muy-grande', contraste: 'alto' } };
async function ensayo(caso, opciones, prueba, ruta) {
  const srv = await servidor(caso);
  try {
    const libro = await pagina(b, srv.url, { lector: true, efectos: 'ninguno', ...opciones });
    libro.p.setDefaultTimeout(30000);
    // La cotización puede abrirse con el histórico en vuelo. Lo retenemos
    // hasta ver el panel sin cierres para probar también el cambio de altura.
    let entregar;
    if (prueba === panel && caso === 'anio') {
      const pendiente = new Promise(resuelve => { entregar = resuelve; });
      await libro.p.route('**/api/historico?*', async r => { await pendiente; await r.continue(); });
    }
    try {
      await libro.abrir(ruta);
      await prueba(libro, caso, entregar);
    } finally { entregar?.(); await libro.cerrar(); }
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
async function panel({ p, foto }, caso, entregar) {
  await cotizacion(p);
  if (entregar) {
    assert.ok(await p.isVisible('#dpr-vacio'));
    assert.ok(await p.isHidden('#dpr-graf'));
    entregar();
    await p.waitForSelector('#dpr-graf svg');
    assert.ok(await p.isHidden('#dpr-vacio'));
  } else await p.waitForSelector('#dpr-vacio');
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
async function tarjetas({ p, foto }) {
  await p.click('#t-ruta');
  await p.press('#ru-simular', 'Enter');
  await p.waitForSelector('#ap-aporte');
  await visible(p, '#t-aportes', false);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'aportes');
  await p.click('#pu-aportes');
  for (const tam of [vertical, horizontal]) {
    await p.setViewportSize(tam);
    for (const nombre of ['anios', 'aportes', 'red']) {
      const boton = '#pu-' + nombre, tarjeta = '#' + await p.getAttribute(boton, 'aria-controls');
      await p.waitForSelector(boton); // «La red» sale cuando responde el nodo. Antes, la tecla se perdería.
      await p.press(boton, 'Enter');
      await p.waitForSelector(tarjeta);
      await visible(p, '#t-' + nombre);
      assert.notEqual(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'none');
      await foto('tarjeta-' + nombre + '-' + tam.width);
      await p.keyboard.press('Tab');
      assert.ok(await p.evaluate(s => !!document.activeElement.closest(s) && !document.activeElement.matches(s), tarjeta));
      await p.click(boton);
      assert.equal(await p.getAttribute(boton, 'aria-expanded'), 'false');
    }
  }
}
async function volver({ p, foto }) {
  for (const [seccion, desde, ventana, cerrar] of [
    ['movimientos', '#lista .fila', '#d-comp', '#cp-cerrar'], ['graficos', '#g-ampliar', '#d-grafico', '#dg-cerrar'],
  ]) {
    await vista(p, seccion);
    for (const inicio of [vertical, horizontal]) {
      for (const girar of [false, true]) for (const tecla of [true, false]) {
        await p.setViewportSize(inicio);
        const boton = p.locator(desde).first();
        await boton.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await boton.focus();
        await visible(p, desde);
        const antes = await p.evaluate(() => scrollY);
        if (tecla) await p.keyboard.press('Enter');
        else await boton.click();
        await p.waitForSelector(ventana + '[open]');
        if (girar) await p.setViewportSize(inicio === vertical ? horizontal : vertical);
        if (tecla) await p.keyboard.press('Escape');
        else await p.click(cerrar);
        await p.waitForSelector(ventana, { state: 'hidden' });
        await visible(p, desde);
        if (!girar) assert.ok(Math.abs(antes - await p.evaluate(() => scrollY)) <= 1, seccion + ' no se mueve al cerrar');
        if (girar && tecla) await foto('volver-' + seccion + '-' + inicio.width);
      }
    }
  }
}
async function cordillera({ p, foto }) {
  await vista(p, 'historia');
  const sierra = p.locator('#dh-cordillera'), picos = sierra.locator('button');
  assert.equal(await picos.count(), 6);
  assert.equal(await picos.last().locator('b').textContent(), '65B');
  const medir = async () => {
    const cruces = await sierra.evaluate(c => {
      const titulo = document.createRange();
      titulo.selectNodeContents(document.getElementById('dh-cord-k'));
      const choques = [];
      for (const linea of titulo.getClientRects()) for (const cifra of c.querySelectorAll('b')) {
        const r = cifra.getBoundingClientRect();
        const ancho = Math.min(r.right, linea.right) - Math.max(r.left, linea.left);
        const alto = Math.min(r.bottom, linea.bottom) - Math.max(r.top, linea.top);
        if (ancho > 0 && alto > 0) choques.push({ texto: cifra.textContent, ancho, alto, ventana: innerWidth });
      }
      return choques;
    });
    assert.deepEqual(cruces, []);
  };
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [768, 1024]]) {
    await p.setViewportSize({ width, height });
    await sierra.evaluate(c => { c.scrollLeft = 0; c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
    await foto('cordillera-' + width);
    await medir();
    await picos.first().focus();
    for (let i = 0; i < 6; i++) {
      if (i) await p.keyboard.press('Tab');
      assert.ok(await picos.nth(i).evaluate(e => e === document.activeElement));
      await p.keyboard.press('Enter');
      assert.equal(await picos.nth(i).getAttribute('aria-pressed'), 'true');
      await medir();
    }
    await sierra.evaluate(c => { c.scrollLeft = c.scrollWidth; c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
    await medir();
    if (width === 320) await foto('cordillera-320-final');
  }
}
const monitor = { width: 1920, height: 1080 };
try {
  await ensayo('milbtc', { ...movil, tema: 'claro', width: 320, height: 568 }, cordillera, '/?mundo=remiendo');
  await ensayo('anio', vertical, convertir);
  await ensayo('anio', monitor, panel, '/?mundo=remiendo');
  await ensayo('sinhist', monitor, panel);
  await ensayo('anio', monitor, alGrafico);
  await ensayo('anio', movil, tarjetas, '/?mundo=reino');
  await ensayo('anio', movil, volver, '/?mundo=reino');
  console.log('OK 770 · Cotización y conversor, foco al navegar y volver, seis años sin tapar el título.');
} finally { await b.close(); }
