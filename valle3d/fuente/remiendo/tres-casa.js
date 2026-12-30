// (686) Lo que los tres hermanos tienen en el mundo remendado: la hombrera del rey con su manta, su tablita y el bolsillo por donde se tiran; las cobijas dobladas por las que bajan al camino; los dos bolsillos de abajo; el
// paso de cebra; y el telar, donde el pueblo remienda el mundo.
import * as T from 'three';
import { sobre } from './capa.js';
import { carrete } from './costurero.js';
import { cebra } from './sendero.js';
import { altura } from './terreno.js';
import { ALERO, almohada, boca, bolsillo, cobijas, HEBRA, hombrera, LATON, manta, tablado, tablita } from './tres-cosas.js';
import { ESCALERA, PUESTOS, TABLADO, TELAR, VADO } from './tres-lugares.js';

const { PI, cos, sin } = Math, TINTES = ['#2a8a60', '#1f7350', LATON];
export const PUERTAS = { bodega: { sitio: PUESTOS.bodega, tintes: TINTES }, postigo: { sitio: PUESTOS.postigo, lejos: true, tintes: TINTES } };

/** El telar: dos postes, el rodillo de la tela, el de arriba y la urdimbre. Contado desde el pie, de cara a `z`. */
function telar(m) {
  const { ancho: W, y: Y } = TELAR, M = ['#a8673c', '#8a5230', '#c98d4b'], A = W / 2;
  for (const l of [-1, 1]) {
    m.bloque(0.34, 4.1, 0.34, M[0], { x: l * A, y: 2.05, r: 0.05 }).bloque(0.4, 0.26, 1.7, M[1], { x: l * A, y: 0.13, r: 0.06 }).bloque(0.16, 1.1, 0.16, M[1], { x: l * A, y: 0.62, z: 0.36, rx: -0.62, r: 0.04 });
    m.esfera(0.24, LATON, { x: l * A, y: 4.2, n: 12 });
  }
  m.bloque(W + 0.7, 0.3, 0.5, M[1], { y: 3.86, r: 0.07 });
  carrete(m, '#e8612c', { y: 4, s: 0.66 });
  // Arriba, el hilo que falta; abajo, lo que ya está tejido.
  m.cil(0.2, 0.2, W - 0.2, '#f3dcb4', { y: 3.42, rz: PI / 2, n: 14 }).cil(0.27, 0.27, W - 0.2, '#7a55b0', { y: 0.52, rz: PI / 2, n: 14 });
  for (const l of [-1, 1]) for (const y of [3.42, 0.52]) m.cil(0.32, 0.32, 0.1, M[2], { x: l * (A - 0.22), y, rz: PI / 2, n: 14 });
  const C = ['#c4423a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#7a55b0', '#3d62b4', '#2a8a60'], filas = 7, col = 13, dx = (W - 0.75) / col, dy = (Y - 0.72) / filas;
  for (let j = 0; j < filas; j++) for (let i = 0; i < col; i++) { const pico = Math.abs(i - 6) + j < 6; m.caja(dx + 0.004, dy + 0.004, 0.05, pico ? (j > 2 ? '#fff6e2' : '#2a8a60') : C[(j % 2 ? 3 : 1) + ((i + j) % 7 === 0 ? 1 : 0)], { x: (i - 6) * dx, y: 0.7 + (j + 0.5) * dy }); }
  for (let i = 0; i < 35; i++) m.caja(0.028, 3.42 - Y, 0.028, i % 2 ? '#fff4de' : '#ead7ac', { x: (i / 34 - 0.5) * (W - 0.8), y: (3.42 + Y) / 2, z: i % 2 ? 0.05 : -0.05 });
  // Los ovillos que esperan turno.
  for (const [x, z, r, c] of [[0.9, 1.1, 0.36, '#3fe39a'], [1.5, 0.95, 0.28, '#7a55b0'], [1.2, 1.6, 0.25, '#f0a23a']]) m.esfera(r, c, { x, y: r, z, n: 14 }).pon(new T.TorusGeometry(r * 0.98, r * 0.09, 5, 18), c, { x, y: r, z, rx: 0.9, ry: x }).pon(new T.TorusGeometry(r * 0.98, r * 0.09, 5, 18), c, { x, y: r, z, rx: -0.5, ry: z });
  // El pedal, con su mecate.
  m.bloque(1.5, 0.12, 0.9, M[2], { x: -1.75, y: 0.12, z: 2.4, rx: 0.06, r: 0.05 }).tubo([[-1.75, 0.2, 1.95], [-1.75, 0.5, 0.9], [-1.75, 0.95, 0.2]], 0.035, HEBRA, { n: 4, tramos: 6 });
}
/** El peine, con sus dientes: baja cuando el chiquitín brinca. */
const peine = (m) => { const W = TELAR.ancho - 0.5; m.bloque(W, 0.16, 0.2, '#8a5230', { y: 0.36, r: 0.05 }).bloque(W, 0.12, 0.18, '#8a5230', { r: 0.04 }); for (let i = 0; i < 32; i++) m.caja(0.04, 0.3, 0.05, '#e9c98a', { x: (i / 31 - 0.5) * (W - 0.2), y: 0.18 }); };
/** La lanzadera, con su canilla de hilo verde. */
const lanzadera = (m) => m.torno([[0, -0.62], [0.06, -0.55], [0.17, -0.2], [0.19, 0], [0.17, 0.2], [0.06, 0.55], [0, 0.62]], '#f0a23a', { rz: PI / 2, n: 14 }).cil(0.14, 0.14, 0.5, '#3fe39a', { y: 0.1, rz: PI / 2, n: 12 });

/** (783) Una pieza de lona con orillas claras. Deja hueco para la puntada
 * bajo el doblez y se hunde en la ladera al llegar a la plaza. */
export function vado(m) {
  const a = [VADO.borde, VADO.borde + .045, VADO.dobla, 4.75, 4.82, 5.3, 6.4, 7.4, VADO.fin];
  const g = new T.BoxGeometry(1, 1, 1, 6, 1, a.length - 1), p = g.attributes.position, tintes = [];
  for (let i = 0; i < p.count; i++) {
    const k = Math.round((p.getX(i) + .5) * 6), d = a[Math.round((p.getZ(i) + .5) * (a.length - 1))];
    const l = VADO.izq(d), r = VADO.der(d), c = Math.max(l + .24, -1.65);
    const u = [l, l + .12, l + .21, c, r - .21, r - .12, r][k];
    const [x, z] = VADO.en(d, u), y = VADO.alto(d, u), cara = p.getY(i) > 0;
    const fondo = d === VADO.borde ? y - .09 : d <= 4.75 ? y - .03 : .02;
    p.setXYZ(i, x, cara ? y : fondo, z);
    tintes.push(!cara ? '#2b3b5c' : k === 1 || k === 5 ? '#7f97c0' : '#4d6896');
  }
  g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => tintes[i]);
}

/** (864) Lo que dice qué es: un parche de mezclilla que se está cosiendo a la ladera. De un lado ya va el pespunte entero; del otro va por la mitad, con la aguja puesta, y dos alfileres sostienen la punta. */
export function cosido(m) {
  const en = (d, u, alza = 0) => { const [x, z] = VADO.en(d, u); return [x, VADO.alto(d, u) + alza, z]; };
  const hebra = (a, b) => m.pegado(() => m.tubo([a, a.map((v, i) => (v + b[i]) / 2 + (i === 1 ? 0.008 : 0)), b], 0.024, HEBRA, { n: 4, tramos: 2 }));
  for (const l of [-1, 1]) for (let d = VADO.dobla + 0.2; d < (l < 0 ? 7.9 : 6.3); d += 0.42) { const u = (q) => (l < 0 ? VADO.izq(q) + 0.17 : VADO.der(q) - 0.17); hebra(en(d, u(d), 0.004), en(d + 0.26, u(d + 0.26), 0.004)); } // (868) casi a ras: por ahí pisan
  // La aguja, con su ojo y la hebra que le cuelga.
  const D = 6.45, u = VADO.der(D), A = en(D, u - 0.12, 0.05), B = en(D + 0.75, u + 0.62, 0.4), C = B.map((v, i) => v + (B[i] - A[i]) * 0.12);
  m.tubo([A, B], (t) => 0.018 + 0.03 * t, '#c9d2d8', { n: 7, tramos: 2 }).tubo([B, C], 0.05, '#aeb9bf', { n: 7, tramos: 1 });
  m.tubo([en(6.2, VADO.der(6.2) - 0.17, 0.03), en(6.5, u + 0.3, 0.02), [B[0], B[1] - 0.24, B[2]], C, [C[0] + 0.1, C[1] - 0.2, C[2] + 0.12], [C[0] + 0.18, C[1] - 0.42, C[2] + 0.3]], 0.024, HEBRA, { n: 5, tramos: 14 });
  for (const [d, v, c] of [[8.1, VADO.izq(8.1) + 0.3, '#e8612c'], [8.15, VADO.der(8.15) - 0.25, '#ffd35a']]) { const a = en(d, v, 0.06), b = en(d - 0.15, v + (v < -3 ? -0.62 : 0.62), 0.3); m.tubo([a, b], 0.022, '#c9d2d8', { n: 5, tramos: 1 }).esfera(0.11, c, { x: b[0], y: b[1], z: b[2], n: 12 }); }
}

/** Lo que no se mueve (../tres-casa.js: `casa`). */
export function casa(m, v) {
  const en = ([x, y, z, ry], f) => m.en({ x, y, z, ry }, f);
  en(PUESTOS.alero, () => hombrera(m, ALERO));
  cobijas(m, ESCALERA, (x, z) => sobre(x, z, 44));
  en(PUESTOS.trampilla, () => boca(m));
  en(PUESTOS.manta, () => manta(m, TABLADO, TABLADO.z - PUESTOS.manta[2]));
  en(PUESTOS.almohada, () => almohada(m));
  en([TABLADO.x, PUESTOS.manta[1] + 0.01 - TABLADO.baja, TABLADO.z, 0], () => tablado(m, TABLADO));
  en(PUESTOS.tablita, () => {
    tablita(m, [[-0.7, -0.62], [0.1, -0.1], [0.5, 0.3]], '#2a8a60');
    // (878) Una tabla se rajó y le cosieron un retazo por detrás: es lo que se ve desde la cumbre.
    m.en({ x: -0.1, y: 3.3, z: -0.16, rz: 0.07 }, () => {
      m.bloque(1.9, 1.35, 0.07, '#4d6896', { r: 0.03, de: 'mezclilla' });
      for (let i = 0; i < 22; i++) { const l = i % 2 ? 1 : -1, k = i >> 1, a = k < 6; m.caja(a ? 0.19 : 0.05, a ? 0.05 : 0.19, 0.03, HEBRA, a ? { x: (k - 2.5) * 0.3, y: l * 0.56, z: -0.04 } : { x: l * 0.83, y: (k - 8) * 0.25, z: -0.04 }); }
    });
  });
  for (const [cual, solo] of [['bodega', false], ['postigo', true]]) { const [x, y, z, ry] = PUESTOS[cual]; m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => bolsillo(m, v, solo))); }
  m.en({ x: TELAR.x, y: altura(TELAR.x, TELAR.z) - 0.02, z: TELAR.z }, () => telar(m));
  cebra(m);
  vado(m); cosido(m);
  return [PUESTOS.bodega, PUESTOS.postigo].map(([x, y, z, r]) => [x + cos(r) * 2.9 + sin(r) * 0.78, y + 3.3, z - sin(r) * 2.9 + cos(r) * 0.78, 2.4]);
}
/** Quienes andan con ellos a ratos y no son del pueblo: aquí, nadie. */
export const CON_ELLOS = [];
/** Lo que se mueve en el telar: la lanzadera, que va y viene, y el peine, que baja y sube. */
export function cosasDeRato(suelta) {
  const va = suelta(lanzadera), baja = suelta(peine), Y = altura(TELAR.x, TELAR.z);
  return {
    piezas: [va, baja],
    mueve(cosas) {
      const { va: u = 0, golpe = 0 } = cosas?.teje ?? {};
      va.position.set(TELAR.x + (u - 0.5) * 2 * TELAR.corre, Y + TELAR.y + 0.12 + 0.1 * sin(PI * u), TELAR.z + 0.3);
      baja.position.set(TELAR.x, Y + TELAR.y + 0.95 - 0.8 * golpe, TELAR.z + 0.02);
    },
  };
}
