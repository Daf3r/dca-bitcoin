// (575) Tu casa por dentro: la pared de tablas con su ventana en arco (por ahí se ve la montaña de verdad), el estante de los recuerdos y lo que la sala gana en
// cada campamento. No entra en la app: `sala.json` le saca una foto por campamento, a lo ancho (el monitor) y a lo alto (el teléfono), con la ventana
// transparente. Los recuerdos van aparte (recuerdos.js). Las medidas son las de un oso de 100.
import * as T from 'three';
import { PLANOS } from '../../app/static/casa-planos.js';
import { brillo, halos } from './camino.js';
import { farol, libros, maceta, mesita, planta } from './cuartos.js';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin, abs } = Math;
const ORO = '#ffc24a', ORO2 = '#e79a2c', CREMA = '#fff4de', TEAL = '#1d7f80', ROJO = '#d8482f', ROJO2 = '#a5341f', MAD = '#a9683a', MAD2 = '#7a4628', MAD3 = '#c98e59', HIERRO = '#2b3f4c';
const forma = (l) => new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)));
const Z = -62;
const FONDO = 36, FILAS = 4, TABLA = 10;

function pared(m, V, suelo) {
  const CX = (V.a + V.b) / 2, R = (V.b - V.a) / 2, az = semilla(17), w = 20.5, tonos = ['#5f9a91', '#578f87', '#66a298', '#5b958c'];
  const arco = (x, mas = 0) => V.y1 + (V.alto - V.y1 + mas) * Math.max(0, 1 - (abs(x - CX) / (R + mas)) ** 2.7) ** (1 / 2.7);
  const hueco = (mas, n = 44) => [[V.a - mas, V.y0 - mas], [V.b + mas, V.y0 - mas], ...Array.from({ length: n + 1 }, (_, i) => { const x = CX + cos((i / n) * PI) * (R + mas); return [x, arco(x, mas)]; })];
  const Y0 = suelo - 90, Y1 = V.alto + 170;
  // Las tablas de la pared: las que tocan la ventana van en dos partes.
  for (let i = -24; i < 24; i++) {
    const x0 = i * w, x1 = x0 + w - 0.9, c = tonos[(az() * 4) | 0], tapa = (x, q, y0, y1) => m.placa(forma([[x, y0], [q, y0], [q, y1], [x, y1]]), 5, c, { z: Z - 5, bisel: 0.5 });
    if (x1 <= V.a || x0 >= V.b) { tapa(x0, x1, Y0, Y1); continue; }
    tapa(x0, x1, Y0, V.y0);
    const p = Array.from({ length: 7 }, (_, k) => { const q = x0 + ((x1 - x0) * k) / 6; return [q, q <= V.a || q >= V.b ? V.y0 : arco(q)]; });
    m.placa(forma([...p, [x1, Y1], [x0, Y1]]), 5, c, { z: Z - 5, bisel: 0.4 });
  }
  m.bloque(V.b - V.a + 60, 120, 1.6, tonos[1], { x: CX, y: V.alto + 63, z: Z - 6.4, r: 0.4 }); // detrás de las juntas, encima del arco
  const aro = (a, b, z, d, c) => { const f = forma(hueco(a)); f.holes.push(new T.Path(hueco(b).map(([x, y]) => new T.Vector2(x, y)))); m.placa(f, d, c, { z, bisel: 0.7, curva: 4 }); };
  aro(10, 0, Z - 2, 9, MAD2);
  aro(5, -1.6, Z + 1, 9, MAD3);
  // Un solo parteluz en cruz, fino: la montaña es lo que se mira.
  m.bloque(3.4, arco(CX) - V.y0, 5, MAD2, { x: CX, y: (arco(CX) + V.y0) / 2, z: Z + 2, r: 1 }).bloque(1.4, arco(CX) - V.y0, 2, MAD3, { x: CX, y: (arco(CX) + V.y0) / 2, z: Z + 4.8, r: 0.5 });
  m.bloque(R * 2 - 1, 3.4, 5, MAD2, { x: CX, y: V.y1 - 4, z: Z + 2, r: 1 });
  m.bloque(R * 2 + 34, 6, 26, MAD3, { x: CX, y: V.y0 - 3, z: Z + 12, r: 1.6 }).bloque(R * 2 + 26, 6, 12, MAD2, { x: CX, y: V.y0 - 9, z: Z + 6, r: 1.4 });
  // El rodapié y el suelo.
  m.bloque(1000, 13, 6, MAD2, { y: suelo + 7, z: Z + 3, r: 1.6 });
  m.bloque(1040, 2, 700, '#7a431f', { y: suelo - 5.2, z: Z + 350, r: 0.4 });
  for (let k = 0; k < 26; k++) for (let j = 0; j < 8; j++) m.bloque(129.4, 2, 21.4, ['#a86f42', '#9d6539', '#b0774a', '#a46b3f'][(az() * 4) | 0], { x: -520 + j * 130 + (k % 2) * 62, y: suelo - 1, z: Z + 8 + k * 22, r: 0.5 });
}

/** El techo de tablas con sus vigas, hacia quien mira. Va aparte: no hace sombra, que taparía el sol de la foto. */
function techo(V) {
  const m = new Modelo(), y = V.alto + 58, az = semilla(5);
  for (let i = -26; i < 26; i++) m.bloque(19.6, 4, 560, ['#8f5530', '#85492a', '#985b35'][(az() * 3) | 0], { x: i * 20 + 10, y: y + 9, z: Z + 280, r: 0.6 });
  m.bloque(1040, 2, 560, '#6d3a20', { y: y + 12, z: Z + 280, r: 0.4 });
  for (const x of [-420, -252, -84, 84, 252, 420]) m.bloque(15, 14, 560, MAD2, { x, y, z: Z + 280, r: 2.4 });
  m.bloque(1000, 17, 26, MAD2, { y: V.alto + 42, z: Z + 12, r: 2.6 }).bloque(1000, 2.4, 1.4, MAD3, { y: V.alto + 35, z: Z + 25.4, r: 0.6 });
  const g = new T.Mesh(m.geometria(), mate());
  g.receiveShadow = false;
  return g;
}

/** El estante: cuatro tablas abiertas, sin divisiones, con su canto ancho para la cifra de cada meta. Al fondo, más oscuro, para que los recuerdos resalten. */
function mueble(m, E, suelo) {
  const w = E.b - E.a, x = (E.a + E.b) / 2, alto = E.y0 + FILAS * E.paso, zf = Z + FONDO / 2 + 1;
  m.bloque(w - 6, alto - suelo, 3, '#80502f', { x, y: (alto + suelo) / 2, z: Z + 2, r: 0.5 });
  for (let i = 0; i < 12; i++) m.bloque(1, alto - E.y0, 0.6, '#6d4226', { x: E.a + ((i + 0.5) * w) / 12, y: (alto + E.y0) / 2, z: Z + 3.6, r: 0.2 });
  for (const s of [-1, 1]) m.bloque(6.4, alto - suelo + 4, FONDO, MAD, { x: x + s * (w / 2 - 3.2), y: (alto + suelo) / 2, z: zf, r: 1.4 }).bloque(3, alto - suelo - 16, 1.4, MAD3, { x: x + s * (w / 2 - 3.2), y: (alto + suelo) / 2, z: zf + FONDO / 2 + 0.4, r: 0.6 });
  for (let f = 0; f <= FILAS; f++) {
    const y = E.y0 + f * E.paso;
    m.bloque(w - 8, 4, FONDO - 2, MAD3, { x, y: y - 2, z: zf, r: 0.8 });
    if (f < FILAS) m.bloque(w - 9, TABLA, 4, MAD2, { x, y: y - TABLA / 2, z: zf + FONDO / 2 - 0.4, r: 1.2 }).bloque(w - 12, 0.9, 1, ORO2, { x, y: y - 1.6, z: zf + FONDO / 2 + 1.6, r: 0.3 });
  }
  // La cornisa y, abajo, sus dos puertas.
  m.bloque(w + 10, 7, FONDO + 7, MAD2, { x, y: alto + 2.4, z: zf + 1, r: 2 }).bloque(w + 4, 4, FONDO + 3, MAD3, { x, y: alto - 2.6, z: zf + 1, r: 1.2 });
  const h = E.y0 - TABLA - suelo;
  if (h > 14) for (const s of [-1, 1]) {
    const cx = x + (s * (w - 12)) / 4;
    m.bloque((w - 16) / 2, h - 2, 4, MAD, { x: cx, y: suelo + h / 2, z: zf + FONDO / 2 - 1.4, r: 1.2 }).bloque((w - 16) / 2 - 14, h - 11, 2, MAD2, { x: cx, y: suelo + h / 2, z: zf + FONDO / 2 + 0.6, r: 0.9 }).esfera(2.4, ORO, { x: x + s * 7, y: suelo + h / 2, z: zf + FONDO / 2 + 3, n: 18 });
  } else m.bloque(w - 8, h, FONDO - 4, MAD, { x, y: suelo + h / 2, z: zf, r: 1 });
}

function alfombra(m, x, y, rx, rz) {
  m.en({ x, y, z: 52, sx: rx / 104, sz: rz / 104 }, () => m.torno([[0, 0], [104, 0], [105, 0.8], [104, 1.7], [0, 1.7]], ORO, { n: 72 }).torno([[0, 1.7], [97, 1.7], [97.4, 2.2], [97, 2.6], [0, 2.6]], TEAL, { n: 72 }).torno([[74, 2.4], [76, 3.6], [80, 3.6], [82, 2.4]], CREMA, { n: 72 }).torno([[40, 2.4], [42, 3.4], [46, 3.4], [48, 2.4]], ORO, { n: 60 }));
  for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2; m.bloque(2.6, 1.2, 7, CREMA, { x: x + cos(a) * (rx + 3), y: y + 0.8, z: 52 + sin(a) * (rz + 2), ry: PI / 2 - a, r: 0.4 }); }
}
/** El sillón de la ventana, ancho y blando, con una manta en el brazo. */
function sillon(m) {
  const C = ROJO, C2 = ROJO2;
  for (const x of [-34, 34]) for (const z of [-20, 20]) m.cil(3.4, 2.4, 9, MAD2, { x, y: 4.5, z, n: 16 });
  m.bloque(86, 20, 56, C2, { y: 18, r: 8 }).bloque(62, 15, 52, C, { y: 31, z: 6, r: 7 });
  m.en({ y: 55, z: -21, rx: -0.14 }, () => m.bloque(78, 62, 18, C, { r: 9 }).bloque(60, 44, 6, '#e2593e', { y: -1, z: 8, r: 3 }));
  for (const s of [-1, 1]) m.bloque(17, 34, 56, C, { x: s * 40, y: 33, z: 2, r: 8 }).cil(9.6, 9.6, 54, '#e2593e', { x: s * 40, y: 47, z: 2, rx: PI / 2, n: 34 }).esfera(3, ORO, { x: s * 40, y: 47, z: 29.4, sz: 0.5, n: 20 });
  for (const x of [-13, 13]) for (const y of [48, 66]) m.esfera(1.8, C2, { x, y, z: -9.6 + (66 - y) * -0.14, n: 12 });
}
/** La estufa de hierro, con el fuego tras el vidrio y su chimenea por la pared. */
function estufa(m, v, h, x, z) {
  m.bloque(56, 4, 50, '#7b7874', { x, y: 2, z, r: 1.4 });
  m.en({ x, y: 4, z }, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.torno([[0, 0], [3.4, 0], [2.4, 6], [3.6, 11], [0, 11]], HIERRO, { x: a * 15, z: b * 11, n: 16 });
    m.bloque(42, 38, 34, HIERRO, { y: 29, r: 4 }).bloque(47, 4.4, 38, '#374f5e', { y: 49, r: 1.8 }).bloque(45, 3.6, 36, '#374f5e', { y: 11.4, r: 1.4 });
    m.bloque(31, 25, 3, '#1d2c35', { y: 29.6, z: 16.8, r: 2 }).cil(1.7, 1.7, 5, ORO, { x: 18.4, y: 30, z: 18.4, rx: PI / 2, n: 14 });
    // El tubo sube un poco y sale por la pared, debajo de la ventana.
    m.tubo([[-8, 50, -6], [-8, 66, -6], [-8, 74, -9], [-8, 77, -18], [-8, 77, Z - z + 2]], 5.8, HIERRO, { n: 26, tramos: 60 }).cil(6.9, 6.9, 3, '#4a6473', { x: -8, y: 58, z: -6, n: 30 }).cil(10, 10, 3, '#4a6473', { x: -8, y: 77, z: Z - z + 3, rx: PI / 2, n: 34 });
    // Encima, la tetera.
    m.en({ x: 11, y: 51.4, z: 7 }, () => m.torno([[0, 0], [7.4, 0], [8.4, 3], [7, 9], [3, 11.4], [0, 11.8]], TEAL, { n: 30 }).esfera(1.4, ORO, { y: 12.6, n: 12 }).tubo([[7, 4, 0], [11, 7, 0], [12.4, 10.4, 0]], 1.4, TEAL, { n: 10, tramos: 10 }).tubo([[-6, 9, 0], [-7, 17, 0], [6, 18, 0], [6.6, 9.6, 0]], 0.9, MAD2, { n: 8, tramos: 22 }));
  });
  v.bloque(27, 21, 1.6, '#7a2411', { x, y: 33.6, z: z + 18.2, r: 1 });
  const llama = (p, k) => new T.SplineCurve(p.map(([a, b]) => new T.Vector2(a * k, b * k))).getPoints(20).map((q) => [Math.max(0, q.x), q.y]);
  for (const [a, k, c] of [[-7, 0.62, '#ff8a24'], [7, 0.7, '#ff7a1c'], [0, 1, '#ffb33a'], [-1, 0.6, '#fff0b0']]) v.en({ x: x + a, y: 24, z: z + 19 + k, sz: 0.2 }, () => v.torno(llama([[0, 0], [4, 3], [4.6, 8], [2.4, 13], [0, 18]], k), c, { n: 18 }));
  for (const y of [28.6, 34, 39.4]) m.bloque(28, 1, 1.4, HIERRO, { x, y, z: z + 20.6, r: 0.3 });
  h.push([x, 34, z + 30, 3.4]);
}
/** Un hilo de luces, de clavo en clavo. */
function guirnalda(m, v, h, puntos) {
  puntos.slice(1).forEach(([x1, y1], k) => {
    // De clavo en clavo, cada tramo cuelga por su peso.
    const [x0, y0] = puntos[k], cae = Math.max(9, (x1 - x0) * 0.085), en = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - cae * 4 * t * (1 - t), Z + 30];
    m.tubo(Array.from({ length: 13 }, (_, i) => en(i / 12)), 0.7, HIERRO, { n: 8, tramos: 48 }).esfera(1.7, ORO, { x: x0, y: y0, z: Z + 30, n: 14 });
    if (k === puntos.length - 2) m.esfera(1.7, ORO, { x: x1, y: y1, z: Z + 30, n: 14 });
    for (let i = 0; i < 7; i++) {
      const [x, y, z] = en((i + 0.5) / 7);
      m.cil(1.3, 1.3, 2.6, HIERRO, { x, y: y - 1.4, z, n: 10 });
      v.torno([[0, -7], [2, -6], [2.7, -3.4], [1.4, 0], [0, 0]], ['#ffe39a', '#ffb765', '#ff9a6a', '#bfe6c4'][(k * 7 + i) % 4], { x, y: y - 2.4, z, n: 14 });
      if (i % 3 === 1) h.push([x, y - 5, z + 4, 1]);
    }
  });
}
const CORTINA = '#f0dcae';
/** Cortinas recogidas a los lados. */
function cortinas(m, V) {
  const y1 = V.alto + 22, y0 = V.y0 - 20;
  m.cil(2.4, 2.4, V.b - V.a + 62, ORO2, { x: (V.a + V.b) / 2, y: y1, z: Z + 20, rz: PI / 2, n: 18 });
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? V.a - 23 : V.b + 23;
    m.esfera(4.4, ORO, { x: x0 - s * -9, y: y1, z: Z + 20, n: 20 });
    // La tela: pliegues que se juntan en la cinta y vuelven a abrir.
    const g = new T.PlaneGeometry(1, 1, 60, 50), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, t = p.getY(i) + 0.5, cinta = 0.4, ancho = t > cinta ? 17 + 27 * ((t - cinta) / (1 - cinta)) ** 1.5 : 17 + 9 * ((cinta - t) / cinta) ** 0.9;
      p.setXYZ(i, x0 - s * (u * ancho - 6), y0 + (y1 - y0) * t, Z + 20 + sin(u * PI * 9) * 2.6 + 2);
    }
    g.computeVertexNormals();
    if (s < 0) m.pon(g, CORTINA); else { const ix = g.index.array; for (let j = 0; j < ix.length; j += 3) [ix[j], ix[j + 1]] = [ix[j + 1], ix[j]]; g.computeVertexNormals(); m.pon(g, CORTINA); }
    m.bloque(20, 4, 9, ORO, { x: x0 - s * 3, y: y0 + (y1 - y0) * 0.4, z: Z + 22, r: 1.6 });
  }
}

/** Los sitios de la ventana y del estante están en `app/static/casa-planos.js`: los usa también la app. */
export const CASA = {
  /** `nivel`: cuántos campamentos se han alcanzado (100k, 1M, 10M, 100M), de 0 a 4. */
  casa(nivel, plano) {
    const m = new Modelo(), v = new Modelo(), leve = new Modelo(), h = [], { V, E, suelo } = PLANOS[plano], ancha = plano === 'ancha';
    pared(m, V, suelo);
    mueble(m, E, suelo);
    if (nivel > 0) {
      const [x, y, z, s] = ancha ? [-262, 190, 6, 1.1] : [-126, 352, -14, 0.92];
      leve.tubo([[x, V.alto + 60, z], [x, y + 46 * s, z]], 1, HIERRO, { n: 8, tramos: 1 });
      leve.en({ y: y - 100 }, () => v.en({ y: y - 100 }, () => farol(leve, v, x, 100, z, s)));
      h.push([x, y + 17, z + 8, 3]);
      if (ancha) alfombra(m, -110, suelo, 150, 62);
    }
    if (nivel > 1) {
      cortinas(leve, V);
      if (ancha) {
        m.en({ x: -120, z: 2 }, () => sillon(m));
        m.en({ x: 90, z: 0 }, () => mesita(m));
      }
    }
    if (nivel > 2) {
      const az = semilla(8);
      if (ancha) estufa(m, v, h, -236, -18);
      // Las matas del alféizar.
      for (const [q, s, l] of ancha ? [[V.b - 26, 0.8, 26], [V.b - 52, 0.6, 18]] : [[V.b - 22, 0.8, 26], [V.b - 46, 0.6, 18]]) { maceta(m, q, V.y0, Z + 15, s, s > 0.7 ? ROJO : TEAL); m.en({ x: q, y: V.y0 + 14 * s, z: Z + 15 }, () => planta(m, 9, l, l * 0.2)); }
      libros(m, ancha ? V.a + 12 : V.a + 14, V.y0, 4, az, Z + 15);
    }
    if (nivel > 3) {
      guirnalda(leve, v, h, ancha ? [[-288, 312], [-136, 312], [10, 312], [150, 312], [290, 312]] : [[-150, 494], [0, 494], [150, 494]]);
    }
    const g = new T.Mesh(m.geometria(), mate());
    g.castShadow = g.receiveShadow = true;
    g.add(techo(V));
    // Lo que alumbra o cuelga no hace sombra en la pared: la del farol y la de los pliegues parecían manchas.
    if (leve.partes.length) { const l = new T.Mesh(leve.geometria(), mate()); l.receiveShadow = true; g.add(l); }
    if (v.partes.length) g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
    if (h.length) {
      // El resplandor suma luz sin tapar: por la ventana se tiene que ver lo de afuera.
      const brilla = halos(h, '#ffb04a', 0.34);
      Object.assign(brilla.material, { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
      g.add(brilla);
    }
    return g;
  },
};
