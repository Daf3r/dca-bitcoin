// (854) Las calles de «El pueblo» en la montaña tortuga: las mismas casas, con arena en vez de césped, palmeras en vez de árboles y conchas entre el zacate de duna. Solo para fotos.
import { SUYO } from '../calles.js';
import { conchita } from './plaza-mar.js';
import * as T from 'three';
import { mezcla, semilla } from './util.js';

export * from '../calles.js';

const { sin, cos, PI, abs } = Math;
const TRONCO = ['#a3835f', '#8a6b4a', '#b59670'], HOJA = ['#2f8a4e', '#5fae55', '#9ad05c'];
/** Una penca: la vara y sus hojillas, que cuelgan de los dos lados. Cada hojilla se ve por arriba y por abajo. */
function penca(m, [x, y, z], a, L, sube, az) {
  const ca = cos(a), sa = sin(a), en = (u) => [x + ca * L * u * (1 - 0.14 * u), y + sube * u - 2.5 * (L / 3) * u * u, z + sa * L * u * (1 - 0.14 * u)], pos = [], col = [], A = new T.Color(HOJA[0]), B = new T.Color(HOJA[1]), C = new T.Color(HOJA[2]), c = new T.Color();
  m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), (t) => 0.055 * (1 - t) + 0.012, '#8fae52', { n: 6, tramos: 14 });
  for (let k = 0; k < 19; k++) for (const l of [-1, 1]) {
    const u = 0.12 + (k / 18) * 0.86, w = L * 0.36 * sin(PI * mezcla(0.2, 0.93, u)) ** 0.8, p = en(u - 0.012), q = en(Math.min(1, u + 0.03)), f = en(Math.min(1.08, u + 0.13)), cae = 0.4 + 0.12 * az();
    const e = [f[0] - sa * l * w, f[1] - cae * w, f[2] + ca * l * w], h = [(p[0] + e[0]) / 2 + ca * 0.05, (p[1] + e[1]) / 2 + 0.09 * w, (p[2] + e[2]) / 2 + sa * 0.05];
    for (const [i, j, n] of [[p, h, q], [h, e, q], [q, h, p], [q, e, h]]) { pos.push(...i, ...j, ...n); for (const v of [i, j, n]) { c.copy(A).lerp(v === e ? C : B, v === p || v === q ? 0.15 : 0.55 + 0.3 * az()); c.toArray(col, col.length); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const no = g.attributes.normal.array; for (let i = 0; i < no.length; i += 3) if (no[i + 1] < 0) for (const j of [0, 1, 2]) no[i + j] *= -1; // la luz entra pareja en la copa
  m.pon(g, new Float32Array(col));
}
/** Una palmera de cerca: el tronco cimbrado con sus anillos, once pencas y un racimo de cocos. */
function palmera(m, x, z, k) {
  const az = semilla(Math.round(abs(x) * 10)), l = x > 0 ? -1 : 1, eje = (t) => [x + l * 1.1 * k * t * t, -0.3 + 4.9 * k * t, z + 0.25 * k * t];
  m.tubo(Array.from({ length: 9 }, (_, i) => eje(i / 8)), (t) => k * (0.3 - 0.13 * t + 0.12 * (1 - t) ** 7 + 0.022 * abs(sin(t * 15 * PI))), (_x, _y, _z, i) => TRONCO[Math.floor(i / 30) % 3], { n: 14, tramos: 60, tapas: false });
  const c = eje(1);
  for (let i = 0; i < 5; i++) m.esfera(0.24 * k, ['#8a5a2c', '#9c6a34', '#77963f'][i % 3], { x: c[0] + cos(i * 1.26) * 0.27 * k, y: c[1] - 0.26 * k, z: c[2] + sin(i * 1.26) * 0.27 * k, sy: 1.15, n: 14 });
  for (let i = 0; i < 11; i++) penca(m, [c[0], c[1] - 0.05, c[2]], (i / 11) * 2 * PI + (az() - 0.5) * 0.3, (2.6 + az() * 0.5) * k, (i % 2 ? 0.7 : 1.5) * k, az);
}
/** La orilla de la calle: zacate de duna en matas sueltas, piedritas y alguna concha. */
function duna(m, W, z, semi) {
  const az = semilla(semi);
  for (let i = 0; i < 26; i++) {
    const x = -W / 2 + ((i + az()) * W) / 26, zz = z + 0.5 + az() * 1.1;
    if (i % 5 === 2) m.en({ x, y: -0.06, z: zz, rx: -0.9, ry: (az() - 0.5) * 1.6, s: 0.3 + az() * 0.14 }, () => m.pon(...conchita(['#f0705a', '#fff3e0', '#f9b7a6', '#bfe6dc'][i % 4])));
    else if (i % 5 === 4) for (let j = 0; j < 3; j++) m.esfera(0.1 + az() * 0.1, ['#e8dcc6', '#c9b8a0', '#f0c9b4'][j], { x: x + j * 0.24, y: 0, z: zz + az() * 0.2, sy: 0.6, n: 12 });
    else for (let j = 0; j < 9; j++) { const b = az() * 2 * PI, t = 0.14 + az() * 0.24, alto = 0.45 + az() * 0.5; m.tubo([[x + cos(b) * 0.08, -0.3, zz + sin(b) * 0.08], [x + cos(b) * t * 0.6, -0.3 + alto * 0.75, zz + sin(b) * t * 0.6], [x + cos(b) * t * 1.7, -0.3 + alto, zz + sin(b) * t * 1.7]], (q) => 0.042 * (1 - q) + 0.006, ['#b9b06a', '#9fae5c', '#d8c98a'][j % 3], { n: 5, tramos: 5 }); }
  }
}
Object.assign(SUYO, { solar: ['#ead29c', 'seca'], arbol: palmera, pradera: duna });
