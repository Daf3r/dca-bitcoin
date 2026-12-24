// 574 · El osito de cada quien: se escoge en «Tu cuenta», lo ve la familia, un vecino es de una sola persona y no se dice quién abrió la app.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { CASAS, deLaFamilia, OSITOS, quienEsQuien, quienSopla, ROPAS, tonoDe } from '../app/static/ositos-familia.js';
import { pagina, servidor } from './segunda_base.mjs';

// Las cuentas: qué se dice al tocar y quién sopla las velas.
const yo = { nombre: 'Daf3r', quien: 'cartero', ropa: 'rojo', casa: 'libreria' }, ana = { nombre: 'Ana', quien: 'maestra', ropa: 'suya', casa: 'libreria' }, F = [yo, ana];
assert.equal(deLaFamilia('La maestra', F), 'Ana, la maestra');
assert.equal(deLaFamilia('El globero', F), 'El globero', 'quien no es de nadie sigue siendo él');
assert.equal(deLaFamilia('Un pez', F), 'Un pez');
assert.equal(deLaFamilia('casa:libreria', F), 'Aquí viven Daf3r y Ana');
assert.equal(deLaFamilia('casa:libreria', [ana]), 'Aquí vive Ana');
assert.equal(quienEsQuien(F), 'En el pueblo, Daf3r es el cartero y Ana es la maestra.');
assert.equal(quienEsQuien([]), '');
assert.equal(quienSopla(F, [{ nombre: 'Ana' }]), 'maestra');
assert.equal(quienSopla(F, [{ nombre: 'Luz' }]), undefined, 'si no escogió, sopla la osezna de siempre');
assert.equal(tonoDe(yo), ROPAS.rojo[1]);
// Cada nombre corto tiene su vecino en el valle, sus fotos y su casa con puerta.
const de = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8'), vida = de('valle3d/fuente/vida.js').toLowerCase(), pueblo = de('valle3d/fuente/pueblo.js'), foto = (n) => existsSync(new URL(`../app/static/${n}.webp`, import.meta.url));
for (const [k, t] of Object.entries(OSITOS)) assert.ok(vida.includes(`${k}: '${t}'`) && foto(`oso-ropa-${k}`) && /^#/.test(tonoDe({ quien: k, ropa: 'suya' })), k);
for (const k of Object.keys(CASAS)) assert.ok(pueblo.includes(`'${k}'`) && foto(`foto-casa-${k}`), k);

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), s = await servidor('largo');
const abre = async ({ p }) => { await p.click('#cuenta-btn'); await p.click('#dc-accesos button[aria-label*="libro" i], #dc-osito', { timeout: 1500 }).catch(() => {}); if (!await p.locator('#d-osito[open]').count()) await p.evaluate(() => document.getElementById('dc-osito').click()); await p.waitForSelector('#d-osito[open]'); };
const escoge = async (p, k, v) => { await p.locator(`.om-${k}[data-k="${v}"] input`).focus(); await p.keyboard.press('Space'); };
try {
  const l = await pagina(b, s.url, { width: 390, height: 844, lector: true });
  await l.abrir();
  assert.equal((await l.p.textContent('#dc-osito')).trim(), 'Mi osito: sin escoger');
  await abre(l);
  assert.equal(await l.p.locator('#om-quitar').isVisible(), false);
  await l.p.click('#om-guardar');
  assert.equal(await l.p.textContent('#om-error'), 'Escoge un osito.');
  await escoge(l.p, 'quien', 'maestra');
  await escoge(l.p, 'ropa', 'lila');
  await escoge(l.p, 'casa', 'rosada');
  assert.equal(await l.p.textContent('#om-frase'), 'Eres la maestra y vives en la casa rosada.');
  // Lo que se enfoca nunca queda debajo de la foto ni de los botones.
  for (const q of ['.om-quien[data-k="panadera"]', '.om-ropa[data-k="cafe"]', '.om-casa[data-k="rosada"]', '.om-quien[data-k="pescador"]']) {
    await l.p.locator(`${q} input`).focus();
    const [arriba, abajo, foto, botones] = await l.p.evaluate((q) => { const c = (x) => document.querySelector(x).getBoundingClientRect(); return [c(q).top, c(q).bottom, c('.om-foto').bottom, c('#d-osito .d-bot').top]; }, q);
    assert.ok(arriba >= foto - 1 && abajo <= botones + 1, `${q} queda tapado: ${[arriba, abajo, foto, botones]}`);
  }
  await l.foto('574-telefono');
  await l.p.click('#om-guardar');
  await l.p.waitForFunction(() => !document.querySelector('#d-osito[open]'));
  assert.ok((await l.p.locator('#aviso, .aviso').allInnerTexts()).join(' ').includes('en el pueblo eres la maestra'));

  const d = await pagina(b, s.url, { width: 1440, height: 900 });
  await d.abrir();
  await abre(d);
  assert.equal(await d.p.textContent('#om-familia'), 'Ana es la maestra y vive en la casa rosada.');
  assert.deepEqual(await d.p.evaluate(() => [...document.querySelectorAll('.om-quien')].filter((x) => x.querySelector('input').disabled).map((x) => x.textContent)), ['Es Ana'], 'el de Ana no se puede tomar');
  // Si alguien lo tomó mientras tanto, el servidor lo dice y la ventana no se cierra.
  await d.p.evaluate(() => { document.querySelector('.om-quien[data-k="maestra"] input').disabled = false; });
  await escoge(d.p, 'quien', 'maestra');
  await d.p.click('#om-guardar');
  await d.p.waitForFunction(() => document.querySelector('#om-error').textContent);
  assert.equal(await d.p.textContent('#om-error'), 'La maestra ya es de Ana. Escoge otro osito.');
  await escoge(d.p, 'quien', 'cartero');
  await d.p.click('#om-guardar');
  await d.p.waitForFunction(() => !document.querySelector('#d-osito[open]'));
  await d.foto('574-escritorio');
  assert.deepEqual(await d.p.evaluate(() => fetch('/api/ositos').then((r) => r.json())), [{ nombre: 'Daf3r', quien: 'cartero', ropa: 'suya', casa: 'amarilla' }, { nombre: 'Ana', quien: 'maestra', ropa: 'lila', casa: 'rosada' }], 'solo quién es quién: ninguna fecha');
  await abre(d);
  assert.ok(await d.p.locator('.om-quien[data-k="cartero"] input').isChecked());
  await d.p.click('#om-quitar');
  await d.p.waitForFunction(() => !document.querySelector('#d-osito[open]'));
  await d.p.evaluate(() => document.getElementById('cuenta-btn').click());
  assert.equal((await d.p.textContent('#dc-osito')).trim(), 'Mi osito: sin escoger');
  // Cabe en todos los tamaños, también con la letra más grande.
  for (const [w, h] of [[320, 568], [768, 1024], [844, 390], [1920, 1080]]) for (const letra of ['normal', 'muy-grande']) {
    await d.p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((x) => x.close()));
    await d.p.setViewportSize({ width: w, height: h });
    await d.p.evaluate((x) => { document.documentElement.dataset.letra = x; }, letra);
    await d.p.evaluate(() => document.getElementById('dc-osito').click());
    await d.p.waitForSelector('#d-osito[open]');
    const mal = await d.p.evaluate(() => { const m = []; for (const q of ['#d-osito', '.om-lista', '.om-cab']) { const e = document.querySelector(q); if (e.scrollWidth > e.clientWidth + 1) m.push(q, ...[...e.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > e.getBoundingClientRect().right + 1).map((x) => x.id || x.className || x.localName).slice(0, 5)); } for (const e of document.querySelectorAll('#d-osito label > span, #d-osito .d-bot button:not([hidden])')) { const r = e.getBoundingClientRect(), p = e.closest('label, button').getBoundingClientRect(); if (r.left < p.left - 1 || r.right > p.right + 1 || e.scrollWidth > e.clientWidth + 1) m.push(e.textContent); } return m; });
    assert.deepEqual(mal, [], `a ${w}×${h} con letra ${letra}`);
    await d.foto(`574-${w}-${letra}`);
  }
  await l.cerrar();
  await d.cerrar();
  console.log('574 · el osito de cada quien: bien');
} finally { await b.close(); s.parar(); }
