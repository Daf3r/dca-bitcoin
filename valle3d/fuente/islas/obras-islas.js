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
  for (const x of [-0.93, 0.93])
    for (const z of [-1.03, 0.52]) {
      const a = baja(x, z) - 0.46;
      m.cil(0.15, 0.13, 1.47 - a, [ROBLE, TABLAO], { x, y: (1.47 + a) / 2, z, n: 8 });
      for (const y of [1.12, 1.21]) m.cil(0.16, 0.16, 0.069, SOGA, { x, y, z, n: 7 });
    }
  if (k >= 2) {
    for (const x of [-0.93, 0.93]) {
      m.caja(0.23, 0.18, 2.11, ROBLE, { x, y: 1.28, z: -0.26 });
      tabla(m, [x, 0.017, -1.04], [x, 1.24, 0.48], 0.098, TABLAO);
    }
    for (let i = 0; i < 8; i++) {
      tablon(m, i, 2.42, 0.12, 0.25, i % 2 ? CARTA : TABLA, { y: 1.43, z: -1.15 + i * 0.26 });
    }
  }
  if (k >= 3)
    for (let i = 0; i < 5; i++) {
      const z = 0.67 + i * 0.26,
        y = 1.2 - i * 0.25;
      tablon(m, i, 1.25, 0.079, 0.29, TABLA, { y, z });
      for (const x of [-0.51, 0.51]) tabla(m, [x, y - 0.13, z + 0.14], [x, y + 0.11, z - 0.13], 0.069);
    }
  if (k >= 4) {
    for (const x of [-0.98, 0.98]) {
      for (const z of [-1.09, 0.57]) m.cil(0.087, 0.072, 1.11, LONA, { x, z, y: 1.96, n: 7 });
      m.tubo(
        [
          [x, 2.44, -1.07],
          [x, 2.24, -0.27],
          [x, 2.44, 0.57],
        ],
        0.047,
        SOGA,
        { n: 5, tramos: 7 },
      );
    }
    m.cil(0.15, 0.11, 3.34, ROBLE, { x: -0.34, y: 3.12, z: -0.81, n: 8 }).esfera(0.16, LATON, { x: -0.34, y: 4.81, z: -0.81, n: 7 });
  }
  if (k >= 5) {
    m.en({ x: -0.34, y: 3.38, z: -0.82 }, () => {
      m.caja(1.33, 0.12, 0.93, TABLAO).caja(1.16, 0.73, 0.62, LONA, { y: 0.41 });
      for (const x of [-0.28, 0.28]) m.cil(0.13, 0.13, 0.057, ROBLE, { x, y: 0.44, z: 0.32, rx: PI / 2, n: 10 });
      for (const s of [-1, 1]) m.caja(0.85, 0.1, 0.82, CORAL, { x: s * 0.35, y: 0.83, rz: -s * 0.41 });
    });
    m.cil(0.088, 0.077, 1.49, ROBLE, { x: 0.96, y: 2.26, z: -1.08, n: 6 });
  }
  if (k === 6) {
    m.cil(0.25, 0.045, 0.23, TURQ, { x: 0.96, y: 3.41, z: -1.08, n: 8 });
    v.cil(0.14, 0.16, 0.33, '#ffdc8c', { x: 0.96, y: 3.15, z: -1.08, n: 8 });
    hal(0.96, 3.15, -1.08, 2.97);
    paloma(m, -1, 2.42, 0.26, 0.23);
    paloma(m, 0.17, 3.54, -0.46, -0.89, '#f4f7f6');
    m.placa(
      forma([
        [0, 0],
        [1.18, -0.27],
        [0, -0.51],
      ]),
      0.038,
      TURQ,
      { x: -0.34, y: 4.62, z: -0.82 },
    );
  } else tablones(m, baja, 1.36, -0.22);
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
  aro(m, 1.3, 0.19, TABLAO, 0.12);
  for (let i = 0; i < Math.min(3, k - 1); i++) {
    const a = 1.21 - i * 0.15;
    const g = new T.CylinderGeometry(a - 0.15, a, 0.93, m.redondo(16));
    m.pon(g, i % 2 ? CORAL : LONA, { y: 0.67 + i * 0.92 });
    // Una sola capa de pintura sobre los tres anillos del faro.
    cose(m, g, M.pintura);
    if (i) m.cil(0.12, 0.12, 0.084, TURQO, { x: 0.22 * (i % 2 ? 1 : -1), y: 0.73 + i * 0.92, z: a - 0.098, rx: PI / 2, n: 10 });
  }
  if (k >= 2) {
    m.caja(0.8, 0.4, 0.18, ROBLE, { y: 0.47, z: 1.18 }).cil(0.4, 0.4, 0.19, ROBLE, { y: 0.67, z: 1.18, rx: PI / 2, n: 16 });
    for (let j = 0; j < 7; j++) {
      const a = (j * PI) / 6;
      m.caja(0.17, 0.22, 0.16, CORALO, { x: 0.46 * cos(a), y: 0.67 + 0.46 * sin(a), z: 1.22, rz: a });
    }
    m.caja(1.12, 0.11, 0.37, TABLA, { y: 0.34, z: 1.27 });
  }
  if (k >= 4) {
    m.cil(1.22, 1.26, 0.18, TURQO, { y: 3, n: 16 });
    for (let i = 0; i < 12; i++) m.cil(0.041, 0.041, 0.53, LONA, { x: sin((i * PI) / 6) * 1.15, z: cos((i * PI) / 6) * 1.15, y: 3.34, n: 6 });
    aro(m, 1.15, 3.61, LATON, 0.041, 18);
  }
  if (k >= 5) {
    m.cil(0.71, 0.69, 0.17, ROBLE, { y: 3.17, n: 12 }).cil(0.94, 0.22, 0.56, CORAL, { y: 4.42, n: 12 }).esfera(0.14, LATON, { y: 4.81, n: 7 });
    for (let i = 0; i < 6; i++) m.cil(0.055, 0.055, 0.95, HIERRO, { x: 0.67 * sin((i * PI) / 3), z: 0.67 * cos((i * PI) / 3), y: 3.66, n: 6 });
  }
  if (k === 6) {
    v.cil(0.57, 0.58, 0.88, '#ffdf8d', { y: 3.69, n: 12 });
    for (let i = 0; i < 3; i++) v.esfera(0.12, i % 2 ? '#fff6c9' : '#ffae42', { x: (i - 1) * 0.2, y: 0.51, z: 1.26, sy: i % 2 ? 2.19 : 1.34, n: 7 });
    hal(0, 3.69, 0, 4.22);
    hal(0, 0.59, 1.24, 1.75);
  } else tablones(m, baja, 1.42, -0.23);
}

/** Grúa de pluma para el pozo. La carga oscila sobre el mismo tornillo que su cabo. */
function grua({ m, k, baja, G }) {
  cimiento(m, 1.19, 1.23, 0.72, -0.18);
  if (k >= 2) {
    m.cil(0.96, 0.94, 0.54, '#c39679', { y: 0.36, n: 14 }).cil(0.78, 0.78, 0.035, '#285661', { y: 0.64, n: 14 });
    aro(m, 0.93, 0.63, '#f2cc99', 0.16, 16);
  }
  if (k >= 3) {
    m.caja(0.34, 3.74, 0.35, ROBLE, { x: -0.89, y: 1.99 }).caja(0.52, 0.16, 0.53, CORAL, { x: -0.89, y: 3.86 });
    for (const s of [-1, 1]) tabla(m, [-0.88, 2.44, 0], [-0.81, 0.67, 0.81 * s], 0.11, TABLAO);
    for (const y of [1.72, 1.86, 3.52]) m.cil(0.27, 0.27, 0.13, SOGA, { x: -0.89, y, n: 7 });
  }
  if (k >= 4) {
    tabla(m, [-1.39, 2.5, 0], [1.26, 3.46, 0], 0.15, TABLAO);
    tabla(m, [-0.91, 1.49, 0], [0.49, 3.14, 0], 0.11);
    tabla(m, [-0.92, 3.87, 0], [1.24, 3.48, 0], 0.052, SOGA);
    m.caja(0.44, 0.58, 0.52, TURQO, { x: -1.25, y: 2.29 });
  }
  if (k >= 5) {
    for (const [x, y] of [
      [1.1, 3.4],
      [-0.88, 3.69],
    ]) {
      m.cil(0.24, 0.24, 0.21, LATON, { x, y, z: 0.15, rx: PI / 2, n: 10 });
      m.cil(0.092, 0.092, 0.26, HIERRO, { x, y, z: 0.17, rx: PI / 2, n: 8 });
    }
    m.cil(0.26, 0.26, 0.63, SOGA, { x: -0.83, y: 1.22, rx: PI / 2, n: 9 });
    // El chicote recorre el exterior del torno y cruza las dos poleas, por delante de la pluma.
    m.tubo(
      [
        [-0.83, 1.19, 0.33],
        [-1.06, 1.3, 0.32],
        [-1.09, 3.34, 0.28],
        [-1.09, 3.76, 0.25],
        [-0.94, 3.91, 0.23],
        [-0.65, 3.88, 0.23],
        [0.93, 3.66, 0.23],
        [1.17, 3.61, 0.23],
        [1.31, 3.45, 0.23],
        [1.31, 3.35, 0.23],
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
        [-0.26, -1.59, 0],
        [0, -1.38, 0],
        [0.27, -1.59, 0],
      ],
      0.038,
      HIERRO,
      { n: 5, tramos: 6 },
    );
    t.cil(0.22, 0.3, 0.45, TURQ, { y: -1.82, n: 12 });
    aro(t, 0.29, -1.6, LATON, 0.038, 12);
    const carga = new T.Mesh(t.geometria(), matePuerto());
    const base = new T.Quaternion();
    m.m.decompose(carga.position, base, carga.scale);
    carga.position.set(1.31, 3.36, 0.23).applyMatrix4(m.m);
    carga.quaternion.copy(base);
    carga.receiveShadow = true;
    const eje = new T.Vector3(0, 0, 1);
    carga.userData.mueve = (s) => carga.quaternion.setFromAxisAngle(eje, 0.13 * sin(s * 1.32)).premultiply(base);
    G.add(carga);
  } else tablones(m, baja, -1.6, -0.12);
}

/** El reloj de sol está en la arena junto a los juegos. La sombra del gnomon se lee sobre las horas de latón. */
function reloj(q) {
  const { m, k, baja } = q;
  OBRA.juegos({
    ...q,
    sombra(t) {
      t.en({ x: -2.1, y: 2.85, z: -0.6 }, () =>
        gajos(
          t,
          [
            [0.88, 0],
            [0.67, 0.44],
            [0, 0.74],
          ],
          8,
          [TURQ, LONA, SOL, LONA],
          0,
        ),
      );
    },
  });
  m.en({ x: 0.12, y: baja(0.12, -1.38), z: -1.38 }, () => {
    cimiento(m, 0.95, 0.87, 0.62, -0.13);
    if (k >= 2)
      m.torno(
        [
          [0.75, 0.19],
          [0.58, 0.35],
          [0.47, 0.38],
          [0.37, 0.85],
          [0.64, 0.93],
          [0.9, 1.02],
          [0, 1.02],
        ],
        TURQO,
        { n: 15 },
      );
    if (k >= 3) m.cil(1.01, 1.04, 0.12, LONA, { y: 1.06, n: 24 });
    if (k >= 4) {
      aro(m, 0.95, 1.14, LATON, 0.046, 24);
      for (let i = 0; i < 24; i++)
        m.en({ ry: (i * PI) / 12 }, () => {
          const l = i % 3 ? 0.12 : 0.23;
          m.caja(0.036, 0.019, l, i % 3 ? TURQO : CORAL, { y: 1.13, z: 0.89 - l * 0.5 });
        });
    }
    if (k >= 5) {
      m.placa(
        forma([
          [0, 0],
          [0.68, 0],
          [0, 0.87],
        ]),
        0.061,
        LATON,
        { x: -0.03, y: 1.14, ry: PI / 2, bisel: 0 },
      );
      m.cil(0.1, 0.1, 0.086, ROBLE, { y: 1.17, n: 8 });
    }
    if (k === 6) {
      m.esfera(0.13, SOL, { y: 2.02, n: 10 });
      for (let i = 0; i < 8; i++)
        m.cil(0.043, 0, 0.11, LATON, { x: 0.17 * cos((i * PI) / 4), y: 2.02 + 0.17 * sin((i * PI) / 4), rz: (i * PI) / 4 - PI / 2, n: 6 });
    }
  });
}

/** La pérgola forma un puente entre dos desembarcos. La lona cuelga de un par de arcos. */
function puente({ m, v, k, baja, hal }) {
  const alto = (x) => 0.39 + 0.41 * (1 - (x / 2.09) ** 2);
  for (const s of [-1, 1]) {
    const x = s * 1.8,
      y = baja(x, 0) - 0.55;
    m.caja(0.62, 0.52 - y, 1.53, PIEDRA, { x, y: (0.52 + y) / 2 });
    m.partes.at(-1).attributes.hueso.array.fill(M.losa + 1);
    if (k >= 2) for (const z of [-0.68, 0.68]) m.cil(0.13, 0.11, 3.12, ROBLE, { x, y: 1.89, z, n: 7 });
  }
  if (k >= 3) {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.32;
      tablon(m, i, 0.32, 0.1, 1.36, i % 2 ? CARTA : TABLA, { x, y: alto(x), rz: -x * 0.18 });
    }
    for (const z of [-0.55, 0.55])
      m.tubo(
        [-1.97, -1.12, 0, 1.12, 1.97].map((x) => [x, alto(x) - 0.14, z]),
        0.098,
        ROBLE,
        { n: 6, tramos: 14 },
      );
  }
  if (k >= 4)
    for (const s of [-1, 1]) {
      const z = s * 0.69;
      for (let i = -1; i <= 1; i++) m.cil(0.061, 0.061, 0.83, LONA, { x: i * 0.89, y: alto(i * 0.89) + 0.4, z, n: 6 });
      m.tubo(
        [-1.8, -0.89, 0, 0.89, 1.8].map((x) => [x, alto(x) + 0.79, z]),
        0.053,
        SOGA,
        { n: 5, tramos: 12 },
      );
      m.tubo(
        [-1.8, -0.9, 0, 0.9, 1.8].map((x) => [x, 3.32 - 0.33 * (1 - (x / 1.8) ** 2), z]),
        0.056,
        TABLAO,
        { n: 6, tramos: 16 },
      );
    }
  if (k >= 5) {
    // Un paño por franja para mantener el borde limpio. Las normales de la cara interior miran al puente.
    const curva = (x, z) => 3.34 - 0.33 * (1 - (x / 1.8) ** 2) + 0.2 * (1 - (z / 0.84) ** 2);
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
        [-0.94, -0.84, -0.42, 0, 0.42, 0.84, 0.94].map((z) => [x, curva(x, z) - 0.024, z]),
        0.061,
        ROBLE,
        { n: 6, tramos: 14 },
      );
    }
  }
  if (k === 6)
    for (const s of [-1, 1]) {
      m.cil(0.21, 0.066, 0.2, LATON, { x: s * 1.8, y: 2.86, z: 0.9, n: 7 });
      v.cil(0.14, 0.14, 0.34, '#ffe8ac', { x: s * 1.8, y: 2.63, z: 0.9, n: 7 });
      hal(s * 1.8, 2.63, 0.9, 2.3);
      tabla(m, [s * 1.8, 2.86, 0.89], [s * 1.8, 3.36, 0.89], 0.026, ROBLE);
    }
  else tablones(m, baja, 1.55, -1.43);
}

function globo(m, r) {
  gajos(
    m,
    [
      [r + 0.073, 0],
      [r * 0.99, 0.69],
      [r * 0.79, 1.37],
      [r * 0.43, 1.82],
      [0.11, 2.08],
    ],
    12,
    [CORAL, LONA, TURQ, LONA, SOL, LONA],
    3.56,
  );
  aro(m, r + 0.092, 3.57, LATON, 0.069, 24);
  m.cil(0.15, 0.091, 0.77, LATON, { y: 5.84, n: 8 });
  m.placa(
    forma([
      [0, 0],
      [0.82, -0.17],
      [0, -0.38],
    ]),
    0.041,
    CORAL,
    { y: 6.21 },
  );
}

// El orden y las claves de las seis obras proceden de pueblo-crece.js. El paseo de los caballitos sigue girando.
export const obra = { palomar: muelle, horno: faro, pozo: grua, juegos: reloj, pergola: puente, caballitos: (q) => OBRA.caballitos({ ...q, carpa: globo }) };
