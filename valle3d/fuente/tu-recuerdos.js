// Los recuerdos de la mochila: cada parada deja uno. Cada región del paseo tiene seis lugares, uno de cada clase, y cada clase tiene su sitio fijo en la mochila: así siempre van ordenados. Al completar una región, sus seis se juntan
// en una cuenta de su color, en el cordón de la tapa, y los sitios quedan libres para la siguiente. Una etapa deja una cuenta de oro. Por mucho que se camine, nunca hay más de seis recuerdos y dieciocho cuentas.
// Todo va cosido a la mochila, en la misma malla: no cuesta un dibujo más.
import * as T from 'three';
import { caja, cajita, metal } from './tu-comun.js';

const { cos, PI, sin } = Math, CUERO = '#6b3a1e', ORO = '#ffce5a', CREMA = '#fff3d8', MADERA = '#b77a45';
/** El sitio de cada clase, visto por detrás: tres bajo la tapa, por fuera de las correas, y tres en la bolsa. [hacia la derecha de quien mira, alto, fondo] */
export const SITIO = { descanso: [-17.2, 34.6, 36.2], oficio: [0, 34.6, 36.2], viaje: [17.2, 34.6, 36.2], animales: [-9.7, 22.6, 39.4], cruce: [0, 22.6, 39.4], naturaleza: [9.7, 22.6, 39.4] };
/** El color de cada región: el de su cuenta y el de los recuerdos que aún no tienen dibujo propio. */
export const COLOR = { lago: '#3fa3dc', bosque: '#58a84f', cafetal: '#d2553a', talleres: '#8a6fd6', canon: '#e2954a', cerro: '#f2a8c8', costura: '#22b26e' };
/** Cuántas cuentas caben en cada vuelta del cordón, y cuántas vueltas. */
const VUELTA = 9, VUELTAS = 2, CUENTA = new T.OctahedronGeometry(1, 1);

/** Los que ya tienen su dibujo: los seis del lago y los seis de la costura. Los de la tortuga los pone tortuga/tu-recuerdos.js. */
export const PROPIO = {
  faro(m) { m.cil(1.5, 2.3, 6.4, CREMA, { y: -0.6, n: 9 }).cil(0.2, 2.1, 2.2, '#d63b32', { y: 4.4, n: 9 }).sin(() => { m.cil(2.06, 2.3, 1.5, '#d63b32', { y: -2.2, n: 9 }).cil(1.74, 1.92, 1.4, '#d63b32', { y: 0.8, n: 9 }).cil(1.3, 1.3, 1.2, '#ffe27a', { y: 2.9, n: 10 }); }); },
  molino(m) { for (let i = 0; i < 4; i++) m.en({ rz: (i * PI) / 2 + 0.4 }, () => cajita(m, 2.5, 4, 0.9, i % 2 ? CREMA : '#f3b34c', { x: 0.7, y: 2.7 })); m.cil(1.3, 1.3, 1.6, MADERA, { rx: PI / 2, z: 0.3, n: 10 }); },
  embarcadero(m) { m.en({ y: -2 }, () => { m.esfera(1, '#d9523c', { sx: 4.4, sy: 2.1, sz: 1.3, n: 9 }); cajita(m, 9, 2.2, 2.8, '#fff3d8', { y: 1.4, sx: 0.92, sy: 0.4 }); m.pon(new T.ConeGeometry(2.9, 5.6, 3).scale(1, 1, 0.3), CREMA, { x: 0.3, y: 4.7 }); }); },
  garzas(m) { m.en({ rz: -0.5 }, () => { m.esfera(1, '#ffffff', { y: 0.6, sx: 1.9, sy: 4.5, sz: 0.7, n: 9 }); m.sin(() => m.tubo([[0, -5.6, 0.3], [0, 0, 0.9], [0, 4, 0.7]], 0.32, '#8d9aa3', { n: 4, tramos: 5 }).esfera(1, '#5d6b78', { y: 3.9, z: 0.1, sx: 1.1, sy: 1.5, sz: 0.7, n: 8 })); }); },
  vado(m) { for (const [y, r, c] of [[-2.6, 3.7, '#8794a0'], [0.4, 2.8, '#b3bdc4'], [2.9, 1.9, '#d5dbdd']]) m.esfera(1, c, { y, sx: r, sy: 1.6, sz: 1.7, n: 9 }); },
  ninfas(m) { for (const a of [-1.25, 1.25, -0.65, 0.65, 0]) m.en({ y: -2.4, rz: a, z: 1 - Math.abs(a) * 0.7 }, () => m.torno([[0, 0], [1.6, 2], [1.5, 4], [0, 6.4]], a ? '#ff9ac0' : '#ffd0e0', { sz: 0.5, n: 8 })); m.esfera(1, '#4d9c58', { y: -2.9, sx: 4, sy: 0.9, sz: 1.6, n: 9 }); },
  alfiletero(m) { m.esfera(1, '#e0453a', { y: -0.8, sx: 3.9, sy: 3, sz: 2, n: 10 }); m.sin(() => { m.esfera(1, '#3f9a55', { y: 1.9, sx: 1.7, sy: 0.7, sz: 1.3, n: 8 }); for (const [x, c] of [[-1.9, '#fff3d8'], [0.3, ORO], [2.1, '#7fd0f2']]) m.tubo([[x * 0.7, 1, 0.9], [x * 1.2, 4.2, 1.2]], 0.24, '#cfd8dc', { n: 4, tramos: 1 }).esfera(0.8, c, { x: x * 1.2, y: 4.4, z: 1.2, n: 7 }); }); },
  telar(m) { cajita(m, 7.4, 6.4, 1.2, '#22808c', { y: 0.4 }); m.sin(() => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) caja(m, 2.1, 1.8, 0.4, i === j ? ORO : '#f07a5a', { x: (i - 1) * 2.2, y: 0.4 + (j - 1) * 1.9, z: 0.7 }); for (let i = 0; i < 5; i++) caja(m, 0.6, 1.8, 0.5, CREMA, { x: (i - 2) * 1.6, y: -3.7 }); }); },
  relojes(m) { metal(m, () => m.cil(4, 4, 1.4, '#fff', { rx: PI / 2, n: 13 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']); m.sin(() => { m.cil(3.1, 3.1, 0.4, CREMA, { rx: PI / 2, z: 0.75, n: 12 }); caja(m, 0.6, 2.5, 0.3, CUERO, { y: 0.9, z: 1 }); caja(m, 1.9, 0.6, 0.3, '#d63b32', { x: 0.7, z: 1 }); }); },
  gata(m) { m.esfera(3.7, '#f58fb0', { n: 10 }); m.sin(() => { for (const [rx, rz] of [[0.3, 0.6], [0.5, -0.7], [1.2, 0.2]]) m.pon(new T.TorusGeometry(3.72, 0.36, 4, 16), '#ffd0dc', { rx, rz }); m.tubo([[2.6, -2.6, 1.6], [4.4, -4, 1.4], [2.6, -5.2, 1.4]], 0.45, '#f58fb0', { n: 4, tramos: 5 }); }); },
  cierre(m) { metal(m, () => { cajita(m, 4.8, 3, 1.6, '#fff', { y: 2.4 }); m.torno([[1.4, -0.5], [2, 0], [1.4, 0.5]], '#fff', { y: 0.2, rx: PI / 2, n: 10 }); }, ['#a86c14', '#dda032', '#ffd877', '#fff4cf']); cajita(m, 3, 5.2, 1.1, '#22b26e', { y: -3 }); },
  jardin(m) { m.en({ rz: 0.45 }, () => { for (const [l, c] of [[-1, '#63b04c'], [1, '#e9f6ff']]) m.pon(new T.SphereGeometry(1, 8, 8, l < 0 ? PI / 2 : -PI / 2, PI), c, { sx: 3, sy: 4.6, sz: 1, ry: PI }); m.sin(() => m.tubo([[0, -5.8, 0.4], [0, -1, 1.1], [0, 3.6, 0.8]], 0.36, CUERO, { n: 4, tramos: 4 })); }); },
};
/** Los demás, mientras llega su región: el dibujo de su clase, del color de la región. */
const DE_CLASE = {
  descanso(m, c) { m.torno([[0, -3], [2.4, -3], [3, -1], [3.2, 2.4], [2.6, 2.5], [0, 1.6]], c, { x: -0.5, n: 10 }); m.pon(new T.TorusGeometry(1.5, 0.55, 5, 10), c, { x: 3, y: -0.2 }); m.sin(() => m.cil(2.5, 2.5, 0.3, '#6b3a1e', { x: -0.5, y: 2.1, n: 9 })); },
  oficio(m, c) { m.en({ rz: 0.6 }, () => { m.cil(0.8, 0.8, 8.4, MADERA, { y: -0.6, n: 8 }); cajita(m, 6, 2.7, 2.2, c, { y: 3.2 }); }); },
  viaje(m, c) { m.en({ rz: 0.3 }, () => { cajita(m, 7.8, 4.8, 0.9, CREMA, { }); m.sin(() => { caja(m, 7.9, 1.4, 0.5, c, { y: 1, z: 0.3 }); m.cil(0.7, 0.7, 0.4, CUERO, { x: 2.6, y: -1.1, z: 0.4, rx: PI / 2, n: 7 }); caja(m, 3.4, 0.7, 0.4, '#a08a66', { x: -1.2, y: -1.2, z: 0.4 }); }); }); },
  animales(m, c) { m.cil(4.1, 4.1, 1.1, c, { rx: PI / 2, n: 13 }); m.sin(() => { m.esfera(1, CREMA, { y: -1, z: 0.6, sx: 1.7, sy: 1.4, sz: 0.4, n: 10 }); for (const [x, y] of [[-2.1, 0.7], [-0.8, 1.9], [0.8, 1.9], [2.1, 0.7]]) m.esfera(1, CREMA, { x, y, z: 0.6, sx: 0.7, sy: 0.85, sz: 0.4, n: 7 }); }); },
  cruce(m, c) { m.tubo([[-4, -2.4, 0], [-2.2, 1, 0], [0, 2.2, 0], [2.2, 1, 0], [4, -2.4, 0]], 1, c, { n: 7, tramos: 12 }); m.sin(() => { for (const [x, y] of [[-2.4, 1.6], [0, 3], [2.4, 1.6]]) caja(m, 0.8, 2.4, 0.8, MADERA, { x, y: y + 0.6 }); }); m.tubo([[-4, -3.4, 0], [0, -2.9, 0], [4, -3.4, 0]], 0.7, '#7fc8e8', { n: 5, tramos: 4 }); },
  naturaleza(m, c) { m.en({ rz: -0.5 }, () => { m.torno([[0, -4.4], [2.3, -1.8], [2.7, 0.8], [1.5, 3.4], [0, 5]], c, { sz: 0.35, n: 9 }); m.sin(() => m.tubo([[0, -6, 0.2], [0, -1, 1], [0, 3.6, 0.6]], 0.36, CREMA, { n: 4, tramos: 4 })); }); },
};
/**
 * De la clave a la lista. La arma la app (orilla.js: `claveRecuerdos`): las cuentas, dos puntos y los recuerdos de la región donde va, cada uno `clase_lugar_región`. Por ejemplo `lago.oro:descanso_casa_bosque.oficio_aserradero_bosque`.
 * @param {string} clave
 */
export function leeRecuerdos(clave = '') {
  const [a, b] = clave.split(':'), lista = (s) => (s ? s.split('.').filter(Boolean) : []);
  return { cuentas: b === undefined ? [] : lista(a), prendidos: lista(b).map((x) => x.split('_')).filter(([c]) => SITIO[c]) };
}
const cordon = (m, en) => m.sin(() => m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), 0.4, CUERO, { n: 4, tramos: 10 }));
const cuenta = (m, c, p) => { const oro = c === 'oro', r = oro ? 2.1 : 1.75; m.pon(CUENTA, oro ? ORO : COLOR[c] ?? COLOR.lago, { x: p[0], y: p[1], z: p[2] + 0.3, sx: r, sy: r, sz: r }); };
/** A qué alto y qué fondo va el cordón, y cuánto cuelga. */
export const CORDON = { y: 48.4, z: 37.9, cae: 2 };
/** Por dónde pasa la vuelta `v` del cordón, de izquierda a derecha según `u`, de 0 a 1. */
export const enCordon = (v) => (u) => [-19 + 38 * u, CORDON.y - v * 3.7 - CORDON.cae * sin(PI * u), CORDON.z - 1.6 * (2 * u - 1) ** 4];
/** Los pone en la mochila. */
export function ponRecuerdos(m, { cuentas, prendidos }) {
  // Vistos por detrás: hacia la derecha de quien mira.
  m.en({ ry: PI }, () => {
    for (const [clase, lugar, region] of prendidos) {
      const [x, y, z] = SITIO[clase];
      m.en({ x, y, z: z + 1.2 }, () => { m.sin(() => caja(m, 1, 2.4, 0.6, CUERO, { y: 5, z: -0.7 })); m.en({ s: 0.9 }, () => (PROPIO[lugar] ?? DE_CLASE[clase])(m, COLOR[region] ?? COLOR.lago)); });
    }
    const van = cuentas.slice(-VUELTA * VUELTAS);
    for (let v = 0; v * VUELTA < van.length; v++) {
      const estas = van.slice(v * VUELTA, (v + 1) * VUELTA), en = enCordon(v);
      cordon(m, en);
      estas.forEach((c, i) => cuenta(m, c, en((i + 0.5) / VUELTA)));
    }
  });
}
/** Uno solo, para retratarlo aparte (retrato.js): un recuerdo (`descanso_faro_lago`), el cordón (`cordon_0`) o la cuenta que va en un sitio (`cuenta_oro_3`). Van por detrás del oso, como en la mochila. */
export function suelto(m, clave) {
  const [q, a, b] = clave.split('_');
  if (q === 'cordon') m.en({ ry: PI }, () => cordon(m, enCordon(Number(a))));
  else if (q === 'cuenta') m.en({ ry: PI }, () => cuenta(m, a, enCordon(Math.floor(b / VUELTA))(((b % VUELTA) + 0.5) / VUELTA)));
  else ponRecuerdos(m, leeRecuerdos(`:${clave}`));
}
