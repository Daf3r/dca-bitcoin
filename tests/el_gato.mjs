// (600) ¿Dónde está el gato? Cada día en un sitio, el mismo en todos los aparatos; nadie se le encima en ningún momento de la plaza; al
// tocarlo maúlla, y su foto queda en el cuaderno.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { DE_MAPA, dondeEstaElGato, ESCONDITES, SITIOS } from '../app/static/gato.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

// Dos años seguidos: nunca repite el de ayer, y en cada vuelta de catorce días pasa por los catorce.
const DIA = 864e5, f = (n) => new Date(n * DIA).toISOString().slice(0, 10), d0 = Math.ceil(Date.parse('2026-12-20') / DIA / SITIOS.length) * SITIOS.length;
for (let v = 0; v < 52; v++) assert.equal(new Set(SITIOS.map((_, i) => dondeEstaElGato(f(d0 + v * SITIOS.length + i)))).size, SITIOS.length);
// (692) Lo que en otro mapa se dice distinto es de un escondite que existe, y trae las dos cosas.
for (const suyos of Object.values(DE_MAPA)) for (const [id, s] of Object.entries(suyos)) assert.ok(SITIOS.includes(id) && s.nombre && s.pista, id);
for (let i = 1; i < 730; i++) assert.notEqual(dondeEstaElGato(f(d0 + i)), dondeEstaElGato(f(d0 + i - 1)), `Repite el ${f(d0 + i)}`);

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width: 700, height: 560, dia: '2026-12-26', hora: '10.25', config: { tresd: '3d' } });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await abrir();
  // En todos los momentos de la plaza, quien pasa lo deja a su aire: se mira a los vecinos un minuto entero en cada uno.
  const encima = await p.evaluate(async (E) => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), mal = new Set(), uno = { '': '' };
    for (const [t, m] of Object.entries(V.TURNOS)) uno[m] ??= t;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [300, 200], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} });
    for (const [m, turno] of Object.entries(uno)) {
      v.ponDia({ turno });
      for (let t = 3; t < 63; t += 5.3) {
        v.cuadro({ t, sombras: false });
        for (const [quien, [x, y, z]] of Object.entries(v.sitios)) for (const [id, s] of Object.entries(E)) {
          if (!s.en || s.sobre || s.en[1] > y + 3.3 || s.en[1] + 1.5 < y) continue;
          if (Math.hypot(x - s.en[0], z - s.en[2]) < 1.35) mal.add(`${id}: ${quien} en «${m}»`);
        }
      }
    }
    // Lo tocan: es él, y dice dónde está.
    v.ponDia({ turno: '', gato: 'fuente' });
    // Con los oseznos corriendo por la plaza, a veces pasa uno por delante: se espera a que siga.
    let g, toca, t0 = 80;
    do { t0 += 2; v.cuadro({ t: t0 }); g = v.gato; toca = v.toca(...g.pantalla); } while (/^(El osezno|La osezna|El cartero)$/.test(toca) && t0 < 140);
    // Con un gato de compañero hay dos: tocar al que sube con «Tú» no es encontrar al escondido.
    v.ponCompanero('gato');
    v.cuadro({ t: t0 + 0.5, dt: 0.5 });
    const c = v.cabezaDe('El gato'), con = v.toca(c[0], c[1] + 3);
    v.ponCompanero('');
    v.ponDia({ gato: 'fuente', fauna: 'gato' });
    v.cuadro({ t: t0 + 1 });
    const enElClaro = v.gato;
    v.destruye();
    return { mal: [...mal], id: g.id, toca, con, enElClaro };
  }, ESCONDITES);
  assert.deepEqual(encima, { mal: [], id: 'fuente', toca: 'El gato escondido', con: 'El gato', enElClaro: null });

  // Ya en la app: se busca con el dedo en la plaza, de lado a lado.
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  await p.evaluate(() => document.getElementById('m-fauna').click());
  await p.waitForFunction(() => document.getElementById('fa-gato').innerText.includes('La pista de hoy: oye caer el agua'));
  assert.match(await p.locator('#fa-gato').innerText(), /0 de 14/);
  await p.locator('#ga-busca').click();
  await p.waitForSelector('#d-recorrido[open] .valle-3d', { state: 'attached' });
  const dicho = await (await p.waitForFunction(() => {
    const c = document.querySelector('.valle-3d'), r = c.getBoundingClientRect(), dice = document.querySelector('.v3-dice');
    for (let y = 0.4; y < 0.95; y += 0.03) for (let x = 0.03; x < 0.6; x += 0.02) {
      c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * x, clientY: r.top + r.height * y }));
      if (dice.textContent.includes('encontraste')) return dice.textContent;
    }
    return false;
  }, null, { polling: 700 })).jsonValue();
  assert.equal(dicho, '¡Miau! Lo encontraste · 1 de 14');
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('libro.gato'))), { fuente: '2026-12-26' });
  await foto('gato-hallado');
  await p.locator('.rv-cerrar').click();
  await p.evaluate(() => document.getElementById('m-fauna').click());
  await p.waitForFunction(() => document.getElementById('fa-gato').innerText.includes('1 de 14'));
  await p.locator('#ga-fotos button').click();
  assert.match(await p.locator('#ga-dice').innerText(), /^En el borde de la fuente\. Lo encontraste el 26 dic 2026/);
  assert.match(await p.locator('#ga-pista').innerText(), /Hoy ya lo encontraste/);
  await foto('gato-cuaderno');
  await cerrar();
  console.log('OK 600 · el gato: un sitio cada día, nadie encima, maúlla y queda en el cuaderno');
} finally { srv.parar(); await b.close(); }
