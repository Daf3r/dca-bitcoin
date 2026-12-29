// (831) Por dónde andan los diez, que llevan un arco de vidrio, un caracol o una red al hombro. Va en el archivo aparte: lo común no cambia.
import { ANCHA, FIJOS, holgados as deSiempre } from './camina.js';

const { ceil, max } = Math, AIRE = 0.1;
// Además de la puerta de la iglesia tienen otra, por detrás de la última casa: cada quien toma la que le queda más cerca. Así nadie cruza la plaza entera para irse, ni pasa por delante de quien se queda.
ANCHA[1] = { x: -16, z: 100.5, sigue: [[-14.1, 97.4], [-13.7, 92.2], [-15, 88.4], [-19, 87.4]] };
/** Los muebles, con `mas` metros de más. Lo común solo ensancha los redondos: los puestos, que son largos, también le daban en la cabeza a quien pasaba por delante. */
const holgados = (mas, estorbos = []) => [
  ...deSiempre(mas, estorbos).map(([x, z, r]) => [x, z, r + AIRE]),
  ...[...FIJOS, ...estorbos].filter((e) => e.length === 4 && e[0] > -45 && e[1] < -20 && e[2] > 94).flatMap(([a, b, c, d]) => { const n = max(1, ceil(b - a)), r = (d - c) / 2; return Array.from({ length: n + 1 }, (_, i) => [a + r + ((b - a - 2 * r) * i) / n, (c + d) / 2, r + 0.5 + mas + AIRE]); }),
];
/** `salen`: quién espera y cuántos segundos antes de echar a andar. `ancho`: más metros a quien los necesita. Con `-dic`, lo de diciembre. */
export const TURNOS = {
  // A la fogata llegan primero los que se sientan más lejos: si no, le pasan por encima a quien ya se acomodó.
  'cantomar>fogata': { salen: { cartero: 9, musico: 9, osezna: 6 } },
  'cartas>hamaca': { salen: { osezno: 3 } },
  'cepillada>musicos': { salen: { surfito: 1 } },
  'cocofrio>hamaca': { salen: { globero: 8 } },
  'cocofrio>equilibrio': { salen: { panadera: 1 } },
  'equilibrio>hamaca': { salen: { coquera: 1.5 } },
  'misadeplaya>gloria': { ancho: { globero: 0.4 } },
  'pizza>conchatecho': { ancho: { globero: 0.4 } },
  'plancha>fogata': { salen: { osezno: 7, abuela: 2 } },
  'tendedero>cantomar': { salen: { caracolero: 1 } },
};
const turnos = (de, k, navidad) => (navidad && TURNOS[`${de}>${k}-dic`]) || TURNOS[`${de}>${k}`];
export const fino = { holgados, alMueble: () => [], alPaso: () => {}, turnos };
