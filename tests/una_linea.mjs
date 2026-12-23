// (477) Anotar en una línea: lo que se entiende, lo que no se adivina, y la hoja que se llena sin guardar nada.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { leerLinea } from '../app/static/una-linea.js';
import { pagina, servidor } from './segunda_base.mjs';

const HOY = '2026-12-23'; // miércoles
const WALLETS = [{ id: 3, nombre: 'Ledger' }, { id: 7, nombre: 'Ledger Nano 2' }];
const casos = {
  25: { usd: 25 },
  '25 ayer': { usd: 25, fecha: '2026-12-22' },
  '40 el 12 a 81000': { usd: 40, precio: 81000, fecha: '2026-12-12' },
  '$40 el 12 a $81,000': { usd: 40, precio: 81000, fecha: '2026-12-12' },
  '25 @81.5k antier': { usd: 25, precio: 81500, fecha: '2026-12-21' },
  '25 ayer a 81 mil': { usd: 25, precio: 81000, fecha: '2026-12-22' },
  '30,000 sats el lunes: Primer día de clases': { sats: 30000, fecha: '2026-12-21', nota: 'Primer día de clases' },
  '30k sats': { sats: 30000 },
  '0.0005 btc hoy': { sats: 50000, fecha: HOY },
  '25 28,400 sats ayer': { usd: 25, sats: 28400, fecha: '2026-12-22' },
  'vendí 10 el 5 de enero': { tipo: 'venta', usd: 10, fecha: '2026-01-05' },
  'compra de 25 del 3 de noviembre de 2025': { tipo: 'compra', usd: 25, fecha: '2025-11-03' },
  'extra 50 hace 3 días': { usd: 50, fecha: '2026-12-20', extra: true },
  // Dónde quedaron, y el traslado de Quantfury a la wallet con su comisión.
  '25 ayer en Quantfury': { usd: 25, fecha: '2026-12-22', lugar: 'q' },
  '25 a mi wallet a 81000': { usd: 25, precio: 81000, lugar: 'wallet' },
  '25 en la Ledger Nano 2': { usd: 25, lugar: '7' },
  'envié 100,000 sats a la wallet ayer comisión 300: retiro': { tipo: 'traslado', sats: 100000, fecha: '2026-12-22', lugar: 'wallet', comision: 300, nota: 'retiro' },
  'traslado de 250,000 de quantfury a ledger': { tipo: 'traslado', sats: 250000, lugar: '3' },
  'pasé 40k sats de la wallet a quantfury': { tipo: 'traslado', sats: 40000, lugar: 'wallet', alExchange: true },
  '25 en quantfury en la wallet': { usd: 25, lugar: 'wallet', no: ['en quantfury'] },
  '25 comisión 300': { usd: 25, no: ['comision 300'] },
  // Un día que no ha llegado es el anterior con ese número; el mismo día de la semana, el de hace siete.
  '25 el 24': { usd: 25, fecha: '2026-11-24' },
  '25 el 31': { usd: 25, fecha: '2026-10-31' },
  '25 24/12': { usd: 25, fecha: '2025-12-24' },
  '25 el miércoles': { usd: 25, fecha: '2026-12-16' },
  // Lo que no se entiende se dice.
  '25 ay': { usd: 25, no: ['ay'] },
  '25 31/02': { usd: 25, no: ['31/02'] },
  '1,000 ayer': { fecha: '2026-12-22', no: ['1,000'] }, // ¿mil o uno? La hoja tampoco lo adivina
  '25 2026-12-30': { usd: 25, fecha: '2026-12-30', no: ['2026-12-30'] },
  hola: { no: ['hola'] },
};
for (const [t, sale] of Object.entries(casos)) {
  const v = Object.fromEntries(Object.entries(leerLinea(t, HOY, WALLETS)).filter(([, x]) => (Array.isArray(x) ? x.length : x)));
  assert.deepEqual(v, sale, `«${t}»`);
}
assert.equal(leerLinea('   ', HOY), null);

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1920, height: 1080 });
  const enviado = [];
  p.on('request', (q) => { if (q.method() === 'POST' && q.url().endsWith('/api/compras')) enviado.push(q.postDataJSON()); });
  await abrir();
  await p.click('#anotar');
  await p.waitForFunction(() => document.getElementById('hoja').classList.contains('abierta') && document.activeElement?.id === 'h-sats');
  const hoja = () => p.evaluate(() => ({ sats: document.getElementById('h-sats').value, usd: document.getElementById('h-usd').value, precio: document.getElementById('h-precio').value, fecha: document.getElementById('h-fecha').value, nota: document.getElementById('h-nota').value, dice: document.getElementById('h-linea-dice').textContent, linea: document.getElementById('h-linea').value }));
  const escribe = async (t, dice) => {
    await p.fill('#h-linea', t);
    await p.waitForFunction((d) => document.getElementById('h-linea-dice').textContent.includes(d), dice);
    return hoja();
  };
  await p.focus('#h-linea');
  let h = await escribe('40 ayer a 80000: Pago de la quincena', 'BTC a $80,000');
  assert.deepEqual([h.sats, h.usd, h.nota], ['50,000', '40.00', 'Pago de la quincena']);
  assert.equal(h.fecha, '2026-12-11', 'ayer del día de la prueba');
  assert.match(h.dice, /^Compra de \$40(\.00)? · en Quantfury · viernes 11 de diciembre · BTC a \$80,000$/);
  // En la wallet, y de vuelta a Quantfury.
  h = await escribe('40 ayer a 80000 a mi wallet', 'en Mi wallet');
  assert.equal(await p.getAttribute('#h-destino [data-v=""]', 'aria-checked'), 'true');
  h = await escribe('40 ayer a 80000 en quantfury', 'en Quantfury');
  assert.equal(await p.getAttribute('#h-destino [data-v="q"]', 'aria-checked'), 'true');
  // A medias no toca la hoja.
  h = await escribe('40 ayer a 80000 xy', 'No entiendo «xy»');
  assert.equal(h.sats, '50,000');
  h = await escribe('30,000 sats', 'Compra de 30,000 sats');
  assert.deepEqual([h.sats, h.usd, h.fecha], ['30,000', '', '2026-12-12']);
  h = await escribe('vendí 5,000 sats', 'Venta de 5,000 sats');
  assert.equal(await p.getAttribute('#h-tipo [data-tipo="venta"]', 'aria-pressed'), 'true');
  h = await escribe('envié 200,000 sats a la wallet comisión 300', 'Traslado de 200,000 sats · de Quantfury a Mi wallet');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('#h-tipo [aria-pressed="true"]').dataset.tipo, document.querySelector('#h-sentido [aria-pressed="true"]').dataset.sentido, document.getElementById('h-comision').value]), ['traslado', 'a_wallet', '300']);
  // Corregir a mano vacía el renglón.
  await p.fill('#h-sats', '6000');
  h = await hoja();
  assert.deepEqual([h.linea, h.dice, h.sats], ['', '', '6,000']);
  assert.equal(enviado.length, 0, 'escribir la línea no guarda nada');
  await cerrar();

  // En el teléfono no está.
  const t = await pagina(b, srv.url, { width: 390, height: 844 });
  await t.abrir();
  await t.p.click('#anotar');
  await t.p.waitForFunction(() => document.getElementById('hoja').classList.contains('abierta'));
  assert.ok(await t.p.isHidden('#h-linea'));
  await t.cerrar();
  console.log(`OK 477 · en una línea: ${Object.keys(casos).length} frases, la hoja llena y nada guardado`);
} finally { srv.parar(); await b.close(); }
