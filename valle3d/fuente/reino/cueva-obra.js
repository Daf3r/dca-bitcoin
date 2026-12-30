// (659) La cueva del reino, detrás de la misma cascada: una galería labrada. La bóveda es de sillares, con arcos sobre columnas; el piso, de losas; la poza, un estanque con su brocal;
// y detrás de cada cristal, una ventana de vidrios que se enciende con él. Los cristales, el farolero, su paseo y la cámara no cambian. Toma el lugar de ../cueva-obra.js.
import * as T from 'three';
import { piedra, tallada } from './canteria.js';
import { mezcla, paso, semilla } from './util.js';

const { sin, cos, PI, hypot, abs, max, min, floor, atan2 } = Math;
const TONOS = ['#7f84a6', '#8d92b2', '#747a9c', '#999cb8', '#6c7294'], CLARA = ['#a8a9c2', '#b6b4c8', '#9a9cb8'], MEZCLA = '#4d547a', ORO = '#c9a25a';
export const ALZA = 0.36;
/** (878) Aquí todo es de sillares, que ya traen su piedra. */
export const PIEL_CUEVA = { cabeza: '', color: '', normal: '', brillo: '' };
/** La pared va pareja: aquí no hay roca que se meta ni se salga. */
export const bulto = () => 1;
export const honda = () => 0;
export function pisoDe(x, z, { ANCHA, enPoza }) { return mezcla(-0.95, 0.34 * paso(0.86, 0.9, abs(x) / ANCHA(z)), paso(0.98, 1.02, enPoza(x, z))); }
/** Dónde va cada arco. Entre el segundo y el tercero quedan los cristales. */
const ARCOS = [[2.5, 0.5], [9.75, 0.62], [13.6, 0.62], [17.4, 0.62]], PORTAL = [[0.12, 0.42], [0.78, 0.4], [1.42, 0.4]];

export function labra(m, c) {
  const { az, ANCHA, ALTA, enPoza, NACEN, angosta, POZA } = c, L = 0.1;
  /** Un punto de la bóveda: `a`, el giro; `f`, cuánto se mete. */
  const P = (a, z, f = 0) => { const k = 0.86 + 0.14 * abs(sin(a)); return [-cos(a) * (ANCHA(z) - f), max(-0.4, sin(a) * (ALTA(z) - f) * k), z]; };
  // ── La bóveda: sillares trabados sobre una pared oscura que hace de junta ──
  const pos = [], col = [], C = new T.Color(), cara = (q, tono) => {
    C.set(tono);
    // Que mire hacia adentro.
    const [p0, p1, p2] = q.map((v) => new T.Vector3(...v)), n = p1.clone().sub(p0).cross(p2.clone().sub(p0)), hacia = new T.Vector3(0, 3, p0.z).sub(p0), w = n.dot(hacia) < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    for (const i of w) { pos.push(...q[i]); C.toArray(col, col.length); }
  };
  const Z = [-1.2]; for (let z = -0.35; z < 26.4; z += z < 3 ? 0.62 : z < 12 ? 1.06 : 1.5) Z.push(z);
  const N = 15, A0 = -0.1, A1 = PI + 0.1;
  for (let j = 0; j < Z.length - 1; j++) {
    const z0 = Z[j], z1 = Z[j + 1], corre = j % 2 ? 0.5 : 0;
    for (let i = -1; i < N; i++) {
      const a = mezcla(A0, A1, max(0, (i + corre) / N)), b = mezcla(A0, A1, min(1, (i + 1 + corre) / N));
      if (b - a < 0.02) continue;
      const da = 0.024 / ANCHA((z0 + z1) / 2), t = az() < 0.12 ? CLARA[floor(az() * 3)] : TONOS[floor(az() * 5)];
      cara([P(a + da, z0 + 0.024, L), P(b - da, z0 + 0.024, L), P(b - da, z1 - 0.024, L), P(a + da, z1 - 0.024, L)], t);
      cara([P(a - 0.012, z0 - 0.04, L * 0.4), P(b + 0.012, z0 - 0.04, L * 0.4), P(b + 0.012, z1 + 0.04, L * 0.4), P(a - 0.012, z1 + 0.04, L * 0.4)], MEZCLA);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));

  // ── Los arcos: dovelas sobre columnas con basa y capitel ──
  const arco = (z, w, f0, f1, n, tonos, desde = 0) => { for (let i = 0; i < n; i++) {
    const a = mezcla(desde, PI - desde, i / n) + 0.0025, b = mezcla(desde, PI - desde, (i + 1) / n) - 0.0025, q = [];
    const S = [P(a, z, f0), P(b, z, f0), P(b, z, f1), P(a, z, f1)].map(([x, y]) => [x, y]), t = tonos[i % tonos.length];
    const F = S.map(([x, y]) => [x, y, z + w / 2]), B = S.map(([x, y]) => [x, y, z - w / 2]);
    for (const [k, s] of [[F, 1], [B, -1]]) for (const o of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) q.push(...k[o]);
    for (const [k, l] of [[2, 3], [3, 0], [1, 2]]) for (const p of [F[k], B[k], B[l], F[k], B[l], F[l]]) q.push(...p);
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.computeVertexNormals();
    // Las caras de frente dependen de para dónde corre la vuelta: si salió al revés, se voltea.
    if (e.attributes.normal.getZ(0) < 0) { const p = e.attributes.position.array; for (let k = 0; k < p.length; k += 9) for (let v = 0; v < 3; v++) { const w1 = p[k + 3 + v]; p[k + 3 + v] = p[k + 6 + v]; p[k + 6 + v] = w1; } e.computeVertexNormals(); }
    m.pon(e, i === floor(n / 2) && n % 2 ? CLARA[1] : t);
  } };
  PORTAL.forEach(([z, w], i) => { arco(z, w, -0.05, 0.36 - i * 0.02, 17, i % 2 ? [TONOS[3], TONOS[1]] : [CLARA[0], TONOS[0]], 0); });
  for (const [z, w] of ARCOS) {
    const a0 = Math.asin(min(0.9, 2.62 / (ALTA(z) * 0.9)));
    arco(z, w, -0.05, 0.46, 21, [CLARA[0], TONOS[3], TONOS[1]], a0);
    for (const s of [-1, 1]) {
      const [x] = P(a0, z, 0.2), X = s * abs(x), y0 = -0.02;
      m.pon(piedra(1.16, 0.34, w + 0.5, 0.06), CLARA[0], { x: X, y: y0 + 0.17, z }).pon(tallada(new T.CylinderGeometry(0.42, 0.52, 0.26, 10, 1)), CLARA[2], { x: X, y: y0 + 0.46, z });
      m.pon(new T.CylinderGeometry(0.34, 0.38, 1.7, 12, 1), [TONOS[2], CLARA[2]], { x: X, y: y0 + 1.42, z });
      m.pon(tallada(new T.CylinderGeometry(0.56, 0.34, 0.36, 8, 1)), CLARA[1], { x: X, y: y0 + 2.4, z }).pon(piedra(1.2, 0.22, w + 0.44, 0.05, true), CLARA[0], { x: X, y: y0 + 2.68, z }).pon(new T.TorusGeometry(0.4, 0.045, 5, 12).rotateX(PI / 2), ORO, { x: X, y: y0 + 2.2, z });
      // Lo que queda entre la columna y la pared.
      m.caja(0.9, 2.9, w * 0.8, TONOS[2], { x: X + s * 0.62, y: 1.2, z });
    }
  }
  // Tres nervios a lo largo, de arco a arco, con una clave donde se cruzan.
  for (const k of [0.32, 0.5, 0.68]) { m.tubo(Array.from({ length: 12 }, (_, i) => P(PI * k, mezcla(1.6, 17.4, i / 11), 0.12)), 0.13, CLARA[2], { n: 6, tramos: 30 }); for (const [z] of ARCOS) m.pon(tallada(new T.IcosahedronGeometry(0.3, 0)), k === 0.5 ? ORO : CLARA[1], { x: P(PI * k, z, 0.5)[0], y: P(PI * k, z, 0.5)[1], z }); }

  // ── El piso: losas trabadas, el estanque y su brocal ──
  const [px, pz, rx, rz] = [POZA[0] * angosta + (1 - angosta) * 0.9, POZA[1], POZA[2] * angosta, POZA[3]];
  // La junta del piso, con el hueco del estanque: queda por encima del agua, para que no asome entre las losas.
  const llano = new T.Shape([[-12, -2], [12, -2], [12, 28], [-12, 28]].map((q) => new T.Vector2(...q))), hueco = new T.Path(); hueco.absellipse(px, pz, rx, rz, 0, 2 * PI, false); llano.holes.push(hueco);
  { const q = new T.ShapeGeometry(llano, 30).rotateX(PI / 2); q.index.array.reverse(); q.computeVertexNormals(); m.pon(q, MEZCLA, { y: -0.1 }); }
  const fondo = tallada(new T.CylinderGeometry(1, 0.94, 0.95, 26, 1, true)); fondo.index?.array.reverse();
  { const p = fondo.attributes.position.array; for (let k = 0; k < p.length; k += 9) for (let v = 0; v < 3; v++) { const w = p[k + 3 + v]; p[k + 3 + v] = p[k + 6 + v]; p[k + 6 + v] = w; } fondo.computeVertexNormals(); }
  m.pon(fondo, '#3b4a68', { x: px, y: -0.47, z: pz, sx: rx, sz: rz });
  for (let j = 0, z = -0.7; z < 25; j++, z += 0.92) for (let i = -7; i <= 7; i++) {
    const w = 1.42, x = (i + (j % 2) / 2) * w, orilla = ANCHA(z) - 0.1;
    if (abs(x) - w / 2 > orilla || [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].some(([p, q]) => enPoza(x + (p * w) / 2, z + q * 0.44) < 1)) continue;
    m.pon(piedra(w - 0.02, 0.12, 0.9, 0.022, false, true), c.alCamino(x, z) < 1.1 ? CLARA[floor(az() * 3)] : TONOS[floor(az() * 5)], { x, y: -0.07 + (az() - 0.5) * 0.02, z });
  }
  // Alrededor, dos vueltas de losas en abanico, un dedo más abajo que las otras; y encima, el brocal.
  const vuelta = (n, r0, r1, y, alto, tonos, corre = 0) => { for (let i = 0; i < n; i++) {
    const a = ((i + corre) / n) * 2 * PI + 0.006, b = ((i + 1 + corre) / n) * 2 * PI - 0.006, E = [[a, r0], [b, r0], [b, r1], [a, r1]].map(([g, r]) => [px + sin(g) * (rx + r), pz + cos(g) * (rz + r)]), q = [];
    for (const o of [0, 3, 1, 1, 3, 2]) q.push(E[o][0], y, E[o][1]);
    if (alto) for (const [k, l] of [[1, 0], [2, 1], [3, 2], [0, 3]]) for (const [v, h] of [[k, 0], [l, 0], [l, 1], [k, 0], [l, 1], [k, 1]]) q.push(E[v][0], y - alto * (1 - h), E[v][1]);
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.computeVertexNormals();
    if (e.attributes.normal.getY(0) < 0) { const p = e.attributes.position.array; for (let k = 0; k < p.length; k += 9) for (let v = 0; v < 3; v++) { const w1 = p[k + 3 + v]; p[k + 3 + v] = p[k + 6 + v]; p[k + 6 + v] = w1; } e.computeVertexNormals(); }
    m.pon(e, tonos[i % tonos.length]);
  } };
  vuelta(24, 0.3, 0.98, -0.03, 0, [TONOS[1], TONOS[0], TONOS[3]]); vuelta(24, 0.98, 1.66, -0.034, 0, [TONOS[2], TONOS[0], TONOS[4]], 0.5);
  vuelta(24, -0.06, 0.4, 0.2, 0.42, [CLARA[0], CLARA[2], CLARA[1]]);

  // ── Las ventanas de vidrios, a los dos lados, donde ninguna repisa las tapa ──
  const VIDRIO = ['#5fd0c8', '#a98cf0', '#f08ab8', '#f2bd62', '#6fa4f4', '#f3e9d2', '#7ed39a'], v = semilla(91);
  const ventana = (s, z, y0, w, h) => {
    // La pared se echa hacia adentro al subir: la ventana, igual.
    const a = Math.asin(min(0.9, (y0 + h * 0.42) / (ALTA(z) * 0.9))), x = ANCHA(z) * cos(a) - 0.06, echa = atan2(sin(a) * ANCHA(z), cos(a) * ALTA(z) * 0.9), y = y0 + h * 0.42;
    m.en({ x: s * x, y, z, ry: (-s * PI) / 2 }, () => m.en({ rx: echa }, () => m.en({ y: -h * 0.42 }, () => {
      const forma = (k, y = 0) => { const q = new T.Shape(), b = (w / 2) * k, f = h - w * 0.55; q.moveTo(-b, y).lineTo(b, y).lineTo(b, f).quadraticCurveTo(b, f + w * 0.5 * k, 0, f + w * 0.86 * k).quadraticCurveTo(-b, f + w * 0.5 * k, -b, f).lineTo(-b, y); return q; };
      m.placa(forma(1.34, -0.2), 0.2, CLARA[0], { z: -0.02 }).placa(forma(1.08, -0.04), 0.24, TONOS[2], { z: 0.0 });
      // Los vidrios: rombos de cinco tonos claros, que toman el color de su cristal.
      const n = 4, f = 7, p = [], cc = [], K = new T.Color(), dentro = (qx, qy) => abs(qx) < w / 2 && qy > 0 && (qy < h - w * 0.55 || hypot(qx / (w / 2), (qy - (h - w * 0.55)) / (w * 0.86)) < 0.98);
      for (let j = 0; j <= f * 2; j++) for (let i = -n; i <= n; i++) { const dx = w / n / 2, dy = h / f / 2, cx = (i + (j % 2) / 2) * dx * 2, cy = j * dy, q = [[0, -dy * 0.93], [dx * 0.9, 0], [0, dy * 0.93], [-dx * 0.9, 0]].map(([e, u]) => [cx + e, cy + u]); if (!q.every(([e, u]) => dentro(e * 1.02, u))) continue; K.set(VIDRIO[(abs(i) * 2 + j * 3 + floor(v() * 2)) % 7]); for (const o of [0, 1, 2, 0, 2, 3]) { p.push(q[o][0], q[o][1], 0.27); K.toArray(cc, cc.length); } }
      const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.computeVertexNormals(); m.pon(e, new Float32Array(cc));
      m.pon(piedra(w * 1.7, 0.2, 0.46, 0.05, true), CLARA[1], { y: -0.18, z: 0.1 });
    })));
  };
  for (const s of [-1, 1]) for (const z of [4.1, 7.6, 11.7, 15.5]) if (!NACEN.some(([x, y, b, k, c]) => !c && y > 2 && x * s > 0 && abs(b - z) < 0.8 + 0.95 * k)) ventana(s, z, 1.5, 1.6, 3.3);
}
/** El camino va en las losas claras del piso; al final, dos gradas redondas donde se para el farolero. */
export function camina(m, { ANDA }) {
  const [x, z] = ANDA.at(-1);
  m.pon(tallada(new T.CylinderGeometry(1.55, 1.62, 0.08, 14)), CLARA[2], { x, y: 0.0, z: z + 0.1 }).pon(tallada(new T.CylinderGeometry(1.2, 1.26, 0.1, 14)), CLARA[1], { x, y: 0.0, z: z + 0.1 });
}
/** Donde nace un cristal: en el piso, un pedestal de ocho lados; en la pared, una ménsula de tres gradas; en el techo, una clave labrada. */
export function cimiento(m, q, s) {
  const [x, y, z, , cuelga] = q, l = Math.sign(x), octo = (r0, r1, h, c, o) => m.pon(tallada(new T.CylinderGeometry(r0 * s, r1 * s, h * s, 8, 1)), c, { x, z, ry: PI / 8, ...o });
  if (cuelga) { octo(1.0, 0.8, 1.2, TONOS[1], { y: y + 0.6 * s }); octo(1.25, 0.95, 0.3, CLARA[0], { y: y + 0.02 * s }); octo(0.92, 0.66, 0.24, ORO, { y: y - 0.22 * s }); return; }
  if (y > 2) {
    for (const [r, h, d, k] of [[1.0, 0.24, 0, 0], [0.78, 0.3, -0.27, 0.12], [0.52, 0.36, -0.6, 0.26]]) m.pon(piedra(2 * r * s, h * s, 2 * r * s, 0.05, true), CLARA[k ? 2 : 0], { x: x + l * k * s, y: y + (d - 0.1) * s, z });
    m.pon(piedra(1.7 * s, 0.2 * s, 1.5 * s, 0.04, true), CLARA[1], { x: x + l * 0.95 * s, y: y - 0.1 * s, z }).pon(piedra(1.5 * s, 0.6 * s, 1.0 * s, 0.05, true), TONOS[1], { x: x + l * 1.0 * s, y: y - 0.5 * s, z });
    return;
  }
  octo(1.12, 1.2, 0.2, CLARA[2], { y: 0.08 }); octo(0.9, 0.98, 0.34, CLARA[0], { y: y - 0.14 * s });
}
