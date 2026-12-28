// (777) Piezas del taller. Cada mapa carga solo las suyas.
import { taller, PI, tau } from './moldes-de-casa.js';

// Valle. Cada resonador queda bajo su propia tecla. La rueda y las levas comparten el eje X.
export function marimba() {
  const { root, mat, oro, bronce, cobre, grupo, bola, caja, palo, disco, aro, hilo, placa, tabla, torno, pie } = taller('01 · El molino que toca');
  const fijo = grupo('Bancada de cedro');
  const m = mat('#304345', 0.56);
  for (const a of [-1, 1]) {
    const x = a * 1.09 - 0.17;
    pie('Zapata', [x, 0.08, 0], [0.37, 0.16, 1.04], 'cacao', fijo);
    for (const b of [-1, 1]) {
      const z = b * 0.37;
      palo('Pata', [x, 0.11, z], [x, 1.19, z * 0.84], 0.101, 'canela', fijo, 0.081, 8);
      disco('Virola', [x, 0.25, z * 0.96], 0.103, 0.11, bronce, fijo, 10);
    }
    tabla('Travesaño del costado', [x, 1.09, 0], [0.22, 0.16, 0.96], 'miel', fijo);
    palo('Apoyo del árbol de levas', [x, 1, -0.315], [x, 1.61, -0.45], 0.074, 'nogal', fijo, 0.067, 9);
    palo('Cojinete lateral', [x - 0.095, 1.54, -0.44], [x + 0.095, 1.54, -0.44], 0.12, bronce, fijo, 0.12, 12);
    palo('Yugo del balancín', [x, 1.54, -0.44], [x, 1.658, -0.67], 0.048, 'nogal', fijo, 0.042, 9);
    palo('Tuerca de la varilla', [x - 0.049, 1.658, -0.67], [x + 0.049, 1.658, -0.67], 0.055, bronce, fijo, 0.055, 8);
  }
  palo('Varilla fija', [-1.348, 1.658, -0.67], [1.002, 1.658, -0.67], 0.018, cobre, fijo, 0.018, 12);
  tabla('Traba inferior', [-0.17, 0.32, -0.28], [2.28, 0.13, 0.12], 'nogal', fijo);
  for (const b of [-1, 1]) tabla('Larguero', [-0.17, 1.17, b * 0.288], [2.4, 0.156, 0.137], 'lago', fijo);
  for (let j = 0; j < 9; j++) {
    const x = -1.19 + j * 0.254;
    if (j % 2 === 0)
      placa(
        'Incrustación',
        [x, 1.173, 0.36],
        [
          [0, 0.048],
          [0.071, 0],
          [0, -0.048],
          [-0.071, 0],
        ],
        0.012,
        'crema',
        fijo,
      );
    else bola('Remache', [x, 1.17, 0.36], [0.028, 0.028, 0.013], oro, fijo, null, 8, 5);
  }
  const eje = grupo('Eje X · rueda y cinco levas', [0, 1.54, -0.44]);
  palo('Eje de cobre', [-1.42, 0, 0], [1.495, 0, 0], 0.044, cobre, eje, 0.044, 12);
  const notas = ['#d85d3a', '#e99d46', '#e7b862', '#6ab7a3', '#2f939b'];
  for (let j = 0; j < 5; j++) {
    const x = -0.96 + j * 0.391,
      L = 0.72 - 0.069 * j;
    const k = grupo('Tecla ' + (j + 1), [0, 0, 0]);
    const res = grupo('Jícara ' + (j + 1), [x, 1.12, 0], k);
    res.scale.y = L / 0.72;
    torno(
      'Cuerpo de calabaza',
      [0, 0, 0],
      [
        [0, -0.704],
        [0.08, -0.68],
        [0.145, -0.59],
        [0.169, -0.456],
        [0.154, -0.3],
        [0.096, -0.19],
        [0.09, -0.125],
        [0.134, -0.076],
        [0.134, -0.012],
        [0.112, -0.012],
        [0.107, -0.076],
        [0.06, -0.208],
        [0, -0.29],
      ],
      j % 2 ? 'miel' : 'canela',
      res,
      14,
    );
    for (const [y, rad, c] of [
      [-0.63, 0.123, 'lino'],
      [-0.589, 0.148, 'cacao'],
      [-0.337, 0.166, 'crema'],
      [-0.301, 0.157, 'lago'],
    ])
      aro('Aro pintado', [0, y, 0], rad, 0.012, c, res, [PI / 2, 0, 0], 14, 4);
    palo('Cordel', [x, 1.107, -0.25], [x, 1.107, 0.25], 0.016, 'cacao', k, 0.016, 6);
    pie('Lámina sonora', [x, 1.284, 0.04], [0.338, 0.079, 1.02 - 0.066 * j], notas[j], k).userData.nota = j + 1;
    for (const z of [-0.257, 0.275]) disco('Espiga', [x, 1.33, z], 0.02, 0.026, oro, k, 7);
    const mzo = grupo('Balancín ' + (j + 1), [x, 1.658, -0.67], k);
    caja('Seguidor', [0, 0, 0.196], [0.085, 0.05, 0.408], 'nogal', mzo);
    palo('Casquillo', [-0.055, 0, 0], [0.055, 0, 0], 0.035, bronce, mzo, 0.035, 10);
    palo('Maza', [0, 0, 0.39], [0, -0.2495, 0.807], 0.026, 'crema', mzo, 0.022, 7);
    bola('Cabeza de fieltro', [0, -0.2495, 0.807], [0.086, 0.085, 0.095], 'rojo', mzo, null, 10, 5);
    const leva = grupo('Fase ' + j, [x, 0, 0], eje, [(tau * j) / 5, 0, 0]);
    palo('Leva', [-0.044, 0, 0.045], [0.044, 0, 0.045], 0.096, 'miel', leva, 0.096, 10);
  }
  // La rueda tiene sus dos aros, radios y canjilones. El canal se conserva fijo.
  const r = grupo('Rueda hidráulica', [1.32, 0, 0], eje);
  for (const x of [-0.119, 0.119]) {
    aro('Llanta', [x, 0, 0], 0.516, 0.052, 'canela', r, [0, PI / 2, 0], 24, 6);
    aro('Borde de cobre', [x * 1.4, 0, 0], 0.5, 0.015, bronce, r, [0, PI / 2, 0], 24, 5);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      brazo = grupo('Radio y pala ' + i, [0, 0, 0], r, [a, 0, 0]);
    caja('Radio', [0, 0.26, 0], [0.094, 0.51, 0.051], 'miel', brazo);
    tabla('Pala', [0, 0.542, 0], [0.348, 0.186, 0.047], i % 2 ? 'nogal' : 'canela', brazo, [0.14, 0, 0], 0.018);
    for (const j of [-1, 1]) palo('Clavo', [j * 0.146, 0.518, 0], [j * 0.187, 0.518, 0], 0.026, oro, brazo, 0.026, 6);
  }
  palo('Buje', [-0.214, 0, 0], [0.214, 0, 0], 0.115, m, r, 0.115, 12);
  for (const a of [-1, 1]) palo('Tapa', [a * 0.212, 0, 0], [a * 0.24, 0, 0], 0.086, oro, r, 0.086, 12);
  const canal = grupo('Canal', [1.324, 0, 0], fijo);
  for (const x of [-0.169, 0.169]) {
    palo('Puntal', [x, 0.0, -1.205], [x, 2.357, -1.205], 0.061, 'nogal', canal, 0.051, 7);
    tabla('Costado', [x, 2.382, -0.784], [0.064, 0.151, 1.034], 'canela', canal, [0.083, 0, 0]);
  }
  caja('Caño', [0, 2.328, -0.784], [0.35, 0.055, 1.034], 'miel', canal, [0.083, 0, 0]);
  caja('Agua del canal', [0, 2.366, -0.784], [0.266, 0.021, 1.04], 'menta', canal, [0.083, 0, 0]);
  hilo(
    'Chorro',
    [
      [0, 2.339, -0.276],
      [0, 2.309, -0.192],
      [0, 2.17, -0.123],
      [0, 2.026, -0.109],
    ],
    0.042,
    'agua',
    canal,
    7,
    6,
  );
  bola('Gota', [0.038, 2.141, -0.105], [0.026, 0.048, 0.025], 'menta', canal, null, 7, 4);
  // Punto de contacto, comprobable si se aísla la maqueta.
  return root;
}

// El rodillo y las dos patas delanteras llevan pivote propio. Todos los adornos se mueven con su pieza.
export function obrador() {
  const { root, oro, bronce, cobre, grupo, bola, palo, disco, aro, hilo, placa, tabla, torno, estrella, pie, rueda } = taller('04 · Pan de juguete');
  const nieve = '#fff8e8',
    nata = '#ffefd4',
    teal = '#107777',
    rosita = '#f89c7c',
    borde = '#15485c',
    marron = '#4e2620',
    crema = '#ffe4af';
  const pedestal = grupo('Caja de nogal');
  for (const x of [-0.937, 0.937])
    for (const z of [-0.417, 0.417]) {
      torno(
        'Pata de torno',
        [x, 0, z],
        [
          [0, 0],
          [0.107, 0],
          [0.122, 0.023],
          [0.094, 0.078],
          [0.101, 0.104],
          [0, 0.104],
        ],
        'nogal',
        pedestal,
        12,
      );
    }
  pie('Zócalo', [0, 0.138, 0], [2.319, 0.112, 1.24], 'nogal', pedestal);
  pie('Cordón de latón', [0, 0.205, 0], [2.279, 0.039, 1.195], bronce, pedestal);
  pie('Caja pintada', [0, 0.361, 0], [2.22, 0.3, 1.139], teal, pedestal);
  pie('Cornisa', [0, 0.502, 0], [2.295, 0.064, 1.19], 'canela', pedestal);
  pie('Tabla del escenario', [0, 0.563, 0], [2.366, 0.09, 1.241], 'miel', pedestal);
  for (const a of [-1, 1]) for (const z of [-0.55, 0.55]) tabla('Cantonera', [a * 1.068, 0.353, z], [0.081, 0.292, 0.072], bronce, pedestal);
  for (let j = -4; j < 5; j++) {
    const g = grupo('Greca ' + (j + 5), [0.225 * j, 0.354, 0.589], pedestal);
    if (!j) {
      estrella('Flor del frente', [0, 0, 0.012], 0.101, oro, g, null, 0.59, 8, 0.03);
      bola('Semilla', [0, 0, 0.032], 0.036, 'carmin', g, null, 8, 4);
    } else {
      placa(
        'Loseta',
        [0, 0, 0],
        [
          [0, 0.08],
          [0.099, 0],
          [0, -0.08],
          [-0.099, 0],
        ],
        0.021,
        j % 2 ? 'crema' : 'menta',
        g,
      );
      bola('Clavito', [0, 0, 0.008], [0.023, 0.023, 0.013], j % 2 ? 'rojo' : 'lago', g, null, 6, 4);
    }
  }
  const mecanismo = grupo('Manivela exterior · eje X', [1.226, 0.351, -0.021], pedestal);
  palo('Tope del eje', [-2.354, 0, 0], [0.096, 0, 0], 0.083, cobre, mecanismo, 0.083, 14);
  palo('Placa', [0.069, 0, 0], [0.069, 0.169, -0.192], 0.041, oro, mecanismo, 0.04, 9);
  palo('Asa', [0.042, 0.169, -0.192], [0.323, 0.169, -0.192], 0.05, 'nogal', mecanismo, 0.075, 12);
  bola('Tope de latón', [0.324, 0.169, -0.192], [0.028, 0.075, 0.075], bronce, mecanismo, null, 10, 5);
  rueda(pedestal, [-0.527, 0.348, -0.576], 0.141, 0.11, bronce, 11, 0.028);
  rueda(pedestal, [-0.255, 0.355, -0.58], 0.158, 0.129, 'miel', 12, 0.025, 0.14);
  const oso = grupo('Panadera de madera', [0, 0.612, -0.204]);
  const cara = grupo('Cabeza · giro Y', [0, 1.25, 0], oso, [0.035, 0.021, 0]);
  for (const l of [-1, 1]) {
    bola('Zapato', [l * 0.135, 0.069, 0.056], [0.133, 0.077, 0.18], marron, oso, null, 13, 6);
    bola('Pantalón', [l * 0.133, 0.167, 0], [0.129, 0.171, 0.15], 'noche', oso, null, 11, 6);
  }
  bola('Cuerpo', [0, 0.464, 0], [0.341, 0.381, 0.274], teal, oso, null, 18, 10);
  bola('Pechera', [0, 0.461, 0.154], [0.269, 0.301, 0.142], nata, oso, null, 15, 8);
  for (const l of [-1, 1]) {
    hilo(
      'Tirante',
      [
        [l * 0.181, 0.631, 0.238],
        [l * 0.195, 0.74, 0.142],
        [l * 0.185, 0.77, 0],
        [l * 0.217, 0.699, -0.133],
        [l * 0.175, 0.528, -0.214],
      ],
      0.031,
      nata,
      oso,
      11,
      6,
    );
    bola('Nudo del lazo', [l * 0.081, 0.425, -0.277], [0.092, 0.057, 0.041], nata, oso, [0, 0, 0.31 * l], 10, 4);
    palo('Cinta', [l * 0.035, 0.44, -0.294], [l * 0.099, 0.27, -0.248], 0.024, nata, oso, 0.034, 5);
  }
  bola('Nudo central', [0, 0.43, -0.291], 0.058, nata, oso);
  bola('Cuello', [0, 0.812, 0], [0.19, 0.132, 0.177], 'coral', oso);
  bola('Mejillas', [0, 0, 0], [0.417, 0.395, 0.361], nieve, cara, null, 22, 14);
  for (const l of [-1, 1]) {
    const oreja = grupo('Oreja', [l * 0.383, 0.17, -0.022], cara, [0, l * 0.436, 0]);
    bola('Borde de oreja', [0, 0, 0], [0.109, 0.117, 0.076], nieve, oreja, null, 12, 7);
    bola('Interior de oreja', [0, 0, 0.055], [0.069, 0.077, 0.022], rosita, oreja, null, 12, 6);
    bola('Mechón', [l * 0.326, -0.146, 0.044], [0.108, 0.066, 0.128], nieve, cara, [0, 0, l * -0.55], 10, 5);
    const pup = grupo('Mirada', [l * 0.169, 0.008, 0.329], cara, [0, l * 0.446, 0]);
    bola('Ojo', [0, 0, 0], [0.051, 0.064, 0.022], 'ojo', pup, null, 12, 7);
    bola('Reflejo', [-0.016, 0.023, 0.02], 0.014, 'blanco', pup, null, 8, 4);
    bola('Punto de luz', [0.014, -0.014, 0.024], 0.006, 'crema', pup, null, 7, 4);
    for (let i = 0; i < 2; i++)
      palo('Pestaña', [l * (0.017 + i * 0.016), 0.047 - i * 0.012, 0.002], [l * (0.048 + i * 0.022), 0.087 - i * 0.022, 0.01], 0.009, 'ojo', pup, 0.004, 6);
    bola('Rubor', [l * 0.254, -0.098, 0.265], [0.079, 0.045, 0.021], rosita, cara, [0.215, l * 0.674, 0], 12, 6);
  }
  bola('Hocico', [0, -0.118, 0.322], [0.146, 0.112, 0.075], nata, cara, null, 16, 8);
  bola('Nariz', [0, -0.061, 0.405], [0.079, 0.054, 0.041], 'ojo', cara, null, 14, 8);
  bola('Brillo', [-0.026, -0.042, 0.445], [0.019, 0.007, 0.006], nieve, cara, null, 8, 5);
  palo('Bigotera', [0, -0.088, 0.398], [0, -0.14, 0.395], 0.009, 'ojo', cara, 0.009, 6);
  hilo(
    'Sonrisa',
    [
      [-0.078, -0.117, 0.385],
      [-0.039, -0.146, 0.394],
      [0, -0.134, 0.395],
      [0.045, -0.149, 0.394],
      [0.082, -0.12, 0.386],
    ],
    0.009,
    'ojo',
    cara,
    11,
    5,
  );
  const cofia = grupo('Un solo gorro', [0, 0.27, 0], cara);
  disco('Vuelta', [0, 0.043, 0], 0.364, 0.132, nata, cofia, 24);
  aro('Ribete', [0, -0.02, 0], 0.352, 0.013, 'miel', cofia, [PI / 2, 0, 0], 28);
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7;
    bola('Pliegue', [0.229 * Math.sin(a), 0.17, 0.229 * Math.cos(a)], [0.179, 0.143, 0.169], nieve, cofia, [0, a, 0], 12, 6);
  }
  bola('Corona', [0, 0.212, 0], [0.261, 0.133, 0.261], nieve, cofia, null, 14, 7);
  const mesa = grupo('Mesa y panecillos', [0, 0.608, 0.333]);
  for (const x of [-0.735, 0.735])
    for (const z of [-0.172, 0.172]) {
      palo('Pata de la mesa', [x, 0, z], [x, 0.347, z], 0.046, 'nogal', mesa, 0.044, 8);
      disco('Herraje', [x, 0.064, z], 0.05, 0.055, bronce, mesa, 9);
    }
  tabla('Faldón', [0, 0.28, 0.188], [1.623, 0.117, 0.054], 'canela', mesa);
  pie('Tabla de amasar', [0, 0.37, 0], [1.811, 0.087, 0.497], 'miel', mesa);
  for (const l of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const x = l * (0.769 - j * 0.093),
        z = -0.118 + j * 0.215;
      bola('Bollo', [x, 0.473, z], [0.11, 0.082, 0.091], 'canela', mesa, null, 11, 5);
      for (let k = -1; k <= 1; k++) bola('Corte', [x + k * 0.04, 0.547 - 0.009 * Math.abs(k), z], [0.011, 0.007, 0.043], crema, mesa, [0, 0.2, 0], 7, 4);
    }
  }
  bola('Masa', [0, 0.437, 0.027], [0.315, 0.046, 0.168], crema, mesa, null, 18, 6);
  const r = grupo('Rodillo · eje X', [0, 0.556, 0.027], mesa);
  palo('Cilindro', [-0.303, 0, 0], [0.303, 0, 0], 0.079, 'canela', r, 0.079, 18);
  palo('Asas', [-0.538, 0, 0], [0.538, 0, 0], 0.032, 'nogal', r, 0.032, 12);
  for (const l of [-1, 1]) {
    palo('Herraje', [l * 0.28, 0, 0], [l * 0.305, 0, 0], 0.081, bronce, r, 0.081, 14);
    const a = grupo('Brazo ' + (l > 0 ? 'izquierdo' : 'derecho'), [l * 0.261, 0.619, 0.022], oso);
    palo('Manga', [0, 0, 0], [l * 0.134, 0.037, 0.217], 0.113, teal, a, 0.09, 12);
    bola('Hombro', [0, 0, 0], 0.104, teal, a, null, 12, 7);
    bola('Codo', [l * 0.131, 0.035, 0.211], 0.091, nieve, a);
    palo('Antebrazo', [l * 0.132, 0.04, 0.203], [l * 0.158, 0.036, 0.465], 0.087, nieve, a, 0.074, 12);
    bola('Mitón', [l * 0.162, -0.01, 0.513], [0.092, 0.072, 0.085], nieve, a, null, 12, 7);
    bola('Pulgar', [l * 0.125, -0.052, 0.568], [0.053, 0.047, 0.047], nata, a, null, 10, 5);
    for (const v of [-0.034, 0.008, 0.052]) bola('Dedito', [l * (0.161 + v), -0.04, 0.57], [0.026, 0.038, 0.037], nieve, a, null, 8, 5);
  }
  return root;
}

// Las letras se construyen con perfiles y barras, sin fuentes ni texturas.
export function veleta() {
  const { root, oro, bronce, grupo, bola, palo, disco, aro, placa, tabla, torno, pie } = taller('07 · Por dónde vuelven');
  const base = grupo('Pie para la cumbrera'),
    tur = '#178077',
    anil = '#253852';
  pie('Placa', [0, 0.058, 0], [0.801, 0.115, 0.744], anil, base);
  for (const x of [-0.289, 0.289]) for (const z of [-0.265, 0.265]) disco('Tornillo', [x, 0.125, z], 0.041, 0.033, bronce, base, 6);
  torno(
    'Pedestal',
    [0, 0.099, 0],
    [
      [0, 0],
      [0.268, 0],
      [0.276, 0.086],
      [0.217, 0.107],
      [0.137, 0.243],
      [0.137, 0.292],
      [0.096, 0.346],
      [0, 0.346],
    ],
    tur,
    base,
    12,
  );
  disco('Eje vertical', [0, 1.09925, 0], 0.041, 1.4315, bronce, base, 12);
  for (const [y, r] of [
    [0.392, 0.113],
    [0.812, 0.074],
    [1.351, 0.079],
    [1.624, 0.088],
    [1.819, 0.071],
  ])
    disco('Virola', [0, y, 0], r, 0.059, oro, base, 12);
  bola('Contrapeso', [0, 0.605, 0], [0.172, 0.184, 0.172], tur, base, null, 16, 9);
  aro('Línea del ecuador', [0, 0.602, 0], 0.17, 0.014, oro, base, [PI / 2, 0, 0]);
  // En temporada.js la bandada de abril cruza hacia −X. La N queda
  // debajo de la punta de la flecha de abril y la S bajo la de octubre.
  const rosa = grupo('Rosa de los vientos', [0, 0.983, 0], base, [0, -PI / 2, 0]);
  for (let i = 0; i < 4; i++) {
    const g = grupo(['Norte', 'Este', 'Sur', 'Oeste'][i], [0, 0, 0], rosa, [0, (-i * PI) / 2, 0]);
    palo('Radio', [0, 0, 0], [0, 0, 0.807], 0.03, bronce, g, 0.021, 8);
    bola('Fin del radio', [0, 0, 0.812], 0.039, oro, g, null, 9, 5);
    palo('Pie de la letra', [0, 0, 0.762], [0, 0.093, 0.762], 0.016, bronce, g, 0.016, 7);
    const l = grupo('Rótulo', [0, 0.217, 0.762], g, [0, ((i + 1) * PI) / 2 + 0.36, 0]);
    tabla('Fondo de la letra', [0, 0, 0], [0.254, 0.335, 0.055], oro, l, null, 0.026);
    if (!i) palo('Base de la N', [-0.09, -0.17, 0], [0.09, -0.17, 0], 0.014, bronce, l, 0.014, 8);
    const letra = [
      [
        [
          [-0.084, -0.127],
          [-0.084, 0.127],
          [0.084, -0.127],
          [0.084, 0.127],
        ],
      ],
      [
        [
          [0.086, 0.127],
          [-0.086, 0.127],
          [-0.086, -0.127],
          [0.086, -0.127],
        ],
        [
          [-0.085, 0],
          [0.037, 0],
        ],
      ],
      [
        [
          [0.071, 0.102],
          [0.034, 0.127],
          [-0.041, 0.125],
          [-0.084, 0.085],
          [-0.062, 0.021],
          [0.061, -0.012],
          [0.084, -0.086],
          [0.046, -0.127],
          [-0.044, -0.127],
          [-0.078, -0.102],
        ],
      ],
      [
        [
          [0.084, -0.068],
          [0.084, 0.064],
          [0.047, 0.127],
          [-0.043, 0.127],
          [-0.084, 0.067],
          [-0.084, -0.068],
          [-0.044, -0.127],
          [0.044, -0.127],
          [0.084, -0.068],
        ],
      ],
    ][i];
    // El otro lado de la placa tiene su propio relieve, legible al rodearla.
    for (const lado of [-1, 1]) {
      const relieve = grupo('Letra', [0, 0, lado * 0.03], l, [0, lado === 1 ? 0 : PI, 0]);
      for (const cara of letra) {
        for (let k = 1; k < cara.length; k++) {
          const q = [...cara[k - 1], 0], p = [...cara[k], 0];
          palo('Asta', q, p, 0.02, anil, relieve, 0.02, 8);
          bola('Encuentro', q, 0.02, anil, relieve, null, 6, 4);
        }
      }
    }
  }
  const gir = grupo('Flecha de paso · eje Y', [0, 1.701, 0]);
  palo('Mástil horizontal', [-1.247, 0, 0], [1.295, 0, 0], 0.031, bronce, gir, 0.031, 10);
  placa(
    'Punta de la flecha',
    [1.245, 0, 0],
    [
      [-0.14, 0.172],
      [0.299, 0],
      [-0.14, -0.172],
      [-0.019, 0],
    ],
    0.096,
    'coral',
    gir,
    null,
    0.008,
  );
  for (const i of [0, 1, 2])
    placa(
      'Timón',
      [-1.203 + i * 0.161, 0, 0],
      [
        [-0.176, 0.193],
        [-0.065, 0.193],
        [0.087, 0],
        [-0.065, -0.193],
        [-0.176, -0.193],
        [-0.038, 0],
      ],
      0.072,
      i % 2 ? oro : tur,
      gir,
      null,
      0.009,
    );
  const azacuan = (x, y, z, s) => {
    const g = grupo('Azacuán', [x, y, z], gir);
    g.scale.setScalar(s);
    const ala = [
      [-0.32, 0.035],
      [-0.204, 0.17],
      [-0.43, 0.32],
      [-0.527, 0.574],
      [-0.406, 0.519],
      [-0.461, 0.677],
      [-0.314, 0.588],
      [-0.318, 0.731],
      [-0.192, 0.63],
      [-0.155, 0.735],
      [-0.061, 0.566],
      [0.033, 0.465],
      [0.234, 0.241],
      [0.278, 0.103],
      [0.151, 0.036],
    ];
    placa('Ala lejana', [0, 0, -0.077], ala, 0.046, tur, g, [0.027, 0, -0.61], 0.005);
    placa('Ala cercana', [0, 0, 0.063], ala, 0.064, bronce, g, [0, 0, 0.065], 0.007);
    placa(
      'Cuerpo',
      [0, 0, 0],
      [
        [-0.683, -0.041],
        [-0.4, 0.106],
        [-0.237, 0.096],
        [0.2, 0.126],
        [0.347, 0.212],
        [0.475, 0.174],
        [0.5, 0.076],
        [0.34, 0.043],
        [0.183, -0.074],
        [-0.12, -0.094],
        [-0.407, -0.022],
        [-0.632, -0.171],
      ],
      0.151,
      anil,
      g,
      null,
      0.011,
    );
    for (const j of [-1, 1]) {
      bola('Ojo', [0.413, 0.139, j * 0.078], 0.022, oro, g, null, 8, 4);
      placa(
        'Trazo de la cola',
        [-0.445, -0.038, j * 0.079],
        [
          [-0.165, -0.067],
          [0.17, 0.065],
          [-0.132, 0.031],
        ],
        0.012,
        tur,
        g,
      );
    }
    placa(
      'Pico',
      [0.455, 0.128, 0],
      [
        [0, 0.033],
        [0.115, -0.004],
        [0.096, -0.064],
        [0.046, -0.025],
        [-0.006, -0.033],
      ],
      0.078,
      oro,
      g,
    );
    palo('Puntal', [0, -y / s, -0.001], [0, -0.041, -0.001], 0.021 / s, bronce, g, 0.021 / s, 7);
  };
  // Ni el pico de atrás llega a la cola del grande ni su ala toca
  // la cabeza del de delante. Las dos colas pasan por encima del timón.
  azacuan(0.119, 0.455, 0, 0.973);
  azacuan(-0.95, 0.315, 0, 0.455);
  azacuan(1.144, 0.324, 0, 0.488);
  return root;
}
