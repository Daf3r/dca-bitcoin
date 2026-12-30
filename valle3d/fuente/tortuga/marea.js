// Lo que faltaba atrás y a los lados, para que el mundo se pueda mirar por los ocho lados: el llano de la marea al poniente (pozas, el corral de nidos, la ramada de
// los pescadores y un cocotal ralo) y, en la playa, la boca del túnel vestida de concha, las tablas y los nidos marcados. Todo lo del llano va en una sola malla.
import * as T from 'three';
import { cuernos, manta, MAR, palmaDosAguas, red, soga, valva } from './piezas-mar.js';
import { mate } from './materiales.js';
import { conchaTirada, rinonina } from './costa.js';
import { lancha } from './lanchas.js';
import { mezcla, Modelo, semilla } from './util.js';

const { sin, cos, PI, abs, max, hypot } = Math, ARO = PI * 2;
let bej = null, con = null;
/** Una mata de riñonina echada en la arena. */
export function bejucoDePlaya(m, az) { bej ??= rinonina(); m.pon(bej, bej.attributes.color ? tinte(bej, az() < 0.5 ? '#8fb56a' : '#78a672') : '#8fb56a'); }
/** El color propio de la forma, por el tono de quien la siembra (como hace la siembra del valle). */
const tinte = (g, c) => { const a = g.attributes.color.array, q = new T.Color(c), r = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { r[i] = a[i] * q.r; r[i + 1] = a[i + 1] * q.g; r[i + 2] = a[i + 2] * q.b; } return r; };
const conchas = (m, x, y, z, s, ry, c) => { con ??= conchaTirada(); m.pon(con, tinte(con, c), { x, y, z, s, ry }); };

/** Un cocotero ralo, para verse de lejos: tronco de tres lados y nueve hojas de dos paños. Unos 170 triángulos. */
export function cocotero(m, x, y, z, alto, cae, hacia, az) {
  const dx = cos(hacia) * cae, dz = sin(hacia) * cae, eje = (u) => [x + dx * u * u, y + alto * u - 0.1, z + dz * u * u], [cx, cy, cz] = eje(1), P = [], K = [], A = new T.Color('#4f9a55'), B = new T.Color('#a5cf66');
  m.tubo([0, 0.25, 0.5, 0.75, 1].map(eje), (t) => 0.26 - 0.1 * t, (_x, _y, _z, i) => (Math.floor(i / 5) % 2 ? '#937453' : '#b0926f'), { n: 4, tramos: 6, tapas: false });
  for (let h = 0; h < 9; h++) {
    const a = (h / 9) * ARO + (az() - 0.5) * 0.4, L = 2.9 + az() * 0.7, sube = 1.1 + az() * 1.1, ca = cos(a), sa = sin(a), r = (u) => [cx + ca * L * u, cy + sube * u - 3.1 * u * u, cz + sa * L * u];
    for (let k = 0; k < 4; k++) for (const l of [-1, 1]) { const u0 = k / 4, u1 = (k + 1) / 4, w = (u) => 0.86 * sin(PI * mezcla(0.12, 0.96, u)) ** 0.8, b = (u) => { const q = r(u), v = w(u); return [q[0] - sa * l * v, q[1] - 0.36 * v, q[2] + ca * l * v]; }, a0 = r(u0), a1 = r(u1), b0 = b(u0), b1 = b(u1); for (const t of l > 0 ? [[a0, b0, a1], [a1, b0, b1]] : [[a0, a1, b0], [a1, b1, b0]]) for (const v of t) { P.push(...v); const q = A.clone().lerp(B, v === b0 || v === b1 ? 0.75 : 0.15); K.push(q.r, q.g, q.b); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i += 3) if (n[i + 1] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; } m.pon(g, new Float32Array(K));
  for (let i = 0; i < 3; i++) m.pon(new T.OctahedronGeometry(0.2, 1), '#8a5a2c', { x: cx + cos(i * 2.1) * 0.24, y: cy - 0.2, z: cz + sin(i * 2.1) * 0.24 });
}
/** Una poza que dejó la marea: orilla mojada, agua clara y honda al centro, y su ronda de piedra de coral con vida. */
export function pozaDeMarea(m, x, z, r, sem = 1, y = 0) {
  const az = semilla(sem * 37 + 5), N = 26, f = az() * 6, orilla = (a) => 1 + 0.16 * sin(a * 2 + f) + 0.08 * sin(a * 3 + f * 2), F = [[1.2, 0.015, '#c9a26c'], [1.03, 0.05, '#a9855a'], [0.98, 0.055, '#e8f6ec'], [0.93, 0.055, '#6fd6c6'], [0.7, 0.055, '#2fb3a8'], [0.36, 0.055, '#1b8f98'], [0.001, 0.055, '#17818f']];
  const derecha = (g) => { const Q = g.attributes.normal; if (Q.getY(N + 3) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < Q.array.length; i++) Q.array[i] *= -1; } }; // las caras, hacia arriba
  for (const [de, hasta, tela] of [[0, 2, 'arena'], [2, F.length - 1, 'charca']]) m.es(tela, () => { m.pon(...manta(hasta - de, N, (i, j) => { const a = (j / N) * ARO, [k, h, c] = F[i + de], R = r * k * orilla(a); return [x + cos(a) * R, y + h, z + sin(a) * R * 0.72, c]; })); derecha(m.partes.at(-1)); });
  for (let i = 0; i < Math.round(r * 1.9); i++) { const a = i * 2.4 + az(), R = r * orilla(a) * (1.02 + az() * 0.12), s = 0.3 + az() * 0.42; m.pon(new T.SphereGeometry(s, 7, 4), ['#e2b9a0', '#d2a890', '#ecd6bc', '#c9927f'][i % 4], { de: 'estrella', x: x + cos(a) * R, y: y + s * 0.22, z: z + sin(a) * R * 0.72, sy: 0.62, ry: az() * 6 }); }
  const q = (a, k) => [x + cos(a) * r * k, z + sin(a) * r * k * 0.72]; { const [a, b] = q(f, 0.9); m.en({ x: a, y, z: b }, () => ramitas(m, 1.0, MAR.coral, MAR.rosa)); } { const [a, b] = q(f + 2.2, 0.94); m.en({ x: a, y, z: b }, () => ramitas(m, 0.8, '#a77be0', '#d3b6f5')); } { const [a, b] = q(f + 4, 0.92); m.en({ x: a, y, z: b }, () => m.esfera(0.5, [MAR.palma, MAR.miel], { sy: 0.7, n: 9 })); }
}
/** Un coral de lejos: cinco varitas con su punta clara. */
const ramitas = (m, s, a, b) => { for (let i = 0; i < 5; i++) m.cil(0.05 * s, 0.11 * s, 1.1 * s, [a, b], { x: cos(i * 1.26) * 0.22 * s, y: 0.45 * s, z: sin(i * 1.26) * 0.22 * s, rz: -cos(i * 1.26) * 0.42, rx: sin(i * 1.26) * 0.42, n: 5 }); };
/** El corral de nidos: la arena cercada donde se guardan los huevos hasta que nacen. Cada nido, su estaquita con lazo; la mitad, con techo de palma para que no se caliente. */
export function corralDeNidos(m, { w = 8.4, d = 6, filas = 4, cols = 6 } = {}) {
  const az = semilla(77);
  m.pon(...manta(2, 2, (i, j) => [(j / 2 - 0.5) * (w - 0.3), 0.05, (i / 2 - 0.5) * (d - 0.3), '#d3ac74']));
  const postes = [[-w / 2, -d / 2], [0, -d / 2], [w / 2, -d / 2], [w / 2, 0], [w / 2, d / 2], [1.1, d / 2], [-1.1, d / 2], [-w / 2, d / 2], [-w / 2, 0]];
  for (const [x, z] of postes) m.cil(0.08, 0.1, 1.5, MAR.tronco, { x, y: 0.7, z, n: 6 }).esfera(0.12, MAR.coral, { x, y: 1.5, z, n: 7 });
  for (let i = 0; i < postes.length; i++) { if (i === 5) continue; const [a, b] = postes[i], [c, e] = postes[(i + 1) % postes.length]; for (const h of [0.45, 1.05]) soga(m, [a, h, b], [c, h, e], 0.03); }
  for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const x = (j + 0.5 - cols / 2) * (w - 1) / cols, z = (i + 0.5 - filas / 2) * (d - 1) / filas; m.esfera(0.34, '#e6c48e', { x, y: 0.03, z, sy: 0.32, n: 7, m: 4 }).cil(0.022, 0.026, 0.62, MAR.tronco3, { x: x + 0.3, y: 0.32, z, n: 3 }).caja(0.22, 0.16, 0.03, [MAR.coral, MAR.poza, MAR.miel][(i + j) % 3], { x: x + 0.3, y: 0.58, z, rz: (az() - 0.5) * 0.3 }); }
  // La sombra: palma sobre cuatro horcones, solo en la mitad de atrás.
  for (const [x, z] of [[-w / 2 + 0.5, -0.1], [w / 2 - 0.5, -0.1], [-w / 2 + 0.5, -d / 2 + 0.4], [w / 2 - 0.5, -d / 2 + 0.4]]) m.cil(0.08, 0.1, 2.1, MAR.tronco, { x, y: 1.0, z, n: 6 });
  m.en({ y: 2.0, z: -d / 4 - 0.02 }, () => palmaDosAguas(m, w - 0.6, 2.4, 0.7, { a: 0.3, capas: 2, sem: 6, fleco: 0.24 }));
}
/** La ramada de los pescadores: palma, una red tendida a secar y dos lanchas boca arriba. */
function ramada(m) {
  for (const [x, z] of [[-2.3, -1.4], [2.3, -1.4], [-2.3, 1.4], [2.3, 1.4]]) m.cil(0.12, 0.15, 2.7, MAR.tronco, { x, y: 1.3, z, n: 7 });
  m.en({ y: 2.6 }, () => palmaDosAguas(m, 5, 3.4, 1.5, { capas: 2, sem: 8 })); soga(m, [-2.3, 2.2, 1.45], [2.3, 2.2, 1.45], 0.12);
  red(m, (u, v) => [mezcla(-1.9, 1.3, u), 2.08 - v * 1.5 - 0.1 * sin(u * PI), 1.47 + 0.12 * sin(u * 9 + v * 3)], 6, 3);
  m.en({ x: 5.4, y: 0.1, z: 1.2, ry: 0.5, rz: 0.06 }, () => lancha(m, { L: 2.4, lados: 12, C: [MAR.poza, MAR.cal, MAR.coral] })); m.en({ x: 7.2, y: 0.1, z: -1.7, ry: 0.9, rz: -0.07 }, () => lancha(m, { L: 2.2, lados: 12, C: [MAR.carey, MAR.cal, MAR.miel] }));
}
/** El llano de la marea, entre el malecón del tren y la playa de atrás. */
export function llanoDeMarea(altura) {
  const m = new Modelo(), az = semilla(91); m.detalle = 0.8;
  const POZAS = [[-86, 2, 7.6, 1], [-68, 15, 5.2, 2], [-94, 19, 4.6, 3], [-63, -8, 4.4, 4], [-95, -22, 4.2, 5]];
  for (const [x, z, r, s] of POZAS) pozaDeMarea(m, x, z, r, s, altura(x, z));
  m.en({ x: -80, y: altura(-80, -17), z: -17, ry: 0.35 }, () => corralDeNidos(m)); m.en({ x: -73, y: altura(-73, 25), z: 24.6, ry: 0.1 }, () => ramada(m));
  const lejos = (x, z, r) => POZAS.every(([a, b, k]) => hypot(x - a, (z - b) / 0.72) > k * 1.25 + r) && hypot(x + 80, z + 17) > 6 + r && hypot(x + 70, z - 24.6) > 7 + r;
  for (const [x, z, h] of [[-58, 4, 7.4], [-55.4, 7.6, 6.2], [-76, 7.6, 7.8], [-97.5, 5, 7.2], [-95.4, 9.8, 6.2], [-92, -8.6, 7.6], [-97.6, -15.5, 6.8], [-84, 14.6, 6.6], [-60, 21, 7], [-97, 28, 7.4], [-88.6, 26.4, 6.4]]) cocotero(m, x, altura(x, z), z, h, 1 + az() * 1.4, az() * 6, az);
  for (let i = 0; i < 44; i++) { const x = mezcla(-99, -52, az()), z = mezcla(-24, 28, az()); if (!lejos(x, z, 1)) continue; const y = altura(x, z); if (y < -0.05) continue; if (i % 3 === 0) m.en({ x, y: y + 0.02, z, s: 1.3 + az() * 0.7, ry: az() * 6 }, () => bejucoDePlaya(m, az)); else conchas(m, x, y + 0.02, z, 1.6 + az(), az() * 6, [MAR.cal, MAR.rosa, MAR.coral, '#ffd9a0'][i % 4]); }
  const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; o.layers.set(1); return o;
}

/** La boca del túnel de la playa: una concha por ceja y dos corales a los lados. Se pone en el sitio de la boca, mirando a +z; `y`, lo alto de la clave. */
export function cejaDeConcha(m, y) {
  m.en({ y: y - 0.25, z: 0.42, rx: -0.12 }, () => valva(m, { alto: 2.5, ancho: 1.2, rayos: 11, n: 3, C: [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa] }));
  for (const l of [-1, 1]) m.en({ x: 3.7 * l, y: -0.6, z: 0.6 }, () => cuernos(m, 1.15, l > 0 ? ['#ff8a4c', '#ffbe86'] : ['#a77be0', '#d3b6f5'], 3 + l, 2));
}
/** Las tablas clavadas en la arena, junto a la ramada: tres, cada una con su raya. */
export function tablas(m, suelo) {
  [[0, MAR.coral, MAR.cal, 0.1], [0.95, MAR.poza, MAR.miel, -0.08], [1.85, MAR.miel, MAR.coral, 0.13]].forEach(([dx, a, b, g], i) => m.en({ x: dx, y: suelo(dx) - 0.35, rz: g, rx: -0.12, ry: 0.15 * (i - 1) }, () => { const h = 2.9 - i * 0.22; m.pon(...manta(12, 12, (p, q) => { const t = p / 12, an = (q / 12) * ARO, w = 0.34 * sin(PI * mezcla(0.08, 0.995, t)) ** 0.62; return [cos(an) * w, t * h, sin(an) * max(0.02, w * 0.18), abs(cos(an)) < 0.3 || abs(t - 0.62) < 0.05 ? b : a]; }, true)); }));
}
/** Un nido marcado en la playa: tres estacas, su lazo y el montoncito de arena. */
export function nido(m, c = MAR.coral) { m.esfera(0.55, '#e6c793', { y: 0.02, sy: 0.3, n: 12 }); const P = [0, 1, 2].map((i) => [cos(i * 2.094 + 0.4) * 0.95, sin(i * 2.094 + 0.4) * 0.95]); P.forEach(([x, z], i) => { m.cil(0.035, 0.045, 1.0, MAR.tronco3, { x, y: 0.42, z, n: 6 }).esfera(0.07, c, { x, y: 0.94, z, n: 7 }); const [a, b] = P[(i + 1) % 3]; soga(m, [x, 0.72, z], [a, 0.72, b], 0.05, 0, 0.022, c); }); }
