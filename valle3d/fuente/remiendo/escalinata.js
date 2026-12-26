// (664) La gran escalinata en el mundo remendado: la pirámide de siempre, hecha colcha. Cada escalón tiene dos retazos, uno a cada lado de las gradas, y nunca el mismo mundo dos veces juntas; el
// hilo de luz cose cada uno con el de abajo. Arriba, el templete con sus tres agujas verdes. La gente sube, explica y espera donde siempre.
import * as T from 'three';
import { lamina } from '../enseres-ano.js';
import { TOMA } from '../gestos.js';
import { luces, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { follaje } from '../pueblo.js';
import { mezcla, paso } from '../util.js';
import { ceiba, deIsla, nevado, seto } from './arboles-orilla.js';
import { entera, hebra, ORO, puntadas } from './hilo-suelto.js';

const { abs, floor, hypot, max, PI, sin } = Math, CB = new T.Color(), HIERRO = ['#33463f', '#5b7168'], ESMERALDA = ['#1d6b4a', '#2f9468'];
const RETAZOS = {
  arena: { de: ['#c9743f', '#eab06c'], canto: '#f4cf9c' }, hierro: { de: ['#2f423c', '#5a7067'], canto: '#7d948a' }, selva: { de: ['#2f6a3c', '#5fa552'], canto: '#8cc868' },
  nieve: { de: ['#8fbfdc', '#d9eefa'], canto: '#ffffff' }, isla: { de: ['#4a3f7a', '#8272bd'], canto: '#8cc265' }, capa: { de: ['#155239', '#2f9468'], canto: '#e9b95a' },
};
const COLCHA = [['arena', 'nieve'], ['hierro', 'selva'], ['nieve', 'isla'], ['selva', 'arena'], ['isla', 'hierro'], ['capa', 'capa']];
export const escalinata = {
  ramal: [0, 5.0, 0], estorba: [[0, -3, 11.5], [-9, 3, 3.6], [9, 3, 3.6], [0, 4, 5], [-13.4, 1.2, 1.9], [13.6, 1.4, 2.2]], faroles: [[-15.5, 5.8], [15.5, 5.8]], arbol: [-14.4, 3.4], menos: { arbol: 0.8 },
  suelo: (x, z, y, H) => mezcla(y, H + 0.7, ovalo(x, z, 0, -2, 13.5, 8.6, 0.8, 1)),
  // La plaza, de losas grises con sus juntas de costura.
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 10.8, abs(z - 0.8) / 5.4); if (z > 2.6) { const r = ((x + 40) * 0.5 + (floor(z * 0.8) % 2) * 0.5) % 1, q = (z * 0.8) % 1; c.lerp(CB.set(r < 0.05 || q < 0.07 ? '#f0e4c4' : ['#9aa79f', '#8b9a90', '#a8b3ac', '#94a298'][(floor((x + 40) * 0.5 + (floor(z * 0.8) % 2) * 0.5) * 3 + floor(z * 0.8)) & 3]), 0.92 * paso(1.02, 0.94, d + (g - 0.5) * 0.08)); } else c.lerp(CB.set('#8f9a86'), 0.5 * paso(1.2, 0.9, d)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.66, Z = -3.2, N = 6, A = 1.18, W0 = 19.5, D0 = 11.6, IN = 1.36, q = 0.32;
    const medio = (s, w, d, yy, a, t) => { const P = (i, j, k) => [s * (i ? w / 2 - (j ? q : 0) : 0), j ? a : 0, (k ? 1 : -1) * (d / 2 - (j ? q : 0))], pos = [], cara = (A_, B, C, D) => { for (const p of s > 0 ? [A_, B, C, A_, C, D] : [A_, C, B, A_, D, C]) pos.push(...p); }; cara(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)); cara(P(1, 0, 1), P(1, 0, 0), P(1, 1, 0), P(1, 1, 1)); cara(P(1, 0, 0), P(0, 0, 0), P(0, 1, 0), P(1, 1, 0)); cara(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, t, { y: yy, z: Z }); };
    for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
      const w = W0 - i * IN * 2, d = D0 - i * IN * 1.45, yy = y + i * A, cual = COLCHA[i][s > 0 ? 1 : 0], M = RETAZOS[cual], zf = (t) => Z + d / 2 - q * (t / (A - 0.2)); medio(s, w, d, yy, A - 0.2, M.de);
      m.bloque(w / 2 - 0.16, 0.26, d - 0.34, M.canto, { x: s * (w / 4 - 0.08), y: yy + A - 0.13, z: Z, r: 0.07 });
      const xs = (n, f) => { for (let k = 0; k < n; k++) f(s * mezcla(2.95, w / 2 - 0.7, n > 1 ? k / (n - 1) : 0.5), k); }, n = max(2, Math.round((w / 2 - 3) / 1.15));
      if (cual === 'arena') for (const [t, l] of [[0.22, '#b9622f'], [0.55, '#f4cf9c'], [0.78, '#d68747']]) m.caja(w / 2 - 0.5, 0.1, 0.08, l, { x: s * (w / 4 - 0.05), y: yy + t, z: zf(t) + 0.02, rx: -0.3 });
      if (cual === 'hierro') { xs(n, (x) => { m.esfera(0.07, '#c9d6cf', { x, y: yy + 0.84, z: zf(0.84) + 0.02, n: 7 }).bloque(0.5, 0.52, 0.08, ORO, { x, y: yy + 0.42, z: zf(0.42), rx: -0.3, r: 0.05 }); v.bloque(0.34, 0.36, 0.08, '#ffc65c', { x, y: yy + 0.42, z: zf(0.42) + 0.05, rx: -0.3, r: 0.04 }); }); }
      if (cual === 'selva') xs(n * 2, (x, k) => follaje(h, x, yy + (k % 2 ? 0.3 : 0.72), zf(0.4) + 0.08, 0.3 + az() * 0.12, k % 3 ? ['#2f7a45', '#8fcf6a'] : ['#3a8a4a', '#f4a9c2'], k, true));
      if (cual === 'nieve') xs(n * 2 + 1, (x, k) => m.cil(0.09, 0.012, 0.34 + (k % 3) * 0.16, '#f4fbff', { x, y: yy + A - 0.42 - (k % 3) * 0.08, z: Z + d / 2 - 0.2, n: 6, rx: PI }));
      if (cual === 'isla') xs(n, (x, k) => { for (const [a, t] of [[-0.14, 0.34], [0.1, 0.56], [0.26, 0.28]]) { const g = new T.ConeGeometry(0.11, t * 1.5, 5); v.pon(g, entera(g, k % 2 ? [2.4, 2.36, 2.86] : [2.2, 2.62, 2.88]), { x: x + a, y: yy + A - 0.02 + (i < 5 ? t * 0.6 : 0), z: Z + d / 2 - 0.42, rz: -a }); } });
      if (cual === 'capa') xs(3, (x) => m.tubo([[x, yy + 0.06, zf(0.06) + 0.04], [x, yy + 0.9, zf(0.9) + 0.04]], 0.12, '#3fae7c', { n: 6, tramos: 2 }));
      // El hilo cose cada retazo con el de abajo.
      if (i) { const p = [[s * 2.7, yy + 0.05, Z + d / 2 + 0.06], [s * (w / 2 - 0.05), yy + 0.05, Z + d / 2 + 0.06]]; hebra(v, p, 0.055, 2); puntadas(m, p, 0.85, 0.5, 0.055); }
    }
    // Las gradas, con sus alfardas de hierro y oro y un farol de aguja en cada arranque.
    const top = y + N * A, zp = Z + D0 / 2 + 1.7, zt = Z + (D0 - (N - 1) * IN * 1.45) / 2 - 0.1, ne = 26; for (let i = 0; i < ne; i++) { const t = i / ne, yy = mezcla(y, top, (i + 1) / ne); m.bloque(3.7, (top - y) / ne + 0.3, 0.5, i % 2 ? '#efe4cc' : '#dccfae', { y: yy - (top - y) / ne / 2 - 0.15, z: mezcla(zp, zt, t) - 0.1, r: 0.04 }); }
    const l0 = hypot(zp - zt, top - y), an = Math.atan2(top - y, zp - zt), farol = (x, Y, z, s) => { m.torno([[0, 0], [0.5, 0], [0.5, 0.16], [0.24, 0.3], [0.2, 0.95], [0.42, 1.12], [0.42, 1.2], [0, 1.2]], HIERRO, { x, y: Y, z, s, n: 8 }).cil(0.52, 0.02, 1.1, ESMERALDA, { x, y: Y + 2.5 * s, z, s, n: 8 }).esfera(0.09, ORO, { x, y: Y + 3.08 * s, z, s, n: 8 }); v.cil(0.26, 0.34, 0.76, '#ffe2ae', { x, y: Y + 1.58 * s, z, s, n: 8 }); c.hal(x, Y + 1.6 * s, z, 2.1 * s); c.lamp(x, Y + 1.9 * s, z + 0.8, 7 * s); };
    for (const s of [-1, 1]) { m.bloque(0.66, 0.95, l0 + 0.5, '#5b7168', { x: s * 2.2, y: (y + top) / 2 + 0.02, z: (zp + zt) / 2, rx: an, r: 0.08 }).bloque(0.16, 0.12, l0 + 0.4, ORO, { x: s * 1.98, y: (y + top) / 2 + 0.42, z: (zp + zt) / 2 + 0.24, rx: an, r: 0.04 }); m.bloque(1.25, 1.25, 1.3, HIERRO, { x: s * 2.35, y: y + 0.5, z: zp + 0.35, r: 0.1 }).bloque(1.45, 0.2, 1.5, ORO, { x: s * 2.35, y: y + 1.2, z: zp + 0.35, r: 0.06 }); farol(s * 2.35, y + 1.28, zp + 0.35, 0.86); farol(s * 7.6, c.y(s * 7.6, 4.2) - 0.04, 4.2, 1.15); }
    // El templete: tres puertas con luz, cortina de tela verde y una aguja entre dos más chicas.
    const Zt = Z - 0.5; m.bloque(6.0, 0.3, 3.0, '#efe4cc', { y: top + 0.1, z: Zt, r: 0.06 }); for (const x of [-2.55, -0.95, 0.95, 2.55]) m.cil(0.3, 0.26, 1.95, HIERRO, { x, y: top + 1.15, z: Zt + 1.0, n: 8 }).cil(0.36, 0.36, 0.14, ORO, { x, y: top + 0.36, z: Zt + 1.0, n: 8 }).cil(0.36, 0.36, 0.14, ORO, { x, y: top + 1.96, z: Zt + 1.0, n: 8 });
    m.bloque(5.8, 1.9, 1.5, '#41524d', { y: top + 1.15, z: Zt - 0.55, r: 0.06 }); for (const x of [-1.75, 0, 1.75]) { m.caja(1.0, 1.75, 0.1, '#1c2b29', { x, y: top + 1.05, z: Zt + 0.25 }); v.bloque(0.62, 1.1, 0.06, '#ffb84a', { x, y: top + 0.85, z: Zt + 0.32, r: 0.1 }); c.hal(x, top + 1.0, Zt + 1.3, 1.5); for (const s of [-1, 1]) m.bloque(0.26, 1.5, 0.12, ESMERALDA, { x: x + s * 0.42, y: top + 1.12, z: Zt + 0.36, rz: s * 0.09, r: 0.05 }); }
    m.bloque(6.3, 0.34, 3.1, ORO, { y: top + 2.22, z: Zt, r: 0.06 }); for (const [x, r, a] of [[0, 1.35, 3.6], [-2.1, 0.85, 2.2], [2.1, 0.85, 2.2]]) m.cil(r, 0.03, a, ESMERALDA, { x, y: top + 2.4 + a / 2, z: Zt, n: 8 }).cil(r + 0.08, r + 0.08, 0.14, ORO, { x, y: top + 2.46, z: Zt, n: 8 }).esfera(0.13, ORO, { x, y: top + 2.45 + a, z: Zt, n: 8 });
    c.lamp(0, top + 1.3, Zt + 2.6, 6.5);
    for (const s of [-1, 1]) { m.cil(0.09, 0.07, 4.4, '#5b7168', { x: s * 3.75, y: top - 2 * A + 2.1, z: Z + 0.9, n: 9 }).esfera(0.15, ORO, { x: s * 3.75, y: top - 2 * A + 4.35, z: Z + 0.9, n: 10 }); lamina(m, 12, 6, (u, w) => [s * 3.75 + 0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u), top - 2 * A + 4.15 - w * 1.15 - u * 0.1, Z + 0.9 + sin(u * 6 + s) * 0.16 * u], '#ff8420', 0.03); }
    // La gente: unos suben, otra señala, y el guía explica.
    const esc = (t) => [mezcla(y, top, t) + 0.02, mezcla(zp, zt, t) + 0.1]; { const [a, b] = esc(0.34); c.oso('osezno', -0.8, b, { y: a, alto: 1.95, ry: PI - 0.35, t: 1.1, guarda: true }); const [a2, b2] = esc(0.62); c.oso('dama', 0.75, b2, { y: a2, alto: 2.3, ry: 0.15, t: 2, pose: { saluda: 1, brazo: 0 } }); }
    c.oso('astronomo', -5.0, 4.1, { alto: 2.6, ry: 0.5, t: 1.3, pose: { manos: [null, TOMA.senala] } }); c.oso('osezna', -3.6, 4.7, { alto: 1.95, ry: PI + 0.5, t: 1.8 }); c.oso('sombrerero', 4.75, 4.0, { alto: 2.6, ry: -0.5, guarda: true, t: 1.2 }); c.oso('forastera', 6.35, 5.3, { alto: 2.5, ry: -1.1, t: 2.4 }); c.animal('venado', -11.4, 2.2, { alto: 2.1, ry: 0.5 }); c.animal('cria', -10.3, 3.1, { alto: 1.3, ry: 0.7 });
    // Un árbol de cada mundo alrededor.
    deIsla(h, -12.8, c.y(-12.8, -1.6), -1.6, 1.15, az); ceiba(h, 13.0, c.y(13, -2), -2, 1.2, az); nevado(h, 12.0, c.y(12, -5), -5, 1.6, az); seto(h, -11.6, c.y(-11.6, -5.2), -5.2, 1.5, az); for (const [x, z] of [[-10.6, 3.9], [10.8, 3.2], [-9.4, 5.6], [10.0, 5.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    for (const s of [-1, 1]) luces(c, [[s * 2.7, y + 1.6, zp + 0.4], [s * 2.4, mezcla(y, top, 0.5) + 1.2, (zp + zt) / 2 + 0.3], [s * 2.3, top + 0.7, zt + 0.3]], 0.35, 0.36); luces(c, [[-3.0, top + 2.2, Zt + 1.62], [0, top + 2.2, Zt + 1.62], [3.0, top + 2.2, Zt + 1.62]], 0.16, 0.3); for (const [i, w] of [[2, 14.4], [4, 9]]) luces(c, Array.from({ length: 7 }, (_, k) => [-w / 2 + k * w / 6, y + i * A + 0.02, Z + (D0 - i * IN * 1.45) / 2 + 0.16]).filter(([x]) => abs(x) > 2.6), 0.1, 0.4);
  },
};
