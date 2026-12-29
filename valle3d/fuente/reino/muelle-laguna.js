// (659) La laguna del reino: un muelle y un puente de piedra, con sus arcos, donde el valle los tiene de tablas. Mismas medidas, misma escalera y mismo farol: por ahí andan los mismos osos.
import * as T from 'three';
import { piedra, tallada } from './canteria.js';
import { ESCALERA, MUELLE, PUENTE } from './laguna-plano.js';
import { P, PIEDRAS, S } from './taller.js';
import { mezcla, semilla } from './util.js';

const { PI, sin, cos, atan2, floor } = Math, LOSA = ['#efe2c6', '#e2d2b0', '#f4ead3', '#d8c8a6'], HIERRO = '#2b3440';
const y0 = MUELLE.y, zc = 95.4, X0 = 37.4, X1 = 47.6;

/** (860) El grano de la obra: el del reino va con su piedra. */
export const PIEL = {};
/** Un mástil corto en la proa, con su gallardete azul hacia afuera. */
export const gala = (m) => {
  m.cil(0.045, 0.06, 1.75, '#8a5230', { x: 1.62, y: 1.05, n: 7 }).esfera(0.085, '#ffd873', { x: 1.62, y: 1.95, n: 8 });
  const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(1.05, -0.12); f.lineTo(0.78, -0.27); f.lineTo(1.05, -0.42); f.lineTo(0, -0.54); f.lineTo(0, 0);
  m.placa(f, 0.035, '#4b74cf', { x: 1.66, y: 1.86, z: 0, ry: 0.35, curva: 4 }).bloque(0.06, 0.56, 0.06, '#e8b64a', { x: 1.67, y: 1.59, r: 0.01 });
};
/** Un perfil en alzado, con sus huecos, estirado a lo ancho: de ahí salen el muelle y el puente. `borde`: los puntos de arriba. */
function alzado(borde, pie, arcos, ancho) {
  const s = new T.Shape([[borde[0][0], pie], ...arcos.flatMap(([cx, r, h]) => Array.from({ length: 11 }, (_, i) => { const a = PI - (i / 10) * PI; return [cx + cos(a) * r, i % 10 ? pie + sin(a) * (h - pie) : pie]; })), [borde.at(-1)[0], pie], ...[...borde].reverse()].map((q) => new T.Vector2(...q)));
  return tallada(new T.ExtrudeGeometry(s, { depth: ancho, bevelEnabled: false }).translate(0, 0, -ancho / 2));
}
/** Las piedras del arco, en la cara que se ve: cada una, un gajo de la misma curva. La de en medio sube un poco. */
function dovelas(cx, r, h, pie, z, N, g = 0.26) {
  for (let i = 0; i < N; i++) {
    const clave = i === (N - 1) / 2, en = (t, q) => { const a = PI - t * PI; return new T.Vector2(cx + cos(a) * (r + q), pie + sin(a) * (h - pie + q)); }, a = i / N + 0.004, b = (i + 1) / N - 0.004, m = (a + b) / 2, q = clave ? g * 1.4 : g;
    if (en(m, 0).y < -0.9) continue; // las de abajo, bajo el agua
    S.pon(tallada(new T.ExtrudeGeometry(new T.Shape([en(a, 0), en(a, q), en(m, q), en(b, q), en(b, 0), en(m, 0)]), { depth: 0.13, bevelEnabled: false }).translate(0, 0, -0.065)), LOSA[i % 2 ? 1 : 2], { z });
  }
}
/** La piedra va con la peña: la levanta campo.js, a su hora. */
export function piedraDeLaLaguna() {
  const az = semilla(59);
  // ── El muelle: tres arcos bajos sobre el agua, la punta en medio círculo y su piso de losas.
  const pie = -2.2, arcos = [[39.4, 1.02, 0.2], [42.15, 1.02, 0.2], [44.9, 1.02, 0.2]];
  S.en({ z: zc }, () => {
    S.pon(alzado([[X0 + 0.35, y0 - 0.12], [X1, y0 - 0.12]], pie, arcos, 2.2), PIEDRAS[1]);
    for (const [cx, r, h] of arcos) dovelas(cx, r, h, pie, 1.12, 15, 0.22);
    S.pon(tallada(new T.CylinderGeometry(1.1, 1.2, y0 - 0.12 - pie, 9, 1, false, PI, PI)), PIEDRAS[0], { x: X0 + 0.36, y: (y0 - 0.12 + pie) / 2 });
    S.pon(tallada(new T.CylinderGeometry(1.24, 1.24, 0.14, 9, 1, false, PI, PI)), LOSA[2], { x: X0 + 0.36, y: y0 - 0.07 });
    for (let i = 0, x = X0 + 0.38; x < X1 - 0.2; i++) { const w = Math.min(X1 - x, 0.78 + az() * 0.42); if (i % 2) for (const l of [-1, 1]) S.pon(piedra(w - 0.03, 0.14, 1.22, 0.03, true), LOSA[floor(az() * 4)], { x: x + w / 2, y: y0 - 0.07, z: l * 0.625 }); else S.pon(piedra(w - 0.03, 0.14, 2.47, 0.03, true), LOSA[floor(az() * 4)], { x: x + w / 2, y: y0 - 0.07 }); x += w; }
    // Los mojones de amarre: uno alto en cada esquina de la punta y tres bajos por lado.
    for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const alto = i ? 0.4 : 0.86, x = X0 + 0.55 + i * 2.75; S.pon(tallada(new T.CylinderGeometry(0.15, 0.2, alto, 7)), LOSA[1], { x, y: y0 + alto / 2, z: 1.04 * l }).pon(tallada(new T.SphereGeometry(0.2, 7, 4)), LOSA[2], { x, y: y0 + alto, z: 1.04 * l, sy: 0.6 }); P.en({ z: zc }, () => P.cil(0.185, 0.185, 0.06, HIERRO, { x, y: y0 + alto * 0.62, z: 1.04 * l, n: 9 })); }
    S.pon(piedra(0.5, 0.62, 0.42, 0.05), LOSA[2], { x: X0 + 3.1, y: y0 + 0.31, z: -1.02 });
  });
  // ── El puente: un arco entero, el lomo como el de siempre y un pretil a cada lado con sus tapas.
  const { x0, x1, z, ancho, y } = PUENTE, en = (alza, de = x0, a = x1, n = 13) => Array.from({ length: n }, (_, i) => { const q = mezcla(de, a, i / (n - 1)); return [q, y(q) + alza]; }), cx = (x0 + x1) / 2, w = ancho + 0.5;
  S.en({ z }, () => {
    S.pon(alzado(en(-0.1), -1.5, [[cx, 1.75, 0.66]], w), PIEDRAS[0]); for (const l of [-1, 1]) dovelas(cx, 1.75, 0.66, -1.5, l * (w / 2 + 0.02), 13, 0.28);
    for (let i = 0, n = 10; i < n; i++) { const q = mezcla(x0, x1, (i + 0.5) / n); S.pon(piedra((x1 - x0) / n - 0.02, 0.12, ancho + 0.1, 0.03, true), LOSA[floor(az() * 4)], { x: q, y: y(q) - 0.06, rz: atan2(y(q + 0.1) - y(q - 0.1), 0.2) }); }
    for (const l of [-1, 1]) {
      const zl = l * (ancho / 2 + 0.12), arriba = en(0.42), abajo = en(-0.1), s = new T.Shape([...abajo, ...[...arriba].reverse()].map((q) => new T.Vector2(...q)));
      S.pon(tallada(new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }).translate(0, 0, -0.11)), PIEDRAS[1], { z: zl });
      for (let i = 0, n = 9; i < n; i++) { const q = mezcla(x0 + 0.1, x1 - 0.1, (i + 0.5) / n); S.pon(piedra((x1 - x0 - 0.2) / n - 0.03, 0.12, 0.34, 0.03, true), LOSA[i % 2 ? 1 : 2], { x: q, y: y(q) + 0.47, z: zl, rz: atan2(y(q + 0.1) - y(q - 0.1), 0.2) }); }
      for (const q of [x0, x1]) S.pon(piedra(0.42, 1.5, 0.42, 0.05), LOSA[0], { x: q, y: y(q) + 0.1, z: zl }).pon(tallada(new T.ConeGeometry(0.34, 0.34, 4).rotateY(PI / 4)), LOSA[2], { x: q, y: y(q) + 1.02, z: zl });
    }
  });
}
/** Lo que no es piedra: la escalera de hierro de los bañistas, la soga y el farol, donde siempre. */
export function obraDelMuelle(m, v, _az) {
  for (const l of [-1, 1]) m.tubo([[ESCALERA + 0.34 * l, y0 - 1.7, zc + 1.3], [ESCALERA + 0.34 * l, y0 + 0.5, zc + 1.3], [ESCALERA + 0.34 * l, y0 + 0.74, zc + 1.16], [ESCALERA + 0.34 * l, y0 + 0.72, zc + 0.96], [ESCALERA + 0.34 * l, y0, zc + 0.9]], 0.055, '#3d4a58', { n: 8, tramos: 20 });
  for (let i = 0; i < 4; i++) m.cil(0.05, 0.05, 0.68, '#c98f56', { x: ESCALERA, y: y0 - 0.2 - i * 0.4, z: zc + 1.3, rz: PI / 2, n: 8 });
  m.tubo([[X0 + 0.55, y0 + 0.62, zc - 1.04], [X0 + 1.7, y0 + 0.16, zc - 1.1], [X0 + 3.1, y0 + 0.46, zc - 1.04]], 0.05, '#e8d2a8', { n: 6 });
  m.cil(0.07, 0.06, 2.2, HIERRO, { x: X0 + 3.1, y: y0 + 1.7, z: zc - 1.02, n: 7 }).tubo([[X0 + 3.1, y0 + 2.7, zc - 1.02], [X0 + 2.85, y0 + 2.98, zc - 1.1], [X0 + 2.5, y0 + 2.85, zc - 1.16]], 0.05, HIERRO, { n: 6 }).cil(0.26, 0.06, 0.2, HIERRO, { x: X0 + 2.5, y: y0 + 2.75, z: zc - 1.16, n: 6 });
  v.cil(0.13, 0.19, 0.36, '#fff3d0', { x: X0 + 2.5, y: y0 + 2.48, z: zc - 1.16, n: 6 });
}
