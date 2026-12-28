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
try {
  frases();
  await comprobarLinea();
  console.log('OK 770 · La frase, las fechas, la nota y el sentido del traslado coinciden con el libro.');
} finally { await b.close(); }
