// 603 · La foto del día: la misma fecha da siempre la misma foto, en un año no se repiten los ratos, y en el álbum se pasa de un día a otro, se corre
// el año y se guarda una hoja. Al cerrar, el valle vuelve a su sitio y a su hora. Corre con la tarjeta gráfica simulada: aquí no se mira el dibujo.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
const abre = async (op = {}) => {
  const x = await pagina(b, srv.url, { width: 1280, height: 800, dia: '2026-12-12', hora: '15', config: { tresd: '3d', pestana: 'historia' }, ...op });
  await x.p.addInitScript(sinTarjeta);
  await x.p.addInitScript(appSinTarjeta);
  await x.abrir();
  await x.p.waitForSelector('#dh-foto-dia:not([hidden])', { state: 'attached' });
  return x;
};
const mira = (p) => p.evaluate(() => {
  const d = document.getElementById('d-foto-dia'), q = (s) => d.querySelector(s), c = q('.fd-papel canvas[data-ver]');
  return { fecha: q('.fd-fecha').value, que: q('#fd-que').textContent, cuando: q('#fd-cuando').textContent.replace(/\s+/g, ' '), ant: q('.ant').disabled, sig: q('.sig').disabled, rango: Number(q('.fd-rango').value), dice: q('.fd-dice').textContent.replace(/\s+/g, ' '), corre: q('.fd-corre').textContent, talla: c && [c.width, c.height], cifras: /sats|\$|\d{1,3}(,\d{3})/.test(d.innerText) };
});
const quieta = (p, f) => p.waitForFunction((f) => document.querySelector('.fd-fecha')?.value === f && document.querySelector('.fd-papel canvas[data-ver]'), f);
const cuadro = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

try {
  await Promise.all([
    (async () => {
      const { p, cerrar } = await abre();
      // ------------------------------------------------------------ la regla
      const r = await p.evaluate(async () => {
        const v = document.querySelector('script[type="module"][src*="app.js"]').src.split('?')[1], { fotoDe } = await import(`/viaje.js?${v}`), { TURNOS } = await import(`/valle-3d.js?${v}`).catch(() => ({}));
        const plaza = (t, navidad) => TURNOS?.[t] ?? (navidad ? 'plaza' : t.replace(/^.*-/, '')), l = [];
        for (let i = 0; i < 365; i++) { const f = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10); l.push({ f, ...fotoDe(f, plaza) }); }
        return { l, otra: fotoDe('2026-09-15', plaza), misma: fotoDe('2026-09-15', plaza) };
      });
      assert.deepEqual(r.otra, r.misma, 'la misma fecha da la misma foto');
      assert.ok(r.l.every((x) => x.h >= 4.5 && x.h < 24 && x.t >= 60 && x.t < 107 && !['noche', 'fogata', 'misa', 'silencio'].includes(x.m)), 'siempre hay algo que retratar');
      const veces = {}, seguidas = r.l.filter((x, i) => i && x.m === r.l[i - 1].m).length;
      for (const x of r.l) veces[x.m] = (veces[x.m] ?? 0) + 1;
      assert.ok(Object.keys(veces).length >= 12 && Math.max(...Object.values(veces)) < 120 && seguidas < 60, `en un año hay de todo: ${JSON.stringify(veces)}, ${seguidas} seguidas`);
      // ----------------------------------------------------------- el álbum
      const errores = [];
      p.on('pageerror', (e) => errores.push(e.message));
      await p.locator('#dh-foto-dia-ver').click();
      await quieta(p, '2026-12-12');
      const x0 = await mira(p);
      assert.equal(x0.cifras, false, 'ni una cifra del libro');
      assert.ok(x0.que && /^12 dic 2026, \d+:\d\d [ap]\. m\.$/.test(x0.cuando), `${x0.que} · ${x0.cuando}`);
      assert.deepEqual([x0.ant, x0.sig, x0.talla[0] / x0.talla[1]], [false, true, 1.5], 'se abre por la última, y después de ella no hay más');
      await p.locator('#d-foto-dia .ant').click();
      await quieta(p, '2026-12-11');
      assert.equal((await mira(p)).sig, false);
      // El año entero, con el deslizador; y una fecha de antes del libro se queda en el primer día.
      await p.locator('.fd-rango').evaluate((e) => { e.value = '186'; e.dispatchEvent(new Event('input')); });
      await quieta(p, '2026-07-05');
      await p.locator('.fd-fecha').evaluate((e) => { e.value = '2019-01-01'; e.dispatchEvent(new Event('change')); });
      await quieta(p, '2025-12-17');
      assert.equal((await mira(p)).ant, true, 'antes del primer día no hay fotos');
      // Pasar las hojas: de semana en semana, y se para donde se quiera.
      await p.locator('.fd-corre').click();
      assert.equal((await mira(p)).corre, 'Parar aquí');
      await quieta(p, '2025-12-31');
      await p.locator('.fd-corre').click();
      const x1 = await mira(p);
      assert.deepEqual([x1.corre, x1.fecha], ['Pasar las hojas', '2025-12-31']);
      // Guardar la hoja.
      await cuadro(p);
      const [baja] = await Promise.all([p.waitForEvent('download'), p.locator('.fd-guarda').click()]), dato = await readFile(await baja.path());
      assert.deepEqual([baja.suggestedFilename(), dato[0], dato[1]], ['foto-del-dia-2025-12-31.jpg', 0xff, 0xd8]);
      // (711) Guardar en el mismo instante en que se pasa la hoja: la foto de ese día se toma ahí mismo, y no se guarda la de antes con esta fecha.
      const deUna = await p.evaluate(async () => {
        const q = (/** @type {string} */ s) => /** @type {any} */ (document.querySelector(`#d-foto-dia ${s}`)), de = HTMLCanvasElement.prototype.toBlob, antes = q('.fd-papel canvas[data-ver]'), r = {};
        HTMLCanvasElement.prototype.toBlob = function (...a) { Object.assign(r, { otra: this !== antes, sale: this.hasAttribute('data-ver'), pie: q('#fd-cuando').textContent.replace(/\s+/g, ' ').split(',')[0], fecha: q('.fd-fecha').value }); return de.apply(this, a); };
        q('.ant').click();
        q('.fd-guarda').click();
        HTMLCanvasElement.prototype.toBlob = de;
        // Y no se vuelve a tomar en el cuadro siguiente.
        const hoja = q('.fd-papel canvas[data-ver]');
        await new Promise((ya) => requestAnimationFrame(() => requestAnimationFrame(ya)));
        return { ...r, quieta: hoja === q('.fd-papel canvas[data-ver]') };
      });
      assert.deepEqual(deUna, { otra: true, sale: true, pie: '30 dic 2025', fecha: '2025-12-30', quieta: true }, 'la foto que se guarda es la de su fecha');
      // Al cerrar, el valle vuelve a la montaña y no quedan fotos guardadas.
      await p.locator('#d-foto-dia .cerrar').click();
      await p.waitForFunction(() => document.querySelector('#hero-escena canvas.valle-3d, .escena canvas.valle-3d, #montana canvas.valle-3d') || !document.querySelector('#d-foto-dia canvas.valle-3d'));
      assert.deepEqual(await p.evaluate(() => [document.getElementById('d-foto-dia').open, [...document.querySelectorAll('.fd-papel canvas')].map((c) => c.width), document.querySelectorAll('canvas.valle-3d').length]), [false, [1, 1], 1]);
      assert.deepEqual(errores, []);
      await cerrar();
    })(),
    (async () => {
      // Por la mañana, antes de que el fotógrafo saque la de hoy, la última es la de ayer. En el teléfono y para quien solo mira.
      const { p, cerrar } = await abre({ width: 390, height: 844, hora: '4.6', lector: true });
      await p.locator('#dh-foto-dia-ver').click();
      await quieta(p, '2026-12-11');
      const x = await mira(p);
      assert.match(x.dice, /^La de hoy la toma el fotógrafo a las \d+:\d\d [ap]\. m\.$/);
      const talla = await p.evaluate(() => { const d = document.getElementById('d-foto-dia'); return [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight, [...d.querySelectorAll('button, input')].filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.className)]; });
      assert.deepEqual(talla, [0, 0, []], 'cabe entero y todo se toca bien');
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.getElementById('d-foto-dia').open);
      await cerrar();
    })(),
  ]);
  console.log('OK 603 · la foto del día: la misma fecha, la misma foto; se pasan las hojas y se guarda');
} finally {
  srv.parar();
  await b.close();
}
