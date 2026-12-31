// (814) Lo que pasa en el cielo del reino, contado de cerca. La función de la tarima: la cámara sube desde el prado, llega cuando se abre el telón, va a las manos y a lo que se mueve justo cuando se mueve, vuelve a la
// cara de quien reacciona y se va antes de que se cierre, abriéndose hasta que se ve el reino entero debajo. Y las visitas: cuando bajan al prado con los hermanos, la cámara va de uno a otro como si estuviera ahí.
import * as T from 'three';
import { pisoAbajo } from './tres-lugares.js';

const { floor, max } = Math;
/** En qué segundo de la toma se abre el telón; cuánto antes del final empieza a irse; lo que dura la salida, y lo que tarda la cámara en llegar volando (tomas.js: `IDA`). */
const LLEGA = 6.5, SE_VA = 1.6, SALIDA = 9, VUELO = 4;
/** Lo que toca cada hora: el duelo, dos o tres veces al día; entre uno y otro, la primera vuelta y la segunda sin repetir objeto seguido. Los números son los de la cartelera (mirador.js: `programa`). */
export const ORDEN = [0, 6, 2, 10, 8, 4, 1, 5, 10, 7, 3, 9];
/** @typedef {number[]} Clave segundo, punto (x, y, z), metros que caben a lo alto, giro desde el frente, en qué parte de la pantalla queda ese punto (de izquierda a derecha y de arriba abajo, de 0 a 1) y alza */
/** En metros desde el centro de la tarima, con +Z al frente. Las caras están a 3.6: van a la derecha de la tarjeta del saldo o más abajo que ella. @type {Record<number, Clave[]>} */
const HISTORIAS = {
  // La campana: el cabo en la patita, la cuenta del cachorrito, el tercer golpe y las patas que se juntan.
  0: [[1.2, 0, 3.6, 0, 8.4, -0.25, 0.52, 0.47], [5, -0.2, 3.6, 0.2, 7.3, 0.05, 0.54, 0.47], [9.6, 2.9, 1.35, 1.5, 6.3, -0.4, 0.74, 0.84, 0.06], [13.8, -2.36, 3.6, 0.3, 6, 0.15, 0.58, 0.47], [17.4, -0.8, 3.6, 0.3, 7, 0.05, 0.54, 0.48], [21, -2.6, 3, 0.6, 5.2, 0.1, 0.62, 0.5]],
  // Las dos luces: a una, a la otra, y a quien las mira prendidas.
  1: [[1.2, 0, 3.6, 0, 8.4, -0.25, 0.56, 0.45], [4, 0, 3.6, 0, 5, -0.12, 0.66, 0.45], [9.4, 0, 3.6, 0, 5.6, 0.2, 0.58, 0.42], [15, 0, 3.6, 0, 6.4, 0, 0.57, 0.42], [20.5, 0, 3.6, 0, 4.7, 0.12, 0.64, 0.5]],
  // Las gotas quietas en el aire, su cara, y las que suben en otro orden.
  2: [[1.2, 0, 3.6, -0.7, 7.6, -0.28, 0.57, 0.44, 0.12], [5.2, 0, 3.6, -0.7, 5.9, 0.18, 0.6, 0.34, 0.12], [10, 0, 3.6, -0.7, 4.3, 0, 0.65, 0.48, 0.05], [15.6, 0, 3.6, -0.7, 5.9, -0.22, 0.59, 0.34, 0.12], [20.8, 0, 3.6, -0.7, 5.8, 0.1, 0.59, 0.42, 0.1]],
  // El molino: las hojas salen de una mano, cruzan y vuelven.
  3: [[1.2, 0, 3.6, 0, 8.2, -0.2, 0.5, 0.48], [4.6, -2.65, 3.6, 0, 5.8, 0.3, 0.64, 0.45], [8.6, 0, 3.6, 0, 6.8, 0.05, 0.5, 0.5], [12.8, 2.65, 3.6, 0, 5.6, 0.42, 0.69, 0.5], [17.6, 0, 3.6, 0, 6.4, 0.1, 0.5, 0.51], [23, 0, 3.6, 0, 7.6, -0.1, 0.5, 0.49]],
  // El puente de agua: las patitas lo levantan, la barquita pasa por debajo y al otro lado la esperan.
  4: [[1.2, 0, 3.6, 0, 8.2, -0.25, 0.5, 0.47, 0.12], [4.6, -2.65, 3.6, -0.6, 5.8, 0.3, 0.64, 0.45], [8.8, 0, 3.6, -0.6, 7.6, 0.05, 0.51, 0.47, 0.13], [12.8, 2.65, 3.6, -0.6, 5.8, 0.4, 0.69, 0.5], [17.6, 0, 3.6, -0.6, 7.4, 0, 0.51, 0.48, 0.13], [23, 0, 3.6, -0.6, 7.8, -0.12, 0.5, 0.48, 0.12]],
  // Lo mismo, cuando vuelven: la huella de estrellas encima de los dos.
  5: [[1.2, 0, 3.6, 0, 8.4, 0.2, 0.52, 0.47], [5, -0.2, 3.6, 0.2, 7.3, -0.05, 0.54, 0.47], [10.6, 2.9, 1.35, 1.5, 6.4, -0.4, 0.74, 0.84, 0.06], [16, -0.6, 3.6, 0.2, 7.2, 0.05, 0.52, 0.5], [21.6, 0, 3.6, 0, 7.8, 0, 0.52, 0.52, 0.04]],
  // Entre las dos luces pasa algo muy chiquito.
  6: [[1.2, 0, 3.6, 0, 8.4, 0.22, 0.56, 0.45], [4, 0, 3.6, 0, 5, 0.08, 0.66, 0.45], [9.4, 0, 3.6, 0, 5.6, -0.1, 0.58, 0.42], [16, 0, 3.6, 0, 5.8, 0.12, 0.6, 0.36, 0.13], [20.6, 0, 3.6, 0, 5.6, 0, 0.6, 0.38, 0.1]],
  // Le da la vuelta al reloj, y la arena sube.
  7: [[1.2, 0, 3.6, -0.7, 7.6, 0.28, 0.57, 0.44, 0.12], [5.2, 0, 3.6, -0.7, 5.9, -0.18, 0.59, 0.34, 0.12], [10.8, 0, 3.6, -0.7, 5.4, 0.05, 0.61, 0.36, 0.1], [16, 0, 3.6, -0.7, 5.9, 0.22, 0.6, 0.34, 0.12], [20.8, 0, 3.6, -0.7, 5.8, -0.1, 0.59, 0.42, 0.1]],
  // Del libro se escapan tres mariposas.
  8: [[1.2, 0, 3.6, 0, 8.2, 0.2, 0.5, 0.48], [5.2, -2.65, 3.6, 0, 5.8, 0.3, 0.64, 0.46], [10.4, 0, 3.6, 0, 6.6, 0, 0.5, 0.52], [15, 2.65, 3.6, 0, 5.6, 0.42, 0.69, 0.5], [19.6, 0, 3.6, 0, 6.6, 0.1, 0.5, 0.51], [23.4, 0, 3.6, 0, 7.6, -0.05, 0.5, 0.49]],
  // Tres peces saltan junto al barco, y el más chiquito se va hacia las estrellas.
  9: [[1.2, 0, 3.6, 0, 8.2, 0.25, 0.5, 0.47, 0.12], [5.6, 0, 3.6, -0.6, 7.4, 0.05, 0.51, 0.48, 0.13], [11, -2.65, 3.6, -0.6, 5.8, 0.3, 0.64, 0.45], [15.6, 2.65, 3.6, -0.6, 5.8, 0.4, 0.69, 0.5], [20, 0, 3.6, -0.6, 7.6, 0.05, 0.51, 0.52, 0.04], [23.4, 0, 3.6, -0.6, 7.8, 0, 0.5, 0.5, 0.06]],
  // El duelo: siempre del mismo lado. Va con ellos, se cierra en cada cruce y se queda hasta que los dos se inclinan.
  10: [[0.8, 0, 3.6, 0, 7.6, -0.4, 0.51, 0.49, 0.1], [6.9, 0, 3.6, 0, 5.8, -0.22, 0.52, 0.53, 0.05], [10.8, -0.2, 3.6, 0, 5.7, -0.02, 0.51, 0.53, 0.05], [13, 0.5, 3.6, 0, 6.3, 0.1, 0.56, 0.52, 0.05], [18.6, 0, 3.6, 0, 5.6, 0.32, 0.51, 0.53, 0.05], [24.4, 0, 3.6, 0, 6.9, 0.12, 0.5, 0.5, 0.08]],
};
/** En el prado, desde el centro de la fila (z = 106) y desde el pasto. Quien viene se para a un lado, delante. @type {Clave[][]} */
const VISITAS = [
  [[1.6, -7.2, 1.5, 1, 6.2, 0.3, 0.56, 0.53, 0.1], [6.4, -6, 1.8, 1, 6.2, 0.14, 0.56, 0.53, 0.08], [11, -0.4, 2.3, 1, 5.4, 0.04, 0.55, 0.53, 0.09], [16.4, -2.4, 1.9, 1, 7.8, 0.08, 0.56, 0.53, 0.1], [22, -2.8, 1.9, 1, 8.4, -0.05, 0.52, 0.53, 0.14]],
  [[1.6, 5.2, 1.5, 1, 6, -0.3, 0.5, 0.53, 0.1], [6.6, 6.8, 2.1, 1, 6.8, -0.12, 0.5, 0.53, 0.07], [10.8, 0, 2.2, 1, 5.2, 0.12, 0.56, 0.53, 0.08], [15.6, 2.4, 2.1, 1, 8.4, -0.06, 0.56, 0.53, 0.08], [22, 1.6, 2.1, 1, 8.4, 0.05, 0.51, 0.53, 0.14]],
  [[1.6, 5.2, 1.5, 1, 6, -0.3, 0.5, 0.53, 0.1], [6.6, 6.8, 2.1, 1, 6.8, -0.12, 0.5, 0.53, 0.08], [11, 0, 2.2, 1, 5.4, 0.14, 0.56, 0.53, 0.1], [16.2, 0, 2.8, 1, 9.8, -0.06, 0.5, 0.53, 0.09], [22, 1.6, 2.1, 1, 8.4, 0.05, 0.51, 0.53, 0.14]],
  [[1.6, 5.2, 1.5, 1, 6, -0.3, 0.5, 0.53, 0.1], [6.6, 6.8, 2.1, 1, 6.8, -0.1, 0.5, 0.53, 0.05], [12, 0, 3.2, 1, 7.4, 0.12, 0.56, 0.53, 0.05], [16.6, 1.2, 2.8, 1, 9.8, 0, 0.56, 0.53, -0.02], [22, 1.6, 2.1, 1, 8.4, 0.05, 0.51, 0.53, 0.14]],
  [[1.6, -7.2, 1.3, 1, 6.4, 0.3, 0.56, 0.53, 0.1], [6.8, -2.8, 1.9, 1, 7.8, 0.12, 0.5, 0.53, 0.08], [11, -0.8, 2.1, 1, 5.2, 0, 0.55, 0.53, 0.1], [15.4, 6.4, 2.1, 1, 6.8, -0.18, 0.5, 0.53, 0.07], [22, -0.4, 2.8, 1, 10.6, 0.02, 0.5, 0.53, 0.14]],
  [[1.6, -7.2, 1.5, 1, 6.2, 0.3, 0.56, 0.53, 0.1], [6, -0.4, 2.3, 1, 5.4, 0.06, 0.55, 0.53, 0.1], [10.4, -0.4, 2.8, 1, 10.8, 0.08, 0.5, 0.53, 0.06], [16, -0.8, 2.8, 1, 10.6, -0.06, 0.5, 0.53, 0.05], [22, -0.8, 2.8, 1, 11.2, 0, 0.5, 0.53, 0.14]],
];
const DURA_VISITA = 26;
const clave = (/** @type {T.Vector3} */ p, /** @type {number} */ t, /** @type {number} */ alto, giro = 0, fx = 0.5, fy = 0.5, alza = 0.08, fov = 32) => ({ t, a: () => p, alto, giro, alza, corre: fx * 2 - 1, sube: fy * 2 - 1, fov, libre: true, aire: true });

/** La función `n` de la cartelera, que se abre en el segundo `abre` de la toma; `baja`: si empieza desde el prado. */
function laFuncion(/** @type {any} */ v, /** @type {number} */ n, /** @type {number} */ abre, baja = false) {
  const m = v.mirador, dura = m.duraciones[m.programa[n]], g0 = m.grupo.rotation.y, en = (/** @type {number} */ t, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ alto, giro = 0, ...q) => clave(m.posicion(x, y, z), t, alto, g0 + giro, ...q);
  const suyas = HISTORIAS[n].map(([t, x, y, z, alto, ...q]) => en(abre + t, x, y, z, alto, ...q)), quedan = suyas.filter((q) => q.t > 1.5), giro = HISTORIAS[n][0][5];
  return {
    dura: abre + dura + SALIDA - SE_VA,
    pasos: [
      ...(baja ? [en(0, 0, -6, 0, 64, -0.42, 0.55, 0.55, -0.4, 34), en(abre - 0.7, 0, 1.6, 0, 12.5, giro - 0.05, 0.69, 0.56, 0.02)] : [ { ...(quedan.length < suyas.length ? suyas[suyas.length - quedan.length - 1] : en(0, 0, 2.6, 0, 11, -0.3, 0.5, 0.5, 0.14)), t: 0 }]),
      ...quedan,
      en(abre + dura - SE_VA, 0, 3.6, 0, 9.6, -0.1, 0.52, 0.46, 0.18),
      en(abre + dura - SE_VA + SALIDA, -30, -15, -8, 78, -0.1, 0.5, 0.5, 0.4, 42),
    ],
  };
}
/** La visita `i`, que empieza en el segundo `abre` de la toma. */
function laVisita(/** @type {number} */ i, /** @type {number} */ abre) {
  const pasos = VISITAS[i].map(([t, x, y, z, ...q]) => clave(new T.Vector3(x, pisoAbajo(x, 106 + z) + y, 106 + z), abre + t, .../** @type {[number]} */ (q))), quedan = pasos.filter((q) => q.t > 1);
  return { dura: abre + DURA_VISITA, pasos: [{ ...(pasos[pasos.length - quedan.length - 1] ?? pasos[0]), t: 0 }, ...quedan] };
}
const deHoy = (/** @type {any} */ v) => v.her?.visitas.juegos?.retos ?? [];

/** Lo que el director de la tele puede ir a ver cuando le toque. @type {Record<string, (v: any) => any>} */
export const EN_EL_CIELO = {
  funcion(v) {
    const m = v.mirador, p = m?.pasa;
    if (!p || m.visitas.indice >= 0) return null;
    const { pasos: [q] } = laFuncion(v, m.turno, -p.lleva - VUELO), a = q.a();
    return { actos: [{ id: `funcion:${m.turno}`, clase: 'funcion', viveza: 0.9, lleva: p.lleva - 0.5, falta: p.falta + SALIDA - SE_VA, plano: { p: a.clone().add(new T.Vector3(-4, 4, 26)), o: a, fov: 32 }, arma: () => ({ ...laFuncion(v, m.turno, -m.pasa.lleva - VUELO), cada: () => { m.deCerca = v.reloj + 1; } }) }] };
  },
  visita(v) {
    const s = v.segundos, r = deHoy(v).find((/** @type {any} */ q) => q.inicio < s + 40 && q.fin > s + 12);
    if (!r) return null;
    return { actos: [{ id: `visita:${r.turno}`, clase: 'hermanos', viveza: 1.1, lleva: s - r.inicio, falta: r.fin - s, plano: { p: new T.Vector3(0, 6, 124), o: new T.Vector3(0, 3, 106), fov: 32 }, arma: () => laVisita(r.turno, r.inicio - v.segundos - VUELO) }] };
  },
};
/** Las que la parrilla pide a su hora. @type {Record<string, (h: any, cual?: number) => any>} */
export const CIELO = {
  /** La función de la hora: una distinta cada vez, desde el prado hasta arriba. */
  cielo({ v }, cual) {
    const m = v.mirador, h = v.hora;
    if (!m || m.indice < 0 || h < 5.55 || h > 21.95) return null;
    const dia = floor(Date.parse(`${v.hoyEs.hoy ?? '2026-12-24'}T12:00:00Z`) / 864e5), n = cual ?? ORDEN[(floor(h) + dia * 5) % ORDEN.length];
    let citada = false;
    return {
      ...laFuncion(v, n, LLEGA, true), con: [], quienes: [],
      cada(/** @type {number} */ t, /** @type {number} */ _dt, falta = 0) {
        m.deCerca = v.reloj + 1;
        if (!citada) { citada = true; m.cita(n, LLEGA - t + falta); }
      },
    };
  },
  /** La próxima visita al prado, si falta poco. */
  visita({ v }) {
    const s = v.segundos, r = deHoy(v).find((/** @type {any} */ q) => q.inicio > s + VUELO && q.inicio < s + 100);
    return r ? { ...laVisita(r.turno, 0), con: [], quienes: [], en: () => max(0, r.inicio - v.segundos) } : null;
  },
};
