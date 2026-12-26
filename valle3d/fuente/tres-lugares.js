// (672) Dónde viven y a dónde van los tres hermanos en el valle de siempre: su nieve, el atajo, los caminos y lo que hace cada uno en cada rato. Otro mapa trae el suyo (`<mundo>/tres-lugares.js`), con los
// mismos nombres. Quién va a qué hora y cómo se pasa de un rato a otro lo resuelve `tres-plan.js`; mover los cuerpos y las cosas, `tres.js`.
import { suelo } from './camina.js';
import { TOMA as V } from './gestos.js';
import { MUELLE } from './laguna-plano.js';
import { escalera, GRADAS_BODEGA } from './tres-cosas.js';
import { mezcla, paso, tope } from './util.js';

const { abs, cos, floor, max, sin, PI } = Math;
/** Si en este mapa andan por el valle. */
export const ANDAN = true;
/** Las dos tallas. De grandes, solo arriba; en todo lo demás, de la talla de los vecinos. Entre una y otra siempre hay una puerta, y nunca se ven las dos a la vez. */
export const TALLA = { arriba: { guia: 6.7, camisita: 5.4, chiquitin: 4.5 }, abajo: { guia: 3.5, camisita: 2.85, chiquitin: 2.4 } };
/** A qué altura pisan en su nieve. */
export const NIDO = 42.62;
/** Dónde va lo suyo, [x, y, z, hacia dónde mira]. */
export const PUESTOS = { alero: [22.9, 42.5, 12.6, 0], trampilla: [25.7, NIDO - 0.02, 11, 0], manta: [22.2, NIDO - 0.01, 14.9, 0], tablita: [18.05, NIDO - 0.1, 11.5, 0.28], tazas: [21.1, NIDO + 0.06, 15.1, 0], osoDeNieve: [22.2, NIDO, 10.7, -0.16], bodega: [-11.42, 6.69, 51.77, -0.42] };
export const ESCALERA = escalera([[18.2, 14], [16.9, 14.9], [15, 15.3], [13.8, 14.9], [13.2, 14.55]], NIDO, 39.55, 5, [1.6, 0.45]);
/** Los árboles que se quitan para que la bodega se vea y se pueda salir: [x, z, a cuántos metros]. */
export const TALA = [[-14, 55, 6.4], [-16, 50, 3.4], [-14, 61, 5]];

const [BX, BY, BZ, BR] = PUESTOS.bodega;
/** Un punto de la bodega: `a`, los metros que se ha salido de la puerta; `l`, a un lado. */
const enBodega = (a, l = 0) => [BX + sin(BR) * a + cos(BR) * l, BZ + cos(BR) * a - sin(BR) * l];
/** A qué altura se pisa abajo: en la puerta de la bodega, sus gradas; en lo demás, lo de todos. */
export const pisoAbajo = (x, z) => {
  const dx = x - BX, dz = z - BZ, a = dx * sin(BR) + dz * cos(BR), l = dx * cos(BR) - dz * sin(BR);
  if (a > 3.45 || l < -1.9 || l > 1.6 || a < -3) return suelo(x, z) + (z < 97 ? 0.05 : 0.02);
  return BY + GRADAS_BODEGA.find((g) => a <= g[1])[2];
};
/** Si por ahí pasan las hojas de la puerta. */
export const enPuerta = (x, z) => { const dx = x - BX, dz = z - BZ, a = dx * sin(BR) + dz * cos(BR); return a > -2.2 && a < 2.7 && abs(dx * cos(BR) - dz * sin(BR)) < 2.6; };
/** Si ese punto ya queda dentro de la bodega, donde no se ve. */
export const dentroDe = (x, z) => { const dx = x - BX, dz = z - BZ; return dx * sin(BR) + dz * cos(BR) < -0.75 && abs(dx * cos(BR) - dz * sin(BR)) < 1.8; };

/**
 * El atajo. `frente`: desde dónde se brinca a la trampilla; `llegan`: por dónde camina cada quien hasta ahí desde donde esté; `dentro`: el fondo de la bodega; `salen`: dónde se para cada uno al salir, a sacudirse la nieve,
 * [x, z, hacia dónde mira]. El orden de cada lista es el orden en que pasan.
 */
export const ATAJO = {
  trampa: [PUESTOS.trampilla[0], PUESTOS.trampilla[2]], frente: [24.6, 15.2, 0.12], bajan: ['camisita', 'chiquitin', 'guia'], suben: ['camisita', 'chiquitin', 'guia'], saltan: ['guia', 'chiquitin', 'camisita'],
  dentro: enBodega(-1.9), puerta: [enBodega(0.6, -0.45), enBodega(4.2, -0.62)], salen: { camisita: [-13.5, 60, 0.35], chiquitin: [-15.7, 57.4, 0.35], guia: [...enBodega(5, 1.7), -0.05] },
};
/** De arriba, por dónde va cada quien de su sitio a la trampilla y al revés, si no va derecho. */
export const RODEOS = {};

/** Los caminos de un sitio a otro, medidos para rodear lo que hay. Al revés, los mismos. */
const CAMINOS = {
  'bodega pesca': [[-13.4, 60.4], [-9.6, 64.6], [-4.5, 72.5], [-5.5, 84.5], [-5.16, 87.17], [-3.35, 89.22], [-2.9, 91.5], [-2.5, 97], [2.6, 103.4], [6, 104.7], [10, 104.9], [20, 105.4], [32, 104], [41, 103], [43.4, 101.7], [45.5, 101.7], [48.7, 101.7], [50.6, 101.6]],
};
/** `entra`: los últimos pasos, que solo son de quien llega: para irse se juntan en otro lado (`junta`). */
export const caminoDe = (de, a) => [...(CAMINOS[`${de} ${a}`] ?? [...CAMINOS[`${a} ${de}`]].reverse()), ...(RATOS[a]?.entra ?? [])];

const seno = (a, b, x) => (x <= a || x >= b ? 0 : sin((PI * (x - a)) / (b - a)) ** 2), entre = (a, b, c, d, x) => paso(a, b, x) * (1 - paso(c, d, x));
/** Las manos de una postura a otra, sin saltos: [[postura, cuánto]…]. */
const capas = (...l) => { const c = l.filter(([, k]) => k > 0.001); return c.length ? { capas: c } : null; };
/** En qué va lo que se repite cada `n` segundos: [cuánto lleva de esta vuelta, qué vuelta es]. No se empieza la que no cabe antes de `fin`. */
const vuelta = (c, n, fin) => { const k = floor(c / n); return c < 0 || (k + 1) * n > fin ? [-1, -1] : [c - k * n, k]; };

/** El pez que se escapa: en qué segundo de la vuelta salta de la cubeta y cuánto vuela. */
const PEZ = { salta: 8, vuela: 1.15, de: [41.3, 1.25, 95.95], a: [40.3, 0, 99.8] }, CADA = 30;
/** Cómo va el pez en el segundo `c` de la pesca: `v`, por dónde vuela, de 0 a 1; `tras`, los segundos desde que saltó; `toca`, si en esta vuelta se escapa. */
const pez = (c, dura) => { const [w, k] = vuelta(c, CADA, dura), toca = k >= 0 && k % 2 === 0, tras = toca ? w - PEZ.salta : -9; return { w, k, toca, tras, v: tope(tras / PEZ.vuela) }; };

/**
 * Lo que se hace en cada rato. `talla`: de qué tamaño van; `fila`: en qué orden llegan; `estan`: el sitio de cada uno, [x, z, hacia dónde mira]; `asiento`: si se sienta, dónde, [x, y, z]; `hace(c, dura)`: su gesto en
 * el segundo `c`; `cosas(c, dura)`: lo que se mueve con ellos. Todo sale del reloj.
 */
export const RATOS = {
  // Arriba, en su nieve.
  arriba: {
    talla: 'arriba', fila: ATAJO.saltan, estan: { camisita: [24.5, 15.3, 0.05], chiquitin: [21.45, 15.5, 0.12], guia: [18, 14.5, 0.2] },
    hace: {
      guia: (c, dura) => { const [w] = vuelta(c + 9, 19, dura + 9), k = entre(1, 1.8, 6, 6.9, w); return { manos: [capas([V.senala, k]), null], gira: -0.34 * entre(0.6, 1.4, 6.2, 7.2, w), mece: 0.2 * sin(c * 0.5) }; },
      camisita: (c, dura) => { const [w] = vuelta(c, 11, dura), si = w > 1 && w < 2.86, k = entre(0.5, 1, 3, 3.6, w); return { manos: [capas([V.sube, k]), capas([V.sube, k])], brinca: si ? ((w - 1) % 0.62) / 0.62 : 0, prepara: seno(0.55, 1.05, w), mece: 0.3 * sin(c * 0.8) }; },
      chiquitin: (c, dura) => { const [w] = vuelta(c + 4, 13, dura + 4), k = entre(0.6, 1.1, 3.8, 4.5, w); return { saluda: k, brazo: 1, ladea: 0.08 * k, mece: 0.3 * sin(c * 0.7 + 2) }; },
    },
  },
  // 8:30, el muelle. El de la camisita cuenta de qué tamaño era, y el pescado se les va de la cubeta. Caben entre la cubeta y la escalera: de ahí a la derecha, a 1920 × 1080 la pantalla los corta.
  pesca: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], entra: [[51.4, 98.8], [50.2, 95.6], [48.4, 95.2]],
    estan: { camisita: [40.88, 94.8, 0.25], chiquitin: [42.42, 95.72, 0], guia: [44.05, 95.2, -0.3] }, asiento: { chiquitin: [42.42, MUELLE.y + 0.04, 96.15] },
    // En las tablas no se puede pasar uno delante de otro: el guía sale primero, se hace a un lado y los cuenta.
    junta: { fila: ['guia', 'chiquitin', 'camisita'], por: { guia: [[48.4, 95.2]], chiquitin: [[48.4, 95.2], [50.4, 96]], camisita: [[48.4, 95.2], [50.3, 96]] }, estan: { guia: [53.4, 94.2, -1.2], chiquitin: [53.3, 97.7, -1.1], camisita: [51, 99.5, -0.4] } },
    hace: {
      chiquitin(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.1, 0.5, 6.4, 7.6, tras) : 0, grita = toca ? entre(0.25, 0.7, 3.9, 4.7, tras) : 0, hola = !toca && k >= 0 ? entre(11, 11.6, 14.6, 15.4, w) : 0, mece = 0.4 + 0.25 * sin(c * 0.23);
        // La cubeta se mueve sola: la mira de lado y, cuando el pez salta, lo sigue con los dos bracitos en alto.
        return { sienta: 1, patalea: mezcla(mece, 1, grita), gira: mezcla(-0.72, -0.3, ve) * (1 - hola) + 0.1 * sin(c * 0.4) * (1 - ve), baja: (toca ? 0.55 + 0.25 * paso(5.2, 6.4, w) : 0.55) * (1 - ve) * (1 - hola), cielo: 0.3 * grita, ladea: 0.07 * sin(c * 0.9) * (1 - ve), saluda: hola, brazo: 1,
          manos: [capas([V.reposa, 0.8 * (1 - grita)], [V.sube, grita]), capas([V.reposa, 0.8 * (1 - grita) * (1 - hola)], [V.sube, grita])] };
      },
      camisita(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.1, 0.6, 5.4, 6.4, tras) : 0, q = k < 0 ? 0 : w;
        // «Era así… no, más: así.» Y cuando el pez se va, se ríe.
        const crece = 0.3 + 0.28 * paso(1.4, 2, q) + 0.42 * paso(3.4, 4.2, q) - 0.7 * paso(21, 23, q), rie = toca ? entre(2.2, 2.8, 5.6, 6.6, tras) : 0, abre = crece * (1 - rie) * (1 - 0.6 * ve);
        return { rumbo: -0.2 * ve, gira: 0.36 * (1 - ve) * (0.4 + 0.6 * entre(0.4, 1.1, 5, 6.2, q)) - 0.1 * ve, cielo: 0.18 * paso(3.4, 4.2, q) * (1 - paso(6, 7, q)), mece: rie * 1.1 * sin(c * 9) + 0.3 * sin(c * 0.9), baja: rie * 0.35 + 0.4 * entre(-0.1, 0.4, 1.6, 2.2, tras), ladea: 0.06 * sin(c * 1.1),
          manos: [0, 1].map(() => capas([V.agarra, (1 - abre) * (1 - rie)], [V.abre, abre], [V.panza, rie])) };
      },
      guia(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.35, 1.1, 5.8, 7, tras) : 0, rie = toca ? entre(1.6, 2.3, 4.8, 5.8, tras) : 0, oye = k < 0 ? 0 : entre(1, 1.8, 6.4, 7.4, w), duda = k < 0 ? 0 : entre(3.6, 4.3, 6.6, 7.4, w);
        // Lo oye con la mano en la barbilla: no le cree el tamaño, pero no se lo dice.
        return { gira: -0.34 * max(oye, 0.6 * ve) + 0.1 * sin(c * 0.33) * (1 - ve), baja: 0.14 * oye + 0.16 * max(0, sin(c * 1.6)) * oye * (1 - duda), ladea: 0.05 * ve - 0.09 * duda, mece: 0.25 * sin(c * 0.6) * (1 - rie) + 0.7 * rie * sin(c * 7), manos: [capas([V.panza, max(rie, 0.75 * duda)]), capas([V.boca, 0.92 * duda], [V.panza, rie])] };
      },
    },
    /** El pescado y su salpicadura. */
    cosas(c, dura) {
      const { v, tras, toca } = pez(c, dura), en = toca && v > 0 && v < 1, { de, a } = PEZ;
      return { pescado: en ? { p: [mezcla(de[0], a[0], v), mezcla(de[1], a[1], v) + 4 * 1.25 * v * (1 - v), mezcla(de[2], a[2], v)], r: [0, -1.05, mezcla(1.1, -1.2, v)], s: 0.85 * paso(0, 0.12, v) } : null, salpica: toca ? { p: [a[0], 0.02, a[2]], k: (tras - PEZ.vuela) / 0.95 } : null };
    },
  },
};
/** El día: [qué rato, a qué hora empieza, a qué hora acaba]. Lo que queda en medio es camino; antes y después, están arriba. */
export const DIA = [['pesca', 8.5, 9.75]];
