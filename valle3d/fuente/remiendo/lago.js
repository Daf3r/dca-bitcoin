// (664) Los ocho lugares del lago en el mundo remendado: los de siempre, con su nombre, su orden y su sitio, y cada uno hecho un retazo de otro mundo, cosido con el hilo de luz. El mirador es un
// broche de oro caído de la capa; el molino hila; por el aro del embarcadero sale la vela de otro mar; la isla de las garzas flota; al vado le cae el agua de un descosido; las ninfas crecen entre
// botones. El arco y la escalinata van aparte. Toma el lugar de ../lago.js.
import * as T from 'three';
import { roca } from '../camino.js';
import { TOMA } from '../gestos.js';
import { CAMPO, embarcadero, molino, ninfas } from '../lago.js';
import { mirador } from '../mirador-faro.js';
import { caida, espuma, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { viste } from '../tinta.js';
import { mezcla, paso } from '../util.js';
import { alfiletero } from './alfiletero.js';
import { arco } from './arco-arenisca.js';
import { cierre } from './cierre.js';
import { dedal } from './dedal.js';
import { escalinata } from './escalinata.js';
import { gata } from './gata.js';
import { carreteDeLuz, deLuz, descosido, hebra, ORO, puntadas } from './hilo-suelto.js';
import { garzas } from './isla-garzas.js';
import { jardin } from './jardin.js';
import { puntada } from './puntada.js';
import { relojes } from './relojes.js';
import { telar } from './telar.js';

export { CAMPO };
const { abs, cos, hypot, max, min, PI, sin } = Math, CB = new T.Color();
/** Lo que se le suma a un lugar, después de armarlo como siempre; `k`, sus colores (tintes.js). */
const con = (p, k, mas) => ({ ...p, haz(c) { viste(k, [c.m, c.v, c.h], () => p.haz(c)); mas?.(c); } });
/** Quién está en el mirador: junto al catalejo y de frente, cada uno en su lado. `sube`, lo que cambia su piso: sin la caja. */
const MIRAN = { osezno: [-1.45, -3.55, { sube: -0.35, ry: 0.35, pose: { cielo: 0.2, manos: [null, TOMA.senala] } }], farolero: [2.0, -2.0, { ry: -0.3 }] };
const alMirador = { ...mirador, haz: (c) => mirador.haz(Object.assign(Object.create(c), { oso(q, _x, _z, o) { const [x, z, { sube = 0, ...suyo }] = MIRAN[q]; return c.oso(q, x, z, { ...o, ...suyo, y: o.y + sube }); } })) };
/** El aro del embarcadero: hierro y oro, y por dentro la luz de otro mundo. */
function aroDelLago(c, x, y, z, R, ry) {
  c.en({ x, y, z, ry }, () => {
    const { m, v } = c; m.pon(new T.TorusGeometry(R, 0.3, 9, 46), '#5b7168').pon(new T.TorusGeometry(R - 0.27, 0.07, 6, 44), ORO);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.bloque(0.5, 0.74, 0.74, i % 3 ? '#41524d' : ORO, { x: cos(a) * R, y: sin(a) * R, rz: a, r: 0.08 }); }
    const n = 54, F = 9, pos = [], col = [], K = new T.Color(), P = (i, j) => { const k = j / F, t = (i / n) * 2 * PI, w = 0.5 + 0.5 * sin(t * 3 + k * 8.5), w2 = 0.5 + 0.5 * sin(t * 5 - k * 6 + 1); pos.push(cos(t) * (R - 0.25) * k, sin(t) * (R - 0.25) * k, 0); K.set('#0f5f63').lerp(CB.set('#4fd6b4'), 0.75 * w * (1 - 0.35 * k)).lerp(CB.set('#6d5abb'), 0.6 * w2 * k).lerp(CB.set('#eafff6'), (1 - k) ** 3 * 0.95); col.push(...deLuz(K)); };
    for (let i = 0; i < n; i++) for (let j = 0; j < F; j++) { P(i, j); P(i, j + 1); P(i + 1, j + 1); if (j) { P(i, j); P(i + 1, j + 1); P(i + 1, j); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); v.pon(g, new Float32Array(col)); c.hal(0, 0, 0.6, R * 1.5);
  });
}

/** Las cinco piedras del paso: arena, selva, nieve, hierro y tela. */
const PASOS = [['#c98a52', '#eab877', '#f2cd92'], ['#4a7d3f', '#7fb558', '#9ad06a'], ['#7fb6d6', '#cfeaf7', '#f6fbff'], ['#33463f', '#6b7f78', '#e9b95a'], ['#1d6b4a', '#2f9468', '#46b583']];
const RIO = (z) => -0.2 + sin(z * 0.28 + 1) * 0.75 + max(0, z - 10) * 0.16;
const vado = {
  campo: -9, faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.6], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9]],
  suelo: (x, z, y, H) => { const d = abs(x - RIO(z)), roc = mezcla(y, 1.4 + H * 0.3, ovalo(x, z, -0.2, -5.4, 6.6, 3.6, 0.55, 1)); return mezcla(-0.95, mezcla(roc, y, paso(-1.2, 0, z)), paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z))); },
  tinteAgua: (x, z) => ['#1d6f80', 0.4 * paso(1.15, 0.45, hypot(x / 3.2, (z + 3) / 2.2))],
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c, V = ['#4a3f7a', '#8f83c4'];
    // Las rocas moradas de abajo son las de este valle; el agua viene de arriba, del descosido.
    for (const [x, y, z, s, i] of [[-3.9, 0.7, -4.0, 1.6, 0], [-2.9, 1.3, -5.2, 1.6, 1], [3.7, 0.8, -4.2, 1.65, 2], [2.9, 1.4, -5.3, 1.6, 3], [-2.35, 0.2, -2.7, 1.0, 4], [2.4, 0.2, -2.8, 1.05, 5], [0, 0.7, -5.9, 1.9, 2], [-4.9, 0.2, -2.4, 0.9, 3], [4.9, 0.2, -2.7, 0.95, 1]]) m.pon(roca(i), V, { x, y, z, s, sy: s * 1.1, ry: i * 1.7 });
    descosido(m, v, 0, 5.5, -4.35, 2.9, 1.75, 7);
    caida(c, [[0, 5.2, -4.5], [0, 5.0, -4.1], [0, 4.2, -3.82], [0, 1.6, -3.4], [0.02, -0.32, -2.9]], (t) => 1.5 + min(1, t * 2.2) * 0.95 + t * 0.3, 30); espuma(m, 0, -0.3, -2.4, 1.6, 0.55, 30);
    // Dos bastas gruesas la amarran a las rocas, para que no se abra más.
    for (const s of [-1, 1]) { const p = [[s * 2.7, 5.0, -4.3], [s * 3.5, 3.6, -4.1], [s * 3.9, 2.0, -3.6]]; hebra(v, p, 0.07); puntadas(m, p, 0.9, 0.5); m.pon(new T.TorusGeometry(0.26, 0.07, 6, 16), ORO, { x: s * 3.9, y: 1.95, z: -3.4 }); }
    for (const [x, y, z] of [[-4.6, 1.0, -2.0], [4.7, 1.05, -2.2], [-2.6, 0.9, -1.9], [2.7, 0.9, -2.0], [-3.6, 2.3, -4.2], [3.7, 2.4, -4.4]]) P.helecho(h, x, y, z, 0.75 + az() * 0.3, az);
    for (const [x, z, s] of [[-3.2, 1.5, 0.7], [3.1, 3.1, 0.62], [-2.9, 4.6, 0.5], [3.4, -0.6, 0.8], [3.3, 11.6, 0.55], [-1.9, 12.4, 0.6], [4.6, 15.8, 0.7], [-0.9, 17.5, 0.55]]) m.pon(roca((s * 10) | 0), V, { x, y: c.y(x, z) + 0.1, z, s, ry: s * 9 });
    const K = [];
    for (let i = 0; i < 5; i++) {
      const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.56 + (i % 2) * 0.05, [a, b, d] = PASOS[i]; K.push([x, z]);
      m.torno([[0, -0.9], [r * 0.9, -0.9], [r * 1.06, -0.12], [r, 0.06], [r * 0.86, 0.13], [0, 0.15]], [a, b], { x, z, ry: i, sz: 0.92, n: i === 3 ? 6 : 11 }); m.torno([[r * 0.9, 0.1], [r * 0.8, 0.155], [0, 0.165]], d, { x, z, ry: i * 2, sz: 0.92, n: i === 3 ? 6 : 11 });
      if (i === 1) for (let k = 0; k < 5; k++) m.esfera(0.07, ['#f7d273', '#f4a9c2'][k % 2], { x: x + cos(k * 1.3) * r * 0.78, y: 0.2, z: z + sin(k * 1.3) * r * 0.7, n: 6 }); if (i === 3) for (let k = 0; k < 6; k++) m.esfera(0.05, '#c9d6cf', { x: x + cos(k * 1.047) * r * 0.72, y: 0.17, z: z + sin(k * 1.047) * r * 0.66, n: 6 });
    }
    // El hilo va de orilla a orilla y las tiene juntas.
    const hi = [[-3.5, c.y(-3.5, c.senda(-3.5) - 0.8) + 0.1, K[0][1] - 0.75], ...K.map(([x, z]) => [x, 0.08, z - 0.66]), [3.5, c.y(3.5, c.senda(3.5) - 0.8) + 0.1, K[4][1] - 0.75]]; hebra(v, hi, 0.055, 40);
    for (const [x, y, z] of [hi[0], hi.at(-1)]) carreteDeLuz(m, v, x, y - 0.12, z, 0.62);
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.hal(0, 5.4, -3.9, 3.0); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 3.4, -2.6, 6);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -4.2, 3.0, { alto: 0.8, ry: 0.6 });
    c.oso('osezna', 1.7, 1.2, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

export const LUGARES = { faro: con(alMirador, 'mirador'), molino, embarcadero: con(embarcadero, 'embarcadero', (c) => aroDelLago(c, 0.9, 2.5, -7.6, 3.7, -0.62)), garzas, vado, ninfas, arco, escalinata,
  alfiletero, telar, relojes, gata, cierre, jardin, dedal, puntada }; // (667) las propias
