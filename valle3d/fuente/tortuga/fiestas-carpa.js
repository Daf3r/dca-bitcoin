// (847) Lo que se arma de noche en la tortuga: la carpa de velas del circo, la vela del cine, la hoguera de madera de mar y su leña. Va en su archivo, que se pide solo cuando hay función, cine o fogata.
// Mide y va donde lo del valle. En metros, con el piso en y = 0 y el frente hacia +z.
import * as T from 'three';
import { suelo as deLaPlaza } from './camina.js';
import { halos } from './camino.js';
import { ALERO, focos as focosDe, LONA, MASTIL, PISTA, PUNTA, R, RA, RB, RP, YL, YP } from './circo-piezas.js';
import { arma, enCapa } from './enseres.js';
import { fuego } from './enseres-ano.js';
import { deTela } from './fiestas-flores.js';
import { ARO, boya, CREMA } from './fiestas-util.js';
import { pavesas } from './fogata-piezas.js';
import { U } from './materiales.js';
import { caracola, manta, MAR, soga, tinta, tronco } from './piezas-mar.js';
import { conchita } from './plaza-mar.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, semilla } from './util.js';

const { abs, atan2, cos, floor, max, min, PI, sin } = Math;
const concha = (m, c, o) => m.es('concha', () => m.pon(...conchita(c), o)), piedra = (m, r, c, o) => m.es('piedra', () => m.pon(new T.IcosahedronGeometry(r, 2), c, { sy: 0.7, ...o }));
const CORALINA = ['#d9ac90', '#ecd6bc'];
/** Un ancla parada en la arena, con su argolla y el montoncito que la sostiene. */
function ancla(m, x, y, z, ry, s = 0.62) {
  m.en({ x, y, z, ry, s, rz: 0.12 }, () => m.es('metal', () => {
    const c = '#4b6472';
    m.cil(0.06, 0.07, 1.3, c, { y: 0.55, n: 8 }).pon(new T.TorusGeometry(0.15, 0.045, 6, 14), c, { y: 1.3 }).bloque(0.7, 0.09, 0.09, tinta(c, 1.15), { y: 0.98, r: 0.03 });
    m.tubo([[-0.62, 0.34, 0], [-0.4, 0.02, 0], [0, -0.1, 0], [0.4, 0.02, 0], [0.62, 0.34, 0]], 0.075, c, { n: 7, tramos: 14 });
    for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.15, 0.3, 4), c, { x: l * 0.64, y: 0.42, rz: l * -0.35, sz: 0.5 });
  }));
  m.es('arena', () => m.esfera(0.34 * s, '#ead6ac', { x, y: y - 0.03, z, sy: 0.4, n: 12 }));
}

// ── El circo ──
/** Dónde va cada ancla: [hacia dónde queda, x, y, z]. Al frente no hay: por ahí se entra. */
const anclas = () => { const [X, Z] = LONA, L = []; for (let i = 0; i < 8; i++) { const a = 0.39 + (i / 8) * ARO, x = X + sin(a) * (R + 1.55), z = Z + cos(a) * (R + 1.55); if (cos(a) <= 0.8) L.push([a, x, altura(x, z), z]); } return L; };
/** Un punto del techo: `a`, hacia dónde; `t`, de la punta (0) al alero (1); `h`, cuánto se hunde. */
const enTecho = (a, t, h = 0) => { const r = mezcla(0.26, R, t); return [sin(a) * r, ALERO + (PUNTA - ALERO) * (1 - t) ** 1.5 - h, cos(a) * r]; };
/** La carpa: doce velas de lancha cosidas. Cada una con sus paños, sus cabos de rizo, algún remiendo y su boya en la punta. La app la estira mientras sube. */
export function lona() {
  const [X, Z] = LONA, t = new Modelo('circo'), m = new Modelo('circo'), v = new Modelo(), hal = [], N = 12, C = [MAR.cal, MAR.coral, MAR.cal, MAR.poza], az = semilla(17), frente = (a) => abs(((a + PI) % ARO) - PI);
  // Las filas de la vela: cerca de cada costura hay tres muy juntas, y la de en medio es la puntada.
  const F = [0, 0.1, 0.2, 0.3, 0.355, 0.363, 0.371, 0.45, 0.55, 0.655, 0.663, 0.671, 0.76, 0.86, 0.93, 1], PUNTADA = [5, 10];
  t.hueso = 0.22;
  t.es('tela', () => {
    for (let g = 0; g < N; g++) {
      const a0 = (g / N) * ARO, a1 = ((g + 1) / N) * ARO, med = (a0 + a1) / 2, c = C[g % 4], otro = C[(g + 1) % 4], uso = Array.from({ length: 4 }, () => 0.94 + 0.09 * az());
      // El sol y la sal la gastaron: cada paño quedó de un tono, y la orilla de abajo, más tostada.
      t.pon(...manta(F.length - 1, 8, (i, j) => { const u = j / 8, k = F[i], paño = uso[k < 0.363 ? 0 : k < 0.663 ? 1 : 2]; return [...enTecho(mezcla(a0, a1, u), k, 0.22 * sin(PI * u) * sin(PI * min(1, k * 1.05)) - (PUNTADA.includes(i) ? 0.02 : 0)), tinta(c, (PUNTADA.includes(i) ? 0.74 : paño) * (1 - 0.1 * max(0, k - 0.8) * 5 * abs(u - 0.5)) * (j % 8 ? 1 : 0.86))]; }));
      // El alero: un pico de vela por gajo, de los colores cambiados y con su ribete.
      t.pon(...manta(4, 10, (i, j) => { const u = j / 10, a = mezcla(a0, a1, u), k = [0, 0.4, 0.84, 0.85, 1][i], r = R + 0.03 + 0.1 * k; return [sin(a) * r, ALERO + 0.03 - k * (0.12 + 0.52 * sin(PI * u)), cos(a) * r, i > 2 ? MAR.miel : tinta(otro, 1 - 0.08 * k)]; }));
      // La pared, con sus pliegues, abierta al frente.
      if (frente(med) > 0.62) t.pon(...manta(5, 12, (i, j) => { const u = j / 12, k = i / 5, a = mezcla(a0, a1, u), r = R - 0.14 + 0.07 * sin(u * PI * 6 + g) * k; return [sin(a) * r, mezcla(ALERO, -0.34, k), cos(a) * r, tinta(c === MAR.cal ? '#f0dfc0' : c, (j % 4 === 2 ? 0.86 : 1) * (1 - 0.16 * max(0, k - 0.7) * 3.3))]; }));
    }
    // Las cortinas de la entrada, recogidas con un cabo.
    for (const s of [-1, 1]) t.pon(...manta(11, 14, (i, j) => { const k = i / 11, u = j / 14, ancho = mezcla(1.75, 0.34, sin(PI * min(1, k * 1.35) * 0.5) ** 1.5) * (k > 0.72 ? 1 + (k - 0.72) * 1.4 : 1), a = 0.5 - (u * ancho) / R, r = R - 0.02 + 0.075 * sin(u * PI * 6); return [s * sin(a) * r, mezcla(ALERO - 0.05, 0, k), cos(a) * r, i === 9 ? MAR.miel : i === 10 ? CREMA : tinta(MAR.carey, 0.9 + 0.14 * (0.5 + 0.5 * sin(u * PI * 6)))]; }));
  });
  for (let g = 0; g < N; g++) {
    const a0 = (g / N) * ARO, med = a0 + ARO / N / 2;
    // La relinga: la soga que va de la punta al alero en cada costura.
    m.es('soga', () => m.tubo(Array.from({ length: 8 }, (_, i) => { const p = enTecho(a0, i / 7); p[1] += 0.03; return p; }), 0.045, MAR.soga, { n: 6, tramos: 14, tapas: false }));
    boya(m, sin(med) * (R + 0.16), ALERO - 0.76, cos(med) * (R + 0.16), 0.15, g % 2 ? MAR.coral : MAR.miel, CREMA, 10);
    // Los cabos de rizo: con ellos se recoge la vela cuando sopla. Cuelgan en fila de la puntada de abajo.
    m.es('soga', () => { for (let i = 1; i < 6; i++) { const u = i / 6, a = mezcla(a0, a0 + ARO / N, u), p = enTecho(a, 0.663, 0.22 * sin(PI * u) * sin(PI * 0.696)), q = enTecho(a + 0.02 * (i - 3), 0.735, 0.22 * sin(PI * u) * sin(PI * 0.77) - 0.03); m.tubo([[p[0] * 1.01, p[1] + 0.02, p[2] * 1.01], q], 0.017, MAR.soga2, { n: 4, tramos: 1 }); } });
    const x = sin(a0) * (R + 0.14), z = cos(a0) * (R + 0.14);
    v.esfera(0.12, [MAR.miel, '#ff9d8c', '#8fe0d0'][g % 3], { x, y: ALERO + 0.1, z, sy: 1.2, n: 9 }); hal.push([x, ALERO + 0.1, z, 0.95]);
  }
  // Los remiendos: siguen la comba de la vela, con sus puntadas alrededor.
  for (const [g, u0, k0, c, gira] of [[0, 0.5, 0.79, MAR.poza, 0.14], [10, 0.42, 0.53, MAR.miel, -0.12], [11, 0.55, 0.47, MAR.coral, 0.08], [2, 0.5, 0.79, MAR.miel, 0.2], [6, 0.45, 0.55, MAR.coral, -0.1]]) {
    const ancho = 0.6 / ((ARO / N) * mezcla(0.26, R, k0)), en = (a, b, sube) => { const x = a * cos(gira) - b * sin(gira), y = a * sin(gira) + b * cos(gira), u = u0 + x * ancho, k = k0 + y * 0.1, p = enTecho(((g + u) / N) * ARO, k, 0.22 * sin(PI * u) * sin(PI * min(1, k * 1.05)) - sube), r = 1 + sube / 6; return [p[0] * r, p[1], p[2] * r]; };
    m.es('tela', () => m.pon(...manta(3, 3, (i, j) => [...en(j / 3 - 0.5, i / 3 - 0.5, 0.05), tinta(c, i % 3 && j % 3 ? 1 : 0.88)])));
    m.es('soga', () => { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const q = (i - 2) * 0.2; m.tubo([en(q, s * 0.4, 0.07), en(q, s * 0.6, 0.06)], 0.02, CREMA, { n: 4, tramos: 1 }).tubo([en(s * 0.4, q, 0.07), en(s * 0.6, q, 0.06)], 0.02, CREMA, { n: 4, tramos: 1 }); } });
  }
  // Los vientos: cada soga va del alero a su ancla.
  for (const [a, x, y, z] of anclas()) m.es('soga', () => m.tubo([[x - X - sin(a) * 0.1, y - YL + 0.78, z - Z - cos(a) * 0.1], [sin(a) * R, ALERO, cos(a) * R]], 0.028, MAR.soga, { n: 5, tramos: 1, tapas: false }));
  // El cabo que recoge cada cortina, y la argolla de la punta.
  for (const s of [-1, 1]) m.es('soga', () => m.pon(new T.TorusGeometry(0.2, 0.05, 6, 16), MAR.soga, { x: s * 1.9, y: 0.72, z: R - 0.44, rx: PI / 2 }));
  m.es('soga', () => m.torno([[0.24, -0.16], [0.34, -0.06], [0.3, 0.04], [0.33, 0.12], [0.2, 0.2]], MAR.soga, { y: PUNTA, n: 14 }));
  const o = deTela(t), G = arma(m);
  o.castShadow = true;
  G.add(o, focosDe(v), halos(hal, '#ffb45a', 0.42));
  return G;
}
const LETRAS = {
  C: [[[0.17, 0.2], [0.02, 0.29], [-0.15, 0.2], [-0.2, 0], [-0.15, -0.2], [0.02, -0.29], [0.17, -0.2]]], I: [[[0, 0.28], [0, 0], [0, -0.28]]],
  R: [[[-0.16, -0.28], [-0.16, 0], [-0.16, 0.28]], [[-0.16, 0.27], [0.08, 0.25], [0.16, 0.13], [0.07, 0.01], [-0.14, 0]], [[-0.02, 0], [0.08, -0.14], [0.17, -0.28]]],
  O: [[[0, 0.29], [-0.17, 0.2], [-0.21, 0], [-0.17, -0.2], [0, -0.29], [0.17, -0.2], [0.21, 0], [0.17, 0.2], [0, 0.29]]],
};
/** El rótulo: tres tablas que trajo el mar, dos conchas y la palabra escrita con soga. */
export function rotulo() {
  const m = new Modelo('circo');
  m.es('salitre', () => { for (let i = 0; i < 3; i++) m.bloque(2.9 - (i % 2) * 0.16, 0.29, 0.12, [MAR.carey2, MAR.carey, MAR.carey2][i], { x: 0.03 * (i - 1), y: (1 - i) * 0.3, r: 0.045 }); });
  for (const s of [-1, 1]) { concha(m, MAR.coral, { x: s * 1.72, y: -0.4, z: 0.04, s: 0.8, rz: -s * 0.3 }); m.es('metal', () => { for (const y of [-0.3, 0.3]) m.esfera(0.035, '#8b9aa3', { x: s * 1.28, y, z: 0.06, n: 7 }); }); }
  m.es('soga', () => [...'CIRCO'].forEach((q, i) => LETRAS[q].forEach((l) => m.tubo(l.map(([x, y]) => [(i - 2) * 0.46 + x, y, 0.12]), 0.07, i % 2 ? MAR.miel : MAR.cal, { n: 7, tramos: l.length * 3 }))));
  // Cuelga de dos cabos, del techo.
  m.es('soga', () => { for (const s of [-1, 1]) m.tubo([[s * 1.0, 0.44, 0], [s * 0.38, 1.12, -1.44]], 0.03, MAR.soga, { n: 5, tramos: 1 }); });
  const G = arma(m);
  G.position.set(0, ALERO + 2.75, 2.1); // bien arriba de la entrada: más abajo lo tapaban los sombreros de quienes actúan
  G.rotation.x = -0.16;
  G.scale.setScalar(0.84);
  return enCapa(G);
}
/** Lo que no sube con la carpa: el mástil con su canasta de vigía, los vientos con anclas, la pista de arena y la sarta de luces entre dos remos. */
export function armazon() {
  const m = new Modelo(), v = new Modelo(), hal = [], t = new Modelo(), [X, Z] = LONA, [px, pz] = PISTA, y0 = YL;
  m.en({ x: X, y: y0, z: Z }, () => {
    m.es('palo', () => m.cil(0.13, 0.18, MASTIL + 0.6, MAR.tronco3, { y: MASTIL / 2 - 0.1, n: 12 }));
    // La canasta de vigía, de mimbre, colgada con cuatro cabos.
    m.es('mimbre', () => m.torno([[0, 0], [0.3, 0], [0.4, 0.2], [0.44, 0.4], [0.37, 0.41], [0.33, 0.2], [0, 0.08]], (_x, y) => (floor(y * 14) % 2 ? MAR.palma : MAR.palma3), { y: MASTIL - 0.66, n: 20 }));
    boya(m, 0, MASTIL + 0.3, 0, 0.2, MAR.coral, CREMA, 14);
  });
  // El gallardete, a favor de la brisa.
  t.hueso = 0.5;
  t.es('tela', () => t.pon(...manta(2, 9, (i, j) => { const u = j / 9; return [X + 0.12 + u * 1.7, y0 + MASTIL + 0.12 - (0.84 * i) / 2 * (1 - u) - 0.42 * u, Z + 0.06 * sin(u * 5), j > 3 && j < 6 ? CREMA : MAR.coral]; })));
  // Las anclas, que quedan clavadas desde antes; la soga de cada una sube con la tela (lona).
  for (const [a, x, y, z] of anclas()) ancla(m, x, y, z, a);
  // La pista: arena rastrillada en ondas, la espiral de cantos de la plaza y, alrededor, boyas y conchas. Queda a nivel: el canto baja hasta el suelo y las boyas lo tapan.
  const pi = new Modelo(), az = semilla(9);
  pi.es('arena', () => pi.pon(...manta(17, 60, (i, j) => { const a = (j / 60) * ARO, r = i < 16 ? 0.02 + (i / 15) * RP : RP + [0.05, 0.12][i - 16], x = px + sin(a) * r, z = pz + cos(a) * r; return [x, i < 16 ? YP + 0.018 * sin(i * PI) + 0.022 * (i % 2) * min(1, i / 3) : i === 16 ? YP - 0.04 : min(YP - 0.12, altura(x, z) - 0.08), z, i > 15 ? '#e2c08a' : i % 2 ? '#f6e2b8' : '#e6c68e']; })));
  pi.es('piedra', () => { for (let i = 0; i < 46; i++) { const q = i / 46, a = q * ARO * 2.1, r = 0.5 + q * 2.5; pi.esfera(0.075 + 0.02 * az(), [MAR.coral, MAR.cal, MAR.poza][i % 3], { x: px + sin(a) * r, y: YP + 0.03, z: pz + cos(a) * r, sy: 0.5, sz: 1.25, ry: a + PI / 2, n: 8, m: 5 }); } });
  for (let i = 0; i < 22; i++) {
    const a = ((i + 0.5) / 22) * ARO, x = px + sin(a) * RP, z = pz + cos(a) * RP;
    if (i % 2) boya(pi, x, YP + 0.17, z, 0.24, [MAR.coral, MAR.miel, MAR.poza][(i >> 1) % 3], CREMA, 14); else concha(pi, [MAR.cal, MAR.rosa2, MAR.miel][(i >> 1) % 3], { x, y: YP - 0.03, z, ry: a, rx: -0.2, s: 0.52 });
  }
  // Dos remos clavados sostienen la sarta de luces que baja del mástil.
  for (const s of [-1, 1]) {
    const x = px + s * 7.6, z = 103.6, y = altura(x, z);
    m.es('palo', () => m.cil(0.07, 0.09, 4.5, '#c98a4c', { x, y: y + 2.1, z, n: 9 }));
    m.es('salitre', () => m.esfera(1, MAR.coral, { x, y: y + 4.8, z, sx: 0.24, sy: 0.72, sz: 0.07, n: 16 }).esfera(1, CREMA, { x, y: y + 4.75, z, sx: 0.2, sy: 0.16, sz: 0.085, n: 14 }));
    for (const [d, r] of [[0, 0.4], [0.36, 0.26], [-0.3, 0.24]]) piedra(m, r, CORALINA, { x: x + d, y: y + r * 0.3, z: z + 0.12 * d, ry: d * 4 + s });
    const l = soga(m, [X + s * 0.1, y0 + MASTIL - 0.5, Z + 0.12], [x, y + 4.15, z], 0.5, 12, 0.026);
    l.forEach(([a, b, c], i) => { v.esfera(0.13, [MAR.miel, '#ff9d8c', '#8fe0d0', '#fff0c0'][i % 4], { x: a, y: b - 0.14, z: c, sy: 1.2, n: 9 }); hal.push([a, b - 0.14, c, 0.95]); });
  }
  const G = arma(m), pista = arma(pi);
  pista.children[0].castShadow = false;
  G.add(pista, deTela(t), focosDe(v), halos([...hal, [X, y0 + 1.9, Z + R - 0.6, 1.8]], '#ffb45a', 0.42));
  return G;
}
/** La boya grande del número, de gajos y con su franja: el osezno camina encima. Cada gajo es una pieza, para que los colores terminen en raya. */
export const pelotona = () => {
  const m = new Modelo('circo');
  m.es('salitre', () => {
    for (let g = 0; g < 8; g++) for (const [a, b, n] of [[-PI / 2, -0.19, 7], [-0.19, 0.19, 2], [0.19, PI / 2, 7]]) {
      const [q, c] = manta(n, 5, (i, j) => { const f = mezcla(a, b, i / n), t = ((g + j / 5) / 8) * ARO; return [sin(t) * cos(f) * RB, sin(f) * RB, cos(t) * cos(f) * RB, n === 2 ? CREMA : g % 2 ? MAR.coral : MAR.miel]; }, true), p = q.attributes.position.array, N = q.attributes.normal.array;
      for (let i = 0; i < N.length; i++) N[i] = p[i] / RB;
      m.pon(q, c, { rx: PI / 2 });
    }
  });
  m.es('soga', () => { for (const s of [-1, 1]) m.pon(new T.TorusGeometry(RB * cos(0.2), 0.012, 5, 40), MAR.soga2, { z: s * RB * sin(0.2) }); });
  return enCapa(arma(m));
};
/** Los cocos del malabar: dos secos, con su pelo, y uno verde. */
export const coco = (i) => {
  const m = new Modelo('circo'), r = 0.19, verde = i === 2;
  m.es(verde ? 'hoja' : 'corteza', () => m.esfera(r, verde ? ['#4f8f3e', '#8fc452'] : ['#5f3f28', '#a5764a'], { sy: 1.1, n: 18 }));
  if (verde) m.es('palo', () => m.cil(0.02, 0.05, 0.05, '#a98a55', { y: r * 1.1, n: 7 })); else for (const [x, z] of [[0.05, 0.03], [-0.05, 0.03], [0, -0.05]]) m.esfera(0.022, '#2e1e14', { x, y: r * 1.04, z, n: 7 });
  return enCapa(arma(m));
};
/** El aro: caña doblada y forrada, con soga cada tanto. Acostado en el plano xz. */
export const aro = () => {
  const m = new Modelo('circo');
  m.es('tela', () => m.pon(new T.TorusGeometry(RA, 0.06, 9, 64).rotateX(PI / 2), (x, _y, z) => (floor(((atan2(x, z) + PI) / ARO) * 16) % 2 ? MAR.coral : CREMA)));
  m.es('soga', () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO; m.pon(new T.TorusGeometry(0.066, 0.016, 5, 12), MAR.soga2, { x: sin(a) * RA, z: cos(a) * RA, ry: a + PI / 2 }); } });
  return enCapa(arma(m));
};
/** La tarima: medio barril de la pesca, con sus duelas, sus aros y conchas prendidas. */
export const tarima = () => {
  const m = new Modelo('circo'), DUELAS = 20;
  m.es('palo', () => {
    for (let i = 0; i < DUELAS; i++) m.pon(...manta(4, 3, (k, j) => { const a = ((i + 0.04 + (j / 3) * 0.92) / DUELAS) * ARO, r = [1.1, 1.18, 1.21, 1.18, 1.12][k] + 0.012 * sin((PI * j) / 3); return [sin(a) * r, (k / 4) * 0.62, cos(a) * r, [MAR.tronco3, MAR.tronco, '#b99b78'][i % 3]]; }, true));
    m.cil(1.13, 1.13, 0.5, '#5d4936', { y: 0.27, n: 40 });
    for (let i = -3; i <= 3; i++) { const l = 2 * Math.sqrt(1.1 * 1.1 - (i * 0.31) ** 2); m.bloque(l, 0.05, 0.295, ['#d8c09c', '#cbb18a', '#e2cda9'][(i + 6) % 3], { y: 0.615, z: i * 0.31, r: 0.02 }); }
  });
  m.es('metal', () => { for (const [y, r] of [[0.1, 1.15], [0.5, 1.16]]) m.torno([[r, -0.045], [r + 0.045, -0.04], [r + 0.045, 0.04], [r, 0.045]], '#c9963f', { y, n: 44 }); });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO; concha(m, [MAR.coral, MAR.poza, MAR.miel, '#a77be0', '#f2689a'][i % 5], { x: sin(a) * 1.23, y: 0.17, z: cos(a) * 1.23, ry: a, s: 0.28 }); }
  return arma(m);
};

// ── El cine ──
/** La pantalla: la vela mayor de una lancha varada, tensa entre dos troncos. `W`, `H` y `ABAJO`: lo que mide lo que se proyecta y a qué altura queda. */
export function velaDeCine({ W, H, ABAJO }) {
  const m = new Modelo(), t = new Modelo(), X = W / 2 + 0.36, alto = ABAJO + H + 0.4;
  for (const s of [-1, 1]) {
    tronco(m, [[s * (X + 0.05), -0.05, -0.02], [s * X, 3.4, -0.06], [s * (X + 0.02), alto + 0.42, 0]], 0.13, { n: 9, nudos: 2, sem: s + 8 });
    boya(m, s * (X + 0.02), alto + 0.55, 0, 0.17, MAR.coral, CREMA, 12);
    for (const [d, r] of [[0, 0.34], [0.34, 0.24], [-0.26, 0.22]]) piedra(m, r, CORALINA, { x: s * (X + d), y: r * 0.35, z: 0.14, ry: d * 5 + s });
  }
  tronco(m, [[-X - 0.35, alto, 0.02], [0, alto + 0.07, 0.03], [X + 0.35, alto, 0.02]], 0.1, { n: 8, nudos: 1, sem: 3 });
  tronco(m, [[-X - 0.2, ABAJO - 0.24, 0], [X + 0.2, ABAJO - 0.24, 0]], 0.085, { n: 7, nudos: 0, sem: 9 });
  // La vela, con su dobladillo, sus paños y, por detrás, lo mismo.
  t.hueso = 0;
  t.es('tela', () => t.pon(...manta(8, 16, (i, j) => { const u = j / 16, v = i / 8, borde = i === 0 || i === 8 || j === 0 || j === 16; return [(u - 0.5) * (W + 0.4), ABAJO + H + 0.2 - v * (H + 0.4), -0.08 - 0.07 * sin(PI * u) * sin(PI * v), borde ? '#e9cf9f' : j % 4 ? '#fff3dc' : '#f1dfbc']; })));
  // Por detrás, dos remiendos y las cuatro esquinas reforzadas: ahí es donde jalan los cabos.
  t.es('tela', () => {
    for (const s of [-1, 1]) for (const k of [0, 1]) t.pon(...manta(1, 1, (i, j) => [s * ((W + 0.36) / 2 - 0.75 * i * (j ? 0 : 1) - 0.02), ABAJO + H / 2 + (k ? 1 : -1) * ((H + 0.36) / 2 - 0.75 * i * j - 0.02), -0.13, '#d9bd8a']));
    for (const [x, y, c, w] of [[-1.7, 1.4, MAR.coral, 0.62], [1.2, 2.7, MAR.poza, 0.5]]) t.bloque(w, w * 0.86, 0.02, c, { x, y: ABAJO + y, z: -0.2, rz: 0.12 * x, r: 0.006 });
  });
  // Los cabos que la templan: arriba, abajo y a los lados.
  m.es('soga', () => {
    for (let i = 0; i < 12; i++) { const x = (i / 11 - 0.5) * (W + 0.2); m.tubo([[x, ABAJO + H + 0.12, -0.03], [x + 0.08, alto + 0.17, 0.1], [x + 0.14, alto, -0.1]], 0.022, MAR.soga, { n: 5, tramos: 5 }).tubo([[x, ABAJO - 0.12, -0.03], [x + 0.06, ABAJO - 0.3, 0.09]], 0.022, MAR.soga, { n: 5, tramos: 2 }); }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const y = ABAJO + 0.1 + (i / 6) * (H - 0.2); m.tubo([[s * (W / 2 + 0.12), y, -0.03], [s * (X + 0.02), y + 0.05, 0.12]], 0.022, MAR.soga, { n: 5, tramos: 1 }); }
  });
  // Lo que cuelga del palo de arriba, lejos de la película: conchas y flotadores a cada lado.
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * (X + 0.24 + i * 0.12); m.es('soga', () => m.cil(0.013, 0.013, 0.5 + i * 0.3, MAR.soga2, { x, y: alto - 0.3 - i * 0.15, z: 0.1, n: 4 })); concha(m, i ? MAR.miel : MAR.coral, { x, y: alto - 0.5 - i * 0.3, z: 0.1, rz: PI, s: 0.24 }); }
  const G = arma(m);
  G.add(deTela(t));
  return enCapa(G);
}
/** Sin libro, sombras de recorte: la luna, las olas y una tortuga que nada. `W` y `H`, lo que mide la pantalla. */
export function sombras({ W, H }) {
  const g = new T.PlaneGeometry(W, H).translate(0, H / 2, 0);
  return enCapa(new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float uTiempo, uNoche;
      float el(vec2 p, vec2 c, vec2 r, float a){ p -= c; float s = sin(a), k = cos(a); p = vec2(p.x*k + p.y*s, -p.x*s + p.y*k)/r; return (length(p) - 1.)*min(r.x, r.y); }
      void main(){ vec2 p = q; float vi = length((p - vec2(0., ${(H / 2).toFixed(2)}))/vec2(4.6, 3.1)); vec3 c = mix(vec3(.93,.76,.47), vec3(.72,.40,.20), smoothstep(.1, 1.15, vi)), so = vec3(.16,.075,.085);
        float lu = length(p - vec2(1.9, 3.05)) - .56; c = mix(vec3(1.,.95,.78), c, smoothstep(-.02, .04, lu)); c += vec3(.12,.09,.04)*exp(-max(lu, 0.)*2.2);
        vec2 t = p - vec2(-.75 + .12*sin(uTiempo*.35), 2.05 + .07*sin(uTiempo*1.1)); t = vec2(t.x*.985 + t.y*.17, -t.x*.17 + t.y*.985); float al = .16*sin(uTiempo*1.4);
        float d = el(t, vec2(0.), vec2(1.02, .58), 0.); d = max(d, -(t.y + .30)); d = min(d, el(t, vec2(1.32, .16), vec2(.32, .24), .1)); d = min(d, el(t, vec2(1.02, .02), vec2(.32, .15), .25)); d = min(d, el(t, vec2(.45, -.62 - al*.3), vec2(.24, .66), .62 + al)); d = min(d, el(t, vec2(-.86, -.40), vec2(.16, .40), -.72 - al)); d = min(d, el(t, vec2(-1.10, -.12), vec2(.22, .08), .3));
        float r = length(t/vec2(1.02, .58)), j = min(abs(r - .60)*.55, abs(fract(atan(t.y, t.x*.57)*.9549) - .5)*.55 + step(r, .60)); vec3 ct = mix(vec3(.70,.40,.21), so, mix(1., smoothstep(.012, .028, j), step(d, -.07)*step(-.22, t.y))); c = mix(ct, c, smoothstep(-.012, .022, d)); c = mix(vec3(1.,.9,.7), c, smoothstep(-.01, .012, el(t, vec2(1.42, .22), vec2(.035), 0.)));
        float o1 = .74 + .12*sin(p.x*2.1 + uTiempo*.7) + .05*sin(p.x*5.3 - uTiempo*.4), o2 = .40 + .11*sin(p.x*1.7 - uTiempo*.6 + 1.); c = mix(vec3(.38,.19,.14), c, smoothstep(o1 - .015, o1 + .02, p.y)); c = mix(so, c, smoothstep(o2 - .015, o2 + .02, p.y));
        c *= mix(.86, 1.02, uNoche)*(.985 + .015*sin(uTiempo*17.)); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));
}
/** La linterna del cine: un barrilito sobre tres palos, con su lente y una caracola que hace de bocina. El lente queda a `LENTE - 0.16`. */
export function linterna(LENTE) {
  const m = new Modelo(), y = LENTE - 0.16;
  for (const a of [PI / 2, PI * 1.17, PI * 1.83]) tronco(m, [[cos(a) * 0.62, 0, sin(a) * 0.62], [cos(a) * 0.34, 0.55, sin(a) * 0.34], [cos(a) * 0.12, 1.06, sin(a) * 0.12]], 0.085, { n: 8, nudos: 0, sem: 3 + a });
  m.es('palo', () => m.cil(0.32, 0.32, 0.1, MAR.tronco2, { y: 1.04, n: 18 }));
  m.en({ y: 1.52, rx: PI / 2 }, () => {
    m.es('salitre', () => {
      for (let i = 0; i < 14; i++) m.pon(...manta(4, 2, (k, j) => { const a = ((i + 0.03 + j * 0.47) / 14) * ARO, r = [0.34, 0.395, 0.415, 0.395, 0.34][k]; return [sin(a) * r, k / 4 - 0.5, cos(a) * r, i % 2 ? MAR.poza : tinta(MAR.poza, 0.82)]; }, true));
      for (const s of [-1, 1]) m.cil(0.335, 0.335, 0.05, MAR.tronco2, { y: s * 0.47, n: 24 });
    });
    m.es('metal', () => { for (const d of [-0.32, 0.32]) m.pon(new T.TorusGeometry(0.4, 0.035, 6, 28), MAR.miel, { y: d, rx: PI / 2 }); });
  });
  m.es('metal', () => {
    m.cil(0.17, 0.22, 0.32, '#3f5560', { y, z: 0.62, rx: PI / 2, n: 20 }).cil(0.2, 0.2, 0.07, MAR.miel, { y, z: 0.76, rx: PI / 2, n: 20 }).cil(0.14, 0.14, 0.02, '#fff3c4', { y, z: 0.8, rx: PI / 2, n: 18 });
    m.bloque(0.08, 0.5, 0.1, MAR.tronco2, { y: 2.16, z: -0.3, r: 0.03 }).bloque(0.08, 0.42, 0.1, MAR.tronco2, { y: 2.1, z: 0.32, r: 0.03 });
  });
  // La bocina va del lado que no tapa la manivela, y asoma por la boca.
  m.en({ x: -0.5, y: 1.66, z: 0.06, ry: 0.5 }, () => caracola(m, 0.74));
  return enCapa(arma(m));
}

// ── La fogata ──
/** La madera que trajo el mar tiene sal, y la sal arde celeste: así se ve la llama por abajo. */
const SAL = 'float sal = 1. - smoothstep(.06, .62, p.y + .10*sin(p.x*17. + uTiempo*3.)); k = mix(k, mix(vec3(.08,.62,.78), vec3(.62,1.,.92), b), sal*.85);';
/** La hoguera: un hoyo en la arena, su rueda de piedra de coral y conchas, y madera de mar parada en punta. */
export function hoguera() {
  const m = new Modelo('fogata'), v = new Modelo(), az = semilla(12);
  m.es('arena', () => m.pon(...manta(5, 40, (i, j) => { const a = (j / 40) * ARO, r = [0.02, 0.5, 0.95, 1.18, 1.34, 1.42][i] * (1 + 0.03 * sin(a * 5)); return [sin(a) * r, [0.05, 0.05, 0.05, 0.11, 0.06, -0.15][i], cos(a) * r, ['#3a2c24', '#4a382c', '#6b513c', '#b3936a', '#dcc394', '#ead6ac'][i]]; })));
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * ARO, r = 0.2 + az() * 0.08, x = sin(a) * 1.24, z = cos(a) * 1.24;
    if (i % 4 === 3) concha(m, [MAR.cal, MAR.rosa2, MAR.coral, MAR.miel][(i >> 2) % 4], { x: sin(a) * 1.3, y: 0.06, z: cos(a) * 1.3, ry: a, rx: -0.3, s: 0.44 }); else piedra(m, 1, [CORALINA, ['#c99c82', '#e2b9a0'], ['#e2cdb0', '#f3e3c6']][i % 3], { x, y: 0.1 + r * 0.45, z, sx: r * 1.2, sy: r * 0.85, sz: r, ry: a + az() });
  }
  // La leña en punta: lavada abajo y negra donde ya prendió.
  for (let i = 0; i < 7; i++) {
    const a = i * 0.898 + 0.3, h = 1.06 + az() * 0.3;
    tronco(m, [[sin(a) * 0.76, 0.08, cos(a) * 0.76], [sin(a) * 0.36, h * 0.55, cos(a) * 0.36], [-sin(a) * 0.08, h, -cos(a) * 0.08]], 0.12, { sem: i + 2, nudos: 1, n: 8 });
    m.es('palo', () => m.tubo([[sin(a) * 0.32, 0.62, cos(a) * 0.32], [sin(a) * 0.1, h * 0.85, cos(a) * 0.1], [-sin(a) * 0.09, h + 0.03, -cos(a) * 0.09]], (k) => 0.112 + 0.012 * sin(k * 20 + i), '#2b1f1a', { n: 8, tramos: 5 }));
  }
  for (let i = 0; i < 18; i++) v.pon(new T.DodecahedronGeometry(0.09 + (i % 3) * 0.035, 0), ['#ff7a2c', '#ffc04a', '#ff5a24', '#ffa03a', '#59d6c4'][i % 5], { x: sin(i * 2.4) * 0.12 * i ** 0.62, y: 0.12, z: cos(i * 2.4) * 0.12 * i ** 0.62, ry: i });
  const G = arma(m, v);
  G.add(fuego(0, 0.2, 0, 1.45, SAL), halos([[0, 1.75, 0.4, 3.3]], '#ff8a3a', 0.55), halos([[0, 0.45, 0.6, 1.3]], '#4fd6d0', 0.3), pavesas());
  return enCapa(G);
}
/** Los troncos lavados para sentarse, cada uno con su manta. `donde`: [x, z, giro, largo, grueso] */
export function troncos(donde) {
  const m = new Modelo(), t = new Modelo();
  donde.forEach(([x, z, ry, L, r], i) => {
    const en = { x, y: deLaPlaza(x, z), z, ry }, c = [MAR.poza, MAR.coral, MAR.miel][i % 3];
    /** El grueso del tronco y su altura bajo la manta: es más gordo de una punta que de la otra. */
    const lomo = (u) => { const k = 0.5 + u * 0.5; return [r * (1 - 0.28 * k) * 1.03, r * mezcla(0.79, 0.67, k)]; };
    m.en(en, () => {
      tronco(m, [[-L / 2, r * 0.78, 0], [0, r * 0.74, 0.05], [L / 2, r * 0.6, 0]], r, { sem: floor(L * 7) + i, nudos: 2, n: 16 });
      m.es('palo', () => { for (const s of [-1, 1]) for (const [k, q] of [[0.8, '#e6d2b0'], [0.52, '#cdb48b'], [0.24, '#e6d2b0']]) m.cil(r * k * (s > 0 ? 0.74 : 1), r * k * (s > 0 ? 0.74 : 1), 0.03 + (1 - k) * 0.03, q, { x: s * L * 0.505, y: r * (s > 0 ? 0.6 : 0.78), rz: PI / 2, n: 16 }); });
    });
    // La manta: rayas, y flecos en las dos orillas.
    t.en(en, () => t.es('tela', () => {
      t.hueso = 0;
      t.pon(...manta(12, 14, (k, j) => { const a = -1.7 + (k / 12) * 3.4, u = j / 14 - 0.5, [g, y] = lomo(u); return [u * L * 0.5, y + cos(a) * g, sin(a) * g + 0.04 + 0.012 * sin(u * 30) * abs(a), j % 7 === 2 || j % 7 === 4 ? CREMA : j % 7 === 3 ? MAR.carey : c]; }));
      for (const s of [-1, 1]) for (let j = 0; j < 14; j++) { const a = s * 1.7, u = (j + 0.5) / 14 - 0.5, [g, y] = lomo(u); t.bloque(0.04, 0.12, 0.012, CREMA, { x: u * L * 0.5, y: y + cos(a) * g - 0.05, z: sin(a) * g + 0.04, r: 0.004 }); }
    }));
  });
  const G = arma(m);
  G.add(deTela(t));
  return enCapa(G);
}
/** La leña de mar, amontonada y amarrada con un cabo. */
export function lena() {
  const m = new Modelo();
  [[-0.44, 0.2], [0, 0.2], [0.44, 0.2], [-0.22, 0.56], [0.22, 0.56], [0, 0.92]].forEach(([x, y], i) => {
    const a = -0.7 - (i % 2) * 0.12, b = 0.7 + (i % 3) * 0.1;
    tronco(m, [[x, y, a], [x + 0.03, y + 0.02, 0], [x, y, b]], 0.2, { sem: i + 4, nudos: 1, n: 11 });
    m.es('palo', () => { for (const [k, q] of [[0.78, '#e6d2b0'], [0.5, '#c9ad82'], [0.22, '#e6d2b0']]) m.cil(0.144 * k, 0.144 * k, 0.03 + (1 - k) * 0.025, q, { x, y, z: b + 0.005, rx: PI / 2, n: 12 }); });
  });
  // El cabo pasa por encima de los seis y se amarra arriba.
  m.es('soga', () => { for (const z of [-0.32, 0.36]) { m.tubo([[-0.6, 0.02, z], [-0.655, 0.2, z], [-0.58, 0.38, z], [-0.41, 0.67, z], [-0.19, 1.03, z], [0, 1.14, z], [0.19, 1.03, z], [0.41, 0.67, z], [0.58, 0.38, z], [0.655, 0.2, z], [0.6, 0.02, z]], 0.028, MAR.soga, { n: 6, tramos: 36 }).esfera(0.06, MAR.soga, { y: 1.16, z, n: 8 }); for (const s of [-1, 1]) m.tubo([[0, 1.17, z], [s * 0.1, 1.2, z + 0.03], [s * 0.17, 1.1, z + 0.05]], 0.022, MAR.soga, { n: 5, tramos: 4 }); } });
  return arma(m);
}
