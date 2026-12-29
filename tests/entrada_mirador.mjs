// (791) La app real, con la tarjeta simulada igual que en los guardianes.
// El recorrido debe tolerar que la compañía se demore o no llegue.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

delete process.env.MUNDO;
const b = await chromium.launch(),
  s = await servidor('anio');
try {
  for (const falla of [false, true]) {
    const { p, foto, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: '12', config: { tresd: '3d', cambios: '9999' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    const archivo = /\/valle-3d-mirador\.js/;
    if (falla) await p.route(archivo, r => r.abort());
    const pedido = p.waitForRequest(archivo);
    await p.goto(s.url + '/?mundo=reino', { waitUntil: 'domcontentloaded' });
    await pedido;
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d');
    await p.evaluate(() => document.dispatchEvent(new Event('libro:cumbre')));
    const d = p.locator('#d-recorrido[open]'),
      cartel = d.locator('.rv-cartel'),
      paso = k => cartel.locator(`[data-paso="${k}"]`);
    await d.locator('.rv-barra [data-lugar="cumbre"]').click();
    await p.waitForSelector('#d-recorrido[data-lugar="cumbre"]');
    if (falla) {
      assert.equal(await paso('mirador').count(), 0);
      await paso('cima').click();
      await p.waitForSelector('#d-recorrido[data-lugar="arriba"] canvas.valle-3d');
      console.log('ok   el Reino conserva la cumbre sin el archivo del mirador');
    } else {
      await paso('mirador').click();
      await p.waitForSelector('#d-recorrido[data-lugar="mirador"]');
      const titulo = cartel.locator('h2'),
        antes = await titulo.innerText();
      await paso('otra').press('Enter');
      await p.waitForFunction(t => document.querySelector('#d-recorrido .rv-cartel h2')?.textContent !== t, antes);
      assert.equal(await paso('otra').evaluate(e => e === document.activeElement), true, 'foco al cambiar de función');
      if (await paso('duelo').count()) await paso('duelo').click();
      await titulo.filter({ hasText: 'Asta contra Yuno' }).waitFor();
      await foto('duelo');
      assert.equal(await paso('duelo').count(), 0);
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await paso('otra').click();
      await paso('duelo').waitFor();
      for (const [width, height, letra = 100] of [
        [390, 844],
        [320, 568],
        [320, 568, 125],
        [568, 320],
        [844, 390],
        [1280, 720],
      ]) {
        await p.setViewportSize({ width, height });
        await p.evaluate(t => {
          document.documentElement.style.fontSize = t === 100 ? '' : t + '%';
        }, letra);
        await foto(`mirador-${width}-${letra}`);
        const cajas = await d.evaluate(e =>
          Array.from(e.querySelectorAll('.rv-cartel, .rv-mandos, .rv-barra'), c => c.getBoundingClientRect().toJSON())
        );
        const [aviso, mandos, barra] = cajas;
        assert.ok(Math.max(aviso.bottom, mandos.bottom) < barra.top && aviso.right < mandos.left, 'cartel y controles separados a ' + width);
        assert.ok(aviso.width > 0 && aviso.height > 0 && aviso.left >= 0 && mandos.right <= width && barra.bottom <= height);
        assert.equal(await cartel.locator('button').count(), 3);
        assert.ok(await cartel.locator('.rv-tira').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'los tres botones caben a ' + width);
        for (const opcion of ['otra', 'duelo', 'cima']) {
          await paso(opcion).focus();
          assert.ok(
            await paso(opcion).evaluate(e => {
              const c = e.getBoundingClientRect();
              return e.contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2));
            }),
            `${opcion} fuera del cartel a ${width}px, letra al ${letra}%`
          );
        }
      }
      await paso('cima').click();
      await paso('mirador').waitFor();
      await p.keyboard.press('Escape');
      await d.waitFor({ state: 'hidden' });
      await p.evaluate(() => document.dispatchEvent(new Event('libro:mirador')));
      await paso('otra').waitFor();
      console.log('ok   la cumbre, el mirador, el duelo, la vuelta y la entrada directa');
    }
    await cerrar();
  }
} finally {
  await b.close();
  s.parar();
}
