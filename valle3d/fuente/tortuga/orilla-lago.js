// (834) Los ocho lugares del lago en la tortuga: los de siempre, con su nombre, su orden y su sitio, hechos con lo que trae el mar. La piedra es de coral, las tejas y los frisos van del verde
// de la poza y el muelle se techa de palma; a cada uno le quedó encima algo de la marea: conchas, coral, estrellas. Aquí va lo que se suma; los colores, en tintes.js, y el arco, en ribera.js.
import * as T from 'three';
import { viste } from '../tinta.js';
import { abanicoDeMar, caracola, cerebro, cuernos, estrella, flotador, MAR, palmaDosAguas, placaDeCarey, red, tubos, valva } from './piezas-mar.js';

const { cos, PI, sin } = Math;
/** Un lugar vestido con los colores `k` y, después, lo suyo de este mapa. */
const con = (p, k, mas) => ({ ...p, haz(c) { viste(k, [c.m, c.v, c.h], () => p.haz(c)); mas?.(c); } });
const concha = (m, x, y, z, alto, o = {}, C = [MAR.coral, MAR.cal, MAR.cal, MAR.rosa]) => m.en({ x, y, z, ...o }, () => valva(m, { alto, rayos: 9, n: 3, filas: 6, C }));
const pone = (m, x, y, z, f, o = {}) => m.en({ x, y, z, ...o }, () => f(m));

/** El mirador: dos conchas grandes hincadas a los lados de la entrada y coral al pie del muro. */
const faro = (c) => {
  const { m } = c;
  for (const s of [-1, 1]) concha(m, 0.3 + s * 2.35, c.y(0.3 + s * 2.35, 1.75) - 0.06, 1.75, 1.0, { rx: -0.16, ry: s * 0.3 });
  pone(m, -3.7, c.y(-3.7, 0.9) - 0.05, 0.9, (q) => cuernos(q, 0.5, undefined, 3)); pone(m, 4.3, c.y(4.3, 0.7) - 0.04, 0.7, (q) => cerebro(q, 0.5));
  pone(m, 1.5, c.y(1.5, 3.1) + 0.02, 3.1, (q) => estrella(q, 0.3), { ry: 0.4 });
};
/** El embarcadero: el techo de la portada, de palma; la red puesta a secar en la baranda del fondo, con sus boyas de vidrio, y una caracola para avisar que sale la lancha. */
const embarcadero = (c) => {
  const { m, v } = c, Y = 0.62;
  m.en({ x: -5.2, y: Y + 3.5, z: 3.75 }, () => palmaDosAguas(m, 2.9, 1.5, 0.86, { a: 0.28, capas: 3, sem: 5, fleco: 0.24, comba: 0.1 }));
  concha(m, -5.2, Y + 4.12, 4.62, 0.62, { rx: -0.42 });
  for (const x of [2.5, 5.3]) m.cil(0.09, 0.07, 2.0, '#8a6c50', { x, y: Y + 1.0, z: -2.72, n: 8 });
  m.tubo([[2.5, Y + 1.9, -2.72], [3.9, Y + 1.76, -2.7], [5.3, Y + 1.9, -2.72]], 0.04, MAR.soga2, { n: 5, tramos: 6 });
  red(m, (a, b) => [2.55 + a * 2.7, Y + 1.88 - 0.14 * sin(a * PI) - b * (1.15 + 0.16 * sin(a * 9)), -2.7 + 0.1 * sin(a * 7 + b * 3) * b], 9, 5);
  for (const [a, b, k] of [[3.1, 1.62, '#7fded2'], [4.3, 1.58, '#ffb86a'], [4.95, 1.66, '#7fded2']]) flotador(m, v, a, Y + b, -2.62, 0.15, k);
  pone(m, -6.15, Y + 0.4, 2.3, (q) => caracola(q, 0.62), { ry: 0.8 });
};
/** La isla de las garzas: coral y conchas al pie del árbol. */
const garzas = (c) => {
  const { m } = c;
  pone(m, 2.6, c.y(2.6, -2.7) - 0.06, -2.7, (q) => tubos(q, 0.42, undefined, 5, 2)); pone(m, -0.4, c.y(-0.4, -2.4) - 0.05, -2.4, (q) => cerebro(q, 0.42)); pone(m, 0.5, c.y(0.5, -1.7), -1.7, (q) => estrella(q, 0.26), { ry: 1 });
};
/** El vado: la peña es un trozo de arrecife que quedó en alto, con su coral, y en cada piedra del paso hay una estrella. */
const vado = (c) => {
  const { m } = c;
  for (const [x, y, z, s, f] of [[-3.3, 3.35, -4.9, 0.72, (q) => cuernos(q, 1, undefined, 5)], [3.1, 3.4, -5.1, 0.8, (q) => tubos(q, 1, ['#a77be0', '#d3b6f5'], 6, 3)], [-1.75, 4.05, -5.7, 1.15, (q) => abanicoDeMar(q, 1)], [1.7, 4.0, -5.6, 0.62, (q) => cuernos(q, 1, [MAR.miel, MAR.cal], 7)], [4.6, 1.35, -3.4, 0.62, (q) => cerebro(q, 0.8)], [-4.6, 1.15, -3.2, 0.6, (q) => tubos(q, 1, undefined, 5, 4)]]) pone(m, x, y - 0.12, z, f, { s });
  concha(m, -3.1, c.y(-3.1, 2.6) + 0.02, 2.6, 0.62, { rx: -0.5, ry: 0.5 });
};
/** Las ninfas crecen en agua dulce; de la marea, lo que quedó en la arena. */
const ninfas = (c) => {
  const { m } = c;
  concha(m, -6.9, c.y(-6.9, 4.6) - 0.03, 4.6, 0.8, { rx: -0.35, ry: 0.4 }, ['#a07fe0', '#e6dafa', MAR.cal, MAR.rosa]); pone(m, -6.0, c.y(-6.0, 5.1) + 0.01, 5.1, (q) => estrella(q, 0.27), { ry: 2 });
};
/** La gran escalinata: en el friso, una placa de carey entre dos conchas; al pie de cada alfarda, coral. */
const escalinata = (c) => {
  const { m, H } = c, y = H + 0.66, top = y + 6 * 1.18, Zt = -3.7;
  m.en({ y: top + 3.0, z: Zt + 1.36, rx: PI / 2 }, () => placaDeCarey(m, 0.74, 0.09));
  for (const s of [-1, 1]) { concha(m, s * 1.35, top + 2.42, Zt + 1.36, 0.6, { rz: -s * 0.5 }); pone(m, s * 5.0, y - 0.05, 3.1, (q) => cuernos(q, 0.62, s > 0 ? undefined : ['#a77be0', '#d3b6f5'], 4 + s)); }
};

/** Los ocho, a partir de los del valle (lago.js). */
export const alMar = (l) => ({ ...l, faro: con(l.faro, 'mirador', faro), embarcadero: con(l.embarcadero, 'embarcadero', embarcadero), garzas: con(l.garzas, 'garzas', garzas), vado: con(l.vado, 'vado', vado), ninfas: con(l.ninfas, 'ninfas', ninfas), arco: con(l.arco, 'arco'), escalinata: con(l.escalinata, 'escalinata', escalinata) });

/** Lo que el arco de las campanas lleva aquí: una concha en la clave de cada vano, la grande detrás de la estrella y dos caracolas en los hombros (ribera.js: `adornaArco`). */
export function conchasDelArco(m, y, z, cuerpos) {
  for (const [pie, , , vanos] of cuerpos) for (const [x, , al, de = 0] of vanos) concha(m, x, pie + de + al - 0.12, z + 0.16, al > 3 ? 0.98 : 0.7, { rx: 0.1 });
  concha(m, 0, y + 13.9, z - 1.62, 2.1, { rx: 0.03 }, [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa]);
  for (const [x, a] of [[-3.7, 0.3], [3.7, -0.3]]) m.en({ x, y: y + 4.75, z: z + 0.04, rx: PI / 2, ry: a }, () => estrella(m, 0.42));
}
/** Un pebetero de la escalinata: una columna de piedra de coral y, arriba, el cuenco de una almeja abierta con su fuego (ribera.js: `pebetero`). */
export function pebeteroDeAlmeja(m, v, x, y, z, s) {
  m.torno([[0, 0], [0.5, 0], [0.5, 0.16], [0.28, 0.3], [0.22, 0.95], [0.4, 1.16], [0.5, 1.34], [0.4, 1.36], [0, 1.26]], ['#c2a084', '#f3e0c6'], { x, y, z, s, n: 18 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3; m.en({ x: x + sin(a) * 0.26 * s, y: y + 1.12 * s, z: z + cos(a) * 0.26 * s, ry: a, s }, () => m.en({ rx: 0.52 }, () => valva(m, { alto: 0.62, ancho: 0.86, rayos: 4, n: 3, filas: 4, onda: 0.05, hondo: 0.2, orejas: false, C: [MAR.poza, '#8fe0d0', MAR.cal, MAR.cal] }))); }
  v.torno([[0, 1.26], [0.34, 1.42], [0.3, 1.8], [0.13, 2.4], [0, 2.7]], '#ffb43e', { x, y, z, s, n: 12 }).torno([[0, 1.26], [0.2, 1.42], [0.15, 1.8], [0, 2.2]], '#fff0b4', { x, y, z: z + 0.16 * s, s, n: 10 });
}
