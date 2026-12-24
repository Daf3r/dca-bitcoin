// (584) Las noches de cuento: cuáles son, que cada una traiga el suyo y que se pueda leer, en la plaza y en la escuela del pueblo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { momentoDelDia } from '../app/static/fechas-3d.js';
import { cuentoDe, TITULOS } from '../app/static/noches-de-cuento.js';
import { comprobarToque, pagina, servidor } from './segunda_base.mjs';

// Los títulos, los textos y lo que dibujan las luciérnagas van en tres archivos y en el mismo orden.
const escena = fs.readFileSync(new URL('../valle3d/fuente/cuentos.js', import.meta.url), 'utf8');
assert.doesNotMatch(escena, /maestra: \[[^\n]*suyo: true/, 'lleva el libro del cuento: el suyo de siempre se guarda, o se ven dos');
const figuras = [...escena.matchAll(/^ {2}\/\* (\S+) +\*\/ \[/gm)].map((m) => m[1]);
assert.equal(figuras.length, TITULOS.length);
for (const [figura, palabra] of [['conejo', 'conejo'], ['tren', 'tren'], ['ceiba', 'ceiba'], ['cerro', 'cerro'], ['botón', 'botón'], ['caracol', 'caracol']]) assert.match(TITULOS[figuras.indexOf(figura)], new RegExp(palabra), figura);

// Los martes, un cuento detrás de otro; ninguno se repite en más de un mes, tampoco con las noches de luna llena.
const dias = Array.from({ length: 800 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const martes = dias.filter((f) => new Date(`${f}T12:00:00Z`).getUTCDay() === 2);
assert.deepEqual(martes.slice(0, 26).map(cuentoDe).sort((a, b) => a - b), TITULOS.map((_, i) => i), 'en 26 martes salen todos');
assert.deepEqual(martes.filter((f) => momentoDelDia('fresca', f, 21.2) !== 'cuentos').map((f) => f.slice(5)), ['09-07'], 'solo cede a los farolitos de Ahuachapán');
assert.deepEqual([momentoDelDia('fresca', '2027-02-16', 21.6), momentoDelDia('fresca', '2027-02-17', 21), momentoDelDia('duerme', '2027-02-16', 21)], ['fresca', 'fresca', 'duerme']);

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  for (const [width, height, tema] of [[1920, 1080, 'claro'], [390, 844, 'oscuro'], [320, 568, 'claro']]) {
    const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width, height, tema, dia: '2027-02-16', hora: '20.2' });
    await abrir();
    await p.evaluate(() => document.getElementById('m-pueblo').click());
    await p.waitForSelector('#d-pueblo[open]');
    assert.equal(await p.locator('#pu-cuento').isVisible(), false, 'en la plaza del dibujo no');
    await p.getByRole('button', { name: 'Escuela', exact: true }).click();
    await p.click('#pu-cuento');
    await p.waitForSelector('#d-cuento[open]');
    assert.equal(await p.innerText('#cn-t'), TITULOS[cuentoDe('2027-02-16')]);
    assert.equal(await p.innerText('.cn-cuando'), 'El cuento de esta noche');
    const palabras = (await p.innerText('.cn-texto')).split(/\s+/).length;
    assert.ok(palabras > 60 && palabras < 130, `corto: ${palabras} palabras`);
    await comprobarToque(p, ['.cn-cerrar', '.cn-antes']);
    assert.deepEqual(await p.evaluate(() => { const h = document.querySelector('.cn-hoja'), d = document.getElementById('d-cuento').getBoundingClientRect(); return [h.scrollWidth <= h.clientWidth, d.top >= 0 && d.bottom <= innerHeight && d.right <= innerWidth]; }), [true, true]);
    await foto(`cuento-${width}`);
    await p.click('.cn-antes');
    assert.equal(await p.innerText('.cn-cuando'), 'El cuento del martes, 9 de febrero');
    assert.equal(await p.innerText('#cn-t'), TITULOS[cuentoDe('2027-02-09')]);
    await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(() => [document.getElementById('d-cuento').open, document.getElementById('d-pueblo').open, document.activeElement?.id]), [false, true, 'pu-cuento'], 'al cerrar se vuelve a la escuela');
    await cerrar();
  }
  // Un texto por título, sin repetidos y sin ninguno a medias.
  const { p, abrir, cerrar } = await pagina(b, srv.url, { dia: '2027-02-16', hora: '20.2' });
  await abrir();
  const textos = await p.evaluate(() => import('/cuentos-del-valle.js').then((m) => m.CUENTOS));
  assert.equal(textos.length, TITULOS.length);
  assert.equal(new Set(textos.map((t) => t[0])).size, TITULOS.length);
  for (const [i, t] of textos.entries()) for (const r of t) assert.match(r, /^[—¿¡«A-ZÁÉÍÓÚÑ].*[.!?»:]$/, `${TITULOS[i]}: ${r}`);
  await cerrar();
  console.log('OK 584 · las noches de cuento, cada una con el suyo');
} finally { srv.parar(); await b.close(); }
