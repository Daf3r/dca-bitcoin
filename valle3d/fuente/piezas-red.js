// Los objetos de «Pulso de la red» y del Observatorio (497). No entran en la app: `retratos.mjs` les saca la foto. Las medidas son las de un oso de 100.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { fbm, mezclaColor, Modelo, paso, ruido } from './util.js';
import { telescopio } from './utileria.js';

const { PI, cos, sin, hypot, abs } = Math, TAU = 2 * PI;
const ORO = '#ffc24a', ORO2 = '#e9a230', NARANJA = '#f7931a', CREMA = '#fff4de', HIERRO = '#2b3f4c', AZUL = '#1d5f6e', MAD = '#a86c42', MAD2 = '#8f5a38', BRONCE = '#d79a3c', BRONCE2 = '#a86c26';
const malla = (m, mat = mate()) => {
  const g = new T.Mesh(m.geometria(), mat);
  g.castShadow = g.receiveShadow = true;
  return g;
};
/** Un trazo de tubo con las puntas redondas y las esquinas vivas: cada tramo, recto. */
const trazo = (m, puntos, r, color) => { for (let i = 1; i < puntos.length; i++) m.tubo([puntos[i - 1], puntos[i]], r, color, { n: 10, tramos: 1 }); };
/** «1M» en relieve, de alto 1. */
function millon(m, z, color, k = 1) {
  const t = (l) => l.map(([x, y]) => [x * k, y * k, z]), r = 0.085 * k;
  trazo(m, t([[-0.82, 0.24], [-0.56, 0.46], [-0.56, -0.46]]), r, color);
  trazo(m, t([[-0.06, -0.46], [-0.06, 0.46], [0.34, -0.1], [0.74, 0.46], [0.74, -0.46]]), r, color);
}
/** La ₿, en relieve y un poco ladeada. */
function be(m, k, z, color, gira = -0.2) {
  const t = (l) => l.map(([x, y]) => [x * k, y * k, z]), r = 0.115 * k;
  m.en({ rz: gira }, () => {
    m.tubo(t([[-0.26, -0.5], [-0.26, 0.5]]), r, color, { n: 8, tramos: 2 });
    m.tubo(t([[-0.38, 0.5], [0.02, 0.5], [0.22, 0.46], [0.3, 0.26], [0.2, 0.06], [-0.22, 0.02]]), r, color, { n: 8, tramos: 26 });
    m.tubo(t([[-0.22, 0.02], [0.1, 0.02], [0.32, -0.04], [0.4, -0.26], [0.28, -0.46], [0.02, -0.5], [-0.38, -0.5]]), r, color, { n: 8, tramos: 28 });
    for (const x of [-0.1, 0.14]) for (const s of [-1, 1]) m.tubo(t([[x, 0.5 * s], [x, 0.7 * s]]), r * 0.9, color, { n: 8, tramos: 1 });
  });
}
/** Un perfil de torno sin esquinas: pasa por los puntos con una curva. */
const curva = (p, n) => new T.SplineCurve(p.map(([x, y]) => new T.Vector2(x, y))).getPoints(n).map((q) => [Math.max(0, q.x), q.y]);
const disco = (m, r, g, borde = ORO, fondo = '#f7b73a', o = {}) => m.torno([[0, -g / 2], [r * 0.95, -g / 2], [r, -g * 0.3], [r, g * 0.3], [r * 0.95, g / 2], [r * 0.83, g / 2], [r * 0.79, g * 0.28], [0, g * 0.28]], (x, _y, z) => (hypot(x, z) > r * 0.8 ? borde : fondo), { rx: PI / 2, n: 64, ...o });

/** Una rueda dentada con sus rayos: el contorno con dientes, el aro vaciado y el cubo. */
function rueda(m, R, dientes, g, { cara = ORO, canto = ORO2, cubo = AZUL, rayos = 5, giro = 0 } = {}) {
  const h = R * 0.13, f = new T.Shape(), paso1 = TAU / dientes;
  for (let i = 0; i < dientes; i++) for (const [a, r] of [[-0.29, R - h], [-0.17, R + h * 0.9], [0.17, R + h * 0.9], [0.29, R - h]]) { const w = (i + a) * paso1 + giro; f[i || a > -0.29 ? 'lineTo' : 'moveTo'](cos(w) * r, sin(w) * r); }
  f.closePath();
  const hueco = new T.Path(); hueco.absarc(0, 0, R * 0.66, 0, TAU, true); f.holes.push(hueco);
  m.placa(f, g, (_x, _y, z) => (z > g * 0.9 ? cara : canto), { bisel: R * 0.028, curva: 40, z: -g / 2 });
  if (!rayos) m.cil(R * 0.7, R * 0.7, g * 0.5, canto, { rx: PI / 2, n: 40 });
  for (let i = 0; i < rayos; i++) m.en({ rz: (i * TAU) / rayos + giro }, () => m.bloque(R * 0.5, R * 0.15, g * 0.62, canto, { x: R * 0.44, r: R * 0.03 }));
  m.torno([[0, -g * 0.7], [R * 0.24, -g * 0.7], [R * 0.27, -g * 0.5], [R * 0.27, g * 0.6], [R * 0.23, g * 0.78], [0, g * 0.78]], cara, { rx: PI / 2, n: 36 }).torno([[0, 0], [R * 0.13, 0], [R * 0.12, g * 0.3], [0, g * 0.36]], cubo, { rx: PI / 2, z: g * 0.76, n: 26 });
}

/** Parte una geometría por el plano x = 0 y se queda con un lado. Lo que se corta queda a ras; la cara del corte la pone quien llama. */
function mitad(g, lado) {
  const nombres = ['position', 'normal', 'color', 'hueso'], tam = nombres.map((n) => g.attributes[n].itemSize), sal = nombres.map(() => []), ix = g.index.array;
  const vert = (i) => nombres.map((n, k) => Array.from({ length: tam[k] }, (_, c) => g.attributes[n].array[i * tam[k] + c]));
  for (let i = 0; i < ix.length; i += 3) {
    const tri = [vert(ix[i]), vert(ix[i + 1]), vert(ix[i + 2])], poli = [];
    for (let j = 0; j < 3; j++) {
      const a = tri[j], b = tri[(j + 1) % 3], da = a[0][0] * lado, db = b[0][0] * lado;
      if (da >= 0) poli.push(a);
      if (da * db < 0) poli.push(a.map((v, k) => v.map((c, q) => c + ((b[k][q] - c) * da) / (da - db))));
    }
    for (let j = 2; j < poli.length; j++) for (const v of [poli[0], poli[j - 1], poli[j]]) v.forEach((c, k) => sal[k].push(...c));
  }
  const r = new T.BufferGeometry();
  nombres.forEach((n, k) => r.setAttribute(n, new T.BufferAttribute(new Float32Array(sal[k]), tam[k])));
  return r;
}
/** La moneda del halving: entera de canto a canto, partida por la mitad y con las dos mitades apartadas. */
function partida(R, g, abre = 0.06, ladea = 0.09) {
  const grupo = new T.Group();
  for (const lado of [-1, 1]) {
    const m = new Modelo();
    disco(m, R, g);
    // Las muescas del canto por dentro del aro, y la letra por las dos caras.
    for (let i = 0; i < 44; i++) { const a = (i * TAU) / 44; m.esfera(R * 0.016, '#fff0b8', { x: cos(a) * R * 0.895, y: sin(a) * R * 0.895, z: g * 0.5, n: 8 }); }
    be(m, R * 0.98, g * 0.36, CREMA, 0);
    m.en({ ry: PI }, () => be(m, R * 0.98, g * 0.36, CREMA, 0));
    const o = new T.Mesh(mitad(m.geometria(), lado), mate()), c = new Modelo();
    c.caja(R * 0.004, R * 1.96, g * 0.78, '#c97a1c');
    const cara = malla(c);
    o.castShadow = o.receiveShadow = true;
    const h = new T.Group();
    h.add(o, cara);
    h.position.set(lado * R * abre, lado * R * 0.045, 0);
    h.rotation.z = -lado * ladea;
    grupo.add(h);
  }
  return grupo;
}

/** Un cerro con nieve y su base de pasto: el del bloque un millón. */
function cerro(m, R, H) {
  const g = new T.ConeGeometry(1, 1, 72, 34, true), p = g.attributes.position;
  const perfil = (t) => (1 - t) ** 1.28;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), filos = abs(sin(a * 2.5 + 0.6)) * 0.2 + ruido(cos(a) * 3 + 7, sin(a) * 3 + t * 3) * 0.3 - 0.2, r = R * perfil(t) * (1 + filos * (1 - t * 0.6)) + 0.02 * R * t;
    p.setXYZ(i, cos(a) * r, t * H, sin(a) * r * 0.9);
  }
  g.computeVertexNormals();
  m.pon(g, (x, y, z) => {
    const a = Math.atan2(z, x), t = y / H, nieve = 0.6 + 0.12 * sin(a * 5 + 1) + 0.1 * (fbm(cos(a) * 5 + 3, sin(a) * 5 + 9) - 0.5);
    return t > nieve ? mezclaColor('#dfeef5', '#ffffff', paso(nieve, 1, t)) : mezclaColor(mezclaColor('#6c9b58', '#4b7f8c', paso(0.06, 0.24, t)), '#7fadb0', ruido(a * 4 + 20, t * 6) * paso(0.1, 0.4, t));
  });
  m.torno(curva([[R * 0.6, -5.4], [R * 0.96, -5], [R * 1.05, -1.6], [R * 1.0, 0.8], [R * 0.86, 1.6]], 20), (_x, y) => (y < -3.6 ? '#8a6138' : '#7ba650'), { n: 72 }).cil(R * 0.9, R * 0.9, 1, '#7ba650', { y: 1, n: 72 });
}

const flecha = (m, x, y, z, s, sube, color) => {
  const f = new T.Shape();
  [[-3.4, 8], [3.4, 8], [3.4, -1], [8.6, -1], [0, -10], [-8.6, -1], [-3.4, -1]].forEach(([a, b], i) => f[i ? 'lineTo' : 'moveTo'](a, b));
  f.closePath();
  m.en({ x, y, z, s, rz: sube ? PI : 0 }, () => m.placa(f, 4, color, { bisel: 1.3, z: -2 }));
};
/** Un cajoncito de madera abierto, con el canto de bronce. */
function cajon(m, w = 62, h = 24, d = 40) {
  const g = 5;
  m.bloque(w, g, d, MAD2, { y: g / 2, r: 1.4 }).bloque(w, h, g, MAD, { y: h / 2, z: d / 2, r: 1.6 }).bloque(w, h, g, MAD2, { y: h / 2, z: -d / 2, r: 1.6 });
  for (const s of [-1, 1]) m.bloque(g, h, d, '#9a6240', { x: (s * w) / 2, y: h / 2, r: 1.6 }).bloque(g + 1.6, 3.4, d + 6, ORO2, { x: (s * w) / 2, y: h, r: 1 });
  for (const s of [-1, 1]) m.bloque(w + 6, 3.4, g + 1.6, ORO2, { y: h, z: (s * d) / 2, r: 1 });
}
const eslabon = (m, x, y, z, rx) => m.en({ x, y, z, rx, sx: 1.5 }, () => m.pon(new T.TorusGeometry(6.4, 2.5, 14, 36), HIERRO));
function cubo(m, x, y, z, s, a, b) {
  m.en({ x, y, z }, () => {
    m.bloque(s, s, s, a, { r: s * 0.09 });
    // El rebaje de cada cara: un panel algo más claro con su marco.
    for (const ry of [0, PI / 2, -PI / 2]) m.en({ ry }, () => m.bloque(s * 0.66, s * 0.66, s * 0.05, b, { z: s * 0.5, r: s * 0.02 }));
    m.en({ rx: -PI / 2 }, () => m.bloque(s * 0.66, s * 0.66, s * 0.05, b, { z: s * 0.5, r: s * 0.02 }));
  });
}

export const RED = {
  /** Las dos ruedas del ajuste: la grande de bronce y la pequeña, que la mueve, en su soporte. */
  ajuste() {
    const m = new Modelo();
    m.en({ x: -8, y: 5, z: 0 }, () => rueda(m, 32, 12, 11, { giro: 0.12 }));
    m.en({ x: 32, y: -19, z: 2 }, () => rueda(m, 17, 7, 11, { cara: '#3f97a0', canto: '#2b7480', cubo: ORO, rayos: 0, giro: 0.19 }));
    return malla(m);
  },
  /** El cerro del bloque 1,000,000 con la bandera naranja en la cima. */
  millon() {
    const m = new Modelo();
    cerro(m, 47, 64);
    m.tubo([[2, 58, 0], [2, 98, 0]], 1.7, '#8a5230', { n: 10, tramos: 1 }).esfera(3, ORO, { x: 2, y: 99, n: 16 });
    const f = new T.PlaneGeometry(1, 1, 22, 8), p = f.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i); p.setXYZ(i, 3.4 + u * 36, 84 + v * 23 * (1 - 0.12 * u) + 1.6 * sin(u * 5), 3.6 * sin(u * 6.2) * u); }
    f.computeVertexNormals();
    const tela = f.clone(), b = tela.index.array;
    for (let i = 0; i < b.length; i += 3) [b[i], b[i + 1]] = [b[i + 1], b[i]];
    tela.computeVertexNormals();
    m.pon(f, NARANJA, { z: 0.35 }).pon(tela, '#c9660f', { z: -0.35 });
    return malla(m);
  },
  halving: () => partida(42, 13, 0.07, 0.1),
  partida,
  /** El sello de la estación: el mango torneado y su base de bronce, sobre la almohadilla. */
  sello() {
    const m = new Modelo();
    m.bloque(74, 9, 46, HIERRO, { y: 4.5, r: 3.4 }).bloque(64, 2.4, 36, '#b3432e', { y: 9.4, r: 1 });
    m.en({ y: 10.4, rz: 0 }, () => {
      m.torno([[0, 0], [21, 0], [22, 1.4], [22, 8], [19.6, 10.6], [9, 12.4], [6.6, 15.6], [6.2, 20], [0, 20]], (_x, y) => (y < 2.4 ? '#7d3a24' : y > 11 ? BRONCE2 : BRONCE), { n: 48 });
      m.torno([[0, 17], [7.6, 17], [8.6, 18.4], [8.6, 21], [7.6, 22.4], [0, 22.4]], ORO, { n: 44 }).torno(curva([[6.6, 22], [6.2, 28], [7, 35], [10, 43], [13, 50], [13.2, 57], [9.8, 63.4], [4.6, 66], [0, 66.4]], 40), '#b8663a', { n: 48 });
    });
    return malla(m);
  },
  /** La calculadora de las comisiones: la pantalla honda y tres por tres teclas. */
  calculadora() {
    const m = new Modelo();
    m.bloque(62, 82, 13, '#f0a23c', { r: 6 }).bloque(56, 76, 3, '#ffbf5c', { z: 5.8, r: 1.4 });
    m.bloque(47, 21, 3, '#8a5230', { y: 22, z: 6.6, r: 1.2 }).bloque(42, 16, 2.4, '#0f3340', { y: 22, z: 7.6, r: 1 });
    for (const [x, w] of [[5, 5], [13, 5]]) for (const y of [18.2, 22, 25.8]) m.bloque(w, 1.6, 0.8, '#bff0dc', { x, y, z: 9, r: 0.3 });
    for (const x of [2.9, 7.1, 10.9, 15.1]) m.bloque(1.5, 8, 0.8, '#bff0dc', { x, y: 22, z: 9, r: 0.3 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (i < 2 || !j) m.bloque(12, 10.4, 6, i === 2 ? '#fff4de' : '#fff4de', { x: (i - 1) * 16.4, y: 1 - j * 14.4, z: 8, r: 2.4 });
    m.bloque(12, 24.8, 6, '#c8452f', { x: 16.4, y: -20.6, z: 8, r: 2.4 });
    return malla(m);
  },
  /** La moneda de siempre, con la letra por las dos caras. */
  ficha(R = 42) {
    const m = new Modelo();
    disco(m, R, R * 0.3);
    for (let i = 0; i < 44; i++) { const a = (i * TAU) / 44; m.esfera(R * 0.016, '#fff0b8', { x: cos(a) * R * 0.895, y: sin(a) * R * 0.895, z: R * 0.15, n: 8 }); }
    be(m, R, R * 0.11, CREMA);
    return malla(m);
  },
  /** Lo que entra y lo que sale: el mismo cajoncito, con la moneda y la flecha al revés. */
  aporte(sale = false) {
    const m = new Modelo();
    cajon(m, 70, 27, 40);
    m.en({ x: -14, y: sale ? 50 : 41, z: 0, ry: 0.25, rz: sale ? 0.14 : -0.12 }, () => { disco(m, 23, 7); be(m, 23, 2.6, CREMA); });
    m.en({ x: -8, y: 15, z: 0, rx: -PI / 2 }, () => disco(m, 15, 5)).en({ x: 18, y: 16, z: 1, rx: -1.5 }, () => disco(m, 15, 5));
    flecha(m, 25, 56, 6, 2.1, sale, sale ? '#ec6a35' : '#2f9f78');
    return malla(m);
  },
  /** Dos bloques en cadena: la comisión de la red. */
  cadena() {
    const m = new Modelo();
    cubo(m, -21, 20, 8, 42, BRONCE, '#f2c268');
    cubo(m, 27, 52, -10, 42, '#2f7f8a', '#58aab0');
    m.en({ x: 3, y: 37, z: 10, rz: 0.62 }, () => { eslabon(m, -7, 0, 0, 0.35); eslabon(m, 8, 0, 0, PI / 2 + 0.35); });
    return malla(m);
  },
  /** El precio que se mueve: un tablerito con su línea, que sube y baja. */
  tablero() {
    const m = new Modelo();
    m.bloque(84, 60, 7, MAD, { y: 44, r: 3 }).bloque(74, 50, 3, CREMA, { y: 44, z: 3.4, r: 1.2 });
    for (const y of [32, 44, 56]) m.bloque(68, 1, 0.6, '#d9c9a4', { y, z: 5, r: 0.2 });
    trazo(m, [[-31, 34, 7], [-15, 52, 7], [-1, 38, 7], [14, 58, 7], [31, 44, 7]], 3.1, '#1f8290');
    m.esfera(6, NARANJA, { x: 31, y: 44, z: 8, n: 20 });
    for (const s of [-1, 1]) m.bloque(6, 20, 6, MAD2, { x: s * 30, y: 8, r: 1.6 }).bloque(8, 5, 26, MAD2, { x: s * 30, y: 2.5, r: 1.6 });
    return malla(m);
  },
  /** La medalla del millón: la cinta doblada, el aro y el «1M» en relieve sobre el disco. */
  medalla() {
    const m = new Modelo();
    for (const s of [-1, 1]) m.en({ x: s * 15, y: 54, rz: s * 0.36, z: s < 0 ? 1 : -2.6 }, () => { m.bloque(21, 58, 2.2, NARANJA, { r: 0.8 }); for (const e of [-1, 1]) m.bloque(3.2, 58, 2.8, CREMA, { x: e * 7.4, r: 0.8 }); });
    m.bloque(62, 7, 7, BRONCE, { y: 82, r: 2.4 });
    m.pon(new T.TorusGeometry(6, 2.2, 12, 34), ORO2, { y: 29.6, z: 1 });
    m.en({ y: -14 }, () => {
      const f = new T.Shape();
      for (let i = 0; i <= 144; i++) { const a = (i * TAU) / 144, r = 39.4 + 1.8 * cos(a * 24); f[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
      m.placa(f, 6, ORO2, { bisel: 1.2, z: -7 });
      m.torno([[36.6, 0], [36.6, 2], [35.6, 4.6], [33, 4.6], [31.4, 1.4], [31.3, 1.4], [0, 1.4]], (x, _y, z) => (hypot(x, z) > 31.35 ? '#ffd978' : AZUL), { rx: PI / 2, n: 60 });
      millon(m, 2.4, '#ffd978', 28);
    });
    return malla(m);
  },
  /**
   * El reloj del bloque: un aro de bronce con diez huecos, uno por minuto. `lleno` enciende los diez; la app enseña los que tocan. El radio
   * de los huecos es 50, el del aro de la app, y cada uno mide 8.6 de cada 10.
   */
  reloj(lleno = false) {
    const m = new Modelo(), v = new Modelo();
    const aro = (r0, r1, z0, z1, c) => m.torno([[r0, z0], [r1, z0], [r1, z1 - 0.9], [r1 - 0.9, z1], [r0 + 0.9, z1], [r0, z1 - 0.9], [r0, z0]], c, { rx: PI / 2, n: 150 });
    aro(43, 57, -5, -1.2, lleno ? '#8a5a22' : '#33505a');
    aro(54, 57.6, -5, 3, BRONCE); aro(42.4, 46, -5, 3, BRONCE);
    for (let i = 0; i < 10; i++) {
      const a0 = PI / 2 - ((i + 0.07) * TAU) / 10, a1 = PI / 2 - ((i + 0.93) * TAU) / 10, f = new T.Shape();
      f.absarc(0, 0, 53.4, a0, a1, true); f.absarc(0, 0, 46.6, a1, a0, false); f.closePath();
      (lleno ? v : m).placa(f, lleno ? 2.4 : 0.8, lleno ? (x, y) => mezclaColor('#ffb12e', '#ffd766', paso(-50, 50, y - x * 0.4)) : '#4d6e76', { bisel: 0.5, curva: 18, z: -1.4 });
      m.en({ rz: (-i * TAU) / 10 }, () => m.bloque(1.7, 10, 3.6, ORO, { y: 50, z: 0.4, r: 0.6 }));
    }
    const g = new T.Group();
    g.add(malla(m));
    if (lleno) g.add(malla(v));
    return g;
  },
  /** El sol y la luna del centro del reloj. */
  sol() {
    const g = new T.SphereGeometry(28, 64, 48), m = new Modelo();
    // Un disco de luz: blanco cálido en medio y dorado en la orilla.
    m.pon(g, (x, y, z) => mezclaColor('#ffae2b', '#fff6cf', paso(0.1, 1.02, z / 28 + 0.12 * (fbm(x * 0.08 + 40, y * 0.08 + 12) - 0.5) + 0.004 * (y - x))));
    return new T.Mesh(m.geometria(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  },
  luna() {
    const g = new T.SphereGeometry(28, 128, 96), p = g.attributes.position, m = new Modelo(), v = new T.Vector3();
    // Los mares, como se ven desde aquí: [x, y, ancho, alto] con el disco de radio 1; y unos cráteres con su borde.
    const mares = [[-0.52, 0.02, 0.26, 0.42], [-0.26, 0.42, 0.3, 0.2], [0.24, 0.36, 0.2, 0.17], [0.42, 0.1, 0.24, 0.17], [0.7, 0.26, 0.09, 0.12], [0.6, -0.16, 0.12, 0.18], [-0.24, -0.4, 0.17, 0.14], [0.16, -0.1, 0.08, 0.08]];
    const crater = [[0.12, -0.62, 0.13], [-0.5, -0.5, 0.09], [0.5, -0.5, 0.11], [-0.18, 0.12, 0.07], [0.42, 0.62, 0.09], [-0.62, 0.52, 0.07], [0.04, 0.72, 0.08], [0.76, -0.2, 0.07], [0.3, -0.78, 0.07], [-0.1, -0.82, 0.08], [-0.8, 0.1, 0.05], [0.24, -0.34, 0.06]];
    const mar = (x, y) => Math.max(...mares.map(([a, b, w, h]) => paso(1.18, 0.72, hypot((x - a) / w, (y - b) / h) + 0.34 * (fbm(x * 5 + 9, y * 5 + 4) - 0.5))));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).divideScalar(28);
      let h = 0.012 * (fbm(v.x * 7 + 3, v.y * 7 + v.z * 3) - 0.5) - 0.012 * mar(v.x, v.y) * (v.z > 0);
      if (v.z > 0) for (const [a, b, r] of crater) { const d = hypot(v.x - a, v.y - b) / r; if (d < 1.5) h += d < 0.8 ? -0.03 * (1 - (d / 0.8) ** 2) : 0.018 * (1 - abs(d - 1) / 0.5); }
      v.multiplyScalar(28 * (1 + h)); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    m.pon(g, (x, y, z) => mezclaColor('#fff3cf', '#c9bd9c', z > 0 ? mar(x / 28, y / 28) * 0.85 : 0));
    return malla(m);
  },
  /**
   * El reloj de la emisión: medio aro con su canal. El eje del canal tiene radio 84 y el centro está 12 por encima del borde de abajo, como
   * en la app (viewBox 200 × 112). `cual`: el canal vacío, lleno de naranja (las eras que ya pasaron) o de oro (la de ahora).
   */
  arco(cual = 'vacio') {
    const m = new Modelo(), v = new Modelo();
    const media = (r0, r1, z0, z1, c, o = m, b = 0.6) => { const f = new T.Shape(); f.absarc(0, 0, r1 - b, PI, 0, true); f.absarc(0, 0, r0 + b, 0, PI, false); f.closePath(); o.placa(f, z1 - z0 - 2 * b, c, { bisel: b, curva: 80, z: z0 + b }); };
    media(74, 94, -7, -2, '#24434f');
    media(91.4, 95.4, -7, 3.4, BRONCE, m, 1.1); media(72.6, 76.6, -7, 3.4, BRONCE, m, 1.1);
    if (cual !== 'vacio') media(77, 91, -3, 1.4, cual === 'oro' ? (x, y) => mezclaColor('#ffb82e', '#ffe58c', paso(-70, 90, y + x * 0.3)) : (x, y) => mezclaColor('#d9642a', '#f79a45', paso(-90, 95, y - x * 0.4)), v, 1.3);
    // Los topes de cada era: a la mitad, a las tres cuartas partes…
    for (const p of [50, 75, 87.5, 93.75]) m.en({ rz: PI * (1 - p / 100) }, () => m.bloque(20.6, p === 93.75 ? 1.8 : 2.6, 7, ORO, { x: 84, z: 1.2, r: 0.8 }));
    // El zócalo donde descansa, con un remate a cada lado.
    m.bloque(196, 6.4, 17, MAD2, { y: -8.3, z: -1, r: 1.8 }).bloque(188, 5, 14, MAD, { y: -3.2, z: -1, r: 1.6 });
    for (const s of [-1, 1]) m.bloque(25, 4, 17, BRONCE, { x: s * 84, y: -1.4, z: -0.6, r: 1.4 });
    const g = new T.Group();
    g.add(malla(m));
    if (v.partes.length) g.add(malla(v));
    return g;
  },
  /** Un tramo de vía, de frente: el balasto, los durmientes y sus dos rieles. */
  via(L = 360) {
    const m = new Modelo();
    const n = Math.round(L / 2.6);
    for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) {
      const a = ruido(i * 3.7 + j * 11, j * 5.3), b = ruido(i * 2.9 + 40, j * 7.1 + 9), s = 1.5 + 1.1 * a;
      m.pon(new T.IcosahedronGeometry(s, 0), mezclaColor('#7d7a72', '#b9b2a3', b), { x: -L / 2 + (i + 0.5 * a) * 2.6, y: -2.6 + 0.5 * b, z: -6 + j * 3.6, rx: a * 6, ry: b * 6 });
    }
    for (let x = -L / 2 + 5; x < L / 2; x += 10) m.bloque(5, 2.6, 22, mezclaColor('#7a4a2c', '#96613c', ruido(x, 3)), { x, y: -1, z: 1, r: 0.7 });
    for (const z of [-5, 7]) m.bloque(L - 2, 1, 3, '#5d6a70', { y: 0.7, z, r: 0.3 }).bloque(L - 2, 1.8, 1.1, '#8c989c', { y: 1.8, z, r: 0.3 }).bloque(L - 2, 1.2, 2.2, '#dfe6e6', { y: 3, z, r: 0.4 });
    return malla(m);
  },
  /**
   * El molino del ajuste, para la plaza: la rueda grande de bronce y la pequeña con su manivela, en un marco de madera. La manivela queda a la
   * altura de una patita: el eje, en x = 62, y = 47.
   */
  molino(giro = 0.5) {
    const m = new Modelo(), R = 47, r = 19, y0 = 60, a = -0.32, X = cos(a) * (R + r + 1), Y = y0 + sin(a) * (R + r + 1);
    for (const z of [-13, 13]) {
      for (const s of [-1, 1]) m.tubo([[s * 7, y0 + 7, z], [s * 34, 3, z * 1.25]], 4.6, z > 0 ? MAD : MAD2, { n: 12, tramos: 1 });
      m.bloque(92, 7, 9, MAD2, { x: 9, y: 4, z: z * 1.25, r: 2 });
      m.bloque(50, 5, 5, z > 0 ? MAD : MAD2, { x: 0, y: 26, z: z * 1.18, r: 1.4 });
      m.tubo([[X, Y + 6, z], [X + 7, 3, z * 1.25]], 4.2, z > 0 ? MAD : MAD2, { n: 12, tramos: 1 });
    }
    for (const x of [-34, 44]) m.bloque(8, 6, 42, MAD, { x, y: 4, r: 2 });
    m.en({ y: y0 }, () => rueda(m, R, 18, 10, { rayos: 6, giro })).cil(3.4, 3.4, 40, HIERRO, { y: y0, rx: PI / 2, n: 20 });
    m.en({ x: X, y: Y }, () => rueda(m, r, 7, 10, { cara: '#3f97a0', canto: '#2b7480', cubo: ORO, rayos: 0, giro: PI + a - ((PI + a - 0) % (TAU / 7)) + 0.16 }));
    // La manivela sale por delante.
    m.cil(2.8, 2.8, 46, HIERRO, { x: X, y: Y, z: 6, rx: PI / 2, n: 18 });
    m.en({ x: X, y: Y, z: 28, rz: -0.35 }, () => { m.bloque(25, 5.4, 4, BRONCE, { x: 9.5, r: 1.6 }).cil(4.6, 4.6, 5, BRONCE, { rx: PI / 2, n: 22 }).tubo([[19, 0, 0], [19, 0, 16]], 3, '#b8663a', { n: 14, tramos: 1 }); });
    return malla(m);
  },
  /** El globo del millón: gajos de color, su faja con «1M», el quemador encendido y la canasta. La canasta se apoya en y = 0. */
  globo() {
    const m = new Modelo(), v = new Modelo(), N = 16, B = 92;
    // El perfil de la tela, desde la boca hasta la corona.
    const per = curva([[12, 0], [22, 15], [42, 38], [59, 64], [66, 92], [60, 121], [41, 143], [17, 154], [0, 156]], 60);
    const radio = (y) => { for (let i = 1; i < per.length; i++) if (per[i][1] >= y) { const [r0, y0] = per[i - 1], [r1, y1] = per[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1); } return 0; };
    const g = new T.LatheGeometry(per.map(([x, y]) => new T.Vector2(x, y)), N * 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - 0.045 * (1 - abs(sin((Math.atan2(x, z) * N) / 2)) ** 0.6); p.setX(i, x * k); p.setZ(i, z * k); }
    g.computeVertexNormals();
    const lienzo = g.toNonIndexed(), q = lienzo.attributes.position, col = [];
    for (let i = 0; i < q.count; i += 3) {
      const cx = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, cy = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, cz = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3;
      const gajo = Math.floor(((Math.atan2(cx, cz) + TAU + PI / N) % TAU) / (TAU / N));
      const c = cy > 70 && cy < 108 ? '#1f7583' : cy > 66 && cy < 112 ? '#ffd978' : gajo % 2 ? '#fff1d6' : '#f58a2e';
      col.push(c, c, c);
    }
    m.pon(lienzo, (_x, _y, _z, i) => col[i], { y: B });
    // La cifra, pegada a la curva de la faja, por delante y por detrás.
    const cara = (puntos) => { const l = []; for (let i = 1; i < puntos.length; i++) for (let k = i > 1 ? 1 : 0; k <= 8; k++) { const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i], x = (x0 + ((x1 - x0) * k) / 8) * 27, y = 89 + (y0 + ((y1 - y0) * k) / 8) * 27, R = radio(y) * 0.985, a = x / R; l.push([sin(a) * R, y + B, cos(a) * R]); } return l; };
    for (const ry of [0, PI]) m.en({ ry }, () => { for (const t of [[[-0.86, 0.22], [-0.58, 0.46]], [[-0.58, 0.46], [-0.58, -0.46]], [[-0.1, -0.46], [-0.1, 0.46]], [[-0.1, 0.46], [0.33, -0.12]], [[0.33, -0.12], [0.76, 0.46]], [[0.76, 0.46], [0.76, -0.46]]]) m.tubo(cara(t), 2.5, CREMA, { n: 10, tramos: 12 }); });
    m.pon(new T.TorusGeometry(12.2, 1.3, 10, 48), HIERRO, { y: B, rx: PI / 2 });
    // La canasta, tejida: barrotes y tiras que se cruzan, con el borde acolchado.
    const cx = 25, cz = 21, H = 34;
    m.bloque(cx * 2 - 2, 4, cz * 2 - 2, MAD2, { y: 2, r: 1.6 });
    for (let j = 0; j < 8; j++) for (const [w, d, x, z] of [[cx * 2, 2.6, 0, cz], [cx * 2, 2.6, 0, -cz], [2.6, cz * 2, cx, 0], [2.6, cz * 2, -cx, 0]]) m.bloque(w + (j % 2 ? 0.8 : 0), 4, d + (j % 2 ? 0.8 : 0), j % 2 ? '#c78a4c' : '#a96e38', { x, y: 4 + j * 3.9, z, r: 1.2 });
    for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) { m.bloque(1.5, H - 2, 1.4, '#8f5a30', { x: i * 4.4, y: H / 2 + 1, z: s * (cz + 1.6), r: 0.5 }); if (abs(i) < 5) m.bloque(1.4, H - 2, 1.5, '#8f5a30', { x: s * (cx + 1.6), y: H / 2 + 1, z: i * 4.2, r: 0.5 }); }
    const b = (x, z) => [x, H + 1.4, z];
    m.tubo([b(-cx, -cz), b(cx, -cz)], 3, '#8a4a28', { n: 12, tramos: 1 }).tubo([b(cx, -cz), b(cx, cz)], 3, '#8a4a28', { n: 12, tramos: 1 }).tubo([b(cx, cz), b(-cx, cz)], 3, '#8a4a28', { n: 12, tramos: 1 }).tubo([b(-cx, cz), b(-cx, -cz)], 3, '#8a4a28', { n: 12, tramos: 1 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.tubo([[x * cx, H, z * cz], [x * 8.7, B, z * 8.7]], 0.9, '#e8d6b0', { n: 8, tramos: 1 });
    // El quemador y su llama.
    m.cil(5, 4, 5, HIERRO, { y: B - 11, n: 22 }).cil(6.6, 6.6, 1.6, ORO2, { y: B - 8, n: 26 });
    for (const s of [-1, 1]) m.tubo([[s * 5, B - 11, 0], [s * 12.4, B, 0]], 0.9, HIERRO, { n: 8, tramos: 1 });
    v.torno(curva([[0.1, 0], [3.6, 2.6], [3.9, 6], [2, 12], [0, 18]], 24), ['#ff9a2e', '#fff0a6'], { y: B - 7, n: 22 });
    // El lastre a los lados y el cabo que lo amarra al suelo.
    for (const [x, z] of [[-14, cz + 5], [12, cz + 5]]) m.torno(curva([[0, 0], [4.4, 0.6], [5.2, 5], [3.6, 10], [1.4, 12], [2.4, 14]], 20), '#e3c48f', { x, y: 12, z, n: 22 }).tubo([[x, 25, z], [x, H, z - 2]], 0.7, '#8a5230', { n: 6, tramos: 1 });
    const G = new T.Group();
    G.add(malla(m), new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
    return G;
  },
  /** La moneda partida del halving, de pie en su cuna de piedra, para la plaza. */
  monumento() {
    const g = partida(52, 15, 0.09, 0.12), m = new Modelo(), G = new T.Group();
    g.position.y = 78;
    m.bloque(118, 12, 56, '#a8a496', { y: 6, r: 3 }).bloque(98, 12, 44, '#c2bdab', { y: 17, r: 3 });
    for (const s of [-1, 1]) m.en({ x: s * 30, y: 28, rz: s * 0.62 }, () => m.bloque(22, 20, 34, '#b3ae9d', { r: 3 }));
    m.bloque(34, 10, 30, '#b3ae9d', { y: 25, r: 2.6 });
    // La luz de los faroles del pie, que de noche dora la moneda.
    const luz = new T.PointLight('#ffd08a', 25, 0, 1.6);
    luz.position.set(0, 60, 74);
    G.add(g, malla(m), luz);
    return G;
  },
  /** El tubo del telescopio en el mismo sitio donde lo tiene el astrónomo en su retrato, para girarlo aparte. */
  tuboSuelto() {
    const o = new T.Group(), g = telescopio('tubo');
    g.position.set(3, 5, 27); g.rotation.y = -0.62; g.scale.setScalar(0.92);
    o.add(g); o.rotation.y = 0.12;
    return o;
  },
};
