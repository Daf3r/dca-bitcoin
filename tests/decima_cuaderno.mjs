// El cuaderno de campo es para mirar (853): de cada animal, su foto, qué hace y a qué hora anda; si anda ahora, un botón lleva a verlo. No se anota nada,
// y lo que alguien anotó antes sigue guardado. En la compu, la foto se ve entera al abrir y al deslizar.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { delMapa, faunaAhora, horarioFauna } from '../app/static/arte-fauna.js';
import { MAPAS } from '../app/static/mapa.js';
import { pagina, servidor } from './segunda_base.mjs';

// Lo que dice de cada animal es lo que hace: se lee la frase y se compara con quién anda a cada hora.
const DIA = { 'de la madrugada': [0, 5], 'de la mañana': [5, 12], 'del mediodía': [12, 13], 'de la tarde': [13, 19], 'de la noche': [19, 25] };
const hora = (/** @type {number} */ n, /** @type {string} */ parte, /** @type {boolean} */ fin) => { const [a, b] = DIA[/** @type {keyof typeof DIA} */ (parte)], h = [n % 12, n % 12 + 12, n % 12 + 24].find((q) => q >= a && (fin ? q <= b : q < b)); assert.ok(h !== undefined, `${n} ${parte}`); return h; };
for (const { id: mapa } of MAPAS) for (const epoca of ['seca', 'lluviosa']) for (const id of Object.keys(delMapa(mapa))) {
  const dice = horarioFauna(id, epoca, mapa), anda = new Set();
  for (const t of dice.toLowerCase().split(' y ')) {
    const m = /^de (\d+)(?: (de la madrugada|de la mañana|del mediodía|de la tarde|de la noche))? a (\d+) (de la madrugada|de la mañana|del mediodía|de la tarde|de la noche)$/.exec(t);
    assert.ok(m, `${mapa} · ${epoca} · ${id}: ${dice}`);
    const a = hora(Number(m[1]), m[2] ?? m[4], false), b = hora(Number(m[3]), m[4], true);
    for (let h = a; h < (b > a ? b : b + 24); h++) anda.add(h % 24);
  }
  assert.deepEqual([...anda].sort((x, y) => x - y), Array.from({ length: 24 }, (_, h) => h).filter((h) => faunaAhora(h, false, '', epoca, mapa) === id), `${mapa} · ${epoca} · ${id}: ${dice}`);
}

const b = await chromium.launch(), s = await servidor('portafolio');
try {
  const { p, abrir, cerrar, foto } = await pagina(b, s.url, { width: 360, height: 800, muestra: true, hora: '13.25' });
  p.setDefaultTimeout(30000);
  await abrir();
  const antes = JSON.stringify({ gato: '2026-01-15', rana: '2026-05-08' }), guardado = () => p.evaluate(() => localStorage.getItem('libro.fauna.vistas'));
  await p.evaluate((v) => localStorage.setItem('libro.fauna.vistas', v), antes);
  await p.click('#m-fauna[data-visita=bandada]');
  assert.equal(await p.innerText('#fa-sitio'), 'Ahora en el valle');
  assert.equal(await p.innerText('#fa-luz'), 'De 1 a 2 de la tarde');
  assert.equal(await p.innerText('#fa-ver'), 'Verlos en el valle');
  await foto('campo');
  // Los demás dicen su hora, sin botón, y todos a color: ninguno parece que falte.
  for (const [id, cuando] of [['gato', 'De 12 del mediodía a 1 de la tarde'], ['rana', 'De 6 a 7 de la tarde']]) {
    await p.click(`[data-especie=${id}]`);
    assert.equal(await p.innerText('#fa-luz'), cuando);
    assert.equal(await p.isVisible('#fa-ver'), false);
  }
  assert.deepEqual(await p.locator('#fa-lista i').evaluateAll((l) => [...new Set(l.map((e) => getComputedStyle(e).filter + getComputedStyle(e).opacity))]), ['none1']);
  assert.doesNotMatch(await p.innerText('#fa-hoja > #fa-ficha') + await p.innerText('#fa-lista'), /anot|2026|de 15|dispositivo|✓/i);
  assert.equal(await p.locator('#fa-lista button').count(), 15);
  // Cambia la hora con el cuaderno abierto: el que se mira sigue ahí, y el botón pasa al que anda.
  await p.click('[data-especie=bandada]');
  await p.evaluate(() => window.libroCielo.fijarHora(21));
  await p.waitForSelector('[data-especie=buho][data-ahora]');
  assert.equal(await p.innerText('#fa-nombre'), 'Pericos');
  assert.equal(await p.isVisible('#fa-ver'), false);
  await p.click('[data-especie=buho]');
  // Sin el valle en 3D, «Verlo en el valle» vuelve al dibujo de la portada.
  await p.click('#fa-ver');
  await p.waitForSelector('#d-fauna:not([open])', { state: 'attached' });
  assert.equal(await p.evaluate(() => document.activeElement?.id), 'm-fauna');
  assert.equal(await p.locator('#m-fauna').evaluate((e) => { const c = e.getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight; }), true);
  assert.equal(await guardado(), antes, 'lo que alguien anotó no se toca');
  // Desde el pueblo, el dibujo queda a la vista: se cierran las dos ventanas.
  await p.click('#m-pueblo');
  await p.click('#pu-fauna');
  await p.click('#fa-ver');
  await p.waitForSelector('#d-pueblo:not([open])', { state: 'attached' });
  assert.ok(await p.locator('#fa-hoja').evaluate((e) => e.scrollWidth <= e.clientWidth));
  await cerrar();

  // En la compu la foto sale entera y no se va al deslizar; la ficha de cualquiera cabe en la hoja con su texto y su botón.
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 710]]) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width, height, muestra: true, hora: '11.3' });
    await abrir();
    await p.click('#m-fauna[data-visita=perro]');
    const q = await p.evaluate(() => {
      const de = (/** @type {string} */ k) => /** @type {HTMLElement} */ (document.getElementById(k)), hoja = de('fa-hoja'), ficha = de('fa-ficha'), foto = de('fa-animal'), l = [];
      for (const e of document.querySelectorAll('#fa-lista button')) {
        /** @type {HTMLElement} */ (e).click();
        de('fa-ver').hidden = false;
        for (const y of [0, 1e5]) { hoja.scrollTop = y; const h = hoja.getBoundingClientRect(), f = ficha.getBoundingClientRect(); l.push({ quien: /** @type {HTMLElement} */ (e).dataset.especie, y: hoja.scrollTop, sube: Math.round(h.top - f.top), baja: Math.round(f.bottom - h.bottom) }); }
      }
      return { proporcion: foto.offsetWidth / foto.offsetHeight, l };
    });
    assert.ok(Math.abs(q.proporcion - 1.5) < 0.02, `${width}: la foto sale cortada (${q.proporcion.toFixed(2)})`);
    assert.deepEqual(q.l.filter((v) => v.sube > 0 || v.baja > 0), [], `${width}: hay fichas que no caben`);
    if (height < 900) assert.ok(q.l.some((v) => v.y > 0), `${width}: aquí la hoja sí se desliza`);
    await cerrar();
  }
  // En la tableta va al lado del texto, sin montarse encima.
  for (const [width, height] of [[768, 1024], [844, 390]]) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width, height, muestra: true, hora: '11.3', movil: true });
    await abrir();
    await p.click('#m-fauna[data-visita=perro]');
    const q = await p.evaluate(() => { const f = document.getElementById('fa-animal')?.getBoundingClientRect() ?? new DOMRect(), t = document.getElementById('fa-nombre')?.getBoundingClientRect() ?? new DOMRect(); return { proporcion: f.width / f.height, aire: t.left - f.right }; });
    assert.ok(q.aire >= 10 && q.proporcion > 1.2 && q.proporcion < 1.52, `${width}: ${JSON.stringify(q)}`);
    await cerrar();
  }
  console.log('OK · El cuaderno de campo: a qué hora anda cada animal, «Verlo en el valle», nada que anotar, lo anotado se conserva y la foto entera en la compu');
} finally { await b.close(); s.parar(); }
