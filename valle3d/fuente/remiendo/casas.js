// (662) Las casas del pueblo remendado: una de cada mundo, en la misma planta, con la misma puerta y el mismo vecino que en los demás mapas. Aquí van la torre de la ciudad, la casita de la rama, la de
// adobe, la de la nieve y la del puerto; las de piedra y pizarra son las de ../pizarra.js. Qué casa le toca a cada quien lo dice aldea.js.
import * as T from 'three';
import { ventana } from './camino.js';
import { ALEROS, arco, follaje, mata, puerta, PUERTAS, TECHOS, ventanaArco, viveEn } from './pueblo.js';
import { altura } from './terreno.js';
import { mezclaColor, semilla } from './util.js';

const { abs, cos, sin, PI } = Math;
const MAD = '#8a5230', MADO = '#5d331d', LUZ = '#ffd489', LATON = '#e9b95a', LONA = '#fff1da', ROBLE = '#7a4a32';
const forma = (l) => new T.Shape(l.map((q) => new T.Vector2(...q)));

/** Pone la casa en su sitio: todo lo de adentro se escribe desde el centro de su planta. */
const enSuSitio = (m, v, o, f) => {
  const { x, z, ry = 0, d = 4.6 } = o, en = { x, y: o.y ?? altura(x, z + (d / 2) * cos(ry)) + 0.02, z, ry };
  m.en(en, () => v.en(en, f));
};
/** Lo que toda casa les debe a los demás: su puerta, su alero (`alero`, si no es recto), la altura de su techo (para el gato) y quién vive ahí. `Z`: la pared del frente. */
function vecindario(m, { w, d, h, ry = 0, puertaEn = 0, pc = MAD, vive, techo = h, alero }, Z, marco, enArco = true) {
  const punto = (a, b, c) => new T.Vector3(a, b, c).applyMatrix4(m.m).toArray(), za = d / 2 + 0.62;
  for (const [p, q] of alero ?? [[[-w / 2 - 0.4, h - 0.46, za], [w / 2 + 0.4, h - 0.46, za]]]) ALEROS.push([punto(...p), punto(...q)]);
  PUERTAS.push([...punto(puertaEn, 1.42, Z + 0.2), ry]);
  if (vive) TECHOS[vive] = { cumbre: punto(0, techo, 0)[1], cuesta: 0.12 };
  const de = m.partes.length;
  puerta(m, puertaEn, Z, 0.95, 1.85, pc, { enArco, marco });
  if (vive) viveEn(vive, de, punto(puertaEn, 1.1, Z + 0.1));
}

/** La ciudad: una torre de cuerpos que se van metiendo, con sus aletas, sus ventanas y su aguja. La otra es el taller, con su cúpula de vidrio. */
export function torreDeCiudad(m, v, o) {
  const { w = 5, d = 4.4, semi } = o, taller = semi === 7, C = '#f0e6d2', A = '#4f86a6', AO = '#33607e', L = LATON, VENT = ['#bfe9f2', LUZ, '#8fd4e6'];
  enSuSitio(m, v, { ...o, d }, () => {
    m.caja(w + 0.2, 1.6, d + 0.2, '#7f8a92', { y: -0.72 }).bloque(w, 3.1, d, C, { y: 1.55, r: 0.08 }).bloque(w + 0.24, 0.3, d + 0.24, L, { y: 3.12, r: 0.06 }).caja(w + 0.08, 0.6, d + 0.08, AO, { y: 0.3 });
    const cuerpo = (an, al, y0, fo, filas, cols) => {
      const y = (f) => y0 + ((f + 0.5) * al) / filas, alto = al / filas - 0.42;
      m.bloque(an, al, fo, A, { y: y0 + al / 2, r: 0.1 }).bloque(an + 0.26, 0.26, fo + 0.26, L, { y: y0 + al, r: 0.06 });
      for (let i = 0; i <= cols; i++) m.caja(0.16, al, fo + 0.16, C, { x: -an / 2 + (i * an) / cols, y: y0 + al / 2 });
      for (const s of [1, -1]) for (let f = 0; f < filas; f++) {
        for (let i = 0; i < cols; i++) v.caja(an / cols - 0.34, alto, 0.05, VENT[(i * 7 + f * 5 + semi) % 3], { x: -an / 2 + ((i + 0.5) * an) / cols, y: y(f), z: s * (fo / 2 + 0.04) });
        v.caja(0.05, alto, fo * 0.5, VENT[(f * 3 + semi) % 3], { x: s * (an / 2 + 0.09), y: y(f) }); // por fuera del pilar de la esquina
      }
    };
    if (taller) {
      cuerpo(4, 3.4, 3.2, 3.6, 2, 3);
      m.cil(1.9, 1.9, 0.5, C, { y: 6.9, n: 20 });
      v.pon(new T.SphereGeometry(1.75, 18, 8, 0, 6.283, 0, 1.571), '#9fe4ec', { y: 7.1 });
      for (let i = 0; i < 6; i++) m.pon(new T.TorusGeometry(1.8, 0.06, 5, 14, PI), L, { y: 7.1, ry: (i / 6) * PI });
      m.cil(0.07, 0.03, 2.4, L, { y: 9.8, n: 6 }).pon(new T.TorusGeometry(0.5, 0.06, 5, 18), L, { y: 10.2 });
    } else {
      cuerpo(3.7, 6.2, 3.2, 3.4, 4, 4); cuerpo(2.7, 4, 9.5, 2.5, 3, 3); cuerpo(1.7, 1.9, 13.6, 1.6, 1, 2);
      m.cil(0.8, 0.1, 1.5, C, { y: 16.3, n: 8 }).cil(0.09, 0.02, 2.6, L, { y: 18.2, n: 6 }).esfera(0.22, L, { y: 17.1, n: 10 });
      for (const s of [-1, 1]) m.placa(forma([[0, 0], [1.1, 0], [0.75, 1.4], [0, 3.4]]), 0.3, C, { x: s * 1.8, y: 3.2, z: s * 0.15, ry: s > 0 ? 0 : PI });
    }
    vecindario(m, { ...o, w, d, h: 3.1 }, d / 2, L, false);
    m.bloque(2.4, 0.18, 1.1, AO, { y: 2.55, z: d / 2 + 0.5, r: 0.05 }).bloque(2.46, 0.1, 1.16, L, { y: 2.46, z: d / 2 + 0.5, r: 0.03 });
    for (const s of [-1, 1]) {
      v.caja(1.05, 1.3, 0.05, LUZ, { x: s * 1.65, y: 1.6, z: d / 2 + 0.04 });
      m.caja(1.2, 0.1, 0.1, L, { x: s * 1.65, y: 2.32, z: d / 2 + 0.06 }).caja(0.06, 1.3, 0.08, L, { x: s * 1.65, y: 1.6, z: d / 2 + 0.06 });
    }
  });
}
/** La selva: una casita redonda subida en su árbol, con techo de hoja y escalera de cuerda. Abajo, el zaguán con la puerta y, hacia el patio, la bodega de tablas. */
export function casaDeRama(m, v, o) {
  const { w = 5, d = 4.4, color, semi } = o, az = semilla(semi * 9 + 2), PALO = '#7b5a42';
  enSuSitio(m, v, { ...o, d }, () => {
    m.tubo([[0.2, -1, -0.4], [-0.1, 2, -0.5], [0.2, 5.2, -0.4], [0.9, 8.6, -0.8]], (t) => 1.25 - 0.62 * t, '#8a674c', { n: 9, tramos: 8 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, p = (r, y) => [cos(a) * r, y, sin(a) * r - 0.4]; m.tubo([p(0.7, 1.2), p(1.5, 0.3), p(2.5, -0.5)], (t) => 0.42 * (1 - t * 0.6), PALO, { n: 6, tramos: 5 }); }
    m.cil(1.75, 1.6, 2.7, mezclaColor(color, '#f4ead2', 0.35), { y: 1.3, z: 0.3, n: 14 }).cil(2.5, 0.5, 1.5, '#7fa24a', { y: 3.3, z: 0.3, n: 16 });
    m.bloque(3.9, 3.2, d / 2 - 0.3, '#a5764a', { y: 0.95, z: -d / 4 - 0.15, r: 0.06 }).bloque(4.3, 0.2, d / 2 + 0.2, '#6f9c44', { y: 2.66, z: -d / 4 - 0.2, rx: -0.12, r: 0.06 });
    ventana(m, v, 0, 1.5, -d / 2 - 0.02, 0.8, 0.8, PALO, { ry: PI });
    for (const x of [-1.35, -0.8, 0.8, 1.35]) m.caja(0.06, 2.4, 0.05, '#83592f', { x, y: 1.3, z: -d / 2 - 0.01 });
    const borde = (g) => [sin(g) * 2.52, 2.56, 0.3 + cos(g) * 2.52]; // (669) el alero es redondo: las luces de una fiesta lo siguen por el frente, en tres tramos
    vecindario(m, { ...o, w, d, h: 2.7, alero: [-1.2, -0.4, 0.4].map((g) => [borde(g), borde(g + 0.8)]) }, 1.98, '#8a674c');
    m.cil(2.5, 2.3, 0.26, '#a5764a', { y: 5.2, n: 14 }).cil(1.7, 1.62, 2, '#e9d3a4', { y: 6.3, n: 14 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; m.caja(0.1, 0.9, 0.1, PALO, { x: cos(a) * 2.35, y: 5.7, z: sin(a) * 2.35 }); }
    m.pon(new T.TorusGeometry(2.35, 0.07, 5, 24).rotateX(1.571), '#e9c98b', { y: 6.1 });
    for (const [r, y, c] of [[2.75, 7.5, '#5d8a3a'], [2.1, 8.3, '#6f9c44'], [1.35, 9.1, '#86b152']]) {
      m.cil(r, 0.25, 1.25, c, { y, n: 15 });
      for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283; m.pon(new T.ConeGeometry(0.24, 0.7, 4), c, { x: cos(a) * r * 0.97, y: y - 0.78, z: sin(a) * r * 0.97, rx: PI }); }
    }
    for (const a of [-0.7, 0.7]) { v.cil(0.36, 0.36, 0.08, LUZ, { x: sin(a) * 1.68, y: 6.4, z: cos(a) * 1.68, rx: PI / 2, n: 12 }); m.pon(new T.TorusGeometry(0.38, 0.07, 5, 14), PALO, { x: sin(a) * 1.7, y: 6.4, z: cos(a) * 1.7, ry: a }); }
    for (const [x, y, z, r] of [[2.4, 9.6, -1.4, 1.5], [0.4, 10.8, -1.6, 1.7], [-2.2, 9.4, -1.8, 1.3]]) follaje(m, x, y, z, r, ['#2f7d46', '#6fb055'], Math.round(az() * 90));
    // La escalera: dos cuerdas y sus peldaños, del suelo al corredor.
    for (const s of [-1, 1]) m.tubo([[1.5 + s * 0.35, -0.2, 2.02], [1.5 + s * 0.35, 5.2, 1.76]], 0.03, '#e9c98b', { n: 4, tramos: 1, tapas: false });
    for (let i = 0; i < 10; i++) m.caja(0.74, 0.07, 0.14, '#c99a5c', { x: 1.5, y: 0.35 + i * 0.52, z: 2 - 0.025 * i });
  });
}
/** El desierto: cuerpos de adobe redondeados, uno encima de otro, con sus vigas, su escalera y una cúpula. En la panadería, la cúpula es el horno. */
export function casaDeAdobe(m, v, o) {
  const { w = 5.4, d = 4.6, h = 2.75, semi, extra } = o, horno = semi === 2, A = horno ? '#e8b77f' : '#dfa36b', B = '#f3cf9c', TU = '#2a9d94', az = semilla(semi * 5 + 1), X = w * 0.27;
  enSuSitio(m, v, { ...o, d }, () => {
    m.caja(w + 0.2, 1.6, d + 0.2, '#b98a5c', { y: -0.72 }).bloque(w, h + 0.5, d, A, { y: (h + 0.5) / 2, r: 0.3 }).bloque(w + 0.1, 0.34, d + 0.1, B, { y: h + 0.46, r: 0.16 });
    m.bloque(w * 0.56, 2.1, d * 0.62, B, { x: -w * 0.18, y: h + 1.5, z: -d * 0.12, r: 0.28 }).bloque(w * 0.6, 0.3, d * 0.66, A, { x: -w * 0.18, y: h + 2.5, z: -d * 0.12, r: 0.14 });
    for (const s of [-1, 1]) m.bloque(0.5, h + 0.3, 0.6, B, { x: s * (w / 2 - 0.1), y: (h + 0.3) / 2 - 0.1, z: d / 2 + 0.06, r: 0.2 });
    for (let i = 0; i < 7; i++) m.cil(0.09, 0.09, 0.7, MADO, { x: -w / 2 + 0.6 + (i * (w - 1.2)) / 6, y: h + 0.02, z: d / 2 + 0.16, rx: PI / 2, n: 6 });
    for (let i = 0; i < 4; i++) m.cil(0.08, 0.08, 0.6, MADO, { x: -w * 0.18 + (i - 1.5) * 0.7, y: h + 2.12, z: d * 0.2, rx: PI / 2, n: 6 });
    m.pon(new T.SphereGeometry(1.12, 18, 8, 0, 6.283, 0, 1.6), horno ? '#c98a54' : TU, { x: X, y: h + 0.6, z: 0.1, sy: 1.05 });
    if (horno) {
      m.cil(0.3, 0.24, 0.9, '#b9774a', { x: X, y: h + 1.95, z: -0.2, n: 10 }).pon(new T.TorusGeometry(0.36, 0.09, 6, 12, PI), B, { x: X, y: h + 0.92, z: 1.16 });
      v.placa(arco(0.62, 0.55), 0.08, '#ff9a3c', { x: X, y: h + 0.66, z: 1.16 });
    } else m.cil(0.08, 0.02, 0.7, LATON, { x: X, y: h + 2, z: 0.1, n: 6 });
    vecindario(m, { ...o, w, d, h, pc: TU, techo: h + 2.65 }, d / 2, B);
    for (const s of o.vidrios ?? [-1, 1]) ventanaArco(m, v, s * (w / 2 - 1.15), 1.55, d / 2 + 0.02, 0.72, 1.05, TU, 0);
    for (const s of [-1, 1]) ventanaArco(m, v, s * (w / 2 + 0.01), 1.6, -0.2, 0.62, 0.9, TU, (s * PI) / 2);
    v.caja(0.5, 0.6, 0.06, LUZ, { x: -w * 0.18, y: h + 1.5, z: d * 0.19 + 0.02 });
    m.bloque(0.7, 0.1, 0.12, TU, { x: -w * 0.18, y: h + 1.86, z: d * 0.2, r: 0.03 });
    for (const x of [0, 0.42]) m.tubo([[w * 0.02 + x, h + 0.5, d * 0.36], [w * 0.02 + x, h + 3, d * 0.16]], 0.05, MAD, { n: 5, tramos: 1 });
    for (let i = 0; i < 6; i++) m.caja(0.42, 0.06, 0.06, MAD, { x: w * 0.02 + 0.21, y: h + 0.75 + i * 0.4, z: d * (0.34 - i * 0.032) });
    // La espalda: dos ventanas y las puntas de las vigas.
    for (const s of [-1, 1]) ventanaArco(m, v, s * w * 0.24, 1.6, -d / 2 - 0.01, 0.62, 0.9, TU, PI);
    for (let i = 0; i < 5; i++) m.cil(0.09, 0.09, 0.6, MADO, { x: (i - 2) * w * 0.19, y: h + 0.02, z: -d / 2 - 0.1, rx: PI / 2, n: 6 });
    if (!horno) for (const s of [-1, 1]) m.cil(0.3, 0.2, 0.66, '#b9603c', { x: (s * w) / 2 + 0.3, y: 0.3, z: d / 2 + 0.7, n: 10 }).cil(0.1, 0.1, 0.8, '#4fa860', { x: (s * w) / 2 + 0.3, y: 0.95, z: d / 2 + 0.7, n: 6 });
    extra?.({ w, d, h: h + 1.1, az });
  });
}
/** La nieve: una casita de techo hasta el suelo, con su colchón de nieve encima y sus carámbanos. */
export function casaDeNieve(m, v, o) {
  const { w = 5, d = 4.4, semi } = o, H = 6.2, B = w / 2 + 0.7, Z = d / 2 - 0.22, CLARA = '#f3e4c4', PIEDRA = '#8f9aa6', NIEVE = '#f4f9fd';
  enSuSitio(m, v, { ...o, d }, () => {
    m.caja(w + 0.4, 1.6, d + 0.2, PIEDRA, { y: -0.72 }).placa(forma([[-B + 0.02, 0], [B - 0.02, 0], [0, H - 0.04]]), d - 0.27, '#c98f56', { z: -d / 2 + 0.02 });
    for (let i = 0; i < 9; i++) { const a = (H - 0.8) * (1 - abs(i - 4) / 5); m.caja(0.06, a, 0.06, '#9d6b3e', { x: (i - 4) * 0.55, y: a / 2, z: Z }).caja(0.06, a, 0.06, '#9d6b3e', { x: (i - 4) * 0.55, y: a / 2, z: -d / 2 + 0.02 }); }
    ventana(m, v, 0, 1.7, -d / 2 - 0.02, 1.1, 1, CLARA, { ry: PI });
    const an = Math.atan2(H, B), L = Math.hypot(H, B) + 0.3;
    for (const s of [-1, 1]) {
      m.bloque(L, 0.2, d + 1, ['#8a4f3a', '#7a4232', '#985a42'][semi % 3], { x: (s * B) / 2, y: H / 2, rz: -s * an, r: 0.05 }).bloque(L * 0.9, 0.42, d + 0.8, NIEVE, { x: s * (B * 0.44 + 0.2), y: H * 0.57 + 0.18, rz: -s * an, r: 0.2 });
      for (let i = 0; i < 7; i++) m.pon(new T.ConeGeometry(0.09, 0.6, 5), '#cfeaf6', { x: s * (B * 0.9 - i * 0.02), y: 0.62, z: -d / 2 + (i + 0.5) * (d / 7), rx: PI });
      ventana(m, v, s * 1.45, 1.35, Z + 0.02, 0.7, 0.8, CLARA);
    }
    m.bloque(0.5, 0.4, d + 1, '#ffffff', { y: H + 0.1, r: 0.18 });
    vecindario(m, { ...o, w, d, h: 2.7, techo: H + 0.3 }, Z, CLARA);
    v.cil(0.52, 0.52, 0.06, LUZ, { y: 3.5, z: Z + 0.04, rx: PI / 2, n: 16 });
    m.pon(new T.TorusGeometry(0.54, 0.09, 6, 18), CLARA, { y: 3.5, z: Z + 0.06 });
    m.bloque(0.7, 3.4, 0.7, PIEDRA, { x: 1.1, y: H - 1, z: -0.8, r: 0.06 }).bloque(0.9, 0.3, 0.9, '#ffffff', { x: 1.1, y: H + 0.8, z: -0.8, r: 0.12 });
  });
}

/** Una ventana redonda, de latón, como las de los barcos. */
function ojoDeBuey(m, v, x, y, z, r = 0.5, ry = 0) {
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.pon(new T.TorusGeometry(r, r * 0.2, 5, 16), '#ffce5a', { z: 0.05 }).cil(r, r, 0.08, ROBLE, { rx: PI / 2, n: 14 }).caja(r * 1.7, 0.05, 0.05, '#ffce5a', { z: 0.09 }).caja(0.05, r * 1.7, 0.05, '#ffce5a', { z: 0.09 });
    v.cil(r * 0.86, r * 0.86, 0.05, '#3f7480', { z: 0.05, rx: PI / 2, n: 14 });
  }));
}
/** Una lona tendida sobre su cumbrera, a franjas: cae con panza, sube en las puntas y termina en ondas. `W`, de largo; `B`, de la cumbrera al alero; `H`, de alto. */
function lona(m, W, B, H, tono) {
  const n = Math.max(5, Math.round(W / 0.62) | 1), F = 5, pos = [], col = [], c = new T.Color();
  const pt = (x, u, lado, k = 0) => { const t = (2 * x) / W, a = H + 0.34 * t * t, b = -0.02 + 0.16 * t * t; return [x, a + (b - a) * u - 0.3 * sin(PI * u) + k, lado * B * u]; };
  for (const lado of [1, -1]) for (let i = 0; i < n; i++) {
    const x0 = -W / 2 + (i * W) / n, x1 = x0 + W / n, C = i % 2 ? LONA : tono;
    for (let f = 0; f < F; f++) for (const k of [0.03, -0.03]) {
      const q = [pt(x0, f / F, lado, k), pt(x1, f / F, lado, k), pt(x1, (f + 1) / F, lado, k), pt(x0, (f + 1) / F, lado, k)];
      c.set(C).multiplyScalar(k < 0 ? 0.6 : 1);
      for (const j of lado * k > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { pos.push(...q[j]); c.toArray(col, col.length); }
    }
    const [x, y, z] = pt((x0 + x1) / 2, 1, lado);
    m.cil(W / n / 2, W / n / 2, 0.05, C, { x, y: y + 0.03, z: z + lado * 0.03, rx: PI / 2, n: 10, de: 'tela' });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col), { de: 'tela' }).tubo([-1.14, -0.5, 0, 0.5, 1.14].map((t) => [(t * W) / 2, H + 0.34 * t * t + 0.04, 0]), 0.1, ROBLE, { n: 5, tramos: 10 });
  for (const s of [-1, 1]) m.esfera(0.17, '#ffce5a', { x: s * W * 0.57, y: H + 0.49, n: 8 });
}
/** El puerto: paredes de tablas entre cuatro postes blancos, ventanas de barco y, de techo, una vela tendida. */
export function casaDelPuerto(m, v, o) {
  const { w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, zoc, semi, puertaEn = 0, flores = true, vidrios = [-1, 1], extra } = o;
  const az = semilla(semi * 31 + 7), lado = mezclaColor(color, '#6b4a6e', 0.16), junta = mezclaColor(color, '#5a3a4a', 0.3), Z = d / 2, H = alto * 1.24;
  enSuSitio(m, v, { ...o, d }, () => {
    m.caja(w + 0.12, 1.6, d + 0.12, '#a57a60', { y: -0.72 }).pon(new T.BoxGeometry(w, h - 0.1, d), (x) => (abs(x) > w / 2 - 0.02 ? lado : color), { y: h / 2 - 0.05 }).caja(w + 0.09, 0.5, d + 0.09, zoc, { y: 0.25 });
    for (let i = 0; i < 5; i++) m.caja(w + 0.03, 0.035, d + 0.03, junta, { y: 0.78 + i * 0.42 });
    for (const s of [-1, 1]) {
      for (const b of [-1, 1]) m.caja(0.28, h - 0.3, 0.28, LONA, { x: s * (w / 2 - 0.08), y: h / 2 - 0.15, z: b * (Z - 0.08) });
      m.placa(forma([[-Z, 0], [0, H - 0.2], [Z, 0]]), 0.03, lado, { x: s * (w / 2 - 0.02) - 0.015, y: h - 0.02, ry: PI / 2, bisel: 0 });
      ojoDeBuey(m, v, s * (w / 2 + 0.02), 1.62, 0, 0.46, (s * PI) / 2);
      ojoDeBuey(m, v, s * (w / 2 + 0.02), h + 0.72, 0, 0.32, (s * PI) / 2);
    }
    for (const s of [-1, 1]) ojoDeBuey(m, v, s * w * 0.24, 1.62, -Z - 0.02, 0.46, PI);
    const B = Z + 0.48, baja = h - 0.02 - (alto * 0.42) / Z;
    m.en({ y: baja }, () => lona(m, w + 0.714, B, H + 0.4, semi === 3 ? '#2f8fa8' : '#3fa9a5'));
    vecindario(m, { ...o, w, d, h, techo: baja + H + 0.4 }, Z, LONA, o.arcoP);
    for (const s of vidrios) {
      const x = puertaEn * 0.2 + s * (w / 2 - 1.05);
      ojoDeBuey(m, v, x, 1.66, Z + 0.03, 0.5);
      if (flores) { m.bloque(1.25, 0.28, 0.36, '#a86a44', { x, y: 0.92, z: Z + 0.24, r: 0.05 }); mata(m, x, 1, Z + 0.26, 0.62, az, undefined, 7); }
    }
    if (!extra) { m.cil(0.05, 0.05, 0.3, ROBLE, { x: puertaEn, y: 2.34, z: Z + 0.3, n: 5 }).cil(0.17, 0.05, 0.14, '#ffce5a', { x: puertaEn, y: 2.29, z: Z + 0.3, n: 8 }); v.cil(0.12, 0.12, 0.22, '#fff3d0', { x: puertaEn, y: 2.12, z: Z + 0.3, n: 8 }); }
    extra?.({ w, d, h, az });
  });
}
