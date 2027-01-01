// (601) La rockola del pueblo: cuándo puede sonar, que la música esté bien escrita, que no estorbe en ningún momento de la plaza, que nadie se
// tope mientras baila, y en la app, elegir una canción, oírla y pararla.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { CANCIONES, duraCancion, rockolaCalla } from '../app/static/rockola.js';
import { partitura } from '../app/static/rockola-musica.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

assert.equal(rockolaCalla({ momento: 'clases', h: 9 }), '');
for (const [d, dice] of /** @type {[any, RegExp][]} */ ([[{ h: 9, santo: true }, /silencio/], [{ h: 23 }, /duerme/], [{ h: 4 }, /duerme/], [{ h: 15, lluvia: 0.4 }, /lluvia/], [{ h: 19, momento: 'misa' }, /otra cosa/], [{ h: 19, momento: 'boda' }, /otra cosa/], [{ h: 10.2, momento: 'serenata' }, /otra cosa/]])) assert.match(rockolaCalla(d), dice);
for (const id of Object.keys(CANCIONES)) {
  const L = partitura(id), { por, compases } = CANCIONES[id];
  assert.ok(duraCancion(id) > 50 && duraCancion(id) < 65, `${id} dura un minuto`);
  assert.ok(L.length > 400 && L.every(([b, q, s, d, k]) => b >= 0 && b < por * compases && q && Number.isFinite(s) && d > 0 && k > 0 && k <= 1), `${id}: todas las notas en su sitio`);
  assert.ok(L.filter(([, q]) => q === 'guitarra').length > 100, `${id}: el músico toca`);
}

const srv = await servidor('hoy'), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width: 1100, height: 700, dia: '2026-10-14', hora: '8.5', config: { tresd: '3d' } });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await abrir();
  const mal = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), mal = new Set(), uno = { '': '' }, R = [-24.3, 98.3];
    for (const [t, m] of Object.entries(V.TURNOS)) uno[m] ??= t;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [300, 200], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} });
    for (const [m, turno] of Object.entries(uno)) {
      v.ponDia({ turno });
      for (let t = 3; t < 63; t += 5.3) { v.cuadro({ t, sombras: false }); for (const [quien, [x, , z]] of Object.entries(v.sitios)) if (Math.hypot(x - R[0], z - R[1]) < 1.75) mal.add(`${quien} en «${m}»`); }
    }
    // Con la plaza tranquila, llegan andando: a los dos segundos nadie ha dado un salto, y a los diez ya bailan.
    v.ponDia({ turno: '' });
    v.cuadro({ t: 20, sombras: false });
    v.rockola('tren', undefined, { apie: true });
    let previo = v.sitios;
    for (let t = 20.1; t < 31; t += 0.1) { v.cuadro({ t, sombras: false }); for (const [q, [x, , z]] of Object.entries(v.sitios)) if (previo[q] && Math.hypot(x - previo[q][0], z - previo[q][2]) > 0.8) mal.add(`${q} llega de golpe`); previo = v.sitios; }
    // Las cuatro canciones enteras, y los aplausos: nadie se topa con nadie, y nadie da un tirón.
    v.ponDia({ turno: '' });
    const chicos = ['osezna', 'osezno'], ancho = (q) => (chicos.includes(q) ? 0.7 : 0.96);
    for (const id of ['cumbia', 'vals', 'tren', 'ronda']) {
      v.rockola('');
      v.cuadro({ t: 0, sombras: false });
      v.rockola(id);
      if (v.momento !== 'rockola') mal.add(`${id}: no suena`);
      let antes = null;
      for (let t = 0; t < 61.5; t += 0.15) {
        v.cuadro({ t, sombras: false });
        const l = Object.entries(v.sitios).filter(([q]) => q !== 'pescador');
        for (const [i, [q, [x, , z]]] of l.entries()) {
          for (const [w, [a, , c]] of l.slice(0, i)) if (Math.hypot(x - a, z - c) < ancho(q) + ancho(w)) mal.add(`${id}: ${q} y ${w} a los ${t.toFixed(0)} s`);
          if (antes && Math.hypot(x - antes[q][0], z - antes[q][2]) / 0.15 > 3) mal.add(`${id}: ${q} da un tirón a los ${t.toFixed(1)} s`);
        }
        antes = v.sitios;
      }
    }
    // Lo que no cede el paso: con una boda no se baila, y al irse la canción cada quien vuelve a lo suyo.
    v.ponDia({ turno: 'vi-boda' });
    const conBoda = v.momento;
    v.ponDia({ turno: '' });
    v.rockola('');
    const alFinal = v.momento;
    v.destruye();
    return { mal: [...mal], conBoda, alFinal };
  });
  assert.deepEqual(mal, { mal: [], conBoda: 'boda', alFinal: '' });

  // En la app: se abre desde el pueblo, se elige y suena. El altavoz estaba apagado, y apagado queda.
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  await p.evaluate(async () => { const s = document.querySelector('script[src*="/app.js"]')?.getAttribute('src') ?? '', q = s.slice(s.indexOf('?')); (await import(`/recorrido.js${q}`)).recorrer('plaza'); });
  await p.waitForSelector('#d-recorrido[open] .rv-cartel h2');
  const altavoz = () => p.locator('.rv-sonido').getAttribute('aria-pressed'), titulo = () => p.locator('.rv-cartel h2').innerText();
  assert.equal(await altavoz(), 'false');
  await p.getByRole('button', { name: 'Poner una canción' }).click();
  assert.equal(await titulo(), 'La rockola del pueblo');
  assert.equal(await p.locator('.rv-canciones button').count(), 4);
  await foto('rockola-lista');
  await p.locator('.rv-canciones button').filter({ hasText: 'Cumbia del cafetal' }).click();
  await p.waitForFunction(() => document.querySelector('.rv-cartel h2').textContent === 'Cumbia del cafetal');
  assert.equal(await altavoz(), 'true');
  await foto('rockola-suena');
  // Otra encima de la que suena, sin pasar por el silencio.
  await p.getByRole('button', { name: 'Otra canción' }).click();
  await p.locator('.rv-canciones button').filter({ hasText: 'Ronda de la ceiba' }).click();
  await p.waitForFunction(() => document.querySelector('.rv-cartel h2').textContent === 'Ronda de la ceiba');
  await p.getByRole('button', { name: 'Parar la música' }).click();
  await p.waitForFunction(() => document.querySelector('.rv-sonido').getAttribute('aria-pressed') === 'false');
  assert.equal(await p.getByRole('button', { name: 'Poner una canción' }).count(), 1);
  await cerrar();
  // De noche no se puede, y lo dice.
  const n = await pagina(b, srv.url, { width: 390, height: 844, dia: '2026-10-14', hora: '22.5', config: { tresd: '3d' } });
  await n.p.addInitScript(sinTarjeta);
  await n.p.addInitScript(appSinTarjeta);
  await n.abrir();
  await n.p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  await n.p.evaluate(async () => { const s = document.querySelector('script[src*="/app.js"]')?.getAttribute('src') ?? ''; (await import(`/recorrido.js${s.slice(s.indexOf('?'))}`)).recorrer('plaza'); });
  await n.p.getByRole('button', { name: 'Poner una canción' }).click();
  assert.match(await n.p.locator('.rv-cartel').innerText(), /De noche el pueblo duerme/);
  assert.equal(await n.p.locator('.rv-canciones button:disabled').count(), 4);
  await n.foto('rockola-duerme');
  await n.cerrar();
  console.log('OK 601 · la rockola: cuatro canciones, nadie se topa, el altavoz queda como estaba');
} finally { srv.parar(); await b.close(); }
