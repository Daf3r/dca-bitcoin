// (777) Piezas del taller. Cada mapa carga solo las suyas.
import * as T from 'three';
import { taller, PI, tau } from './moldes-de-casa.js';

// Mundo remendado. Dos estampas en relieve, una en cada cara de un aro que gira sobre sus muñones.
export function bastidor() {
  const { root, oro, bronce, grupo, bola, caja, palo, disco, aro, hilo, placa, tabla, torno, estrella, puntada } = taller('03 · El derecho y el revés');
  const azul = '#145665',
    tela = '#ffdfac',
    coral = '#d95845',
    azabache = '#14283b';
  const patas = grupo('Dos canillas');
  for (const a of [-1, 1]) {
    const x = a * 1.041;
    torno(
      'Carrete',
      [x, 0, 0],
      [
        [0, 0],
        [0.254, 0],
        [0.27, 0.041],
        [0.27, 0.085],
        [0.18, 0.109],
        [0.18, 0.465],
        [0.27, 0.489],
        [0.27, 0.55],
        [0.245, 0.57],
        [0, 0.57],
      ],
      'miel',
      patas,
      16,
    );
    disco('Hilo enrollado', [x, 0.282, 0], 0.212, 0.342, a > 0 ? 'agua' : 'rojo', patas, 16);
    for (let j = 0; j < 6; j++) aro('Hebra', [x, 0.143 + j * 0.057, 0], 0.211, 0.016, a > 0 ? 'menta' : 'coral', patas, [PI / 2, 0, 0.046], 16, 5);
    palo('Poste', [x, 0.566, 0], [x, 1.571, 0], 0.072, 'nogal', patas, 0.064, 10);
    bola('Casquillo', [x, 1.55, 0], [0.117, 0.118, 0.115], bronce, patas, null, 12, 7);
    palo('Muñón', [a * 0.815, 1.55, 0], [a * 1.181, 1.55, 0], 0.048, oro, patas, 0.06, 10);
    palo('Botón', [a * 1.157, 1.55, 0], [a * 1.218, 1.55, 0], 0.105, 'lago', patas, 0.105, 14);
  }
  palo('Larguero', [-1.01, 0.33, -0.046], [1.01, 0.33, -0.046], 0.055, 'nogal', patas, 0.055, 9);
  const g = grupo('Aro reversible · eje X', [0, 1.55, 0]);
  disco('Lino del frente', [0, 0, 0.018], 0.814, 0.036, tela, g, 40, [PI / 2, 0, 0]);
  disco('Fieltro posterior', [0, 0, -0.018], 0.814, 0.036, azul, g, 40, [PI / 2, 0, 0]);
  aro('Aro exterior', [0, 0, 0], 0.854, 0.068, 'canela', g, null, 48, 8);
  aro('Aro de presión', [0, 0, 0.035], 0.792, 0.026, oro, g, null, 48, 5);
  aro('Aro de presión posterior', [0, 0, -0.035], 0.792, 0.026, bronce, g, null, 48, 5);
  const rev = grupo('Vuelta. El camino de casa', [0, 0, 0], g, [PI, 0, 0]);
  for (const f of [g, rev]) {
    for (let j = 0; j < 32; j++) {
      const a = (j * tau) / 32,
        b = a + 0.098,
        r = 0.711;
      puntada('Pespunte', [r * Math.cos(a), r * Math.sin(a), 0.043], [r * Math.cos(b), r * Math.sin(b), 0.043], 0.012, f === g ? 'lago' : 'lino', f);
    }
  }
  const frente = grupo('Derecho. Torogoz', [0, 0, 0.041], g);
  // Una entretela en relieve da espesor al pecho y a la cola.
  bola('Entretela del pecho', [0.041, 0.044, 0.017], [0.217, 0.325, 0.036], '#105776', frente, [0, 0, -0.733], 14, 7);
  bola('Entretela de cabeza', [0.227, 0.283, 0.033], [0.183, 0.177, 0.05], 'agua', frente, null, 14, 7);
  for (const a of [-1, 1])
    palo('Fijación de la cola', [-0.324 + a * 0.071, -0.409 + a * 0.064, -0.009], [-0.324 + a * 0.071, -0.409 + a * 0.064, 0.027], 0.014, 'lago', frente, 0.014, 6);

  const ov = (n, x, y, z, w, h, c, r = 0) => bola(n, [x, y, z], [w, h, 0.026], c, frente, [0, 0, r], 12, 6);
  const ave = '#209999',
    ala = '#105776';
  for (const i of [-1, 1]) {
    const p = [-0.08 + i * 0.066, -0.016, 0.025],
      q = [-0.324 + i * 0.071, -0.409 + i * 0.064, 0.025];
    palo('Caña de la pluma', p, q, 0.014, azabache, frente, 0.012, 6);
    ov('Raqueta', q[0] - 0.022, q[1] - 0.034, 0.039, 0.052, 0.103, ala, -0.542);
    ov('Azul de la raqueta', q[0] - 0.026, q[1] - 0.057, 0.061, 0.041, 0.069, 'agua', -0.542);
  }
  ov('Silueta del pecho', 0.042, 0.041, 0.046, 0.236, 0.346, ala, -0.733);
  ov('Peto', 0.097, 0.069, 0.069, 0.196, 0.272, 'miel', -0.633);
  ov('Cabeza', 0.222, 0.278, 0.075, 0.221, 0.203, ave, 0.1);
  placa(
    'Pico',
    [0.396, 0.26, 0.071],
    [
      [0, 0.063],
      [0.19, -0.026],
      [0, -0.052],
    ],
    0.042,
    azabache,
    frente,
  );
  ov('Antifaz', 0.243, 0.278, 0.104, 0.197, 0.065, azabache, -0.15);
  ov('Mejilla', 0.194, 0.186, 0.104, 0.13, 0.029, 'menta', -0.17);
  ov('Ceja', 0.184, 0.361, 0.105, 0.121, 0.027, 'menta', 0.12);
  ov('Ojo', 0.302, 0.299, 0.129, 0.032, 0.032, 'blanco');
  ov('Pupila', 0.309, 0.3, 0.153, 0.017, 0.018, azabache);
  ov('Coronilla', 0.244, 0.411, 0.083, 0.129, 0.061, coral, 0.067);
  for (let i = 0; i < 3; i++)
    ov('Ala bordada', -0.13 + i * 0.048, 0.086 - i * 0.063, 0.09 + i * 0.008, 0.262 - i * 0.025, 0.079, [azul, ave, 'menta'][i], 0.52 + i * 0.093);
  for (let j = 0; j < 4; j++)
    puntada('Detalle del ala', [-0.25 + j * 0.061, 0.067 + j * 0.032, 0.105], [-0.218 + j * 0.061, 0.084 + j * 0.032, 0.105], 0.011, 'oro', frente);
  hilo(
    'Ramita',
    [
      [-0.495, -0.14, 0.045],
      [-0.231, -0.21, 0.045],
      [0.064, -0.22, 0.045],
      [0.494, -0.163, 0.045],
    ],
    0.022,
    'nogal',
    frente,
    12,
  );
  for (const x of [0.068, 0.16]) palo('Patita', [x, -0.112, 0.079], [x, -0.219, 0.08], 0.019, 'canela', frente, 0.017, 6);
  for (const a of [-1, 1]) ov('Hojita', 0.38 + a * 0.057, -0.176 + a * 0.055, 0.07, 0.102, 0.042, 'junco', 0.88);
  for (const a of [-1, 1]) caja('Tornillo del aro', [a * 0.077, 0.91, 0], [0.086, 0.112, 0.106], bronce, g);
  palo('Tensor', [-0.186, 0.946, 0], [0.186, 0.946, 0], 0.022, oro, g, 0.022, 8);
  // El reverso se lee después de media vuelta sobre X.
  placa(
    'Montes de retazos',
    [0, 0, 0.044],
    [
      [-0.55, -0.161],
      [-0.328, 0.111],
      [-0.206, -0.02],
      [0.055, 0.322],
      [0.155, 0.256],
      [0.252, 0.108],
      [0.387, 0.192],
      [0.58, -0.15],
      [0.288, -0.32],
      [-0.1, -0.38],
    ],
    0.024,
    'agua',
    rev,
  );
  placa(
    'Cima de paño',
    [0.054, 0.309, 0.058],
    [
      [-0.156, -0.195],
      [0, 0.023],
      [0.095, -0.042],
      [0.16, -0.136],
      [0.076, -0.108],
      [0.027, -0.155],
      [-0.012, -0.111],
    ],
    0.019,
    'blanco',
    rev,
  );
  tabla('Casa', [-0.246, -0.134, 0.067], [0.22, 0.205, 0.043], 'crema', rev, null, 0.01);
  placa(
    'Techo',
    [-0.246, -0.024, 0.084],
    [
      [-0.164, -0.015],
      [0, 0.146],
      [0.164, -0.015],
    ],
    0.035,
    coral,
    rev,
  );
  caja('Puerta', [-0.235, -0.171, 0.092], [0.063, 0.125, 0.017], 'nogal', rev);
  hilo(
    'Camino de hilo',
    [
      [-0.234, -0.223, 0.061],
      [-0.032, -0.272, 0.061],
      [0.128, -0.201, 0.061],
      [0.268, -0.251, 0.061],
      [0.115, -0.352, 0.061],
      [-0.103, -0.462, 0.061],
      [0.097, -0.596, 0.061],
    ],
    0.016,
    'oro',
    rev,
    19,
  );
  for (const [x, y, t] of [
    [-0.274, 0.325, 0.077],
    [0.314, 0.363, 0.065],
    [-0.452, 0.207, 0.05],
    [0.071, 0.496, 0.048],
  ])
    estrella('Puntada de estrella', [x, y, 0.046], t, 'crema', rev, null, 0.42, 4, 0.029);
  return root;
}

// Una ventana longitudinal deja ver las clavijas y las semillas. Los muñones laterales admiten media vuelta.
export function lluvia() {
  const { root, mat, bronce, cobre, grupo, forma, bola, palo, disco, aro, placa, torno, estrella, pie } = taller('09 · Semillas de lluvia');
  const base = grupo('Soporte del taller'),
    v = '#1c7274',
    tinta = '#1b3557',
    vio = '#6e3b79',
    calabaza = '#e38438';
  pie('Zapata de la ladera', [0, -0.078, 0], [2.094, 0.205, 0.744], 'nogal', base);
  pie('Zócalo', [0, 0.108, 0], [2.196, 0.213, 0.812], tinta, base);
  pie('Línea de madera', [0, 0.204, 0], [2.093, 0.067, 0.743], 'miel', base);
  for (const a of [-1, 1]) {
    const x = a * 0.863;
    torno(
      'Bobina',
      [x, 0.237, 0],
      [
        [0, 0],
        [0.199, 0],
        [0.227, 0.053],
        [0.152, 0.109],
        [0.152, 0.397],
        [0.2, 0.433],
        [0.2, 0.507],
        [0, 0.507],
      ],
      'lino',
      base,
      14,
    );
    disco('Lana', [x, 0.492, 0], 0.17, 0.289, a > 0 ? 'rojo' : v, base, 16);
    for (let j = 0; j < 4; j++) aro('Hilo', [x, 0.387 + 0.072 * j, 0], 0.169, 0.012, a > 0 ? 'coral' : 'menta', base, [PI / 2, 0, 0.1], 16, 4);
    palo('Pilar', [x, 0.683, 0], [x, 1.659, 0], 0.067, 'nogal', base, 0.061, 10);
    bola('Soporte de latón', [x, 1.639, 0], [0.09, 0.11, 0.107], bronce, base);
    palo('Apoyo del tubo', [a * 0.358, 1.64, 0], [a * 0.926, 1.64, 0], 0.046, cobre, base, 0.047, 10);
  }
  const g = grupo('Palo de lluvia · eje X', [0, 1.64, 0]);
  // El segundo visor sigue mostrando las clavijas al terminar el medio giro.
  for (const a of [0, PI]) {
    const abierto = (r, l) => new T.CylinderGeometry(r, r, l, 12, 1, true, a + 0.627, PI - 1.254);
    forma('Cuerpo abierto', abierto(0.373, 1.986), calabaza, [0, 0, 0], g);
    forma('Revestimiento', abierto(0.352, 1.978), tinta, [0, 0, 0], g);
  }
  for (const a of [-1, 1]) {
    for (const z of [-0.291, 0.291]) palo('Dintel', [a * 0.213, -1, z], [a * 0.213, 1, z], 0.029, 'miel', g, 0.029, 8);
    const h = grupo('Tapa', [0, a * 0.996, 0], g, [a === 1 ? 0 : PI, 0, 0]);
    disco('Borde inferior', [0, 0, 0], 0.421, 0.126, v, h, 20);
    disco('Cobre', [0, 0.074, 0], 0.407, 0.048, bronce, h, 20);
    disco('Tapón', [0, 0.158, 0], 0.371, 0.143, vio, h, 20);
    disco('Tapa', [0, 0.227, 0], 0.354, 0.055, 'coral', h, 20);
    estrella('Sol sobre la tapa', [0, 0.269, 0], 0.237, 'crema', h, [-PI / 2, 0, 0], 0.592, 9, 0.036);
    disco('Centro del sol', [0, 0.288, 0], 0.068, 0.027, 'miel', h, 12);
    for (let j = 0; j < 12; j++) {
      const k = grupo('Pespunte', [0, 0, 0], h, [0, (j * tau) / 12, 0]);
      placa(
        'Retazo',
        [0, 0.16, 0.369],
        [
          [0, 0.057],
          [0.048, 0],
          [0, -0.057],
          [-0.048, 0],
        ],
        0.021,
        j % 2 ? 'rosa' : 'lino',
        k,
      );
    }
  }
  // Centros de las 25 semillas. Las seis pequeñas se apoyan en las clavijas y las grandes descansan junto al fondo.
  const centros = [
    [-0.0419004912, 0.5937833823, 0.1252219994],
    [0.0419004912, 0.3977833823, 0.1252219994],
    [0.0419004912, 0.0057833823, 0.1252219994],
    [-0.0419004912, -0.1902166177, 0.1252219994],
    [-0.0419004912, -0.5822166177, 0.1252219994],
    [0.0419004912, -0.7782166177, 0.1252219994],
    [-0.2426101202, -0.877899999, -0.0037582048],
    [-0.1894156178, -0.877899999, 0.1252726496],
    [-0.1234385417, -0.877899999, 0.2188619643],
    [-0.1820325596, -0.877899999, -0.1037647077],
    [-0.1366836381, -0.877899999, 0.0280528049],
    [-0.0746384668, -0.877899999, 0.1196102003],
    [0.0005960552, -0.877899999, 0.2006788545],
    [-0.0929149779, -0.877899999, -0.2528562296],
    [-0.0781555877, -0.877899999, -0.0657918923],
    [0.0155887749, -0.877899999, -0.0071032693],
    [0.0932622689, -0.877899999, 0.0835487721],
    [0.1555283275, -0.877899999, 0.199334981],
    [0.0059409206, -0.877899999, -0.2032591397],
    [0.0844429509, -0.877899999, -0.1253502748],
    [0.1251860483, -0.877899999, -0.0223437786],
    [0.202760343, -0.877899999, 0.0993274987],
    [0.1270279009, -0.877899999, -0.2274231999],
    [0.1938365403, -0.877899999, -0.1090590932],
    [0.2355557671, -0.877899999, -0.0062983512],
  ];
  let centro = 0;
  for (let i = 0; i < 9; i++) {
    const a = i % 2 === 0 ? 1 : -1,
      y = 0.789 - i * 0.196;
    palo('Clavija', [0.196 * a, y, 0.284], [-a * 0.056, y - 0.103, 0.03], 0.021, bronce, g, 0.021, 7);
    palo('Clavija de fondo', [-a * 0.249, y - 0.045, -0.27], [a * 0.071, y - 0.143, -0.055], 0.019, 'cobre', g, 0.017, 6);
    if (i % 3 !== 0) bola('Semilla en la clavija', centros[centro++], 0.041, i % 2 ? 'crema' : 'menta', g, null, 9, 5);
  }
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      if (Math.abs(i + j) > 2) continue;
      bola('Semilla del fondo', centros[centro++], 0.055, ['miel', 'menta', 'lino'][(i - j + 6) % 3], g, null, 8, 4);
    }
  // Ventana de mica. Se ve la mecánica por el frente sin dejar abierta la caña.
  const mica = mat('#90e1e9', 0.04);
  mica.transparent = true;
  mica.opacity = 0.137;
  mica.depthWrite = false;
  for (const a of [0, PI]) forma('Visor de mica', new T.CylinderGeometry(0.361, 0.361, 1.984, 10, 1, true, a - 0.638, 1.276), mica, [0, 0, 0], g);
  for (const a of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const k = grupo('Bordado vertical', [0, 0, 0], g, [0, a * (0.832 + j * 0.296), 0]);
      for (const y of [-0.686, -0.336, 0.168, 0.362, 0.712]) {
        placa(
          'Punta de lluvia',
          [0, y, 0.369],
          [
            [0, 0.092],
            [0.045, -0.041],
            [0, -0.095],
            [-0.045, -0.041],
          ],
          0.021,
          j % 2 ? 'lino' : v,
          k,
        );
      }
    }
  return root;
}
