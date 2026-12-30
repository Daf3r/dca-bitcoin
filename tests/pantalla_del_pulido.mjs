// (877) Cuatro cosas de la pantalla: el farolero se agacha cuando pasan tarjetas por debajo, la ficha de una bandera se abre a un lado en la computadora, el número
// de la cima va en tinta con el cielo claro, y en el teléfono la frase del paseo se va sola y vuelve al tocar el título.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const b = await chromium.launch(), abiertos = /** @type {any[]} */ ([]);
const libro = async (mundo = '') => { const s = await servidor('anio', undefined, 'al-dia', mundo || undefined); abiertos.push(s); return s.url; };
/** @typedef {import('playwright').Page} Page */
const oso = (/** @type {Page} */ p) => p.evaluate(() => {
  const n = /** @type {HTMLElement} */ (document.getElementById('pestanas')), t = getComputedStyle(/** @type {Element} */ (n.querySelector('.pe-oso-tira'))).translate, c = /** @type {Element} */ (n.querySelector('.pe-oso'));
  return { agachado: 'agachado' in n.dataset, asoma: 'asoma' in n.dataset, alto: t === 'none' ? 0 : Number.parseFloat(t.split(' ')[1] ?? '0'), suelto: c.getAttribute('aria-hidden') === 'true' && getComputedStyle(c).pointerEvents === 'none' };
});
const baja = (/** @type {Page} */ p, /** @type {number} */ y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
const quieto = (/** @type {Page} */ p, /** @type {boolean} */ si) => p.waitForFunction((si) => {
  const t = getComputedStyle(/** @type {Element} */ (document.querySelector('.pe-oso-tira'))).translate;
  return si ? t === '0px 100%' : t === 'none' || t === '0px';
}, si);

try {
  const url = await libro();
  // ── El farolero ──
  for (const [width, height] of [[1440, 800], [390, 844]]) {
    const { p, abrir, cerrar } = await pagina(b, url, { width, height });
    await abrir();
    assert.deepEqual(await oso(p), { agachado: false, asoma: false, alto: 0, suelto: true }, `${width}: arriba, asomado, y no se toca ni se lee`);
    await baja(p, 25);
    assert.equal((await oso(p)).agachado, false, `${width}: un roce no lo esconde`);
    await baja(p, 420);
    await quieto(p, true); // se agacha con su gesto y queda detrás de la barra
    await p.waitForFunction(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.oso-llama'))).scale === '0'); // y se lleva la luz de su farol
    await baja(p, 0);
    await quieto(p, false);
    // Al cambiar de pestaña asoma, lleva la luz, y se vuelve a agachar.
    await baja(p, 420);
    await quieto(p, true);
    await p.click('#pestanas [data-pestana="movimientos"]');
    await p.waitForFunction(() => 'asoma' in /** @type {HTMLElement} */ (document.getElementById('pestanas')).dataset);
    await p.waitForFunction(() => !('asoma' in /** @type {HTMLElement} */ (document.getElementById('pestanas')).dataset));
    assert.equal((await oso(p)).agachado, await p.evaluate(() => scrollY > 40));
    await cerrar();
  }
  {
    const { p, abrir, cerrar } = await pagina(b, url, { width: 1440, height: 800, efectos: 'ninguno' });
    await abrir();
    await baja(p, 420);
    await p.waitForFunction(() => 'agachado' in /** @type {HTMLElement} */ (document.getElementById('pestanas')).dataset);
    assert.equal(await p.evaluate(() => { const e = /** @type {Element} */ (document.querySelector('.pe-oso-tira')); return getComputedStyle(e).translate + getComputedStyle(e).transitionDuration; }), '0px 100%0s', 'sin efectos, ya está agachado');
    await cerrar();
  }

  // ── La ficha de una bandera ──
  for (const [mundo, tams] of /** @type {[string, number[][]][]} */ ([['', [[1920, 1080], [1366, 700], [1110, 620]]], ['reino', [[1920, 1080], [1366, 700]]], ['remiendo', [[1920, 1080], [1366, 700]]]])) {
    const casa = mundo ? await libro(mundo) : url;
    for (const [width, height] of tams) {
      const { p, abrir, cerrar } = await pagina(b, casa, { width, height }), donde = `${mundo || 'valle'} ${width}×${height}`;
      await abrir();
      const n = await p.locator('.m-bandera:not([hidden])').count();
      assert.ok(n > 1, `${donde}: hay banderas`);
      for (let i = 0; i < n; i++) {
        await p.locator('.m-bandera:not([hidden])').nth(i).evaluate((x) => /** @type {HTMLElement} */ (x).click());
        const mal = await p.evaluate(async () => {
          await Promise.allSettled(/** @type {Element} */ (document.getElementById('m-tarjeta')).getAnimations().map((x) => x.finished));
          const r = (/** @type {Element} */ e) => e.getBoundingClientRect(), t = r(/** @type {Element} */ (document.getElementById('m-tarjeta')));
          const pisa = (/** @type {DOMRect} */ c) => c.width > 0 && c.left < t.right && c.right > t.left && c.top < t.bottom && c.bottom > t.top, mal = [];
          const saldo = document.createTreeWalker(/** @type {Element} */ (document.querySelector('.escena > .saldo')), NodeFilter.SHOW_TEXT), g = document.createRange();
          while (saldo.nextNode()) { g.selectNodeContents(saldo.currentNode); if (pisa(g.getBoundingClientRect())) mal.push(`el saldo: ${saldo.currentNode.textContent}`); }
          for (const q of ['#cotizacion', '#m-parada', '#pestanas', '.escena > .cima']) { const e = document.querySelector(q); if (e && pisa(r(e))) mal.push(q); }
          for (const e of document.querySelectorAll('.m-bandera:not([hidden]), .escena .yo-txt, .v3-tu:not([hidden])')) if (pisa(r(e))) mal.push(`${/** @type {HTMLElement} */ (e).dataset.m ?? 'Tú'}`);
          if (t.left < 0 || t.right > innerWidth || t.top < 0 || t.bottom > innerHeight || t.height < 250) mal.push(`fuera: ${[t.left, t.top, t.right, t.bottom].map(Math.round)}`);
          return mal;
        });
        assert.deepEqual(mal, [], `${donde}, bandera ${i}: deja ver el saldo, la meta, el precio, las banderas y a «Tú»`);
      }
      // Con el teclado se llega y se cierra igual que siempre.
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('#m-tarjeta').isVisible(), false);
      await cerrar();
    }
  }
  {
    const { p, abrir, cerrar } = await pagina(b, url, { width: 390, height: 844 });
    await abrir();
    await p.locator('.m-bandera').first().evaluate((x) => /** @type {HTMLElement} */ (x).click());
    assert.equal(await p.locator('#m-tarjeta').evaluate((x) => /** @type {HTMLElement} */ (x).style.left + /** @type {HTMLElement} */ (x).style.maxHeight), '', 'en el teléfono se queda como estaba');
    await cerrar();
  }

  // ── El número de la cima: el mismo color que el saldo a cada hora; la tele tiene la suya ──
  for (const hora of ['5.4', '6.2', '12', '16.8', '17.8', '20', '23']) {
    const { p, abrir, cerrar } = await pagina(b, url, { width: 1440, height: 800, hora });
    await abrir();
    const v = await p.evaluate(() => {
      const c = document.createElement('div'), n = document.createElement('b'), raiz = document.documentElement;
      c.className = 'v3-rotulos'; n.className = 'v3-cima'; n.textContent = '10M'; c.append(n);
      /** @type {Element} */ (document.querySelector('.escena')).append(c);
      const luz = () => { const [r, g, a] = (getComputedStyle(n).color.match(/\d+/g) ?? []).map((x) => { const q = Number(x) / 255; return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * a; };
      const aqui = luz(), tinta = raiz.dataset.tinta, halo = getComputedStyle(n).textShadow;
      raiz.setAttribute('data-tv', '');
      const tele = getComputedStyle(n).color;
      raiz.removeAttribute('data-tv');
      c.remove();
      return { aqui, tinta, tele, halo };
    });
    assert.ok(v.tinta === 'oscura' ? v.aqui < 0.04 : v.aqui > 0.8, `a las ${hora}, tinta ${v.tinta}: ${v.aqui.toFixed(3)}`);
    assert.ok(v.halo.includes(v.tinta === 'oscura' ? 'rgba(242, 250, 240' : 'rgba(16, 24, 44'), `a las ${hora}, su filo es del color contrario`);
    assert.notEqual(v.tele, 'rgb(16, 46, 54)', `a las ${hora}, la tele no cambia`);
    if (hora === '12' || hora === '23') assert.equal(v.tinta, hora === '12' ? 'oscura' : 'clara');
    await cerrar();
  }

  // ── La frase del paseo, en el teléfono ──
  // Con los efectos en «ninguno» no hay valle en 3D, y sin él no hay paseo.
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const { p, abrir, foto, cerrar } = await pagina(b, url, { width, height, hora: '10.25', dia: '2026-10-14', config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await abrir();
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    await p.evaluate(async () => { const s = document.querySelector('script[src*="/app.js"]')?.getAttribute('src') ?? ''; (await import(`/recorrido.js${s.slice(s.indexOf('?'))}`)).recorrer('cumbre'); });
    await p.waitForSelector('#d-recorrido[open] .rv-cartel h2');
    if (width > 400) {
      await p.waitForTimeout(6000);
      assert.ok(await p.locator('.rv-cartel p').first().isVisible(), 'en la computadora, la frase se queda');
      assert.equal(await p.locator('.rv-cartel h2 button').count(), 0, 'y el título es solo un título');
      await cerrar();
      continue;
    }
    const estado = () => p.evaluate(() => {
      const c = /** @type {HTMLElement} */ (document.querySelector('.rv-lee')), t = /** @type {HTMLElement} */ (c.querySelector('h2 button')), f = /** @type {HTMLElement} */ (c.querySelector('p')).getBoundingClientRect(), z = getComputedStyle(t, '::before');
      return { breve: 'breve' in c.dataset, alto: Math.round(c.getBoundingClientRect().height), frase: f.width > 2, dice: Boolean(c.querySelector('p')?.textContent), abierto: t.getAttribute('aria-expanded'), botones: c.querySelectorAll('.enlace').length, toque: Math.round(Number.parseFloat(z.height)) };
    });
    const antes = await estado();
    assert.ok(antes.frase && !antes.breve && antes.abierto === 'true' && antes.botones, 'al llegar se lee entera');
    await foto('paseo-frase');
    await p.waitForSelector('.rv-lee[data-breve]:not([data-mueve])', { timeout: 20000 });
    const luego = await estado();
    assert.ok(!luego.frase && luego.dice && luego.abierto === 'false' && luego.alto < antes.alto - 14 && luego.botones === antes.botones, `se va sola, con los botones en su sitio y la frase para el lector ${JSON.stringify([antes, luego])}`);
    assert.ok(luego.toque >= 46, `el título se toca con el dedo (${luego.toque})`);
    await foto('paseo-sin-frase');
    await p.locator('.rv-lee h2 button').click();
    await p.waitForSelector('.rv-lee:not([data-breve], [data-mueve])');
    assert.equal((await estado()).alto, antes.alto, 'vuelve al tocar el título');
    // Mientras se usa el teclado, espera.
    await p.keyboard.press('Shift');
    await p.waitForTimeout(6500);
    assert.equal((await estado()).breve, false, 'con el teclado no se va');
    await cerrar();
  }
  console.log('OK 877 · el farolero se agacha, la ficha a un lado, el número en tinta y la frase que se va sola');
} finally { for (const s of abiertos) s.parar(); await b.close(); }
