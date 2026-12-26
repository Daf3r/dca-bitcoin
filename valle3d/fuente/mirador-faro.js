// (550) El mirador del faro: el primer lugar del paseo. El faro del valle está en su isla (faro.js), detrás del puente, y desde aquí se mira: una terraza de
// piedra sobre el agua, con su catalejo apuntado a la isla, una banca y el muellecito de donde sale el bote del farero.
import * as T from 'three';
import { roca } from './camino.js';
import { barca } from './laguna.js';
import { cadena } from './orilla-mundo.js';
import { P } from './plantas.js';
import { mezcla, paso, ruido } from './util.js';

const { cos, hypot, max, PI, sin } = Math;
const MAD = '#a9683a', MADO = '#6e4026', FIERRO = '#2b3f4c', ORO = '#ffce5a', ORO2 = '#e0a23a', ROJO = '#e2492f', CAL = '#fff6e4', AZUL = '#1f6f86', CUERDA = '#e6cf9c';
/** El centro de la terraza y su radio; hacia dónde queda la isla, visto desde la cámara del paseo. */
const CX = 0.3, CZ = -2.1, R = 3.5, RUMBO = PI + 0.407;
const ISLA = [sin(RUMBO), cos(RUMBO)], OJOS = [CX + ISLA[0] * 1.25, CZ + ISLA[1] * 1.25];
const ALTO = 1.95, CAJA = 0.34; // quien mira por el catalejo, y la caja donde se sube

/** El catalejo de dos ojos, en las medidas de un oso: los oculares quedan donde tiene la vista, por encima del hocico. Es largo para que se vea también desde la cámara de la app, detrás de su cabeza. */
function catalejo(m, bajo) {
  const z = 74;
  m.torno([[0, bajo], [13, bajo], [13, bajo + 3], [8, bajo + 6], [5.8, bajo + 14], [5, 40], [6, 56], [0, 57]], CAL, { z, n: 26 }).torno([[6, 20], [7, 21], [6.8, 31], [5.6, 32]], ROJO, { z, n: 26 });
  m.torno([[0, 55], [7.4, 55], [7.8, 58], [6, 61], [0, 62]], FIERRO, { z, n: 22 }).bloque(10, 9, 16, ORO2, { y: 65, z, r: 2 });
  for (const l of [-1, 1]) m.en({ x: 8.4 * l, y: 74, z: 0 }, () => {
    const cano = (a, b, r0, r1, c) => m.torno([[0, a], [r0, a], [r0 + 0.5, a + 0.7], [r1 + 0.5, b - 0.7], [r1, b], [0, b]], c, { rx: PI / 2, n: 26 });
    cano(29.5, 34, 4.4, 4.2, '#2a2430');
    cano(33.6, 42, 4.6, 5.6, ORO);
    cano(41, 62, 6.4, 6.8, ORO2);
    cano(61, 92, 7.3, 7.7, ORO);
    cano(91, 126, 8, 8.4, ORO2);
    for (const [a, q] of [[40.4, 7.1], [60.6, 8], [90.6, 8.6]]) cano(a, a + 2.8, q, q, AZUL);
    cano(122, 129, 9.6, 10, AZUL);
    m.esfera(1, ['#7fe0d6', '#e9fffb'], { z: 128.4, sx: 7.8, sy: 7.8, sz: 1.8, n: 22 });
    // Las asas, a los lados.
    m.tubo([[7.4 * l, 0, 46], [12.4 * l, 0, 45], [13.2 * l, -5, 44.5], [13.2 * l, -11, 44], [9 * l, -13.5, 46], [2 * l, -11, 48]], 1.25, FIERRO, { n: 8, tramos: 22 });
  });
  m.bloque(8, 5, 26, AZUL, { y: 74, z: 72, r: 1.6 }).cil(2.4, 2.4, 4, ORO, { y: 78, z: 72, n: 14 });
}

export const mirador = {
  ramal: [CX, 2.4, 0.8], vista: [-0.4, 5.6], faroles: [[-7.2, 5.6], [7.3, 5.4]], arbol: [-7.3, 2.7],
  estorba: [[CX, CZ, 4.5], [CX, 2.2, 1.9], [5.6, -1.6, 2.6], [-4.6, 3.4, 1.1], [0, -7, 5]],
  suelo: (x, z, y) => mezcla(y, -1.45, 1 - paso(0.78, 1, hypot((x - 0.2) / 8.4, (z + 7.0) / 7.4) + (ruido(x * 0.7, z * 0.7 + 3) - 0.5) * 0.16)),
  haz(c) {
    const { m, h, v, az } = c, Y = c.y(CX, 1.9) + 0.3, n = 26;
    // La terraza: el muro de piedra hincado en el fondo, su cornisa y el piso, con la rosa de los vientos al centro.
    m.cil(R - 0.06, R + 0.1, 3.2, '#8d857a', { x: CX, y: Y - 1.68, z: CZ, n: 44 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = ((i + (j % 2) * 0.5) / n) * 2 * PI; m.en({ x: CX, z: CZ, ry: a }, () => m.bloque(((R * 2 * PI) / n) * (0.86 + az() * 0.08), 0.33, 0.24, ['#b3aa9a', '#c4bba9', '#a39b8d', '#cfc5b0'][(az() * 4) | 0], { y: Y - 0.4 - j * 0.38, z: R + 0.0 + j * 0.02, r: 0.07 })); }
    m.torno([[0, -0.2], [R + 0.16, -0.2], [R + 0.24, -0.14], [R + 0.24, -0.03], [R + 0.16, 0.03], [R - 0.34, 0.03], [R - 0.36, 0], [0, 0]], ['#d8cdb4', '#efe6cd'], { x: CX, y: Y, z: CZ, n: 52 });
    for (const [r0, r1, k] of [[2.24, 3.08, 20], [1.42, 2.18, 14]]) for (let i = 0; i < k; i++) { const a0 = (i / k) * 2 * PI + 0.03 / r1, a1 = ((i + 1) / k) * 2 * PI - 0.05 / r0, f = new T.Shape(); f.absarc(0, 0, r1, a0, a1, false).absarc(0, 0, r0, a1, a0, true); m.placa(f, 0.05, ['#d6c39c', '#c9b48b', '#e0d0ad', '#cdbb98'][(az() * 4) | 0], { x: CX, y: Y - 0.01, z: CZ, rx: -PI / 2, curva: 5, bisel: 0.012 }); }
    m.cil(1.36, 1.36, 0.06, AZUL, { x: CX, y: Y + 0.02, z: CZ, n: 40 });
    for (const [k, r, w, t] of [[1, 0.98, 0.2, ORO], [0, 1.26, 0.25, CAL]]) for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { const f = new T.Shape().moveTo(0, 0).lineTo(l * w, w).lineTo(0, r).lineTo(0, 0); m.placa(f, 0.03 + (1 - k) * 0.012, l > 0 ? t : k ? '#d8952e' : ROJO, { x: CX, y: Y + 0.05, z: CZ, rx: -PI / 2, rz: (i * PI) / 2 + (k * PI) / 4, bisel: 0.006 }); }
    // Dos escalones hacia la vereda.
    for (let i = 0; i < 2; i++) m.bloque(2.7 + i * 0.5, 0.2, 0.62, i ? '#cfc4ab' : '#e2d8bf', { x: CX, y: Y - 0.13 - i * 0.16, z: CZ + R + 0.3 + i * 0.42, r: 0.05 });
    // La baranda: postes blancos con su anillo rojo, como el faro, y dos cabos entre poste y poste. Se abre hacia la vereda.
    const poste = (a) => [CX + sin(a) * (R - 0.12), CZ + cos(a) * (R - 0.12)], A0 = 0.74, k = 12, pts = Array.from({ length: k }, (_, i) => poste(A0 + (i / (k - 1)) * (2 * PI - 2 * A0)));
    pts.forEach(([x, z], i) => {
      m.torno([[0, 0], [0.17, 0], [0.17, 0.07], [0.115, 0.14], [0.105, 0.86], [0.15, 0.92], [0.15, 0.98], [0, 1.0]], CAL, { x, y: Y, z, n: 14 }).cil(0.118, 0.118, 0.18, ROJO, { x, y: Y + 0.62, z, n: 14 });
      if (i && i < k - 1) m.esfera(0.13, ORO, { x, y: Y + 1.08, z, n: 12 });
    });
    if (cadena) for (let i = 1; i < k; i++) cadena(m, pts[i - 1], pts[i], Y);
    else for (let i = 1; i < k; i++) for (const y of [0.8, 0.4]) { const [a, b] = pts[i - 1], [d, e] = pts[i]; m.tubo(Array.from({ length: 5 }, (_, j) => { const t = j / 4; return [mezcla(a, d, t), Y + y - 0.36 * t * (1 - t), mezcla(b, e, t)]; }), 0.034, CUERDA, { n: 6, tramos: 9 }); }
    // En los dos postes de la entrada, un farol.
    for (const [x, z] of [pts[0], pts[k - 1]]) {
      m.cil(0.04, 0.04, 0.2, FIERRO, { x, y: Y + 1.06, z, n: 7 }).cil(0.15, 0.1, 0.05, FIERRO, { x, y: Y + 1.17, z, n: 6 }).cil(0.24, 0.05, 0.18, FIERRO, { x, y: Y + 1.62, z, n: 6 }).esfera(0.05, ORO, { x, y: Y + 1.74, z, n: 8 });
      v.cil(0.17, 0.11, 0.34, '#fff3d0', { x, y: Y + 1.36, z, n: 6 });
      c.hal(x, Y + 1.38, z, 1.4);
    }
    c.lamp(CX, Y + 1.6, CZ + R + 0.4, 6.2);
    // El catalejo, apuntado a la isla, y quien mira, subido en su caja.
    const s = ALTO / 100, ojo = { x: OJOS[0], y: Y + CAJA, z: OJOS[1], ry: RUMBO };
    m.en({ ...ojo, s }, () => catalejo(m, -CAJA / s));
    m.en({ x: OJOS[0], y: Y, z: OJOS[1], ry: RUMBO }, () => { m.bloque(0.92, CAJA - 0.03, 0.74, MAD, { y: CAJA / 2 - 0.015, r: 0.04 }); for (const q of [-0.24, 0, 0.24]) m.bloque(0.98, 0.05, 0.22, '#d5a068', { y: CAJA - 0.025, z: q, r: 0.02 }); for (const q of [-0.38, 0.38]) m.bloque(0.07, CAJA - 0.06, 0.78, MADO, { x: q, y: CAJA / 2 - 0.02, r: 0.02 }); });
    const asa = { en: [21.4, 64, 43], dedos: [-0.1, 0.42, 0.9], palma: [-1, 0, 0.1], polo: [45, 38, 6] };
    c.oso('osezno', OJOS[0], OJOS[1], { y: Y + CAJA + 0.02, alto: ALTO, ry: RUMBO, guarda: true, t: 1.2, pose: { manos: [asa, asa], brio: 0 } });
    // El farolero cuenta de la isla, de cara a quien llega.
    c.oso('farolero', CX + 1.45, CZ + 0.3, { y: Y + 0.03, alto: 2.55, ry: -0.24, t: 1.6 });
    // La banca, a la izquierda, con su cojín y un termo.
    m.en({ x: CX - 2.2, y: Y + 0.02, z: CZ + 0.15, ry: 1.02 }, () => {
      for (const l of [-0.72, 0.72]) m.bloque(0.12, 0.44, 0.5, MADO, { x: l, y: 0.22, r: 0.03 }).bloque(0.12, 0.62, 0.12, MADO, { x: l, y: 0.72, z: -0.25, rx: -0.14, r: 0.03 });
      for (const z of [-0.16, 0.02, 0.2]) m.bloque(1.8, 0.07, 0.16, '#d5a068', { y: 0.47, z, r: 0.02 });
      for (const y of [0.72, 0.94]) m.bloque(1.8, 0.16, 0.06, '#c98f56', { y, z: -0.25 - (y - 0.6) * 0.14, rx: -0.14, r: 0.02 });
      m.bloque(0.5, 0.12, 0.44, ROJO, { x: -0.42, y: 0.56, z: 0.02, r: 0.05 }).torno([[0, 0], [0.09, 0], [0.09, 0.26], [0.06, 0.3], [0, 0.3]], '#1f8f8c', { x: 0.5, y: 0.5, z: 0.04, n: 14 }).cil(0.065, 0.065, 0.08, ORO, { x: 0.5, y: 0.83, z: 0.04, n: 12 });
    });
    // El muellecito del farero, a la derecha, con el bote amarrado.
    const mx = 5.7, my = 0.34;
    for (let i = 0; i < 13; i++) m.bloque(1.3 + (az() - 0.5) * 0.12, 0.1, 0.35, ['#c98f56', '#b97c45', '#d5a068'][(az() * 3) | 0], { x: mx + (az() - 0.5) * 0.05, y: my, z: 0.2 - i * 0.4, r: 0.03 });
    for (const l of [-1, 1]) { m.bloque(0.12, 0.14, 5.1, '#7d4c2a', { x: mx + l * 0.5, y: my - 0.12, z: -2.2, r: 0.02 }); for (const z of [-0.2, -2.4, -4.6]) m.cil(0.11, 0.1, 2.2, '#8a5a34', { x: mx + l * 0.7, y: my - 0.72, z, n: 9 }).esfera(0.12, '#f2dcae', { x: mx + l * 0.7, y: my + 0.39, z, sy: 0.5, n: 9 }); }
    const b = barca();
    m.pon(b, b.attributes.color.array, { x: mx - 1.55, y: -0.06, z: -5.0, ry: 1.72, s: 0.82 });
    m.tubo([[mx - 0.72, my + 0.24, -4.6], [mx - 1.0, my - 0.02, -4.3], [mx - 1.42, 0.3, -3.62]], 0.03, CUERDA, { n: 5, tramos: 10 });
    for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.2 - i * 0.03, 0.04, 6, 20), CUERDA, { x: mx + 0.28, y: my + 0.09 + i * 0.06, z: -3.6, rx: PI / 2 });
    // El salvavidas, colgado del primer poste del muelle.
    m.cil(0.1, 0.09, 1.7, CAL, { x: mx + 0.78, y: my + 0.6, z: 0.35, n: 10 }).esfera(0.12, ORO, { x: mx + 0.78, y: my + 1.5, z: 0.35, n: 10 });
    m.pon(new T.TorusGeometry(0.32, 0.095, 10, 26), (x, y) => (((Math.atan2(y, x) * 2) / PI + 8.5) % 1 < 0.42 ? ROJO : CAL), { x: mx + 0.78, y: my + 1.02, z: 0.5 });
    // Peñas al pie del muro, juncos y helechos.
    for (const [x, z, q] of [[-3.5, -3.7, 0.7], [-3.9, -2.6, 0.55], [-2.4, -5.4, 0.5], [2.2, -5.7, 0.55], [-5.6, -0.8, 0.62], [3.95, -0.4, 0.5]]) m.pon(roca((q * 10) | 0), ['#7f8a92', '#b9bdb2'], { x, y: max(-0.5, c.y(x, z)) + 0.05, z, s: q, ry: q * 9 });
    for (const [x, z, q] of [[-6.6, -2.2, 1.0], [-6.0, -3.0, 0.8], [7.4, -2.6, 1.0], [7.9, -1.6, 0.8]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, q, az);
    for (const [x, z] of [[-3.6, 0.9], [4.1, 1.1], [-3.9, 0.1]]) P.helecho(h, x, c.y(x, z), z, 0.7, az);
    for (let i = 1; i < 4; i++) { const [a, d] = pts[i - 1], [e, f] = pts[i], [a2, d2] = pts[k - i], [e2, f2] = pts[k - 1 - i]; c.luces([[a, Y + 0.98, d], [e, Y + 0.98, f]], 0.12, 0.26, 0.8); c.luces([[a2, Y + 0.98, d2], [e2, Y + 0.98, f2]], 0.12, 0.26, 0.8); }
  },
};
