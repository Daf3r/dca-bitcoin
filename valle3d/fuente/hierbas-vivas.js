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
/**
 * Un sauce: el tronco se abre en brazos que se ven, la copa es redonda y de cada rama caen mechones de distinto largo, con huecos entre uno y otro. `piso(x, z)`: hasta dónde pueden bajar.
 */
export function sauce(m, x, y, z, s, az, piso) {
  const CORTEZA = ['#4d3a2a', '#8d7355'], en = (a, b, d) => [x + a * s, y + b * s, z + d * s], cuelgan = [], copa = new Cintas(), brazos = 8;
  m.tubo([en(-0.12, -0.4, 0), en(0.03, 0.8, 0.05), en(0.2, 1.7, 0), en(0.06, 2.6, -0.06), en(0.16, 3.7, 0)], (t) => (0.43 - 0.33 * t + 0.17 * (1 - t) ** 5) * s, CORTEZA, { n: 9, tramos: 12 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, p = (r, d) => { const q = en(cos(a) * r, 0, sin(a) * r); q[1] = piso(q[0], q[2]) + d * s; return q; }; m.tubo([en(cos(a) * 0.16, 0.5, sin(a) * 0.16), p(0.5, 0.12), p(0.8, 0), p(1.15, -0.2)], (t) => (0.2 - 0.13 * t) * s, CORTEZA[0], { n: 6, tramos: 6 }); } // las raíces siguen la cuesta
  for (let i = 0; i < brazos; i++) {
    const a = (i / brazos) * 2 * PI + az() * 0.45, alta = i % 2, R = alta ? 0.75 + az() * 0.35 : 1.45 + az() * 0.45, sale = 1.75 + (i % 4) * 0.42, h = alta ? 5.05 + az() * 0.55 : 3.75 + az() * 0.5, X = cos(a), Z = sin(a);
    const c = new T.CatmullRomCurve3([en(0.14, sale, 0), en(X * R * 0.34, mezcla(sale, h, 0.55), Z * R * 0.34), en(X * R * 0.78, h, Z * R * 0.78), en(X * R * 1.22, h - 0.42, Z * R * 1.22)].map((p) => new T.Vector3(...p)));
    m.tubo(c.points.map((p) => p.toArray()), (t) => (0.17 - 0.14 * t) * s, ['#5b4630', '#7d6a45'], { n: 6, tramos: 8, tapas: false });
    for (const t of [0.62, 0.8, 0.94]) cuelgan.push([c.getPointAt(t), a, t]);
    // De cada brazo salen dos ramas a los lados, que bajan un poco en la punta.
    for (const l of [-1, 1]) { const p = c.getPointAt(0.56 + 0.12 * l), b = a + l * (0.75 + az() * 0.3), q = 0.95 + az() * 0.35, f = p.clone().add(new T.Vector3(cos(b) * q * s, 0.08 * s, sin(b) * q * s)); m.tubo([p.toArray(), p.clone().lerp(f, 0.5).add(new T.Vector3(0, 0.24 * s, 0)).toArray(), f.toArray()], (t) => (0.07 - 0.05 * t) * s, '#6d6a3c', { n: 4, tramos: 4, tapas: false }); cuelgan.push([p.lerp(f, 0.6), b, 0.7], [f, b, 1]); }
  }
  // La copa, redonda: ramitas cortas que se vencen hacia afuera, claras donde les da el sol.
  m.hueso = -10 - (y + 6 * s);
  for (let i = 0, n = poco(330); i < n; i++) {
    const v = 1 - 1.15 * ((i + 0.5) / n), g = i * 2.4 + az() * 0.6, h = Math.sqrt(max(0, 1 - v * v)), r = 0.8 + az() * 0.24, o = en(0.08 + cos(g) * h * 1.82 * r, 3.95 + v * 1.95 * r, sin(g) * h * 1.82 * r);
    A.set('#3f7430').lerp(B.set(az() > 0.5 ? '#c0d968' : '#8dbd4b'), min(1, 0.15 + max(0, v) * 0.45 + az() * 0.45));
    for (let k = 0; k < 4; k++) { const d = g + (k - 1.5) * 0.62; copa.hojita([o[0], o[1] - k * 0.03, o[2]], [cos(d) * (0.55 + 0.3 * h), -0.55 - az() * 0.35, sin(d) * (0.55 + 0.3 * h)], (0.27 + az() * 0.15) * s, 0.046 * s, `#${A.getHexString()}`, 1); }
  }
  copa.en(m);
  // Los mechones: unas siete hebras juntas, y cada mechón de un largo.
  for (const [p, a, t] of cuelgan) {
    const largo = mezcla(0.9, 3.5, az() ** 0.8), claro = az(), fuera = 0.2 + 0.35 * t;
    for (let k = 0, H = poco(7); k < H; k++) {
      const b = a + (az() - 0.5) * 1.3, x0 = p.x + (az() - 0.5) * 0.5 * s, y0 = p.y + 0.03 * s, z0 = p.z + (az() - 0.5) * 0.5 * s, saca = (fuera + az() * 0.25) * s, dx = cos(b), dz = sin(b), L = max(0.5, min(largo * (0.7 + az() * 0.45) * s, y0 - piso(x0 + dx * saca, z0 + dz * saca) - 0.45 - az() * 0.8));
      const eje = (u) => [x0 + dx * saca * (1 - (1 - u) ** 2.4), y0 + 0.16 * s * sin(PI * min(1, u * 3.2)) * (1 - u) - L * u ** 1.3, z0 + dz * saca * (1 - (1 - u) ** 2.4)], h = new Cintas(), n = Math.round(L * (obra.detalle < 1 ? 3 : 5));
      m.hueso = -10 - y0;
      h.cinta(eje, [-dz, dx], (u) => 0.014 * s * (1.3 - u), ['#5c7a35', '#a3bf58'], 4);
      for (let i = 1; i <= n; i++) {
        const u = i / n, w = i % 2 ? 1 : -1, d = b + w * (0.9 + az() * 0.6);
        A.set('#437a2e').lerp(B.set(claro > 0.5 ? '#c6de6a' : '#93c351'), min(1, 0.1 + 0.6 * u + 0.3 * az()));
        h.hojita(eje(u), [cos(d) * 0.42, -0.88, sin(d) * 0.42], (0.29 + az() * 0.1) * s, 0.040 * s, `#${A.getHexString()}`, 0.65);
      }
      h.en(m);
    }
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
export const verdeVivo = ({ cabezaV = '', vertice = '', cabeza = '', color = '', normal = '', brillo } = {}) => mate({ side: T.DoubleSide, shadowSide: T.BackSide }, { liso: true, // la sombra, solo la de la cara de atrás: con las dos, lo macizo se mancha a sí mismo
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

