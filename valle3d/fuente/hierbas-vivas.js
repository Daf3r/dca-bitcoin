// (860) Lo que crece junto al agua, hoja por hoja: cintas que se doblan por su peso, en vez de bolas y palos. Cada planta va en un `Modelo` con su raíz anotada
// (`hueso`: 10 + la altura de la raíz, si crece hacia arriba; −10 − la altura de donde cuelga, si cae; 5, si flota) y así toda la mata se mece de una sola pasada.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { mezcla, obra } from './util.js';

const { PI, cos, sin, max, min } = Math, A = new T.Color(), B = new T.Color();
/** Junta cintas sueltas en una sola pieza. */
export class Cintas {
  pos = []; nor = []; col = []; ix = [];
  /** `eje(t)`: el punto [x, y, z] a lo largo, de 0 a 1; `lado`: hacia dónde se abre; `ancho(t)`; `tonos`: [raíz, punta]. */
  cinta(eje, lado, ancho, tonos, n = 4) {
    A.set(tonos[0]); B.set(tonos[1]);
    const base = this.pos.length / 3, [lx, lz] = lado;
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y, z] = eje(t), w = ancho(t);
      for (const s of [-1, 1]) {
        this.pos.push(x + lx * w * s, y, z + lz * w * s);
        this.nor.push(-lz * 0.45 + lx * s * 0.35, 0.8, lx * 0.45 + lz * s * 0.35);
        this.col.push(mezcla(A.r, B.r, t), mezcla(A.g, B.g, t), mezcla(A.b, B.b, t));
      }
      if (i < n) { const k = base + i * 2; this.ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    }
    return this;
  }
  /** Un rombo: una hojita, un pétalo. */
  hojita([x, y, z], [dx, dy, dz], largo, ancho, tono, sube = 0.8) {
    A.set(tono);
    const l = Math.hypot(dx, dz) || 1, lx = -dz / l, lz = dx / l, b = this.pos.length / 3;
    for (const [u, w] of [[0, 0], [0.45, 1], [0.45, -1], [1, 0]]) { this.pos.push(x + dx * largo * u + lx * ancho * w, y + dy * largo * u, z + dz * largo * u + lz * ancho * w); this.nor.push(dx * 0.4 + lx * w * 0.4, sube, dz * 0.4 + lz * w * 0.4); this.col.push(A.r * (0.8 + 0.2 * u), A.g * (0.8 + 0.2 * u), A.b * (0.8 + 0.2 * u)); }
    this.ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    return this;
  }
  /** Una hoja pegada a una pared o a una copa: `d`, hacia dónde crece; `n`, hacia dónde mira. Con `picos`, tres puntas, como la de la hiedra. */
  hoja(o, d, n, largo, ancho, tono, picos = false) {
    A.set(tono);
    const l = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]], b = this.pos.length / 3;
    const P = picos ? [[0, 0], [0.42, 1], [0.38, 0.42], [1, 0], [0.38, -0.42], [0.42, -1]] : [[0, 0], [0.45, 1], [1, 0], [0.45, -1]];
    for (const [u, w] of P) { this.pos.push(...o.map((v, i) => v + d[i] * largo * u + l[i] * ancho * w + n[i] * 0.05 * largo * (1 - Math.abs(w)))); this.nor.push(...n.map((v, i) => v + l[i] * w * 0.45)); this.col.push(A.r * (0.78 + 0.22 * u), A.g * (0.78 + 0.22 * u), A.b * (0.78 + 0.22 * u)); }
    this.ix.push(...(picos ? [b, b + 1, b + 2, b, b + 2, b + 4, b, b + 4, b + 5, b + 2, b + 3, b + 4] : [b, b + 1, b + 3, b + 1, b + 2, b + 3]));
    return this;
  }
  en(m) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setIndex(this.ix);
    return m.pon(g, new Float32Array(this.col));
  }
}
export const poco = (n) => max(3, Math.round(n * (obra.detalle < 1 ? 0.55 : 1)));

/** Una macolla de tule: hojas largas que se vencen y sus puros. */
export function tule(m, x, y, z, s, az) {
  const c = new Cintas(), n = poco(15);
  m.hueso = 10 + y;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + az(), r = 0.08 + az() * 0.30, h = (1.15 + az() * 1.05) * s, cae = (0.16 + az() * 0.5) * s, dx = cos(a), dz = sin(a), w = (0.036 + az() * 0.022) * s, vence = az() < 0.35 ? 0.42 : 0.1;
    c.cinta((t) => [x + dx * (r + cae * t * t), y - 0.06 + h * (t - vence * t ** 4), z + dz * (r + cae * t * t)], [-dz, dx], (t) => w * (1 - t ** 3) + 0.004, i % 4 ? ['#3f6b2c', '#a4c95a'] : ['#4d7a34', '#cdd47a'], 5);
  }
  c.en(m);
  for (let i = 0; i < poco(5); i++) {
    const a = i * 1.9 + az(), r = az() * 0.26, h = (1.55 + az() * 0.7) * s, px = x + cos(a) * r, pz = z + sin(a) * r, dx = cos(a) * 0.16 * s, dz = sin(a) * 0.16 * s;
    m.tubo([[px, y, pz], [px + dx * 0.3, y + h * 0.55, pz + dz * 0.3], [px + dx, y + h, pz + dz]], 0.017 * s, ['#577f3a', '#9db865'], { n: 4, tramos: 3, tapas: false });
    m.torno([[0, 0], [0.05, 0.02], [0.062, 0.08], [0.062, 0.34], [0.04, 0.40], [0.012, 0.42], [0.01, 0.58], [0, 0.6]], (_x, py) => (py > 0.405 ? '#c9b071' : py > 0.3 || py < 0.05 ? '#5a2f18' : '#7d4626'), { x: px + dx, y: y + h - 0.04, z: pz + dz, s, n: 7, rz: -cos(a) * 0.08, rx: sin(a) * 0.08 });
  }
  m.hueso = 0;
}
/** Un penacho de zacate de orilla, vencido hacia (`hx`, `hz`). */
export function zacate(m, x, y, z, s, az, [hx, hz] = [0, 0], tonos = [['#4c7f34', '#b7d765'], ['#3f7230', '#93c056']]) {
  const c = new Cintas(), n = poco(8);
  m.hueso = 10 + y;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + az() * 2, h = (0.3 + az() * 0.36) * s, dx = cos(a) + hx * 1.3, dz = sin(a) + hz * 1.3, l = Math.hypot(dx, dz) || 1, cae = (0.14 + az() * 0.24) * s, r = az() * 0.09 * s;
    c.cinta((t) => [x + (dx / l) * (r + cae * t * t), y - 0.04 + h * (t - 0.22 * t ** 3), z + (dz / l) * (r + cae * t * t)], [-dz / l, dx / l], (t) => 0.026 * s * (1 - t * t) + 0.003, tonos[i % 2], 3);
  }
  c.en(m);
  m.hueso = 0;
}
/** Un nenúfar: la hoja con su muesca y el borde levantado; con `flor`, sus tres coronas de pétalos. */
export function nenufar(m, x, y, z, r, giro, flor, fondo = y - 0.4) {
  m.hueso = 5; m.tubo([[x, y + 0.01, z], [x + 0.05, fondo - 0.06, z + 0.04]], 0.016, '#4f7a3c', { n: 3, tramos: 1, tapas: false }); // el tallo, hasta el fondo
  const n = 16, p = [x, y + 0.012, z], no = [0, 1, 0], co = [], ix = [], centro = A.set('#8fbf5e').toArray(), borde = B.set('#2f7a48').toArray();
  co.push(...centro);
  for (let i = 0; i <= n; i++) for (const [k, alza] of [[0.55, 0.006], [1, 0.045]]) {
    const a = giro + 0.2 + (i / n) * (2 * PI - 0.4), q = r * k * (1 + 0.03 * sin(a * 5));
    p.push(x + cos(a) * q, y + 0.012 + alza * (k === 1 ? 0.6 + 0.4 * sin(a * 3 + r * 9) : 1), z + sin(a) * q); no.push(-cos(a) * 0.25, 0.95, -sin(a) * 0.25);
    const u = i % 2 ? 0.78 : 1; co.push(...borde.map((v, j) => mezcla(centro[j], v, k) * u));
    if (i < n) { const b = 1 + i * 2 + (k === 1 ? 1 : 0); if (k < 1) ix.push(0, b + 2, b); else ix.push(b - 1, b + 1, b, b, b + 1, b + 2); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setIndex(ix);
  m.pon(g, new Float32Array(co));
  if (flor) {
    const c = new Cintas(), fx = x + cos(giro) * r * 0.2, fz = z + sin(giro) * r * 0.2;
    for (const [q, alza, largo, tono] of [[9, 0.32, 0.23, flor[0]], [7, 0.8, 0.19, flor[1]], [5, 1.7, 0.15, flor[1]]]) for (let i = 0; i < q; i++) { const a = (i / q) * 2 * PI + alza, l = Math.hypot(1, alza); c.hojita([fx, y + 0.06, fz], [cos(a) / l, alza / l, sin(a) / l], largo, 0.052, tono, 1); }
    c.en(m);
    m.esfera(0.045, '#ffc93f', { x: fx, y: y + 0.13, z: fz, n: 7, m: 5 });
  }
  m.hueso = 0;
}
/** Un platanillo: hojas de remo y sus flores de pico, rojas con la punta amarilla. */
export function platanillo(m, x, y, z, s, az) {
  const c = new Cintas();
  m.hueso = 10 + y;
  for (let i = 0; i < poco(9); i++) {
    const a = i * 2.4 + az() * 0.6, h = (0.9 + az() * 0.6) * s, cae = (0.3 + az() * 0.4) * s, dx = cos(a), dz = sin(a), w = (0.15 + az() * 0.05) * s;
    c.cinta((t) => [x + dx * (0.05 + cae * t * t), y - 0.05 + h * (1.12 * t - 0.36 * t ** 3), z + dz * (0.05 + cae * t * t)], [-dz, dx], (t) => (t < 0.3 ? 0.02 * s : w * sin(PI * min(1, (t - 0.3) / 0.7) ** 0.75)) + 0.006, i % 3 ? ['#2c6a35', '#5fae4a'] : ['#357a3a', '#8fca58'], 7);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + az(), h = (1.0 + i * 0.16) * s, px = x + cos(a) * 0.12 * s, pz = z + sin(a) * 0.12 * s;
    m.tubo([[x, y, z], [px, y + h, pz]], 0.02 * s, '#4e8a3e', { n: 4, tramos: 1, tapas: false });
    for (let k = 0; k < 5; k++) { const l = k % 2 ? 1 : -1, b = a + PI / 2, q = [px, y + h - 0.1 + k * 0.085 * s, pz], u = 0.75 - k * 0.09; c.hojita(q, [cos(b) * l * 0.88, 0.5, sin(b) * l * 0.88], 0.34 * s * u, 0.075 * s * u, '#e2402a', 0.9).hojita([q[0], q[1] + 0.012, q[2]], [cos(b) * l * 0.88, 0.62, sin(b) * l * 0.88], 0.20 * s * u, 0.045 * s * u, '#ffc23c', 0.9); }
  }
  c.en(m);
  m.hueso = 0;
}
/** Un sauce: tronco de dos cuerpos, ramas en arco y una cortina de hebras con sus hojas. `piso(x, z)`: hasta dónde pueden bajar. */
export function sauce(m, x, y, z, s, az, piso) {
  const CORTEZA = ['#4d3a2a', '#8d7355'], ramas = [], c = new Cintas();
  m.tubo([[x - 0.1, y - 0.4, z], [x + 0.02, y + 0.9 * s, z + 0.05], [x + 0.28 * s, y + 2.1 * s, z], [x + 0.2 * s, y + 3.3 * s, z - 0.1], [x + 0.5 * s, y + 4.5 * s, z]], (t) => (0.42 - 0.27 * t + 0.16 * (1 - t) ** 5) * s, CORTEZA, { n: 9, tramos: 12 });
  m.tubo([[x + 0.1 * s, y + 1.2 * s, z], [x - 0.5 * s, y + 2.3 * s, z + 0.2], [x - 0.9 * s, y + 3.6 * s, z + 0.1]], (t) => (0.26 - 0.13 * t) * s, CORTEZA, { n: 8, tramos: 8 });
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4; m.tubo([[x + cos(a) * 0.2 * s, y + 0.35 * s, z + sin(a) * 0.2 * s], [x + cos(a) * 0.5 * s, y + 0.06, z + sin(a) * 0.5 * s], [x + cos(a) * 0.85 * s, y - 0.25, z + sin(a) * 0.85 * s]], (t) => (0.17 - 0.1 * t) * s, CORTEZA[0], { n: 5, tramos: 4 }); }
  const K = 11;
  for (let i = 0; i < K; i++) {
    const a = (i / K) * 2 * PI + az() * 0.3, R = (1.55 + az() * 1.0) * s, sale = i % 2 ? [x + 0.35 * s, y + 3.9 * s, z] : [x - 0.75 * s, y + 3.2 * s, z + 0.1], alto = y + (5.0 + az() * 0.9) * s, fin = [x + cos(a) * R, alto - 0.35 * s, z + sin(a) * R], medio = [mezcla(sale[0], fin[0], 0.45), alto + 0.1 * s, mezcla(sale[2], fin[2], 0.45)];
    m.tubo([sale, medio, fin].map(([a1, b1, c1], j) => [a1, b1 - (j ? 0.2 * s : 0), c1]), (t) => (0.1 - 0.075 * t) * s, ['#5d5230', '#6d7838'], { n: 5, tramos: 5, tapas: false });
    ramas.push([sale, medio, fin, a]);
  }
  // La copa: hojas cortas echadas sobre cada rama, para que por arriba no se vea el esqueleto.
  m.hueso = -10 - (y + 5.4 * s);
  const t0 = new Cintas();
  for (const [p, q, r, a] of ramas) for (let k = 0, n = poco(66); k < n; k++) {
    const u = 0.02 + 0.98 * ((k + az()) / n), en = (j) => mezcla(mezcla(p[j], q[j], u), mezcla(q[j], r[j], u), u), b = a + (az() - 0.5) * 3.4, e = az() * 0.62 * s, o = [en(0) + cos(b) * e, en(1) + (0.24 - e * 0.2) * s + az() * 0.2, en(2) + sin(b) * e];
    A.set('#47802f').lerp(B.set(az() > 0.5 ? '#b9d65c' : '#86b848'), 0.25 + az() * 0.75);
    const tono = `#${A.getHexString()}`;
    for (let i = 0; i < 3; i++) { const d = b + (i - 1) * 0.8; t0.hojita(o, [cos(d) * 0.85, -0.42 - az() * 0.3, sin(d) * 0.85], (0.46 + az() * 0.2) * s, 0.085 * s, tono, 1.1); }
  }
  t0.en(m);
  // La cortina: de cada rama caen hebras, más largas por fuera.
  const H = poco(16);
  for (const [p, q, r, a] of ramas) for (let k = 0; k < H; k++) {
    const u = 0.25 + 0.75 * ((k + az()) / H), en = (j) => mezcla(mezcla(p[j], q[j], u), mezcla(q[j], r[j], u), u), b = a + (az() - 0.5) * 1.5, x0 = en(0) + (az() - 0.5) * 0.7 * s, z0 = en(2) + (az() - 0.5) * 0.7 * s, y0 = en(1) + 0.16 * s, saca = (0.22 + az() * 0.5) * s * u, dx = cos(b), dz = sin(b);
    const fondo = piso(x0 + dx * saca, z0 + dz * saca) + 0.5 + az() * 1.5, L = max(0.9, min((2.2 + 2.6 * u + az() * 1.2) * s, y0 - fondo)), eje = (t) => [x0 + dx * saca * (1 - (1 - t) ** 2.2), y0 + 0.14 * s * sin(PI * min(1, t * 3)) * (1 - t) - L * t ** 1.25, z0 + dz * saca * (1 - (1 - t) ** 2.2)];
    m.hueso = -10 - y0;
    const h = new Cintas(), claro = az(), n = Math.round(L * (obra.detalle < 1 ? 2.4 : 4));
    h.cinta(eje, [-dz, dx], (t) => 0.012 + 0.03 * (1 - t), ['#5c7a35', '#8fae4d'], 5);
    for (let i = 1; i <= n; i++) {
      const t = i / n, w = i % 2 ? 1 : -1, d = b + w * (1.0 + az() * 0.5);
      A.set('#47802f').lerp(B.set(claro > 0.5 ? '#c3dc66' : '#8fc04e'), min(1, 0.12 + 0.62 * t + 0.28 * az()));
      h.hojita(eje(t), [cos(d) * 0.62, -0.78, sin(d) * 0.62], (0.34 + az() * 0.12) * s * mezcla(1.1, 0.75, t), 0.055 * s, `#${A.getHexString()}`, 0.65);
    }
    h.en(m);
  }
  m.hueso = 0;
}
/** Un bulto de hojas sueltas de radio `r`, sobre su corazón oscuro. Con varios se hace un arbusto o la copa de un árbol. */
export function fronda(m, c, [x, y, z], r, az, tonos, n = r * 230, s = 1, corazon = '#2f6233') {
  const antes = m.hueso;
  m.hueso = 0; m.esfera(r * 0.7, corazon, { x, y, z, sy: 0.8, n: 9 }); m.hueso = antes;
  n = poco(n);
  for (let i = 0; i < n; i++) {
    const g = i * 2.4 + az(), v = 1 - 1.35 * ((i + 0.5) / n), h = Math.sqrt(max(0, 1 - v * v)), X = cos(g) * h, Z = sin(g) * h, q = r * (0.70 + az() * 0.2);
    A.set(tonos[0]).lerp(B.set(tonos[1]), min(1, max(0, 0.42 + v * 0.45 + (az() - 0.5) * 0.4)));
    c.hojita([x + X * q, y + v * q * 0.82, z + Z * q], [X * 0.8 + (az() - 0.5) * 0.8, 0.62 * v + 0.1, Z * 0.8 + (az() - 0.5) * 0.8], 0.25 * s, 0.075 * s, `#${A.getHexString()}`, 0.5 + v * 0.6);
  }
}
/** Un arbusto. */
export function arbusto(m, x, y, z, s, az, tonos = ['#2f6b34', '#8cc152']) {
  const c = new Cintas();
  m.hueso = 10 + y;
  for (const [a, b, d, r] of [[0, 0.34, 0, 0.5], [0.42, 0.24, 0.14, 0.36], [-0.38, 0.22, 0.2, 0.37], [0.06, 0.24, -0.34, 0.36]]) fronda(m, c, [x + a * s, y + b * s, z + d * s], r * s, az, tonos, r * 230, s);
  c.en(m);
  m.hueso = 0;
}
/** El material de todo eso: hojas que dejan pasar algo de luz y se mecen juntas, cada una según lo lejos que está de su raíz. */
export const verdeVivo = ({ cabezaV = '', vertice = '', cabeza = '', color = '', normal = '', brillo } = {}) => mate({ side: T.DoubleSide, shadowSide: T.BackSide }, { // la sombra, solo la de la cara de atrás: con las dos, lo macizo se mancha a sí mismo
  cabezaV: `attribute float hueso; uniform float uViento;${cabezaV}`,
  vertice: `float hz = hueso > 9. ? max(position.y - hueso + 10., 0.) : hueso < -9. ? max(-hueso - 10. - position.y, 0.)*.75 : 0.;
      float fz = position.x*.23 + position.z*.19, me = hz*(.020 + .026*uViento);
      transformed.x += (sin(uTiempo*1.05 + fz) + .34*sin(uTiempo*2.2 + fz*2.7 + hz*.7))*me;
      transformed.z += cos(uTiempo*.86 + fz*1.3)*me*.6;
      if (hueso > 4. && hueso < 6.) transformed.y += .014*sin(uTiempo*1.1 + position.x*1.7 + position.z*1.1);${vertice}`,
  cabeza: RUIDO + cabeza, lumbre: '.8', brillo,
  color: 'diffuseColor.rgb *= .84 + .34*smoothstep(.3, .7, ruido(vMundo.xz*2.1 + vMundo.y*1.7));' + color,
  normal: `${normal}nm = normalize(vec3(nm.x, abs(nm.y) + .25, nm.z));`,
});
/** Se riega por una curva: `f(x, z, i)` por cada punto que cabe. */
export const alLargo = (puntos, cada, f) => { let falta = cada / 2, i = 0; for (let k = 1; k < puntos.length; k++) { const [a, b] = puntos[k - 1], [c, d] = puntos[k], L = Math.hypot(c - a, d - b); for (; falta < L; falta += cada) f(mezcla(a, c, falta / L), mezcla(b, d, falta / L), i++); falta -= L; } };

