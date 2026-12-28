// 771 · Del Baúl al servidor, el cambio de día con la hoja abierta y el promedio antes y después de corregir.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { tocarAjuste } from './cuenta.mjs';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
async function libro(prueba, opciones = {}) {
  const srv = await servidor('vacio');
  try {
    const { p, abrir, cerrar, foto } = await pagina(b, srv.url, { width: 1440, height: 960, efectos: 'ninguno', ...opciones });
    const op = async (ruta, data, method = 'POST') => {
      const res = await p.context().request.fetch(srv.url + '/api/' + ruta, { method, headers: { Origin: srv.url, 'X-Libro':'1' }, data });
      assert.ok(res.ok(), (await res.text()).slice(0,180));
      return res.status() === 204 ? null : res.json();
    };
    const guardar = async () => {
      const respuesta = p.waitForResponse(r => r.url().endsWith('/api/compras') && r.request().method() === 'POST');
      await p.click('#guardar');
      const r = await respuesta;
      assert.ok(r.ok(), await r.text());
      await p.waitForSelector('#hoja', { state:'hidden' });
      return r.json();
    };
    await prueba({ p, op, abrir, guardar, foto });
    await cerrar();
  } finally { srv.parar(); }
}
const tab = (p,n) => p.click(`#pestanas [data-pestana="${n}"]`);
const abrirPrecio = async p => { if (!await p.locator('#h-avanzado').evaluate(d => d.open)) await p.click('#h-av-t'); };
const compra = (fecha, sats, monto) => ({ fecha, sats, monto, tipo:'compra' });

async function baul({ p, op, abrir, guardar, foto }) {
  await op('compras', compra('2026-09-10', 100000, 50));
  const nube = await op('wallets', { nombre:'Nube' }), casa = await op('wallets', { nombre:'Casa' });
  const casos = [[77320, 48.325, nube.id], [37000, 21.37, casa.id], [3, .001875, null]];
  for (const [i,[sats,monto,wallet_id]] of casos.entries()) {
    const c = await op('compras', { ...compra('2026-11-0'+(i+1),sats,monto), nota:'Prueba '+i, destino:'billetera', wallet_id });
    await op('compras/'+c.id, { revision:c.revision }, 'DELETE');
  }
  const traslado = await op('traslados', { fecha:'2026-10-20', sats:1400, sentido:'a_wallet', wallet_id:nube.id, nota:'Viaje' });
  await op('traslados/'+traslado.id, undefined, 'DELETE');
  await op('wallets/'+nube.id, undefined, 'DELETE');
  await abrir();
  async function recuperar(texto) {
    await tab(p,'movimientos');
    await p.click('#l-baul');
    await p.locator('#ba-lista li').filter({ hasText:texto }).first().locator('button').click();
    await p.waitForSelector('#hoja.abierta');
  }
  for (const [i,[sats,monto,wallet]] of casos.entries()) {
    await recuperar('Prueba '+i);
    const marcada = p.locator('#h-destino [aria-checked="true"]');
    if (!i) {
      assert.equal(await marcada.count(), 0, 'La archivada no se convierte en Mi wallet');
      assert.equal(await p.isDisabled('#guardar'), true);
      assert.match(await p.innerText('#hc-revision'),/Nube/);
      await foto('771-baul');
      assert.equal((await op('compras', undefined, 'GET')).length, 1);
      await p.click(`#h-destino [data-v="${casa.id}"]`);
      await p.keyboard.press('Escape');
      await p.waitForSelector('#hoja', { state:'hidden' });
      await p.click('#anotar');
      await p.waitForSelector('#h-borrador');
    }
    assert.equal(await marcada.getAttribute('data-v'), String((i ? wallet : casa.id) ?? ''));
    await abrirPrecio(p);
    await p.fill('#h-nota', 'Solo una nota '+i);
    const g = await guardar();
    assert.deepEqual([g.sats, g.monto, g.precio, g.wallet_id], [sats, monto, monto*1e8/sats, i ? wallet : casa.id]);
  }
  await recuperar('Viaje');
  assert.equal(await p.locator('#h-a [aria-checked="true"]').count(),0);
  assert.equal(await p.isDisabled('#guardar'),true);
  assert.match(await p.innerText('#hc-revision'),/Nube/);
  await p.click('#hoja-cerrar');
  await p.waitForSelector('#hoja',{state:'hidden'});
  await p.click('#cuenta-btn');
  await tocarAjuste(p,'#dc-datos-btn');
  const reactivar = p.getByRole('button',{name:'Reactivar la wallet Nube'});
  await reactivar.scrollIntoViewIfNeeded();
  await foto('771-reactivar');
  await reactivar.click();
  await p.waitForSelector(`#dd-wallets-lista [data-wallet="${nube.id}"]`);
  const wallet = (await op('wallets',undefined,'GET')).find(w => w.id === nube.id);
  assert.equal(wallet.archivada,false,'Reactivar conserva el identificador de la wallet');
  assert.equal((await op('compras',undefined,'GET')).length,4);
}

async function fecha({ p, abrir, guardar, foto }) {
  const reloj = dia => p.clock.setFixedTime(new Date(dia+'T12:05:00-06:00'));
  await reloj('2025-12-31');
  await abrir();
  await p.click('#anotar');
  await p.fill('#h-sats','50000');
  await abrirPrecio(p);
  await p.fill('#h-usd','25');
  const cambio = async (hoy, f, modo) => {
    await reloj(hoy);
    await p.evaluate(() => window.dispatchEvent(new Event('libro:dia')));
    assert.deepEqual(await p.locator('#h-fecha').evaluate(a => [a.max,a.value]),[hoy,f]);
    assert.equal(await p.locator('#h-dia [aria-pressed="true"]').getAttribute('data-dia'),modo);
  };
  await cambio('2026-01-01','2025-12-31','ayer');
  await cambio('2026-01-02','2025-12-31','otro');
  await p.fill('#h-fecha','2025-12-27');
  await cambio('2026-01-03','2025-12-27','otro');
  await foto('771-enero');
  await p.click('#h-dia [data-dia="hoy"]');
  await reloj('2026-01-04');
  await p.fill('#h-sats','50001');
  assert.equal(await p.locator('#h-dia [aria-pressed="true"]').getAttribute('data-dia'),'ayer');
  assert.equal((await guardar()).fecha,'2026-01-03');
}

async function promedio({ p, op, abrir, foto }) {
  const filas = [];
  for (const [dia, usd] of [[10,50],[17,100],[24,150]]) filas.push(await op('compras', compra('2026-09-'+dia, 100000, usd)));
  await abrir();
  await tab(p,'graficos');
  await p.waitForSelector('#pm-paso');
  const marca = p.locator('#pm-paso');
  await marca.focus();
  await p.keyboard.press('ArrowLeft');
  const lectura = () => marca.getAttribute('aria-valuetext');
  assert.match(await lectura(), /75,000/);
  const corregir = async (datos) => {
    await op('compras/'+filas[1].id, { ...filas[1], ...datos }, 'PUT');
    // El mismo refresco de otra pestaña, sin tocar el ancho ni el precio.
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  };
  await corregir({ monto:200, sats:200000 });
  await p.waitForFunction(() => document.querySelector('#pm-paso').getAttribute('aria-valuetext').includes('83,333'));
  assert.match(await p.innerText('#pm-lectura'), /66\.7%/);
  await foto('771-promedio');
  filas[1] = (await op('compras',undefined,'GET')).find(c => c.id === filas[1].id);
  await corregir({ fecha:'2026-09-01' });
  await p.waitForFunction(() => document.querySelector('#pm-paso').value === '1');
  assert.match(await lectura(), /Compra 1 de 3, 1 .*100,000/);
}

try {
  await libro(baul);
  await libro(fecha, { diaReal:true, width:390, height:844 });
  await libro(promedio);
  console.log('OK · 771 · el Baúl conserva importes y destinos, cambio de año y promedio vivo.');
} finally { await b.close(); }
