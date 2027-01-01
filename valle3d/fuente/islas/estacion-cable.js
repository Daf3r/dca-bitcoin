// Los andenes de las canastas dejan el cielo abierto. Las coordenadas de cada uno miran hacia afuera del recorrido.
import * as T from 'three';
import { mezcla } from './util.js';
import { LADO } from './torre-cable.js';
import { tablon, CORAL, TURQ, LATON, LONA, ROBLE, SOGA, TABLAO } from './casas.js';
import { M } from './paleta.js';
import { fibra } from './veta-puerto.js';

export const CAE = 3.9;
const W = 6.4,
  z0 = -3.5,
  z1 = 2.7,
  zm = (z0 + z1) / 2,
  largo = z1 - z0;

/** Las barandas se interrumpen en las escaleras de abajo y la pasarela hacia el islote. */
function baranda(m, x, de, a) {
  const n = Math.max(1, Math.round((a - de) / 1.1));
  for (let i = 0; i <= n; i++) m.cil(0.076, 0.076, 1.03, LONA, { x, y: 0.52, z: mezcla(de, a, i / n), n: 7 });
  for (const y of [0.56, 1]) m.cil(0.044, 0.044, a - de, SOGA, { x, y, z: (a + de) / 2, rx: Math.PI / 2, n: 6 });
}

export function estacion(m, v, suelo, abajo, giro = 0) {
  if (abajo)
    for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3])
      for (const z of [z0 + 0.3, zm, z1 - 0.3]) {
        const y = Math.min(-0.4, suelo(x, z) - 0.5);
        m.cil(0.24, 0.24, -y, ROBLE, { x, y: y / 2, z, n: 7 });
        for (const a of [-0.59, -0.45]) m.cil(0.26, 0.26, 0.116, SOGA, { x, y: a, z, n: 8 });
      }
  // Entre las tablas queda el canal de las dos roldanas. El cabo guía sigue por debajo hasta la argolla.
  for (const x of [-3.05, -1.32, 1.32, 3.05]) m.caja(0.27, 0.39, largo, ROBLE, { x, y: -0.19, z: zm });
  for (const z of [z0, -1.43, z1]) m.caja(W, 0.18, 0.22, TABLAO, { y: -0.293, z });
  for (let i = 0; i < 14; i++) {
    const z = z0 + (i + 0.5) * (largo / 14),
      color = i % 2 ? '#d8b083' : '#c79a6a';
    for (const [a, b] of i < 5
      ? [
          [-3.25, -1.79],
          [-1.45, 1.45],
          [1.79, 3.25],
        ]
      : [[-3.25, 3.25]]) {
      tablon(m, i, b - a, 0.118, largo / 14 - 0.009, color, { x: (a + b) / 2, y: 0.001, z });
    }
    for (const x of [-2.95, 2.95]) m.cil(0.026, 0.026, 0.008, ROBLE, { x, y: 0.061, z, n: 6 });
  }
  baranda(m, -3.14, z0 + 0.1, z1 - 0.1);
  if (abajo) baranda(m, 3.14, z0 + 0.1, z1 - 0.1);
  else {
    baranda(m, 3.14, z0 + 0.1, -0.66);
    baranda(m, 3.14, 1.59, z1 - 0.1);
    m.en({ z: 2.62, ry: Math.PI / 2 }, () => baranda(m, 0, -3.14, 3.14));
  }
  // Motón y banderines. En la estación del valle el pasillo central de los viajeros está libre de postes.
  for (const s of [-1, 1]) {
    m.pon(new T.TorusGeometry(0.193, 0.062, 5, 12), LATON, { x: s * LADO, y: 0.025, z: z0 - 0.15 });
    m.cil(0.126, 0.126, 0.25, ROBLE, { x: s * LADO, y: -0.052, z: -1.42, n: 8 });
    m.cil(0.148, 0.148, 0.068, LATON, { x: s * LADO, y: 0.095, z: -1.42, n: 8 });
    const x = s * (abajo ? 2.96 : LADO),
      z = abajo ? 0.97 : 1.28;
    m.cil(0.201, 0.128, CAE + 0.9, [ROBLE, TABLAO], { x, y: (CAE + 0.9) / 2, z, n: 8 }).esfera(0.183, LATON, { x, y: CAE + 1, z, n: 8 });
    for (const y of [0.24, 0.37, 0.5, CAE + 0.02]) m.cil(0.225, 0.225, 0.11, SOGA, { x, y, z, n: 8 });
    const a = m.partes.length;
    m.placa(
      new T.Shape(
        [
          [0, 0],
          [1.5, -0.36],
          [0, -0.72],
        ].map(([a, b]) => new T.Vector2(a, b)),
      ),
      0.044,
      s > 0 ? TURQ : CORAL,
      { x: x + 0.115 * Math.cos(giro), y: CAE + 0.84, z: z + 0.115 * Math.sin(giro), ry: -giro },
    );
    fibra(m, M.lona, a);
  }
  // El torno de abajo se recoge al costado. Los tres que vuelven tarde pasan por el andén hacia la escalera.
  m.en(abajo ? { x: 0.04, z: 2.27, s: 0.64 } : { z: 1.28 }, () => {
    m.cil(0.368, 0.368, 2.13, SOGA, { y: 0.92, rz: Math.PI / 2, n: 12 });
    for (const s of [-1, 1]) {
      m.cil(0.52, 0.52, 0.14, ROBLE, { x: s * 1.08, y: 0.92, rz: Math.PI / 2, n: 12 });
      m.cil(0.135, 0.135, 0.6, LATON, { x: s * 1.34, y: 0.92, rz: Math.PI / 2, n: 10 });
      if (abajo) m.caja(0.2, 1.18, 0.26, ROBLE, { x: s * 1.31, y: 0.59 });
    }
    for (let i = 0; i < 11; i++) m.pon(new T.TorusGeometry(0.371, 0.041, 4, 12), SOGA, { x: i * 0.186 - 0.93, y: 0.92, ry: Math.PI / 2 });
  });
  const f = [W / 2 - 0.1, 2.5, z1 - 0.1];
  m.en({ x: f[0], z: f[2] }, () => {
    m.cil(0.093, 0.09, 2.2, ROBLE, { y: 1.1, n: 7 }).cil(0.34, 0.06, 0.26, TABLAO, { y: 2.86, n: 8 }).cil(0.26, 0.26, 0.1, LATON, { y: 2.2, n: 8 });
    for (const s of [-1, 1]) m.cil(0.024, 0.024, 0.57, LATON, { x: 0.2 * s, y: 2.5, n: 5 });
  });
  v.cil(0.2, 0.24, 0.46, '#fff3d0', { x: f[0], y: 2.5, z: f[2], n: 8 });
  return f;
}

/** Al llegar, tres tablones suben los 44 cm entre la tarima y la roca plana del islote. */
export function alIslote(m, piso) {
  for (const z of [-11.4, -16.2]) {
    m.tubo(
      [
        [83.4, piso - 0.3, z],
        [75.6, piso - 4.8, z - 0.6],
      ],
      0.2,
      ROBLE,
      { n: 7, tramos: 1 },
    );
    m.tubo(
      [
        [79.64, piso - 0.35, z],
        [79.64, piso - 2.48, z - 0.3],
      ],
      0.108,
      TABLAO,
      { n: 6, tramos: 1 },
    );
  }
  const a = [78.02, -15.49],
    b = [75.06, -14],
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    largo = Math.hypot(dx, dz);
  m.en({ x: a[0], y: piso + 0.06, z: a[1], ry: Math.atan2(dx, dz) }, () => {
    for (const x of [-0.54, 0.54])
      m.tubo(
        [
          [x, -0.151, 0],
          [x, 0.27, largo],
        ],
        0.119,
        ROBLE,
        { n: 5, tramos: 1 },
      );
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      tablon(m, i, 1.49, 0.122, largo / 6 + 0.004, i % 2 ? '#d8b083' : '#c79a6a', { y: 0.44 * t - 0.06, z: largo * t });
    }
    for (const x of [-0.688, 0.688]) {
      for (const t of [0, 0.5, 1]) m.cil(0.073, 0.073, 0.88, LONA, { x, y: t * 0.44 + 0.44, z: t * largo, n: 7 });
      m.tubo(
        [
          [x, 0.86, 0],
          [x, 0.93, largo * 0.25],
          [x, 1.08, largo / 2],
          [x, 1.15, largo * 0.75],
          [x, 1.3, largo],
        ],
        0.045,
        SOGA,
        { n: 5, tramos: 8 },
      );
    }
  });
}
