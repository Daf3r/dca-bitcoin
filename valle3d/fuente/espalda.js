// (621) El bosque de la espalda: lo que crece en la ladera que mira al norte y en el prado que queda detrás del encuadre. Solo se ve en la maqueta, así
// que se siembra la primera vez que se abre. Con el agua por tres lados, la falda va como la de delante: árboles redondos y matas abajo, pinos en
// grupos por los barrancos, cada vez más chicos, y sueltos al llegar a la roca.
import * as T from 'three';
import { roca } from './camino.js';
import { detras, enDetras } from './detras.js';
import { SUYA } from './flora-suya.js';
import { mate } from './materiales.js';
import { alBorde, BORDE } from './maqueta-corte.js';
import { hojasMate } from './pueblo.js';
import { PICO, sinMatas } from './monte.js';
import { altura, lejosDelCamino, lejosDelRio, pendiente } from './terreno.js';
import { fbm, mezcla, paso, semilla } from './util.js';
import { mata, pino, redondo, siembra } from './vegetacion.js';

const { hypot, min } = Math;
const DEL_VALLE = { verdes: ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c'], otono: ['#ffb53d', '#f5a02e', '#ffc85c'], piedras: ['#93a5ad', '#7d929e', '#a3aca6'] };
/** El túnel de la playa y su vía, que no llevan nada encima. */
const TUNEL = [-30.5, -36.9];
/** Las casas, la plaza y el camino que sale del pueblo por el poniente. */
const enCasas = (x, z) => (x > -86 && x < -12 && z > 58 && z < 119) || (x <= -60 && z > 98 && z < 111);

/** @param {{ x: number, z: number, r: number }[]} ya lo que ya está plantado @param {(x: number, z: number, r: number) => boolean} pasa dónde pasa algo
 * @param {number[][]} loma los pinos de la loma del túnel: [x, y, z, talla] */
export function bosqueDeAtras(ya, pasa, loma = []) {
  const { verdes: VERDES, otono: OTONO, piedras: GRIS } = SUYA ?? DEL_VALLE, como = SUYA?.siembra ?? {}, estorba = (x, z, r) => pasa(x, z, r) || enDetras(x, z, r) || (!!SUYA && sinMatas(x, z));
  const az = semilla(621), pinos = [], arboles = [], matas = [], piedras = [], C = new T.Color(), rej = new Map(), L = 4;
  const cabe = (x, z, r) => {
    const a = Math.floor(x / L), b = Math.floor(z / L);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [px, pz, q] of rej.get(`${a + i} ${b + j}`) ?? []) if (hypot(px - x, pz - z) < q + r) return false;
    return true;
  };
  const ocupa = (x, z, r) => { const k = `${Math.floor(x / L)} ${Math.floor(z / L)}`; if (!rej.has(k)) rej.set(k, []); rej.get(k).push([x, z, r]); };
  for (const q of ya) ocupa(q.x, q.z, min(3.4, q.r));
  const pinta = (x, y, z, s) => pinos.push([x, y - 0.14, z, s, SUYA?.tonoPino(az) ?? C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.56 + az() * 0.24).getStyle(), 0.95 + az() * 0.42]);
  const redondea = (x, y, z, s) => arboles.push([x, y - 0.05, z, s, az() < 0.24 ? OTONO[Math.floor(az() * 3)] : VERDES[Math.floor(az() * 5)]]);
  // La ladera de atrás.
  for (let i = 0; i < 7000; i++) {
    const x = mezcla(PICO.x - 84, PICO.x + 84, az()), z = mezcla(-80, 14, az()), y = altura(x, z), u = x - PICO.x;
    if (y < 0.7 || y > 31 || (z > -9 && y > 12) || hypot(x - TUNEL[0], z - TUNEL[1]) < 7 || estorba(x, z, 1.6) || lejosDelCamino(x, z) < 4) continue;
    const alto = paso(14, 27, y), g = fbm(x * 0.055 + 12, z * 0.055 + 3, 3), inc = pendiente(x, z);
    if (inc > mezcla(1.15, 1.45, alto) || g < mezcla(0.43, 0.565, alto) || (u < -30 && z > -14)) continue;
    const s = mezcla(1.36, 0.66, alto) * (0.74 + az() * 0.6);
    if (!cabe(x, z, s * mezcla(0.86, 1.1, az()))) continue;
    ocupa(x, z, s * 0.86);
    if (y < 13 && az() < mezcla(0.46, 0.12, paso(3, 12, y))) redondea(x, y, z, s * 0.94); else pinta(x, y, z, s);
  }
  // El prado que la portada no llega a ver: unos cuantos árboles en las esquinas, y el bosque del naciente, que baja hasta el agua.
  for (let i = 0; i < 1500; i++) {
    const naciente = i % 2, x = naciente ? mezcla(58, BORDE.x1, az()) : mezcla(BORDE.x0, 60, az()), z = naciente ? mezcla(14, BORDE.z1, az()) : mezcla(66, BORDE.z1, az()), y = altura(x, z), g = fbm(x * 0.05 + 30, z * 0.05 + 8, 2);
    if (y < 0.6 || enCasas(x, z) || lejosDelCamino(x, z) < 5 || lejosDelRio(x, z) < 4 || estorba(x, z, 2.4) || alBorde(x, z) < 2) continue;
    // Al frente y a la izquierda, solo pegados al borde: en medio se ve el pueblo.
    if (naciente ? g < mezcla(0.62, 0.42, paso(60, 84, x)) : g < 0.53 || (x > -88 && z < 125) || (x > -70 && az() < 0.62)) continue;
    const s = 1.0 + az() * 0.8;
    if (!cabe(x, z, s * 1.1)) continue;
    ocupa(x, z, s);
    if (az() < (naciente ? 0.34 : 0.72)) redondea(x, y, z, s * 0.9); else pinta(x, y, z, s);
  }
  // Matas y piedras, más abajo que arriba.
  for (let i = 0; i < 3800; i++) {
    const atras = i % 5 < 3, x = atras ? mezcla(PICO.x - 84, PICO.x + 84, az()) : mezcla(BORDE.x0, BORDE.x1, az()), z = atras ? mezcla(-80, 8, az()) : mezcla(112, BORDE.z1, az()), y = altura(x, z), t = az();
    if (y < 0.05 || y > 30 || (z > -9 && atras && y > 9) || enCasas(x, z) || hypot(x - TUNEL[0], z - TUNEL[1]) < 4.5 || estorba(x, z, 0.8) || lejosDelCamino(x, z) < 2.6 || alBorde(x, z) < 1) continue;
    if (t < 0.5) {
      if (fbm(x * 0.1 + 4, z * 0.1, 2) < 0.52 || pendiente(x, z) > 1 || !cabe(x, z, 0.4)) continue;
      ocupa(x, z, 0.6);
      matas.push([x, y - 0.1, z, 0.6 + az() * 0.7, az() < 0.12 && !SUYA ? '#e9b24a' : VERDES[i % 5]]);
    } else if (t < 0.5 + 0.1 * (atras ? 1 + paso(12, 24, y) * 2 + paso(1.4, 0.3, y) * 3 : 0.6)) {
      const s = 0.3 + az() ** 2 * 1.3;
      piedras.push([x, y - 0.1 - min(0.9, pendiente(x, z) * 0.42) * s, z, s, GRIS[i % 3]]);
    }
  }
  for (const [x, y, z, s] of loma) pinta(x, y, z, s);
  const G = new T.Group();
  G.add(siembra(pino(7), hojasMate({ nervio: 'aguja' }), pinos), siembra(redondo(3), hojasMate({ seco: 0.34 }), arboles, como.redondo), siembra(mata(true), hojasMate({ seco: 0.62 }), matas, { sombra: false, ...como.mata }), siembra(SUYA?.plantas.piedra(1) ?? roca(2), mate(), piedras, { ladeo: 0.6 }));
  for (const o of detras()) G.add(o);
  G.userData.troncos = [...pinos, ...arboles];
  return G;
}
