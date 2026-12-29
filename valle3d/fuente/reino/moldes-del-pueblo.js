// (777) Piezas del taller. Cada mapa carga solo las suyas.
import * as T from 'three';
import { taller, PI, tau } from './moldes-de-casa.js';

// Reino. El aro inclinado enmarca las dos figuras. El disco del centro cuelga del travesaño.
export function esfera() {
  const { root, mat, oro, bronce, cobre, grupo, bola, caja, palo, disco, aro, placa, torno, estrella } = taller('02 · El cielo de latón');
  const centro = [0, 1.74, 0],
    e = grupo('Piedra de la atalaya'),
    marco = grupo('Meridiano', centro);
  const crema = '#e7cfaa',
    sillar = '#ad8966',
    azul = '#243866',
    sombra = '#121e39';
  const luz = mat('#ffe499', 0.12, 0.27);
  torno(
    'Gradas',
    [0, 0, 0],
    [
      [0, 0],
      [0.81, 0],
      [0.85, 0.045],
      [0.85, 0.114],
      [0.77, 0.145],
      [0.68, 0.155],
      [0.68, 0.226],
      [0.64, 0.247],
      [0, 0.247],
    ],
    crema,
    e,
    12,
  );
  disco('Moldura', [0, 0.114, 0], 0.83, 0.027, sillar, e, 12);
  torno(
    'Pedestal',
    [0, 0.246, 0],
    [
      [0, 0],
      [0.58, 0],
      [0.585, 0.09],
      [0.51, 0.142],
      [0.405, 0.188],
      [0.334, 0.368],
      [0.362, 0.419],
      [0.42, 0.459],
      [0.42, 0.51],
      [0.284, 0.53],
      [0.265, 0.618],
      [0, 0.618],
    ],
    azul,
    e,
    16,
  );
  for (const [y, r, h] of [
    [0.289, 0.598, 0.051],
    [0.415, 0.457, 0.032],
    [0.623, 0.348, 0.045],
    [0.737, 0.431, 0.046],
    [0.839, 0.281, 0.058],
  ])
    disco('Latón torneado', [0, y, 0], r, h, bronce, e, 24);
  for (let a = 0; a < 12; a++) {
    const b = grupo('Dovela ' + a, [0, 0, 0], e, [0, (a * tau) / 12, 0]);
    placa(
      'Punta',
      [0, 0.528, 0.371],
      [
        [0, 0.074],
        [0.039, 0],
        [0, -0.074],
        [-0.039, 0],
      ],
      0.033,
      oro,
      b,
      [-0.37, 0, 0],
    );
    bola('Tachón', [0, 0.08, 0.823], [0.025, 0.025, 0.019], bronce, b, null, 7, 4);
  }
  const ext = grupo('Círculo fijo', [0, 0, 0], marco, [0, 0.12, 0]);
  aro('Rueda de latón', [0, 0, 0], 0.984, 0.065, bronce, ext, [0, 0, 0], 48, 8);
  aro('Filete interior', [0, 0, 0.04], 0.942, 0.016, oro, ext, [0, 0, 0], 48, 5);
  for (let j = 0; j < 24; j++) {
    const a = (tau * j) / 24,
      g = grupo('Marca horaria ' + j, [0, 0, 0], ext, [0, 0, a]);
    if (j % 3 === 0)
      placa(
        'Estrella de guía',
        [0, 0.985, 0.062],
        [
          [0, 0.054],
          [0.034, 0],
          [0, -0.054],
          [-0.034, 0],
        ],
        0.021,
        j % 6 ? 'lago' : 'carmin',
        g,
      );
    else caja('Incisión', [0, 0.98, 0.064], [0.012, 0.05, 0.009], sombra, g);
  }
  const corto = grupo('Ecuador · aro inclinado', [0, 0, 0], marco, [0.32, -0.47, -0.29]);
  aro('Órbita de añil', [0, 0, 0], 0.858, 0.053, azul, corto, [PI / 2, 0, 0], 42, 8);
  for (const y of [-0.035, 0.035]) aro('Filete orbital', [0, y, 0], 0.881, 0.019, oro, corto, [PI / 2, 0, 0], 42, 5);
  for (let a = 0; a < 16; a++) {
    const k = (a * tau) / 16;
    bola('Punto orbital', [0.903 * Math.sin(k), 0, 0.903 * Math.cos(k)], 0.026, a % 2 ? luz : 'agua', corto, null, 7, 4);
  }
  // Dos pasadores en la intersección de los planos del meridiano y el ecuador.
  const ejeArco = new T.Vector3(0, 0, 1)
    .applyQuaternion(ext.quaternion)
    .cross(new T.Vector3(0, 1, 0).applyQuaternion(corto.quaternion))
    .normalize();
  for (const a of [-1, 1])
    palo(
      'Pasador del ecuador',
      ejeArco
        .clone()
        .multiplyScalar(a * 0.848)
        .toArray(),
      ejeArco
        .clone()
        .multiplyScalar(a * 0.994)
        .toArray(),
      0.023,
      oro,
      marco,
      0.023,
      9,
    );
  const arco = grupo('Arco de inclinación', [0, 0, 0], marco, [0, -1.11, 0]);
  aro('Segundo aro', [0, 0, 0], 0.758, 0.031, cobre, arco, [0, 0, 0], 40, 6);
  for (const a of [-1, 1]) palo('Semieje de suspensión', [0, a * 0.565, 0], [0, a * 1.073, 0], 0.029, oro, arco, 0.029, 10);
  for (const a of [-1, 1]) {
    bola('Rótula polar', [0, a * 0.761, 0], 0.075, oro, arco);
    bola('Pivote mayor', [0, a * 0.986, 0], 0.088, bronce, arco);
  }
  const cielo = grupo('Mapa de estrellas · giro Y', [0, 0, 0], marco, [0, 0.1, 0]);
  disco('Disco celeste', [0, 0, 0], 0.579, 0.077, sombra, cielo, 44, [PI / 2, 0, 0]);
  for (const a of [-1, 1]) {
    const cara = grupo(a === 1 ? 'Osa' : 'Creciente', [0, 0, 0], cielo, [0, a === 1 ? 0 : PI, 0]);
    aro('Cerco', [0, 0, 0.045], 0.534, 0.012, oro, cara, [0, 0, 0], 40, 5);
    if (a === 1) {
      const pl = [
        [0.333, 0.122],
        [0.14, 0.265],
        [0.045, 0.178],
        [-0.178, 0.25],
        [-0.286, 0.098],
        [-0.396, -0.084],
        [-0.208, -0.053],
        [-0.147, 0.039],
        [0.068, -0.033],
        [0.205, -0.135],
        [0.358, -0.025],
        [0.333, 0.122],
      ];
      for (let i = 1; i < pl.length; i++) palo('Trazo del cielo', [...pl[i - 1], 0.052], [...pl[i], 0.052], 0.008, 'menta', cara, 0.008, 5);
      pl.slice(1).forEach(([x, y], j) => bola('Estrella', [x, y, 0.056], j % 3 ? 0.024 : 0.036, luz, cara, null, 8, 5));
      estrella('Norte', [-0.244, -0.285, 0.047], 0.069, luz, cara, null, 0.36, 4, 0.026);
    } else {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = PI * 0.28 + (i / 18) * PI * 1.44;
        pts.push([0.318 * Math.cos(t), 0.318 * Math.sin(t)]);
      }
      for (let i = 0; i <= 16; i++) {
        const t = -PI * 0.53 - (i / 16) * 0.94 * PI;
        pts.push([0.227 + 0.244 * Math.cos(t), 0.244 * Math.sin(t)]);
      }
      placa('Luna en relieve', [-0.05, 0, 0.048], pts, 0.028, 'oro', cara);
      estrella('Lucero', [0.248, 0.116, 0.048], 0.077, luz, cara, [0, 0, 0.2], 0.46, 5, 0.033);
    }
  }
  for (const a of [-1, 1]) {
    bola('Botón del eje', [a * 0.984, 0, -a * 0.118], [0.082, 0.092, 0.081], oro, marco, null, 11, 6);
    palo('Soporte inclinado', [a * 0.52, -1.45, 0], [a * 0.826, -0.531, -a * 0.095], 0.042, bronce, marco, 0.058, 8);
  }
  estrella('Rosa de cuatro puntas', [0, 1.17, 0], 0.181, oro, marco, null, 0.34, 4, 0.058);
  bola('Piedra de la rosa', [0, 1.17, 0.035], [0.041, 0.041, 0.025], 'carmin', marco);
  return root;
}

// Árbol de sombras de sobremesa en una torre del reino. Tres pantallas de color rotan en torno a la luz.
export function candil() {
  const { root, mat, oro, bronce, cobre, grupo, bola, palo, disco, aro, placa, tabla, torno, estrella } = taller('08 · El candil de los cuentos');
  const base = grupo('Linterna fija'),
    metal = mat('#314561', 0.21),
    pintura = '#20304b',
    amar = mat('#ffce68', 0, 0.39),
    menta = mat('#80dbc5', 0, 0.27),
    coral = mat('#ff957a', 0, 0.22);
  torno(
    'Basamento octogonal',
    [0, 0, 0],
    [
      [0, 0],
      [0.691, 0],
      [0.726, 0.056],
      [0.726, 0.148],
      [0.678, 0.184],
      [0.561, 0.195],
      [0.524, 0.326],
      [0.587, 0.379],
      [0, 0.379],
    ],
    metal,
    base,
    8,
    [0, PI / 8, 0],
  );
  for (const [y, rad, h] of [
    [0.148, 0.727, 0.032],
    [0.337, 0.555, 0.057],
    [0.408, 0.647, 0.09],
    [1.797, 0.665, 0.071],
    [1.951, 0.574, 0.042],
  ])
    disco('Faja de latón', [0, y, 0], rad, h, bronce, base, 8, [0, PI / 8, 0]);
  const tambor = grupo('Tambor de cuentos · eje Y', [0, 1.117, 0]);
  tambor.scale.y = 0.945;
  for (const a of [-1, 1]) disco('Tapa del tambor', [0, a * 0.62, 0], 0.6, 0.036, metal, tambor, 24);
  palo('Eje superior', [0, 1.49, 0], [0, 1.872, 0], 0.045, bronce, base, 0.045, 10);
  const riscos = [
    [-0.273, -0.495],
    [-0.273, -0.176],
    [-0.197, -0.097],
    [-0.15, -0.219],
    [-0.081, -0.053],
    [-0.011, 0.092],
    [0.052, -0.031],
    [0.119, 0.201],
    [0.236, -0.137],
    [0.272, -0.056],
    [0.272, -0.495],
  ];
  for (let j = 0; j < 8; j++) {
    const g = grupo('Lámina ' + (1 + j), [0, 0, 0], tambor, [0, (j * PI) / 4, 0]);
    const falso = [amar, menta, coral, menta][j % 4];
    tabla('Vidrio de leche', [0, 0, 0.529], [0.432, 1.309, 0.036], falso, g, null, 0.028);
    for (const a of [-1, 1]) {
      placa(
        'Arco',
        [0, a * 0.537, 0.56],
        [
          [-0.225, -0.077],
          [-0.225, 0.091],
          [-0.14, 0.026],
          [0, 0.128],
          [0.14, 0.026],
          [0.225, 0.092],
          [0.225, -0.077],
        ],
        0.03,
        metal,
        g,
        [0, 0, a > 0 ? PI : 0],
      );
      bola('Remache', [0, a * 0.571, 0.592], 0.023, oro, g, null, 8, 4);
    }
    if (j % 3 === 0) {
      placa(
        'Castillo',
        [0, -0.014, 0.56],
        [
          [-0.201, -0.474],
          [-0.201, 0.031],
          [-0.146, 0.174],
          [-0.09, 0.033],
          [-0.09, -0.025],
          [-0.053, -0.025],
          [-0.053, 0.231],
          [0, 0.389],
          [0.059, 0.231],
          [0.059, -0.025],
          [0.094, -0.025],
          [0.094, 0.039],
          [0.15, 0.168],
          [0.2, 0.039],
          [0.2, -0.474],
        ],
        0.021,
        pintura,
        g,
      );
      for (const a of [-1, 0, 1]) {
        const y = a ? -0.111 : 0.065;
        tabla('Ventana', [a * 0.145, y, 0.578], [0.026, 0.095, 0.021], falso, g, null, 0.009);
        estrella('Destello', [a * 0.131, 0.344 - Math.abs(a) * 0.065, 0.553], a ? 0.041 : 0.034, oro, g, null, 0.4, 4, 0.025);
      }
      tabla('Portal', [0, -0.364, 0.576], [0.1, 0.211, 0.024], falso, g, null, 0.025);
    } else if (j % 3 === 1) {
      placa(
        'Montañas',
        [0, -0.013, 0.558],
        riscos.map(([x, y]) => [x * 0.755, y]),
        0.028,
        pintura,
        g,
      );
      disco('Sol', [-0.077, 0.212, 0.553], 0.091, 0.028, bronce, g, 18, [PI / 2, 0, 0]);
      aro('Corona', [-0.077, 0.212, 0.55], 0.118, 0.01, pintura, g, null, 18, 4);
    } else {
      placa(
        'Tronco',
        [0, -0.283, 0.562],
        [
          [-0.077, -0.224],
          [-0.023, 0.263],
          [0.023, 0.263],
          [0.083, -0.224],
        ],
        0.024,
        pintura,
        g,
      );
      for (const [x, y] of [
        [-0.099, 0.036],
        [0.095, 0.045],
        [0, 0.181],
        [0, -0.022],
      ])
        bola('Follaje', [x, y, 0.57], [0.107, 0.136, 0.021], pintura, g, null, 12, 5);
      for (const a of [-1, 1]) estrella('Estrella', [a * 0.143, 0.306, 0.566], 0.057, oro, g, null, 0.45, 5, 0.024);
    }
    const k = (j * PI) / 4 + PI / 8;
    const x = 0.598 * Math.sin(k),
      z = 0.598 * Math.cos(k);
    palo('Parante', [x, -0.664, z], [x, 0.671, z], 0.038, metal, tambor, 0.038, 8);
    for (const a of [-1, 1]) bola('Cantonera', [x, a * 0.579, z], [0.045, 0.091, 0.045], bronce, tambor, null, 8, 4);
  }
  torno(
    'Techo',
    [0, 1.81, 0],
    [
      [0, 0],
      [0.706, 0],
      [0.731, 0.048],
      [0.529, 0.171],
      [0.193, 0.371],
      [0.112, 0.461],
      [0, 0.461],
    ],
    metal,
    base,
    8,
    [0, PI / 8, 0],
  );
  for (let j = 0; j < 8; j++) {
    const g = grupo('Teja', [0, 0, 0], base, [0, (j * PI) / 4 + PI / 8, 0]);
    palo('Nervio', [0, 1.852, 0.732], [0, 2.191, 0.177], 0.017, oro, g, 0.012, 6);
    placa(
      'Flor',
      [0, 0.252, 0.536],
      [
        [0, 0.041],
        [0.071, 0],
        [0, -0.042],
        [-0.071, 0],
      ],
      0.019,
      oro,
      g,
    );
  }
  disco('Botón', [0, 2.283, 0], 0.13, 0.081, bronce, base, 12);
  aro('Asa', [0, 2.485, 0], 0.171, 0.033, cobre, base, null, 26, 6);
  palo('Portabombilla', [0, 0.356, 0], [0, 0.795, 0], 0.067, bronce, base, 0.084, 10);
  bola('Fuente de luz', [0, 1.13, 0], [0.188, 0.409, 0.188], amar, base);
  return root;
}
