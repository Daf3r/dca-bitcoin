// 113 · Cada destino se abre con una activación desde el Resumen.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch(), srv = await servidor('anio');
try {
  for (const lector of [false, true]) {
    const { p, abrir, cerrar } = await pagina(browser, srv.url, { lector, width: lector ? 320 : 390, tema: lector ? 'claro' : 'oscuro' });
    await abrir();
    const paso = async (boton, modal) => {
      const destino = p.locator('#' + boton);
      await destino.focus();
      await destino.press('Enter');
      await p.waitForSelector('#' + modal + '[open]');
      assert.equal(await p.locator('dialog[open]').count(), 1);
    };
    const volver = async boton => {
      await p.keyboard.press('Escape');
      await p.waitForSelector('#' + boton + ':focus');
    };
    await paso('t-recibo', 'd-comp');
    const sats = t => t.replace(/\D/g, '');
    assert.equal(sats(await p.innerText('#t-cantidad')), sats(await p.innerText('#cp-sats')));
    assert.equal(await p.isVisible('#cp-editar'), !lector);
    await volver('t-recibo');
    assert.equal(await p.locator('#lista .fila').count(), 0);
    await paso('t-ruta', 'd-ruta');
    await volver('t-ruta');
    await paso('t-anuario', 'd-anuario');
    await volver('t-anuario');
    const tab = nombre => p.click('#pestanas [data-pestana="' + nombre + '"]');
    await tab('historia');
    await p.click('#dh-cambiar-oso');
    await p.check('#cr-osos [value="chico"]');
    await p.check('#cr-colores [value="verde"]');
    await p.click('#d-cronista [value="guardar"]');
    await p.waitForSelector('#dh-cara[data-panuelo="verde"] [data-quien="chico"]');
    assert.equal(await p.getAttribute('#dh-postal', 'data-panuelo'), 'verde');
    await p.click('#dh-previo');
    const anio = await p.innerText('#dh-anio');
    await tab('resumen');
    await paso('t-anuario', 'd-anuario');
    assert.equal(await p.innerText('#an-anio'), anio);
    await volver('t-anuario');
    await tab('movimientos');
    assert.equal(await p.locator('#lista li[data-clave]').first().getAttribute('data-clave'), await p.getAttribute('#t-recibo', 'data-clave'));
    await cerrar();
    console.log(lector ? 'Lector' : 'Administrador', '· tres destinos directos, último movimiento, marca del año y foco correctos');
  }
} finally {
  await browser.close();
  srv.parar();
}
