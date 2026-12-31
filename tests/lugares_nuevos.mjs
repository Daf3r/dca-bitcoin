// Los lugares nuevos del valle (550 a 555). Libros de prueba, sin tarjeta gráfica y sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TITULOS_DE_JUEGOS } from '../app/static/arriba-3d.js';
import { pagina, servidor } from './segunda_base.mjs';

/** (551) Con cada bloque que llega mientras se mira, un aviso para el faro; ni al abrir, ni con la misma altura, ni tras un rato sin mirar. */
async function elFaroYLosBloques(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 900, height: 700, hora: '10' });
  let altura = 900_010;
  await p.route('**/api/red', async (r) => { const de = await (await r.fetch()).json(); await r.fulfill({ json: { ...de, configurado: true, estado: 'al-dia', bloque: { ...de.bloque, altura } } }); });
  await p.addInitScript(() => { window.destellos = 0; document.addEventListener('libro:bloque', () => window.destellos++); });
  await abrir('/?motor=svg');
  const pide = () => Promise.all([p.waitForResponse('**/api/red'), p.evaluate(() => window.dispatchEvent(new Event('libro:nodo-ya')))]).then(() => p.waitForTimeout(150));
  await pide();
  assert.equal(await p.evaluate(() => window.destellos), 0, 'la altura de siempre no es un bloque nuevo');
  for (const n of [1, 2]) {
    altura++;
    await pide();
    assert.equal(await p.evaluate(() => window.destellos), n, 'cada bloque, un destello, también dentro de los diez minutos de la campana');
  }
  await p.evaluate(() => { const a = Date.now; Date.now = () => a() + 400_000; });
  altura += 3;
  await pide();
  assert.equal(await p.evaluate(() => window.destellos), 2, 'lo que llegó mientras no se miraba no cuenta');
  await cerrar();
}

/** (552) Se entra a la cueva tocando la cascada y desde la barra; hay un cristal por campamento, cada uno dice el suyo, y al salir vuelve el valle. */
async function laCueva(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 1100, height: 700, hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(60000);
  await p.emulateMedia({ reducedMotion: 'reduce' }); // la cámara llega de una vez
  await abrir('/?valle=3d');
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  const hechos = 2; // el libro de prueba «anio» tiene 1.2 millones de sats: van 100k y 1M
  // La cascada está a la derecha de la montaña: se busca tocando, como lo haría una persona. Delante pasa el teleférico, que también abre el recorrido (561): aquí no.
  await p.evaluate(() => document.addEventListener('libro:teleferico', (e) => e.stopImmediatePropagation(), { capture: true }));
  await p.waitForFunction(() => {
    const c = document.querySelector('.escena > canvas.valle-3d'), q = c?.getBoundingClientRect();
    for (let y = 0.4; q && y < 0.8 && !document.querySelector('#d-recorrido[open]'); y += 0.02) for (let x = 0.6; x < 0.85; x += 0.02) c.dispatchEvent(new MouseEvent('click', { clientX: q.left + x * q.width, clientY: q.top + y * q.height, bubbles: true }));
    return document.querySelector('#d-recorrido[open]');
  }, null, { polling: 500 });
  await p.waitForSelector('#d-recorrido[open][data-lugar=cueva] > canvas');
  assert.match(await p.innerText('.rv-cartel'), /La cueva de los cristales[\s\S]*Hay un cristal por cada campamento que alcanzaste: 100k[\s\S]*todavía duerme\./);
  // Tocar un cristal: a la izquierda del farolero está el primero.
  const toca = (x0, x1) => p.evaluate(([a, z]) => { const c = document.querySelector('#d-recorrido > canvas'), q = c.getBoundingClientRect(), d = document.querySelector('.v3-dice'), hay = new Set(); for (let y = 0.35; y < 0.85; y += 0.03) for (let x = a; x < z; x += 0.02) { c.dispatchEvent(new MouseEvent('click', { clientX: x * q.width, clientY: y * q.height, bubbles: true })); if (d.dataset.ver) hay.add(d.textContent); } return [...hay]; }, [x0, x1]);
  await p.waitForFunction(() => { const c = document.querySelector('#d-recorrido > canvas'), q = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('click', { clientX: 0.4 * q.width, clientY: 0.6 * q.height, bubbles: true })); return document.querySelector('.v3-dice').textContent === 'El farolero'; });
  const dicen = await toca(0, 1), campos = dicen.filter((t) => /^Campamento/.test(t));
  assert.equal(campos.length, hechos, dicen.join(' | '));
  assert.match(campos.find((t) => t.includes('100k')) ?? '', /^Campamento 100k · \d+ [a-z]{3} \d{4}$/);
  assert.equal(dicen.filter((t) => /todavía duerme$/.test(t)).length, 1, 'el que sigue duerme');
  // A otro lugar y de vuelta al libro: el lienzo regresa a la portada.
  await p.click('[data-lugar=plaza]');
  assert.doesNotMatch(await p.innerText('.rv-cartel'), /cueva/);
  await p.click('[data-lugar=cueva]');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-recorrido[open]') && document.querySelector('.escena canvas'));
  await laCumbre(p);
  await cerrar();
  // «Campamento 1M · 3 nov 2026»: ese día se llegó.
  const [, d, m, a] = campos.find((t) => /1M/.test(t)).match(/(\d+) ([a-z]{3}) (\d{4})/);
  return `${a}-${String('ene feb mar abr may jun jul ago sep oct nov dic'.split(' ').indexOf(m) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`;
}

/** (553) Tocando la cumbre uno se sienta arriba; desde el cartel se va y se viene, y al girar la cámara baja sola. (681, 766) A las diez los tres juegan en el prado o en la plaza (941): la cumbre lo dice, y el segundo toque lleva con ellos. */
async function laCumbre(p) {
  // La bandera y el mirador, encima de los tres: tocarlos a ellos es saludarlos.
  await p.waitForFunction(() => {
    const c = document.querySelector('.escena > canvas.valle-3d'), q = c?.getBoundingClientRect();
    for (let y = 0.06; q && y < 0.4 && !document.querySelector('#d-recorrido[open]'); y += 0.02) for (let x = 0.55; x < 0.75; x += 0.02) c.dispatchEvent(new MouseEvent('click', { clientX: q.left + x * q.width, clientY: q.top + y * q.height, bubbles: true }));
    return document.querySelector('#d-recorrido[open]');
  }, null, { polling: 500 });
  const lugar = (k) => p.waitForSelector(`#d-recorrido[open][data-lugar=${k}] > canvas`);
  await lugar('arriba');
  const cartel = () => p.innerText('.rv-cartel');
  assert.match(await cartel(), /^Desde la cumbre\s+Los (cinco|hermanos) andan jugando en (el prado|la plaza) y dejaron el sitio libre\./);
  assert.equal(await p.getAttribute('[data-lugar=cumbre]', 'aria-pressed'), 'true', 'en la barra sigue siendo la cumbre');
  await p.click('[data-paso=cima]');
  await lugar('cumbre');
  assert.match(await cartel(), /Los (cinco|hermanos) andan jugando en (el prado|la plaza) y dejaron la manta tendida\.\s+Ir con ellos\s+Sentarse aquí$/);
  await p.click('.rv-barra [data-lugar=cumbre]');
  await lugar('tres');
  const juego = await cartel(); // cada día toca otro (767)
  assert.ok(TITULOS_DE_JUEGOS.length > 8 && TITULOS_DE_JUEGOS.includes(juego.split('\n')[0].trim()), `el cartel dice a qué juegan: ${juego}`);
  assert.match(juego, /\n[^\n]{20,}\s+Volver a la cumbre$/);
  assert.equal(await p.getAttribute('[data-lugar=cumbre]', 'aria-pressed'), 'true', 'con ellos, en la barra sigue la cumbre');
  await p.focus('[data-paso=cima]');
  await p.keyboard.press('Enter');
  await lugar('cumbre');
  // A las siete de la noche ya están en su manta, y el cartel vuelve a ser el de siempre.
  await p.evaluate(() => { localStorage.setItem('libro.hora', '19'); /** @type {any} */ (window).libroCielo.aplicar(); });
  await p.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.rv-cartel')).innerText.endsWith('Sentarse con ellos'));
  await p.focus('[data-paso=cima]');
  await p.keyboard.press('Enter');
  await lugar('arriba');
  assert.match(await cartel(), /^Desde la cumbre\s+(?!Los (cinco|hermanos))/);
  await p.click('[data-lugar=gira]');
  await lugar('gira');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-recorrido[open]') && document.querySelector('.escena canvas'));
}

/** (555) El día que se llega a la cumbre, las nubes se abren y se ve la montaña que sigue. */
async function laQueSigue(b, url, dia) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 800, height: 500, hora: '10', dia, config: { tresd: '3d' } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await abrir('/?valle=3d');
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.click('#d-recorrido [data-lugar=cumbre]');
  assert.equal(await p.innerText('[data-paso=cima]'), 'Ver la que sigue');
  await p.click('[data-paso=cima]');
  assert.match(await p.innerText('.rv-cartel'), /^La montaña que sigue\s+Hoy se llegó a la cumbre y se abrieron las nubes/);
  if (process.env.CAPTURA) { await p.waitForTimeout(1500); await p.screenshot({ path: process.env.CAPTURA }); }
  await cerrar();
}

/** (554) El Lunes Santo medio pueblo está en la playa: lo dice su cartel, y el de la plaza. Al girar desde ahí, la cámara vuelve primero a la portada. */
async function laPlaya(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 800, height: 500, hora: '11', dia: '2027-03-22', config: { tresd: '3d' } });
  await p.emulateMedia({ reducedMotion: 'reduce' }); // la cámara llega de una vez
  await abrir('/?valle=3d');
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.waitForSelector('#d-recorrido[open][data-lugar=plaza] > canvas');
  assert.match(await p.innerText('.rv-cartel'), /^Se fueron a la playa/);
  await p.click('[data-lugar=playa]');
  assert.match(await p.innerText('.rv-cartel'), /^Un día en la playa\s+Medio pueblo llegó en el tren/);
  // Con once lugares, ningún nombre se sale de su botón (con 4 px de aire) ni el cartel pisa los mandos, en ningún ancho ni con otra letra.
  for (const [width, height, letra = ''] of [[1920, 1080], [1920, 1080, 'muy-grande'], [1024, 768], [1024, 768, 'muy-grande'], [901, 900, 'muy-grande'], [768, 1024], [768, 1024, 'muy-grande'], [700, 900], [700, 900, 'grande'], [640, 900], [500, 900, 'grande'], [390, 844], [390, 844, 'muy-grande'], [320, 568], [320, 568, 'muy-grande'], [932, 430], [844, 390, 'grande'], [667, 375]]) {
    await p.setViewportSize({ width, height });
    await p.evaluate((l) => { document.documentElement.dataset.letra = l; }, letra);
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    assert.deepEqual(await p.evaluate(() => {
      const caja = (e) => e.getBoundingClientRect(), choca = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
      const cartel = caja(document.querySelector('.rv-cartel > div')), mal = [];
      for (const e of document.querySelectorAll('.rv-mandos button:not([hidden])')) if (caja(e).width && choca(cartel, caja(e))) mal.push(`el cartel pisa ${e.className}`);
      for (const e of document.querySelectorAll('.rv-barra button')) {
        const r = caja(e), l = caja(e.querySelector('span'));
        if (r.width < 48 || r.height < 48) mal.push(`${e.dataset.lugar}: zona de toque`);
        if (l.width > 2 && (l.left < r.left + 4 || l.right > r.right - 4)) mal.push(`${e.dataset.lugar}: el nombre se sale`);
      }
      return mal;
    }), [], `${width} × ${height} ${letra}`);
  }
  await p.evaluate(() => { delete document.documentElement.dataset.letra; });
  await p.click('[data-lugar=gira]');
  await p.waitForSelector('#d-recorrido[data-lugar=gira]');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-recorrido[open]') && document.querySelector('.escena canvas'));
  await cerrar();
}

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), [s, anio] = await Promise.all([servidor('hoy'), servidor('anio')]);
try {
  const [, cumbre] = await Promise.all([elFaroYLosBloques(b, s.url), laCueva(b, anio.url)]);
  await laPlaya(b, s.url); // aparte: tres valles en 3D a la vez son demasiados sin tarjeta
  await laQueSigue(b, anio.url, cumbre);
  console.log('550 a 555 · El faro da un destello con cada bloque que llega, y solo entonces.');
  console.log('552 · A la cueva se entra por la cascada; un cristal por campamento, y el que sigue duerme.');
  console.log('553 · En la cumbre uno se sienta con los tres; se llega tocándola o desde su cartel.');
  console.log('554 · El Lunes Santo, medio pueblo está en la playa.');
  console.log(`555 · El día que se llegó a la cumbre (${cumbre}), se ve la montaña que sigue.`);
} finally { await b.close(); s.parar(); anio.parar(); }
