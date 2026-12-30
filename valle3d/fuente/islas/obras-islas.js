// Un paso por parada, seis por obra. Se conservan los identificadores del libro y el espacio de cada oficio.
// Los útiles quedan a pie de obra hasta que llega la última pieza. Las partes acabadas se incorporan al barrio.
import * as T from 'three';
import { material, OBRA, paloma } from './barrio-obras.js';
import { Modelo } from './util.js';
import { tablon, cose, gajos, CORAL, CORALO, TURQ, TURQO, SOL, LATON, LONA, ROBLE, SOGA, TABLA, TABLAO } from './casas.js';
import { M } from './paleta.js';
import { matePuerto } from './veta-puerto.js';

export { casa, losa, crece } from './calle-islas.js';

const { PI, sin, cos } = Math;
const CARTA = '#e6bd83',
  HIERRO = '#39485d',
  PIEDRA = '#d9ac8c';
const aro = (m, r, y, c, g = 0.066, n = 18) => m.pon(new T.TorusGeometry(r, g, 5, n).rotateX(PI / 2), c, { y });
const tablones = (m, baja, x, z) => material(m, x, z, baja(x + 0.25, z) + 0.035);
const tabla = (m, a, b, r = 0.097, c = ROBLE) => m.tubo([a, b], r, c, { n: 6, tramos: 1 });
const forma = (p) => new T.Shape(p.map(([x, y]) => new T.Vector2(x, y)));

/** Muelle de los correos. Una escalera corta lleva al punto de amarre y a las casitas de las palomas. */
function muelle({ m, v, k, baja, hal }) {
  for (const x of [-0.927, 0.927])
    for (const z of [-1.03, 0.518]) {
      const a = baja(x, z) - 0.457;
      m.cil(0.154, 0.128, 1.47 - a, [ROBLE, TABLAO], { x, y: (1.47 + a) / 2, z, n: 8 });
      for (const y of [1.124, 1.208]) m.cil(0.159, 0.159, 0.069, SOGA, { x, y, z, n: 7 });
    }
  if (k >= 2) {
    for (const x of [-0.93, 0.93]) {
      m.caja(0.23, 0.181, 2.112, ROBLE, { x, y: 1.282, z: -0.258 });
      tabla(m, [x, 0.017, -1.037], [x, 1.241, 0.481], 0.098, TABLAO);
    }
    for (let i = 0; i < 8; i++) {
      tablon(m, i, 2.416, 0.12, 0.248, i % 2 ? CARTA : TABLA, { y: 1.433, z: -1.153 + i * 0.258 });
    }
  }
  if (k >= 3)
    for (let i = 0; i < 5; i++) {
      const z = 0.673 + i * 0.258,
        y = 1.197 - i * 0.25;
      tablon(m, i, 1.251, 0.079, 0.29, TABLA, { y, z });
      for (const x of [-0.51, 0.51]) tabla(m, [x, y - 0.13, z + 0.144], [x, y + 0.109, z - 0.131], 0.069);
    }
  if (k >= 4) {
    for (const x of [-0.982, 0.982]) {
      for (const z of [-1.092, 0.574]) m.cil(0.087, 0.072, 1.11, LONA, { x, z, y: 1.96, n: 7 });
      m.tubo(
        [
          [x, 2.435, -1.073],
          [x, 2.237, -0.274],
          [x, 2.435, 0.574],
        ],
        0.047,
        SOGA,
        { n: 5, tramos: 7 },
      );
    }
    m.cil(0.151, 0.113, 3.34, ROBLE, { x: -0.341, y: 3.12, z: -0.812, n: 8 }).esfera(0.158, LATON, { x: -0.341, y: 4.813, z: -0.812, n: 7 });
  }
  if (k >= 5) {
    m.en({ x: -0.341, y: 3.376, z: -0.816 }, () => {
      m.caja(1.33, 0.122, 0.926, TABLAO).caja(1.164, 0.729, 0.622, LONA, { y: 0.414 });
      for (const x of [-0.276, 0.276]) m.cil(0.133, 0.133, 0.057, ROBLE, { x, y: 0.44, z: 0.322, rx: PI / 2, n: 10 });
      for (const s of [-1, 1]) m.caja(0.853, 0.103, 0.822, CORAL, { x: s * 0.352, y: 0.827, rz: -s * 0.41 });
    });
    m.cil(0.088, 0.077, 1.49, ROBLE, { x: 0.96, y: 2.257, z: -1.083, n: 6 });
  }
  if (k === 6) {
    m.cil(0.25, 0.045, 0.23, TURQ, { x: 0.96, y: 3.411, z: -1.083, n: 8 });
    v.cil(0.141, 0.162, 0.33, '#ffdc8c', { x: 0.96, y: 3.145, z: -1.083, n: 8 });
    hal(0.96, 3.145, -1.083, 2.97);
    paloma(m, -0.997, 2.42, 0.256, 0.226);
    paloma(m, 0.166, 3.541, -0.457, -0.89, '#f4f7f6');
    m.placa(
      forma([
        [0, 0],
        [1.184, -0.265],
        [0, -0.514],
      ]),
      0.038,
      TURQ,
      { x: -0.34, y: 4.62, z: -0.816 },
    );
  } else tablones(m, baja, 1.355, -0.223);
}

// Las dovelas de la base dan una vuelta completa aunque cambie el número de caras.
function cimiento(m, a, b, h, y, n = 16) {
  const g = new T.CylinderGeometry(b, a, h, m.redondo(n));
  m.pon(g, PIEDRA, { y });
  cose(m, g, M.losa);
}

/** Faro del horno. La boca del horno da a la calle. Su chimenea sostiene la galería del fanal. */
function faro({ m, v, k, baja, hal }) {
  cimiento(m, 1.46, 1.38, 1.06, -0.31, 15);
  aro(m, 1.304, 0.188, TABLAO, 0.119);
  for (let i = 0; i < Math.min(3, k - 1); i++) {
    const a = 1.207 - i * 0.152;
    const g = new T.CylinderGeometry(a - 0.151, a, 0.925, m.redondo(16));
    m.pon(g, i % 2 ? CORAL : LONA, { y: 0.674 + i * 0.915 });
    // Una sola capa de pintura sobre los tres anillos del faro.
    cose(m, g, M.pintura);
    if (i) m.cil(0.116, 0.116, 0.084, TURQO, { x: 0.222 * (i % 2 ? 1 : -1), y: 0.734 + i * 0.915, z: a - 0.098, rx: PI / 2, n: 10 });
  }
  if (k >= 2) {
    m.caja(0.798, 0.399, 0.184, ROBLE, { y: 0.469, z: 1.178 }).cil(0.401, 0.401, 0.187, ROBLE, { y: 0.67, z: 1.176, rx: PI / 2, n: 16 });
    for (let j = 0; j < 7; j++) {
      const a = (j * PI) / 6;
      m.caja(0.168, 0.223, 0.16, CORALO, { x: 0.461 * cos(a), y: 0.665 + 0.461 * sin(a), z: 1.217, rz: a });
    }
    m.caja(1.12, 0.114, 0.373, TABLA, { y: 0.343, z: 1.269 });
  }
  if (k >= 4) {
    m.cil(1.217, 1.255, 0.179, TURQO, { y: 3.001, n: 16 });
    for (let i = 0; i < 12; i++) m.cil(0.041, 0.041, 0.532, LONA, { x: sin((i * PI) / 6) * 1.152, z: cos((i * PI) / 6) * 1.152, y: 3.343, n: 6 });
    aro(m, 1.152, 3.609, LATON, 0.041, 18);
  }
  if (k >= 5) {
    m.cil(0.71, 0.691, 0.165, ROBLE, { y: 3.171, n: 12 }).cil(0.942, 0.223, 0.564, CORAL, { y: 4.419, n: 12 }).esfera(0.137, LATON, { y: 4.811, n: 7 });
    for (let i = 0; i < 6; i++) m.cil(0.055, 0.055, 0.947, HIERRO, { x: 0.667 * sin((i * PI) / 3), z: 0.667 * cos((i * PI) / 3), y: 3.661, n: 6 });
  }
  if (k === 6) {
    v.cil(0.568, 0.581, 0.879, '#ffdf8d', { y: 3.694, n: 12 });
    for (let i = 0; i < 3; i++) v.esfera(0.116, i % 2 ? '#fff6c9' : '#ffae42', { x: (i - 1) * 0.201, y: 0.514, z: 1.259, sy: i % 2 ? 2.19 : 1.34, n: 7 });
    hal(0, 3.692, 0, 4.221);
    hal(0, 0.593, 1.242, 1.753);
  } else tablones(m, baja, 1.418, -0.227);
}

/** Grúa de pluma para el pozo. La carga oscila sobre el mismo tornillo que su cabo. */
function grua({ m, k, baja, G }) {
  cimiento(m, 1.188, 1.226, 0.72, -0.175);
  if (k >= 2) {
    m.cil(0.96, 0.94, 0.536, '#c39679', { y: 0.36, n: 14 }).cil(0.776, 0.776, 0.035, '#285661', { y: 0.638, n: 14 });
    aro(m, 0.925, 0.629, '#f2cc99', 0.161, 16);
  }
  if (k >= 3) {
    m.caja(0.338, 3.739, 0.349, ROBLE, { x: -0.889, y: 1.992 }).caja(0.516, 0.156, 0.527, CORAL, { x: -0.889, y: 3.863 });
    for (const s of [-1, 1]) tabla(m, [-0.884, 2.435, 0], [-0.81, 0.666, 0.805 * s], 0.108, TABLAO);
    for (const y of [1.716, 1.856, 3.52]) m.cil(0.267, 0.267, 0.127, SOGA, { x: -0.889, y, n: 7 });
  }
  if (k >= 4) {
    tabla(m, [-1.393, 2.496, 0], [1.257, 3.464, 0], 0.146, TABLAO);
    tabla(m, [-0.906, 1.491, 0], [0.493, 3.14, 0], 0.113);
    tabla(m, [-0.921, 3.87, 0], [1.235, 3.48, 0], 0.052, SOGA);
    m.caja(0.443, 0.582, 0.523, TURQO, { x: -1.252, y: 2.293 });
  }
  if (k >= 5) {
    for (const [x, y] of [
      [1.096, 3.397],
      [-0.877, 3.693],
    ]) {
      m.cil(0.242, 0.242, 0.211, LATON, { x, y, z: 0.151, rx: PI / 2, n: 10 });
      m.cil(0.092, 0.092, 0.259, HIERRO, { x, y, z: 0.17, rx: PI / 2, n: 8 });
    }
    m.cil(0.262, 0.262, 0.629, SOGA, { x: -0.827, y: 1.223, rx: PI / 2, n: 9 });
    // El chicote recorre el exterior del torno y cruza las dos poleas, por delante de la pluma.
    m.tubo(
      [
        [-0.827, 1.193, 0.329],
        [-1.063, 1.303, 0.322],
        [-1.089, 3.338, 0.276],
        [-1.087, 3.759, 0.253],
        [-0.936, 3.914, 0.23],
        [-0.653, 3.884, 0.23],
        [0.933, 3.661, 0.23],
        [1.17, 3.614, 0.23],
        [1.307, 3.452, 0.23],
        [1.309, 3.354, 0.23],
      ],
      0.044,
      SOGA,
      { n: 6, tramos: 36 },
    );
  }
  if (k === 6) {
    const t = new Modelo();
    tabla(t, [0, 0, 0], [0, -1.41, 0], 0.047, SOGA);
    t.tubo(
      [
        [-0.261, -1.594, 0],
        [0, -1.38, 0],
        [0.265, -1.594, 0],
      ],
      0.038,
      HIERRO,
      { n: 5, tramos: 6 },
    );
    t.cil(0.216, 0.297, 0.449, TURQ, { y: -1.818, n: 12 });
    aro(t, 0.291, -1.602, LATON, 0.038, 12);
    const carga = new T.Mesh(t.geometria(), matePuerto());
    const base = new T.Quaternion();
    m.m.decompose(carga.position, base, carga.scale);
    carga.position.set(1.309, 3.362, 0.23).applyMatrix4(m.m);
    carga.quaternion.copy(base);
    carga.receiveShadow = true;
    const eje = new T.Vector3(0, 0, 1);
    carga.userData.mueve = (s) => carga.quaternion.setFromAxisAngle(eje, 0.134 * sin(s * 1.323)).premultiply(base);
    G.add(carga);
  } else tablones(m, baja, -1.596, -0.119);
}

/** El reloj de sol está en la arena junto a los juegos. La sombra del gnomon se lee sobre las horas de latón. */
function reloj(q) {
  const { m, k, baja } = q;
  OBRA.juegos({
    ...q,
    sombra(t) {
      t.en({ x: -2.1, y: 2.845, z: -0.6 }, () =>
        gajos(
          t,
          [
            [0.881, 0],
            [0.671, 0.436],
            [0, 0.743],
          ],
          8,
          [TURQ, LONA, SOL, LONA],
          0,
        ),
      );
    },
  });
  m.en({ x: 0.12, y: baja(0.12, -1.377), z: -1.377 }, () => {
    cimiento(m, 0.951, 0.865, 0.62, -0.125);
    if (k >= 2)
      m.torno(
        [
          [0.748, 0.185],
          [0.576, 0.352],
          [0.469, 0.384],
          [0.37, 0.852],
          [0.638, 0.934],
          [0.896, 1.022],
          [0, 1.022],
        ],
        TURQO,
        { n: 15 },
      );
    if (k >= 3) m.cil(1.006, 1.037, 0.124, LONA, { y: 1.059, n: 24 });
    if (k >= 4) {
      aro(m, 0.947, 1.141, LATON, 0.046, 24);
      for (let i = 0; i < 24; i++)
        m.en({ ry: (i * PI) / 12 }, () => {
          const l = i % 3 ? 0.122 : 0.234;
          m.caja(0.036, 0.019, l, i % 3 ? TURQO : CORAL, { y: 1.134, z: 0.889 - l * 0.5 });
        });
    }
    if (k >= 5) {
      m.placa(
        forma([
          [0, 0],
          [0.68, 0],
          [0, 0.874],
        ]),
        0.061,
        LATON,
        { x: -0.03, y: 1.142, ry: PI / 2, bisel: 0 },
      );
      m.cil(0.104, 0.104, 0.086, ROBLE, { y: 1.167, n: 8 });
    }
    if (k === 6) {
      m.esfera(0.131, SOL, { y: 2.017, n: 10 });
      for (let i = 0; i < 8; i++)
        m.cil(0.043, 0, 0.11, LATON, { x: 0.165 * cos((i * PI) / 4), y: 2.017 + 0.165 * sin((i * PI) / 4), rz: (i * PI) / 4 - PI / 2, n: 6 });
    }
  });
}

/** La pérgola forma un puente entre dos desembarcos. La lona cuelga de un par de arcos. */
function puente({ m, v, k, baja, hal }) {
  const alto = (x) => 0.385 + 0.412 * (1 - (x / 2.086) ** 2);
  for (const s of [-1, 1]) {
    const x = s * 1.798,
      y = baja(x, 0) - 0.546;
    m.caja(0.623, 0.519 - y, 1.53, PIEDRA, { x, y: (0.519 + y) / 2 });
    m.partes.at(-1).attributes.hueso.array.fill(M.losa + 1);
    if (k >= 2) for (const z of [-0.682, 0.682]) m.cil(0.132, 0.109, 3.123, ROBLE, { x, y: 1.885, z, n: 7 });
  }
  if (k >= 3) {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.318;
      tablon(m, i, 0.316, 0.103, 1.363, i % 2 ? CARTA : TABLA, { x, y: alto(x), rz: -x * 0.183 });
    }
    for (const z of [-0.55, 0.55])
      m.tubo(
        [-1.97, -1.12, 0, 1.12, 1.97].map((x) => [x, alto(x) - 0.142, z]),
        0.098,
        ROBLE,
        { n: 6, tramos: 14 },
      );
  }
  if (k >= 4)
    for (const s of [-1, 1]) {
      const z = s * 0.69;
      for (let i = -1; i <= 1; i++) m.cil(0.061, 0.061, 0.83, LONA, { x: i * 0.89, y: alto(i * 0.89) + 0.395, z, n: 6 });
      m.tubo(
        [-1.8, -0.89, 0, 0.89, 1.8].map((x) => [x, alto(x) + 0.79, z]),
        0.053,
        SOGA,
        { n: 5, tramos: 12 },
      );
      m.tubo(
        [-1.8, -0.9, 0, 0.9, 1.8].map((x) => [x, 3.317 - 0.331 * (1 - (x / 1.8) ** 2), z]),
        0.056,
        TABLAO,
        { n: 6, tramos: 16 },
      );
    }
  if (k >= 5) {
    // Un paño por franja para mantener el borde limpio. Las normales de la cara interior miran al puente.
    const curva = (x, z) => 3.341 - 0.331 * (1 - (x / 1.8) ** 2) + 0.204 * (1 - (z / 0.84) ** 2);
    for (let i = -4; i <= 4; i++) {
      const vela = new T.PlaneGeometry(0.4, 1.68, 2, 6).rotateX(-PI / 2).translate(i * 0.4, 0, 0);
      const p = vela.attributes.position;
      for (let j = 0; j < p.count; j++) p.setY(j, curva(p.getX(j), p.getZ(j)));
      vela.computeVertexNormals();
      const c = i % 2 ? LONA : CORAL;
      m.pon(vela, c);
      cose(m, vela);
      const debajo = vela.clone();
      debajo.index.array.reverse();
      debajo.computeVertexNormals();
      m.pon(debajo, c, { y: -0.016 });
      cose(m, debajo);
    }
    for (const s of [-1, 1]) {
      const x = s * 1.8;
      m.tubo(
        [-0.942, -0.84, -0.42, 0, 0.42, 0.84, 0.942].map((z) => [x, curva(x, z) - 0.024, z]),
        0.061,
        ROBLE,
        { n: 6, tramos: 14 },
      );
    }
  }
  if (k === 6)
    for (const s of [-1, 1]) {
      m.cil(0.211, 0.066, 0.2, LATON, { x: s * 1.8, y: 2.862, z: 0.897, n: 7 });
      v.cil(0.135, 0.135, 0.34, '#ffe8ac', { x: s * 1.8, y: 2.628, z: 0.897, n: 7 });
      hal(s * 1.8, 2.628, 0.897, 2.3);
      tabla(m, [s * 1.8, 2.86, 0.888], [s * 1.8, 3.361, 0.888], 0.026, ROBLE);
    }
  else tablones(m, baja, 1.55, -1.426);
}

function globo(m, r) {
  gajos(
    m,
    [
      [r + 0.073, 0],
      [r * 0.99, 0.688],
      [r * 0.79, 1.373],
      [r * 0.43, 1.823],
      [0.107, 2.078],
    ],
    12,
    [CORAL, LONA, TURQ, LONA, SOL, LONA],
    3.562,
  );
  aro(m, r + 0.092, 3.574, LATON, 0.069, 24);
  m.cil(0.151, 0.091, 0.773, LATON, { y: 5.837, n: 8 });
  m.placa(
    forma([
      [0, 0],
      [0.818, -0.173],
      [0, -0.38],
    ]),
    0.041,
    CORAL,
    { y: 6.211 },
  );
}

// El orden y las claves de las seis obras proceden de pueblo-crece.js. El paseo de los caballitos sigue girando.
export const obra = { palomar: muelle, horno: faro, pozo: grua, juegos: reloj, pergola: puente, caballitos: (q) => OBRA.caballitos({ ...q, carpa: globo }) };
