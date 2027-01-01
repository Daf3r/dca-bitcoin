// (656) Lo que se escoge se ve. En cada mapa, dos opciones distintas nunca dan la misma imagen: el tejado, las paredes, el patio y la mascota de «Mi casa», y el vecino, la ropa y la casa de
// «Mi osito». Y el color de la muestra es el de la foto. En el reino, el tejado salía siempre azul y las nueve ropas del músico eran la misma.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { MAPAS } from '../app/static/mapa.js';
import { pagina, servidor } from './segunda_base.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), ojo = await b.newPage();
/** Guarda una captura con su nombre, en pequeño. */
const mira = async (/** @type {string} */ k, /** @type {Buffer} */ png) => ojo.evaluate(async ([k, b64]) => {
  const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob()), W = 300, H = Math.round((i.height * W) / i.width), c = new OffscreenCanvas(W, H).getContext('2d');
  c.drawImage(i, 0, 0, W, H);
  globalThis.fotos ??= {};
  globalThis.fotos[k] = c.getImageData(0, 0, W, H).data;
}, [k, png.toString('base64')]);
/** De cada pareja, cuántos puntos de cada mil cambian; y de cada una, su color donde el grupo cambia. */
const compara = (/** @type {string[]} */ claves) => ojo.evaluate((claves) => {
  const F = claves.map((k) => globalThis.fotos[k]), n = F[0].length / 4, lejos = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
  const parejas = [], color = F.map(() => [0, 0, 0]);
  F.forEach((a, x) => F.forEach((b, y) => { if (y > x) { let q = 0; for (let i = 0; i < n * 4; i += 4) q += lejos(a, b, i) > 18 ? 1 : 0; parejas.push([x, y, (q / n) * 1000]); } }));
  let hay = 0;
  for (let i = 0; i < n * 4; i += 4) if (F.slice(1).every((a) => lejos(F[0], a, i) > 18)) { hay++; F.forEach((a, x) => { for (let c = 0; c < 3; c++) color[x][c] += a[i + c]; }); }
  return { parejas, color: color.map((q) => q.map((v) => v / Math.max(1, hay))) };
}, claves);
const aRGB = (/** @type {string} */ c) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number));
const distancia = (/** @type {number[]} */ a, /** @type {number[]} */ b) => Math.hypot(...a.map((v, i) => v - b[i]));
/** Un color sin su brillo: la foto está a la sombra o al sol, y la muestra no. */
const puro = (/** @type {number[]} */ c) => c.map((v) => (v / Math.hypot(...c)) * 100);
/**
 * Un grupo de opciones ya fotografiado. `muestras`: el color que promete cada una, si lo promete. Dos que prometen casi el mismo («La de siempre» del cartero es azul) pueden parecerse.
 * @param {string} donde @param {string[]} nombres @param {string[]} claves @param {string[] | null} muestras @param {number} minimo
 */
async function distintas(donde, nombres, claves, muestras, minimo) {
  const { parejas, color } = await compara(claves), tonos = muestras?.map(aRGB);
  for (const [x, y, q] of parejas) if (!tonos || distancia(tonos[x], tonos[y]) > 40) assert.ok(q >= minimo, `${donde}: «${nombres[x]}» y «${nombres[y]}» se ven igual (cambian ${q.toFixed(1)} de cada mil puntos)`);
  return { color, tonos };
}
/** Espera a que esté todo lo que se pinta dentro de `q`. */
const lista = (/** @type {any} */ p, /** @type {string} */ q) => p.evaluate(async (/** @type {string} */ q) => {
  const l = new Set([...document.querySelectorAll(`${q}, ${q} *`)].flatMap((e) => [...getComputedStyle(e).backgroundImage.matchAll(/url\("(.+?)"\)/g)].map((m) => m[1])));
  await Promise.all([...l].map((u) => { const i = new Image(); i.src = u; return i.decode(); }));
  await new Promise((ya) => requestAnimationFrame(() => requestAnimationFrame(ya)));
}, q);

try {
  for (const { id: mapa } of MAPAS) {
    const s = await servidor('anio', undefined, undefined, mapa), { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: 1280, height: 900, efectos: 'ninguno' });
    await abrir();
    assert.equal(await p.evaluate(() => document.documentElement.dataset.mundo ?? 'valle'), mapa);
    // «Mi casa».
    await p.evaluate(() => /** @type {any} */ (document.querySelector('#m-pueblo')).click());
    await p.locator('#pu-menu button').nth(3).click();
    const grupos = await p.evaluate(() => [...document.querySelectorAll('#pu-opciones fieldset')].map((f) => ({
      nombre: f.querySelector('legend').textContent,
      opciones: [...f.querySelectorAll('label')].map((l) => { const i = l.querySelector('input'), m = getComputedStyle(l.querySelector('span'), '::before'); return { k: i.name, v: i.value, texto: l.textContent, tono: m.content === 'none' ? '' : m.backgroundColor }; }),
    })));
    assert.deepEqual(grupos.map((g) => g.nombre), ['Fachada', 'Tejado', 'Patio', 'Mascota']);
    for (const { nombre, opciones } of grupos) {
      for (const { k, v } of opciones) {
        await p.locator(`#pu-opciones input[name="${k}"][value="${v}"]`).check({ force: true });
        for (const luz of ['dia', 'tarde', 'noche', 'lluvia']) {
          await p.evaluate((l) => { /** @type {any} */ (document.querySelector('#pu-paisaje')).dataset.luz = l; }, luz);
          await lista(p, '#pu-paisaje');
          await mira(`${v}-${luz}`, await p.locator('.pu-calle').first().screenshot());
        }
        if (nombre === 'Tejado') await foto(`656-${mapa}-tejado-${v}`);
      }
      await p.locator(`#pu-opciones input[name="${opciones[0].k}"]`).first().check({ force: true });
      let primera = [0, 0, 0];
      const promete = opciones.every((o) => o.tono) ? opciones.map((o) => o.tono) : null;
      for (const luz of ['dia', 'tarde', 'noche', 'lluvia']) {
        const { color, tonos } = await distintas(`${mapa}, ${nombre}, ${luz}`, opciones.map((o) => o.texto), opciones.map((o) => `${o.v}-${luz}`), promete, nombre === 'Mascota' || nombre === 'Patio' ? 4 : 25);
        if (luz === 'dia') [primera] = color;
        // De día, cada muestra es del color de su foto: la que más se le parece es la suya.
        if (tonos && luz === 'dia') color.forEach((c, i) => {
          const lejos = tonos.map((t) => distancia(puro(t), puro(c)));
          if (process.env.VER) console.log(mapa, opciones[i].texto, c.map(Math.round), lejos.map(Math.round));
          assert.equal(lejos.indexOf(Math.min(...lejos)), i, `${mapa}, ${nombre}: la muestra de «${opciones[i].texto}» no es del color de su foto (${lejos.map(Math.round)})`);
        });
      }
      // El de siempre se llama como se ve en su foto. Un mapa en obra enseña la del valle: el día que tenga la suya, si su tejado es azul, aquí se sabrá que le falta el nombre (casa.js).
      if (nombre === 'Tejado') assert.equal(opciones[0].texto, mapa === 'islas' ? 'Coral' : primera[2] > primera[0] ? 'Azul' : 'Barro', `${mapa}: el tejado de siempre se llama como se ve (${primera.map(Math.round)})`);
    }
    assert.deepEqual(grupos[1].opciones.map((o) => o.v), ['barro', 'cafe', 'pino'], 'lo guardado no cambia de un mapa a otro');
    await p.click('#pu-cerrar');
    await p.waitForFunction(() => !document.querySelector('dialog[open], dialog[data-se-va]'));
    // «Mi osito»: cada vecino con sus nueve ropas, los nueve vecinos y las ocho casas.
    await p.click('#cuenta-btn');
    await p.evaluate(() => /** @type {any} */ (document.querySelector('#dc-osito')).click());
    await p.waitForSelector('#d-osito[open]');
    const de = (/** @type {string} */ g) => p.evaluate((g) => [...document.querySelectorAll(`.om-${g}`)].map((e) => ({ v: /** @type {HTMLElement} */ (e).dataset.k, texto: e.textContent.trim() })), g);
    const escoge = (/** @type {string} */ g, /** @type {string} */ v) => p.locator(`.om-${g}[data-k="${v}"] input`).check({ force: true });
    const [vecinos, ropas, casas] = [await de('quien'), await de('ropa'), await de('casa')];
    const retrata = async (/** @type {string} */ k) => { await lista(p, '.om-foto'); await mira(k, await p.locator('.om-foto').screenshot()); };
    await escoge('casa', 'blanca');
    for (const { v: quien, texto } of vecinos) {
      await escoge('quien', quien);
      for (const { v } of ropas) { await escoge('ropa', v); await retrata(`${quien}-${v}`); }
      const tonos = await p.evaluate(() => [...document.querySelectorAll('.om-ropa')].map((e) => getComputedStyle(e).getPropertyValue('--tono').trim()));
      await distintas(`${mapa}, la ropa de ${texto}`, ropas.map((r) => r.texto), ropas.map((r) => `${quien}-${r.v}`), tonos, 3);
    }
    await distintas(`${mapa}, los vecinos`, vecinos.map((q) => q.texto), vecinos.map((q) => `${q.v}-suya`), null, 10);
    for (const { v } of casas) { await escoge('casa', v); await retrata(`casa-${v}`); }
    await distintas(`${mapa}, las casas`, casas.map((q) => q.texto), casas.map((q) => `casa-${q.v}`), null, 60);
    await cerrar(); s.parar();
  }
  console.log('OK en cada mapa, cada opción de «Mi casa» y de «Mi osito» se ve distinta, y su muestra es del color de su foto');
} finally { await b.close(); }
