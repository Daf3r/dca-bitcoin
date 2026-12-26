// (654) Lo que el reino saca a la plaza además de lo que pide el guion: el pabellón detrás de los novios y de quien cuenta el cuento, el tablado de fondo, un estandarte a cada lado de
// lo que se celebra, el puesto de feria, los faroles de noche y las bancas. Todo va detrás o a un lado, donde el guion no pone a nadie: lo mide tests/la_subida.mjs. Sale y se guarda con
// la escena, como lo demás. Toma el lugar de ../decorado.js.
import { suelo } from './camina.js';
import { banca, carga, estandarte, farolDePie, pabellon, pedestales, puesto, R, tablado } from './enseres.js';

const LILA = '#8a79c9';
/** Cada escena: qué, con qué, y dónde ([x, z, hacia dónde mira]). */
export const PUESTA = {
  boda: [['pabellon', [], [-33.95, 98.1]], ['estandarte', [R.crema], [-37.9, 99.6, 0.1]], ['estandarte', [R.crema], [-30.2, 99.8, -0.1]]],
  cuentos: [['pabellon', [], [-34.15, 97.8]], ['farolDePie', [-1], [-37.8, 99.8]], ['farolDePie', [1], [-31, 99.8]], ['banca', [], [-25, 108.2, -0.7]]],
  fotografo: [['pabellon', [], [-33.4, 97.2]]],
  cine: [['tablado', [false], [-33.2, 100.75]], ['banca', [], [-25.4, 108.2, -0.7]]],
  concurso: [['tablado', [], [-35.65, 97.9]], ['estandarte', [R.azul], [-39.75, 97.2, 0.1]], ['estandarte', [R.azul], [-31.6, 98.9, -0.1]]],
  musicos: [['tablado', [], [-35.6, 97.6]]],
  cruz: [['estandarte', [R.granate], [-36.7, 100.2, 0.1]], ['estandarte', [R.granate], [-31.3, 100.2, -0.1]]],
  cumple: [['estandarte', [LILA], [-38.4, 99.3, 0.12]], ['estandarte', [LILA], [-30.4, 99.3, -0.12]]],
  aniversario: [['estandarte', [R.crema], [-37.6, 98.8, 0.1]], ['estandarte', [R.crema], [-30.3, 98.4, -0.1]]],
  maestro: [['estandarte', [R.azul], [-37.3, 98.2, 0.1]], ['estandarte', [R.azul], [-30.4, 98.8, -0.1]]],
  mercado: [['puesto', [], [-34, 97.7]], ['carga', [], [-25.2, 107.8, -0.3]]],
  elotes: [['puesto', [['#ffd35a', '#f2c23e', '#ffd35a', '#7fb552']], [-34, 97.7]]],
  atolada: [['puesto', [['#ffd35a', '#f2c23e', '#e8a54a', '#ffd35a']], [-35, 98]]],
  dulces: [['puesto', [['#e76aa8', '#ffd35a', '#58b0d8', '#8fd07a']], [-34, 97.7]]],
  pizza: [['puesto', [['#d8402c', '#fff3dc', '#58a04e', '#d8402c']], [-34, 97.7]]],
  clases: [['banca', [], [-42.2, 109, 0.6]], ['banca', [], [-26.6, 108, -0.6]]],
  palmas: [['pedestales', [1.95], [-16.3, 102.1, -0.86]]],
  fogata: [['farolDePie', [1], [-0.3, 102.2]]],
  reparte: [['carga', [], [-34, 97.8, 0.1]]],
};
const HACE = { banca, carga, estandarte, farolDePie, pabellon, pedestales, puesto, tablado };

/** @param {string} k @param {any} pieza la de momentos.js @returns {any[]} */
export const decorado = (k, pieza) => (PUESTA[k] ?? []).map(([que, con, [x, z, ry = 0]], i) => pieza(`${que} ${k} ${i}`, () => HACE[que](...con), x, suelo(x, z), z, ry));
