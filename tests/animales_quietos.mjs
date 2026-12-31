// (692) Con el movimiento reducido el valle no se mueve, pero la visita del prado está ahí, posando: en todos los mapas, los que el cuaderno puede anunciar salen
// en el claro y en la pantalla, también cuando cambia la hora y le toca a otro. Y si el claro se presta un rato, vuelven solos. Sin pintar un píxel.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { MAPAS } from '../app/static/mapa.js';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

const SUYOS = ['venado', 'gallina', 'conejo', 'ardilla', 'rana', 'cusuco', 'perro', 'gato', 'torogoz', 'buho', 'colibri', 'abeja', 'mariposa', 'bandada'];
/** (851) En la montaña tortuga, los de monte dejan su turno a los de la costa. */
const COSTA = { conejo: 'pelicano', ardilla: 'garza', rana: 'punche' };
const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 560, dia: '2026-11-18', hora: '10.25' });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.addInitScript(sinTarjeta);
  await abrir();
  for (const { id } of MAPAS) for (const caja of [[1920, 1080], [390, 844]]) {
    const r = await p.evaluate(async ([id, caja, SUYOS]) => {
      document.documentElement.dataset.mundo = id;
      const V = await import(`/valle-3d${id === 'valle' ? '' : `-${id}`}.js`), l = document.createElement('canvas');
      const v = await V.montar(l, { gl: /** @type {any} */ (window).sinTarjeta(l), caja: () => caja, hora: 'dia', vista: 'portada', t: 0, fijo: true, altitud: 0.6, dia: {} }), mal = [];
      const mira = (k, cuando) => {
        for (let t = 1; t < 3; t += 0.5) v.cuadro({ t, dt: 0.5, ver: false });
        const A = v.sueltos.claro.aqui.filter((o) => !o.fuera), q = v.caja('visita');
        if (!A.length) mal.push(`${k}, ${cuando}: no hay nadie`);
        else if (v.visitas.cual !== k) mal.push(`${k}, ${cuando}: sigue ${v.visitas.cual}`);
        else if (!q || q[2] < 0 || q[3] < 0 || q[0] > caja[0] || q[1] > caja[1]) mal.push(`${k}, ${cuando}: se sale de la pantalla (${q?.map(Math.round)})`);
      };
      for (const k of SUYOS) {
        v.ponDia({ fauna: k });
        mira(k, 'al tocarle');
        v.visitas.cede(true); v.cuadro({ t: 4, dt: 0.5, ver: false }); v.visitas.cede(false);
        mira(k, 'después de prestar el claro');
      }
      v.destruye();
      return mal;
    }, /** @type {[string, number[], string[]]} */ ([id, caja, id === 'tortuga' ? SUYOS.map((k) => COSTA[/** @type {keyof typeof COSTA} */ (k)] ?? k) : SUYOS]));
    assert.deepEqual(r, [], `${id}, ${caja.join(' × ')}`);
  }
  await cerrar();
  console.log('OK 692 · con el movimiento reducido, la visita del prado se ve en todos los mapas');
} finally { srv.parar(); await b.close(); }
