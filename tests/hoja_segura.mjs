// (770) La frase, la ficha y la operación guardada deben decir lo mismo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { leerLinea } from '../app/static/una-linea.js';
import { DIA_DATOS, pagina, servidor } from './segunda_base.mjs';

function frases() {
  const leer = s => leerLinea(s, DIA_DATOS, [{ id: 7, nombre: 'Caja fría' }]);
  for (const [texto, fecha] of [['el 12', DIA_DATOS], ['12/01', '2026-01-12'], ['29/02/24', '2024-02-29'], ['29/02', '2024-02-29']]) {
    assert.equal(leer('compré 30000 sats ' + texto).fecha, fecha);
  }
  for (const texto of ['12/0', '12/00', '12/00/26', '12/0/2026', '29/02/26']) {
    assert.ok(leer('compré 30000 sats ' + texto).no.length, texto);
  }
  for (const [lugar, id] of [['mi wallet', 'wallet'], ['la billetera', 'wallet'], ['Caja fría', '7']]) {
    for (const [prep, sale] of [['de', true], ['desde', true], ['a', false], ['para', false]]) {
      const s = 'traslado 5000 sats ' + prep + ' ' + lugar, v = leer(s);
      assert.deepEqual([v.no, v.lugar, v.alExchange], [[], id, sale], s);
      assert.deepEqual(leer(s + (sale ? ' a Quantfury' : ' del exchange')).no, []);
      assert.ok(leer(s + (sale ? ' del exchange' : ' a Quantfury')).no.length, 'No se adivinan dos orígenes o dos destinos');
    }
  }
}
const b = await chromium.launch();
async function ensayo(escenario, opciones, comprobar, ruta) {
  const srv = await servidor(escenario);
  try {
    const libro = await pagina(b, srv.url, opciones);
    const { p } = libro;
    const altas = [];
    p.on('request', q => { if (q.method() === 'POST' && /\/api\/(compras|traslados)$/.test(q.url())) altas.push(q.postDataJSON()); });
    await libro.abrir(ruta);
    await comprobar({ ...libro, altas });
    await libro.cerrar();
  } finally { srv.parar(); }
}
async function anotar(p) {
  await p.click('#anotar');
  await p.waitForSelector('#hoja.abierta');
}
async function enviar(p, tipo, tecla = false) {
  const respuesta = p.waitForResponse(r => r.url().endsWith('/api/' + tipo) && r.request().method() === 'POST');
  if (tecla) await p.keyboard.press('Enter');
  else await p.click('#guardar');
  const r = await respuesta;
  assert.equal(r.status(), 201);
  await p.waitForSelector('#hoja', { state: 'hidden' });
  for (let i = 0; i < 3; i++) await p.keyboard.press('Escape');
  return r.json();
}
async function errorEnLinea(p, texto, altas) {
  await p.fill('#h-linea', texto);
  assert.equal(await p.getAttribute('#h-linea', 'aria-invalid'), 'true', texto);
  assert.ok(await p.isDisabled('#guardar'), texto);
  await p.keyboard.press('Enter');
  await p.dispatchEvent('#guardar', 'click');
  assert.equal(altas.length, 0, texto);
  assert.ok(await p.isVisible('#hoja'));
}
const mesa = { width: 1440, height: 900, efectos: 'ninguno' };
async function comprobarLinea() {
  await ensayo('vacio', mesa, async ({ p, altas, foto }) => {
    await anotar(p);
    await controles(p);
    await p.fill('#h-linea', '20000 sats');
    await p.waitForFunction(() => !document.getElementById('guardar').disabled);
    await errorEnLinea(p, '50000 satss', altas);
    await foto('frase-invalida');
    await p.fill('#h-sats', '6000');
    assert.equal(await p.inputValue('#h-linea'), '');
    assert.ok(await p.isEnabled('#guardar'));
    await errorEnLinea(p, 'compré 30000 sats 12/00', altas);
    await p.fill('#h-linea', '50000 sats');
    assert.equal((await enviar(p, 'compras', true)).sats, 50000);
    assert.equal(altas.length, 1);
  });
  await ensayo('dos', mesa, async ({ p, altas, foto }) => {
    await anotar(p);
    await p.fill('#h-linea', '30000 sats ayer a 80000');
    await p.waitForFunction(() => !document.getElementById('guardar').disabled);
    await errorEnLinea(p, '30 usd por 30000 sats ayer a 80000', altas);
    await foto('frase-incoherente');
    await p.fill('#h-linea', '24 usd por 30000 sats ayer a 80000');
    assert.match(await p.textContent('#h-linea-dice'), /BTC a \$80,000/);
    const c = await enviar(p, 'compras');
    assert.deepEqual([c.monto, c.sats, c.precio], [24, 30000, 80000]);
    await p.click('[data-pestana="movimientos"]');
    await p.locator('.f-det').filter({ hasText: /\$24(?:\.00)? a \$80,000/ }).first().waitFor();
  });
  await ensayo('hoy', mesa, async ({ p, altas }) => {
    await anotar(p);
    const frase = '30000 sats ayer', nota = ': Secreto de prueba';
    await p.fill('#h-linea', frase + nota);
    await p.waitForFunction(() => document.getElementById('h-nota').value === 'Secreto de prueba');
    await p.fill('#h-linea', frase);
    assert.equal(await p.inputValue('#h-nota'), '');
    assert.ok(!(await enviar(p, 'compras', true)).nota);
    assert.doesNotMatch(JSON.stringify(altas), /Secreto/);
    await anotar(p);
    await p.fill('#h-nota', 'Nota independiente');
    await p.fill('#h-linea', '28000 sats anteayer' + nota);
    await p.keyboard.press('End');
    for (const _ of nota) await p.keyboard.press('Backspace');
    assert.equal(await p.inputValue('#h-nota'), 'Nota independiente');
    const c = await enviar(p, 'compras', true);
    assert.equal(c.nota, 'Nota independiente');
    assert.doesNotMatch(JSON.stringify(altas), /Secreto/);
    await p.click('[data-pestana="movimientos"]');
    await p.locator('.f-det').filter({ hasText: 'Nota independiente' }).first().waitFor();
  });
  await ensayo('hoy', mesa, async ({ p, foto }) => {
    await anotar(p);
    await p.click('#h-tipo [data-tipo="traslado"]');
    await p.fill('#h-sats', '12000');
    assert.equal((await enviar(p, 'traslados')).sentido, 'a_wallet');
    await anotar(p);
    await p.fill('#h-linea', 'traslado 5000 sats desde mi wallet');
    await p.waitForFunction(() => document.getElementById('h-linea-dice').textContent.includes('de Mi wallet a Quantfury'));
    await foto('frase-traslado');
    assert.equal((await enviar(p, 'traslados', true)).sentido, 'a_exchange');
    await p.click('[data-pestana="movimientos"]');
    await p.waitForFunction(() => ['7,000', '29,578'].every(n => document.getElementById('ubicacion').textContent.includes(n)));
  }, '/?mundo=reino');
}
// Una vuelta en cada sentido debe llegar a Cerrar. Guardar solo entra al tener algo que enviar.
async function vuelta(p, tecla, habilitado) {
  await p.focus('#h-sats');
  const pasos = [];
  do {
    await p.keyboard.press(tecla);
    const foco = await p.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      const e = document.activeElement, r = e.getBoundingClientRect();
      return { id: e.id || e.localName, dentro: !!e.closest('#hoja'), visible: e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) };
    });
    assert.ok(foco.dentro && foco.visible, JSON.stringify({ tecla, pasos, foco }));
    pasos.push(foco.id);
  } while (pasos.at(-1) !== 'h-sats' && pasos.length < 40);
  assert.equal(pasos.at(-1), 'h-sats', JSON.stringify({ tecla, pasos }));
  assert.ok(pasos.includes('hoja-cerrar'));
  assert.equal(pasos.includes('guardar'), habilitado);
}
async function controles(p) {
  for (const habilitado of [false, true]) {
    await p.fill('#h-sats', habilitado ? '15000' : '');
    assert.equal(await p.isEnabled('#guardar'), habilitado);
    for (const tecla of ['Shift+Tab', 'Tab']) await vuelta(p, tecla, habilitado);
  }
}
async function pie({ p, altas, foto }) {
  await p.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await anotar(p);
  await p.fill('#h-sats', '15000');
  await p.fill('#h-nota', 'Nota de prueba');
  for (const contraste of ['alto', 'normal']) {
    await p.evaluate(c => window.libroAcc.fijarContraste(c), contraste);
    const cubierto = await p.evaluate(() => {
      const pie = document.querySelector('.hoja-bot'), boton = document.getElementById('guardar');
      const t = document.getElementById('h-av-t'), panel = document.querySelector('.hoja-panel');
      const r = document.createRange();
      r.setStart(t.firstChild, 0);
      r.setEnd(t.firstChild, 12);
      const centro = e => { const b = e.getBoundingClientRect(); return b.y + b.height / 2; };
      panel.scrollTop += centro(r) - centro(boton);
      return {
        forzado: matchMedia('(forced-colors: active)').matches, fondo: getComputedStyle(pie).backgroundColor,
        bajo: document.elementFromPoint(r.getBoundingClientRect().left + 28, centro(r)) === boton,
      };
    });
    assert.ok(cubierto.forzado && cubierto.bajo, JSON.stringify(cubierto));
    assert.match(cubierto.fondo, /^rgb\(/, 'El pie que cubre el texto tiene fondo opaco');
    await foto('pie-forzado-' + contraste);
    await p.locator('#h-av-t').evaluate(t => t.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const punto = await p.evaluate(() => {
      const r = document.createRange();
      r.setStart(document.getElementById('h-av-t').firstChild, 4);
      r.setEnd(document.getElementById('h-av-t').firstChild, 12);
      const b = r.getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    });
    await p.touchscreen.tap(...punto);
    assert.ok(await p.isVisible('#h-avanzado[open]'));
    await foto('detalles-forzado-' + contraste);
    assert.equal(altas.length, 0);
    await p.click('#h-av-t');
  }
  await controles(p);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja', { state: 'hidden' });
  await p.click('#pestanas [data-pestana="historia"]');
  await p.waitForSelector('#dh-anuario');
  // El borde superior de Anuario se vería bajo el saldo si solo quedara el degradado.
  await p.locator('#dh-anuario').evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 6, behavior: 'instant' }));
  await p.waitForSelector('#minicab:visible');
  for (const id of ['#minicab', '#pestanas', '#anotar']) {
    const fondo = await p.locator(id).evaluate(el => getComputedStyle(el).backgroundColor);
    assert.match(fondo, /^rgb\(/, id + ' tapa lo que pasa por debajo en colores forzados');
  }
  await foto('barras-forzadas');
}
async function giros({ p, foto }) {
  await anotar(p);
  for (const habilitado of [true, false]) {
    await p.fill('#h-sats', habilitado ? '19000' : '');
    await p.fill('#h-usd', '12,30');
    await p.fill('#h-nota', 'Nota al girar');
    for (const [width, height] of [[844, 390], [390, 844]]) {
      await p.setViewportSize({ width, height });
      await p.waitForFunction(() => {
        const t = document.getElementById('h-nota'), r = t.getBoundingClientRect();
        return document.activeElement === t && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === t;
      });
      assert.equal(await p.inputValue('#h-nota'), 'Nota al girar');
      assert.equal(await p.isEnabled('#guardar'), habilitado);
      await foto(`giro-${width}-${habilitado}`);
    }
  }
  for (const [width, height] of [[390, 844], [844, 390]]) {
    await p.setViewportSize({ width, height });
    await controles(p);
  }
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja', { state: 'hidden' });
  await p.click('[data-pestana="movimientos"]');
  await p.locator('.fila[data-tipo="compra"]').first().click();
  await p.click('#cp-editar');
  await p.click('#h-borrar');
  await p.waitForSelector('#d-borrar[open]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-borrar', { state: 'hidden' });
  assert.ok(await p.isVisible('#hoja.abierta'));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja', { state: 'hidden' });
  // Estrechar durante la entrada desde el escritorio. La nota debe quedar entera por encima del pie al terminar la transición.
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(() => window.libroEfectos.fijar('esenciales'));
  await p.click('#anotar');
  await p.fill('#h-sats', '15000');
  await p.fill('#h-nota', 'Prueba de pantalla');
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForSelector('#hoja.abierta');
  await p.evaluate(() => Promise.allSettled(document.querySelector('.hoja-panel').getAnimations().map(a => a.finished)));
  await p.waitForFunction(() => {
    const t = document.getElementById('h-nota'), r = t.getBoundingClientRect();
    return document.activeElement === t && r.top >= 0 && r.bottom <= document.querySelector('.hoja-bot').getBoundingClientRect().top;
  });
  await foto('giro-entrada-320');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja', { state: 'hidden' });
}
async function dosPestanas({ p, altas, foto }) {
  const otra = await p.context().newPage(), errores = [];
  otra.on('pageerror', e => errores.push(e.message));
  otra.on('request', r => { if (r.method() === 'POST' && /\/api\/(compras|traslados)$/.test(r.url())) altas.push(r.postDataJSON()); });
  const abrirLibro = async t => {
    await t.goto(p.url(), { waitUntil: 'domcontentloaded' });
    await t.waitForFunction(() => document.querySelector('#m-yo') && document.querySelector('#sk-cards').hidden);
  };
  const cerrar = async t => {
    await t.click('#hoja-cerrar');
    await t.waitForSelector('#hoja', { state: 'hidden' });
  };
  const elegir = async (t, tipo) => t.click('#h-tipo [data-tipo="' + tipo + '"]');
  const datos = { compra: ['18,000', '14', 'Compra pendiente'], venta: ['5,000', '4', 'Venta pendiente'] };
  const escribir = async (t, tipo, conNota = true) => {
    const [sats, usd, nota] = datos[tipo];
    await t.fill('#h-sats', sats);
    await t.fill('#h-usd', usd);
    if (conNota) await t.fill('#h-nota', nota);
  };
  const leer = async (t, tipo, vacia = false) => {
    await elegir(t, tipo);
    const campos = await t.evaluate(() => ['sats', 'usd', 'nota'].map(c => document.getElementById('h-' + c).value));
    assert.deepEqual(campos, vacia ? ['', '', ''] : datos[tipo], tipo);
  };
  try {
    await abrirLibro(otra);
    const clave = await p.evaluate(async () => 'libro.borrador.' + (await (await fetch('/api/yo')).json()).borradores.espacio);
    for (const orden of ['cruzadas', 'venta', 'compra', 'juntas']) {
      await anotar(p);
      await anotar(otra);
      // Las dos hojas partieron de una cuenta sin borradores. En una ya estaba escogida Venta.
      await elegir(otra, 'venta');
      if (orden === 'cruzadas') {
        // La compra lee la venta sin nota. Su escritura común termina después de la nota de venta.
        // Reproducir el cruce sin depender de la velocidad de las dos pestañas.
        await escribir(otra, 'venta', false);
        await escribir(p, 'compra', false);
        const soltar = await p.evaluateHandle(clave => {
          const guardar = Storage.prototype.setItem;
          let aplazada;
          Storage.prototype.setItem = function (k, v) {
            if (this === localStorage && k === clave) aplazada = v;
            else guardar.call(this, k, v);
          };
          return () => {
            Storage.prototype.setItem = guardar;
            if (aplazada !== undefined) localStorage.setItem(clave, aplazada);
          };
        }, clave);
        try {
          await p.fill('#h-nota', datos.compra[2]);
          await cerrar(p);
          await otra.fill('#h-nota', datos.venta[2]);
          await cerrar(otra);
        } finally {
          await soltar.evaluate(fn => fn());
          await soltar.dispose();
        }
      } else if (orden === 'juntas') {
        await Promise.all([escribir(p, 'compra'), escribir(otra, 'venta')]);
        await Promise.all([cerrar(p), cerrar(otra)]);
      } else {
        for (const tipo of [orden, orden === 'compra' ? 'venta' : 'compra']) {
          const t = tipo === 'compra' ? p : otra;
          await escribir(t, tipo);
          await cerrar(t);
        }
      }
      await abrirLibro(p);
      await anotar(p);
      await leer(p, 'compra');
      await leer(p, 'venta');
      if (orden === 'venta') await foto('borrador-venta');
      await anotar(otra);
      await leer(otra, 'compra');
      const indice = orden === 'cruzadas' && await p.evaluate(k => localStorage.getItem(k), clave);
      await p.click('#h-borrador-no');
      await cerrar(p);
      // Seguir editando la compra de la pestaña anterior no resucita la venta descartada.
      await otra.fill('#h-nota', 'Retoque');
      await otra.fill('#h-nota', datos.compra[2]);
      await cerrar(otra);
      await abrirLibro(otra);
      await anotar(otra);
      await leer(otra, 'venta', true);
      await leer(otra, 'compra');
      await otra.click('#h-borrador-no');
      await cerrar(otra);
      if (orden === 'cruzadas') {
        // Una copia común que llega tarde no puede revivir ninguna de las dos fichas descartadas.
        assert.ok(indice);
        assert.equal(await otra.evaluate(k => localStorage.getItem(k), clave), null);
        await p.evaluate(([k, v]) => localStorage.setItem(k, v), [clave, indice]);
        await abrirLibro(otra);
        await anotar(otra);
        await leer(otra, 'venta', true);
        await leer(otra, 'compra', true);
        await cerrar(otra);
      }
    }
    // Formato anterior de la cuenta. Empate de hora, una ficha secundaria y otra ya caducada.
    await p.evaluate(k => {
      const t = Date.now();
      localStorage.setItem(k, JSON.stringify({
        tipo: 'venta', t, sats: '5000', usd: '4', nota: 'Venta pendiente',
        otros: [
          { tipo: 'compra', t, sats: '18000', usd: '14', nota: 'Compra pendiente' },
          { tipo: 'traslado', t: t - 8 * 864e5, sats: '1122', nota: 'Caducada' },
        ],
      }));
    }, clave);
    await abrirLibro(p);
    await anotar(p);
    assert.equal(await p.inputValue('#h-nota'), datos.venta[2]);
    await leer(p, 'compra');
    await leer(p, 'venta');
    await elegir(p, 'traslado');
    assert.ok(await p.isHidden('#h-borrador'));
    await cerrar(p);
    assert.deepEqual(altas, []);
    assert.deepEqual(errores, []);
  } finally { await otra.close(); }
}
try {
  await ensayo('hoy', { efectos: 'ninguno' }, dosPestanas);
  console.log('OK 770 · Dos pestañas conservan y descartan sus borradores por separado.');
  await ensayo('eco', { width: 320, height: 568, efectos: 'ninguno', tema: 'oscuro', config: { letra: 'muy-grande', contraste: 'alto' } }, pie, '/?mundo=remiendo');
  await ensayo('anio', { efectos: 'ninguno' }, giros);
  console.log('OK 770 · El teclado y la nota quedan dentro de Anotar. Guardar no transparenta los detalles.');
  frases();
  await comprobarLinea();
  console.log('OK 770 · La frase, las fechas, la nota y el sentido del traslado coinciden con el libro.');
} finally { await b.close(); }
