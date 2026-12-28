// (778–780) De la agenda al escenario de verdad, con una tarjeta simulada.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { CARTELES, programaDe } from '../app/static/programa-plaza.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const dia = '2027-07-07',
  srv = await servidor('hoy'),
  b = await chromium.launch();
try {
  for (const mundo of ['remiendo', '', 'reino']) {
    const corto = mundo === 'remiendo';
    const { p, cerrar } = await pagina(b, srv.url, {
      width: corto ? 390 : 960,
      height: corto ? 844 : 600,
      dia,
      hoy: dia,
      hora: '12',
      config: { tresd: '3d', cambios: '9999' },
    });
    p.setDefaultTimeout(90000);
    if (corto) await p.emulateMedia({ reducedMotion: 'reduce' });
    for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
    let peticiones = 0,
      sinRed = !mundo;
    // Al pedir la agenda mientras llega el vecindario, la primera lista
    // todavía no conoce las horas del reino.
    let soltar;
    const espera = new Promise(resolve => {
      soltar = resolve;
    });
    if (mundo === 'reino')
      await p.route(/valle-3d-los-diez-reino/, async r => {
        await espera;
        await r.continue();
      });
    await p.route(/valle-3d-plaza-viva/, async r => {
      peticiones++;
      if (sinRed) return r.abort();
      return r.continue();
    });
    await p.route('**/ambiente.js*', async r => {
      const q = await r.fetch();
      await r.fulfill({ response: q, body: (await q.text()).replace('tres = v;', 'tres = window.__escena = v;') });
    });
    await p.goto(srv.url + '/ambiente' + (mundo ? '?mundo=' + mundo : ''));
    if (corto) {
      // En el Modo ambiental la preferencia del sistema ocupa el primer lugar.
      await p.waitForSelector('html[data-efectos="ninguno"]', { state: 'attached' });
      assert.equal(await p.getAttribute('html', 'data-tresd'), null);
      await p.click('#am-viajar');
      await p.locator('#av-dia').waitFor();
      assert.ok(await p.isHidden('#av-pasa'));
      assert.ok(await p.isHidden('#av-agenda'));
      assert.equal(peticiones, 0);
      await p.click('#av-cerrar');
      await p.emulateMedia({ reducedMotion: 'no-preference' });
    }
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    assert.equal(peticiones, 0, 'Al mediodía no hace falta el teatro');
    await p.click('#am-viajar');
    const agenda = p.locator('#av-agenda');
    await agenda.waitFor();
    if (mundo === 'reino') {
      assert.equal(await agenda.locator('[data-h="6.333"]').count(), 0);
      soltar();
    }
    assert.ok(await p.isVisible('#av-pasa'));
    const ver = async (/** @type {number} */ minuto, /** @type {string} */ fase = '') => {
      const h = Math.round((minuto / 60) * 1000) / 1000;
      const obra = programaDe(dia, h, '', mundo);
      assert.ok(obra);
      const cartel = CARTELES[obra.nombre][0],
        boton = agenda.locator('[data-h="' + h + '"]');
      assert.ok((await boton.textContent())?.includes(cartel), 'Falta ' + cartel);
      if (fase) assert.match(await boton.textContent(), new RegExp(fase));
      await boton.focus();
      await p.keyboard.press('Enter');
      await p.waitForFunction(k => window.__escena?.momento === k, obra.nombre);
      assert.equal(await boton.getAttribute('aria-pressed'), 'true');
      assert.equal(await agenda.locator('[aria-pressed="true"]').count(), 1);
      assert.ok(Math.abs((await p.evaluate(() => window.libroCielo.hora())) - h - 0.05) < 0.001);
      assert.equal(await p.evaluate(() => document.activeElement?.getAttribute('data-h')), String(h), 'El foco se queda en el pase elegido');
    };
    if (sinRed) {
      const fallo = p.waitForEvent('requestfailed', r => r.url().includes('valle-3d-plaza-viva'));
      await agenda.locator('[data-h="6.333"]').click();
      await fallo;
      await p.waitForFunction(() => window.__escena?.momento === 'amanece');
      await p.fill('#av-hora', '12');
      await p.waitForFunction(() => window.libroCielo.hora() === 12);
      sinRed = false;
      peticiones = 0;
    }
    for (const minuto of [380, 390, 400]) await ver(minuto);
    await ver(410, 'Función');
    assert.equal(peticiones, 1, 'El mismo teatro sirve para todos los momentos');
    for (const [n, fase] of [
      [186, 'Pista'],
      [187, 'Ensayo'],
      [203, 'Reposición'],
    ]) {
      await p.fill('#av-dia', String(n));
      await p.waitForFunction(t => document.querySelector('#av-agenda [data-h="6.833"]')?.textContent?.includes(t), fase);
    }
    await p.click('#av-hoy');
    await p.waitForFunction(() => window.libroCielo.dia() === '2027-07-07' && window.libroCielo.hora() === 12);
    assert.ok(!/^(?:calle|dos|retablo)/.test(await p.evaluate(() => window.__escena.momento)));
    await cerrar();
    console.log('OK', mundo || 'valle', 'viaje a los tres ratos, teatro, fases y vuelta a hoy');
  }
} finally {
  await b.close();
  srv.parar();
}
