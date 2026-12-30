// Las seis casas de las metas. El plano, los letreros, patios, oficios y postigos en obra los conserva barrio.js.
// Las seis siluetas reaparecen, una por solar, en la fila de arriba y la última casa.
import * as T from 'three';
import { puerta } from './pueblo.js';
import { mezclaColor } from './util.js';
import { cose, forro, casco, gajos, ojoDeBuey, CORAL, CORALO, TURQ, TURQO, SOL, LATON, LONA, ROBLE, SOGA, TABLA, TABLAO } from './casas.js';
import { M } from './paleta.js';
import { fibra } from './veta-puerto.js';

const { PI, cos, sin } = Math;
const tonos = [CORAL, LONA, TURQ, LONA, SOL, LONA],
  ARO = '#445461';
const aro = (m, r, y, c, grosor = 0.06, n = 20) => m.pon(new T.TorusGeometry(r, grosor, 5, n).rotateX(PI / 2), c, { y });

/** La popa de tablas cubre los dos hastiales del taller, que ya los trae puestos al llegar. */
function quilla(m, v, { w, d, alto, semi, madera }) {
  const l = w / 2 + 0.62,
    b = d / 2 + 0.39,
    h = alto * 1.24 + 0.27;
  const c = semi % 2 ? CORAL : TURQ,
    oscuro = semi % 2 ? CORALO : TURQO,
    proa = semi % 2 ? 1 : -1;
  m.en({ y: 0.064 }, () => casco(m, l, b, h, c, oscuro, proa, { t0: 0.77, lanza: 0.25, arrufo: 0.073 }));
  if (!madera) for (const s of [-1, 1]) ojoDeBuey(m, v, s * 0.81, 1, b * 0.864, 0.334, 0, -0.46);
}

/** Dos barriles con las duelas combadas y sus aros de hierro. Arriba hay un cuarto con balcón redondo. */
function barriles(m, v, { w }) {
  const r = Math.min(1.84, w * 0.427);
  for (const [i, [a, h, y]] of [
    [r, 1.45, 0.1],
    [r * 0.78, 1.22, 1.54],
  ].entries()) {
    m.en({ y }, () =>
      v.en({ y }, () => {
        const de = m.partes.length;
        const duela = [
          [a * 0.9, 0],
          [a, 0.24 * h],
          [a * 1.031, 0.5 * h],
          [a, 0.76 * h],
          [a * 0.9, h],
          [0, h],
        ];
        gajos(m, duela, 18, i ? ['#ba794b', TABLA, '#e1a269'] : [TABLA, '#d1a06d', '#be8151'], 0);
        fibra(m, M.madera, de);
        for (const t of [0.118, 0.88]) {
          m.cil(0.965 * a, 0.965 * a, 0.126, ARO, { y: h * t, n: 18 });
          for (let j = 0; j < 9; j++) m.esfera(0.039, LATON, { x: sin((j * PI) / 4.5) * a * 0.96, z: cos((j * PI) / 4.5) * a * 0.96, y: h * t, n: 5, m: 4 });
        }
        for (const a0 of [0, PI / 2, PI, -PI / 2]) ojoDeBuey(m, v, sin(a0) * a * 1.032, h * 0.5, cos(a0) * a * 1.032, i ? 0.232 : 0.295, a0);
      }),
    );
  }
  m.cil(r * 0.793, r * 0.818, 0.14, TURQO, { y: 2.812, n: 18 }).cil(0.116, 0.108, 1, ROBLE, { y: 3.26, n: 7 });
  m.placa(
    new T.Shape(
      [
        [0, 0],
        [0.93, -0.229],
        [0, -0.423],
      ].map(([x, y]) => new T.Vector2(x, y)),
    ),
    0.033,
    CORAL,
    { y: 3.74 },
  );
}

/** La rueda de gobierno, con sus cabillas, queda delante de la cristalera. A su derecha cabe el cuarto de los gemelos. */
function timon(m, v, { k, w }) {
  const gemelos = k === 'familia',
    centro = gemelos ? -1.36 : 0,
    a = gemelos ? 0.996 : w * 0.338;
  m.en({ x: centro }, () =>
    v.en({ x: centro }, () => {
      m.caja(2 * a, 0.34, 2.12, TURQO, { y: 0.25 }).caja(2 * a + 0.23, 0.112, 2.3, LONA, { y: 0.421 });
      v.caja(2 * a - 0.099, 1.354, 1.96, '#588f9b', { y: 1.126 });
      for (const s of [-1, 1]) {
        for (const i of [-1, -0.34, 0.34, 1]) m.caja(0.109, 1.544, 0.128, ROBLE, { x: i * a, y: 1.117, z: s * 1.013, rz: -0.064 * i });
        m.caja(0.148, 1.45, 0.119, ROBLE, { x: s * a, y: 1.14 });
      }
      m.caja(2 * a + 0.44, 0.122, 2.42, LONA, { y: 1.822 }).bloque(2 * a + 0.59, 0.229, 2.58, TURQ, { y: 1.967, r: 0.088 });
      m.cil(0.093, 0.066, 0.664, LATON, { y: 2.304, n: 7 }).torno(
        [
          [0.376, 0.167],
          [0.358, 0],
          [0.145, 0.06],
          [0.1, 0.388],
          [0, 0.454],
        ],
        CORAL,
        { y: 2.403, n: 9 },
      );
      m.en({ y: 0.942, z: 1.615 }, () => {
        m.caja(0.244, 0.889, 0.235, ROBLE, { y: -0.425, z: -0.102 });
        m.pon(new T.TorusGeometry(0.501, 0.071, 5, 20), TABLAO);
        for (let j = 0; j < 4; j++) m.cil(0.038, 0.038, 1.45, ROBLE, { n: 6, rz: (j * PI) / 4 });
        for (let j = 0; j < 8; j++) m.esfera(0.081, TABLA, { x: cos((j * PI) / 4) * 0.696, y: sin((j * PI) / 4) * 0.696, n: 7, m: 4 });
        m.cil(0.168, 0.164, 0.161, LATON, { rx: PI / 2, n: 11 });
      });
    }),
  );
}

/** Linterna de cobre, con un fanal de ocho caras y el asa para colgarla. */
function linterna(m, v, { w }) {
  const r = Math.min(1.48, w * 0.276);
  m.cil(r + 0.17, r + 0.244, 0.27, TURQO, { y: 0.199, n: 8, ry: PI / 8 });
  aro(m, r, 0.367, LATON, 0.078, 16);
  v.cil(r * 0.889, r, 1.476, '#9ab8b3', { y: 1.062, n: 8, ry: PI / 8 });
  for (let j = 0; j < 8; j++)
    m.en({ ry: ((j + 0.5) * PI) / 4 }, () => {
      m.tubo(
        [
          [0, 0.328, r * 0.902],
          [0, 1.807, r * 1.021],
        ],
        0.077,
        ARO,
        { n: 6, tramos: 1 },
      );
      m.esfera(0.106, LATON, { z: r * 1.023, y: 1.8, n: 7 });
    });
  m.cil(r + 0.243, r + 0.24, 0.173, CORALO, { y: 1.87, n: 8, ry: PI / 8 });
  m.torno(
    [
      [r + 0.24, 1.928],
      [r + 0.1, 2.128],
      [0.729, 2.45],
      [0.45, 2.624],
      [0.402, 2.84],
      [0, 2.84],
    ],
    [CORAL, '#b5604b'],
    { n: 16 },
  );
  aro(m, 0.439, 2.649, LATON);
  m.pon(new T.TorusGeometry(0.265, 0.063, 5, 13), ROBLE, { y: 3.03 });
}

/** La caracola forma una espiral de dos vueltas. La última se ensancha y sale al balcón, con su labio de nácar. */
function caracola(m, v) {
  const puntos = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44,
      a = -PI * 4.46 + PI * 4.25 * t,
      r = 0.12 + 1.141 * t ** 1.44;
    puntos.push([r * cos(a) - 0.313, 1.416 + r * sin(a), 0.45 - 0.868 * t]);
  }
  puntos.push([1.219, 0.804, 0.021], [1.482, 0.869, 0.68], [1.44, 0.95, 1.167]);
  const i = m.partes.length;
  m.tubo(puntos, (t) => 0.186 + 0.517 * t + 0.135 * t ** 13, ['#efa277', '#f9e2bb'], { n: 12, tramos: 48, tapas: false });
  m.tubo(
    puntos.map(([x, y, z], j) => [x, y, z + 0.154 + (0.424 * j) / 48]),
    0.047,
    LONA,
    { n: 5, tramos: 47 },
  );
  fibra(m, M.pintura, i);
  m.pon(new T.TorusGeometry(0.849, 0.113, 6, 19), LONA, { x: 1.44, y: 0.95, z: 1.189 }).cil(0.784, 0.784, 0.153, '#df795e', {
    x: 1.44,
    y: 0.95,
    z: 1.085,
    rx: PI / 2,
    n: 20,
  });
  ojoDeBuey(m, v, 1.44, 0.95, 1.174, 0.498);
  m.cil(1.69, 1.495, 0.325, TURQO, { x: -0.139, y: 0.19, n: 14 });
  for (const [x, y, r] of [
    [-1.18, 0.36, 0.274],
    [-0.87, 0.36, 0.164],
    [-0.54, 0.36, 0.231],
  ])
    m.esfera(r, LONA, { x, y, z: 1.328, n: 7 });
}

/** El alojamiento se forra de mimbre y cuelga de los cabos por los cuatro costados. */
function canasta(m, v, { w, d }) {
  const r = Math.min(d, w) * 0.438;
  m.cil(r, r + 0.094, 0.149, ROBLE, { y: 0.112, n: 16 });
  const g = new T.CylinderGeometry(r + 0.133, r, 0.818, m.redondo(16));
  m.pon(g, ['#bb7c4c', '#dfac68'], { y: 0.539 });
  cose(m, g, M.mimbre);
  // Arriba se ve el piso de tablones del cestón. El tejido solo rodea las paredes.
  const { normal } = g.attributes,
    h = m.partes.at(-1).attributes.hueso.array;
  for (let i = 0; i < h.length; i++) if (Math.abs(normal.getY(i)) > 0.99) h[i] = M.tablas + 1;
  aro(m, r + 0.132, 0.945, ROBLE, 0.099, 16);
  for (const a of [PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4]) {
    m.tubo(
      [
        [sin(a) * (r + 0.12), 0.961, cos(a) * (r + 0.12)],
        [sin(a) * 0.699, 2.379, cos(a) * 0.699],
      ],
      0.065,
      SOGA,
      { n: 5, tramos: 1 },
    );
  }
  for (const s of [-1, 1]) ojoDeBuey(m, v, 0, 0.545, (r + 0.065) * s, 0.249, s > 0 ? 0 : PI);
  gajos(
    m,
    [
      [0.574, 1.54],
      [1.32, 2.059],
      [1.43, 2.593],
      [1.267, 3.113],
      [0.727, 3.583],
      [0, 3.711],
    ],
    12,
    tonos,
    0,
  );
  aro(m, 0.575, 1.546, LATON, 0.073, 12);
  v.cil(0.22, 0.248, 0.337, '#ffe6a6', { y: 1.307, n: 8 });
}

const MODELOS = [quilla, barriles, timon, linterna, caracola, canasta];
const LOCAL = {
  costura: canasta,
  floristeria: caracola,
  familia: timon,
  relojeria: barriles,
  clinica: linterna,
  carpinteria: quilla,
  radio: quilla,
  bomberos: timon,
};

/** Los ladrillos y letreros de barrio.js se superponen a las paredes. No se retocan puertas ni horarios. */
export function casa(m, v, c) {
  // El barrio se mira desde la plaza y desde el aire. Reservamos la sombra para los volúmenes.
  m.chica = 2;
  m.detalle = Math.min(m.detalle, 0.62);
  v.detalle = Math.min(v.detalle, 0.72);
  const { w, d, h, color, zoc, madera } = c;
  if (!madera) {
    m.caja(w, h, d, color, { y: h / 2 });
    forro(m.partes.at(-1));
    m.caja(w + 0.074, 0.482, d + 0.071, zoc, { y: 0.241 });
    for (let i = 0; i < 5; i++) m.caja(w + 0.011, 0.023, d + 0.01, mezclaColor(color, ROBLE, 0.29), { y: 0.81 + i * 0.428 });
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) m.caja(0.183, h, 0.192, LONA, { x: s * (w / 2 - 0.054), y: h / 2, z: k * (d / 2 - 0.065) });
      ojoDeBuey(m, v, s * (w / 2 + 0.036), 1.634, -0.176, 0.516, (s * PI) / 2);
      if (h > 4.5) ojoDeBuey(m, v, s * (w / 2 + 0.036), 4.1, -0.176, 0.486, (s * PI) / 2);
    }
    m.en({ ry: PI }, () =>
      v.en({ ry: PI }, () => {
        puerta(m, w * 0.216, d / 2, 0.95, 1.85, TURQO, { lisa: true, marco: LONA });
        ojoDeBuey(m, v, -w * 0.219, 1.564, d / 2 + 0.027, 0.476);
        m.caja(1.309, 0.097, 0.416, TABLA, { x: -w * 0.219, y: 0.936, z: d / 2 + 0.127 });
        m.caja(1.454, 0.109, 0.555, ROBLE, { x: w * 0.216, y: 2.121, z: d / 2 + 0.216, rx: 0.208 });
      }),
    );
  }
  m.caja(w + 0.402, 0.186, d + 0.391, ROBLE, { y: h - 0.032 });
  m.caja(w + 0.474, 0.084, d + 0.449, LONA, { y: h + 0.062 });
  const pon = LOCAL[c.k] ?? MODELOS[c.paso === 'ultima' ? 5 : (c.fila ?? (c.semi + 1) % 6)];
  m.en({ y: h }, () => v.en({ y: h }, () => pon(m, v, c)));
}

export const losa = (_x, _z, i) => (i % 2 ? '#d8b083' : '#c79a6a');
export const crece = 3;
