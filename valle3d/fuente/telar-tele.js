// (819) La manta en el telar. Una franja por cada semana del libro: clara si no hubo compra y más oscura cuanto más se guardó. Lo ya tejido baja del telar y se tiende por la plaza; arriba se teje la de
// esta semana, y las patitas son la escena: la naveta pasa de una a la otra por detrás de los hilos, y la que queda libre baja el peine dos veces. El telar se pone y se quita cuando la cámara no lo ve
// (tomas-guion.js). Todo va en metros, para alguien de 3.2; cómo es el de cada mapa, en telar-suyo.js.
import * as T from 'three';
import { empuna } from './gestos.js';
import { mate } from './materiales.js';
import { SUYO } from './telar-suyo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { abs, cos, max, min, PI, sin } = Math;
/** De las medidas del oso a metros, para alguien de 3.2. */
const K = 0.032;
/** Dónde va el telar delante de quien teje; medio ancho de la manta y de los postes; a qué altura se teje y va la viga; el rodillo del pecho [y, z]; lo que mide cada franja; y cuántas caben a la vista. */
const Z = 1.36, ANCHO = 1.06, W = 1.27, TEJE = 0.98, VIGA = 1.58, PECHO = [0.34, 0.2], FRANJA = 0.062;
export const CABEN = 40;
/** Cuántas vueltas de hilo se ven en el rollo de la viga. */
const VUELTAS = 34;
/** Lo que ocupa por delante de quien teje con `n` franjas: el largo tendido, en metros. */
export const largo = (/** @type {number} */ n) => max(0, min(n, CABEN) * FRANJA - 1.0) + Z + 0.4;
/** Una vuelta entera: la naveta va y vuelve. */
const VUELTA = 8.4, MEDIA = VUELTA / 2;

/** Por dónde va la manta: desde donde se teje baja hasta el rodillo, lo rodea y se tiende por el suelo, con alguna onda. `d`, los metros desde arriba; devuelve [y, z, hacia dónde baja]. */
function cae(/** @type {number} */ d) {
  const baja = TEJE - PECHO[0], r = 0.08;
  if (d < baja) return [TEJE - d, mezcla(0.015, PECHO[1] + r, paso(0, baja, d)), 0.12];
  const e = d - baja;
  // Del rodillo al suelo, en una curva.
  if (e < 0.5) { const u = e / 0.5; return [mezcla(PECHO[0], 0.03, 1 - (1 - u) ** 2), PECHO[1] + r + 0.42 * u * u, mezcla(0.12, PI / 2, paso(0, 1, u))]; }
  const s = e - 0.5;
  return [0.03 + 0.028 * max(0, sin(s * 3.1)) * tope(s * 3), PECHO[1] + r + 0.42 + s, PI / 2];
}

/** Un ovillo: la bola y sus vueltas, cruzadas. */
function ovillo(/** @type {any} */ m, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r, /** @type {string[]} */ [a, b]) {
  m.en({ x, y, z, s: r }, () => {
    m.esfera(0.96, b, { n: 14, de: SUYO.de });
    for (let k = 0; k < 4; k++) m.en({ rx: 0.5 + k * 0.72, rz: k * 1.1, ry: k * 1.5 }, () => { for (const d of [-0.18, 0.06, 0.28]) m.pon(new T.TorusGeometry(Math.sqrt(1 - d * d) * 0.98, 0.055, 4, 20), k % 2 ? a : b, { z: d, de: SUYO.de }); });
  });
}

/** De qué color es la franja `i` en la columna `k`: pareja o, donde la manta es de retazos, un paño distinto cada tantos hilos. */
const pano = (/** @type {number} */ t, /** @type {number} */ i, /** @type {number} */ k) => { const l = /** @type {any} */ (SUYO).panos?.[t]; return l ? l[(Math.floor((k + (i % 2) * 2) / 4) + i) % l.length] : SUYO.telas[t]; };

/** La manta, de la franja más nueva a la más vieja. @param {any} m @param {number[]} tonos del más viejo al más nuevo */
function manta(m, tonos) {
  const van = tonos.slice(-CABEN), n = van.length, trenza = Boolean(/** @type {any} */ (SUYO).trenza), NX = trenza ? 34 : 20, FILAS = trenza ? 2 : 3;
  /** @type {number[]} */
  const P = [], C = [], I = [];
  const c0 = new T.Color(), c1 = new T.Color();
  // Lo trenzado (el petate de la playa) se hace tira por tira: cada cuadrito pasa por encima de sus vecinos, y va un poco más claro o más oscuro que el de al lado.
  if (trenza) for (let i = 0; i < n; i++) for (let f = 0; f < FILAS; f++) for (let k = 0; k < NX; k++) {
    const b = P.length / 3, borde = f === (i ? FILAS : 1) - 1 && k % 2 ? 0.3 : 0;
    for (const [a, h] of [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]]) {
      const [y, z, g] = cae((i + (f + h) / FILAS) * FRANJA), alza = h === 0.5 ? 0.013 : 0;
      P.push((((k + a) / NX) * 2 - 1) * ANCHO, y + alza * sin(g), z + alza * cos(g));
      c0.set(SUYO.telas[van[n - 1 - i]]).lerp(c1.set(SUYO.filo), borde).lerp(c1.set((k + f + i) % 2 ? '#ffffff' : '#0c2a33'), h === 0.5 ? 0.1 : 0.24);
      C.push(c0.r, c0.g, c0.b);
    }
    for (const q of [0, 1, 2, 3]) I.push(b + q, b + 4, b + ((q + 1) % 4));
  }
  else for (let i = 0; i < n; i++) {
    const t = van[n - 1 - i], base = P.length / 3;
    for (let f = 0; f <= FILAS; f++) {
      const u = f / FILAS, [y, z, g] = cae((i + u) * FRANJA), sale = 0.008 * sin(PI * u);
      for (let k = 0; k <= NX; k++) {
        const x = (k / NX) * 2 - 1, orilla = 0.012 * sin((i + u) * 2.1 + (x > 0 ? 1 : 0));
        P.push(x * (ANCHO + orilla), y + sale * sin(g), z + sale * cos(g));
        // Hilo por hilo: dos claros y uno oscuro, corridos de una fila a la otra; y el filo donde acaba la franja.
        c0.set(pano(t, i, k));
        if (f === 0 || f === FILAS) c0.lerp(c1.set(SUYO.filo), 0.22); else c0.lerp(c1.set((k + f + i) % 2 ? '#ffffff' : '#101828'), 0.07);
        C.push(c0.r, c0.g, c0.b);
      }
    }
    for (let f = 0; f < FILAS; f++) for (let k = 0; k < NX; k++) { const a = base + f * (NX + 1) + k, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setIndex(I);
  g.computeVertexNormals();
  m.pon(g, new Float32Array(C), { de: SUYO.de });
  // Al final, lo de antes sigue enrollado; si ya se ve entera, sus flecos.
  const [y, z] = cae(n * FRANJA), antes = tonos.length - n;
  if (antes > 0) {
    const r = min(0.3, 0.07 + 0.018 * Math.sqrt(antes));
    m.cil(r, r, 2 * ANCHO, (/** @type {number} */ _x, /** @type {number} */ _y, /** @type {number} */ _z, /** @type {number} */ i) => SUYO.telas[tonos[max(0, antes - 1 - (i % min(antes, 9)))]], { y: r + 0.01, z: z + r * 0.7, rz: PI / 2, n: 20, de: SUYO.de });
  } else for (let k = 0; k < 36; k++) { const x = ((k + 0.5) / 36) * 2 * ANCHO - ANCHO, tendida = y < 0.1; m.cil(0.012, 0.02, 0.13, SUYO.flecos[k % 2], tendida ? { x, y: 0.02, z: z + 0.06, rx: PI / 2, rz: 0.1 * sin(k * 7), n: 5 } : { x, y: y - 0.06, z: z + 0.01, n: 5 }); }
}

/** Las posturas de quien teje, cada una hecha una sola vez por cuadro: `p`, por dónde pasa lo que agarra, en medidas del oso. */
const POLO = [40, 20, 6], toma = (/** @type {number[]} */ p, /** @type {number[]} */ dedos, /** @type {number[]} */ palma) => empuna(p, [1, 0, 0], dedos, palma, POLO);
/** En qué va a los `w` segundos de la media vuelta: `c`, por dónde va la naveta, de 1 (en la patita que la lleva) a −1 (en la otra); `sube`, el peine arriba; `agarra`, la patita libre en el peine; `junto`, las dos en la naveta. */
function compas(/** @type {number} */ w) {
  const c = 1 - paso(0.1, 1.15, w) - paso(1.5, 2.4, w);
  const arriba = 1 - paso(2.55, 2.85, w) + paso(2.95, 3.25, w) - paso(3.35, 3.62, w) + paso(3.72, 4.15, w);
  return { c, sube: arriba, agarra: paso(1.5, 2.15, w), busca: paso(0.35, 1.15, w), golpe: max(0, 1 - abs(w - 2.86) / 0.16, 1 - abs(w - 3.63) / 0.16) };
}
const DEDOS = [-0.12, 0.28, 0.95], ABAJO = [0, -1, 0.25];
/** Qué hace con las dos patitas y con la cara, a los `t` segundos de tejer. */
export function teje(/** @type {number} */ t) {
  const i = Math.floor(t / MEDIA), w = t - i * MEDIA, q = compas(w), lado = i % 2 ? -1 : 1, x = q.c * 21, y = TEJE / K + 3.4, z = Z / K - 7.6, zp = Z / K - 3.2; // la naveta, por detrás del peine: la patita que la lleva no lo atraviesa
  // La que trae la naveta la lleva al centro, la suelta y va al peine; la otra llega por ella y se la lleva a su orilla.
  const trae = [mezcla(max(x, 0) + 6, 17, q.agarra), mezcla(y, alto(q.sube) + 1.2, q.agarra), mezcla(z, zp, q.agarra)], lleva1 = [mezcla(17, 6 - min(x, 0), q.busca), mezcla(alto(1) + 1.2, y, q.busca), mezcla(zp, z, q.busca)];
  const ida = toma(trae, DEDOS, ABAJO), viene = toma(lleva1, DEDOS, ABAJO);
  return {
    manos: lado > 0 ? [viene, ida] : [ida, viene], baja: 0.74 + 0.05 * sin(t * 0.7) + 0.06 * q.golpe - 0.74 * asoma(t), gira: -lado * 0.16 * q.c * (1 - asoma(t)), cielo: 0.1 * asoma(t), mece: 0.3 * sin((t * 2 * PI) / MEDIA) + 0.3 * q.golpe, ladea: 0.04 * sin(t * 0.5),
  };
}
/** De vez en cuando levanta la cara, contenta con lo que lleva. */
const asoma = (/** @type {number} */ t) => { const u = t % 21; return paso(15, 15.8, u) * (1 - paso(18.4, 19.3, u)); };
/** El peine, en medidas del oso: arriba o pegado a lo tejido. */
const alto = (/** @type {number} */ sube) => TEJE / K + 1.2 + 6.6 * sube;

/**
 * El telar, ya armado. `tonos`: de cada semana, de la más vieja a la de ahora, de 0 (sin compra) a 4. `n`, cuántas franjas caben en el sitio.
 * @param {number[]} tonos
 */
export function telar(tonos) {
  const ya = tonos.slice(0, -1), hoy = tonos[tonos.length - 1] ?? 0, G = new T.Group(), piel = mate(), suelto = new T.Group(), m = new Modelo();
  m.fino = true;
  m.pie = 0;
  m.en({ z: Z }, () => {
    SUYO.marco(m, { W, alto: 1.7, viga: VIGA, pecho: PECHO, pie: 0.12 });
    // La urdimbre: los hilos de la viga a lo tejido, y los que aún no se tejen si la manta es corta.
    const N = 26, abajo = max(PECHO[0], TEJE - ya.length * FRANJA);
    for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N) * 2 * ANCHO - ANCHO; m.pegado(() => m.cil(0.0065, 0.0065, VIGA - TEJE, SUYO.urdimbre, { x, y: (VIGA + TEJE) / 2, z: 0.01, n: 4 })); if (abajo > PECHO[0] + 0.02) m.pegado(() => m.cil(0.0065, 0.0065, abajo - PECHO[0], SUYO.urdimbre, { x, y: (abajo + PECHO[0]) / 2, z: 0.1, n: 4 })); }
    m.torno([[0, -ANCHO - 0.03], ...Array.from({ length: VUELTAS * 2 + 1 }, (_, i) => [i % 2 ? 0.091 : 0.08, (i / VUELTAS / 2) * 2 * (ANCHO + 0.03) - ANCHO - 0.03]), [0, ANCHO + 0.03]], SUYO.urdimbre, { y: VIGA, rz: PI / 2, n: 14, de: SUYO.de }); // los hilos que faltan, enrollados en la viga
    manta(m, ya);
    m.en({ x: W + 0.62, z: 0.1 }, () => SUYO.alLado(m, ovillo));
  });
  const fijo = new T.Mesh(m.geometria(), piel);
  // La franja de esta semana, que crece con cada golpe del peine.
  const f = new Modelo(), F = new T.Color();
  f.pon(new T.BoxGeometry(2 * ANCHO, FRANJA, 0.03, 20, 2, 1).translate(0, FRANJA / 2, 0), (_x, _y, _z, i) => `#${F.set(pano(hoy, 0, i % 21)).lerp(new T.Color((i + (i >> 2)) % 2 ? '#ffffff' : '#101828'), 0.07).getHexString()}`, { de: SUYO.de });
  const franja = new T.Mesh(f.geometria(0), piel);
  // El peine: una vara redonda, que es lo que se agarra, y sus dientes.
  const p = new Modelo();
  p.fino = true;
  p.cil(0.034, 0.034, 2 * ANCHO + 0.16, SUYO.peine[0], { rz: PI / 2, n: 12 });
  for (const l of [-1, 1]) p.esfera(0.055, SUYO.peine[1], { x: l * (ANCHO + 0.1), n: 10 });
  for (let i = 0; i < 27; i++) p.caja(0.016, 0.1, 0.075, SUYO.peine[1], { x: (i / 26) * 2 * ANCHO - ANCHO, y: -0.06, z: 0.065 });
  const peine = new T.Mesh(p.geometria(0), piel);
  // La naveta, con su canilla del color que se teje.
  const v = new Modelo();
  v.fino = true;
  v.pon(new T.SphereGeometry(1, 14, 8), SUYO.naveta[0], { sx: 0.33, sy: 0.05, sz: 0.06 }).pon(new T.SphereGeometry(1, 12, 6), SUYO.naveta[1], { y: 0.016, sx: 0.19, sy: 0.044, sz: 0.046 }).cil(0.044, 0.044, 0.4, SUYO.telas[hoy], { y: 0.03, rz: PI / 2, n: 10, de: SUYO.de });
  const naveta = new T.Mesh(v.geometria(0), piel), hebra = new T.Mesh(new Modelo().cil(0.008, 0.008, 1, SUYO.telas[hoy], { rz: PI / 2, n: 5, de: SUYO.de }).geometria(), piel);
  for (const o of [fijo, franja, peine, naveta]) o.castShadow = o.receiveShadow = true;
  suelto.add(franja, peine, naveta, hebra);
  suelto.position.z = Z;
  G.add(fijo, suelto);
  const mide = { franjas: min(CABEN, tonos.length) };
  return {
    grupo: G, mide,
    /** Cómo va a los `t` segundos de tejer; antes de empezar (`t` < 0), quieto. `dura`, en cuánto acaba la franja. */
    mueve(/** @type {number} */ t, dura = 30) {
      const w0 = max(0, t), i = Math.floor(w0 / MEDIA), w = w0 - i * MEDIA, q = compas(w), lado = i % 2 ? -1 : 1, golpes = i + 0.5 * (paso(2.6, 2.86, w) + paso(3.4, 3.63, w)), sube = tope((golpes * MEDIA) / dura, 0.04, 1);
      franja.scale.y = sube;
      franja.position.set(0, TEJE, 0.004);
      const Y = TEJE + sube * FRANJA;
      peine.position.set(0, alto(q.sube) * K + sube * FRANJA * 0.5, -2.6 * K);
      naveta.position.set(lado * q.c * 21 * K, (TEJE / K + 3.4) * K, -7.6 * K);
      naveta.rotation.set(0.1 * sin(w0 * 2), 0, 0);
      // La hebra, de la orilla de donde salió a la naveta; el peine la baja hasta lo tejido.
      const pega = paso(2.6, 2.84, w), x0 = lado * (ANCHO - 0.02), x1 = naveta.position.x + lado * 0.2, y0 = Y + 0.01, y1 = mezcla(naveta.position.y + 0.01, Y + 0.015, pega), dx = x1 - x0, dy = y1 - y0, z1 = mezcla(-0.12, -0.005, pega);
      hebra.visible = abs(dx) > 0.03;
      hebra.position.set((x0 + x1) / 2, (y0 + y1) / 2, z1);
      hebra.rotation.z = Math.atan2(dy, dx);
      hebra.scale.set(Math.hypot(dx, dy), 1, 1);
    },
    quita() { G.removeFromParent(); G.traverse((/** @type {any} */ o) => o.geometry?.dispose()); piel.dispose(); },
  };
}
