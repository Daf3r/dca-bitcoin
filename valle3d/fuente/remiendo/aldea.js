// (662) El pueblo del mundo remendado: un barrio de cada mundo alrededor de la plaza de siempre. Nadie se muda y no falta ningún lugar; las casas están en casas.js. Toma el lugar de ../aldea.js, y de
// ella saca lo que aquí solo cambia de color: el techo de teja, verde; los colores de lo demás, en tintes.js.
import * as T from 'three';
import * as teja from '../aldea.js';
import { casaDeAdobe, casaDelPuerto, casaDeNieve, casaDeRama, torreDeCiudad } from './casas.js';
import { casa as casaDePizarra } from './pizarra.js';
import { follaje, PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { traduce, viste } from './tinta.js';
import { mezcla, semilla } from './util.js';

export { baranda, chimeneaDe, cocheDeBomberos, cuerpo, EMPINA, faldon, ojo, portal } from '../aldea.js';
const VERDES = ['#2a7a58', '#236b4c', '#338a66', '#1d5c41', '#3d9a74'], MORADAS = ['#5b4aa8', '#6d5abb', '#4c3d92', '#7a68c8', '#54439c'], HILO = '#7dffc0';
/** De qué mundo es cada casa, por su semilla. La fila de atrás se ve por encima de la de adelante: ahí van las altas. */
const BARRIO = { 2: casaDeAdobe, 3: casaDelPuerto, 5: casaDelPuerto, 6: casaDeNieve, 7: torreDeCiudad, 8: torreDeCiudad, 9: casaDeRama, 11: casaDeAdobe, 13: casaDeRama, 14: casaDeNieve };

/** Lo que se ponga dentro de `f` toma, además del color que ya le toque, el de `de`. */
const conColor = (m, de, f) => { const antes = m.tinte, t = traduce((c) => de[c] ?? c); m.tinte = antes ? (c) => antes(t(c)) : t; f(); m.tinte = antes; };
/** El tejado de siempre, de teja verde con la orilla dorada; el de la escuela (semilla 57), morado. */
export function tejado(m, w, d, alto, o = {}) {
  const lila = o.semi === 57;
  conColor(m, { '#8c4a33': lila ? '#3c2f78' : '#3b5a4b' }, () => teja.tejado(m, w, d, alto, { ...o, tonos: lila ? MORADAS : (o.tonos ?? VERDES), orilla: lila ? '#3c2f78' : (o.orilla ?? '#e9b95a') }));
}
export const casa = (m, v, o) => (BARRIO[o.semi] ?? casaDePizarra)(m, v, { ...o, extra: o.extra && ((q) => viste('letreros', [m], () => o.extra(q))) });
export const remate = (m, R, F) => { conColor(m, { '#e8894c': '#2a8a60', '#c4602f': '#e9b95a' }, () => teja.remate(m, R, F)); return 0; };
/** El techo del kiosco, de gajos: uno de cada mundo, entre crema y crema. */
const GAJOS = ['#2a8a60', '#3d62b4', '#e2735a', '#7a55b0', '#3fa9a5', '#e9b95a', '#4a4048', '#5d8a3a'];
export const KIOSCO = { ...teja.KIOSCO, gajo: (i) => (i % 2 ? '#f3e2bd' : GAJOS[i / 2]) };

/** Las casas de la plaza, cosidas unas con otras: puntadas de cuerda gruesa de techo a techo, por encima de quien pasa, y el hilo de luz que las aprieta. */
function cosidas(m, v) {
  for (const [x, z, y0, y1, w] of [[-29.15, 93.2, 3.15, 5.6, 1.5], [-22.5, 92.6, 3.1, 5.4, 1.45], [-37.4, 93, 3.3, 5.2, 1.6]]) {
    for (let i = 0; i < 4; i++) { const y = mezcla(y0, y1, i / 3); m.tubo([[x - w, y - 0.28, z - 0.25], [x - w * 0.6, y - 0.12, z + 0.12], [x + w * 0.6, y + 0.24, z + 0.12], [x + w, y + 0.36, z - 0.25]], 0.13, i % 2 ? '#e8d3a2' : '#d9bf88', { n: 6, tramos: 8 }); }
    v.tubo(Array.from({ length: 7 }, (_, i) => [x + (i % 2 ? 0.12 : -0.12), mezcla(y0 - 0.5, y1 + 0.5, i / 6), z - 0.05]), 0.07, HILO, { n: 5, tramos: 12 });
  }
}
/** Las capitas de los oseznos, tendidas en el patio de la escuela. */
function capitas(m) {
  const A = [20.2, 84.4], B = [26.4, 81.2], ya = altura(...A), yb = altura(...B), hacia = Math.atan2(A[1] - B[1], B[0] - A[0]), en = (t) => [mezcla(A[0], B[0], t), mezcla(ya, yb, t) + 2.3 - 1.2 * t * (1 - t), mezcla(A[1], B[1], t)];
  for (const [[x, z], y] of [[A, ya], [B, yb]]) m.cil(0.09, 0.07, 2.5, '#8a5f3a', { x, y: y + 1.2, z, n: 6 });
  m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), 0.03, '#f3e2bd', { n: 4, tramos: 10 });
  const capa = new T.Shape([[-0.22, 0], [0.22, 0], [0.46, -1.02], [0.16, -0.92], [-0.14, -1.06], [-0.46, -0.96]].map((q) => new T.Vector2(...q)));
  ['#c4423a', '#2a8a60', '#3d62b4', '#e9b95a', '#7a55b0'].forEach((c, i) => { const [x, y, z] = en((i + 0.8) / 5.6); m.placa(capa, 0.05, c, { x, y, z, ry: hacia }); });
}
/** (666) Una rama más de la ceiba, hacia la plaza: de ella cuelga quien trepa cuando el cartero le alcanza una carta (guiones-diez.js: `RAMA`). Sin ella, su hilo salía del aire. */
function ramaAlta(m, hojas) {
  m.tubo([[-38.8, PISO + 4.5, 91.7], [-37.8, PISO + 6.2, 93.4], [-36.6, PISO + 7.2, 95.6], [-35.5, PISO + 7.5, 97.4]], (t) => 0.38 - 0.24 * t, '#8f7760', { n: 8, tramos: 12 });
  for (const [x, y, z, r, s] of [[-35.5, 7.7, 97.5, 0.95, 1], [-36.3, 7.9, 96.3, 1.15, 2], [-34.9, 7.9, 96.7, 0.8, 3], [-37.2, 8.1, 95, 1.3, 4]]) follaje(hojas, x, PISO + y, z, r, ['#3d7f3f', '#7fb552'], s);
}
export const adornaPlaza = (m, v, _hal, hojas) => { cosidas(m, v); capitas(m); ramaAlta(m, hojas); }, adornaEscuela = (_m, _W, _D) => {};

/** Piedra y pizarra del reino: el cuartel, su torre y el palomar (669). */
export const PIEDRA = ['#c9c2b0', '#b9b1a0', '#d6cfbd', '#aba392'], PIZARRA = ['#3f5f94', '#4a6da6', '#36527f', '#5479b2'];
/** Los sillares que se ven en las esquinas. */
export function esquinas(m, { w, d, h }, tonos, az) { for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < h / 0.52; i++) m.bloque(i % 2 ? 0.7 : 0.46, 0.46, i % 2 ? 0.46 : 0.7, tonos[Math.floor(az() * tonos.length)], { x: a * (w / 2 - (i % 2 ? 0.2 : 0.09)), y: 0.26 + i * 0.52, z: b * (d / 2 - (i % 2 ? 0.09 : 0.2)), r: 0.06 }); }
/** (669) La torre del cuartel, hasta la altura `y`: de piedra, con su pendón rojo; y su punta de pizarra. */
export function torreDeVigia(m, y) {
  const crema = '#fff4de', forma = (l) => new T.Shape(l.map((q) => new T.Vector2(...q)));
  m.caja(2.1, y + 1.5, 2.1, PIEDRA[1], { y: (y - 1.5) / 2 });
  esquinas(m, { w: 2.1, d: 2.1, h: y - 0.2 }, PIEDRA, semilla(77));
  m.placa(forma([[-0.42, 0], [0.42, 0], [0.42, -1.5], [0, -1.95], [-0.42, -1.5]]), 0.05, '#d9402f', { y: 5.4, z: 1.1 }).placa(forma([[-0.42, 0], [0.42, 0], [0.42, -0.2], [-0.42, -0.2]]), 0.08, '#ffc94d', { y: 5.5, z: 1.1 });
  m.bloque(2.4, 0.3, 2.4, crema, { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, crema, { y: 5.7, r: 0.06 });
}
export const puntaDeVigia = (m) => m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#3f5f94', { y: 10.5, ry: Math.PI / 4 });
