// 774 · Herbario del Diario, láminas del Álbum y carro del traslado. Libros desechables, sin exigir GPU.
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import axe from 'axe-core';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const imagenes = ['herbario', 'relieve', 'traslado'].map(n => 'foto-' + n + '.webp');
const pesos = await Promise.all(imagenes.map(n => stat(new URL('../app/static/' + n, import.meta.url))));
assert.ok(pesos.every(f => f.size < 32 * 1024) && pesos.reduce((s, f) => s + f.size, 0) < 72 * 1024);
const navegador = await chromium.launch();
const telefono = { width: 320, height: 568 }, escritorio = { width: 1440, height: 900 };
const grande = { letra: 'muy-grande', contraste: 'alto' };
async function ensayo(escenario, opciones, comprobar, ruta) {
  const srv = await servidor(escenario);
  try {
    const libro = await pagina(navegador, srv.url, { ...telefono, efectos: 'ninguno', ...opciones });
    const { p } = libro, fotos = new Set(), envios = [], errores = [];
    p.setDefaultTimeout(45000);
    p.on('request', r => {
      if (r.method() === 'POST' && /\/api\/(compras|traslados|wallets)$/.test(r.url())) envios.push(r.postDataJSON());
      const { pathname, searchParams } = new URL(r.url());
      if (imagenes.includes(pathname.slice(1))) {
        if (!searchParams.get('v')) errores.push(pathname + ' sin versión');
        fotos.add(pathname.slice(1));
      }
    });
    p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
    try {
      await libro.abrir(ruta);
      assert.equal(fotos.size, 0, 'Ninguna lámina se solicita en la portada plegada');
      await p.evaluate(axe.source);
      await comprobar({ ...libro, fotos, envios });
      assert.deepEqual(errores, []);
    } finally { await libro.cerrar(); }
  } finally { srv.parar(); }
}

async function accesible(p, id) {
  const errores = await p.evaluate(async sel => {
    const r = await axe.run(sel, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return r.violations.map(v => [v.id, v.nodes[0]?.target]);
  }, id);
  assert.deepEqual(errores, []);
}
async function revisar(p, id, foco = false) {
  const datos = await p.locator(id).evaluate(async e => {
    const control = e.querySelector('summary') || e.querySelector('i');
    // En horizontal el carro y el importe no caben a la vez. Deslizar en el mismo cuadro en que vuelve el foco.
    if (e.id === 'h-via' && innerWidth === 844) {
      const campo = document.querySelector('#h-sats');
      campo.blur();
      campo.focus({ preventScroll: true });
    }
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    const panel = e.closest('.hoja-panel');
    if (panel) {
      const r = e.getBoundingClientRect();
      panel.scrollTop += r.y + r.height / 2 - (panel.getBoundingClientRect().top + panel.querySelector('.hoja-bot').getBoundingClientRect().top) / 2;
    }
    await new Promise(requestAnimationFrame);
    const c = control.getBoundingClientRect(), centro = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
    const d = e.getBoundingClientRect(), fuera = [...e.querySelectorAll('span:not([aria-hidden]),bdi,strong,summary')].some(n => {
      const r = n.getBoundingClientRect();
      return r.width && (r.x < d.x - 1 || r.right > d.right + 1 || n.scrollWidth > n.clientWidth + 1);
    });
    return {
      visible: control.contains(centro) && d.x >= 0 && d.right <= innerWidth + 1 && !fuera,
      enfocado: document.activeElement === control && getComputedStyle(control).outlineStyle !== 'none',
      ancho: innerWidth, alto: innerHeight,
    };
  });
  assert.ok(datos.visible && (!foco || datos.enfocado), id + ' ' + JSON.stringify(datos));
}

// El teclado activa los pliegues, comprueba el nombre de cada flor al cambiar la estación y vuelve a la edición de partida.
async function pliegues({ p, fotos, envios, foto }) {
  const diario = '#dia-herbario', album = '#dh-relieve';
  await p.click('#dia-abrir');
  const fecha = () => p.innerText('#dia-edicion');
  const dia = await fecha(), titular = await p.innerText('#t-diario'), nota = await p.textContent('#dia-nota');
  assert.ok(await p.isVisible('.flor-seca'));
  assert.equal(await p.innerText('.flor-seca'), 'Maquilishuat');
  await revisar(p, diario);
  await foto('diario-seca');
  await p.press(diario + ' summary', 'Enter');
  await revisar(p, diario, true);
  assert.deepEqual(await p.locator('.pliego-nombres span').allInnerTexts(), ['Flor de izote', 'Maquilishuat']);
  assert.ok(await p.isVisible('.pliego-nombres'));
  await accesible(p, diario);
  await foto('diario-dos-flores');
  await p.keyboard.press('Space');
  assert.ok(await p.isHidden('.pliego-nombres'));
  await p.evaluate(() => { localStorage.setItem('libro.dia', '2026-07-15'); window.libroCielo.aplicar(); });
  await p.waitForSelector('.flor-lluvia');
  assert.equal(await p.innerText('.flor-lluvia'), 'Flor de izote');
  assert.equal(await p.locator('.pliego-flores').evaluate(e => getComputedStyle(e, '::before').zIndex), '1');
  await foto('diario-lluviosa');
  assert.deepEqual([await fecha(), await p.innerText('#t-diario'), await p.textContent('#dia-nota')], [dia, titular, nota]);
  assert.deepEqual([...fotos], [imagenes[0]]);

  await p.click('[data-pestana="historia"]');
  const memoria = async () => p.locator('#dh-anio, #dh-c-desde, #dh-memoria time').allTextContents();
  // El libro de recuerdos se monta al asomar. La fecha de la plantilla todavía está en blanco.
  await p.locator('#dh-memoria').scrollIntoViewIfNeeded();
  await p.locator('#dh-memoria:not([aria-busy]) time:not(:empty)').waitFor({ state: 'attached' });
  const antes = await memoria();
  await p.focus('#dh-fiestas');
  await p.keyboard.press('Tab');
  // Primero, el foco que deja Tab, sin centrar el pliego para las capturas.
  assert.ok(await p.locator(album + ' summary').evaluate(el => {
    const c = el.getBoundingClientRect();
    return document.activeElement === el && el.contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2));
  }));
  await revisar(p, album);
  await foto('album-camino');
  await p.press(album + ' summary', 'Enter');
  await revisar(p, album, true);
  await accesible(p, album);
  await foto('album-laminas');
  assert.match(await p.innerText(album), /orilla, el pueblo, la cumbre y el cielo/);
  await p.keyboard.press('Space');
  assert.deepEqual(await memoria(), antes);
  await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(() => !!document.activeElement.closest('#dh-cordillera')));
  await p.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await p.press(album + ' summary', 'Space');
  await revisar(p, album, true);
  await foto('album-colores-forzados');
  assert.deepEqual([...fotos], imagenes.slice(0, 2));
  assert.deepEqual(envios, []);
}

// Los desplazamientos al abrir salen de la proyección de la maqueta. En la foto y sin movimiento bastan las dos posiciones.
async function recorrido({ p, envios }, tacto = false) {
  await p.click('[data-pestana="historia"]');
  await p.waitForSelector('#dh-relieve');
  const probar = async animar => {
    const r = await p.locator('#dh-relieve').evaluate(el => {
      const planos = [...el.querySelectorAll('i')], lomo = el.querySelector('summary');
      const posiciones = () => planos.map(n => {
        const transform = getComputedStyle(n).transform, c = n.getBoundingClientRect();
        const t = transform === 'none' ? new DOMMatrix() : new DOMMatrix(transform);
        return [t.e * 100 / c.width, t.f * 100 / c.height];
      });
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const inicio = posiciones();
      lomo.click();
      posiciones();
      const cambios = el.getAnimations({ subtree: true }).filter(a => a.transitionProperty === 'transform');
      for (const a of cambios) { a.pause(); a.currentTime = a.effect.getTiming().duration / 2; }
      const mitad = posiciones();
      for (const a of cambios) a.finish();
      const fin = posiciones();
      lomo.click();
      posiciones();
      for (const a of el.getAnimations({ subtree: true })) a.finish();
      return { inicio, mitad, fin, vuelta: posiciones(), animaciones: cambios.length };
    });
    assert.equal(r.animaciones, animar ? 4 : 0, JSON.stringify(r));
    for (const [i, x] of [9.375, 3.125, -3.125, -9.375].entries()) {
      assert.deepEqual(r.inicio[i], [0, 0]);
      assert.ok(Math.abs(r.fin[i][0] - x) < .01 && Math.abs(r.fin[i][1] + .45 * x) < .01);
      if (animar) assert.ok(r.mitad[i][0] / x > 0 && r.mitad[i][0] / x < 1);
      else assert.deepEqual(r.mitad[i], r.fin[i]);
      assert.deepEqual(r.vuelta[i], [0, 0]);
    }
  };
  const fijo = await p.evaluate(() => document.documentElement.matches('[data-fija], [data-ligero]'));
  await probar(!fijo);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await probar(false);
  if (tacto) {
    await p.click('#anotar');
    await p.click('#h-tipo [data-tipo="traslado"]');
    await p.fill('#h-sats', '15000');
    await revisar(p, '#h-via');
    await p.tap('#h-via i');
    assert.ok(await p.isVisible('#hoja.abierta') && await p.isEnabled('#guardar'));
  }
  assert.deepEqual(envios, []);
}

async function carro({ p, fotos, envios, foto }) {
  const abrir = async () => {
    await p.click('#anotar');
    await p.waitForSelector('#hoja.abierta');
    await p.click('#h-tipo [data-tipo="traslado"]');
  };
  const guardar = async (sentido, sats) => {
    const respuesta = p.waitForResponse(r => r.url().endsWith('/api/traslados') && r.request().method() === 'POST');
    await p.click('#guardar');
    const r = await respuesta;
    assert.equal(r.status(), 201);
    const datos = await r.json();
    assert.deepEqual([datos.sentido, datos.sats], [sentido, sats]);
    await p.waitForSelector('#hoja', { state: 'hidden' });
    for (let i = 0; i < 3; i++) await p.keyboard.press('Escape');
    return r.request().postDataJSON();
  };
  const verificar = async (desde, hasta, derecha, entre, nombre) => {
    await p.waitForSelector('#h-via:not([hidden])');
    await revisar(p, '#h-via');
    const via = await p.locator('#h-via').evaluate(e => {
      const [de, a] = e.querySelectorAll('bdi'), coche = e.querySelector('i');
      const c = getComputedStyle(coche, '::after'), desplazamiento = new DOMMatrix(c.transform).e;
      return [
        de.textContent, a.textContent, a.getBoundingClientRect().x > de.getBoundingClientRect().x,
        desplazamiento > 0, c.backgroundPositionY === '100%', e.hasAttribute('data-entre'),
        !!e.closest('label, button') || !!e.querySelector('button, a, input, [tabindex]'),
      ];
    });
    assert.deepEqual(via, [desde, hasta, derecha, derecha, derecha, entre, false]);
    assert.ok((await p.innerText('#h-recibo')).startsWith(desde + ' → ' + hasta));
    const escritos = envios.length;
    await foto(nombre);
    await p.click('#h-via i');
    assert.ok(await p.isVisible('#hoja.abierta') && await p.isEnabled('#guardar'));
    assert.equal(envios.length, escritos);
  };
  await abrir();
  await p.fill('#h-sats', '12000');
  await verificar('Quantfury', 'Mi wallet', false, false, 'desde-exchange-320');
  await accesible(p, '#h-via');
  assert.equal(await p.locator('#h-via-de').evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length; }), 1);
  assert.deepEqual(envios, []);
  assert.equal((await guardar('a_wallet', 12000)).wallet_id, null);
  await p.setViewportSize(escritorio);
  await abrir();
  await p.click('#h-a [data-v="nueva"]');
  await p.fill('#h-wallet-nueva', 'La del puente');
  await p.fill('#h-linea', 'traslado 5000 sats');
  await p.waitForFunction(() => document.getElementById('h-linea-dice').textContent.includes('de Quantfury a La del puente'));
  await p.fill('#h-wallet-nueva', 'La de la plaza');
  assert.equal(await p.innerText('#h-linea-dice'), '');
  assert.equal(await p.innerText('#h-via-a'), 'La de la plaza');
  await p.fill('#h-linea', 'traslado 5000 sats desde mi wallet');
  await p.waitForFunction(() => document.getElementById('h-linea-dice').textContent.includes('de Mi wallet a Quantfury'));
  await verificar('Mi wallet', 'Quantfury', true, false, 'desde-wallet-1440');
  await p.fill('#h-linea', 'traslado 5000 satss');
  assert.ok(await p.isHidden('#h-via') && await p.isDisabled('#guardar'));
  await p.fill('#h-linea', 'traslado 5000 sats desde mi wallet');
  assert.equal((await guardar('a_exchange', 5000)).wallet_id, null);
  await p.setViewportSize({ width: 390, height: 844 });
  await abrir();
  await p.click('#h-sentido [data-sentido="entre_wallets"]');
  assert.ok(await p.isHidden('#h-via'));
  await p.click('#h-a [data-v="nueva"]');
  await p.fill('#h-sats', '3000');
  await p.fill('#h-wallet-nueva', '<b>Caja del río</b>');
  assert.equal(await p.textContent('#h-via-a'), '<b>Caja del río</b>');
  assert.equal(await p.locator('#h-via-a b').count(), 0);
  await p.setViewportSize(telefono);
  await p.fill('#h-wallet-nueva', 'ABCDEFGHIJKLMNOPQRSTUVWX');
  await revisar(p, '#h-via');
  assert.equal(await p.innerText('#h-via-a'), 'ABCDEFGHIJKLMNOPQRSTUVWX');
  await foto('nombre-largo-320');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.fill('#h-wallet-nueva', 'Caja del río');
  await verificar('Mi wallet', 'Caja del río', true, true, 'entre-wallets-390');
  const ida = await guardar('entre_wallets', 3000);
  assert.ok(ida.wallet_destino_id > 0 && ida.wallet_id === null);
  await p.setViewportSize({ width: 844, height: 390 });
  await abrir();
  await p.click('#h-sentido [data-sentido="entre_wallets"]');
  await p.click('#h-a [data-v="nueva"]');
  await p.click('#h-de [data-v="' + ida.wallet_destino_id + '"]');
  await p.click('#h-a [data-v=""]');
  await p.fill('#h-sats', '1000');
  await verificar('Caja del río', 'Mi wallet', false, true, 'entre-wallets-844');
  const vuelta = await guardar('entre_wallets', 1000);
  assert.ok(vuelta.wallet_id === ida.wallet_destino_id && vuelta.wallet_destino_id === null);
  assert.equal(envios.length, 5, 'Cuatro traslados y una wallet nueva');
  assert.deepEqual([...fotos], [imagenes[2]]);
}

try {
  await ensayo('hoy', { tema: 'oscuro', config: grande, movil: false }, carro, '/?mundo=reino');
  console.log('OK 774 · Cuatro traslados. El dibujo, los nombres y el envío coinciden.');
  await ensayo('anio', { lector: true, config: grande }, pliegues, '/?mundo=remiendo');
  console.log('OK 774 · Dos estaciones, pliegues con teclado y fechas intactas.');
  await ensayo('anio', { lector: true, efectos: 'esenciales', ...escritorio }, recorrido);
  await ensayo('anio', { efectos: 'esenciales' }, libro => recorrido(libro, true), '/?mundo=reino');
  console.log('OK 774 · Cuatro láminas, foto y movimiento reducido.');
} finally { await navegador.close(); }
