// La cubierta del faro conserva el catalejo apuntado a la isla y la caja donde se sube el pequeño.
import * as T from 'three';
import { roca } from './camino.js';
import { casco } from './casas.js';
import { lamina } from './enseres-ano.js';
import { cabo, fanal, paloDeOrilla } from './muelles.js';
import { barca } from './laguna.js';
import { P } from './plantas.js';
import { mezcla, paso, ruido } from './util.js';

const { cos, hypot, max, PI, sin } = Math;
const MAD = '#a9683a', MADO = '#6e4026', FIERRO = '#2b3f4c', ORO = '#ffce5a', ORO2 = '#e0a23a', ROJO = '#e2735a', CAL = '#fff1da', AZUL = '#2a7f80', CUERDA = '#e6cf9c';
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
  ramal: [2.75, 3.7, 0.5], vista: [-0.4, 5.6], faroles: [[-7.2, 5.6], [7.3, 5.4]], arbol: [-7.3, 2.7],
  estorba: [[CX, CZ, 4.8], [2.2, 2.2, 2.2], [2.8, 3.6, 1.2], [5.6, -1.6, 2.6], [-4.6, 3.4, 1.1], [0, -7, 5]],
  suelo: (x, z, y) => mezcla(y, -1.45, 1 - paso(0.78, 1, hypot((x - 0.2) / 8.4, (z + 7.0) / 7.4) + (ruido(x * 0.7, z * 0.7 + 3) - 0.5) * 0.16)),
  haz(c) {
    const { m, h, v, az } = c, Y = c.y(CX, 1.9) + 0.78;
    const L = 5.6, B = 3, BX = CX + ISLA[0] * 1.7, BZ = CZ + ISLA[1] * 1.7, k = 18, medio = (t) => B * (1 - (t > 0 ? 0.96 : 0.4) * max(0, (Math.abs(t) - 0.3) / 0.7) ** (t > 0 ? 1.75 : 2)), fuera = (x, b) => [BX + ISLA[0] * x - ISLA[1] * b, BZ + ISLA[1] * x + ISLA[0] * b];
    // Los postes de la borda: de la popa a la proa por un lado y de vuelta por el otro; la popa queda abierta para subir.
    const TS = [-0.99, -0.74, -0.48, -0.2, 0.08, 0.34, 0.58, 0.78, 0.93], lado = (s) => TS.map((t) => fuera(t * L, s * medio(t) * 0.95)), pts = [...lado(1), ...lado(-1).reverse()];
    m.en({ x: BX, y: Y, z: BZ, ry: Math.atan2(-ISLA[1], ISLA[0]) }, () => {
      m.en({ rx: PI }, () => casco(m, L, B, 2.1, '#3fa9a5', '#2a7f80', 1, { filas: 6, cubierta: '#a86a44', timon: false, arrufo: 0.02, lanza: 0.5 }));
      // La cubierta, de tablas a lo largo.
      for (let i = 0; i < 19; i++) { const b = (i - 9) * 0.3, q = 1 - (Math.abs(b) + 0.16) / B, x1 = L * (0.3 + 0.7 * (max(0, q) / 0.96) ** (1 / 1.75)) - 0.1, x0 = -L * (0.3 + 0.7 * Math.min(1, (max(0, q) / 0.4) ** 0.5)) + 0.04; m.bloque(x1 - x0, 0.06, 0.27, ['#d8b083', '#cf9f70', '#e2b88a', '#c79a6a'][(i * 7) % 4], { x: (x0 + x1) / 2, y: 0.02, z: b, r: 0.02 }); }
      // La borda: postes claros con su anillo, un pasamano de madera y un cabo.
      for (const s of [-1, 1]) {
        const p = TS.map((t) => [t * L, s * medio(t) * 0.95]);
        for (const [x, z] of p) m.torno([[0, 0], [0.13, 0], [0.13, 0.07], [0.085, 0.14], [0.08, 0.78], [0, 0.8]], CAL, { x, y: 0.03, z, n: 12 }).cil(0.092, 0.092, 0.16, ROJO, { x, y: 0.55, z, n: 12 });
        m.tubo(p.map(([x, z]) => [x, 0.86, z]), 0.085, '#7a4a32', { n: 7, tramos: 30 }); for (let i = 1; i < p.length; i++) cabo(m, [p[i - 1][0], 0.48, p[i - 1][1]], [p[i][0], 0.48, p[i][1]], 0.07, 0.03);
        // Los puntales que lo tienen derecho en la arena, y los obenques.
        m.tubo([[-3.2, -0.35, s * 2.95], [-3.4, -1.5, s * 4.1]], 0.11, '#7a4a32', { n: 7, tramos: 1 });
        for (const a of [0.9, 1.7]) m.tubo([[2.3, 5.9, 0], [a, 0.86, s * medio(a / L) * 0.97]], 0.035, CUERDA, { n: 5, tramos: 1, tapas: false });
      }
      // El mástil con su vela cuadrada, tendida; el bauprés y su cabo.
      m.cil(0.2, 0.11, 7.4, ['#7a4a32', '#c98a5a'], { x: 2.3, y: 3.7, n: 11 }).esfera(0.17, ORO, { x: 2.3, y: 7.5, n: 12 }); for (const y of [1.2, 2.5]) m.cil(0.21, 0.21, 0.26, CUERDA, { x: 2.3, y, n: 11 });
      m.cil(0.09, 0.09, 5.3, '#7a4a32', { x: 2.12, y: 6.45, rx: PI / 2, n: 8 }).cil(0.07, 0.07, 5.0, '#7a4a32', { x: 2.12, y: 3.06, rx: PI / 2, n: 8 });
      for (let i = 0; i < 6; i++) lamina(m, 10, 3, (u, w) => { const v = (i + 1 - w) / 6, b = (u - 0.5) * 2; return [2.16 + 0.85 * sin(PI * v) ** 0.8 * (1 - b * b * 0.75), 6.38 - v * 3.24, b * (2.3 + 0.12 * v)]; }, i % 2 ? '#fff1da' : '#f7c65b', 0.03);
      m.tubo([[L - 0.9, -0.05, 0], [L + 2.1, 1.25, 0]], (t) => 0.16 - 0.07 * t, ['#7a4a32', '#c98a5a'], { n: 9, tramos: 2 }).esfera(0.13, ORO, { x: L + 2.15, y: 1.28, n: 10 }); m.tubo([[2.3, 7.2, 0], [L + 2.05, 1.32, 0]], 0.032, CUERDA, { n: 5, tramos: 1, tapas: false });
      lamina(m, 8, 3, (u, w) => [2.3 - u * 0.25, 7.42 - w * 0.55 * (1 - u * 0.8) - u * 0.12, 0.05 + u * 1.5 + sin(u * 5) * 0.05], ROJO, 0.02);
      // La pasarela, un barril y un cabo enrollado.
      m.en({ x: -L + 0.02, y: 0.02, rz: 0.335 }, () => { for (let i = 0; i < 6; i++) m.bloque(0.37, 0.09, 1.7, ['#d8b083', '#cf9f70', '#e2b88a'][i % 3], { x: -0.2 - i * 0.4, y: 0, r: 0.03 }); for (const s of [-0.7, 0.7]) m.bloque(2.4, 0.14, 0.12, '#7a4a32', { x: -1.2, y: -0.1, z: s, r: 0.03 }); });
      m.torno([[0, 0], [0.27, 0], [0.34, 0.32], [0.28, 0.66], [0, 0.64]], '#a86a44', { x: -4.35, y: 0.05, z: -1.65, n: 14 }); for (const y of [0.16, 0.54]) m.pon(new T.TorusGeometry(0.305, 0.03, 5, 18).rotateX(PI / 2), ORO, { x: -4.35, y: y + 0.05, z: -1.65 });
      for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.26 - i * 0.03, 0.055, 6, 20).rotateX(PI / 2), CUERDA, { x: -3.5, y: 0.1 + i * 0.09, z: -1.9 });
    });
    // La rosa de los vientos, pintada en la cubierta.
    m.cil(1.2, 1.2, 0.05, AZUL, { x: CX, y: Y + 0.045, z: CZ, n: 40 });
    for (const [q, r, w, t] of [[1, 0.86, 0.18, ORO], [0, 1.1, 0.22, CAL]]) for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { const f = new T.Shape().moveTo(0, 0).lineTo(l * w, w).lineTo(0, r).lineTo(0, 0); m.placa(f, 0.02 + (1 - q) * 0.012, l > 0 ? t : q ? '#d8973a' : ROJO, { x: CX, y: Y + 0.07, z: CZ, rx: -PI / 2, rz: (i * PI) / 2 + (q * PI) / 4 }); }
    // En los dos postes de la entrada, un fanal.
    for (const [x, z] of [pts[0], pts.at(-1)]) { paloDeOrilla(m, x, Y, z, 1.3, 0.09); fanal(m, v, x, Y + 1.76, z, 1); c.hal(x, Y + 1.78, z, 1.4); }
    // De noche, un farol colgado del mástil alumbra la vela.
    { const [a, b] = fuera(2.12, 0.75); fanal(m, v, a, Y + 2.42, b, 0.9); m.cil(0.022, 0.022, 0.3, CUERDA, { x: a, y: Y + 3, z: b, n: 4 }); c.hal(a, Y + 2.42, b, 1.6); c.lamp(a, Y + 3.9, b + 0.6, 6); }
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
    for (const [x, z, q] of [[-3.5, -3.7, 0.7], [-3.9, -2.6, 0.55], [-2.4, -5.4, 0.5], [2.2, -5.7, 0.55], [-5.6, -0.8, 0.62], [3.95, -0.4, 0.5]]) m.pon(roca((q * 10) | 0), ['#b06f63', '#e8c09c'], { x, y: max(-0.5, c.y(x, z)) + 0.05, z, s: q, ry: q * 9 });
    for (const [x, z, q] of [[-6.6, -2.2, 1.0], [-6.0, -3.0, 0.8], [7.4, -2.6, 1.0], [7.9, -1.6, 0.8]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, q, az);
    for (const [x, z] of [[-3.6, 0.9], [4.1, 1.1], [-3.9, 0.1]]) P.helecho(h, x, c.y(x, z), z, 0.7, az);
    for (let i = 1; i < 6; i++) { const [a, d] = pts[i - 1], [e, f] = pts[i], [a2, d2] = pts[k - i], [e2, f2] = pts[k - 1 - i]; c.luces([[a, Y + 0.98, d], [e, Y + 0.98, f]], 0.12, 0.26, 0.8); c.luces([[a2, Y + 0.98, d2], [e2, Y + 0.98, f2]], 0.12, 0.26, 0.8); }
  },
};
