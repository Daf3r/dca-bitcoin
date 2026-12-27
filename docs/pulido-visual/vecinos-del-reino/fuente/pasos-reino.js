// Por dónde andan los diez, que llevan capa, cubetas, un caracol o un halcón en la mano. Va en el archivo aparte: lo común no cambia.
import { ANCHA, FIJOS, holgados as deSiempre } from './camina.js';

const { ceil, hypot, max, min } = Math, AIRE = 0.1;
// Además de la puerta de la iglesia tienen otra, por detrás de la última casa, junto al arranque del camino. Cada quien toma la que le queda más cerca: así nadie cruza la plaza entera para irse, ni pasa por delante
// de quien se queda.
const DERECHA = { x: -16, z: 100.5, sigue: [[-14.1, 97.4], [-13.7, 92.2], [-15, 88.4], [-19, 87.4]] };
/** En diciembre el árbol grande está justo ahí: se toma el camino del castillo y se dobla por detrás del árbol. */
const POR_EL_CAMINO = { x: -17.2, z: 103.3, sigue: [[-12.6, 99.9], [-9.2, 95.8], [-8.8, 91], [-10.6, 87.6], [-14.6, 87.2]] };
export const abrePuerta = (navidad) => { ANCHA[1] = navidad ? POR_EL_CAMINO : DERECHA; };
abrePuerta(false);
/** Los muebles, con `mas` metros de más. Lo común solo ensancha los redondos: los puestos, que son largos, también le daban en la cabeza a quien pasaba por delante. Y entre el kiosco y la fuente no cabe una capa. */
const holgados = (mas, estorbos = []) => [
  ...(mas > 1.5 ? [[-45.4, 100.3, 2.4]] : []), ...deSiempre(mas, estorbos).map(([x, z, r]) => [x, z, r + AIRE]),
  ...[...FIJOS, ...estorbos].filter((e) => e.length === 4 && e[0] > -45 && e[1] < -20 && e[2] > 94).flatMap(([a, b, c, d]) => { const n = max(1, ceil(b - a)), r = (d - c) / 2; return Array.from({ length: n + 1 }, (_, i) => [a + r + ((b - a - 2 * r) * i) / n, (c + d) / 2, r + 0.5 + mas + AIRE]); }),
];
/**
 * Lo que le falta de sitio a quien pasa junto a un mueble con las manos ocupadas: a qué hora y hacia dónde se hace a un lado. `donde(u)`: por dónde va. Una banca, la pila o una mesa quedan por debajo de las manos:
 * ahí cuenta solo el cuerpo.
 */
function alMueble(donde, t0, t1, ancho, estorbos = []) {
  const L = [], H = 0.5;
  for (const e of [...FIJOS, ...estorbos]) {
    if (e[0] === -17.4 && e[1] === 97.1) continue; // el árbol de esa esquina es del pueblo; en el reino no está
    const recto = e.length === 4, alto = recto || e[2] < 0.2 || (e[2] > 2 && e !== FIJOS[0]), pide = (recto ? 0 : e[2]) + (alto ? 1.15 + ancho * 0.8 : 0.78) + H;
    let d0 = pide - 0.06, m = null;
    for (let u = t0; u < t1; u += 0.12) {
      const [x, z] = donde(u), a = recto ? min(max(x, e[0]), e[1]) : e[0], b = recto ? min(max(z, e[2]), e[3]) : e[1], d = hypot(x - a, z - b);
      if (z > 94 && d < d0) { d0 = d; m = [u, x - a, z - b]; }
    }
    if (m && d0 > 0.1) L.push({ t: m[0], x: (m[1] / d0) * (pide - d0), z: (m[2] / d0) * (pide - d0) });
  }
  return L;
}
/** La ronda entra a su vuelta por detrás de donde le toca y ya en la dirección en que va: si no, el caracol llegaba de frente a la pila y ahí doblaba. */
const alPaso = (s, P, [x, z], [x2, z2]) => {
  const l = hypot(x2 - x, z2 - z), [fx, fz] = FIJOS[0], r = hypot(x - fx, z - fz); if (s.quien !== 'ronda' || l < 0.15 || P.length < 2) return;
  const [dx, dz, nx, nz] = [(x2 - x) / l, (z2 - z) / l, (x - fx) / r, (z - fz) / r];
  const [ax, az] = P.at(-2), p = (d, n) => [x - dx * d + nx * n, z - dz * d + nz * n];
  P.splice(-1, 0, ...((ax - x) * dx + (az - z) * dz > 0 ? [p(1, 3.4), p(4, 3.2)] : []), p(3.4, 1.1), p(1.6, 0.2)); // si viene de frente, dobla por fuera
};
/** De un rato a otro, `salen`: quién espera, y cuántos segundos, antes de echar a andar; `ancho`: a quién se le dejan más metros. Con `-dic`, lo de diciembre. */
export const TURNOS = {};
const turnos = (de, k, navidad) => (navidad && TURNOS[`${de}>${k}-dic`]) || TURNOS[`${de}>${k}`];
export const fino = { holgados, alMueble, alPaso, turnos };
