// (832) Los dos lugares de los hermanos en la playa: la poza que deja la marea, junto al mangle, y el tronco de mar detrás del nido. Aquí están las piezas y sus medidas; lo que hacen ahí, en ratos-marea.js. Lo que no se mueve lo planta vida-playa.js.
import * as T from 'three';
import { anemona } from './lanchas.js';
import { cuernos, erizo, estrella, manta, MAR, tronco, tubos } from './piezas-mar.js';
import { hecho, semilla } from './util.js';

const { PI, atan2, cos, sin } = Math, ARO = PI * 2, PIEDRA = ['#e2b9a0', '#cf9f86', '#f0d6b8', '#b98d78'];
/** La poza: su centro, lo que mide a lo ancho y a lo hondo, la altura del suelo y, desde ahí, la del agua y la de su orilla de piedra. */
export const POZA = { x: 20.4, z: 98.9, a: 2.2, b: 1.5, y: 0.32, agua: 0.26, borde: 0.4 };
const onda = (t) => 1 + 0.045 * sin(t * 3 + 1) + 0.03 * sin(t * 7);
/** Un punto de la orilla. `t`, el ángulo: 0 a la derecha, un cuarto de vuelta enfrente; `k`, cuánto del centro a la orilla. */
export const enLaOrilla = (t, k = 1.09) => [POZA.x + cos(t) * POZA.a * k * onda(t), POZA.y + POZA.borde + 0.05 * sin(t * 5), POZA.z + sin(t) * POZA.b * k * onda(t)];
/** La anémona que se encoge: en su piedra, a la mano del de la camisita. Y el asiento del chiquitín. */
export const ANEMONA = [19.05, 1.2, 97.72], ASIENTO = [22.72, 0.84, 99.62];

/** La poza: una taza de piedra de coral con el agua adentro, y lo que vive en ella. Todo en su sitio del mundo. */
export const poza = hecho('estrella', function poza(m) {
  const az = semilla(832), { x, y, z, agua: w, borde: h } = POZA;
  const F = [[1.34, -0.4, 1], [1.27, 0.1, 1], [1.2, h - 0.1, 0], [1.12, h, 2], [1.02, h - 0.02, 2], [0.97, w + 0.02, 3], [0.955, w, '#eafaf0'], [0.9, w, '#8fe3d6'], [0.72, w, '#4fcabd'], [0.42, w, '#2aa9a6'], [0.001, w, '#1d959c']];
  /** La piedra, hasta la orilla; y de la orilla al centro, el agua. */
  const franja = (de, a) => manta(a - de, 40, (i0, j) => { const i = i0 + de, t = (j / 40) * ARO, [k, dy, c] = F[i], r = k * onda(t), y1 = i > 1 && i < 5 ? 0.05 * sin(t * 5) : 0; return [x + cos(t) * POZA.a * r, y + dy + y1, z + sin(t) * POZA.b * r, typeof c === 'number' ? PIEDRA[(c + Math.floor(j / 3)) % 4] : c]; });
  m.pon(...franja(0, 6)); m.es('charca', () => m.pon(...franja(6, F.length - 1)));
  // Piedras a la redonda; donde pasa el cangrejo, la orilla queda libre.
  for (let i = 0; i < 15; i++) { const t = i * 0.44 + az() * 0.2, [a, , b] = enLaOrilla(t, 1.32), s = 0.24 + az() * 0.24; m.esfera(1, PIEDRA[i % 4], { x: a, y: y + s * 0.2, z: b, sx: s * 1.25, sy: s * 0.8, sz: s, ry: az() * 6, n: 8, m: 6 }); }
  // La piedra de la anémona y el asiento del chiquitín, de piedra lisa.
  { const [a, b, c] = ANEMONA; m.torno([[0, 0.5], [0.24, 0.49], [0.34, 0.42], [0.36, 0.26], [0.44, 0], [0.5, -0.3]].reverse(), (_x, _y, _z, i) => PIEDRA[Math.floor(i / 5) % 4], { x: a, y: b - 0.5, z: c, n: 14, sz: 0.86 }); }
  { const [a, b, c] = ASIENTO; m.torno([[0, b - y], [0.42, b - y - 0.01], [0.56, b - y - 0.09], [0.6, b - y - 0.24], [0.7, 0], [0.72, -0.3]].reverse(), (_x, yy) => (yy > b - y - 0.06 ? '#f4e0c6' : PIEDRA[1]), { x: a + 0.12, y, z: c + 0.06, n: 18, sz: 0.86 }); }
  // En el agua: un coral de cada lado, una anémona, los tubos y la estrella en la orilla; el erizo, sobre su piedra.
  m.en({ x: x - 0.42, y: y + w - 0.06, z: z - 0.98, s: 0.5 }, () => cuernos(m, 1, [MAR.coral, MAR.rosa], 3, 2));
  m.en({ x: x + 1.5, y: y + w - 0.05, z: z - 0.62, s: 0.42 }, () => tubos(m, 1, ['#a77be0', '#d9c3f7'], 4, 2));
  m.en({ x: x + 0.72, y: y + w - 0.05, z: z - 0.72 }, () => anemona(m, 0.22, [MAR.rosa2, '#ffd9cc']));
  m.en({ x: x - 1.5, y: y + w - 0.05, z: z + 0.26 }, () => anemona(m, 0.2, [MAR.miel, '#fff0c4']));
  { const [a, b, c] = enLaOrilla(4.05); m.en({ x: a, y: b + 0.1, z: c, s: 0.9 }, () => erizo(m, 0.3, { gajos: 9, n: 2, botones: 2 })); }
  { const [a, b, c] = enLaOrilla(3.3, 1.12); m.en({ x: a, y: b + 0.04, z: c, ry: 0.6, rx: 0.1 }, () => estrella(m, 0.3)); }
});
/** Lo que se mueve en la poza. El pez, de amarillo, mira a +x. */
export function pececito(m) {
  m.esfera(1, ['#ffe27a', '#ffb92e'], { sx: 0.2, sy: 0.12, sz: 0.075, n: 12 }).pon(new T.ConeGeometry(0.11, 0.17, 4), '#ff9a3c', { x: -0.25, rz: -PI / 2, sz: 0.3 }).pon(new T.ConeGeometry(0.06, 0.14, 4), '#ff9a3c', { x: -0.01, y: 0.13, rz: 0.5, sz: 0.3 });
  for (const s of [-1, 1]) m.esfera(0.026, '#ffffff', { x: 0.12, y: 0.035, z: s * 0.058, n: 7 }).esfera(0.015, MAR.tinta, { x: 0.13, y: 0.036, z: s * 0.078, n: 6 });
  m.sin(() => m.pon(new T.TorusGeometry(0.105, 0.012, 4, 14), '#fff6d6', { x: 0.045, ry: PI / 2, sx: 0.66 }));
}
/** Tres peces le dan vueltas a la poza, siempre, a flor de agua. `r`, los segundos de esta hora: dan vueltas enteras en ella. */
export const nada = (i, r) => { const f = (-355 * ARO * r) / 3600 + i * 2.09, k = 0.5 + 0.1 * sin((400 * ARO * r) / 3600 + i * 2); return [POZA.x + cos(f) * POZA.a * k, POZA.y + POZA.agua + 0.02, POZA.z + sin(f) * POZA.b * k, atan2(cos(f) * POZA.b, sin(f) * POZA.a)]; };
export const laAnemona = (m) => anemona(m, 0.3, ['#ff8fa6', '#ffe3ea']);

const PISO = 0.4; // pueblo.js
/** (834) De dónde salen las tortuguitas: en la arena, a unos pasos del filo de la plaza. */
export const NIDO = [-42.9, 118.1];
/** El petate donde los tres se sientan a esperarlas: tendido en el filo de la plaza, donde caben enteros en la portada, la tele y el teléfono. Va a ras del suelo, así que por encima pasa cualquiera. `y`, a qué altura queda uno sentado. */
export const PETATE = { x: -44.6, z: 110.7, ancho: 3.25, fondo: 0.95, y: PISO + 0.1 };
export const petateLargo = hecho('palma', function petateLargo(m) {
  const { x, z, ancho: A, fondo: F } = PETATE, C = ['#d9b36a', '#c99a52', '#e6c98c'];
  m.en({ x, y: PISO, z }, () => {
    // Tejido de palma: tiras de lado a lado que suben y bajan, con tres rayas teñidas y el fleco en las puntas.
    m.pon(...manta(44, 14, (i, j) => { const u = i / 44 - 0.5, v = j / 14 - 0.5, raya = i % 11 === 3 || i % 11 === 4; return [u * 2 * A, 0.035 + ((i + j) % 2 ? 0.016 : 0) + 0.02 * sin(i * 0.31 + j * 0.2) * sin(j * 0.45), v * 2 * F, raya ? (j % 2 ? MAR.coral : '#f3dcb4') : C[(i * 2 + j) % 3]]; }, true));
    for (const l of [-1, 1]) for (let i = 0; i < 15; i++) m.bloque(0.24, 0.02, 0.045, C[i % 3], { x: l * (A + 0.1), y: 0.03, z: (i / 14 - 0.5) * 1.9 * F, ry: 0.5 * sin(i * 2.7) });
  });
});
/** El tronco que trajo el mar, más allá del castillo. */
const TRONCO = { x: -52.4, z: 117.4, largo: 3.5 };
export const troncoDeMar = hecho('palo', function troncoDeMar(m) {
  const { x, z, largo: L } = TRONCO;
  m.en({ x, z }, () => {
    tronco(m, [[-L, 0.72, 0.06], [-L * 0.45, 0.68, -0.05], [L * 0.2, 0.68, 0.04], [L * 0.7, 0.7, -0.02], [L, 0.76, 0.05]], 0.36, { sem: 4, n: 12, nudos: 3, c: ['#9d8369', '#cbb394'] });
    // Una rama corta, una raíz y, abajo, un racimo de percebes.
    m.tubo([[L * 0.72, 0.86, -0.1], [L * 0.8, 1.2, -0.3], [L * 0.94, 1.42, -0.36]], (t) => 0.13 - 0.05 * t, '#b89c7c', { n: 7, tramos: 6 }).tubo([[-L * 0.86, 0.6, -0.2], [-L * 0.92, 0.34, -0.62], [-L * 0.88, 0.2, -0.9]], (t) => 0.12 - 0.05 * t, '#a98e70', { n: 7, tramos: 5 });
    for (const [a, y, k] of [[-0.3, 0.52, 1], [-0.262, 0.6, 0.72], [-0.33, 0.6, 0.8], [-0.285, 0.44, 0.6], [0.56, 0.5, 0.8], [0.6, 0.56, 0.6]]) m.torno([[0, 0.15], [0.05, 0.13], [0.09, 0.05], [0.12, 0]].reverse(), (_x, h) => (h > 0.1 ? '#a98e70' : '#efe2cc'), { x: a * L, y, z: 0.26 + (y - 0.45) * 0.2, rx: 1.5, s: k, n: 7 });
  });
});
