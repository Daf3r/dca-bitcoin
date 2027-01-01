// (606) Lo que sale de la laguna: ocho especies de agua dulce y un par de botas. Todos cuelgan del anzuelo: la boca en el origen y el cuerpo hacia
// abajo. De lado a quien mira: el lomo hacia +x, la panza hacia −x y el grueso en z. En metros, a la escala de la cubeta del muelle.
import * as T from 'three';
import { hoja } from './animales.js';
import { mezcla, mezclaColor, Modelo, paso, semilla, tabla, tope } from './util.js';

const { sin, cos, PI, abs, max, hypot, sqrt } = Math;

/** El cuerpo: aros de la boca (0) a la cola (1). Cada fila dice [dónde, lomo, panza, grueso]; `c(v, h)` da el color, con `h` de 1 en el lomo a −1. */
function cuerpo(m, L, filas, c, n = 64, K = 36) {
  const de = (i) => tabla(filas.map((f) => [f[0], f[i]])), [lomo, panza, grueso] = [de(1), de(2), de(3)], p = [], ix = [], tinte = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < K; j++) {
    const v = i / n, a = (j / K) * 2 * PI, x = cos(a);
    p.push(x * (x > 0 ? lomo(v) : panza(v)), -v * L, sin(a) * grueso(v) * (1 - 0.12 * abs(x)));
    tinte.push([v, x]);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + ((j + 1) % K), d = a + K, e = b + K; ix.push(a, b, d, b, e, d); }
  for (const [i, y] of [[0, 0], [n, -L]]) {
    const q = p.length / 3;
    p.push(0, y, 0);
    tinte.push([i / n, 0]);
    for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + ((j + 1) % K); if (i) ix.push(q, a, b); else ix.push(q, b, a); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => c(...tinte[i]));
  /** Dónde queda la piel en `v` y a esa altura, del lado `l`: para poner un ojo o una aleta sin que flote. */
  return (v, h, l) => { const x = h * (h > 0 ? lomo(v) : panza(v)); return [x, -v * L, l * grueso(v) * Math.sqrt(max(0, 1 - h * h)) * (1 - 0.12 * abs(h))]; };
}
/** Una aleta plana: su orilla, en puntos, y unas rayitas. `pica`: con las puntas de las espinas. */
function aleta(m, puntos, color, raya, rayas = []) {
  const f = new T.Shape(), c = new T.CatmullRomCurve3(puntos.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'catmullrom', 0.35).getPoints(puntos.length * 6);
  c.forEach((q, i) => (i ? f.lineTo(q.x, q.y) : f.moveTo(q.x, q.y)));
  m.placa(f, 0.012, color, { z: -0.006, bisel: 0.009 });
  for (const [a, b] of rayas) m.tubo([[a[0], a[1], 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [b[0], b[1], 0]], (t) => 0.019 - 0.006 * t, raya, { n: 6, tramos: 5 });
}
/** El ojo a cada lado: blanco, su pupila y un brillo. */
function ojos(m, piel, v, h, r, iris = '#fffdf5') {
  for (const l of [-1, 1]) {
    const [x, y, z] = piel(v, h, l);
    m.pon(new T.SphereGeometry(1, 22, 16), iris, { x, y, z: z - l * r * 0.32, sx: r, sy: r, sz: r * 0.72 });
    m.pon(new T.SphereGeometry(1, 18, 12), '#2a1512', { x, y, z: z + l * r * 0.13, sx: r * 0.68, sy: r * 0.68, sz: r * 0.4 });
    m.esfera(r * 0.2, '#ffffff', { x: x + r * 0.22, y: y + r * 0.26, z: z + l * r * 0.42, n: 10 });
  }
}
/** La boca, abierta alrededor del anzuelo. */
const boca = (m, r, color, x = 0) => m.pon(new T.TorusGeometry(r, r * 0.42, 10, 22).rotateX(PI / 2), color, { x, y: -r * 0.1, sz: 0.8 }).cil(r * 0.9, r * 0.9, 0.01, '#5b2a2a', { x, y: -r * 0.12, sz: 0.8, n: 18 });
/** La agalla: un arco que se abre hacia la cola. */
const agalla = (v, h, d = 0.215) => paso(0.011, 0.004, abs(v - d + 0.075 * h * h)) * paso(0.85, 0.6, abs(h));
/** Las aletitas del pecho, una a cada lado y separadas del cuerpo. */
const pecho = (m, piel, v, h, largo, color) => { for (const l of [-1, 1]) { const [x, y, z] = piel(v, h, l); m.en({ x, y, z: z - l * 0.012, rx: l * 0.62, rz: 0.3 }, () => hoja(m, -largo, [[0, 0.03], [0.55, largo * 0.32], [0.9, largo * 0.24], [1, 0.02]], 0.014, color, { lleno: 0.2, n: 10 })); } };
/** La cola: dos puntas, redondeada (`redonda`) o en horquilla. */
function cola(m, y, ancho, largo, color, raya, redonda = 0) {
  const w = ancho, h = largo, e = mezcla(0.42, 1.04, redonda);
  aleta(m, [[-w * 0.16, y + 0.05], [-w * 0.42, y - h * 0.4], [-w * 0.62, y - h * mezcla(1, 0.86, redonda)], [-w * 0.26, y - h * mezcla(0.78, 1, redonda)], [0, y - h * e], [w * 0.26, y - h * mezcla(0.78, 1, redonda)], [w * 0.62, y - h * mezcla(1, 0.86, redonda)], [w * 0.42, y - h * 0.4], [w * 0.16, y + 0.05]], color, raya,
    [-0.4, -0.15, 0.15, 0.4].map((k) => [[k * w * 0.4, y - h * 0.12], [k * w * 1.05, y - h * (redonda ? 0.82 : 0.5 + abs(k) * 0.75)]]));
}
/** La forma de la mojarra: alta y chata, con el lomo de espinas. La dorada es la misma, de otro color. */
function mojarra(L, { lomo, lado, panza, banda, aletas, raya, mancha, brillo }) {
  const m = new Modelo();
  const piel = cuerpo(m, L, [[0, 0.026, 0.03, 0.028], [0.025, 0.058, 0.058, 0.056], [0.09, 0.118, 0.105, 0.095], [0.22, 0.205, 0.175, 0.128], [0.42, 0.25, 0.21, 0.135], [0.66, 0.18, 0.155, 0.095], [0.86, 0.08, 0.07, 0.045], [1, 0.07, 0.065, 0.022]], (v, h) => {
    let c = h > 0 ? mezclaColor(lado, lomo, paso(0.1, 0.95, h)) : mezclaColor(lado, panza, paso(0.2, 0.95, -h));
    if (banda && v > 0.24 && v < 0.95) c = mezclaColor(c, banda, 0.72 * paso(0.25, 0.7, sin((v - 0.24) * 52)) * paso(-0.75, -0.1, h));
    if (mancha) c = mezclaColor(c, mancha, 0.9 * paso(0.09, 0.05, Math.hypot(v - 0.55, h * 0.26 - 0.02)));
    if (brillo) c = mezclaColor(c, brillo, 0.75 * paso(0.35, 0.95, sin(v * 40 + 3 * sin(h * 7)) * sin(h * 9 + v * 6)) * paso(0.18, 0.26, v));
    return mezclaColor(c, lomo, 0.7 * agalla(v, h));
  }, 80);
  const Y = (v) => -v * L, S = L / 0.86;
  // El lomo de espinas, la aleta de atrás y las dos de abajo.
  aleta(m, [[0.14 * S, Y(0.2)], [0.29 * S, Y(0.25)], [0.335 * S, Y(0.42)], [0.33 * S, Y(0.6)], [0.3 * S, Y(0.82)], [0.17 * S, Y(0.83)], [0.09 * S, Y(0.84)], [0.12 * S, Y(0.6)]], aletas, raya, [[0.26, 0.3], [0.35, 0.33], [0.45, 0.335], [0.55, 0.33], [0.66, 0.315]].map(([v, x]) => [[0.19 * S, Y(v + 0.06)], [x * S, Y(v)]]));
  aleta(m, [[-0.09 * S, Y(0.58)], [-0.25 * S, Y(0.66)], [-0.25 * S, Y(0.84)], [-0.1 * S, Y(0.8)], [-0.05 * S, Y(0.82)]], aletas, raya, [[0.66, -0.23], [0.74, -0.235]].map(([v, x]) => [[-0.09 * S, Y(v)], [x * S, Y(v + 0.05)]]));
  for (const l of [-1, 1]) m.en({ x: -0.17 * S, y: Y(0.34), z: 0.045 * l, rx: 0.3 * l, rz: -0.5 }, () => hoja(m, -0.24 * S, [[0, 0.028], [0.4, 0.055], [1, 0.006]], 0.014, aletas, { lleno: 0.2, n: 9 }));
  cola(m, Y(0.985), 0.36 * S, 0.24 * S, aletas, raya, 0.35);
  pecho(m, piel, 0.3, -0.12, 0.2 * S, aletas);
  ojos(m, piel, 0.12, 0.3, 0.052 * S);
  boca(m, 0.032 * S, mezclaColor(lado, '#c96a5a', 0.55));
  return m;
}

/** Cada cosa que puede salir, por su nombre (app/static/pesca.js: `PIEZAS`). @type {Record<string, () => Modelo>} */
export const PECES = {
  mojarra: () => mojarra(0.86, { lomo: '#4f7f86', lado: '#a9cfc6', panza: '#f4ecd2', banda: '#31606b', aletas: '#7fb0ac', raya: '#4f858a', mancha: '#24474f' }),
  dorada: () => mojarra(0.9, { lomo: '#e8952a', lado: '#ffc83a', panza: '#fff0b8', aletas: '#ffab2e', raya: '#e07d1c', brillo: '#fff3b0' }),
  plateada() {
    const m = new Modelo(), L = 0.66;
    const piel = cuerpo(m, L, [[0, 0.018, 0.02, 0.018], [0.03, 0.04, 0.042, 0.038], [0.1, 0.07, 0.072, 0.06], [0.34, 0.095, 0.11, 0.075], [0.62, 0.075, 0.08, 0.055], [0.88, 0.036, 0.036, 0.024], [1, 0.036, 0.036, 0.014]], (v, h) => {
      const c = h > 0 ? mezclaColor('#dbe9ee', '#4f87a6', paso(0.15, 0.85, h)) : mezclaColor('#dbe9ee', '#ffffff', paso(0.1, 0.8, -h));
      return mezclaColor(mezclaColor(c, '#7ea6bb', 0.8 * agalla(v, h, 0.23)), '#f3b63f', 0.85 * paso(0.13, 0.05, abs(h - 0.12)) * paso(0.2, 0.3, v));
    });
    const Y = (v) => -v * L;
    aleta(m, [[0.06, Y(0.42)], [0.17, Y(0.5)], [0.15, Y(0.62)], [0.06, Y(0.6)]], '#e9a63a', '#c97f22', [[[0.07, Y(0.48)], [0.145, Y(0.53)]]]);
    aleta(m, [[-0.05, Y(0.62)], [-0.155, Y(0.68)], [-0.12, Y(0.82)], [-0.035, Y(0.84)]], '#e9a63a', '#c97f22', [[[-0.06, Y(0.68)], [-0.125, Y(0.72)]]]);
    cola(m, Y(0.985), 0.27, 0.2, '#f0b04a', '#c97f22');
    pecho(m, piel, 0.27, -0.3, 0.12, '#f3c878');
    ojos(m, piel, 0.13, 0.12, 0.042);
    boca(m, 0.021, '#b9cfd6');
    return m;
  },
  tilapia() {
    const m = new Modelo(), L = 0.98, escama = (v, h) => paso(0.55, 0.95, sin(v * 62 + (Math.floor(h * 6) % 2) * PI) * abs(cos(h * 6 * PI)));
    const piel = cuerpo(m, L, [[0, 0.032, 0.036, 0.034], [0.025, 0.074, 0.07, 0.07], [0.09, 0.145, 0.125, 0.115], [0.24, 0.24, 0.205, 0.165], [0.44, 0.27, 0.23, 0.175], [0.68, 0.19, 0.17, 0.12], [0.87, 0.095, 0.09, 0.055], [1, 0.085, 0.085, 0.026]], (v, h) => {
      const c = h > 0 ? mezclaColor('#eba39a', '#d0675f', paso(0.1, 0.95, h)) : mezclaColor('#eba39a', '#ffe9dc', paso(0.2, 0.95, -h));
      return mezclaColor(mezclaColor(c, '#ffd8cd', v > 0.27 && v < 0.92 ? 0.55 * escama(v, h) : 0), '#b8534c', 0.7 * agalla(v, h, 0.23));
    }, 90, 60);
    const Y = (v) => -v * L;
    aleta(m, [[0.17, Y(0.2)], [0.33, Y(0.26)], [0.38, Y(0.44)], [0.37, Y(0.62)], [0.33, Y(0.86)], [0.17, Y(0.84)], [0.1, Y(0.85)], [0.14, Y(0.6)]], '#dc7f76', '#b8534c', [[0.28, 0.33], [0.38, 0.365], [0.48, 0.375], [0.58, 0.37], [0.69, 0.35]].map(([v, x]) => [[0.22, Y(v + 0.06)], [x, Y(v)]]));
    aleta(m, [[-0.1, Y(0.62)], [-0.28, Y(0.7)], [-0.27, Y(0.88)], [-0.1, Y(0.84)], [-0.06, Y(0.86)]], '#dc7f76', '#b8534c', [[0.7, -0.25], [0.78, -0.255]].map(([v, x]) => [[-0.1, Y(v)], [x, Y(v + 0.05)]]));
    for (const l of [-1, 1]) m.en({ x: -0.19, y: Y(0.34), z: 0.06 * l, rx: 0.3 * l, rz: -0.45 }, () => hoja(m, -0.27, [[0, 0.03], [0.4, 0.06], [1, 0.006]], 0.015, '#dc7f76', { lleno: 0.2, n: 9 }));
    cola(m, Y(0.985), 0.42, 0.25, '#dc7f76', '#b8534c', 1);
    pecho(m, piel, 0.31, -0.1, 0.24, '#f0b3a9');
    ojos(m, piel, 0.13, 0.36, 0.052);
    boca(m, 0.038, '#c9746c');
    return m;
  },
  guapote() {
    // El tigre: largo, de boca grande, con manchas negras y los ojos rojizos.
    const m = new Modelo(), L = 1.34, az = semilla(23), motas = Array.from({ length: 30 }, () => [0.17 + az() * 0.76, -0.62 + az() * 1.5, 0.017 + az() * 0.018]);
    const piel = cuerpo(m, L, [[0, 0.05, 0.055, 0.05], [0.02, 0.094, 0.094, 0.084], [0.08, 0.148, 0.142, 0.122], [0.2, 0.202, 0.19, 0.165], [0.44, 0.235, 0.21, 0.175], [0.7, 0.17, 0.15, 0.115], [0.88, 0.1, 0.095, 0.055], [1, 0.095, 0.09, 0.028]], (v, h) => {
      let c = h > 0 ? mezclaColor('#d8c15c', '#7c8a3a', paso(0.05, 0.9, h)) : mezclaColor('#d8c15c', '#fbf0cf', paso(0.25, 0.95, -h));
      const mota = max(0, ...motas.map(([a, b, r]) => paso(r * 1.25, r * 0.7, Math.hypot(v - a, (h - b) * 0.15))));
      const franja = v > 0.24 && v < 0.96 ? paso(0.2, 0.1, abs(h - 0.1 + 0.05 * sin(v * 40))) * paso(-0.35, 0.25, sin(v * 47)) : 0;
      c = mezclaColor(c, '#2f3a24', max(0.82 * mota, 0.88 * franja));
      return mezclaColor(c, '#6b6a30', 0.8 * agalla(v, h, 0.2));
    }, 130, 72);
    const Y = (v) => -v * L;
    aleta(m, [[0.17, Y(0.21)], [0.31, Y(0.26)], [0.36, Y(0.42)], [0.355, Y(0.62)], [0.34, Y(0.87)], [0.18, Y(0.84)], [0.11, Y(0.86)], [0.14, Y(0.6)]], '#8f9a45', '#5a6630', [[0.27, 0.305], [0.36, 0.34], [0.45, 0.355], [0.54, 0.35], [0.63, 0.345], [0.73, 0.33]].map(([v, x]) => [[0.2, Y(v + 0.045)], [x, Y(v)]]));
    aleta(m, [[-0.11, Y(0.64)], [-0.27, Y(0.7)], [-0.27, Y(0.88)], [-0.12, Y(0.85)], [-0.07, Y(0.87)]], '#8f9a45', '#5a6630', [[0.7, -0.24], [0.78, -0.25]].map(([v, x]) => [[-0.1, Y(v)], [x, Y(v + 0.045)]]));
    for (const l of [-1, 1]) m.en({ x: -0.18, y: Y(0.32), z: 0.06 * l, rx: 0.3 * l, rz: -0.4 }, () => hoja(m, -0.28, [[0, 0.032], [0.4, 0.062], [1, 0.006]], 0.016, '#a9ad55', { lleno: 0.2, n: 9 }));
    cola(m, Y(0.985), 0.46, 0.29, '#8f9a45', '#5a6630', 1);
    pecho(m, piel, 0.28, -0.15, 0.25, '#c9c06a');
    ojos(m, piel, 0.12, 0.42, 0.054, '#f5a08a');
    boca(m, 0.056, '#b0883f');
    return m;
  },
  bagre() {
    // La cabeza es ancha y aplastada: cuelga de medio lado, para que se le vean los ojos y los bigotes.
    const m = new Modelo(), L = 1.22;
    m.en({ ry: -0.95 }, () => {
    const piel = cuerpo(m, L, [[0, 0.03, 0.03, 0.075], [0.018, 0.058, 0.052, 0.125], [0.06, 0.09, 0.08, 0.168], [0.16, 0.13, 0.12, 0.185], [0.34, 0.13, 0.15, 0.15], [0.62, 0.095, 0.1, 0.09], [0.86, 0.055, 0.055, 0.04], [1, 0.055, 0.055, 0.02]], (v, h) => (h > -0.15 ? mezclaColor('#7d8896', '#4b5566', paso(-0.1, 0.8, h)) : mezclaColor('#7d8896', '#eef0ea', paso(0.12, 0.6, -h))));
    const Y = (v) => -v * L;
    aleta(m, [[0.09, Y(0.24)], [0.32, Y(0.3)], [0.27, Y(0.4)], [0.1, Y(0.38)]], '#5b6677', '#3d4757', [[[0.12, Y(0.27)], [0.28, Y(0.305)]], [[0.12, Y(0.32)], [0.25, Y(0.36)]]]);
    aleta(m, [[0.07, Y(0.66)], [0.16, Y(0.72)], [0.12, Y(0.79)], [0.05, Y(0.77)]], '#5b6677', '#3d4757');
    aleta(m, [[-0.07, Y(0.52)], [-0.2, Y(0.58)], [-0.19, Y(0.78)], [-0.1, Y(0.86)], [-0.04, Y(0.84)]], '#6b7687', '#3d4757', [[[-0.09, Y(0.58)], [-0.17, Y(0.61)]], [[-0.08, Y(0.66)], [-0.165, Y(0.7)]], [[-0.07, Y(0.74)], [-0.14, Y(0.78)]]]);
    cola(m, Y(0.985), 0.38, 0.27, '#5b6677', '#3d4757');
    pecho(m, piel, 0.25, -0.35, 0.24, '#6b7687');
    ojos(m, piel, 0.085, 0.55, 0.045);
    m.tubo(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.7; return [-0.028, -0.012 - 0.03 * (1 - cos(a)), 0.105 * sin(a)]; }), 0.013, '#c98f86', { n: 8, tramos: 20 });
    // Los bigotes: dos largos a los lados y cuatro cortos en la barbilla.
    for (const l of [-1, 1]) {
      m.tubo([[0.02, -0.03, 0.1 * l], [0.07, 0.02, 0.24 * l], [0.05, -0.12, 0.36 * l], [0.02, -0.33, 0.36 * l], [0.05, -0.46, 0.31 * l]], (t) => 0.017 - 0.012 * t, '#4b5566', { n: 8, tramos: 26 });
      m.tubo([[-0.045, -0.035, 0.05 * l], [-0.12, -0.03, 0.08 * l], [-0.165, -0.14, 0.09 * l], [-0.15, -0.24, 0.07 * l]], (t) => 0.013 - 0.009 * t, '#9aa3ad', { n: 7, tramos: 18 });
      m.tubo([[-0.03, -0.03, 0.08 * l], [-0.09, 0.0, 0.17 * l], [-0.13, -0.12, 0.21 * l], [-0.12, -0.22, 0.19 * l]], (t) => 0.013 - 0.009 * t, '#9aa3ad', { n: 7, tramos: 18 });
    }
    });
    return m;
  },
  camaron() {
    // El de río: gris azulado con visos naranjas, dos tenazas largas y la cola en abanico, encogida.
    const m = new Modelo(), C = '#ee8d62', O = '#c65f3e', P = '#ffd2ae';
    const eje = (t) => { const a = -0.1 + 2.5 * t; return [0.2 - 0.34 * cos(a) * 0.95, -0.2 - 0.36 * sin(a) * 1.05]; };
    // La cabeza, con su pico y sus ojos en palitos.
    m.pon(new T.SphereGeometry(1, 28, 20), (_x, y) => mezclaColor(P, C, paso(-0.7, 0.2, y)), { x: -0.1, y: -0.2, sx: 0.125, sy: 0.22, sz: 0.115, rz: 0.12 });
    m.tubo([[-0.13, -0.05, 0], [-0.13, 0.04, 0], [-0.16, 0.13, 0]], (t) => 0.03 - 0.026 * t, O, { n: 8, tramos: 10 });
    for (const l of [-1, 1]) {
      m.tubo([[-0.13, -0.05, 0.05 * l], [-0.17, 0.0, 0.1 * l]], 0.013, O, { n: 6, tramos: 4 }).esfera(0.036, '#2a1512', { x: -0.175, y: 0.005, z: 0.11 * l, n: 14 }).esfera(0.011, '#ffffff', { x: -0.2, y: 0.02, z: 0.125 * l, n: 7 });
      // Las antenas, largas y hacia atrás.
      m.tubo([[-0.1, -0.02, 0.03 * l], [0.02, 0.12, 0.08 * l], [0.2, 0.08, 0.15 * l], [0.34, -0.12, 0.19 * l]], (t) => 0.009 - 0.005 * t, O, { n: 6, tramos: 24 });
      // La tenaza larga: agarra el hilo la de un lado; la otra cuelga.
      const p = l < 0 ? [[-0.08, -0.14, -0.06], [0.03, -0.1, -0.09], [0.04, -0.04, -0.04], [0.0, 0.0, 0.0]] : [[-0.14, -0.2, 0.07], [-0.27, -0.2, 0.12], [-0.33, -0.33, 0.13], [-0.32, -0.45, 0.12]];
      m.tubo(p, 0.024, C, { n: 9, tramos: 22 });
      const [x, y, z] = p.at(-1);
      m.en({ x, y, z, rz: l < 0 ? 0.35 : PI + 0.12, s: l < 0 ? 0.8 : 1 }, () => { m.tubo([[0, -0.02, 0], [0.035, 0.06, 0], [0.012, 0.16, 0]], (t) => 0.026 - 0.018 * t, O, { n: 8, tramos: 12 }).tubo([[0, -0.02, 0], [-0.035, 0.06, 0], [-0.012, 0.16, 0]], (t) => 0.026 - 0.018 * t, C, { n: 8, tramos: 12 }); });
      for (let i = 0; i < 4; i++) m.tubo([[-0.16, -0.17 - i * 0.055, 0.05 * l], [-0.25, -0.2 - i * 0.07, 0.08 * l], [-0.27, -0.3 - i * 0.075, 0.07 * l]], (t) => 0.012 - 0.006 * t, O, { n: 6, tramos: 10 });
    }
    // Los anillos de la cola, cada uno montado sobre el siguiente.
    for (let i = 5; i >= 0; i--) {
      const t = 0.17 + i * 0.14, [x, y] = eje(t), [x1, y1] = eje(t + 0.02), a = Math.atan2(y1 - y, x1 - x), r = 0.118 - i * 0.012;
      m.pon(new T.SphereGeometry(1, 24, 16), i % 2 ? C : mezclaColor(C, P, 0.4), { x, y, rz: a, sx: 0.088, sy: r, sz: r * 0.92 });
    }
    const [x, y] = eje(0.92), [x0, y0] = eje(0.88), a = Math.atan2(y - y0, x - x0);
    m.en({ x, y, rz: a - PI / 2 }, () => { for (const l of [-1, 0, 1]) m.en({ rx: 0.62 * l }, () => hoja(m, 0.19, [[0, 0.028], [0.6, 0.055], [1, 0.012]], 0.014, l ? O : C, { lleno: 0.2, n: 9 })); });
    return m;
  },
  cangrejo() {
    // No picó: se agarró del hilo con una tenaza, y ahí sigue.
    const m = new Modelo(), C = '#d9502f', O = '#a83a22', P = '#f58a62';
    const g = new T.SphereGeometry(1, 40, 26), q = g.attributes.position;
    // El carapacho, más ancho arriba, con la orilla en dientes.
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setX(i, x * (1 + 0.16 * y)); q.setY(i, y * (1 - 0.18 * x * x)); }
    g.computeVertexNormals();
    m.pon(g, (x, y, z) => (z < -0.25 ? '#ffd9b8' : mezclaColor(C, P, 0.75 * paso(0.3, 1, z) * paso(-0.9, 0.5, y))), { x: -0.16, y: -0.5, sx: 0.32, sy: 0.225, sz: 0.135 });
    for (const [x, y] of [[-0.28, -0.44], [-0.05, -0.43], [-0.165, -0.56]]) m.pon(new T.SphereGeometry(1, 12, 8), O, { x, y, z: 0.115 - abs(x + 0.165) * 0.1, sx: 0.03, sy: 0.024, sz: 0.012 });
    for (const l of [-1, 1]) {
      m.tubo([[-0.16 + 0.075 * l, -0.32, 0.03], [-0.16 + 0.09 * l, -0.24, 0.05]], 0.016, O, { n: 7, tramos: 5 }).esfera(0.052, '#fffdf5', { x: -0.16 + 0.092 * l, y: -0.2, z: 0.05, n: 18 }).esfera(0.031, '#2a1512', { x: -0.16 + 0.092 * l, y: -0.198, z: 0.079, n: 14 }).esfera(0.011, '#ffffff', { x: -0.15 + 0.092 * l, y: -0.186, z: 0.105, n: 7 });
      for (let i = 0; i < 4; i++) {
        const y = -0.48 - i * 0.055, x = -0.16 + (0.29 - i * 0.03) * l, s = 1 - i * 0.07;
        m.tubo([[x, y, 0], [x + 0.13 * l * s, y + 0.045 - i * 0.03, 0.03], [x + 0.2 * l * s, y - 0.07 - i * 0.025, 0.02], [x + 0.21 * l * s, y - 0.17 - i * 0.02, 0]], (t) => 0.026 - 0.018 * t, i % 2 ? C : O, { n: 8, tramos: 16 });
      }
    }
    m.tubo([[-0.235, -0.585, 0.112], [-0.165, -0.612, 0.118], [-0.095, -0.585, 0.112]], 0.011, '#6b1f14', { n: 7, tramos: 12 });
    // La tenaza de arriba, cerrada en el hilo; la otra, abierta, saluda.
    const tenaza = (o, abre) => m.en(o, () => {
      m.esfera(1, C, { sx: 0.085, sy: 0.115, sz: 0.06, n: 20 });
      m.tubo([[0.045, 0.06, 0], [0.085 + abre * 0.03, 0.15, 0], [0.02 + abre * 0.04, 0.235, 0]], (t) => 0.043 - 0.033 * t, C, { n: 10, tramos: 14 }).tubo([[-0.045, 0.06, 0], [-0.07 - abre * 0.04, 0.14, 0], [-0.012 - abre * 0.04, 0.225, 0]], (t) => 0.036 - 0.027 * t, P, { n: 10, tramos: 14 });
    });
    m.tubo([[0.1, -0.42, 0.0], [0.17, -0.33, 0.02], [0.08, -0.25, 0.01], [0.03, -0.21, 0.0]], 0.032, O, { n: 9, tramos: 16 });
    tenaza({ x: 0.01, y: -0.16, z: 0, rz: 0.08, s: 0.78 }, 0);
    m.tubo([[-0.42, -0.42, 0.0], [-0.54, -0.37, 0.03], [-0.55, -0.28, 0.03]], 0.032, O, { n: 9, tramos: 14 });
    tenaza({ x: -0.55, y: -0.2, z: 0.03, rz: 0.12, s: 0.95 }, 1);
    return m;
  },
  bota: () => bota(1),
  otrabota: () => bota(-1),
};
/** El contorno del pie donde toca la suela: [a lo largo, a lo ancho], del talón a la punta. */
const HUELLA = [[0.164, 0], [0.155, 0.052], [0.122, 0.092], [0.06, 0.112], [-0.03, 0.105], [-0.11, 0.108], [-0.19, 0.118], [-0.27, 0.11], [-0.335, 0.083], [-0.373, 0.043], [-0.385, 0]];
/** Lo que se levanta la punta del pie, a lo largo. */
const punta = (x) => 0.03 * paso(-0.2, -0.4, x) ** 1.5;
/** Una bola que por abajo es más llena, casi plana. */
function panzon(a, b) {
  const g = new T.SphereGeometry(1, a, b), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 && y > -0.999 ? (1 - y ** 4) ** 0.25 / sqrt(1 - y * y) : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals();
  return g;
}
/** Una plancha con el contorno `c`, `mas` salida, desde la altura `y` y de `alto`; la punta se levanta. */
function plantilla(c, mas, y, alto) {
  const todo = [...c, ...c.slice(1, -1).reverse().map(([x, z]) => [x, -z])], f = new T.Shape(todo.map(([x, z]) => { const l = hypot(x + 0.11, z); return new T.Vector2(x + ((x + 0.11) / l) * mas, z + (z / l) * mas); })), g = new T.ExtrudeGeometry(f, { depth: alto, bevelEnabled: false }).rotateX(PI / 2).translate(0, y + alto, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + punta(p.getX(i)));
  return g;
}
/** La bota de cuero, colgada de su lengüeta. La otra es la del otro pie, con una hierba del fondo. */
function bota(l) {
  const m = new Modelo(), CU = l > 0 ? '#8a5230' : '#7f5434', OS = '#5c3420', SU = '#3a2a22';
  m.en({ sx: l }, () => {
    m.tubo([[0.17, -0.1, 0], [0.16, 0.0, 0], [0.0, 0.0, 0], [0.13, -0.1, 0]], 0.016, '#c98a4a', { n: 7, tramos: 18 });
    // La caña: hueca, con el borde doblado; se ve lo oscuro de adentro.
    const cana = [[0, -0.56], [0.14, -0.52], [0.13, -0.4], [0.132, -0.24], [0.142, -0.1], [0.158, -0.07], [0.15, -0.02], [0.135, 0.0]];
    m.torno(cana, (_x, y) => (y > -0.095 ? '#b9764a' : mezclaColor(CU, OS, paso(-0.2, -0.56, y) * 0.35)), { x: 0.02, y: -0.08, sz: 0.88, n: 34 });
    m.torno([[0.135, 0.0], [0.122, -0.02], [0.115, -0.3], [0, -0.3]], '#3c241a', { x: 0.02, y: -0.08, sz: 0.88, n: 30 });
    // El pie y el talón, panzones por abajo: así asientan en la suela en vez de quedar parados en un punto.
    const pie = panzon(32, 22), q = pie.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + punta(q.getX(i) * 0.258 - 0.125) / 0.105);
    m.pon(pie, (x, y) => mezclaColor(mezclaColor(OS, CU, paso(-1, 0, y)), '#b0713f', paso(-0.38, -0.46, x)), { x: -0.125, y: -0.63, sx: 0.258, sy: 0.105, sz: 0.12 });
    m.pon(panzon(26, 18), CU, { x: 0.03, y: -0.6, sx: 0.138, sy: 0.136, sz: 0.118 });
    // La vira, clara, y debajo la suela: las dos con la forma del pie y con la punta apenas levantada. El tacón, del ancho de la caña.
    m.pon(plantilla(HUELLA, 0.01, -0.724, 0.02), '#c98a4a').pon(plantilla(HUELLA, 0.003, -0.757, 0.033), SU).pon(plantilla(HUELLA.map(([x, z]) => [max(x, 0.012), z]), 0.001, -0.848, 0.095), SU);
    // Los ojetes, los cordones cruzados y uno suelto.
    for (let i = 0; i < 4; i++) for (const k of [-1, 1]) m.esfera(0.013, '#e2b25a', { x: -0.095 - i * 0.012, y: -0.28 - i * 0.075, z: 0.058 * k, n: 9 }).tubo([[-0.1 - i * 0.012, -0.28 - i * 0.075, 0.056 * k], [-0.128 - i * 0.012, -0.315 - i * 0.075, 0], [-0.112 - i * 0.012, -0.35 - i * 0.075, -0.056 * k]], 0.0095, '#f3e3c0', { n: 6, tramos: 8 });
    m.tubo([[-0.105, -0.28, 0.056], [-0.17, -0.3, 0.1], [-0.2, -0.42, 0.13], [-0.18, -0.5, 0.15]], 0.0095, '#f3e3c0', { n: 6, tramos: 16 });
    // El parche.
    if (l > 0) m.en({ x: 0.03, y: -0.42, z: 0.108, rz: 0.2 }, () => m.bloque(0.11, 0.1, 0.02, '#d99a4e', { r: 0.012 }));
  });
  if (l < 0) for (const [x, z, k] of [[0.05, 0.128, 1], [-0.045, 0.122, 0.78], [-0.02, -0.128, 0.9]]) m.en({ x, y: -0.075, z, rx: 0, rz: 0.1 * k }, () => hoja(m, -0.42 * k, [[0, 0.018], [0.5, 0.03], [1, 0.005]], 0.012, '#4f9a5a', { lleno: 0.2, n: 14 }));
  return m;
}
/** Hacia dónde va cada uno al soltarlo: la bota no nada. */
export const NADA = (id) => !/bota/.test(id);
/** Lo que mide de alto, para meterlo en la cubeta y para su foto. */
export const LARGO = { mojarra: 1.08, dorada: 1.13, plateada: 0.85, tilapia: 1.22, guapote: 1.6, bagre: 1.46, camaron: 0.7, cangrejo: 0.78, bota: 0.86, otrabota: 0.86 };
export const escala = (id, alto) => tope(alto / LARGO[id], 0.2, 2.2);
