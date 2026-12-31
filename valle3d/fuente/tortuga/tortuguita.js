// (844) La tortuguita recién nacida: la misma en todo el mundo (la poza de la cueva, la fuente, los nidos, la orilla y lo que cruza la playa). Es una Marea chiquita: piel azul y el carey
// de miel, con sus trece placas de verdad, cada una con su canto; la cabeza grande de quien acaba de nacer y las aletas metidas debajo del filo.
import { hecho, Modelo } from './util.js';
import { manta } from './piezas-mar.js';
import { caparazon } from './tortugas-de-orilla.js';

const { PI, sin, cos, abs, max, round } = Math, ARO = PI * 2;
const PIEL = '#4d8ec6', CLARA = '#8cc0e6', CREMA = '#f8ebc9', CAREY = { orilla: '#8f4a1c', medio: '#cf7d2a', centro: '#f6bd58', junta: '#fbe7b8', panza: CREMA };
/** Los cantos de una placa: [hasta dónde, cuánto sube, qué tan clara]. Más gruesas que las de una grande, para que se lean de lejos. */
const PLACA = [[1, -0.004, 0], [0.94, 0.036, 0.12], [0.76, 0.052, 0.42], [0.42, 0.062, 0.78], [0.002, 0.066, 1]], POCOS = [[1, -0.004, 0], [0.88, 0.044, 0.3], [0.002, 0.064, 1]];
/** El caparazón de una chiquita: `R`, a los lados; `H`, lo alto; `C`, [la junta, la orilla de la placa, su medio, su centro]. */
export const caparazonChico = hecho('carey', (m, R, H, [junta, orilla, medio, centro], fino = true) => { const s = R / 0.85; m.en({ s }, () => caparazon(m, { ...CAREY, junta, orilla, medio, centro }, { filas: fino ? 6 : 5, cols: fino ? 26 : 18, n: fino ? 5 : 0, H: H / s, anillos: fino ? PLACA : POCOS, V: fino ? 18 : 12, junta: 0.03 })); });
/**
 * Mira a +z, con la cabeza en alto; mide 1 de largo y la boca queda en [0, 0.52, 0.66]. `fina: false`, la de pocos cortes, para cuando salen muchas o de lejos;
 * `aletas: false`, sin sus cuatro aletas, para moverlas aparte (aletaDeTortuguita, que nace en ±0.28, 0.14, 0.2).
 */
export function tortuguita(m, { fina = true, aletas = true } = {}) {
  const N = fina ? 14 : 9, F = fina ? 1 : 0;
  m.en({ y: 0.1, rx: -0.14 }, () => caparazonChico(m, 0.41, 0.3, [CAREY.junta, CAREY.orilla, CAREY.medio, CAREY.centro], fina));
  // El cuello y la cabeza son una sola piel: sube, se ensancha en los cachetes y remata en el pico.
  const G = [[0.12, 0.2, 0.1, 0.09, 0.09], [0.3, 0.29, 0.112, 0.1, 0.1], [0.4, 0.43, 0.15, 0.13, 0.12], [0.49, 0.5, 0.19, 0.17, 0.145], [0.58, 0.52, 0.192, 0.165, 0.14], [0.655, 0.515, 0.155, 0.125, 0.115], [0.705, 0.49, 0.098, 0.075, 0.075], [0.725, 0.478, 0.002, 0.002, 0.002]];
  m.es('escama', () => m.pon(...manta(G.length - 1, N, (i, j) => { const [z, y, w, sube, baja] = G[i], a = (j / N) * ARO, c = cos(a), s = sin(a); return [s * w, y + c * (c > 0 ? sube : baja), z, c < -0.35 || (i > 5 && c < 0.4) ? CREMA : i > 1 && i < 5 && c > 0.8 ? '#3f79b2' : i > 1 && abs(s) > 0.8 && c < 0.2 ? CLARA : PIEL]; })));
  for (const l of [-1, 1]) {
    // Los ojos: grandes y un poco al frente, con el aro de agua de la familia.
    m.en({ x: l * 0.112, y: 0.548, z: 0.6, ry: l * 0.92, rx: -0.12 }, () => {
      const o = (r, c, z, x = 0, y = 0, sz = 0.5, n = 9) => m.esfera(r, c, { x, y, z, sz, n });
      if (F) { o(0.079, '#fffaf0', 0.026, 0, 0, 0.55, 12); o(0.07, '#2f97a2', 0.04, 0, 0, 0.5, 11); }
      o(F ? 0.056 : 0.07, '#1b1418', F ? 0.052 : 0.036, 0, 0, 0.5, F ? 10 : 8); o(0.022, '#ffffff', 0.082 - 0.012 * (1 - F), l * -0.018, 0.027, 0.4, 6);
      if (F) o(0.011, '#ffffff', 0.082, l * 0.02, -0.022, 0.4, 5);
    });
    if (F) m.esfera(0.036, '#f2a08e', { x: l * 0.142, y: 0.45, z: 0.6, sz: 0.5, sy: 0.7, ry: l * 0.8, n: 7 });
    if (aletas) m.en({ x: l * 0.28, y: 0.14, z: 0.2 }, () => aletaDeTortuguita(m, l, F ? 1 : 0.6));
    if (aletas) m.en({ x: l * 0.24, y: 0.12, z: -0.27, ry: l * 0.75, s: 0.62 }, () => aletaDeTortuguita(m, l, F ? 1 : 0.6));
  }
  if (F) m.tubo([[-0.075, 0.468, 0.668], [-0.04, 0.45, 0.704], [0, 0.446, 0.716], [0.04, 0.45, 0.704], [0.075, 0.468, 0.668]], 0.006, '#7a4a3a', { n: 3, tramos: 8, tapas: false });
}
/** Una aleta: nace adentro del cuerpo, un poco antes de su hombro (0, 0, 0), sale hacia los lados y se curva hacia atrás. Las manchas claras van en el filo de adelante. */
export function aletaDeTortuguita(m, l, k = 1) {
  const F = k < 1 ? 4 : 6, N = k < 1 ? 6 : 8;
  m.es('escama', () => m.pon(...manta(F, N, (i, j) => {
    const t = i / F, a = (j / N) * ARO, L = -0.1 + 0.54 * t, w = [0.075, 0.09, 0.115, 0.13, 0.12, 0.085, 0.003][round((t * 6))], g = 0.034 * (1 - 0.72 * t) + 0.004, s = sin(a), c = cos(a);
    return [l * (L + 0.05 * s * t), 0.012 - 0.06 * t * t + c * max(0.002, g), -0.2 * t ** 1.7 + s * w, c < -0.3 ? CREMA : s > 0.6 && t > 0.2 ? (i % 2 ? CREMA : CLARA) : (i + j) % 3 ? PIEL : '#3f79b2'];
  }, l > 0)));
}
/** Las que cruzan la playa, a la medida de las tortugas de la orilla (2 de largo): el cuerpo en una malla y las aletas en otra, para que remen. */
export const HOMBRO = [0.57, 0.29, 0.41];
export const cria = () => { const m = new Modelo(); m.en({ s: 2.05 }, () => tortuguita(m, { fina: false, aletas: false })); return m.geometria(); };
export const aletaDeCria = (l) => { const m = new Modelo(); m.en({ s: 2.05 }, () => aletaDeTortuguita(m, l, 0.6)); return m.geometria(); };
