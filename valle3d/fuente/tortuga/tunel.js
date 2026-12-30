// (834) La boca del túnel del tren, del lado del pueblo: un arco de sillares abierto en la peña, con una concha sobre la clave, como la de la playa. (844) La peña lo abraza por todos lados y se pierde en
// la ladera: por detrás y desde el faro no se ve ninguna caja, se ve roca del arrecife con sus corales. Toma el lugar de ../tunel.js.
import * as comun from '../tunel.js';
import { abanicoDeMar, cerebro, cuernos, manta, MAR, tubos, valva } from './piezas-mar.js';
import { mezclaColor, paso, ruido, tope } from './util.js';

const { PI, sin, cos, floor } = Math;
export { HUECA, luzDeBoca } from '../tunel.js';

/** Las capas de la peña, de abajo arriba, las mismas del farallón de al lado. */
const CAPAS = ['#efd2a6', '#e4a48c', '#f7e6c4', '#d98f7c', '#f3d9ae', '#e8ab92', '#f5e2bb'];
export const capa = (x, y, z) => { const h = y * 0.62 + 0.9 * ruido(x * 0.34 + 3, z * 0.3 + y * 0.12) + 0.3 * sin(x * 1.3 + z), i = floor(h), f = paso(0.4, 0.6, h - i), de = (k) => CAPAS[((k % 7) + 7) % 7]; return mezclaColor(de(i), de(i + 1), f); };
/** De la orilla del arco hacia atrás: [cuánto se aleja del arco, z, cuánto se mueve con el bulto]. */
const FILO = [[-0.02, -1.3, 0], [0, 0.02, 0], [0.16, 0.2, 0.1], [0.62, 0.36, 0.5], [1.2, 0.36, 0.8], [1.75, 0.02, 1], [2.1, -0.65, 1], [2.24, -1.6, 1], [2.1, -2.8, 1], [1.72, -4.2, 0.9], [1.1, -5.8, 0.7], [0.3, -7.4, 0.5]];

export function boca(m, v, donde, c) {
  const { VIA, PO, PC } = c, R = 1.6, y0 = VIA - 0.25, yA = y0 + 2.95 - R, PIE = 9.4, A = 22, L = 11, N = A + 2 * L;
  const arco = (j) => { if (j < L || j > L + A) { const l = j < L ? -1 : 1, k = (j < L ? L - j : j - L - A) / L; return [l * R, yA - k * PIE, l, 0, k]; } const a = PI * (1 - (j - L) / A); return [cos(a) * R, yA + sin(a) * R, cos(a), sin(a), 0]; };
  const enPena = (i, j) => {
    const [x, y, nx, ny, k] = arco(j), [sale, z, b] = FILO[i], q = x * 0.8 + 7, w = y * 0.8 + z * 0.9, g = (ruido(q, w) - 0.5) * 0.95 + (ruido(q * 2.6 + 9, w * 2.6) - 0.5) * 0.34, o = sale * (1 + 0.55 * k * k) + b * g;
    return [x + nx * o, y + ny * o + (ny > 0.2 ? 0.18 * b * sin(x * 1.7) : 0), z + (i > 1 && i < 6 ? b * g * 0.55 : 0)];
  };
  m.pon(...manta(FILO.length - 1, N, (i, j) => { const p = enPena(i, j); return [...p, i < 2 ? '#b98d78' : mezclaColor(capa(...p), '#b7c57e', 0.5 * tope((p[1] - y0 - 3.7) * 1.4) * paso(0.42, 0.62, ruido(p[0] * 0.9, p[2] * 0.9)))]; }, true), { de: 'tierra' });
  // Los sillares del arco, metidos en la peña, y los de las jambas.
  for (let k = 0; k < 15; k++) { const a = ((k + 0.5) / 15) * PI; m.bloque(0.42, k === 7 ? 0.95 : 0.66, 0.34, k % 2 ? PC : PO, { x: cos(a) * (R + 0.3), y: yA + sin(a) * (R + 0.3), z: 0.34, rz: a - PI / 2, r: 0.06 }); }
  for (const l of [-1, 1]) for (let k = 0; k < 5; k++) m.bloque(0.62, 0.52, 0.34, k % 2 ? PO : PC, { x: l * (R + 0.29 + (k % 2) * 0.05), y: yA - 0.3 - k * 0.56, z: 0.34, r: 0.07 });
  comun.dentro(m, c);
  // La concha de la clave y los corales, cada uno sentado en la roca.
  m.en({ y: yA + R + 0.7, z: 0.42, rx: -0.16 }, () => valva(m, { alto: 1.75, ancho: 1.2, rayos: 11, n: 3, C: [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa] }));
  const sienta = (i, j, hunde, f) => { const [x, y, z] = enPena(i, j), [, , nx, ny] = arco(j); m.en({ x: x - nx * hunde, y: y - ny * hunde, z, rz: -nx * 0.7 * (ny > 0.15 ? 1 : 1.4) }, f); };
  sienta(6, L + 5, 0.3, () => cerebro(m, 0.62)); sienta(8, L + 15, 0.3, () => cerebro(m, 0.5, [MAR.rosa2, MAR.cal]));
  sienta(6, L + 16, 0.12, () => abanicoDeMar(m, 1.5, [MAR.coral, MAR.rosa])); sienta(8, L + 8, 0.05, () => cuernos(m, 1.1, ['#a77be0', '#d3b6f5'], 5)); sienta(5, L - 2, 0.16, () => tubos(m, 0.75, [MAR.poza, '#8fe0d0'], 5, 4));
  // El farol, en un poste clavado en lo alto.
  const T0 = yA + R + 1.75;
  m.cil(0.07, 0.09, 1.3, '#22323f', { y: T0 + 0.35, z: -1.4, n: 7 }).cil(0.36, 0.08, 0.26, '#22323f', { y: T0 + 1.5, z: -1.4, n: 6 }).cil(0.2, 0.14, 0.07, '#22323f', { y: T0 + 0.9, z: -1.4, n: 6 });
  v.en(donde, () => v.cil(0.17, 0.26, 0.5, '#fff3d0', { y: T0 + 1.14, z: -1.4, n: 6 }));
}
