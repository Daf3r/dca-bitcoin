// Cuando se suelta «Anotar» un poco después de pulsar, el recibo no debe
// quitar el botón de debajo del dedo (ni de la tecla espacio) para ir al lago.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio');
const b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1366, height: 768, hora: '10', diaReal: true, config: { tresd: '3d' } });
  for (const init of [sinTarjeta, appSinTarjeta]) await p.addInitScript(init);
  await abrir('/?valle=3d');
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  for (const [tecla, sats] of [
    ['', 1200],
    ['dedo', 1300],
    ['espacio', 1400],
    ['fin', 1500],
  ]) {
    await p.click('#anotar');
    await p.fill('#h-sats', String(sats));
    await p.fill('#h-usd', (Number(sats) * 0.0007).toFixed(2));
    const otra = tecla === 'dedo' || tecla === 'espacio';
    if (otra)
      await p.evaluate(tecla => {
        const hoja = document.getElementById('hoja');
        const anotar = document.getElementById('anotar');
        const orilla = /** @type {HTMLDialogElement} */ (document.getElementById('d-orilla'));
        delete hoja.dataset.solto;
        new MutationObserver((_, o) => {
          if (!hoja.hidden) return;
          o.disconnect();
          const inicio = document.querySelector('.re-caja[data-ver]');
          const toque = tecla === 'dedo';
          if (toque) anotar.querySelector('svg').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
          else {
            anotar.focus();
            anotar.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: ' ', code: 'Space' }));
          }
          setTimeout(() => {
            const visible = anotar.getClientRects().length && !orilla.open;
            hoja.dataset.solto = !inicio ? 'sin recibo' : visible ? 'aquí' : 'viajó';
            if (visible) {
              anotar.dispatchEvent(
                toque
                  ? new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })
                  : new KeyboardEvent('keyup', { bubbles: true, key: ' ', code: 'Space' })
              );
              anotar.click();
            }
          }, 250);
        }).observe(hoja, { attributes: true, attributeFilter: ['hidden'] });
      }, tecla);
    await p.click('#guardar');
    const confirmar = p.locator('#hoja.abierta #guardar:enabled', { hasText: /^Sí, guardar así$/ });
    if (await confirmar.isVisible()) await confirmar.click();
    if (!otra) {
      await p.locator('#d-orilla[open][data-anda]').waitFor();
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.querySelector('#d-orilla[open]') && !document.documentElement.hasAttribute('data-en-orilla'));
      await p.waitForSelector('.v3-rotulos:visible');
    } else {
      await p.waitForFunction(() => document.getElementById('hoja').dataset.solto);
      assert.equal(await p.locator('#hoja').getAttribute('data-solto'), 'aquí', String(tecla));
      await p.waitForSelector('#hoja.abierta');
      assert.equal(await p.locator('#d-orilla[open]').count(), 0);
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => document.getElementById('hoja').hidden);
    }
    console.log(tecla || 'inicio', sats);
  }
  await cerrar();
} finally {
  await b.close();
  srv.parar();
}
