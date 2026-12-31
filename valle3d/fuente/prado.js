// (610) Lo que el prado necesitaba para que los animales anden sueltos: dos matorrales donde meterse («el monte»), un palo seco donde posarse y
// más matas de flores altas, para que el colibrí, la abeja y la mariposa no vivan en una sola.
import * as T from 'three';
import { hoja } from './animales.js';
import { SUYA } from './flora-suya.js';
import { CLARO_DE_PIE, PRADO_DE_PIE } from './mundo.js';
import { follaje, hojasMate } from './pueblo.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';

/** El palo seco, desde el centro del claro y en sus medidas (en vertical, junto a las flores de la derecha para dejar sitio al correo; (767) a lo ancho, también a la derecha, que del otro les tapaba la cara a los hermanos cuando juegan), y dónde se posa cada quien: [x, y, z] desde su pie. */
export const PALO = { ancho: [5.6, -2], circo: [-4.3, -2.2], alto: PRADO_DE_PIE?.palo ?? [3.6, -2.35] }, RAMAS = [[-0.98, 2.52, 0.2], [0.02, 3.3, 0.02], [1.12, 2.86, 0.16]];
/** `monte`: [x, z, lo que mide]. `matas`: [x, z, tamaño, giro]. Uno para cada encuadre: en vertical, el claro queda junto a la plaza y todo cabe por encima del letrero (697). */
/** (851) En vertical, todo va con su claro: lo que se corrió en ese mapa. */
const DX = CLARO_DE_PIE[0] + 28.6, DZ = CLARO_DE_PIE[1] - 116;
export const PRADO = {
  ancho: { monte: [[-18.2, 118, 1], [25.6, 111.2, 1]], matas: [[5.7, 116.3, 0.95, 0.6], [17.8, 115.7, 1.05, 2.1], [17.2, 108.9, 0.9, 3.8]] },
  /** (542) La semana del circo, más acá: la pista se queda con el sitio de siempre. */
  circo: { monte: [[-18.2, 118, 1], [7.4, 118.4, 0.95]], matas: [[-7.4, 116.7, 0.95, 0.6], [4.4, 116.5, 1, 2.1], [-9.2, 111.4, 0.9, 3.8]] },
  alto: { monte: [[-18.2, 118, 1.15], [-20.4, 126.6, 1.15]], matas: [[-34.6 + DX, 116.4 + DZ, 1.1, 0.6], [-31.6 + DX, 118.9 + DZ, 1.05, 2.1], PRADO_DE_PIE?.mata ?? [-22.6 + DX, 113.4 + DZ, 1.15, 3.8]] },
};
const LADO = { x: 2.35, y: 2.35, z: 1.75 }; // hasta dónde tapa un matorral

/** El tronco sin hojas, con tres ramas. Se pinta con el claro. */
export function paloSeco(m, cual) {
  if (SUYA) return SUYA.palo(m, PALO[cual], RAMAS);
  const [x, z] = PALO[cual], C = ['#6f5140', '#a08468'];
  m.en({ x, y: -0.06, z }, () => {
    m.tubo([[0, 0, 0], [0.05, 0.9, 0.03], [-0.07, 1.9, 0], [0.03, 2.7, 0.03], [0.02, 3.27, 0.02]], (t) => 0.23 - 0.14 * t, C[0], { n: 12, tramos: 22 });
    for (const a of [0.3, 2.3, 4.4]) m.tubo([[0, 0.42, 0], [Math.cos(a) * 0.22, 0.14, Math.sin(a) * 0.22], [Math.cos(a) * 0.5, -0.02, Math.sin(a) * 0.5]], (t) => 0.15 - 0.1 * t, C[0], { n: 8, tramos: 8 });
    m.tubo([[-0.05, 1.7, 0], [-0.36, 2.06, 0.08], [-0.72, 2.42, 0.16], [-1.32, 2.52, 0.24]], (t) => 0.12 - 0.075 * t, C[0], { n: 9, tramos: 14 });
    m.tubo([[0, 2.1, 0.02], [0.42, 2.46, 0.08], [0.86, 2.82, 0.14], [1.42, 2.86, 0.2]], (t) => 0.1 - 0.06 * t, C[0], { n: 9, tramos: 14 });
    m.tubo([[-0.86, 2.46, 0.18], [-1.0, 2.76, 0.12], [-1.24, 2.98, 0.1]], (t) => 0.05 - 0.03 * t, C[0], { n: 7, tramos: 8 });
    // El nudo y un hueco, donde de día duerme alguien.
    m.pon(new T.SphereGeometry(0.13, 12, 8), '#3a2a24', { x: 0.02, y: 1.36, z: 0.15, sz: 0.4, sy: 1.25 });
    m.pon(new T.TorusGeometry(0.15, 0.045, 7, 18), C[1], { x: 0.02, y: 1.36, z: 0.18, sy: 1.2 });
  });
}
/** Una mata de flores altas; `F`: [x, z, alto, color, hacia dónde mira]. Las mismas medidas usa quien se posa en ellas (rutas.js). */
export const FLORES = [[0, 0, 1.62, '#ff6b5e', 0.3], [0.62, 0.2, 1.24, '#ffb35c', -0.35], [-0.46, 0.3, 1.06, '#ff8fb0', 0.1], [0.24, -0.46, 1.4, '#ffd45e', 0.5]];
const TONOS = [['#ff8fb0', '#ff6b5e', '#ffd45e', '#ffb35c'], ['#ffd45e', '#ff8fb0', '#ff6b5e', '#ffffff'], ['#ffb35c', '#ffffff', '#ff8fb0', '#ff6b5e']];
/** Dónde queda la flor `i` de la mata [x, z, k, giro]. */
export const florDe = ([x, z, k, g], i) => { const [a, b, h] = FLORES[i], c = Math.cos(g), s = Math.sin(g); return [x + (a * c + b * s) * k, altura(x, z) + h * k, z + (b * c - a * s) * k]; };
function mata(m, q, tonos) {
  const [x, z, k, g] = q;
  m.en({ x, y: altura(x, z) - 0.04, z, ry: g, s: k }, () => {
    if (SUYA) return SUYA.mataAlta(m, FLORES, g);
    FLORES.forEach(([a, b, h, , gi], j) => {
      m.tubo([[0, 0, 0], [a * 0.6, h * 0.5, b * 0.7], [a, h, b]], 0.035, '#4f9447', { n: 7, tramos: 10 });
      for (const [v, l] of [[0.3, 1], [0.5, -1], [0.68, 1]]) hoja(m, 0.4, [[0, 0.03], [0.4, 0.12], [1, 0]], 0.02, '#5fa84e', { x: a * v * 1.1, y: h * v, z: b * v * 1.1, rz: -1.05 * l, ry: gi, lleno: 0.1, n: 6 });
      // La flor mira al cielo y un poco hacia quien pasa, esté como esté girada la mata.
      m.en({ x: a, y: h, z: b, ry: gi - g }, () => m.en({ rx: 0.55 }, () => {
        for (let i = 0; i < 5; i++) m.en({ ry: i * 1.2566 }, () => hoja(m, 0.34, [[0, 0.05], [0.5, 0.15], [0.85, 0.13], [1, 0.02]], 0.035, tonos[j], { rx: 1.12, lleno: 0.1, n: 7 }));
        m.cil(0.028, 0.02, 0.26, '#ffe9a8', { y: 0.14, n: 7 }).esfera(0.06, '#ffce5a', { y: 0.28, n: 8 });
      }));
    });
    for (let i = 0; i < 8; i++) { const a = i * 0.79; hoja(m, 0.5 + 0.1 * (i % 3), [[0, 0.05], [0.35, 0.11], [1, 0]], 0.03, i % 2 ? '#5fa84e' : '#76b855', { x: Math.cos(a) * 0.16, z: Math.sin(a) * 0.16, ry: -a + Math.PI / 2, rx: 0.85, lleno: 0.1, n: 6 }); }
  });
}
/** Un matorral: bultos de hojas de distinto verde, más alto en medio, y unas varas que se le escapan. */
function matorral(m, [x, z, k], semi) {
  if (SUYA) return SUYA.monte(m, [x, z, k], semi, altura(x, z));
  const az = semilla(semi), y = altura(x, z), V = [['#4a7a42', '#86b05c'], ['#3f6d45', '#74a355'], ['#5b8547', '#9cbf66']];
  [[0, 1.32, -0.25, 1.22], [-1.2, 0.92, 0.1, 1.02], [1.18, 0.98, -0.05, 1.08], [-0.45, 0.62, 0.85, 0.86], [0.62, 0.56, 0.9, 0.84], [-1.95, 0.42, 0.45, 0.62], [1.98, 0.44, 0.42, 0.66], [0.1, 0.7, -1.1, 0.95]]
    .forEach(([a, b, c, r], i) => follaje(m, x + a * k, y + b * k, z + c * k, r * k, V[i % 3], semi + i));
  for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.63 + az() * 0.3; hoja(m, (0.8 + az() * 0.5) * k, [[0, 0.04], [0.3, 0.1], [0.7, 0.07], [1, 0]], 0.025, i % 2 ? '#8fb560' : '#6c9a4e', { x: x + a * k, y: y - 0.05, z: z + (1.35 + az() * 0.3) * k, rx: 0.15 + az() * 0.4, rz: (az() - 0.5) * 0.7, lleno: 0.1, n: 6 }); }
}
/** El monte y las matas de un encuadre, en una sola malla. */
export function prado(cual) {
  const m = new Modelo(), { monte, matas } = PRADO[cual];
  monte.forEach((q, i) => matorral(m, q, 3 + i));
  matas.forEach((q, i) => mata(m, q, TONOS[i]));
  const g = new T.Mesh(m.geometria(), hojasMate({ seco: 0.4 }));
  g.castShadow = g.receiveShadow = g.userData.raso = true;
  return g;
}
export { LADO };
