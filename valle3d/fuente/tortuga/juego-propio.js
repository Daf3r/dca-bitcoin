// (833) El juego propio de este mapa: practicar surf en la arena. Cuatro tablas acostadas; Puppy avisa que viene la ola, se suben de un brinco y la van pasando con las rodillas dobladas y los brazos abiertos.
// A la tercera, el más chico le presta la suya a Puppy, y el que avisa es él.
import * as T from 'three';
import { actua, APLAUDE, CINCO, juego } from './juegos-base.js';
import { pieza } from './juegos-cosas.js';
import { TOMA as V } from './gestos.js';
import { pisoAbajo } from './tres-lugares.js';
import { paso, tope } from './util.js';

const { PI, abs, max, sin } = Math, DURA = 57;
/** Las tablas: dónde, cuánto miden y sus dos colores. Los altos, atrás. De quién es cada una; la del más chico, después es la de Puppy. */
const TABLAS = [[-0.6, 104.2, 2.75, '#ff8a6b', '#3fc4b4'], [1.95, 107, 2.1, '#3fc4b4', '#ffd76a'], [4.4, 104.35, 3.3, '#2f7fc0', '#ffd76a'], [7.0, 106.8, 2.4, '#ffc24a', '#e0524a']], ALTO = 0.19;
const DE = { camisita: 0, peque: 1, guia: 2, chiquitin: 3, peluche: 1 };
/** Cuándo se sube cada uno, y cuándo se baja. De un brinco: para adelante, siempre. */
const SUBE = { camisita: 6.7, peque: 6.9, guia: 7.1, chiquitin: 7.3, peluche: 36.6 }, BAJA = { peque: 31.6, camisita: 50.2, peluche: 49.6, guia: 50.0, chiquitin: 49.8 }, VUELO = 0.47, SALTO = 0.62, LEJOS = 0.98;
/** Las olas: [cuándo empieza, cuándo acaba, cuánto los mece] y las crestas, que se brincan. La ola viene de donde está quien avisa y pasa por cada tabla a su tiempo. */
const OLAS = [[8.6, 16, 0.75], [20.6, 29, 1], [39.4, 47, 1]], CRESTAS = [24.2, 27.2, 42, 44.6], llega = (x) => (x + 1) * 0.14;
const pos = (q, k = 0) => { const [x, z] = TABLAS[DE[q]]; return [x, z + k * LEJOS]; };
/** En qué va su brinco, de 0 a 1. */
const enSalto = (q, u) => { const x = pos(q)[0]; for (const t of [SUBE[q], BAJA[q], ...CRESTAS.filter((c) => c > SUBE[q] && c < BAJA[q]).map((c) => c + llega(x))]) if (u >= t && u < t + SALTO) return (u - t) / SALTO; return 0; };
const encima = (q, u) => paso(SUBE[q] + 0.12, SUBE[q] + VUELO, u) * (1 - paso(BAJA[q] + 0.12, BAJA[q] + VUELO, u));

/** Puppy hace la ola con los brazos: sube uno mientras baja el otro. */
const OLEA = (u, i) => [V.abre, V.sube, 0.5 + 0.5 * sin(u * 2.4 + i * PI)];
/** Cuánto alzan los brazos al brincar la cresta. */
const cresta = (u, x) => max(...CRESTAS.map((c) => { const w = u - c - llega(x); return paso(-0.4, 0.15, w) * (1 - paso(0.6, 1.3, w)); }));
/** Sobre la tabla: rodillas dobladas, brazos de alas, y el cuerpo se va de un lado a otro con la ola. */
function surfea(q, u) {
  const x = pos(q)[0], i = CINCO.indexOf(q), mio = OLAS.filter(([a, b]) => a > SUBE[q] && b < BAJA[q] + 1), l = [[V.sube, SUBE[q] - 1, SUBE[q] + 0.5, 0.8, i % 2], ['prepara', SUBE[q] - 1.1, SUBE[q] + 0.1, 0.7]];
  for (const [a, b, n] of mio) l.push([(v, j) => [V.alas, V.sube, max(0.16 + 0.16 * sin(v * 2.1 - x * 0.35 + j * PI), 0.92 * cresta(v, x))], a, b + 0.5], ['prepara', a, b, 0.42 * n], ['baja', a, b, 0.16 * n]);
  const H = actua(u, l);
  for (const [a, b, n] of mio) { const k = n * paso(a, a + 1, u) * (1 - paso(b - 0.6, b + 0.4, u)), f = u * 2.1 - x * 0.35; H.mece = (H.mece ?? 0) + 1.1 * k * sin(f); H.ladea = (H.ladea ?? 0) - 0.09 * k * sin(f - 0.5); H.gira = (H.gira ?? 0) + 0.16 * k * sin(f * 0.5); }
  return H;
}
const suma = (H, u, l) => { const G = actua(u, l); for (const k in G) if (k === 'manos') H.manos = H.manos.map((m, i) => m ?? G.manos[i]); else if (typeof G[k] === 'number') H[k] = k === 'cola' ? 1 : (H[k] ?? 0) + G[k]; return H; };
/** Entre ola y ola se aplauden; y al final, todos con los brazos arriba. */
const CELEBRA = [[APLAUDE, 17, 19.6], ['baila', 17, 19.6], [V.sube, 47.7, 49.4], ['baila', 47.7, 49.4], [APLAUDE, 55.4, DURA - 0.2]];
const AVISA = (a) => [[V.sube, a, a + 1.7], ['brinca', a + 0.2, 2]], RISA = [[V.panza, 29.6, 31], ['mece', 29.6, 31, 0.3]];
/** Lo que hace cada uno además de surfear. */
const HACE = {
  camisita: [...CELEBRA, ...RISA],
  peque: [...CELEBRA.filter(([, a]) => a < 20 || a > 47), ...AVISA(37.4), [OLEA, 39.6, 46.8]],
  guia: [...CELEBRA, ...RISA],
  chiquitin: [...CELEBRA, ...RISA],
  peluche: [...AVISA(4.9), [OLEA, 8.8, 15.8], ...AVISA(19.6), [OLEA, 21.4, 28.8], [APLAUDE, 17, 19.2], ['baila', 17, 19.2], ...RISA, [V.sube, 47.7, 49.4], ['baila', 47.7, 49.4]],
};
const surf = juego(DURA, {
  camisita: { anda: [[1.6, 4.6, [-2.4, 102.9], pos('camisita', -1)], [SUBE.camisita, SUBE.camisita + VUELO, pos('camisita')], [BAJA.camisita, BAJA.camisita + VUELO, pos('camisita', 1)], [51.6, 54.4, [-2.6, 105.5], [-3.6, 104.7], [-3.49, 103.82]]], mira: [[4.2, 0], [54, -0.21]] },
  peque: { anda: [[0.9, 4.4, [1.1, 104.4], pos('peque', -1)], [SUBE.peque, SUBE.peque + VUELO, pos('peque')], [BAJA.peque, BAJA.peque + VUELO, pos('peque', 1)], [32.6, 36, [-0.6, 107.9], [-3, 107.4], [-4.3, 106.1]], [50.2, 53.2, [-4, 104.8], [-3, 103], [-1.29, 103.13]]], mira: [[4, 0], [35.6, 0.95], [52.8, -0.24]] },
  guia: { anda: [[1.2, 4, [3, 102.9], pos('guia', -1)], [SUBE.guia, SUBE.guia + VUELO, pos('guia')], [BAJA.guia, BAJA.guia + VUELO, pos('guia', 1)], [51, 54.4, [2.4, 105.4], [1.7, 104.2], [1.29, 102.74]]], mira: [[3.6, 0], [54, -0.26]] },
  chiquitin: { anda: [[0.8, 4.2, [6.6, 102.9], [7, 104.6], pos('chiquitin', -1)], [SUBE.chiquitin, SUBE.chiquitin + VUELO, pos('chiquitin')], [BAJA.chiquitin, BAJA.chiquitin + VUELO, pos('chiquitin', 1)], [50.6, 55, [9, 107], [8.6, 104.8], [6.8, 102.9], [4.06, 102.6]]], mira: [[3.8, 0], [54.6, -0.28]] },
  peluche: { anda: [[1.4, 3.4, [-4.3, 106.1]], [33, 36, [-2.8, 106.2], [-0.2, 106.1], pos('peluche', -1)], [SUBE.peluche, SUBE.peluche + VUELO, pos('peluche')], [BAJA.peluche, BAJA.peluche + VUELO, pos('peluche', 1)], [51, 55, [-0.8, 107.9], [-4, 107.2], [-5, 105.38]]], mira: [[3, 0.95], [35.7, 0], [54.6, 0.02]] },
});
export const PROPIO = { surf: { ...surf,
  hace(q, u, resto) { if (u < 0 || u >= DURA) return surf.hace(q, u, resto); const H = suma(surfea(q, u), u, HACE[q]), b = enSalto(q, u); if (b) { H.brinca = b; H.prepara = (H.prepara ?? 0) * max(1 - paso(0, 0.2, b), paso(0.8, 1, b)); } return H; },
  /** En el aire no da pasos; encima de la tabla, las patas van en la tabla. */
  cambia(q, u, d) { const b = enSalto(q, u), en = encima(q, u), cerca = [SUBE[q], BAJA[q]].some((t) => u > t - 0.15 && u < t + SALTO + 0.1); if (!cerca && !en) return null; const vuela = sin(PI * tope(b / 0.76)) ** 2; return { anda: 0, y: pisoAbajo(d.x, d.z) + ALTO * en + 0.17 * vuela }; },
} };

/** Una tabla acostada en su montoncito de arena: la cubierta apenas combada, la nariz que sube, el alma, dos franjas y el canto claro. `largo` va en x. */
const tabla = ([, , largo, a, b]) => (m) => {
  const N = 26, K = 8, ancho = (u) => 0.2 * largo * sin(PI * (0.035 + 0.93 * u)) ** 0.55, sube = (u) => 0.22 * max(0, (u - 0.74) / 0.26) ** 2, malla = (filas, cols, f, voltea) => {
    const p = [], c = [], ix = [], t = new T.Color();
    for (let i = 0; i <= filas; i++) for (let j = 0; j <= cols; j++) { const [x, y, z, col] = f(i / filas, (j / cols) * 2 - 1); p.push(x, y, z); t.set(col); c.push(t.r, t.g, t.b); }
    for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const o = i * (cols + 1) + j, q = o + cols + 1; ix.push(...(voltea ? [o, o + 1, q, o + 1, q + 1, q] : [o, q, o + 1, o + 1, q, q + 1])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(c)];
  };
  const tono = (u, s) => (abs(s) < 0.1 ? '#fff6e6' : (u > 0.16 && u < 0.23) || u > 0.84 ? b : a), pon = (g) => m.pon(...g);
  pon(malla(N, K, (u, s) => [(u - 0.5) * largo, ALTO + sube(u) - 0.035 * s * s, -s * ancho(u), tono(u, s)]));
  pon(malla(N, 4, (u, s) => [(u - 0.5) * largo, 0.06 + sube(u) + 0.04 * s * s, -s * ancho(u), '#e6cfa6'], true));
  for (const l of [-1, 1]) pon(malla(N, 2, (u, s) => [(u - 0.5) * largo, 0.1275 + 0.0275 * s + sube(u), l * (ancho(u) + 0.025 * (1 - s * s)), '#fff6e6'], l < 0));
  for (const x of [-0.24, 0.2]) m.esfera(0.5, '#ecd09a', { x: x * largo, y: -0.02, sx: 0.36 * largo, sy: 0.3, sz: 0.34 * largo, n: 18 });
};
export const SUYAS = { surf() {
  const que = TABLAS.map((t) => { const o = pieza(tabla(t)); o.position.set(t[0], pisoAbajo(t[0], t[1]), t[1]); o.rotation.y = 0.05 * sin(t[0] * 3); return o; });
  return { que, sombra: [], mueve(_u, { hay }) { for (const o of que) o.scale.setScalar(hay); } };
} };
