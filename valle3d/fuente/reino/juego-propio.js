// (767) El juego propio del reino: espadas de madera. Puppy da la salida; el de la camisita contra el más chico y el guía contra el chiquitín, a brinquitos, y siempre les ganan los chicos. Al final las juntan en alto, los cinco.
import * as T from 'three';
import { ALCANZA, agacha, APLAUDE, bota, FILA, juego, L, posa } from './juegos-base.js';
import { pieza } from './juegos-cosas.js';
import { TOMA as V } from './gestos.js';
import { entre, pisoAbajo } from './tres-lugares.js';
import { mezcla, paso } from './util.js';

const { PI, cos, floor, sin } = Math, D = PI / 2, DURA = 58;
/** La espada en la patita: en guardia, saludando, arriba, abajo, a un lado, y en alto con los demás. La hoja sigue a la mano: cuanto más miran los dedos hacia abajo, más se inclina hacia adelante. */
const filo = (en, a, lado = 0, polo = [40, 28, 0]) => ({ en, dedos: [lado, -sin(a), cos(a)], palma: [-1, 0.1, 0], polo });
const GUARDIA = filo([27, 42, 29], 0.55), SALUDA = filo([13, 46, 31], 0), ALTO = filo([27, 66, 26], 0.75, 0, [46, 44, 2]), BAJO = filo([27, 32, 32], 1.45), MEDIO = filo([19, 46, 35], 0.95, -0.35), JUNTAS = filo([38, 77, 10], 0.12, 0, [49, 50, 0]);
/** Los dos asaltos: [cuándo empieza, cuántos golpes]. Cada golpe dura lo mismo, y los dos lo dan a la vez: por eso las hojas se cruzan en medio. */
const GOLPE = 0.95, ASALTOS = [[10, 8], [21, 9]], ACABA = 29.6, FIGURA = [ALTO, BAJO, ALTO, MEDIO, BAJO, ALTO, MEDIO, ALTO, BAJO];
const golpe = (u) => { for (const [a, n] of ASALTOS) { const i = floor((u - a) / GOLPE); if (i >= 0 && i < n) return { i, w: (u - a) / GOLPE - i, k: a }; } return null; };
const ESGRIMA = (u) => { const g = golpe(u); return g ? posa(GUARDIA, FIGURA[g.i], entre(0.12, 0.45, 0.6, 0.98, g.w)) : GUARDIA; };
/** Quién avanza: tres golpes uno, tres el otro. En metros, hacia donde mira el grande. */
const AVANCE = 0.42, VA = [1, 1, -1, -1, -1, 1, 1, -1, 0], avance = (u) => ASALTOS.reduce((s, [a, n]) => s + VA.slice(0, n).reduce((m, v, i) => m + v * AVANCE * paso(a + i * GOLPE + 0.05, a + i * GOLPE + 0.42, u), 0), 0) - ASALTOS.reduce((s, [, n], j) => s + VA.slice(0, n).reduce((m, v) => m + v * AVANCE, 0) * paso(j ? 31 : 18.6, j ? 31.5 : 19.1, u), 0);
const armado = (i) => [[ALCANZA, 0.9, 2, 0.9, 1], ...agacha(1.7), [GUARDIA, 1.6, 7.4, 1, 1], [SALUDA, 7, 9.2, 1, 1], ['prepara', 7.6, 8.8, 0.35], [ESGRIMA, 8.8, ACABA + 0.4, 1, 1], ['prepara', 9.2, 18, 0.16], ['prepara', 20.4, ACABA, 0.16], [V.abre, 9.4, 17.8, 0.5, 0], [V.abre, 20.6, ACABA, 0.5, 0], [JUNTAS, 38.6 + 0.12 * i, 44.8, 1, 1], ['cielo', 39, 44.6, 0.22], ['brinca', 41.2, 4], [GUARDIA, 44.6, 54.6, 1, 1], ...agacha(54.6), [V.sube, 55.4, DURA - 0.4, 0.8, 0]];
const GANA = [[V.sube, ACABA, 36], ['brinca', ACABA + 0.5, 6], ['baila', ACABA, 36]], PIERDE = [['prepara', ACABA + 0.1, 33.4, 0.8], ['baja', ACABA + 0.1, 33.4, 0.5], [V.panza, ACABA, 33.6, 1, 0], [GUARDIA, ACABA, 38.8, 1, 1], ['ladea', ACABA + 0.2, 33.2, 0.25], ['baila', 33.6, 37]];
const espadas = juego(DURA, {
  camisita: { anda: [[2.8, 4.6, [-4.4, 105.2]], [36.4, 38.8, [-1.35, 103.9]], [45, 47.4, [-3.49, 103.82]]], mira: [[4.2, 1.25], [18.4, 0.7], [20.4, 1.25], [31.4, 1], [38.4, 0.5], [47, -0.21]], hace: [...armado(0), ...PIERDE] },
  peque: { anda: [[2.6, 5, [-1.7, 105.2]], [34, 36, [-2.9, 106.4]], [47, 50.8, [-1.5, 105], [-1.29, 103.13]]], mira: [[4.6, -1.25], [18.4, -0.4], [20.4, -1.25], [31.6, 0], [36.4, 0.9], [50.4, -0.24]], hace: [...armado(1), ...GANA] },
  guia: { anda: [[2.6, 5.4, [3.2, 105]], [34.4, 37, [2.2, 103], [1.2, 102.8]], [46.8, 48.6, [1.29, 102.74]]], mira: [[5, 1.2], [18.4, 0.6], [20.4, 1.2], [31.4, 1], [36.6, 0], [48, -0.26]], hace: [...armado(2), ...PIERDE] },
  chiquitin: { anda: [[2.4, 5.6, [6.4, 105.2]], [33.4, 36.4, [4.4, 103.8]], [46, 48.6, [4.06, 102.6]]], mira: [[5.2, -1.2], [18.4, -0.5], [20.4, -1.2], [31.6, 0], [36, -0.6], [48.2, -0.28]], hace: [...armado(3), ...GANA] },
  peluche: { anda: [[1, 6, [-3.4, 106.9], [-0.4, 106.6], [0.7, 104.4]], [33.6, 37.4, [1.6, 107.6], [5.2, 106.6]], [45.8, 52.4, [0, 107.4], [-3.4, 106.8], [-5, 105.38]]], mira: [[5.6, 0], [12, -0.6], [15, 0.6], [22, 0.6], [25.6, -0.6], [31, 0], [37.2, -0.9], [51.6, 0.02]], hace: [[V.sube, 7.2, 9.6, 1, 1], ['brinca', 9.2, 1], ['gira', 10.6, 14, -0.4], ['gira', 14.6, 17.6, 0.4], [V.abre, 18, 20.4], [V.sube, 20.4, 21.6, 1, 0], [APLAUDE, 22, ACABA], ['baila', 22, ACABA], [V.sube, ACABA + 0.2, 33], ['brinca', ACABA + 0.5, 3], [V.sube, 38.8, 45], ['cielo', 39, 44.6, 0.22], ['brinca', 41.2, 4]] },
});
/** Cada golpe es un brinquito: uno entra y el otro se hace atrás, y quedan siempre a la misma distancia. */
const PAREJA = { camisita: 1, peque: 1, guia: 0.9, chiquitin: 0.9 };
export const PROPIO = { espadas: { ...espadas,
  hace(q, u, resto) { const H = espadas.hace(q, u, resto), g = PAREJA[q] && golpe(u); if (g && VA[g.i]) { H.brinca = bota(g.k + g.i * GOLPE, 1, u); H.prepara = 0; } return H; },
  cambia: (q, u, d) => (PAREJA[q] && u > ASALTOS[0][0] && u < 32 ? { x: d.x + PAREJA[q] * avance(u) } : null),
} };

/** De madera: la hoja redonda de la punta, la cruz y el puño, con su listón. En medidas de oso. */
const espada = (liston) => (m) => {
  const f = new T.Shape();
  f.moveTo(-3.1, 0).lineTo(-2.7, 33).quadraticCurveTo(-2.2, 38.6, 0, 40.4).quadraticCurveTo(2.2, 38.6, 2.7, 33).lineTo(3.1, 0).closePath();
  m.en({ y: 6.5 }, () => m.placa(f, 1.5, '#e8bd7c', { bisel: 0.55, z: -0.75 }).bloque(0.7, 30, 2.8, '#d3a05c', { y: 16, r: 0.3 }));
  m.bloque(15, 3, 3.6, '#a86a35', { y: 5.6, r: 1.2 }).cil(1.9, 1.9, 11.5, liston, { y: -1.2, n: 12 }).esfera(2.7, '#a86a35', { y: -7.6, n: 12 });
};
const A = new T.Vector3(), P = new T.Quaternion(), E = new T.Euler(), LISTON = { camisita: '#4fa8d8', peque: '#e0483e', guia: '#24407a', chiquitin: '#3fae6a' };
export const SUYAS = { espadas() {
  const que = Object.entries(LISTON).map(([q, c]) => Object.assign(pieza(espada(c)), { q }));
  return { que, sombra: [], mueve(u, { palma, hay }) {
    for (const o of que) {
      const [x, z, ry] = FILA[o.q], l = L[o.q], h = palma(o.q, 1, V.vara), px = x + 0.3 * l * sin(ry) - 0.12 * l, pz = z + 0.36 * l, k = paso(1.4, 2.2, u) * (1 - paso(54.4, 55.2, u));
      o.position.set(px, pisoAbajo(px, pz) + 0.03, pz).lerp(h.getWorldPosition(A), k);
      o.quaternion.setFromEuler(E.set(-D, 0, 0.9, 'YXZ')).slerp(h.getWorldQuaternion(P), k);
      o.scale.setScalar((l / 100) * mezcla(1, 1.06, k) * hay);
    }
  } };
} };
