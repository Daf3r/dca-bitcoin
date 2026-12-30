// Los animales del valle: el gato y el perro del pueblo, y la visita de cada hora que ya anuncia el cuaderno de campo. Tienen la piel, el
// contorno y los ojos de los osos, y como ellos se miden en centésimas de su alto, con el frente hacia +z y los pies en y = 0.
import * as T from 'three';
import { calidad, pelaje, pielYLinea } from './osos.js';
import { mezcla, mezclaColor, Modelo, paso, tabla } from './util.js';

const GIRO = new T.Euler(), BAJA = new T.Quaternion(), EJE_X = new T.Vector3(1, 0, 0);
const TINTA = '#24110f', CREMA = '#fff3dc', RUBOR = '#f7a68e', ORO = '#ffce5a';
/** Una bola estirada: dónde, sus tres radios y, si hace falta, su giro. */
const bola = (m, c, x, y, z, a, b, d, o = {}) => m.pon(new T.SphereGeometry(1, m.redondo(o.n ?? 22), m.redondo(o.k ?? 15)), c, { ...o, x, y, z, sx: a, sy: b, sz: d });
/** Un perfil de pocos puntos, suavizado: así el torno lleva color por anillos. */
const suave = (l, n = 22) => new T.CatmullRomCurve3(l.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [Math.max(0, p.x), p.y]);
const enBola = (cx, cy, cz, a, b, d) => (x, y) => cz + d * Math.sqrt(Math.max(0.02, 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2));
/** Un ojo como los de los osos: oscuro, con dos brillos. */
const ojo = (m, x, y, z, r, giro, sube = 0) => m.sin(() => m.en({ x, y, z, ry: giro, rx: -sube }, () => {
  bola(m, TINTA, 0, 0, 0, r, r * 1.22, r * 0.5, { n: 16, k: 12 });
  bola(m, '#ffffff', -r * 0.3, r * 0.46, r * 0.38, r * 0.37, r * 0.42, r * 0.2, { n: 10, k: 8 });
  bola(m, '#ffe9dd', r * 0.34, -r * 0.5, r * 0.36, r * 0.18, r * 0.2, r * 0.14, { n: 8, k: 6 });
}));
const rubor = (m, x, y, z, giro, r = 3.6) => m.sin(() => bola(m, RUBOR, x, y, z, r, r * 0.72, r * 0.3, { ry: giro, n: 12, k: 8 }));
const linea = (m, l, r, c = TINTA) => m.sin(() => m.tubo(l, r, c, { n: 6, tramos: l.length * 4 }));
/** Una hoja plana y con cuerpo: plumas, alas, orejas. `perfil` da el medio ancho a lo largo, de 0 a 1. */
export function hoja(m, largo, perfil, grueso, color, o = {}) {
  const n = o.n ?? 12, k = o.k ?? 10, p = [], ix = [], w = tabla(perfil);
  for (let i = 0; i <= n; i++) for (let j = 0; j < k; j++) {
    const v = i / n, a = (j / k) * 6.2832, r = Math.max(0.02, w(v));
    p.push(Math.cos(a) * r, v * largo, Math.sin(a) * grueso * Math.sqrt(Math.min(1, r / (o.lleno ?? 5))) + (o.dobla ?? 0) * v * v * largo);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k), c = a + k, d = b + k; ix.push(a, c, b, b, c, d); }
  // Cerrada también por donde nace.
  p.push(0, 0, 0);
  for (let j = 0; j < k; j++) ix.push(p.length / 3 - 1, j, (j + 1) % k);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return m.pon(g, color, o);
}
/** Una oreja de punta redonda, con su parte de adentro. */
const oreja = (m, l, x, y, z, alto, ancho, fuera, dentro, giro = 0.34) => m.en({ x: x * l, y, z, rz: -giro * l, ry: 0.22 * l }, () => {
  hoja(m, alto, [[0, ancho * 0.92], [0.3, ancho], [0.7, ancho * 0.56], [0.92, ancho * 0.2], [1, 0]], ancho * 0.42, fuera);
  m.sin(() => hoja(m, alto * 0.72, [[0, ancho * 0.6], [0.3, ancho * 0.66], [0.75, ancho * 0.3], [1, 0]], ancho * 0.16, dentro, { y: alto * 0.08, z: ancho * 0.34 }));
});
/** Un collar que sigue el cuello, con lo que le cuelga. */
const collar = (m, y, a, d, z, color, cuelga) => {
  m.pon(new T.TorusGeometry(1, 0.15, 10, 40), color, { y, z, sx: a, sy: d, sz: 15, rx: Math.PI / 2 + 0.2 });
  bola(m, cuelga, 0, y - d * 0.2 - 4.6, z + d + 1.6, 4, 4, 3.4, { n: 14, k: 10 });
};

/**
 * El armazón: piezas que cuelgan unas de otras. Todo se dibuja en las medidas del animal; `eje` es el punto por donde gira cada una. Al
 * cerrarlo quedan en una sola piel con un hueso por pieza: un animal entero se pinta de dos veces, como un oso.
 */
function armazon() {
  const obj = new T.Group(), ejes = new Map([[obj, [0, 0, 0]]]), huesos = [], m = new Modelo();
  m.deOso = pelaje;
  m.detalle = Math.max(0.7, calidad.detalle);
  const pieza = (padre, eje, f) => {
    const h = new T.Bone(), p = ejes.get(padre);
    m.hueso = huesos.push(h) - 1;
    f(m);
    h.position.set(eje[0] - p[0], eje[1] - p[1], eje[2] - p[2]);
    padre.add(h);
    ejes.set(h, eje);
    return h;
  };
  const cierra = () => {
    const [PIEL, LINEA] = pielYLinea(), g = m.geometria(0), h = g.attributes.hueso, n = h.count, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), ix = g.index.array, fuera = [], c = new T.BufferGeometry();
    for (let i = 0; i < n; i++) { si[i * 4] = h.getX(i) % 100; sw[i * 4] = 255; }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true));
    for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) fuera.push(ix[i], ix[i + 1], ix[i + 2]);
    g.deleteAttribute('hueso');
    for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
    c.setIndex(fuera);
    const a = new T.SkinnedMesh(g, PIEL), l = new T.SkinnedMesh(c, LINEA);
    obj.updateMatrixWorld(true);
    const esq = new T.Skeleton(huesos);
    for (const q of [a, l]) { q.bind(esq, new T.Matrix4()); q.frustumCulled = false; q.layers.set(1); }
    a.castShadow = a.receiveShadow = true;
    obj.add(a, l);
  };
  return { obj, pieza, cierra };
}
const parpadea = (o, t, f) => { const u = (t + f) % 4.3; o.scale.y = u > 0.16 ? 1 : 0.12 + 0.88 * Math.abs(u / 0.08 - 1); };
/** Mira a un lado y a otro, con sus pausas. */
const otea = (t, f, cada = 5.5) => {
  const v = (t + f) / cada, k = Math.floor(v), u = v - k, a = (n) => Math.sin(n * 12.9898 + f) * 0.95;
  return mezcla(a(k), a(k + 1), paso(0.72, 0.9, u));
};
/** De 0 a 1 y vuelta, `dura` segundos de cada `cada`. */
const rato = (t, f, cada, dura) => { const u = (((t + f) % cada) + cada) % cada; return u < dura ? u / dura : 0; };

/** El cuello y la cabeza de un venado: con astas, o de venada; la cría la lleva más grande y más baja. */
function cuelloDeVenado(pieza, padre, { astas = true, cria = false } = {}) {
  const C = '#c0733c', L = '#ffe9c6', A = '#a88258', b = cria ? 5 : 0;
  const cuello = pieza(padre, [0, 43, 9], (m) => {
    // Nace en una bola, justo donde gira: al bajar la cabeza no asoma joroba.
    bola(m, C, 0, 43, 9, 11.4, 11.4, 10.4);
    m.tubo([[0, 43, 9], [0, 52, 14], [0, 63 - b, 20]], (t) => mezcla(11, 7, t ** 0.8), C, { n: 18, tramos: 12 });
    m.sin(() => m.tubo([[0, 42, 13], [0, 51, 18.4], [0, 58 - b, 22]], (t) => mezcla(6.4, 5.4, t), L, { n: 14, tramos: 10 }));
  });
  const cabeza = pieza(cuello, [0, 64 - b, 20], (m) => m.en({ y: -b }, () => {
    const cara = enBola(0, 70, 22, 12.4, 11.4, 12);
    bola(m, C, 0, 70, 22, 12.4, 11.4, 12, { n: 26, k: 18 });
    m.tubo([[0, 68, 27], [0, 65.6, cria ? 34 : 36], [0, 65, cria ? 36.6 : 39.6]], (t) => mezcla(8.4, 6, t), L, { n: 16, tramos: 8 });
    const n = cria ? -3 : 0;
    m.sin(() => { bola(m, TINTA, 0, 68.6, 44 + n, 3.5, 2.7, 2.2, { n: 12, k: 8 }); bola(m, '#ffffff', -1, 70, 45.6 + n, 1, 0.5, 0.5, { n: 8, k: 6 }); });
    for (const l of [-1, 1]) {
      linea(m, [[0, 66, 45.7 + n], [0, 63.6, 45 + n], [2.4 * l, 61.8, 43.6 + n], [4.4 * l, 62.6, 42 + n]], 0.42);
      rubor(m, 10 * l, 65.6, cara(10, 65.6) + 0.4, 0.8 * l, 2.6);
      if (!astas) continue;
      // Las astas: una vara que se curva y dos puntas.
      const v = [[4.6 * l, 79, 21], [9 * l, 86, 17], [12.4 * l, 93, 17], [10.4 * l, 100, 20.6]];
      m.tubo(v, (t) => mezcla(2, 0.9, t), A, { n: 9, tramos: 18 }).tubo([[8.4 * l, 85, 17.4], [8.8 * l, 89.6, 23]], (t) => mezcla(1.5, 0.8, t), A, { n: 8, tramos: 5 }).tubo([[12 * l, 92, 16.8], [17 * l, 96.4, 14.6]], (t) => mezcla(1.4, 0.8, t), A, { n: 8, tramos: 5 });
    }
  }));
  const orejas = [-1, 1].map((l) => pieza(cabeza, [10 * l, 76 - b, 19], (m) => m.en({ x: 9 * l, y: 75.4 - b, z: 19, rz: -1.18 * l, ry: 0.3 * l }, () => {
    hoja(m, 16, [[0, 2.6], [0.4, 4.8], [0.75, 3.6], [1, 0]], 2, C);
    m.sin(() => hoja(m, 12, [[0, 1.4], [0.4, 3], [0.8, 1.8], [1, 0]], 0.9, '#f7c6a8', { y: 1.6, z: 1.4 }));
  })));
  const ojos = pieza(cabeza, [0, 72.4 - b, 30], (m) => { for (const l of [-1, 1]) ojo(m, 7.8 * l, 72.4 - b, enBola(0, 70, 22, 12.4, 11.4, 12)(7.8, 72.4) - 0.3, cria ? 3.4 : 2.9, 0.66 * l); });
  return { cuello, cabeza, orejas, ojos };
}
/** La venada y su cría: andan con cuatro patas que doblan, pastan (`pasta`) y la cría brinca (`brinca`, la fase de 0 a 1). */
function venadita({ obj, pieza }, { cria = false } = {}) {
  const C = '#c0733c', L = '#ffe9c6', O = '#6a3f2c', g = cria ? 0.92 : 1;
  const cuerpo = pieza(obj, [0, 40, -8], (m) => {
    m.tubo([[0, 42, -31], [0, 42.8, -22], [0, 42, -8], [0, 42, 6], [0, 43.4, 12]], tabla([[0, 9], [0.22, 12.8], [0.55, 11.6], [0.85, 12.4], [1, 10]]), C, { n: 24, tramos: 24 });
    m.sin(() => m.tubo([[0, 37.6, -26], [0, 36.8, -8], [0, 38, 8]], tabla([[0, 6], [0.5, 9.2], [1, 8.6]]), L, { n: 18, tramos: 14 }));
    const motas = cria ? [[8.6, 51, -24], [11.6, 46.6, -19], [8.2, 51.4, -13], [11.2, 46, -9], [8.4, 51, -3], [11.4, 45.6, 1]] : [[10.2, 48, -22], [11.4, 45, -13], [10.2, 49, -8], [11.2, 44.6, -1]];
    for (const l of [-1, 1]) for (const [x, y, z] of motas) m.sin(() => bola(m, L, x * l * 0.96, y, z, cria ? 1.7 : 1.4, cria ? 2 : 1.9, cria ? 2 : 1.9, { n: 10, k: 8 }));
  });
  const cola = pieza(cuerpo, [0, 47, -39], (m) => { bola(m, C, 0, 47, -41, 3.6, 6.4, 3.4, { rx: 0.5 }); bola(m, '#ffffff', 0, 45.4, -43, 3.2, 6.6, 2.8, { rx: 0.5 }); });
  const { cuello, cabeza, orejas, ojos } = cuelloDeVenado(pieza, cuerpo, { astas: false, cria });
  // Cada pata, en dos tramos: el de arriba gira en la cadera o el hombro y el de abajo, en la rodilla.
  const PATAS = [[-1, 0, 0], [-1, 1, 0.27], [1, 0, 0.5], [1, 1, 0.77]].map(([l, del, w]) => {
    const x = (del ? 7.4 : 8) * l, zr = del ? 12 : -31;
    const muslo = pieza(cuerpo, del ? [x, 39, 11] : [x, 39, -25], (m) => {
      if (del) m.tubo([[x, 40, 10.6], [x, 29, 11.4], [x, 20, zr]], (t) => mezcla(6.2, 3.9, t ** 0.7) * g, C, { n: 14, tramos: 12 });
      else { bola(m, C, x * 0.96, 38, -25, 7.4, 11.2, 9.8); m.tubo([[x, 33, -27], [x, 26, -30], [x, 20, zr]], (t) => mezcla(6.2, 3.8, t ** 0.7) * g, C, { n: 14, tramos: 10 }); }
      bola(m, C, x, 20, zr, 3.9 * g, 3.9, 3.9, { n: 14, k: 10 });
    });
    const canilla = pieza(muslo, [x, 20, zr], (m) => {
      const zf = del ? 12.6 : -28.4;
      m.tubo([[x, 20, zr], [x, 12, mezcla(zr, zf, 0.7)], [x, 5.6, zf]], (t) => mezcla(3.7, 2.8, t) * g, C, { n: 12, tramos: 8 });
      m.cil(3.1 * g, 3.9 * g, 6.4, O, { x, y: 3.2, z: zf + 0.3, n: 14 });
    });
    return { del, w, muslo, canilla };
  });
  return (t, f, { anda = 0, zanco = 0, pasta = 0, brinca = 0, mira = 0 } = {}) => {
    const w = zanco * 2 * Math.PI, aire = Math.sin(Math.PI * brinca), roe = pasta * (0.5 + 0.5 * Math.sin(t * 7));
    cuerpo.position.y = 40 + Math.abs(Math.sin(w * 2)) * anda * 1.1;
    cuerpo.rotation.x = -0.3 * Math.sin(2 * Math.PI * brinca);
    cuello.rotation.set(1.95 * pasta + 0.06 * Math.sin(w * 2) * anda + 0.12 * aire, mira * 0.45 + 0.1 * otea(t, f) * (1 - anda), 0);
    cabeza.rotation.set(-0.8 * pasta + 0.05 * roe + 0.04 * Math.sin(w * 2 + 1) * anda, (mira * 0.55 + 0.5 * otea(t, f) * (1 - 0.8 * anda)) * (1 - pasta), 0);
    for (const { del, w: d, muslo, canilla } of PATAS) {
      const q = w + d * 2 * Math.PI, dobla = Math.max(0, Math.cos(q)) * anda;
      muslo.rotation.x = -0.42 * Math.sin(q) * anda + (del ? -0.75 : 0.62) * aire;
      canilla.rotation.x = (del ? 0.85 : -0.6) * dobla + (del ? 1.35 : -0.35) * aire;
    }
    cola.rotation.set(0.7 * aire, 0, 0.5 * Math.sin(t * 9) * (rato(t, f, cria ? 3.4 : 5, 0.9) ? 1 : 0));
    orejas.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.06 * Math.sin(t + i) + 0.34 * Math.sin(Math.PI * rato(t, f + i * 2.3, 5.2, 0.6))); });
    parpadea(ojos, t, f);
  };
}
/** Un perro que oye algo: levanta una oreja, ladea la cabeza y mira hacia allá. `oye`, de 0 a 1; `hacia`, el giro. */
function atiende(cabeza, orejas, t, oye, hacia) {
  if (oye < 0.01) return;
  const r = cabeza.rotation;
  r.set(mezcla(r.x, -0.1, oye), mezcla(r.y, hacia, oye), mezcla(r.z, 0.3, oye));
  orejas[1].rotation.z = mezcla(orejas[1].rotation.z, 0.92 + 0.05 * Math.sin(t * 9) * oye, oye);
}
/** Las cabezas del gato y del perro: las mismas sentados que andando. */
function cabezaDeGato(pieza, padre) {
  const N = '#ec8f3f', O = '#bf5f28';
  const cabeza = pieza(padre, [0, 54, -1], (m) => {
    const cara = enBola(0, 72, 3, 26, 21.5, 22);
    bola(m, N, 0, 72, 3, 26, 21.5, 22, { n: 30, k: 20 });
    for (const l of [-1, 1]) {
      oreja(m, l, 15.5, 85, 1, 20, 10, N, '#f4a68c');
      bola(m, CREMA, 5.2 * l, 64.4, 22.4, 7.4, 5.7, 5.6);
      rubor(m, 18 * l, 65.5, cara(18, 65.5), 0.8 * l);
      for (const k of [0, 1]) linea(m, [[10.4 * l, 64.6 - k * 2.6, 25], [19 * l, 65.6 - k * 4.4, 26], [29 * l, 68.4 - k * 7.6, 23]], 0.42, '#fff8ea');
    }
    bola(m, CREMA, 0, 59.6, 20.6, 5.6, 4, 4.6);
    for (const [x, y0, y1] of [[0, 81, 91], [-6.4, 82, 89.5], [6.4, 82, 89.5]]) m.sin(() => m.tubo([[x, y0, cara(x, y0) + 0.1], [x * 1.04, (y0 + y1) / 2, cara(x, (y0 + y1) / 2) + 0.1], [x * 1.1, y1, cara(x, y1) + 0.1]], (t) => 0.5 + 1.3 * Math.sin(Math.PI * t), O, { n: 7, tramos: 8 }));
    m.sin(() => bola(m, '#e8776e', 0, 67.8, 27.6, 2.7, 1.9, 1.7, { n: 12, k: 8 }));
    for (const l of [-1, 1]) linea(m, [[0, 65.6, 28], [2.4 * l, 62.7, 28], [5.6 * l, 62.7, 27.6]], 0.55);
    bola(m, N, 0, 54, -5, 16.6, 9, 15.8);
    collar(m, 53.4, 18.4, 17.6, -5, '#1d8f92', ORO);
  });
  const ojos = pieza(cabeza, [0, 73.6, 20], (m) => { for (const l of [-1, 1]) ojo(m, 10.8 * l, 73.6, enBola(0, 72, 3, 26, 21.5, 22)(10.8, 73.6) - 0.4, 4.3, 0.42 * l); });
  return { cabeza, ojos, mira: [10.8, 73.6, enBola(0, 72, 3, 26, 21.5, 22)] };
}
function cabezaDePerro(pieza, padre) {
  const C = '#b8703c', O = '#7c4326';
  const cabeza = pieza(padre, [0, 55, -1], (m) => {
    const cara = enBola(0, 75, 2, 24.5, 22, 22);
    bola(m, C, 0, 75, 2, 24.5, 22, 22, { n: 30, k: 20 });
    // La lista clara de la frente baja hasta el hocico.
    m.sin(() => m.tubo([[0, 94, cara(0, 94) - 1.6], [0, 87, cara(0, 87) - 1.4], [0, 78, cara(0, 78) - 1.2], [0, 70, cara(0, 70)]], (t) => mezcla(2.2, 5.6, t), CREMA, { n: 14, tramos: 14 }));
    bola(m, CREMA, 0, 66.4, 22, 12.6, 9.6, 12.6);
    m.sin(() => bola(m, TINTA, 0, 72.4, 32.4, 4.6, 3.5, 3.2, { n: 14, k: 10 }));
    m.sin(() => bola(m, '#ffffff', -1.4, 74.3, 34.4, 1.3, 0.7, 0.6, { n: 8, k: 6 }));
    const h = enBola(0, 66.4, 22, 12.6, 9.6, 12.6);
    linea(m, [[0, 69, h(0, 69) + 0.1], [0, 65, h(0, 65) + 0.1]], 0.6);
    for (const l of [-1, 1]) {
      linea(m, [[0, 65, h(0, 65) + 0.1], [3 * l, 62.4, h(3, 62.4) + 0.1], [6.8 * l, 63, h(6.8, 63) + 0.1], [8.6 * l, 65.4, h(8.6, 65.4) + 0.1]], 0.6);
      rubor(m, 17 * l, 68.4, cara(17, 68.4) + 0.3, 0.8 * l);
      linea(m, [[8.4 * l, 87.6, cara(8.4, 87.6)], [11.4 * l, 88, cara(11.4, 88)], [14.6 * l, 85.8, cara(14.6, 85.8)]], 0.95, O);
    }
    m.sin(() => bola(m, '#f2808a', 0, 59.4, h(0, 60) + 0.6, 3.6, 5, 1.6, { rx: 0.2, n: 14, k: 10 }));
    bola(m, C, 0, 56, -5, 16, 9, 15.6);
    collar(m, 55, 17.8, 17.4, -5, '#d8432f', ORO);
  });
  const orejas = [-1, 1].map((l) => pieza(cabeza, [18 * l, 90, 1], (m) => m.en({ x: 17.4 * l, y: 88, z: 0, rz: (Math.PI - 0.24) * -l }, () => hoja(m, 33, [[0, 0], [0.08, 6.4], [0.28, 9], [0.6, 10.6], [0.84, 9], [0.95, 5.4], [1, 0]], 5.4, O, { ry: 1.12 * l, n: 20 }))));
  const ojos = pieza(cabeza, [0, 77, 20], (m) => { for (const l of [-1, 1]) ojo(m, 10.6 * l, 77, enBola(0, 75, 2, 24.5, 22, 22)(10.6, 77) - 0.4, 4.3, 0.42 * l); });
  return { cabeza, orejas, ojos, mira: [10.6, 77, enBola(0, 75, 2, 24.5, 22, 22)] };
}
/**
 * Un animalito de cuatro patas que anda y se sienta. El tronco gira por la cadera, las patas por su hombro y la cabeza va aparte, para que no
 * dé cabezazos al sentarse. `sube`: cuánto se corre la cabeza respecto a la del que está sentado; `cola`: [eje, dónde va, dibujo].
 */
function cuatroPatas({ obj, pieza }, { color, pie, gordo, cabeza: haz, sube, tronco: cuerpoDe, cola: [eje, donde, dibujo], vive }) {
  const CADERA = [0, 30, -24], tronco = pieza(obj, CADERA, cuerpoDe), cola = pieza(tronco, eje, dibujo), partes = haz(pieza, obj), { cabeza, ojos } = partes, C0 = cabeza.position.clone();
  cola.position.set(...donde);
  const pata = (l, del) => pieza(obj, del ? [8.4 * l, 30, 8] : [8.6 * l, 28, -25], (m) => {
    const x = (del ? 8.4 : 8.6) * l, z = del ? 8 : -25;
    if (del) m.tubo([[x, 33, z], [x, 18, z + 0.6], [x, 5, z + 0.4]], (t) => mezcla(6.6, 5.6, t) * gordo, color, { n: 12, tramos: 10 });
    else { bola(m, color, x, 28, z, 7.4 * gordo, 11.4, 9.4); m.tubo([[x, 25, z - 1], [x, 15, z - 3], [x, 5, z - 1]], (t) => mezcla(6.4, 5.4, t) * gordo, color, { n: 12, tramos: 10 }); }
    if (del) planta(m, x, z);
  });
  const planta = (m, x, z) => {
    bola(m, pie, x, 4.4, z + 2.6, 6.7 * gordo, 4.5, 8);
    for (const k of [-1, 1]) linea(m, [[x + k * 2.1, 5.4, z + 9.6], [x + k * 2.1, 2.6, z + 10.2]], 0.5, '#b98a66');
  };
  const P = [[-1, 1, 0], [1, 1, 0.5], [-1, 0, 0.5], [1, 0, 0]].map(([l, del, w]) => ({ l, del, w, g: pata(l, del) }));
  // La planta de las de atrás va aparte: al sentarse se queda en el suelo.
  for (const q of P) if (!q.del) q.planta = pieza(q.g, [8.6 * q.l, 6, -26], (m) => planta(m, 8.6 * q.l, -25));
  return (t, f, extra = {}) => {
    const { anda = 0, zanco = 0, sienta: k = 0, mira = 0, huele = 0 } = extra, w = zanco * 2 * Math.PI, bota = Math.abs(Math.cos(w)) * anda * 1.5;
    tronco.position.set(0, mezcla(30, 14, k) + bota, mezcla(-24, -16, k));
    tronco.scale.set(1 + 0.62 * k, 1, 1 + 0.12 * k);
    tronco.rotation.x = -1.12 * k + 0.02 * Math.sin(t * 2.4 + f) * (1 - anda);
    cabeza.position.set(C0.x + sube[0] * (1 - k), C0.y + sube[1] * (1 - k) + bota * 0.7, C0.z + sube[2] * (1 - k));
    cabeza.rotation.set(0.05 * Math.sin(w * 2) * anda + 0.04 * Math.sin(t * 1.1) * (1 - anda), mira + 0.42 * otea(t, f) * (1 - anda * 0.8), mezcla(0.16 * otea(t, f + 2, 6), 0.05 * Math.sin(w), anda));
    // Con la nariz en el suelo.
    if (huele) { cabeza.position.y -= 16 * huele; cabeza.position.z += 6 * huele; cabeza.rotation.x += huele * (0.46 + 0.05 * Math.sin(t * 12)); cabeza.rotation.y += huele * 0.25 * Math.sin(t * 1.7); }
    for (const { l, del, w: d, g, planta: pl } of P) {
      const v = Math.sin(w + d * 2 * Math.PI) * anda;
      if (del) { g.position.set(mezcla(8.4, 9, k) * l, mezcla(30, 35, k) + bota, mezcla(8, 6, k)); g.rotation.x = 0.55 * v - 0.3 * k; g.scale.y = 1 + 0.12 * k; }
      else { g.position.set(mezcla(8.6, 17.5, k) * l, mezcla(28, 11, k) + bota, mezcla(-25, -11, k)); g.rotation.x = 0.55 * v - 1.36 * k; g.scale.setScalar(1 + 0.14 * k); pl.rotation.x = 1.36 * k - 0.3 * v; }
    }
    parpadea(ojos, t, f);
    vive({ ...partes, cola }, t, f, { anda, sienta: k, ...extra });
  };
}
/** (511) Dormido, hecho un ovillo: la cabeza sobre las patitas y la cola alrededor. */
function ovillo({ obj, pieza }, color, haz, listas) {
  const cuerpo = pieza(obj, [0, 0, -4], (m) => {
    bola(m, listas ?? color, 0, 14, -5, 31, 16, 24, { n: 34, k: 22 });
    bola(m, listas ?? color, -17, 15, -5, 17, 15, 19, { n: 26, k: 18 });
    for (const [x, z] of [[9, 20], [25, 17]]) { m.tubo([[x + 3, 9, z - 14], [x, 5.4, z - 2]], 5.6, color, { n: 12, tramos: 5 }); bola(m, CREMA, x, 4.6, z + 1, 6.8, 4.6, 8); }
    m.tubo([[-29, 9, -14], [-37, 7, 2], [-29, 6, 17], [-13, 5.6, 24]], (t) => mezcla(5.8, 4.8, t), color, { n: 12, tramos: 24 });
    m.tubo([[-19, 5.7, 22.4], [-13, 5.6, 24], [-8, 5.6, 24.4]], (t) => mezcla(5.1, 4, t), CREMA, { n: 12, tramos: 6 });
  });
  const { cabeza, ojos, mira: [mx, my, cara] } = haz(pieza, cuerpo);
  // Los párpados: una curva hacia abajo, de quien duerme a gusto.
  const parpados = pieza(cabeza, [0, my, 20], (m) => {
    for (const l of [-1, 1]) m.sin(() => linea(m, [-1, -0.55, 0, 0.55, 1].map((u) => { const x = mx + 5 * u, y = my + 1.6 - 3.4 * (1 - u * u); return [x * l, y, cara(x, y) + 0.35]; }), 0.85));
  });
  // (600) `despierta`: levanta la cabeza y abre los ojos, sin pararse.
  return (t, f, { despierta: d = 0 } = {}) => {
    const a = Math.sin(t * 1.5 + f);
    cuerpo.scale.set(1 + 0.006 * a, 1 + 0.03 * a, 1);
    cabeza.position.set(17, 13 + 5 * d, 15); // aquí y no al armarlo: la barbilla, sobre las patitas
    cabeza.rotation.set(0.1 - 0.16 * d, 0.16 - 0.1 * d, (-0.2 + 0.015 * a) * (1 - d));
    // Una pieza se guarda encogida, dentro de la cabeza.
    const abre = d > 0.3;
    ojos.scale.set(abre ? 1 : 0.001, abre ? 0.13 + 0.87 * d : 0.001, abre ? 1 : 0.001);
    parpados.scale.setScalar(abre ? 0.001 : 1);
  };
}
/** Un par de alas abiertas, de dos tramos y con las plumas en la punta. `k`: su tamaño (1, las del zanate); `c`: el ala y sus dos plumas. */
const alasAbiertas = (pieza, padre, [x, y, z], k, [ala, K1, K0]) => [-1, 1].map((l) => {
  const A = pieza(padre, [x * l, y, z], (m) => m.en({ x: (x - 2) * l, y, z: z + 1, rz: -1.5708 * l }, () => hoja(m, 34 * k, [[0, 9 * k], [0.3, 11.5 * k], [0.8, 10.4 * k], [1, 8.4 * k]], 2.6 * k, ala, { ry: 1.5708, n: 16 })));
  const B = pieza(A, [(x + 30 * k) * l, y, z], (m) => {
    m.en({ x: (x + 29 * k) * l, y, z: z + 1.4 * k, rz: -1.5708 * l }, () => hoja(m, 27 * k, [[0, 9 * k], [0.3, 8.6 * k], [0.75, 5.6 * k], [1, 0]], 2.2 * k, ala, { ry: 1.5708, n: 16 }));
    for (const [w, n, c] of [[-3, 25, K1], [-8, 19, K0]]) m.en({ x: (x + 31 * k) * l, y: y - 0.4, z: z + w * k, rz: -1.5708 * l }, () => hoja(m, n * k, [[0, 3 * k], [0.4, 4.2 * k], [0.8, 3 * k], [1, 0]], 1.4 * k, c, { ry: 1.5708, n: 12 }));
  });
  return [A, B, l];
});
/**
 * Aletea o planea. `vuela`, de 0 a 1: abiertas del todo; `frena`: de frente, al posarse; `bate`: con cuántas ganas (sin él, a ratos). `ritmo`, en
 * radianes por segundo, no cambia nunca: con el reloj del día, cambiarlo haría saltar el ala. Devuelve cuánto empuja hacia abajo.
 */
function aletea(alas, t, f, { vuela, frena = 0, bana = 0, bate, ritmo = 13 }) {
  const plana = bate === undefined ? (1 - frena) * paso(0.2, 0.8, Math.sin(t * 1.7 + f)) : 1 - bate, v = t * ritmo + f, w = mezcla(Math.sin(v), Math.sin(t * 20 + f), bana), w2 = mezcla(Math.sin(v - 0.9), Math.sin(t * 20 + f - 0.9), bana);
  const golpe = w * (0.75 - 0.66 * plana), abre = Math.max(paso(0, 0.25, vuela), bana * 0.62);
  for (const [A, B, l] of alas) {
    A.scale.setScalar(Math.max(0.001, abre));
    A.rotation.set(-0.35 * frena, -0.2 * l * vuela, l * (0.12 + golpe + 0.25 * bana));
    B.rotation.set(0, 0, l * (0.55 * w2 * (0.8 - 0.74 * plana) - 0.1));
  }
  return -golpe;
}
/** Lo que se recoge al abrir las alas: las de siempre. */
const recoge = (l, vuela) => l.forEach((h) => { h.scale.setScalar(Math.max(0.001, 1 - paso(0.1, 0.5, vuela))); });
/**
 * Dónde va un pie que pisa: se planta delante, se queda clavado mientras el cuerpo pasa por encima y vuelve por el aire. `v`: la vuelta de patas;
 * `largo`: de la cadera al suelo; `zancada`: lo que avanza el cuerpo en una vuelta. Da el giro de la pata y cuánto se alza el pie, de 0 a 1.
 */
const pisada = (v, largo, zancada) => {
  const p = v - Math.floor(v), s = p < 0.5 ? 1 - 4 * p : -Math.cos((p - 0.5) * 2 * Math.PI);
  return [-Math.asin(Math.max(-0.95, Math.min(0.95, (s * zancada) / 4 / largo))), p < 0.5 ? 0 : Math.sin((p - 0.5) * 2 * Math.PI)];
};
/** La gallina, el gallo y el zanate: el mismo cuerpo con otras plumas. */
function corral({ obj, pieza }, { cuerpo: B, ala, cola: [K0, K1], cuello, arco, sin }) {
  const patas = sin ? '#3a3f55' : '#f0a23a';
  const pies = [-1, 1].map((l) => pieza(obj, [7.4 * l, 24, 0], (m) => {
    m.tubo([[7.4 * l, 25, -1], [7.4 * l, 10, 1], [7.4 * l, 2.4, 1]], 1.7, patas, { n: 8, tramos: 6 });
    for (const [a, k] of [[-0.5, 9], [0, 10], [0.5, 9], [Math.PI, 5]]) m.tubo([[7.4 * l, 2.2, 1], [7.4 * l + Math.sin(a) * k, 1.4, 1 + Math.cos(a) * k]], (t) => mezcla(1.7, 1, t), patas, { n: 7, tramos: 3 });
  }));
  const cuerpo = pieza(obj, [0, 24, 0], (m) => {
    m.tubo([[0, 45, -29], [0, 39.6, -17], [0, 37, -3], [0, 39, 9], [0, 43, 16]], tabla([[0, 6], [0.24, 14.4], [0.52, 19.6], [0.8, 16.6], [1, 11]]), B, { n: 24, tramos: 24 });
    if (!sin) for (const l of [-1, 1]) m.en({ x: 17 * l, y: 39.6, z: 9, rx: -1.72 }, () => hoja(m, 33, [[0, 3], [0.12, 8], [0.42, 10.6], [0.8, 6], [1, 0]], 4.4, ala, { ry: 1.44 * l, n: 18 }));
    // La cola: plumas en abanico; las del gallo se curvan hacia abajo.
    const L = arco ? [[0, 40, 0.1], [-0.3, 38, 0.2], [0.3, 38, 0.2], [-0.5, 32, 0.45], [0.5, 32, 0.45]] : sin ? [[0, 42, 1.5], [-0.16, 40, 1.5], [0.16, 40, 1.5]] : [[0, 27, 0.5], [-0.34, 25, 0.5], [0.34, 25, 0.5], [-0.64, 21, 0.6], [0.64, 21, 0.6]];
    L.forEach(([g, l, rx], i) => hoja(m, l, [[0, 3.6], [0.4, 6], [0.8, 4.8], [1, 0]], 2.4, i % 2 ? K1 : K0, { x: g * 5, y: 45, z: -23, rx: -rx, rz: -g, dobla: arco ? -0.95 : 0, n: 16 }));
  });
  // El que vuela lleva dos juegos de alas: recogidas y abiertas (de dos tramos, con las plumas en la punta).
  const recogidas = sin && [-1, 1].map((l) => pieza(cuerpo, [15 * l, 42, 8], (m) => m.en({ x: 17 * l, y: 39.6, z: 9, rx: -1.72 }, () => hoja(m, 33, [[0, 3], [0.12, 8], [0.42, 10.6], [0.8, 6], [1, 0]], 4.4, ala, { ry: 1.44 * l, n: 18 }))));
  const abiertas = sin && alasAbiertas(pieza, cuerpo, [11, 44, 2], 1, [ala, K1, K0]);
  const cabeza = pieza(cuerpo, [0, 45, 12], (m) => {
    m.tubo([[0, 40, 11], [0, 54, 17], [0, 66, 18]], tabla([[0, 13.6], [0.5, 10.4], [1, 9.6]]), cuello, { n: 20, tramos: 12 });
    bola(m, cuello, 0, 70, 18, 13, 12.4, 12.8, { n: 26, k: 18 });
    m.en({ y: 68, z: 29.4, rx: Math.PI / 2 + 0.2 }, () => m.torno([[4.4, -1.6], [3.4, 2.4], [1.4, 7.6], [0, 10]], sin ? '#3a3f55' : '#f5a62e', { sz: 0.8, n: 14 }));
    if (!sin) {
      const k = arco ? 1.3 : 1;
      for (const [y, z, a] of [[82, 24, 4.4], [85.4, 18.4, 5.2], [82.6, 12.4, 4.4]]) bola(m, '#dd3b3f', 0, y + (k - 1) * 4, z, 2.4 * k, a * k, 4 * k, { n: 14, k: 10 });
      for (const l of [-1, 1]) bola(m, '#dd3b3f', 3 * l, 59.6 - (k - 1) * 4, 28.6, 2.3 * k, 4.6 * k, 2.2, { n: 12, k: 10 });
    }
    for (const l of [-1, 1]) if (!sin) rubor(m, 10.4 * l, 65.6, 25.4, 0.9 * l, 2.6);
  });
  const ojos = pieza(cabeza, [0, 72, 26], (m) => { for (const l of [-1, 1]) { if (sin) m.sin(() => bola(m, '#ffd45e', 8.4 * l, 72, enBola(0, 70, 18, 13, 12.4, 12.8)(8.4, 72) - 0.2, 3.8, 4.2, 1.6, { ry: 0.7 * l, n: 14, k: 10 })); ojo(m, 8.5 * l, 72, enBola(0, 70, 18, 13, 12.4, 12.8)(8.4, 72) + (sin ? 0.7 : -0.3), sin ? 2.4 : 3.1, 0.7 * l); } });
  /**
   * `pica`, de 0 a 1: come del suelo (sin él, a ratos, como en una foto). `escarba`: rasca con las patas; `canta`: el gallo saca el pecho y levanta
   * la cabeza. `zanco`: la vuelta de patas; `zancada`, en sus medidas, lo que avanza en cada una. `salto`: el brinquito de los zanates, de 0 a 1.
   */
  return (t, f, { vuela = 0, frena = 0, bana = 0, bate, anda = 0, zanco = 0, zancada = 34, pica: come, escarba = 0, canta = 0, salto = 0 } = {}) => {
    // Pica el suelo tres veces y vuelve a mirar.
    const u = rato(t, f, come === undefined ? 7 : 3.4, 2.6), k = (u ? paso(0, 0.16, u) * (1 - paso(0.84, 1, u)) : 0) * (1 - vuela) * (1 - bana) * (come ?? 1) * (1 - anda), pica = k * (0.72 + 0.28 * Math.cos(t * 13));
    const w = zanco * 2 * Math.PI, rasca = escarba * (0.5 + 0.5 * Math.sin(t * 11)), aire = salto ? Math.sin(Math.PI * salto) : 0;
    // Al andar, la cabeza se queda un momento en su sitio y luego alcanza al cuerpo, dos veces por vuelta.
    cabeza.position.z = 12 + anda * 4.6 * Math.sin(w * 2 + 0.6) + 3 * canta;
    cabeza.rotation.set(1.5 * pica + 0.08 * vuela - 0.1 * frena + bana * (0.9 + 0.25 * Math.sin(t * 9)) - 0.62 * canta + 0.35 * escarba, 0.6 * otea(t, f, 3.2) * (1 - k) * (1 - vuela) * (1 - 0.8 * anda) * (1 - canta) * (1 - escarba), 0);
    cuerpo.rotation.set(0.5 * pica + 0.42 * vuela - 0.95 * frena + 0.3 * bana - 0.34 * canta + 0.2 * escarba - 0.12 * aire, 0, 0.05 * anda * Math.sin(w));
    let baja = 0;
    pies.forEach((h, i) => {
      const [g, alza] = pisada(zanco + i * 0.5, 22, zancada), r = rasca * (Math.floor(t / 1.2) % 2 === i ? 1 : 0);
      h.rotation.x = g * anda - 0.75 * r;
      h.scale.y = 1 - 0.3 * alza * anda - 0.12 * r;
      baja = Math.max(baja, (1 - Math.cos(g * anda)) * 22 * (1 - alza));
    });
    cuerpo.position.y = 24 - baja * 0.5 + 0.7 * anda * Math.abs(Math.sin(w));
    if (sin) {
      recoge(recogidas, Math.max(vuela, bana * 0.62));
      const golpe = aletea(abiertas, t, f, { vuela, frena, bana, bate });
      cuerpo.position.y = 24 - 9 * bana + 1.6 * vuela * golpe;
      for (const h of pies) { h.scale.y *= 1 - 0.6 * vuela * (1 - frena) - 0.4 * bana - 0.25 * aire; h.rotation.x += 1.1 * vuela * (1 - frena); }
    }
    parpadea(ojos, t, f);
  };
}

export const HACER = {
  perroDuerme: (a) => ovillo(a, '#b8703c', cabezaDePerro),
  gatoDuerme: (a) => ovillo(a, '#ec8f3f', cabezaDeGato, (x, y) => (y > 0.1 && Math.sin(x * 15) > 0.5 ? '#bf5f28' : '#ec8f3f')),
  gato({ obj, pieza }) {
    const N = '#ec8f3f', O = '#bf5f28', raya = (x, y, z) => (z < -4 && Math.sin(y * 0.52) > 0.42 ? O : N);
    const cuerpo = pieza(obj, [0, 4, -6], (m) => {
      m.torno(suave([[0, 1], [24, 3], [29, 14], [27, 28], [21.5, 42], [16, 53], [0, 58]], 40), raya, { z: -9, sz: 0.86, n: 36 });
      bola(m, CREMA, 0, 35, 2.5, 13, 18, 14);
      for (const l of [-1, 1]) {
        bola(m, N, 19 * l, 13, 1, 12, 13.5, 17);
        bola(m, CREMA, 20.5 * l, 4, 17, 7.6, 4.2, 9);
        m.tubo([[9.4 * l, 38, 5], [8.6 * l, 22, 14], [8 * l, 5, 16.5]], (t) => mezcla(6.6, 5.8, t), N, { n: 12, tramos: 10 });
        bola(m, CREMA, 8 * l, 4.4, 19.5, 6.8, 4.6, 8);
        for (const k of [-1, 1]) linea(m, [[(8 + k * 2.1) * l, 5.6, 26.6], [(8 + k * 2.1) * l, 2.6, 27.2]], 0.5, '#b98a66');
      }
    });
    const cola = pieza(cuerpo, [0, 9, -30], (m) => {
      m.tubo([[0, 9, -28], [16, 7, -39], [33, 12, -38], [40, 28, -34], [37, 45, -31], [43, 60, -29]], (t) => mezcla(6.4, 5.2, t), N, { n: 12, tramos: 30 });
      m.tubo([[40.4, 53.4, -29.9], [43, 60, -29], [44.6, 64, -28.6]], (t) => mezcla(6.5, 5.4, t), CREMA, { n: 14, tramos: 6 });
    });
    const { cabeza, ojos } = cabezaDeGato(pieza, cuerpo);
    return (t, f) => {
      cuerpo.scale.y = 1 + 0.012 * Math.sin(t * 1.9 + f);
      cabeza.rotation.set(0.05 * Math.sin(t * 0.7 + f), 0.5 * otea(t, f), 0.1 * otea(t, f + 3, 7));
      cola.rotation.set(0, 0.16 * Math.sin(t * 1.2 + f), 0.13 * Math.sin(t * 1.2 + f - 0.8));
      parpadea(ojos, t, f);
    };
  },
  perro({ obj, pieza }) {
    const C = '#b8703c', O = '#7c4326';
    const cuerpo = pieza(obj, [0, 4, -6], (m) => {
      m.torno(suave([[0, 1], [23, 3], [27, 14], [25, 30], [20.5, 44], [15, 54], [0, 59]], 26), C, { z: -9, sz: 0.9, n: 32 });
      bola(m, CREMA, 0, 36, 3.6, 13, 19, 14);
      m.sin(() => bola(m, O, -8, 34, -20.5, 13, 12, 11.5));
      for (const l of [-1, 1]) {
        bola(m, C, 18 * l, 13, 1, 11.5, 13, 17);
        bola(m, CREMA, 20 * l, 4.2, 17.5, 7.8, 4.4, 9.6);
        m.tubo([[9.6 * l, 40, 5], [9 * l, 22, 14.4], [8.6 * l, 5, 17]], (t) => mezcla(7, 6.2, t), C, { n: 12, tramos: 10 });
        bola(m, CREMA, 8.6 * l, 4.8, 20, 7.2, 5, 8.6);
        for (const k of [-1, 1]) linea(m, [[(8.6 + k * 2.3) * l, 6, 27.6], [(8.6 + k * 2.3) * l, 2.8, 28.2]], 0.5, '#b98a66');
      }
    });
    const cola = pieza(cuerpo, [0, 10, -31], (m) => {
      m.tubo([[0, 10, -28], [0, 16, -42], [0, 30, -50], [0, 44, -48], [0, 53, -42]], (t) => mezcla(6, 3.4, t), C, { n: 12, tramos: 22 });
      m.tubo([[0, 46, -47.3], [0, 53, -42], [0, 55.8, -39.4]], (t) => mezcla(4.9, 3.2, t), CREMA, { n: 14, tramos: 8 });
    });
    const { cabeza, orejas, ojos } = cabezaDePerro(pieza, cuerpo);
    return (t, f, { oye = 0, hacia = 0 } = {}) => {
      const alegre = paso(0.1, 0.3, rato(t, f, 9, 4)) * (1 - paso(0.8, 1, rato(t, f, 9, 4)));
      cuerpo.scale.y = 1 + 0.014 * Math.sin(t * 2.6 + f);
      cabeza.rotation.set(0.04 * Math.sin(t * 1.1), 0.42 * otea(t, f), 0.16 * otea(t, f + 2, 6));
      cola.rotation.z = Math.sin(t * (5 + 0) + f) * mezcla(0.16, 0.5, alegre);
      orejas.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.05 + 0.05 * Math.sin(t * 2.6 + f) + 0.08 * alegre * Math.abs(Math.sin(t * 5))); });
      atiende(cabeza, orejas, t, oye, hacia);
      parpadea(ojos, t, f);
    };
  },
  /** El perro de pie: anda, se para y se sienta (`sienta`, de 0 a 1). Sentado del todo queda como el otro, y se cambia por él. */
  perroAnda({ obj, pieza }) {
    const C = '#b8703c', O = '#7c4326';
    return cuatroPatas({ obj, pieza }, {
      color: C, pie: CREMA, gordo: 1, cabeza: cabezaDePerro, sube: [0, -9, 18],
      tronco: (m) => {
        m.tubo([[0, 34, -33], [0, 34.4, -27], [0, 33.6, -9], [0, 35, 6], [0, 39, 14]], tabla([[0, 8], [0.13, 12.4], [0.5, 11.6], [0.84, 13.4], [1, 9.6]]), C, { n: 24, tramos: 26 });
        m.sin(() => m.tubo([[0, 29.4, -12], [0, 29, 2], [0, 34, 13.6]], tabla([[0, 5], [0.5, 9.8], [1, 9]]), CREMA, { n: 18, tramos: 14 }));
        m.sin(() => bola(m, O, -5.4, 38.4, -18, 9.4, 8.6, 11));
        m.tubo([[0, 38, 6], [0, 47, 14]], (t) => mezcla(11, 10, t), C, { n: 18, tramos: 6 });
      },
      cola: [[0, 10, -31], [0, 8, -11], (m) => {
        m.tubo([[0, 10, -28], [0, 16, -42], [0, 30, -50], [0, 44, -48], [0, 53, -42]], (t) => mezcla(6, 3.4, t), C, { n: 12, tramos: 22 });
        m.tubo([[0, 46, -47.3], [0, 53, -42], [0, 55.8, -39.4]], (t) => mezcla(4.9, 3.2, t), CREMA, { n: 14, tramos: 8 });
      }],
      vive: ({ cola, cabeza, orejas }, t, f, { anda, sienta, oye = 0, hacia = 0 }) => {
        cola.rotation.set(1.02 * sienta, 0, Math.sin(t * 8 + f) * mezcla(0.22, 0.42, anda));
        orejas.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.07 + 0.12 * anda * Math.abs(Math.sin(t * 6.3))); });
        atiende(cabeza, orejas, t, oye, hacia);
      },
    });
  },
  /** (511) El gato metido en la mochila: solo lo que asoma, con las patitas en el borde, que queda a 44. */
  gatoAsoma({ obj, pieza }) {
    const N = '#ec8f3f';
    const cuerpo = pieza(obj, [0, 30, -4], (m) => {
      m.torno(suave([[0, 24], [15, 25], [18.4, 34], [17.6, 46], [15.4, 54], [0, 58]], 24), N, { z: -5, sz: 0.86, n: 30 });
      bola(m, CREMA, 0, 45, 4.6, 11, 11, 8);
    });
    // (772) Cada patita tiene un codo. Al esconderse, primero levanta las uñas y luego las recoge junto al pecho.
    const patas = [-1, 1].map((l) => {
      const codo = [12 * l, 51, 13], brazo = pieza(cuerpo, [12 * l, 45, 4], (m) => {
        m.esfera(5.6, N, { x: 12 * l, y: 45, z: 4, n: 12 });
        m.tubo([[12 * l, 45, 4], [12.3 * l, 48.7, 8.4], codo], (t) => mezcla(5.6, 5.3, t), N, { n: 12, tramos: 5, tapas: false });
      });
      const pata = pieza(brazo, codo, (m) => {
        m.tubo([codo, [12.3 * l, 50.5, 17.5], [12 * l, 49, 22]], (t) => mezcla(5.3, 5, t), N, { n: 12, tramos: 5 });
        bola(m, CREMA, 12 * l, 47, 24.4, 6.4, 5, 5.6);
        for (const k of [-1, 1]) linea(m, [[(12 + k * 2) * l, 48.6, 29.4], [(12 + k * 2) * l, 45.4, 29.7]], 0.5, '#b98a66');
      });
      return { brazo, pata };
    });
    const { cabeza, ojos } = cabezaDeGato(pieza, cuerpo);
    // Del hombro al codo y del codo a las uñas, en el plano de la caída.
    const a = Math.hypot(6, 9), b = Math.hypot(4, 11.4), y0 = 2 * Math.cos(1.3) - 20.4 * Math.sin(1.3), z0 = 20.4 * Math.cos(1.3) + 2 * Math.sin(1.3);
    let gesto, inclina;
    const guardaLasPatas = (saluda, baja) => {
      if (saluda === gesto && baja === inclina) return;
      gesto = saluda;
      inclina = baja;
      // Deshace el suavizado del saludo. Así puede soltar el borde antes de bajar el pecho.
      const u = 0.5 - Math.sin(Math.asin(1 - 2 * Math.min(1, Math.max(0, saluda))) / 3), sube = paso(0, 0.16, u), junta = paso(0, 0.285, u), cae = paso(0.5, 1, u);
      const y = mezcla(2 + 1.25 * sube - 9.25 * junta ** 1.12, y0, cae), z = mezcla(20.4 - 12.4 * junta, z0, cae), d = Math.hypot(y, z), ang = Math.atan2(y, z);
      const hombro = Math.atan2(6, 9) - ang - Math.acos((d * d + a * a - b * b) / (2 * d * a)), codo = Math.atan2(-4, 11.4) - ang + Math.acos((d * d + b * b - a * a) / (2 * d * b));
      patas.forEach(({ brazo, pata }, i) => {
        brazo.position.x = i ? 12 : -12 + 1.75 * baja + 3.75 * junta * (1 - cae * cae);
        brazo.position.z = 8 - 1.4 * baja - (5.8 * cae + 3.4 * junta) * (1 - cae);
        brazo.rotation.set(hombro, i ? 0.2 * junta * (1 - cae) : 0, i ? 0 : 0.3 * cae, 'ZYX');
        pata.rotation.x = codo - hombro;
      });
    };
    return (t, f, { saluda = 0, baja = 0 } = {}) => {
      guardaLasPatas(saluda, baja);
      cuerpo.scale.y = 1 + 0.012 * Math.sin(t * 1.9 + f);
      cabeza.rotation.set(0.05 * Math.sin(t * 0.7 + f) - 0.26 * baja, 0.4 * otea(t, f), 0.08 * otea(t, f + 3, 7));
      parpadea(ojos, t, f);
    };
  },
  /** El gato de pie, con la cola en alto cuando anda. */
  gatoAnda({ obj, pieza }) {
    const N = '#ec8f3f', O = '#bf5f28', raya = (x, y, z) => (y > 33 && Math.sin(z * 0.62) > 0.45 ? O : N);
    return cuatroPatas({ obj, pieza }, {
      color: N, pie: CREMA, gordo: 0.92, cabeza: cabezaDeGato, sube: [0, -11, 17],
      tronco: (m) => {
        m.tubo([[0, 34, -32], [0, 34.6, -26], [0, 34.4, -9], [0, 34, 5], [0, 37, 13]], tabla([[0, 7.6], [0.13, 11.6], [0.5, 10.6], [0.84, 12], [1, 9]]), raya, { n: 24, tramos: 40 });
        m.sin(() => m.tubo([[0, 30, -12], [0, 29, 2], [0, 33, 13]], tabla([[0, 4], [0.5, 8.8], [1, 8]]), CREMA, { n: 18, tramos: 14 }));
        m.tubo([[0, 37, 5], [0, 45, 13]], (t) => mezcla(10.4, 9.6, t), N, { n: 18, tramos: 6 });
      },
      cola: [[0, 36, -33], [0, 6, -9], (m) => {
        m.tubo([[0, 36, -31], [0, 41, -41], [0, 54, -45], [2, 68, -42], [7, 78, -37]], (t) => mezcla(5.6, 4.6, t), N, { n: 12, tramos: 28 });
        m.tubo([[3.8, 72.4, -40.2], [7, 78, -37], [9.4, 80.6, -35.4]], (t) => mezcla(5, 4.4, t), CREMA, { n: 14, tramos: 6 });
      }],
      vive: ({ cola }, t, f, { sienta }) => { cola.rotation.set(1.02 * sienta, 0, 0.12 * Math.sin(t * 2.1 + f)); },
    });
  },
  conejo({ obj, pieza }) {
    const P = '#e6c3a0';
    const cuerpo = pieza(obj, [0, 4, -6], (m) => {
      m.torno(suave([[0, 0], [21, 2], [26, 12], [24.5, 24], [18, 36], [12, 43], [0, 47]], 20), P, { z: -9, sz: 0.98, n: 30 });
      bola(m, CREMA, 0, 26, 4, 12.6, 16, 13.6);
      bola(m, '#ffffff', 0, 14, -34, 9, 9, 8);
      for (const l of [-1, 1]) {
        bola(m, P, 19 * l, 12, -3, 10.5, 12.5, 16);
        bola(m, CREMA, 17 * l, 3.8, 16, 7, 4, 13);
        m.tubo([[8.6 * l, 28, 8], [7 * l, 15, 17], [6.6 * l, 6, 19]], (t) => mezcla(5.6, 4.9, t), P, { n: 10, tramos: 8 });
        bola(m, CREMA, 6.4 * l, 4.4, 20.4, 5.2, 4, 6.4);
      }
    });
    const cabeza = pieza(cuerpo, [0, 42, 0], (m) => {
      const cara = enBola(0, 54, 6, 20, 17.5, 18.5);
      bola(m, P, 0, 54, 6, 20, 17.5, 18.5, { n: 28, k: 18 });
      bola(m, CREMA, 0, 45.4, 20.6, 4.4, 3.4, 3.6);
      for (const l of [-1, 1]) {
        bola(m, CREMA, 4.6 * l, 49.4, 21.4, 6.4, 5.2, 5);
        rubor(m, 14 * l, 49.4, cara(14, 49.4), 0.8 * l, 3.3);
        for (const k of [0, 1]) linea(m, [[8.4 * l, 49.6 - k * 2, 24.4], [16 * l, 50.4 - k * 3.6, 25], [24 * l, 52.4 - k * 6, 22.6]], 0.36, '#fff8ea');
      }
      m.sin(() => { bola(m, '#e8776e', 0, 52.8, 26.4, 2.4, 1.8, 1.5, { n: 12, k: 8 }); m.bloque(4, 3.6, 1.2, '#ffffff', { y: 44.6, z: 24.4, r: 0.6 }); });
      linea(m, [[0, 51.2, 26.6], [0, 48.4, 26.4]], 0.45);
      for (const l of [-1, 1]) linea(m, [[0, 48.4, 26.4], [2 * l, 46.8, 26.2], [4.4 * l, 47, 26]], 0.45);
    });
    const orejas = [-1, 1].map((l) => pieza(cabeza, [8 * l, 67, 3], (m) => m.en({ x: 8 * l, y: 66, z: 3, rz: -0.16 * l, ry: 0.1 * l }, () => {
      hoja(m, 35, [[0, 4.4], [0.25, 6.6], [0.65, 7], [0.9, 4], [1, 0]], 3.4, P);
      m.sin(() => hoja(m, 28, [[0, 2.4], [0.3, 4.2], [0.7, 4.4], [1, 0]], 1.4, '#f4a68c', { y: 2.5, z: 2.6 }));
    })));
    const ojos = pieza(cabeza, [0, 56, 18], (m) => { for (const l of [-1, 1]) ojo(m, 9.6 * l, 56, enBola(0, 54, 6, 20, 17.5, 18.5)(9.6, 56) - 0.4, 3.9, 0.5 * l); });
    /** `salto`: el brinco, de 0 a 1 (la altura la pone su recorrido); `come`; `alerta`, con las orejas tiesas; `agacha`, orejas atrás. */
    return (t, f, { salto, come = 0, alerta = 0, agacha = 0 } = {}) => {
      if (salto !== undefined) {
        const s = salto ? Math.sin(Math.PI * salto) : 0, i = salto ? Math.sin(2 * Math.PI * salto) : 0, calla = 1 - Math.max(come, alerta);
        cuerpo.rotation.x = -0.34 * i + 0.13 * come - 0.16 * alerta;
        cuerpo.scale.set(1 - 0.05 * s, 1 + 0.03 * s + 0.05 * alerta + 0.012 * Math.sin(t * 3 + f), 1 + 0.13 * s);
        cabeza.rotation.set(0.22 * i + come * (0.5 + 0.06 * Math.sin(t * 15)) - 0.08 * alerta, 0.45 * otea(t, f, 3) * calla * (salto ? 0 : 1) + 0.3 * alerta * Math.sin(t * 0.9), 0);
        orejas.forEach((o, j) => { const l = j ? 1 : -1, g = rato(t, f + j * 1.7, 2.6, 0.4) * (salto ? 0 : 1); o.rotation.set(-0.75 * Math.max(s, agacha) - 0.25 * come * (1 - alerta), 0, l * (0.05 * Math.sin(t * 0.9 + j) * (1 - alerta) - 0.35 * Math.sin(Math.PI * g) * calla - 0.1 * alerta)); });
        parpadea(ojos, t, f);
        return;
      }
      const u = rato(t, f, 7, 0.9), s = Math.sin(Math.PI * Math.min(1, (u % 0.5) * 2));
      obj.position.y = u ? s * 11 : 0;
      cuerpo.scale.set(1, 1 + (u ? 0.07 * s : 0.012 * Math.sin(t * 3 + f)), 1);
      cabeza.rotation.set(0.03 * Math.sin(t * 5) - 0.12 * (u ? s : 0), 0.45 * otea(t, f), 0);
      orejas.forEach((o, i) => { const l = i ? 1 : -1, g = rato(t, f + i * 1.7, 4.6, 0.5); o.rotation.set(0.3 * (u ? s : 0) - 0.05, 0, l * (0.05 * Math.sin(t * 0.9 + i) - 0.4 * Math.sin(Math.PI * g))); });
      parpadea(ojos, t, f);
    };
  },
  ardilla({ obj, pieza }) {
    const R = '#c9552c', P = '#e8793a', L = '#ffdca8';
    const cola = pieza(obj, [0, 8, -14], (m) => {
      const eje = [[0, 6, -12], [0, 12, -30], [0, 34, -40], [0, 60, -33], [0, 80, -30], [0, 91, -40], [0, 86, -50]], gordo = tabla([[0, 6], [0.16, 11], [0.4, 15], [0.66, 15.5], [0.85, 12], [0.94, 9.4], [0.985, 5], [1, 0.6]]);
      // Más clara por el lomo y en la punta.
      m.tubo(eje, gordo, (x, y, z) => mezclaColor(R, L, Math.max(0.62 * paso(8.4, 1, Math.abs(x)), 0.8 * paso(-46, -55, z))), { n: 26, tramos: 34, sx: 1.12 });
    });
    const cuerpo = pieza(obj, [0, 2, 0], (m) => {
      m.torno(suave([[0, 0], [17, 2], [21, 11], [19.5, 24], [14.5, 38], [10, 47], [0, 51]], 20), P, { z: -2, sz: 0.92, n: 28 });
      bola(m, L, 0, 25, 6, 13, 18, 12.4);
      for (const l of [-1, 1]) {
        bola(m, P, 15 * l, 11, 2, 9, 11.4, 13.4);
        bola(m, L, 12.6 * l, 3.2, 15, 6, 3.4, 10);
      }
    });
    const manos = pieza(cuerpo, [0, 34, 6], (m) => {
      for (const l of [-1, 1]) {
        m.tubo([[12.6 * l, 38, 5], [15.4 * l, 30, 13], [8.4 * l, 31, 20.5]], (t) => mezcla(5.2, 3.8, t), P, { n: 10, tramos: 12 });
        bola(m, L, 6.6 * l, 31.6, 21.6, 3.9, 3.6, 3.7);
      }
    });
    const bellota = pieza(manos, [0, 34, 23], (m) => {
      // La bellota, con su sombrerito.
      m.torno(suave([[0, 25.4], [1.4, 26.4], [5.6, 29.6], [6.8, 33.4], [6.4, 36.4], [0, 37]], 16), '#a9682f', { z: 23.6, n: 20 });
      m.torno(suave([[7.4, 35], [8, 36.6], [6.6, 39.8], [3, 41.6], [0, 42]], 14), '#6f402a', { z: 23.6, n: 20 }).cil(0.9, 0.8, 4, '#6f402a', { y: 43.4, z: 23.6, n: 7 });
    });
    const cabeza = pieza(cuerpo, [0, 46, 0], (m) => {
      const cara = enBola(0, 62, 4, 20, 17, 17.6);
      bola(m, P, 0, 62, 4, 20, 17, 17.6, { n: 28, k: 18 });
      for (const l of [-1, 1]) {
        oreja(m, l, 12.4, 74, 1, 16, 6.6, P, L, 0.2);
        bola(m, L, 9.4 * l, 55.6, 13.6, 9.4, 7.4, 8);
        rubor(m, 14.6 * l, 56.6, 20.2, 0.6 * l, 3);
      }
      bola(m, L, 0, 56, 19.4, 6.4, 5.4, 5.6);
      m.sin(() => { bola(m, TINTA, 0, 59.6, 24, 2.7, 2, 1.8, { n: 12, k: 8 }); m.bloque(3.6, 3.4, 1.2, '#ffffff', { y: 50.8, z: 23.2, r: 0.6 }); });
      for (const l of [-1, 1]) linea(m, [[0, 57.4, 25], [0, 54.2, 25], [2.2 * l, 52.9, 24.8], [4.6 * l, 53.4, 24]], 0.45);
      for (const x of [-4.4, 0, 4.4]) m.sin(() => m.tubo([[x, 70, cara(x, 70)], [x * 1.1, 76.4, cara(x * 1.1, 76.4)]], (t) => 0.4 + 0.9 * Math.sin(Math.PI * t), R, { n: 6, tramos: 6 }));
    });
    const ojos = pieza(cabeza, [0, 64.6, 16], (m) => { for (const l of [-1, 1]) ojo(m, 9.6 * l, 64.6, enBola(0, 62, 4, 20, 17, 17.6)(9.6, 64.6) - 0.4, 3.9, 0.5 * l); });
    // Cuando corre, la bellota va en la boca.
    const enBoca = pieza(cabeza, [0, 53, 26], (m) => { bola(m, '#a9682f', 0, 52, 28.6, 4.6, 5.4, 4.6, { n: 14, k: 10 }); m.sin(() => bola(m, '#6f402a', 0, 55.4, 28.6, 5.2, 2.6, 5.2, { n: 14, k: 8 })); });
    /** `corre`, de 0 a 1: en cuatro patas y con la cola atrás; `salto`: cada brinco; `come`: roe; `busca`: agachada, revuelve el suelo; `lleva`: la bellota. */
    return (t, f, { corre: c = 0, salto = 0, come, busca = 0, lleva = 1 } = {}) => {
      const r = rato(t, f, 6, 3.4), roe = come ?? paso(0, 0.12, r) * (1 - paso(0.88, 1, r)), i = salto ? Math.sin(2 * Math.PI * salto) : 0, s = salto ? Math.sin(Math.PI * salto) : 0, g = Math.max(c, busca);
      manos.rotation.x = -0.36 * roe - 0.05 * roe * Math.sin(t * 17) + 0.5 * g - 0.6 * s * c + 0.22 * busca * Math.sin(t * 15);
      bellota.scale.setScalar(Math.max(0.001, lleva * (1 - c)));
      enBoca.scale.setScalar(Math.max(0.001, lleva * c));
      cabeza.rotation.set(0.16 * roe + 0.03 * roe * Math.sin(t * 17) - 0.7 * c + 0.1 * busca, (1 - roe) * (1 - g) * 0.5 * otea(t, f), 0);
      cola.rotation.set(0.06 * Math.sin(t * 1.6 + f) - 0.85 * c - 0.3 * busca - 0.3 * i * c, 0, 0.07 * Math.sin(t * 1.1 + f) + 0.12 * busca * Math.sin(t * 6));
      cuerpo.position.y = 2 + 13 * g;
      const echa = 0.92 * g - 0.3 * i * c;
      cuerpo.rotation.x = echa;
      // La cola sigue a la grupa, que al echarse adelante sube.
      if (g) cola.position.set(0, cuerpo.position.y + 6 * Math.cos(echa) + 14 * Math.sin(echa), 6 * Math.sin(echa) - 14 * Math.cos(echa)); else cola.position.set(0, 8, -14);
      cuerpo.scale.set(1, 1 + 0.012 * Math.sin(t * 3 + f) + 0.1 * s * c, 1);
      parpadea(ojos, t, f);
    };
  },
  venado({ obj, pieza }) {
    const C = '#c0733c', L = '#ffe9c6', O = '#6a3f2c', A = '#a88258';
    const cuerpo = pieza(obj, [0, 30, -4], (m) => {
      // El tronco, de una pieza: pecho alto, lomo recto y grupa redonda.
      m.tubo([[0, 41, -31], [0, 42.5, -22], [0, 42, -8], [0, 42, 6], [0, 44, 13]], tabla([[0, 9.5], [0.22, 13], [0.55, 12], [0.85, 12.8], [1, 9.5]]), C, { n: 24, tramos: 24 });
      m.sin(() => m.tubo([[0, 37.6, -26], [0, 36.6, -8], [0, 38, 8]], tabla([[0, 6], [0.5, 9.4], [1, 9]]), L, { n: 18, tramos: 14 }));
      for (const l of [-1, 1]) {
        bola(m, C, 7.6 * l, 38, -25, 7.4, 11.4, 10);
        m.tubo([[7.8 * l, 38, 11], [7.6 * l, 20, 12], [7.6 * l, 6, 12.4]], (t) => mezcla(5, 2.7, t ** 0.6), C, { n: 12, tramos: 12 });
        m.tubo([[8.4 * l, 34, -27], [8 * l, 20, -31], [7.8 * l, 6, -28]], (t) => mezcla(6, 2.7, t ** 0.55), C, { n: 12, tramos: 12 });
        for (const z of [12.8, -27.6]) m.cil(3.9, 2.9, 6.4, O, { x: 7.7 * l, y: 3.2, z, n: 12 });
        for (const [x, y, z] of [[10.2, 48, -22], [11.4, 45, -13], [10.4, 49, -8], [11.2, 44.6, -1]]) m.sin(() => bola(m, L, x * l * 0.96, y, z, 1.4, 1.9, 1.9, { n: 10, k: 8 }));
      }
    });
    const cola = pieza(cuerpo, [0, 47, -39], (m) => { bola(m, C, 0, 47, -41, 3.6, 6.4, 3.4, { rx: 0.5 }); bola(m, '#ffffff', 0, 45.4, -43, 3.2, 6.6, 2.8, { rx: 0.5 }); });
    const { cuello, cabeza, orejas, ojos } = cuelloDeVenado(pieza, cuerpo);
    return (t, f) => {
      const u = rato(t, f, 14, 6), pace = paso(0, 0.22, u) * (1 - paso(0.8, 1, u));
      cuello.rotation.set(1.92 * pace, 0.1 * otea(t, f), 0);
      cabeza.rotation.set(-0.8 * pace + 0.05 * pace * Math.sin(t * 7), 0.55 * otea(t, f) * (1 - pace), 0);
      cola.rotation.z = 0.5 * Math.sin(t * 9) * (rato(t, f, 5, 0.9) ? 1 : 0);
      orejas.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.06 * Math.sin(t + i) + 0.34 * Math.sin(Math.PI * rato(t, f + i * 2.3, 5.2, 0.6))); });
      cuerpo.scale.y = 1 + 0.008 * Math.sin(t * 1.7 + f);
      parpadea(ojos, t, f);
    };
  },
  venada: (a) => venadita(a),
  cria: (a) => venadita(a, { cria: true }),
  buho({ obj, pieza }) {
    const P = '#9a5f3c', O = '#6d3c2a', L = '#ffe6bd';
    const cuerpo = pieza(obj, [0, 2, 0], (m) => {
      m.torno(suave([[0, 1], [15, 2], [25, 13], [28, 28], [25, 45], [18, 58], [0, 64]], 24), P, { sz: 0.82, n: 30 });
      bola(m, L, 0, 30, 8, 21.5, 27, 18.4);
      const pecho = enBola(0, 30, 8, 21.5, 27, 18.4);
      for (const [x, y] of [[-6, 40], [6, 40], [0, 34], [-9, 28.6], [9, 28.6], [-3.8, 22.6], [3.8, 22.6], [0, 16]]) m.sin(() => m.tubo([[x - 2.6, y + 1.5, pecho(x - 2.6, y + 1.5) + 0.1], [x, y - 1.1, pecho(x, y - 1.1) + 0.2], [x + 2.6, y + 1.5, pecho(x + 2.6, y + 1.5) + 0.1]], 0.72, '#b97b4c', { n: 6, tramos: 8 }));
      for (const l of [-1, 1]) for (const k of [-1, 0, 1]) m.tubo([[9 * l + k * 2.6, 3.4, 15], [9 * l + k * 3.6, 2.6, 21], [9 * l + k * 3.9, 0.6, 24]], (t) => mezcla(2.3, 1.4, t), '#f2a03c', { n: 8, tramos: 6 });
      hoja(m, 19, [[0, 7], [0.5, 8.6], [0.85, 7.4], [1, 3]], 3.6, O, { y: 17, z: -17, rx: -(Math.PI - 0.62) });
    });
    const alas = [-1, 1].map((l) => pieza(cuerpo, [24 * l, 48, 0], (m) => {
      m.en({ x: 25 * l, y: 51, z: -1, rz: (Math.PI + 0.02) * -l }, () => hoja(m, 42, [[0, 0], [0.1, 9], [0.4, 13.6], [0.75, 9.6], [1, 0]], 4.6, O, { ry: 1.5 * l, n: 20 }));
      for (const [k, y] of [[0, 30], [1, 23]]) m.sin(() => m.tubo([[28 * l, y + 3, 7.4], [29.6 * l, y, -0.6], [28 * l, y + 3, -8.4]], 0.9, '#a96b45', { n: 6, tramos: 10 }));
    }));
    const cabeza = pieza(cuerpo, [0, 56, 0], (m) => {
      const cara = enBola(0, 71, 2, 29, 21.5, 23);
      bola(m, P, 0, 71, 2, 29, 21.5, 23, { n: 32, k: 20 });
      for (const l of [-1, 1]) {
        m.en({ x: 19 * l, y: 84, z: 3, rz: -0.52 * l }, () => hoja(m, 17, [[0, 7.4], [0.35, 6], [0.8, 2.6], [1, 0]], 4.6, O));
        m.en({ x: 11.8 * l, y: 70.6, z: 17, ry: 0.34 * l }, () => {
          bola(m, L, 0, 0, 0, 13.4, 14, 7.6, { n: 26, k: 16 });
          m.sin(() => { bola(m, '#ffb63c', 0, 0.6, 5.4, 8.8, 9, 3.6, { n: 22, k: 14 }); });
        });
        m.sin(() => m.tubo([[5 * l, 85.6, cara(5, 85.6) + 0.8], [12 * l, 87.4, cara(12, 87.4) + 0.8], [19.4 * l, 85, cara(19.4, 85) + 0.8]], (t) => 1.2 + 1.2 * Math.sin(Math.PI * t), O, { n: 8, tramos: 12 }));
      }
      m.en({ y: 66.6, z: 25, rx: 0.5 }, () => m.torno([[0, -8.4], [1.6, -5.6], [3.6, -1], [3.4, 2], [0, 3.4]], '#f2a03c', { sz: 0.9, n: 14 }));
    });
    const ojos = pieza(cabeza, [0, 71.4, 24], (m) => {
      for (const l of [-1, 1]) m.sin(() => m.en({ x: 13.6 * l, y: 71.4, z: 25, ry: 0.34 * l }, () => {
        bola(m, TINTA, 0, 0, 0, 5.8, 6.4, 2, { n: 18, k: 12 });
        bola(m, '#ffffff', -1.8, 2.4, 1.6, 2.1, 2.4, 0.9, { n: 10, k: 8 });
      }));
    });
    const abiertas = alasAbiertas(pieza, cuerpo, [15, 47, -2], 1.15, [P, O, '#c98a5c']);
    return (t, f, { vuela = 0, frena = 0, bate } = {}) => {
      cabeza.rotation.set(-0.8 * vuela * (1 - frena), 1.05 * otea(t, f, 6) * (1 - vuela), 0.16 * otea(t, f + 5, 9) * (1 - vuela));
      const s = rato(t, f, 11, 1.2), k = Math.sin(Math.PI * s);
      alas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.34 * k; });
      recoge(alas, vuela);
      // Vuela sin prisa y casi sin batir: así no hace ruido.
      const golpe = aletea(abiertas, t, f, { vuela, frena, bate, ritmo: 7 });
      cuerpo.position.y = 2 + 2.4 * vuela * golpe;
      cuerpo.rotation.x = vuela * (0.95 - 1.15 * frena);
      cuerpo.scale.y = 1 + 0.012 * Math.sin(t * 1.4 + f);
      parpadea(ojos, t, f);
    };
  },
  gallina: (a) => corral(a, { cuerpo: '#fff0d4', ala: '#d98a4a', cola: ['#1b6a6c', '#23908a'], cuello: '#fff6e4', arco: 0 }),
  gallo: (a) => corral(a, { cuerpo: '#c1502c', ala: '#e39a3c', cola: ['#14505c', '#1f8a80'], cuello: '#f2b04a', arco: 1 }),
  zanate: (a) => corral(a, { cuerpo: '#26304a', ala: '#1b2238', cola: ['#1b2238', '#2b3a5e'], cuello: '#2c3a63', arco: 0, sin: true }),
  colibri({ obj, pieza }) {
    const V = '#12a585', O = '#0b6f74', A = '#1c86b4';
    const cuerpo = pieza(obj, [0, 50, 0], (m) => {
      // De la nuca a la rabadilla, inclinado: así se queda en el aire frente a la flor.
      m.tubo([[0, 24, -20], [0, 33, -12], [0, 46, -2], [0, 57, 5]], tabla([[0, 3.6], [0.3, 9.4], [0.65, 13], [1, 9.6]]), V, { n: 20, tramos: 18 });
      m.sin(() => m.tubo([[0, 32, -7], [0, 43, 3], [0, 52, 9.6]], tabla([[0, 4.6], [0.5, 10], [1, 8.4]]), '#eef6e6', { n: 18, tramos: 14 }));
      for (const [x, g, l] of [[0, 0, 25], [-3.4, 0.2, 22], [3.4, -0.2, 22]]) hoja(m, l, [[0, 2.4], [0.6, 4.2], [0.9, 3], [1, 0]], 1.5, x ? O : A, { x, y: 29, z: -16, rx: -(Math.PI - 0.62), rz: g });
    });
    const cabeza = pieza(cuerpo, [0, 60, 6], (m) => {
      bola(m, V, 0, 68, 9, 13, 12, 12.6, { n: 26, k: 18 });
      m.sin(() => bola(m, '#e8364f', 0, 61.4, 12.6, 9, 7.6, 8.4, { n: 20, k: 14 }));
      m.tubo([[0, 67, 19], [0, 66.4, 32], [0, 64.6, 46]], (t) => mezcla(2, 0.7, t), '#2a2340', { n: 9, tramos: 10 });
      for (const l of [-1, 1]) m.sin(() => bola(m, '#eef6e6', 10.2 * l, 72.6, 12.6, 2, 1.3, 1.6, { n: 10, k: 8 }));
    });
    const alas = [-1, 1].map((l) => pieza(cuerpo, [9 * l, 55, -3], (m) => {
      m.en({ x: 8 * l, y: 55, z: -3, rz: -1.35 * l }, () => { hoja(m, 40, [[0, 3], [0.25, 7.6], [0.6, 8.4], [0.88, 4.6], [1, 0]], 1.8, A, { ry: 0.5 * l, n: 16 }); hoja(m, 22, [[0, 3], [0.4, 6.6], [0.8, 5], [1, 0]], 2.6, V, { ry: 0.5 * l, z: 1 }); });
    }));
    const ojos = pieza(cabeza, [0, 69, 16], (m) => { for (const l of [-1, 1]) ojo(m, 8.6 * l, 69, enBola(0, 68, 9, 13, 12, 12.6)(8.6, 69) - 0.3, 3, 0.72 * l); });
    /** `avanza`, de 0 a 1: tendido hacia delante; `bebe`: con el pico en la flor, casi clavado en el aire. */
    return (t, f, { avanza = 0, bebe = 0 } = {}) => {
      const q = (1 - 0.8 * bebe) * (1 - avanza);
      obj.position.set(2.4 * q * Math.sin(t * 0.9 + f), 3 * q * Math.sin(t * 1.7 + f), 5 * q * Math.sin(t * 0.6 + f));
      alas.forEach((a, i) => { a.rotation.set(0, (i ? 1 : -1) * 0.2 * Math.cos(t * 41), (i ? 1 : -1) * 0.85 * Math.sin(t * 41)); });
      cuerpo.rotation.x = 0.06 * Math.sin(t * 1.7 + f) * q + 0.8 * avanza + 0.12 * bebe;
      cabeza.rotation.set(0.05 * Math.sin(t * 2.4) * (1 - bebe) - 0.6 * avanza + 0.12 * bebe, 0.16 * otea(t, f, 4) * q, 0);
      parpadea(ojos, t, f);
    };
  },
  torogoz({ obj, pieza }) {
    const V = '#1fae8b', T0 = '#25d3c8', C = '#e8873c', A = '#0f6f9c', N = '#1d2440';
    // Su percha: una rama seca, para que le cuelguen las raquetas.
    const percha = pieza(obj, [0, 0, 0], (m) => {
      m.tubo([[17, -2, -10], [16, 14, -9], [13, 27, -5], [3, 33.6, 0], [-14, 36, 3], [-26, 41, 4]], tabla([[0, 5.6], [0.4, 4.2], [0.8, 3.2], [1, 2.2]]), '#8a5b3c', { n: 10, tramos: 30 });
      m.tubo([[14.6, 22, -7], [21, 31, -6], [24, 38, -8]], (t) => mezcla(3, 1.4, t), '#8a5b3c', { n: 8, tramos: 8 });
      for (const [x, y, z, g] of [[-25, 42, 4, 0.9], [24, 39, -8, -0.7]]) hoja(m, 9, [[0, 0.8], [0.4, 3.4], [0.8, 2.2], [1, 0]], 1, '#6fae58', { x, y, z, rz: g });
    });
    const cuerpo = pieza(obj, [0, 38, 1], (m) => {
      m.tubo([[0, 40, -7], [0, 47, -3], [0, 58, 2], [0, 67, 5]], tabla([[0, 6], [0.3, 12.4], [0.65, 14], [1, 10.4]]), V, { n: 22, tramos: 18 });
      m.sin(() => m.tubo([[0, 43, -0.4], [0, 49, 4.6], [0, 58, 8.4], [0, 62, 9]], tabla([[0, 6], [0.4, 11], [0.8, 10.8], [1, 9]]), C, { n: 18, tramos: 12 }));
      m.sin(() => bola(m, N, 0, 60, 18.4, 2.2, 3, 1.6, { n: 12, k: 8 }));
      for (const l of [-1, 1]) {
        for (const k of [-1, 0, 1]) m.tubo([[5 * l + k * 1.6, 39.6, 3], [5 * l + k * 1.9, 38.8, 7], [5 * l + k * 2, 35.6, 8]], 1.2, '#5b5568', { n: 7, tramos: 6 });
      }
    });
    const recogidas = [-1, 1].map((l) => pieza(cuerpo, [11 * l, 62, 0], (m) => m.en({ x: 12.2 * l, y: 64, z: -1.6, rx: 0.36, rz: (Math.PI + 0.1) * -l }, () => hoja(m, 31, [[0, 3], [0.12, 6.4], [0.45, 9.4], [0.8, 6], [1, 0]], 3.6, A, { ry: 1.24 * l, n: 18 })))), abiertas = alasAbiertas(pieza, cuerpo, [10, 61, 0], 0.95, [A, V, T0]);
    const cola = pieza(cuerpo, [0, 43, -10], (m) => {
      hoja(m, 26, [[0, 5], [0.6, 5.4], [1, 3]], 2.4, A, { y: 44, z: -9, rx: -(Math.PI - 0.34) });
      for (const l of [-1, 1]) {
        m.tubo([[1.6 * l, 24, -16], [3.4 * l, 12, -20], [5.6 * l, 3, -22]], 0.7, N, { n: 6, tramos: 10 });
        m.en({ x: 5.4 * l, y: 5, z: -22, rz: (Math.PI - 0.16) * -l, rx: 0 }, () => { hoja(m, 14, [[0, 0.8], [0.4, 4.8], [0.75, 5], [1, 0]], 1.6, T0); m.sin(() => hoja(m, 6, [[0, 3], [0.5, 3.6], [1, 0]], 1.9, N, { y: 8.4 })); });
      }
    });
    const cabeza = pieza(cuerpo, [0, 66, 4], (m) => {
      const cara = enBola(0, 77, 6, 14.6, 13.4, 14.4);
      bola(m, V, 0, 77, 6, 14.6, 13.4, 14.4, { n: 28, k: 20 });
      for (const l of [-1, 1]) {
        // El antifaz negro y la ceja turquesa que lo remata.
        m.sin(() => m.tubo([[3 * l, 75.4, cara(3, 75.4) - 1.4], [9 * l, 76.4, cara(9, 76.4) - 1.6], [13.4 * l, 75, 6.4], [13.6 * l, 72.6, 1]], tabla([[0, 1.8], [0.4, 4.2], [0.75, 3], [1, 0.8]]), N, { n: 12, tramos: 14 }));
        m.sin(() => m.tubo([[2 * l, 84.6, cara(2, 84.6) - 0.5], [8 * l, 84.4, cara(8, 84.4) - 0.6], [12.6 * l, 81.4, 10], [14.4 * l, 78, 3]], tabla([[0, 1.2], [0.4, 2.4], [0.8, 1.8], [1, 0.6]]), T0, { n: 10, tramos: 14 }));
      }
      m.tubo([[0, 75, 18], [0, 74.4, 26], [0, 71.4, 33.4]], (t) => mezcla(3.6, 0.8, t ** 0.8), N, { n: 12, tramos: 10 });
    });
    const ojos = pieza(cabeza, [0, 77, 14], (m) => { for (const l of [-1, 1]) { m.sin(() => bola(m, '#f0a04a', 8.6 * l, 77.4, enBola(0, 77, 6, 14.6, 13.4, 14.4)(8.6, 77.4) + 1.6, 4.4, 4.9, 1.7, { ry: 0.66 * l, n: 16, k: 10 })); ojo(m, 9 * l, 77.4, enBola(0, 77, 6, 14.6, 13.4, 14.4)(8.6, 77.4) + 2.7, 3.3, 0.66 * l); } });
    /** `suelta`: sin su rama, que ya se posa en las del valle. */
    return (t, f, { vuela = 0, frena = 0, bate, suelta = 0, pica = 0 } = {}) => {
      percha.scale.setScalar(suelta ? 0.001 : 1);
      recoge(recogidas, vuela);
      const golpe = aletea(abiertas, t, f, { vuela, frena, bate }), baja = pica * (0.5 + 0.5 * Math.cos(t * 9));
      cuerpo.position.y = 38 - (suelta ? 35.4 : 0) + 2 * vuela * golpe;
      cuerpo.rotation.x = vuela * (1.05 - 1.2 * frena) + 0.75 * baja;
      cola.rotation.set(0.05 * Math.sin(t * 1.1) + 0.12 * vuela - 0.3 * baja, 0, (1 - vuela) * 0.42 * Math.sin(t * 2.3 + f) * (0.35 + 0.65 * paso(0, 0.2, rato(t, f, 8, 5)) * (1 - paso(0.8, 1, rato(t, f, 8, 5)))));
      cabeza.rotation.set(-0.85 * vuela * (1 - frena) + 0.2 * baja, 0.7 * otea(t, f, 4) * (1 - vuela) * (1 - pica), 0.1 * otea(t, f + 2, 6) * (1 - vuela));
      cuerpo.scale.y = 1 + 0.01 * Math.sin(t * 2.4 + f);
      parpadea(ojos, t, f);
    };
  },
  rana({ obj, pieza }) {
    const V = '#5fb648', O = '#3d8a3c', L = '#f3f3c8';
    const cuerpo = pieza(obj, [0, 6, -6], (m) => {
      m.tubo([[0, 18, -22], [0, 22, -14], [0, 30, 0], [0, 38, 8]], tabla([[0, 15], [0.3, 21], [0.7, 22], [1, 18]]), V, { n: 24, tramos: 18, sx: 1.12 });
      m.sin(() => m.tubo([[0, 18, -10], [0, 25, 4], [0, 33, 14]], tabla([[0, 11], [0.5, 18], [1, 14.6]]), L, { n: 20, tramos: 12, sx: 1.06 }));
      for (const l of [-1, 1]) {
        bola(m, V, 24 * l, 17, -10, 11, 15, 20, { rx: -0.25, ry: 0.3 * l });
        m.tubo([[27 * l, 8, -20], [30 * l, 4, -4], [31 * l, 3.4, 6]], (t) => mezcla(5.4, 4, t), V, { n: 10, tramos: 8 });
        m.tubo([[15 * l, 30, 10], [19 * l, 17, 17], [15 * l, 5, 21]], (t) => mezcla(6.4, 4, t), V, { n: 12, tramos: 10 });
        for (const [cx, cz, g] of [[31, 7, 0.4], [15, 22, 0.1]]) for (const k of [-1, 0, 1]) { const a = (g + k * 0.5) * l, x = cx * l + Math.sin(a) * 9, z = cz + Math.cos(a) * 9; m.tubo([[cx * l, 3, cz], [x, 2, z]], (t) => mezcla(2.6, 1.8, t), V, { n: 8, tramos: 4 }); bola(m, O, x, 2.2, z, 2.6, 2, 2.6, { n: 12, k: 8 }); }
      }
      for (const [x, y, z, k] of [[-9, 46, -10, 5], [8, 43.6, -16, 4], [0, 37, -27, 4.4], [15, 40, -4, 3.4]]) m.sin(() => bola(m, O, x, y, z, k, k * 0.5, k, { rx: -0.5, n: 14, k: 8 }));
    });
    const papada = pieza(cuerpo, [0, 38, 20], (m) => bola(m, L, 0, 38, 20, 17, 9.4, 11, { n: 24, k: 14 }));
    const cabeza = pieza(cuerpo, [0, 42, 6], (m) => {
      const cara = enBola(0, 53, 12, 28, 16.5, 21);
      bola(m, V, 0, 53, 12, 28, 16.5, 21, { n: 34, k: 20 });
      linea(m, Array.from({ length: 13 }, (_, i) => { const x = -23 + (i / 12) * 46, y = 48.6 + 4.6 * (x / 23) ** 2; return [x, y, cara(x, y) + 0.2]; }), 0.85, '#2c5a2c');
      for (const l of [-1, 1]) {
        bola(m, V, 15.6 * l, 68, 12, 10.6, 10.8, 10.4, { n: 22, k: 16 });
        rubor(m, 20 * l, 55.6, cara(20, 55.6) + 0.2, 0.7 * l, 3.8);
        m.sin(() => bola(m, O, 2.6 * l, 57.6, cara(2.6, 57.6), 0.9, 0.7, 0.6, { n: 8, k: 6 }));
      }
    });
    const ojos = pieza(cabeza, [0, 68.6, 20], (m) => { for (const l of [-1, 1]) { m.sin(() => bola(m, '#fffbe8', 16.4 * l, 68.6, 18.4, 7.8, 8.2, 5, { ry: 0.26 * l, n: 20, k: 14 })); ojo(m, 16.8 * l, 68.8, 22.2, 5.4, 0.26 * l); } });
    return (t, f, { salto = 0, calla = 0 } = {}) => {
      const u = rato(t, f, 6, 3) * (1 - calla), k = u ? 0.5 - 0.5 * Math.cos(u * 6.2832 * 3) : 0, s = salto ? Math.sin(Math.PI * salto) : 0, i = salto ? Math.sin(2 * Math.PI * salto) : 0;
      papada.scale.set(1 + 0.14 * k, 1 + 0.75 * k, 1 + 0.6 * k);
      cuerpo.rotation.x = -0.5 * i;
      cuerpo.scale.set(1 - 0.06 * s, 1 + 0.015 * Math.sin(t * 3.2 + f) - 0.05 * s, 1 + 0.24 * s);
      cabeza.rotation.set(-0.06 * k, 0.24 * otea(t, f, 7), 0);
      parpadea(ojos, t, f);
    };
  },
  cusuco({ obj, pieza }) {
    const G = '#b89a86', O = '#8a6a5c', P = '#e9bfa6';
    const cuerpo = pieza(obj, [0, 14, -8], (m) => {
      // El caparazón: dos escudos y las bandas de en medio, que se montan unas sobre otras.
      const eje = [[0, 24, -48], [0, 32, -40], [0, 38, -22], [0, 38, -2], [0, 35, 12], [0, 31, 20]], r = tabla([[0, 7], [0.14, 18], [0.4, 26], [0.66, 26], [0.86, 21], [1, 13]]);
      m.tubo(eje, (t) => r(t) + (t > 0.32 && t < 0.72 ? 1.5 * Math.abs(Math.sin(t * 62)) : 0), (_x, _y, z) => (z < 0 && z > -27 && Math.sin((z + 27) * 0.93) < -0.1 ? O : G), { n: 26, tramos: 64 });
      m.sin(() => bola(m, P, 0, 19, -12, 19, 12, 33));
    });
    const PATAS = [[-1, 8, 0], [1, 8, 0.5], [-1, -32, 0.5], [1, -32, 0]].map(([l, z, w]) => ({ l, del: z > 0, w, g: pieza(obj, [14 * l, 22, z + 1], (m) => {
      m.tubo([[14 * l, 22, z], [15.4 * l, 12, z + 2], [15.4 * l, 4, z + 4]], (t) => mezcla(7.4, 5, t), P, { n: 12, tramos: 8 });
      for (const k of [-1, 0, 1]) m.tubo([[15.4 * l + k * 2.8, 4, z + 6], [15.4 * l + k * 3.2, 1.6, z + 12]], (t) => mezcla(2.2, 0.9, t), '#fff1de', { n: 7, tramos: 4 });
    }) }));
    const cola = pieza(cuerpo, [0, 22, -46], (m) => m.tubo([[0, 24, -44], [0, 15, -62], [4, 9, -80], [12, 7, -94]], (t) => mezcla(7.4, 1.6, t) + 0.5 * Math.abs(Math.sin(t * 34)), (_x, _y, z) => (Math.sin(z * 0.86) > 0.3 ? O : G), { n: 14, tramos: 44 }));
    const cabeza = pieza(cuerpo, [0, 32, 18], (m) => {
      m.tubo([[0, 34, 18], [0, 34, 29], [0, 29, 42], [0, 25, 53]], tabla([[0, 11], [0.3, 14], [0.68, 8], [1, 4.6]]), P, { n: 22, tramos: 20 });
      m.sin(() => m.tubo([[0, 41, 19], [0, 43, 28], [0, 35.6, 41]], tabla([[0, 6], [0.4, 8.6], [1, 3]]), G, { n: 16, tramos: 12 }));
      m.sin(() => bola(m, '#d9746c', 0, 26.2, 56.8, 3, 2.5, 2, { n: 12, k: 8 }));
      for (const l of [-1, 1]) {
        m.en({ x: 6.4 * l, y: 44, z: 21, rz: -0.24 * l, rx: -0.16, ry: 0.3 * l }, () => { hoja(m, 20, [[0, 3], [0.4, 5.6], [0.8, 4.2], [1, 0]], 2.2, P); m.sin(() => hoja(m, 15, [[0, 1.6], [0.45, 3.4], [0.85, 2], [1, 0]], 0.9, '#f4a68c', { y: 2, z: 1.7 })); });
        rubor(m, 10.6 * l, 29.6, 36, 1.1 * l, 2.6);
        linea(m, [[1.4 * l, 21.6, 54.6], [4 * l, 22.4, 48], [6.4 * l, 25, 41]], 0.5);
      }
    });
    const ojos = pieza(cabeza, [0, 35, 36], (m) => { for (const l of [-1, 1]) ojo(m, 11.6 * l, 36.2, 35.4, 3.6, 0.92 * l); });
    /** `anda` y `zanco`, el paso; `zancada`, en sus medidas; `escarba`: con las manos; `huele`: con la nariz a ras, de lado a lado. */
    return (t, f, { anda = 0, zanco = 0, zancada = 30, escarba, huele = 0 } = {}) => {
      const u = rato(t, f, 8, 4), k = escarba ?? paso(0, 0.2, u) * (1 - paso(0.8, 1, u)), w = zanco * 2 * Math.PI;
      cabeza.rotation.set(0.34 * k + 0.12 * k * Math.sin(t * 11) + 0.3 * huele + 0.05 * huele * Math.sin(t * 13), 0.4 * otea(t, f) * (1 - k) * (1 - anda) * (1 - huele) + 0.32 * huele * Math.sin(t * 2.1), 0);
      cuerpo.position.y = 14 + 0.8 * anda * Math.abs(Math.sin(w));
      cuerpo.rotation.set(0.05 * k + 0.02 * k * Math.sin(t * 11), 0, 0.045 * anda * Math.sin(w));
      for (const { del, w: d, g } of PATAS) {
        const [a, alza] = pisada(zanco + d, 18, zancada), r = del && escarba ? k * Math.max(0, Math.sin(t * 11 + d * 2 * Math.PI)) : 0;
        g.rotation.x = a * anda - 0.6 * r + (del && escarba ? 0.25 * k : 0);
        g.scale.y = 1 - 0.26 * alza * anda - 0.1 * r;
      }
      cola.rotation.y = 0.24 * Math.sin(t * 1.3 + f) * (1 - 0.5 * anda) + 0.12 * anda * Math.sin(w);
      parpadea(ojos, t, f);
    };
  },
  abeja({ obj, pieza }) {
    const M = '#ffc23c', N = '#3a2430';
    const cuerpo = pieza(obj, [0, 50, 0], (m) => {
      m.tubo([[0, 45, -34], [0, 50, -20], [0, 52, 0], [0, 52, 12]], tabla([[0, 5], [0.3, 19], [0.68, 24], [1, 17]]), (_x, _y, z) => (Math.sin((z + 34) * 0.36) < -0.05 ? N : M), { n: 26, tramos: 60 });
      m.en({ y: 44, z: -37, rx: -Math.PI / 2 - 0.4 }, () => m.torno([[2.6, -3], [1.6, 2], [0, 7]], N, { n: 10 }));
      for (const l of [-1, 1]) for (const z of [-6, 3, 11]) m.tubo([[9 * l, 33, z], [12 * l, 26, z + 1], [10 * l, 21, z + 3]], 1.4, N, { n: 7, tramos: 6 });
    });
    const cabeza = pieza(cuerpo, [0, 53, 14], (m) => {
      const cara = enBola(0, 56, 24, 21, 19, 18);
      bola(m, M, 0, 56, 24, 21, 19, 18, { n: 30, k: 20 });
      for (const l of [-1, 1]) {
        m.tubo([[6 * l, 72, 26], [9 * l, 82, 30], [15 * l, 88, 35]], 1.3, N, { n: 7, tramos: 10 });
        bola(m, N, 15.4 * l, 88.4, 35.4, 3.2, 3.2, 3.2, { n: 12, k: 8 });
        rubor(m, 14.4 * l, 50, cara(14.4, 50) + 0.2, 0.8 * l, 3.6);
      }
      linea(m, [-5, -2.6, 0, 2.6, 5].map((x) => [x, 47.6 + 0.09 * x * x, cara(x, 47.6 + 0.09 * x * x) + 0.2]), 0.8);
    });
    const alas = [-1, 1].map((l) => pieza(cuerpo, [8 * l, 72, -2], (m) => {
      for (const [z, g, k] of [[-1, 0.5, 34], [-9, 0.15, 25]]) m.en({ x: 7 * l, y: 71, z, rz: -0.62 * l, rx: -g }, () => hoja(m, k, [[0, 2.4], [0.35, 8.6], [0.7, 10], [0.92, 6], [1, 0]], 1.3, '#e6f6fb', { ry: 0.9 * l, n: 14 }));
    }));
    const ojos = pieza(cabeza, [0, 58, 38], (m) => { for (const l of [-1, 1]) ojo(m, 9 * l, 58, enBola(0, 56, 24, 21, 19, 18)(9, 58) - 0.4, 4.4, 0.46 * l); });
    /** `suelta`: por dónde va lo dice su recorrido, y aquí solo zumba en el aire; `liba`: metida en la flor. */
    return (t, f, { suelta = 0, liba = 0 } = {}) => {
      // Va y viene de una flor a otra, en ochos.
      const a = t * 0.55 + f;
      if (suelta) {
        const q = 1 - liba;
        obj.position.set(9 * q * Math.sin(t * 3.1 + f), 8 * q * Math.sin(t * 4.3) + 2 * liba * Math.sin(t * 6), 0);
        obj.rotation.set(0.5 * liba, 0.25 * liba * Math.sin(t * 1.7), 0.16 * q * Math.sin(t * 3.1 + f + 1.5));
      } else {
        obj.position.set(58 * Math.sin(a), 9 * Math.sin(t * 1.3) + 16 * Math.cos(2 * a), 26 * Math.sin(2 * a));
        obj.rotation.set(0, Math.atan2(58 * Math.cos(a), 52 * Math.cos(2 * a) + 46), -0.1 * Math.cos(a));
      }
      alas.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.2 + 0.55 * Math.sin(t * 46)); });
      cabeza.rotation.y = 0.18 * otea(t, f, 3);
      parpadea(ojos, t, f);
    };
  },
  mariposa({ obj, pieza }) {
    const N = '#3a2430', C = '#ff9a3c', D = '#ffcf5a';
    const cuerpo = pieza(obj, [0, 40, 0], (m) => {
      m.tubo([[0, 22, -10], [0, 34, -5], [0, 47, 0], [0, 54, 3]], tabla([[0, 1.6], [0.35, 3.8], [0.75, 5.4], [1, 4.4]]), N, { n: 14, tramos: 16 });
      bola(m, N, 0, 60, 6, 8, 7.6, 7.6, { n: 22, k: 16 });
      for (const l of [-1, 1]) {
        m.tubo([[2.6 * l, 66, 8], [6 * l, 76, 11], [12 * l, 82, 12]], 0.8, N, { n: 6, tramos: 10 });
        bola(m, D, 12.4 * l, 82.4, 12, 1.9, 1.9, 1.9, { n: 10, k: 8 });
        m.sin(() => { bola(m, '#fffdf4', 3.4 * l, 61, 12.2, 2.9, 3.4, 1.4, { ry: 0.36 * l, n: 14, k: 10 }); bola(m, TINTA, 3.6 * l, 60.8, 13.4, 1.7, 2.1, 0.8, { ry: 0.36 * l, n: 12, k: 8 }); });
      }
    });
    // Cada ala: el borde oscuro, el naranja de dentro y sus lunares, por las dos caras.
    const ala = (m, l, y, giro, largo, w, color) => m.en({ x: 2 * l, y, z: 0, rz: -giro * l }, () => {
      hoja(m, largo, w, 1.5, N, { n: 18 });
      for (const c of [-1, 1]) m.sin(() => {
        hoja(m, largo * 0.8, w.map(([a, b]) => [a, b * 0.76]), 0.9, color, { y: largo * 0.07, z: 1.1 * c, n: 16 });
        for (const [a, b] of [[-0.42, 0.88], [0, 0.94], [0.42, 0.88]]) bola(m, '#fff6e0', a * largo * 0.62, largo * b, 1.4 * c, 1.5, 1.5, 0.6, { n: 8, k: 6 });
      });
    });
    const alas = [-1, 1].map((l) => pieza(cuerpo, [2 * l, 46, 0], (m) => {
      ala(m, l, 48, 0.98, 46, [[0, 2], [0.25, 9], [0.6, 17], [0.86, 17], [0.97, 9], [1, 0]], C);
      ala(m, l, 42, 2.12, 33, [[0, 2], [0.3, 9], [0.65, 14.6], [0.88, 12.6], [0.98, 6], [1, 0]], D);
    }));
    /** `suelta`: por dónde va lo dice su recorrido, y aquí solo da tumbos; `posada`, de 0 a 1. */
    return (t, f, { suelta = 0, posada = 0 } = {}) => {
      const a = t * 0.38 + f, r = rato(t, f, 12, 5), posa = suelta ? posada : paso(0, 0.1, r) * (1 - paso(0.9, 1, r)), v = 1 - posa, ancho = suelta ? 0 : v;
      obj.position.set(46 * Math.sin(a) * ancho + suelta * 14 * v * Math.sin(t * 2.6 + f), (18 * (1 - suelta) + 10 * Math.sin(t * 2.1) + 8 * Math.sin(t * 3.7) + 14 * suelta * Math.sin(t * 5.3)) * v, 24 * Math.sin(2 * a) * ancho);
      obj.rotation.set(-0.3 * posa, 0.5 * Math.cos(a) * ancho, 0.12 * Math.sin(t * 1.4) * v + suelta * 0.2 * v * Math.sin(t * 2.6 + f + 1.5));
      const w = posa > 0.5 ? 0.62 + 0.5 * Math.sin(t * 1.8) : 0.45 + 0.75 * Math.sin(t * 11);
      alas.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * w; });
    };
  },
  bandada({ obj, pieza }) {
    const V = '#6fbf3f', O = '#2f8f4c', L = '#e4f08c', AZUL = '#2f7fe0', CLARO = '#7cc0ff'; // las plumas largas, azules: sobre la copa de un árbol, es lo que se les ve
    const uno = (g, x, y, z, k) => {
      const cuerpo = pieza(g, [0, 0, 0], (m) => {
        m.tubo([[0, -1, -20], [0, 1, -9], [0, 2, 3], [0, 5, 11]], tabla([[0, 3], [0.35, 8.4], [0.7, 9.6], [1, 7]]), V, { n: 18, tramos: 16 });
        m.sin(() => m.tubo([[0, -2, -8], [0, -1.4, 2], [0, 2, 10]], tabla([[0, 4], [0.5, 8.2], [1, 6.4]]), L, { n: 14, tramos: 10 }));
        for (const [a, l] of [[0, 25], [-0.16, 20], [0.16, 20]]) hoja(m, l, [[0, 2.4], [0.5, 3], [1, 0]], 1.2, (_x, y) => (y > l * 0.45 ? AZUL : a ? V : O), { y: 0, z: -17, rx: -1.62, rz: a, n: 16 });
      });
      const cabeza = pieza(cuerpo, [0, 7, 10], (m) => {
        const cara = enBola(0, 11, 14, 9, 8.4, 9);
        bola(m, V, 0, 11, 14, 9, 8.4, 9, { n: 24, k: 16 });
        m.sin(() => bola(m, '#f2792f', 0, 15.6, 18.6, 5, 3, 3.4, { rx: 0.7, n: 14, k: 10 }));
        m.en({ y: 10.6, z: 22, rx: 1.9 }, () => m.torno([[0, -2], [2.8, -1.4], [3, 1], [1.6, 4.4], [0, 6.4]], '#ffd58a', { n: 12 }));
        for (const l of [-1, 1]) { m.sin(() => bola(m, '#fffdf4', 6 * l, 12.4, cara(6, 12.4) - 0.1, 2.5, 2.8, 1.1, { ry: 0.7 * l, n: 14, k: 10 })); ojo(m, 6.2 * l, 12.4, cara(6, 12.4) + 0.5, 1.6, 0.7 * l); }
      });
      const alas = [-1, 1].map((l) => pieza(cuerpo, [6 * l, 5, 2], (m) => m.en({ x: 5 * l, y: 5, z: 1, rz: -1.5 * l }, () => {
        hoja(m, 31, [[0, 5], [0.3, 7.6], [0.65, 6.4], [0.9, 3], [1, 0]], 1.6, (x, y) => (y > 17 + 0.5 * Math.abs(x) ? AZUL : y > 14 ? CLARO : O), { ry: Math.PI / 2 * l, n: 16 });
        m.sin(() => hoja(m, 17, [[0, 4], [0.4, 5.4], [0.8, 3.6], [1, 0]], 2, V, { ry: Math.PI / 2 * l, y: 1, z: 0.6 }));
      })));
      alas.forEach((o) => { o.rotation.order = 'ZYX'; });
      // Las patitas, para cuando se posan.
      const pies = pieza(cuerpo, [0, -5, 1], (m) => { for (const l of [-1, 1]) for (const a of [-0.45, 0.45]) m.tubo([[3.6 * l, -4, 1], [3.6 * l, -8.6, 2], [3.6 * l + Math.sin(a) * 4, -9.6, 2 + Math.cos(a) * 4]], 0.9, '#8a7468', { n: 6, tramos: 5 }); });
      return { cuerpo, cabeza, alas, pies, x, y, z, k };
    };
    const tres = [[0, 78, 0, 1.25], [-52, 62, -34, 1.05], [40, 52, -44, 1.05]].map(([x, y, z, k]) => uno(obj, x, y, z, k));
    /** Uno de los tres, donde diga su recorrido (rutas.js), en metros del valle; `talla`: metros por unidad. */
    const suelto = ({ cuerpo, cabeza, alas, pies, k }, q, t, i, talla) => {
      cuerpo.scale.setScalar(q.fuera ? 0.001 : k);
      if (q.fuera) return;
      const v = q.vuela, quieto = 1 - v, plana = 1 - q.bate, golpe = Math.sin(t * 11 + i * 1.7), come = q.hace === 'come' ? q.k * quieto : 0, u = rato(t, i * 1.3, 3.1, 1.9), pica = come * (u ? paso(0, 0.2, u) * (1 - paso(0.8, 1, u)) * (0.7 + 0.3 * Math.cos(t * 12)) : 0);
      const aire = q.salto ? Math.sin(Math.PI * q.salto) : 0, para = mezcla(-0.62, -0.16, come) * quieto + 0.75 * pica - 0.7 * q.frena * v;
      // Posado se endereza y apoya la panza en las patitas; al comer se agacha.
      cuerpo.position.set(q.x / talla, (q.y + 0.3 * k * (quieto + 1.4 * q.frena * v) + 0.05 * v * -golpe * q.bate) / talla, q.z / talla);
      cuerpo.rotation.set(q.rx + para, q.ry, q.rz, 'YXZ');
      cabeza.rotation.set(-para * 0.8 + 1.1 * pica - 0.2 * q.rx, 0.75 * otea(t, i * 2.1, 2.6) * quieto * (1 - come), 0.3 * otea(t, i * 3.3 + 1, 3.7) * quieto);
      pies.scale.setScalar(Math.max(0.001, quieto));
      alas.forEach((o, j) => {
        const l = j ? 1 : -1, abre = Math.max(v, 0.3 * aire);
        // Recogida va hacia atrás, de canto y pegada al lomo.
        o.quaternion.setFromEuler(GIRO.set(-1.2 * (1 - abre), 1.42 * l * (1 - abre), l * abre * (mezcla(0.95 * golpe, 0.2, plana) + 0.1), 'ZYX')).premultiply(BAJA.setFromAxisAngle(EJE_X, -0.2 * (1 - abre)));
      });
    };
    return (t, f, { aves, talla = 1 } = {}) => {
      if (aves) { tres.forEach((q, i) => suelto(q, aves[i], t, i, talla)); return; }
      // En círculo sobre el claro, inclinados hacia adentro.
      const a = -t * 0.42 - f;
      tres.forEach(({ cuerpo, alas, pies, x, y, z, k }, i) => {
        pies.scale.setScalar(0.001);
        const b = a + i * 0.42, R = 96 + (i - 1) * 16;
        cuerpo.position.set(Math.cos(b) * R + x * 0.1, y + 7 * Math.sin(t * 1.1 + i * 2), Math.sin(b) * R * 0.62 + z * 0.1);
        cuerpo.scale.setScalar(k);
        cuerpo.rotation.set(0, Math.atan2(Math.sin(b) * R, -Math.cos(b) * R * 0.62), 0.24, 'YXZ');
        const plana = paso(0.2, 0.6, Math.sin(t * 0.7 + i * 1.9)), w = mezcla(0.75 * Math.sin(t * 10 + i * 1.7), 0.16, plana);
        alas.forEach((o, j) => { o.rotation.z = (j ? 1 : -1) * w; });
      });
    };
  },
  garrobo({ obj, pieza }) {
    const V = '#7fa24a', O = '#55732f', L = '#dfe3a4';
    const cuerpo = pieza(obj, [0, 20, 0], (m) => {
      m.tubo([[0, 13, -34], [0, 17, -16], [0, 24, 6], [0, 33, 18], [0, 40, 24]], tabla([[0, 9], [0.3, 15.4], [0.62, 15], [0.85, 10.6], [1, 10]]), (_x, _y, z) => (Math.sin(z * 0.42) > 0.66 && z < 16 ? O : V), { n: 22, tramos: 50 });
      m.sin(() => m.tubo([[0, 13, -10], [0, 20, 9], [0, 31, 22]], tabla([[0, 9], [0.5, 12.4], [1, 9]]), L, { n: 16, tramos: 12 }));
      // La cresta de espinas, de la nuca a la cola.
      for (let i = 0; i < 12; i++) { const q = i / 11, z = mezcla(20, -36, q), y = mezcla(50, 20, q ** 0.72), h = 8 * (1 - q * 0.6); m.en({ y: y - 3 + (z > 0 ? 0 : 3.4 * (1 - q)), z: z - 7 * (1 - q), rx: -0.7 }, () => m.torno([[2, -3], [1.6, h * 0.4], [0, h]], O, { sx: 0.7, n: 8 })); }
    });
    const PATAS = [[-1, 1, 0], [1, 1, 0.5], [-1, 0, 0.5], [1, 0, 0]].map(([l, del, w]) => ({ l, w, g: pieza(cuerpo, del ? [11 * l, 21, 9] : [12 * l, 15, -25], (m) => {
      if (del) m.tubo([[11 * l, 22, 8], [23 * l, 18, 10], [24 * l, 4, 15]], (t) => mezcla(5.4, 3.4, t), V, { n: 12, tramos: 12 });
      else m.tubo([[12 * l, 15, -26], [26 * l, 16, -22], [27 * l, 4, -28]], (t) => mezcla(6.6, 3.6, t), V, { n: 12, tramos: 12 });
      const [cx, cz] = del ? [24, 15] : [27, -28];
      for (const k of [-1, 0, 1]) { const a = (0.35 + k * 0.5) * l; m.tubo([[cx * l, 2.6, cz], [cx * l + Math.sin(a) * 8.6, 1.4, cz + Math.cos(a) * 8.6]], (t) => mezcla(2.4, 1, t), O, { n: 7, tramos: 4 }); }
    }) }));
    const cola = pieza(cuerpo, [0, 14, -34], (m) => m.tubo([[0, 13.4, -30], [2, 9, -52], [14, 6, -72], [34, 4, -82], [54, 3.6, -78]], (t) => mezcla(9.4, 1.4, t ** 0.8), (_x, _y, _z, i) => (Math.floor(i / 75) % 2 ? O : V), { n: 14, tramos: 60 }));
    const cabeza = pieza(cuerpo, [0, 40, 22], (m) => {
      const cara = enBola(0, 47, 31, 13.4, 11.6, 17);
      bola(m, V, 0, 47, 31, 13.4, 11.6, 17, { n: 28, k: 18 });
      m.sin(() => bola(m, L, 0, 40.6, 31, 10.6, 7, 13.6, { n: 20, k: 12 }));
      for (const l of [-1, 1]) {
        bola(m, L, 11.4 * l, 42.6, 25, 3.2, 3.8, 3.8, { n: 14, k: 10 });
        linea(m, [[0, 43, 47.4], [5 * l, 43, 45], [9.6 * l, 43.6, 39], [12 * l, 46, 33]], 0.5, O);
        m.sin(() => bola(m, O, 2.6 * l, 49.6, cara(2.6, 49.6), 0.8, 0.6, 0.5, { n: 8, k: 6 }));
        rubor(m, 10.4 * l, 44.6, cara(10.4, 44.6) + 0.4, 1.0 * l, 2.4);
      }
    });
    const ojos = pieza(cabeza, [0, 52, 38], (m) => { for (const l of [-1, 1]) { m.sin(() => bola(m, '#ffd45e', 8.8 * l, 52, 39.6, 3.9, 4.3, 2, { ry: 0.74 * l, n: 14, k: 10 })); ojo(m, 9.3 * l, 52, 40.6, 2.8, 0.74 * l); } });
    return (t, f, { anda = 0, zanco = 0, zancada = 34 } = {}) => {
      // Toma el sol: a ratos sube y baja la cabeza, como hacen ellos.
      const u = rato(t, f, 9, 2.4) * (anda > 0.02 ? 0 : 1), w = zanco * 2 * Math.PI;
      cabeza.rotation.set(u ? 0.26 * Math.sin(u * 6.2832 * 3) : 0, 0.35 * otea(t, f, 7) * (u ? 0.2 : 1) * (1 - anda) - 0.16 * anda * Math.sin(w), 0);
      // Corre culebreando: el cuerpo va para un lado y la cola para el otro.
      cuerpo.rotation.y = 0.13 * anda * Math.sin(w);
      cola.rotation.y = 0.12 * Math.sin(t * 0.8 + f) * (1 - anda) - 0.4 * anda * Math.sin(w - 0.8);
      for (const { l, w: d, g } of PATAS) {
        const p = zanco + d - Math.floor(zanco + d), s = p < 0.5 ? 1 - 4 * p : -Math.cos((p - 0.5) * 2 * Math.PI);
        g.rotation.set(0, -l * anda * Math.asin(Math.min(0.9, zancada / 4 / 13.5) * s), l * 0.42 * anda * (p < 0.5 ? 0 : Math.sin((p - 0.5) * 2 * Math.PI)));
      }
      cuerpo.scale.y = 1 + 0.01 * Math.sin(t * 1.6 + f);
      parpadea(ojos, t, f);
    };
  },
};

/** Un animal listo: `obj` va a la escena, `anima(t)` lo mueve. `alto`, en metros; `pelo`, los tonos que cambian de uno a otro: { antes: ahora }. */
export function animal(cual, { alto = 1.6, fase = 0, pelo } = {}) {
  const a = armazon(), anima = HACER[cual](a), obj = new T.Group();
  a.cierra();
  if (pelo) {
    const c = a.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color).geometry.attributes.color, de = Object.entries(pelo).map((l) => l.map((x) => new T.Color(x)));
    for (let i = 0; i < c.count; i++) for (const [q, n] of de) if (Math.abs(c.getX(i) - q.r) + Math.abs(c.getY(i) - q.g) + Math.abs(c.getZ(i) - q.b) < 0.004) { c.setXYZ(i, n.r, n.g, n.b); break; }
  }
  obj.add(a.obj);
  obj.scale.setScalar(alto / 100);
  anima(0, fase);
  return { obj, cual, alto, anima: (t, extra) => anima(t, fase, extra) };
}
export const ANIMALES = Object.keys(HACER);
/** (851) Las piezas con que otro mapa arma los suyos: `fuente/<mapa>/animales.js` los suma a `HACER`. */
export const DE_ANIMAL = { bola, suave, enBola, ojo, rubor, linea, parpadea, otea, rato, aletea, recoge, pisada };
