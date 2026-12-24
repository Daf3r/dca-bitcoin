// (481) El baúl de lo anulado: enseña lo que se anuló, con su fecha, y «Volver a anotar» llena la hoja sin guardar nada. Un lector no lo ve.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('portafolio'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1440, height: 900, muestra: true });
  await abrir();
  // El borrado de verdad, por la misma puerta que la app: una compra y un traslado.
  const antes = await p.evaluate(async () => {
    const de = (n) => performance.getEntriesByType('resource').find((x) => x.name.includes(`/${n}.js`)).name, { api, S } = await import(de('estado'));
    const c = S.compras.filter((x) => x.tipo === 'compra').at(-3), t = S.traslados.at(-1);
    await api(`/api/compras/${c.id}`, { metodo: 'DELETE' });
    const nuevo = await api('/api/traslados', { metodo: 'POST', cuerpo: { fecha: t?.fecha ?? c.fecha, sats: 1500, sentido: 'a_wallet', nota: 'de prueba' } });
    await api(`/api/traslados/${nuevo.id}`, { metodo: 'DELETE' });
    return { c: { fecha: c.fecha, monto: c.monto, sats: c.sats }, movs: (await api('/api/compras')).length };
  });
  await p.reload({ waitUntil: 'load' });
  await p.click('#pestanas [data-pestana="movimientos"]');
  await p.click('#l-baul');
  await p.waitForSelector('#ba-lista li');
  assert.equal(await p.evaluate(() => document.activeElement?.id), 'ba-t');
  const filas = await p.locator('#ba-lista li').allInnerTexts();
  const sats = antes.c.sats.toLocaleString('en-US');
  assert.ok(filas.some((f) => f.includes(`${sats} sats`) && /Compra (extra )?de \$/.test(f) && /se anuló el/.test(f)), filas.join(' | '));
  assert.ok(filas.some((f) => f.includes('Traslado de Quantfury') && f.includes('1,500 sats') && f.includes('«de prueba»')), filas.join(' | '));
  // Volver a anotar la compra: la hoja llega llena con lo de entonces y no guarda nada.
  await p.locator('#ba-lista li').filter({ hasText: `${sats} sats` }).first().locator('button').click();
  await p.waitForFunction(() => !document.getElementById('d-baul').open && document.getElementById('hoja').classList.contains('abierta'));
  assert.deepEqual(await p.evaluate(() => ['h-fecha', 'h-sats'].map((i) => document.getElementById(i).value.replaceAll(',', ''))), [antes.c.fecha, String(antes.c.sats)]);
  assert.equal(await p.evaluate(() => fetch('/api/compras').then((r) => r.json()).then((l) => l.length)), antes.movs, 'nada se guarda solo');
  // Con ese borrador a medias, el baúl no lo pisa.
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.getElementById('hoja').hidden);
  await p.fill('#l-buscar', '');
  await cerrar();

  const l = await pagina(b, srv.url, { width: 390, height: 844, lector: true, muestra: true });
  await l.abrir();
  await l.p.click('#pestanas [data-pestana="movimientos"]');
  assert.equal(await l.p.locator('#l-baul').isVisible(), false);
  assert.equal(await l.p.evaluate(() => fetch('/api/anulados').then((r) => r.status)), 403);
  await l.cerrar();
  console.log('OK 481 · el baúl enseña lo anulado, llena la hoja y no guarda nada');
} finally { srv.parar(); await b.close(); }
