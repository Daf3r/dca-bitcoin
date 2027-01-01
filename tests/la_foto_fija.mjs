// (656) El día que la app vive en el reino (`MUNDO=reino` en el servidor): donde hay valle en 3D se baja el reino sin pedirlo, y donde no lo hay («Esenciales»,
// «Ninguno», sin tarjeta gráfica) se ve su foto, con «Tú» en su sitio del camino, las cifras y los botones. El dibujo es de otra montaña: ni se asoma.
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { chromium } from 'playwright';
import { pagina, raiz, servidor } from './segunda_base.mjs';
import { sinTapar } from './tele_leida.mjs';

// `MAPA=remiendo` hace lo mismo en el mundo remendado (692).
const MAPA = process.env.MAPA ?? 'reino', abiertos = /** @type {any[]} */ ([]);
/** Un libro servido en ese mapa. Lo sabe solo el servidor: la prueba no cambia lo que se pide (segunda_base.mjs lo haría con `MUNDO` puesto). */
const libro = async (/** @type {string} */ que) => { process.env.MUNDO = MAPA; const s = await servidor(que); delete process.env.MUNDO; abiertos.push(s); return s.url; };
const b = await chromium.launch(), url = await libro('anio');
/** Qué se ve en la portada. */
const mira = (/** @type {import('playwright').Page} */ p) => p.evaluate(() => {
  const caja = (/** @type {Element | null} */ e) => { const r = /** @type {Element} */ (e).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, pie: r.bottom }; };
  const montana = /** @type {HTMLElement} */ (document.getElementById('montana')), foto = /url\("([^"]+)"\)/.exec(getComputedStyle(montana).backgroundImage)?.[1] ?? '';
  const bandera = document.querySelector('.m-bandera[data-m="10000000"]');
  return {
    foto: new URL(foto, location.href).pathname, corre: getComputedStyle(montana).backgroundPosition, dibujo: [...montana.children].filter((n) => getComputedStyle(n).visibility !== 'hidden').length,
    tu: caja(document.querySelector('.ff-yo > *')), saldo: caja(document.getElementById('s-sats')), textos: caja(document.querySelector('.saldo')), hoja: caja(montana), sobra: document.documentElement.scrollWidth - innerWidth,
    cifras: [...document.querySelectorAll('.v3-rotulos > b')].filter((n) => n.getBoundingClientRect().width).map((n) => [n.textContent, caja(n)]),
    bandera: bandera && caja(bandera),
    luz: getComputedStyle(/** @type {Element} */ (document.querySelector('.ff-luz'))).clipPath.split(',').length,
  };
});
const abre = async (/** @type {string} */ donde, /** @type {any} */ op, ruta = '/') => {
  const q = await pagina(b, donde, op), baja = /** @type {string[]} */ ([]);
  q.p.on('request', (r) => { const n = /\/((?:valle-3d|(?:reino|remiendo)\.bin|pixi-valle|foto-(?:fija|espera))[\w.-]*)/.exec(r.url())?.[1]; if (n) baja.push(n); });
  await q.p.goto(`${donde}${ruta}`, { waitUntil: 'domcontentloaded' });
  await q.p.waitForSelector('html[data-fija] .ff-yo img, html[data-fija] .ff-yo svg, html[data-fija] .ff-yo i', { state: 'attached' });
  await q.p.waitForFunction(() => /\d/.test(document.getElementById('s-sats')?.innerText ?? '') && document.querySelectorAll('.v3-rotulos > b').length > 0);
  await q.p.evaluate(() => document.fonts.ready.then(() => new Promise((ya) => { requestAnimationFrame(() => requestAnimationFrame(ya)); })));
  // Al abrir, sube hasta su sitio: se mide cuando ya se quedó quieto.
  await q.p.waitForFunction(() => { const w = /** @type {any} */ (window), t = /** @type {HTMLElement} */ (document.querySelector('.ff-yo')).style.transform; if (t !== w.__t) { w.__t = t; w.__d = performance.now(); } return performance.now() - w.__d > 500; });
  return { ...q, baja };
};
try {
  // ── La portada, en cada forma de pantalla y a cada hora ──
  for (const [width, height, hora, efectos, espera] of /** @type {[number, number, number, string, RegExp][]} */ ([
    [390, 844, 10, 'esenciales', /foto-espera-(seca-)?alta-dia/], [1920, 1080, 20, 'ninguno', /foto-espera-(seca-)?noche/], [844, 390, 17.8, 'esenciales', /foto-espera-(seca-)?tarde/],
    [320, 640, 5.6, 'ninguno', /foto-espera-(seca-)?alta-alba/], [768, 1024, 12, 'todos', /foto-espera-(seca-)?alta-dia/],
  ])) {
    const donde = `${width}×${height} ${efectos}`, q = await abre(url, { width, height, hora, efectos }), v = await mira(q.p);
    assert.match(v.foto, espera, `${donde}: la foto de su hora`);
    assert.equal(v.dibujo, 0, `${donde}: el dibujo no se ve`);
    assert.ok(q.baja.every((n) => n.startsWith('foto-')), `${donde}: ni un byte del 3D ni del motor (${q.baja})`);
    assert.ok(v.tu.x > 0 && v.tu.x + v.tu.w < width && v.tu.y > 0 && v.tu.pie < height, `${donde}: «Tú» se ve entero`);
    assert.ok(v.saldo.x > v.tu.x + v.tu.w || v.saldo.x + v.saldo.w < v.tu.x || v.saldo.pie < v.tu.y, `${donde}: el saldo no lo tapa`);
    assert.ok(v.luz > 20, `${donde}: el camino, encendido hasta él`);
    assert.deepEqual(['100k', '1M', '10M'].filter((c) => !v.cifras.some(([t]) => t === c)), [], `${donde}: las cifras de los campamentos`);
    // (692, 782) La de la cima, debajo de los textos o a su lado. Al agrandar la letra, la variación puede ocupar otro renglón.
    const compruebaCima = (/** @type {typeof v} */ vista, /** @type {string} */ letra) => {
      const cima = vista.cifras.find(([t]) => t === '10M')?.[1];
      assert.ok(cima && cima.x >= 0 && cima.x + cima.w <= width && cima.pie <= height, `${donde} ${letra}: se ve la cifra de la cima`);
      const hueco = cima.y - vista.textos.pie;
      assert.ok(cima.x >= vista.textos.x + vista.textos.w || hueco >= 4, `${donde} ${letra}: la cifra de la cima deja aire al saldo (${hueco} px)`);
      const b = vista.bandera;
      if (width === 320) assert.ok(b && b.w >= 44 && b.h >= 44 && b.y >= vista.textos.pie && b.y <= cima.y && b.pie >= cima.pie, `${donde} ${letra}: el botón acompaña a la cifra sin pisar el saldo`);
    };
    compruebaCima(v, 'normal');
    assert.ok(v.sobra <= 0, `${donde}: nada se sale`);
    await q.foto(`fija-${width}-${efectos}`);
    if (width === 320) for (const letra of ['grande', 'muy-grande']) {
      await q.p.evaluate(async (valor) => {
        window.libroAcc.fijarLetra(valor);
        await document.fonts.ready;
        await new Promise((ya) => requestAnimationFrame(() => requestAnimationFrame(ya)));
      }, letra);
      compruebaCima(await mira(q.p), letra);
      await q.foto(`fija-${width}-${letra}`);
    }
    await q.cerrar();
  }

  // ── El letrero de la parada, en vertical: por debajo del saldo, dentro de la escena y sin taparle la cara al globero. También en «Todo junto», que no tiene barra y lo sacaba por arriba ──
  const compruebaParada = async (/** @type {import('playwright').Page} */ p, /** @type {number} */ width, /** @type {number} */ height, /** @type {string} */ pestanas) => {
    const donde = `${width}×${height} ${pestanas}`;
    const v = await p.evaluate(() => {
      const caja = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, letrero = /** @type {HTMLElement} */ (document.getElementById('m-parada'));
      const guias = [...document.querySelectorAll('.ff-yo > *, .v3-tu')].map(caja);
      const textos = [...document.querySelectorAll('#s-saldo-v > *, #s-valor > *')].filter(e => e.getBoundingClientRect().width > 1).map(caja);
      const toque = Number.parseFloat(getComputedStyle(letrero, '::before').height);
      return { guias, textos, toque, escena: caja(/** @type {Element} */ (document.getElementById('montana'))), letras: caja(letrero.children[0]), poste: caja(letrero), plaza: caja(/** @type {Element} */ (document.getElementById('m-pueblo'))), saldo: caja(/** @type {Element} */ (document.getElementById('s-valor'))), anotar: caja(/** @type {Element} */ (document.getElementById('anotar'))), foto: caja(/** @type {Element} */ (document.querySelector('.ff-luz'))), barra: caja(/** @type {Element} */ (document.getElementById('pestanas'))) };
    });
    for (const [n, k] of /** @type {[string, number[]][]} */ ([['las letras', v.letras], ['la tabla', v.poste], ['el botón de la plaza', v.plaza]])) assert.ok(k[2] === k[0] || k[0] >= 0 && k[2] <= width && k[1] > v.saldo[3] && k[3] <= height, `${donde}: ${n}, dentro de la escena (${k.map(Math.round)})`);
    assert.ok(v.letras[3] <= v.anotar[1] + 1 || v.letras[0] >= v.anotar[2] || !pestanas, `${donde}: «Anotar» no tapa las letras`);
    if (pestanas && width < 600) {
      const [izq, arriba, der, abajo] = v.poste, pie = (arriba + abajo + Math.max(v.toque, abajo - arriba)) / 2;
      assert.ok(pie < v.anotar[1] || izq >= v.anotar[2] || der <= v.anotar[0], `${donde}: el borde de toque de la tabla deja libre Anotar`);
      // Con dos líneas, el guía del remendado sí puede caber al lado de la variación.
      for (const [a, b, x, y] of v.guias) for (const t of v.textos) {
        assert.ok(x <= t[0] || a >= t[2] || y <= t[1] || b >= t[3], `${donde}: el guía y su nombre no se cruzan con el saldo (${[a, b, x, y]} y ${t})`);
      }
    }
    // La cara del globero, en la foto de pie, en tantos por uno del ancho y del alto. (692) En el mundo remendado, con la de la maestra; (852) en la tortuga y (903) en las islas también.
    const [x0, y0, x1, y1] = v.foto, [c0, c1, c2, c3] = /** @type {Record<string, number[]>} */ ({ reino: [0.722, 0.796, 0.782, 0.82], remiendo: [0.7, 0.8, 0.79, 0.822], tortuga: [0.725, 0.792, 0.825, 0.824], islas: [0.718, 0.79, 0.826, 0.82] })[MAPA], cara = [x0 + c0 * (x1 - x0), y0 + c1 * (y1 - y0), x0 + c2 * (x1 - x0), y0 + c3 * (y1 - y0)];
    const seVe = !v.barra[2] || cara[3] <= v.barra[1]; // en un teléfono bajito la foto lo deja detrás de la barra, con letrero o sin él
    if (seVe) for (const k of [v.poste, v.letras]) assert.ok(k[2] <= cara[0] || k[0] >= cara[2] || k[3] <= cara[1] || k[1] >= cara[3], `${donde}: el letrero no le tapa la cara al globero (${k.map(Math.round)} y ${cara.map(Math.round)})`);
    assert.ok(y0 <= v.escena[1] + 0.1 && y1 >= v.escena[3] - 0.1, `${donde}: la foto cubre la escena aunque haya que desplazarla`);
  };
  for (const [width, height, pestanas] of /** @type {[number, number, string][]} */ ([[390, 844, ''], [390, 844, 'todo'], [430, 932, 'todo'], [390, 664, 'todo'], [320, 640, ''], [320, 640, 'todo'], [360, 640, ''], [360, 640, 'todo'], [360, 780, ''], [375, 667, ''], [768, 1024, 'todo'], [820, 1180, '']])) {
    const q = await abre(url, { width, height, hora: 12, config: pestanas ? { pestanas } : {} });
    await compruebaParada(q.p, width, height, pestanas);
    if (width === 320 && pestanas) {
      for (const [an, al] of [[320, 568], [375, 553], [360, 600], [390, 664], [540, 770], [359, 740], [320, 640]]) {
        await q.p.setViewportSize({ width: an, height: al });
        await q.p.evaluate(async () => {
          window.libroAcc.fijarLetra('muy-grande');
          await document.fonts.ready;
          await new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(ya)));
        });
        await compruebaParada(q.p, an, al, pestanas);
      }
    }
    await q.cerrar();
  }
  // ── Una lectura que tarda: la foto está lista antes que el libro, y «Tú» sale igual (al llegar el resto nadie lo avisaba) ──
  for (const que of ['capsulas', 'traslados']) {
    const q = await pagina(b, url, { width: 390, height: 844, hora: 10, efectos: 'esenciales' });
    await q.p.route(`**/api/${que}*`, async (r) => { await q.p.waitForFunction(() => performance.getEntriesByType('resource').some((e) => e.name.includes('/foto-fija.js') && e.responseEnd) && document.querySelector('#m-yo')); await new Promise((ya) => { setTimeout(ya, 400); }); await r.continue(); });
    await q.p.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await q.p.waitForSelector('html[data-fija] .ff-yo > *', { state: 'attached' }).catch((e) => { throw new Error(`con ${que} despacio no sale «Tú»: ${e.message}`); });
    await q.cerrar();
  }
  const pesa = Number((await fetch(`${url}/foto-espera-dia.webp`)).headers.get('content-length'));
  assert.equal(pesa, statSync(`${raiz}/app/static/${MAPA}/foto-espera-dia.webp`).size, 'la foto es la de su mapa');

  // ── «Tú» sube con el saldo ──
  const altura = /** @type {Record<string, number>} */ ({}), avance = /** @type {Record<string, number>} */ ({});
  for (const que of ['vacio', 'anio', 'mil']) {
    const q = await abre(await libro(que), { width: 1920, height: 1080, hora: 11, efectos: 'esenciales' }).catch((e) => { throw new Error(`${que}: ${e.message}`); });
    ({ pie: altura[que], cx: avance[que] } = (await mira(q.p)).tu);
    await q.foto(`fija-${que}`);
    await q.cerrar();
  }
  // (903) En las islas el último tramo cruza la cubierta del barco: sube poco y avanza mucho.
  const cubierta = MAPA === 'islas';
  assert.ok(altura.vacio > altura.anio + 100 && altura.anio > altura.mil + (cubierta ? 25 : 50) && altura.mil > 0, `sube con el saldo ${JSON.stringify(altura)}`);
  if (cubierta) assert.ok(avance.mil > avance.anio + 200, `por la cubierta, avanza ${JSON.stringify(avance)}`);

  // ── La tele: ni el saldo ni lo que se turna tocan el camino, a «Tú» o un rótulo ──
  for (const [width, height] of [[1920, 1080], [1366, 768]]) {
    const q = await abre(url, { width, height, hora: 11, efectos: 'esenciales' }, '/#tv');
    await q.p.waitForSelector('#tv-turno > *', { state: 'attached' });
    const r = await sinTapar(q.p, true);
    assert.deepEqual([r.fallos, r.vistas], [[], ['saldo', 'fija', 'turno']], `la tele a ${width}: nada tapado (${r.txt})`);
    await q.foto(`fija-tele-${width}`);
    // La frase más larga, medida cuando aún no había llegado la letra de la casa: al llegar, se encoge hasta caber.
    const sobra = await q.p.evaluate(() => {
      const p = /** @type {HTMLElement} */ (document.getElementById('tv-turno')), f = /** @type {HTMLElement} */ (p.querySelector('.tvt-llega'));
      f.style.fontSize = '';
      f.textContent = 'Faltan 98,788,231 para 100M y un poco más';
      const antes = f.offsetWidth - p.clientWidth;
      document.fonts.dispatchEvent(new Event('loadingdone'));
      const cabe = f.offsetWidth <= p.clientWidth;
      // La que se va, a su tamaño de siempre, no corre a la que llega.
      const va = document.createElement('span');
      va.className = 'tvt-va';
      va.textContent = 'Faltan 98,788,231 para 100M y un poco más';
      p.prepend(va);
      const c = p.getBoundingClientRect(), q = f.getBoundingClientRect(), centro = Math.abs((q.left + q.right) / 2 - (c.left + c.right) / 2);
      va.remove();
      return [antes > 0, cabe, centro < 1];
    });
    assert.deepEqual(sobra, [true, true, true], `la tele a ${width}: con la letra que llega tarde, la frase cabe en su tabla, y centrada mientras se va la otra`);
    await q.cerrar();
  }

  // ── La película: la misma foto, y él camina por ella ──
  {
    const q = await abre(url, { width: 1440, height: 900, hora: 11, efectos: 'esenciales' });
    await q.p.evaluate(() => /** @type {HTMLElement} */ (document.getElementById('dh-peli-ver')).click());
    const pie = () => q.p.evaluate(() => document.querySelector('#d-pelicula .ff-yo')?.getBoundingClientRect().bottom ?? 0);
    await q.p.waitForSelector('#d-pelicula[open][data-tres="foto"] .ff-yo', { state: 'attached' });
    const abajo = await pie();
    assert.equal(await q.p.locator('#d-pelicula svg.montana-svg, #pe-montana svg').count(), 0, 'sin el dibujo');
    await q.p.evaluate(() => { const r = /** @type {HTMLInputElement} */ (document.getElementById('pe-rango')); r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); });
    await q.p.waitForFunction((y) => (document.querySelector('#d-pelicula .ff-yo')?.getBoundingClientRect().bottom ?? y) < y - 80, abajo);
    await q.foto('fija-pelicula');
    await q.p.keyboard.press('Escape');
    await q.p.waitForFunction(() => !document.querySelector('#d-pelicula[open]') && document.querySelectorAll('.ff-yo').length === 1);
    await q.cerrar();
  }

  // ── El Modo ambiental, y pedir el dibujo ──
  {
    const q = await pagina(b, url, { width: 1440, height: 900, hora: 20, efectos: 'esenciales' });
    await q.p.goto(`${url}/ambiente`);
    await q.p.waitForSelector('html[data-fija]', { state: 'attached' });
    assert.match(await q.p.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById('montana'))).backgroundImage), /foto-espera-(seca-)?noche/);
    await q.foto('fija-ambiente');
    await q.abrir('/?motor=svg');
    assert.deepEqual(await q.p.evaluate(() => [document.documentElement.hasAttribute('data-fija'), getComputedStyle(/** @type {Element} */ (document.querySelector('#montana > :first-child'))).visibility]), [false, 'visible'], 'con `?motor=svg`, el dibujo');
    await q.cerrar();
  }
  console.log(`La foto fija (${MAPA}): a su hora y en cada pantalla, sin 3D ni dibujo; «Tú» sube con el saldo, y la tele y la película van con ella.`);
} finally { await b.close(); for (const s of abiertos) s.parar(); }
