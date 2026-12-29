// (779) Doce funciones con tres acabados. La figura y sus apoyos
// comparten un tiempo normalizado de 0 a 1, también al saltar a una foto.
// La pluma azul de enero vuelve al nido en diciembre.
import { taller, unir, PI, tau } from './caja-de-teatro.js';
const mar = ['#15636a', '#4d4387', '#377b68'],
  claro = ['#c7eadb', '#97c9df', '#f7cd92'],
  borde = ['#ffcb73', '#efbe5d', '#ffd7a5'],
  alas = ['#217d7c', '#2e61ac', '#cc485c'],
  capa = ['#d56842', '#374185', '#e09158'];
const azul = '#0074dc',
  tinta = '#1f3138',
  pico = '#193447',
  nieve = '#fff4d7',
  luz = '#ffbb47',
  rosa = '#f7818b',
  pino = '#267563',
  hoja = '#86bf63',
  flor = '#b03556',
  celeste = '#70d3da',
  tierra = '#974734';
const ff = [PI / 2, 0, 0],
  r = (u, v, x) => {
    const t = Math.min(1, Math.max(0, (x - u) / (v - u)));
    return t * t * (3 - 2 * t);
  },
  arco = (x, n = 1) => 0.5 - 0.5 * Math.cos(tau * x * n);
export function retablo(mes, m) {
  const {
    root,
    oro,
    cobre,
    bronce,
    grupo: G,
    bola: B,
    caja: Q,
    palo: P,
    disco: D,
    aro: R,
    hilo: H,
    placa: L,
    tabla: C,
    torno,
    estrella: E,
    pie,
  } = taller('Teatro del mes ' + mes);
  const mundo = mar[m],
    remate = borde[m],
    a = alas[m],
    c = capa[m],
    b = m === 1 ? bronce : 'nogal',
    costura = m === 2;
  const anim = [],
    ejes = new Set();
  function mov(o, k, fn) {
    ejes.add(o);
    const cambia =
      k === 'p'
        ? u => o.position.fromArray(fn(u))
        : k === 's'
          ? u => o.scale.fromArray(fn(u))
          : u => {
              o.rotation[k] = fn(u);
            };
    anim.push(cambia);
    return o;
  }
  const disco = (o, x, y, z, d, rad, color) => D('Medallón', [x, y, z], rad, d, color, o, 32, ff);
  function fruto(o, x, y, z, size, color, pet = 6) {
    let f = G('Flor', [x, y, z], o);
    f.scale.setScalar(size);
    for (let i = 0; i < pet; i++) {
      let k = (tau * i) / pet;
      B('Pétalo', [0.55 * Math.sin(k), 0.55 * Math.cos(k), 0], [0.29, 0.49, 0.18], color, f, [0, 0, -k], 10, 5);
    }
    B('Polen', [0, 0, 0.12], [0.38, 0.38, 0.25], remate, f);
    return f;
  }
  function ojo(o, x, y, z, s = 0.07) {
    B('Pupila', [x, y, z], [s, s * 1.06, s * 0.58], tinta, o);
    B('Brillo', [x - s * 0.2, y + s * 0.34, z + 0.54 * s], s * 0.24, 'blanco', o, null, 7, 4);
  }
  function pluma(o, x, y, z, t = 0.9, ang = -0.5) {
    let g = G('PistaAzul', [x, y, z], o, [0, 0, ang]);
    g.userData = { pista: 'Pluma de torogoz' };
    g.scale.setScalar(t);
    L(
      'Ribete',
      [0, 0, 0],
      [
        [-0.03, -0.185],
        [-0.122, -0.065],
        [-0.122, 0.101],
        [-0.075, 0.191],
        [0, 0.258],
        [0.112, 0.112],
        [0.099, 0.035],
        [0.04, 0.015],
        [0.106, 0.003],
        [0.069, -0.113],
      ],
      0.039,
      nieve,
      g
    );
    let h = G('Barbas', [0, 0.013, 0.023], g);
    h.scale.setScalar(0.85);
    L(
      'Azul',
      [0, 0, 0],
      [
        [-0.03, -0.183],
        [-0.12, -0.065],
        [-0.12, 0.101],
        [-0.075, 0.191],
        [0, 0.258],
        [0.108, 0.112],
        [0.09, 0.04],
        [0.02, 0.012],
        [0.11, 0.002],
        [0.066, -0.108],
      ],
      0.027,
      azul,
      h
    );
    P('Raquis', [0, -0.235, 0.05], [0, 0.149, 0.05], 0.016, celeste, g, 0.008, 7);
    return g;
  }
  function perfil(o, x, y, z, s, color) {
    let l = G('Trébol', [x, y, z], o);
    l.scale.setScalar(s);
    for (let i of [-1, 1]) B('Hoja', [i * 0.125, 0.115, 0], [0.17, 0.07, 0.04], color, l, [0, 0, i * 0.56]);
    return l;
  }
  function ave(o, pos, esc, activo = false, clave = false) {
    let k = G('Torogoz', pos, o);
    k.scale.setScalar(esc);
    B('Pecho', [0, 0, 0], [0.43, 0.49, 0.39], 'coral', k);
    B('Vientre', [0, -0.14, 0.23], [0.32, 0.32, 0.18], 'crema', k);
    B('Testa', [0, 0.42, 0.044], [0.52, 0.46, 0.41], 'agua', k);
    B('Antifaz', [0, 0.42, 0.197], [0.51, 0.214, 0.319], pico, k);
    B('Frente', [0, 0.752, 0.131], [0.375, 0.152, 0.307], hoja, k);
    for (let d of [-1, 1]) {
      B('Ceja', [d * 0.281, 0.588, 0.416], [0.201, 0.049, 0.061], celeste, k, [0, 0, d * 0.21]);
      B('Ojo blanco', [d * 0.221, 0.421, 0.479], [0.092, 0.091, 0.052], nieve, k);
      ojo(k, d * 0.221, 0.422, 0.518, 0.053);
      let ala = G('Ala', [d * 0.356, 0.181, -0.006], k);
      B('Escápula', [d * 0.12, -0.193, 0.026], [0.173, 0.332, 0.226], mundo, ala, [0, 0, d * 0.28]);
      for (let j = 0; j < 3; j++)
        B('Pluma', [d * (0.1 + 0.05 * j), -0.39 + 0.1 * j, 0.026 * j], [0.103, 0.22, 0.108], [pico, celeste, a][j], ala, [0, 0, d * 0.235]);
      if (activo) mov(ala, 'z', u => d * (0.2 + 1.28 * arco(u, 6)) * (0.38 + 0.62 * Math.sin(PI * u)));
      P('Cola', [d * 0.08, -0.27, -0.2], [d * 0.21, -1.05, -0.245], 0.021, pico, k);
      B('Raqueta', [d * 0.21, -1.06, -0.21], [0.129, 0.237, 0.061], mundo, k, [0, 0, d * 0.176]);
      B('Punta', [d * 0.213, -1.15, -0.166], [0.108, 0.128, 0.059], celeste, k);
      B('Patita', [d * 0.178, -0.42, 0.037], [0.133, 0.076, 0.16], tierra, k);
    }
    if (clave) pluma(k, 0.205, -1.05, -0.081, 0.81, 0.18);
    P('Pico', [0, 0.316, 0.453], [0, 0.24, 0.766], 0.12, pico, k, 0.014, 8);
    return k;
  }
  const caja = G('Retablo'),
    cielo = [6, 10, 12].includes(mes) ? '#284566' : claro[m];
  for (let x of [-1.95, 1.95]) for (let z of [-0.63, 0.64]) D('Pie torneado', [x, 0.08, z], 0.145, 0.16, b, caja, 16);
  pie('Plinto', [0, 0.204, 0], [4.99, 0.129, 1.94], b, caja);
  pie('Canto', [0, 0.283, 0], [4.91, 0.062, 1.88], remate, caja);
  pie('Cajón', [0, 0.439, 0], [4.79, 0.276, 1.8], mundo, caja);
  pie('Mesa', [0, 0.627, 0], [5.016, 0.134, 1.984], m === 1 ? 'lino' : 'miel', caja);
  for (let i = -5; i <= 5; i++) {
    let x = 0.397 * i;
    if (i === 0) {
      disco(caja, x, 0.436, 0.917, 0.04, 0.113, oro);
      E('Estrella del cajón', [0, 0.436, 0.948], 0.089, tinta, caja, null, 0.47, 6, 0.02);
    } else {
      let w = i % 2 ? 0.081 : 0.061;
      L(
        'Marquetería',
        [x, 0.439, 0.913],
        [
          [-w, 0],
          [0, w],
          [w, 0],
          [0, -w],
        ],
        0.024,
        i % 2 ? remate : nieve,
        caja
      );
    }
  }
  C('Respaldo', [0, 2.047, -0.761], [4.806, 2.87, 0.124], b, caja, null, 0.16);
  C('Cielo', [0, 2.058, -0.678], [4.57, 2.67, 0.072], cielo, caja, null, 0.13);
  if ([6, 10, 12].includes(mes)) {
    for (let i = 0; i < 14; i++)
      E(
        'Estrella',
        [1.96 * Math.sin(i * 11.118), 2.76 + 0.454 * Math.cos(i * 2.21), -0.624],
        0.043 + 0.017 * (i % 2),
        nieve,
        caja,
        null,
        0.37,
        4,
        0.031
      );
  } else {
    disco(caja, -1.41, 2.836, -0.601, 0.047, 0.269, 'oro');
    for (let [x, y, s] of [
      [1.28, 2.936, 0.679],
      [-0.938, 2.646, 0.44],
    ])
      for (let j = -1; j <= 1; j++) B('Nube', [x + j * 0.354 * s, y, -0.563], [0.368 * s, (j ? 0.151 : 0.286) * s, 0.057], nieve, caja);
  }
  for (let [x, y, z, w, col] of [
    [-1.146, 1.465, -0.551, 1.096, '#569b86'],
    [1.16, 1.32, -0.493, 1.076, '#36766f'],
  ]) {
    if (m === 1) {
      for (let i = -1; i <= 1; i++) {
        const h = y - (i === 0 ? 0 : 0.42),
          tx = x + i * 0.408;
        C('Torre', [tx, 0.663 + h / 2, z], [0.419, h, 0.1], '#668199', caja);
        L(
          'Chapitel',
          [tx, 0.663 + h, z],
          [
            [0, 0.45],
            [-0.252, -0.028],
            [0.252, -0.028],
          ],
          0.1,
          '#3c6888',
          caja
        );
      }
    } else
      L(
        'Loma',
        [x, 0.69, z],
        [
          [-w, 0],
          [-w, 0.35],
          [-0.65 * w, 0.54 * y],
          [-0.33 * w, 0.69 * y],
          [0, y],
          [0.47 * w, 0.52 * y],
          [w, 0.18],
          [w, 0],
        ],
        0.086,
        col,
        caja
      );
  }
  for (let i = 0; i < 7; i++)
    B('Vegetación', [(i - 3) * 0.624, 1.04 + 0.158 * Math.sin(i * 2), -0.383], [0.503, 0.413, 0.096], ['#4b916c', '#73aa78', '#589f86'][i % 3], caja);
  for (let d of [-1, 1]) {
    C('Jamba', [d * 2.255, 2.046, -0.245], [0.245, 2.8, 1.12], mundo, caja);
    C('Ribete', [d * 2.255, 2.04, 0.327], [0.104, 2.61, 0.049], costura ? 'coral' : remate, caja);
    for (let j = 0; j < 6; j++) B('Botón', [d * 2.251, 0.976 + j * 0.408, 0.369], [0.041, 0.041, 0.026], costura ? nieve : b, caja, null, 8, 4);
    C('Capitel', [d * 2.263, 3.407, -0.24], [0.404, 0.18, 1.21], b, caja);
    if (m === 1) for (let i = 0; i < 3; i++) C('Almena', [d * 2.258, 3.64, 0.174 - i * 0.456], [0.325, 0.28, 0.22], mundo, caja);
    else B('Piña', [d * 2.27, 3.636, -0.201], [0.171, 0.218, 0.171], m === 0 ? cobre : rosa, caja);
  }
  C('Remate', [0, 3.493, -0.322], [5, 0.134, 1.32], mundo, caja);
  C('Listón', [0, 3.421, 0.339], [4.333, 0.063, 0.067], remate, caja);
  for (let i = 0; i < 11; i++) {
    let x = (i - 5) * 0.385;
    if (m !== 1)
      L(
        'Banderola',
        [x, 3.396, 0.341],
        [
          [-0.181, 0],
          [0.181, 0],
          [0.181, -0.079],
          [0, -(i % 2 ? 0.212 : 0.162)],
          [-0.181, -0.079],
        ],
        0.039,
        i % 2 ? c : nieve,
        caja
      );
    else B('Detalle de latón', [x, 3.389, 0.352], [0.056, 0.09, 0.042], i % 2 ? cobre : oro, caja);
  }
  const s = G('Función', [0, 0.695, 0.238]);
  const par = (x, y, z, k = 0.09) => {
    disco(s, x, y, z, 0.062, k, oro);
    disco(s, x, y, z + 0.033, 0.018, k * 0.46, bronce);
  };
  const pieDe = (x, y, k = 0.14, z = -0.192) => {
    D('Peana', [x, 0.059, z], k * 1.8, 0.111, b, s);
    P('Soporte', [x, 0.1, z], [x, y, z], k * 0.61, b, s);
    P('Gozne', [x, y, z], [x, y, 0.18], k * 0.55, bronce, s);
  };
  if (mes === 1) {
    const caja = G('Baúl', [0, 0, 0.005], s);
    for (let d of [-1, 1]) {
      C('Lateral', [d * 1.09, 0.525, -0.027], [0.104, 0.904, 0.96], 'canela', caja);
      C('Taco', [d * 0.871, 0.061, 0.09], [0.31, 0.12, 0.58], b, caja);
    }
    C('Fondo', [0, 0.105, 0], [2.18, 0.115, 0.89], b, caja);
    for (let z of [-0.457, 0.455])
      for (let i = 0; i < 3; i++) C('Duela', [0, 0.274 + i * 0.263, z], [2.221, 0.255, 0.075], i === 1 ? 'miel' : '#cb7435', caja);
    for (let d of [-1, 1]) {
      C('Herraje', [d * 0.848, 0.533, 0.507], [0.14, 0.815, 0.058], mundo, caja);
      for (let j of [0.26, 0.764]) disco(caja, d * 0.848, j, 0.55, 0.031, 0.043, oro);
    }
    let tapa = G('Tapa', [0, 0.994, -0.486], caja);
    C('Cubierta', [0, 0.084, 0.482], [2.413, 0.153, 1.036], b, tapa);
    C('Tapa pintada', [0, 0.157, 0.482], [2.271, 0.068, 0.974], mundo, tapa);
    for (let d of [-1, 1]) P('Bisagra', [d * 0.71, 0.994, -0.486], [d * 0.99, 0.994, -0.486], 0.071, oro, caja);
    mov(tapa, 'x', u => -1.572 * (r(0.03, 0.235, u) - r(0.8, 0.99, u)));
    const bicho = ave(caja, [0, 0.434, 0.081], 0.53, true);
    mov(bicho, 'p', u => [0, 0.432 + 1.223 * (r(0.223, 0.42, u) - r(0.611, 0.79, u)), 0.081]);
    const palo = P('Varilla de elevación', [0, 0, 0], [0, 1.253, 0], 0.027, 'laton', caja);
    const guía = G('Vástago', [0, 0.16, 0.066], caja);
    guía.add(palo);
    const tr = G('Perno', [0, 0, 0], guía);
    tr.add(palo);
    mov(tr, 's', u => [1, 0.09 + 0.913 * (r(0.223, 0.42, u) - r(0.611, 0.79, u)), 1]);
    palo.position.y = 0.626;
    disco(caja, 0, 0.572, 0.525, 0.078, 0.245, oro);
    pluma(caja, 0, 0.572, 0.599, 0.913, -0.45);
    for (let d of [-1, 1]) fruto(caja, d * 0.474, 0.539, 0.534, 0.146, mundo);
  }
  if (mes === 2) {
    for (let [d, h] of [
      [-1, 1.02],
      [1, 0.82],
      [0, 1.05],
    ]) {
      let x = d * 1.42;
      P('Rama', [d * 1.26, 0.007, -0.288], [x, h, -0.288], 0.043, pino, s);
      perfil(s, x, 0.214, -0.21, 1.63, hoja);
      if (d) fruto(s, x, h, -0.205, 0.444, d === 1 ? '#f58d94' : '#e95880', 7);
    }
    const insecto = G('Mariposa', [0, 1.43, 0.118], s);
    for (let d of [-1, 1]) {
      let wing = G('Ala', [0.06 * d, 0, -0.012], insecto);
      for (let k of [0, 1]) {
        let x = d * (k ? 0.452 : 0.62),
          y = k ? -0.278 : 0.303;
        B('Contorno', [x, y, 0], [k ? 0.544 : 0.784, k ? 0.37 : 0.51, 0.107], mundo, wing, [0, 0, d * (k ? -0.55 : 0.51)], 22, 10);
        B('Esmalte', [x, y, 0.064], [k ? 0.466 : 0.713, k ? 0.298 : 0.414, 0.079], k ? c : rosa, wing, [0, 0, d * (k ? -0.55 : 0.51)], 20, 9);
        if (!k && d === 1) pluma(wing, x + 0.078, y + 0.084, 0.164, 1.235, -0.52);
        else {
          B('Óvalo', [x * 1.177, y * 1.215, 0.146], [0.158, 0.143, 0.032], nieve, wing);
          B('Centro', [x * 1.177, y * 1.215, 0.181], [0.094, 0.088, 0.031], a, wing);
        }
      }
      H(
        'Antena',
        [
          [0, 0.39, 0],
          [d * 0.122, 0.701, 0],
          [d * 0.238, 0.723, 0],
        ],
        0.019,
        tinta,
        insecto
      );
      B('Punta', [d * 0.238, 0.723, 0], 0.052, 'oro', insecto);
      mov(wing, 'y', u => d * (0.098 + 0.856 * arco(u, 5)));
    }
    B('Abdomen', [0, -0.075, 0.115], [0.146, 0.534, 0.147], tinta, insecto);
    B('Cabeza', [0, 0.353, 0.139], 0.193, 'nogal', insecto);
    for (let d of [-1, 1]) ojo(insecto, d * 0.068, 0.379, 0.305, 0.034);
    P('Montura', [0, 0.857, -0.283], [0, 1.43, 0.061], 0.039, pino, s);
  }
  if (mes === 3) {
    pieDe(0, 1.079);
    L(
      'Pie de balancín',
      [0, 0.15, -0.107],
      [
        [-0.469, 0],
        [0, 0.949],
        [0.469, 0],
      ],
      0.26,
      mundo,
      s
    );
    C('Zócalo', [0, 0.108, 0], [1.2, 0.173, 0.631], b, s);
    const br = G('Balanza', [0, 1.079, 0.145], s);
    C('Brazo', [0, 0, 0], [3.466, 0.145, 0.262], b, br);
    for (let d of [-1, 1]) {
      const vaso = G('Cuenco', [d * 1.272, 0.067, 0], br);
      D('Base', [0, 0.068, 0], 0.443, 0.103, mundo, vaso);
      R('Ribete', [0, 0.124, 0], 0.447, 0.045, remate, vaso, ff);
      for (let i = 0; i < (d < 0 ? 1 : 2); i++) {
        let x = d < 0 ? 0 : i * 0.405 - 0.202,
          y = d < 0 ? 0.568 : 0.358,
          h = d < 0 ? 0.444 : 0.224;
        B('Mango', [x, y, 0], [h * 0.82, h * 1.079, h * 0.73], i ? hoja : '#ffa638', vaso, [0, 0, 0.347], 18, 11);
        P('Pecíolo', [x, y + 0.899 * h, 0], [x - 0.081, y + h * 1.296, 0], 0.024, b, vaso);
        B('Hoja', [x + 0.067, y + h * 1.203, 0.022], [h * 0.48, h * 0.18, 0.051], pino, vaso, [0, 0, 0.217]);
      }
      if (d < 0) pluma(vaso, 0.118, 0.729, 0.314, 1.01, -0.46);
    }
    mov(br, 'z', u => 0.26 * Math.cos(tau * u * 2.55) * (1 - r(0.3, 0.864, u)) + 0.26 * r(0.89, 1, u));
    par(0, 1.079, 0.33, 0.132);
  }
  if (mes === 4) {
    let arcoPuente = [];
    for (let j = 0; j <= 36; j++) {
      let q = (PI * j) / 36;
      arcoPuente.push([1.938 * Math.cos(q), 0.349 + 1.423 * Math.sin(q), -0.192]);
    }
    H('Arco', arcoPuente, 0.149, m === 1 ? 'lino' : b, s, 36, 10);
    for (let j = 0; j < 13; j++) {
      let k = (j * PI) / 12;
      let x = 1.937 * Math.cos(k),
        y = 0.348 + 1.423 * Math.sin(k);
      P('Poste', [x, y, -0.205], [x, y + 0.422, -0.205], 0.034, 'nogal', s);
      B('Remate', [x, y + 0.422, -0.205], 0.056, remate, s);
    }
    H(
      'Pasamanos',
      arcoPuente.map(([x, y, z]) => [x, y + 0.419, z]),
      0.038,
      remate,
      s,
      36
    );
    C('Carril', [0, 0.16, 0.198], [3.932, 0.312, 0.51], 'agua', s);
    for (let i = -6; i <= 6; i++) B('Ola', [i * 0.294, 0.287, 0.427], [0.189, 0.086, 0.043], i % 2 ? 'menta' : 'lago', s);
    const cang = G('Cangrejo', [0, 0.665, 0.199], s);
    mov(cang, 'p', u => [-1.084 + 2.168 * arco(u), 0.69, 0.199]);
    B('Caparazón', [0, 0, 0], [0.48, 0.277, 0.294], '#ec5a34', cang, null, 20, 11);
    for (let d of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        let pata = G('Pata', [d * (0.117 + j * 0.098), -0.076, -0.09 + j * 0.084], cang);
        H(
          'Pata de cangrejo',
          [
            [0, 0, 0],
            [d * 0.154, -0.071, 0.07],
            [d * 0.209, -0.27, 0.083],
          ],
          0.039,
          '#bb4027',
          pata,
          6,
          6
        );
        mov(pata, 'y', u => 0.43 * Math.sin(tau * u * 8 + j * 2 + d) * Math.sin(PI * u));
      }
      B('Blanco', [d * 0.191, 0.21, 0.161], 0.118, nieve, cang);
      ojo(cang, d * 0.181, 0.221, 0.269, 0.06);
      const pin = G('Pinza', [d * 0.33, 0.065, 0.08], cang);
      P('Articulación', [0, 0, 0], [d * 0.297, 0.196, 0], 0.062, flor, pin);
      B('Pinza', [d * 0.324, 0.232, 0.051], [0.175, 0.211, 0.137], 'rojo', pin);
      for (let j of [-1, 1]) B('Dedos', [d * 0.31 + j * 0.086, 0.372, 0.031], [0.059, 0.116, 0.078], 'coral', pin, [0, 0, -0.234 * j]);
      if (d === 1) pluma(pin, 0.33, 0.244, 0.2, 0.691, -0.19);
      mov(pin, 'z', u => d * 0.27 * Math.sin(6 * tau * u));
    }
  }
  if (mes === 5) {
    D('Soporte', [-0.838, 0.092, -0.146], 0.36, 0.17, mundo, s);
    P('Columna', [-0.838, 0.158, -0.146], [-0.838, 1.69, -0.146], 0.104, b, s);
    P('Eje', [-0.838, 1.616, -0.16], [-0.838, 1.616, 0.316], 0.082, bronce, s);
    let jarro = G('Cántaro', [-0.838, 1.616, 0.083], s);
    B('Barro', [0, -0.089, 0], [0.522, 0.526, 0.454], '#d2683d', jarro, null, 24, 12);
    D('Cuello', [0, 0.428, 0], 0.291, 0.364, tierra, jarro);
    R('Boca', [0, 0.603, 0], 0.315, 0.069, remate, jarro, ff);
    D('Interior', [0, 0.614, 0], 0.289, 0.025, pico, jarro);
    R('Asa', [-0.444, 0.13, 0], 0.238, 0.058, tierra, jarro);
    P('Pitorro', [0.31, 0.133, 0], [0.744, 0.531, 0], 0.155, tierra, jarro, 0.091, 15);
    R('Cinta', [0, -0.22, 0], 0.499, 0.041, mundo, jarro, ff);
    pluma(jarro, 0, -0.018, 0.477, 1.158, -0.389);
    mov(jarro, 'z', u => -0.13 - 1.005 * (r(0.13, 0.315, u) - r(0.527, 0.736, u)));
    const x = 0.429;
    D('Tiesto', [x, 0.246, 0.118], 0.391, 0.45, tierra, s);
    R('Borde', [x, 0.464, 0.118], 0.427, 0.069, remate, s, ff);
    D('Tierra', [x, 0.455, 0.118], 0.427, 0.057, 'cacao', s);
    H(
      'Tallo',
      [
        [x, 0.478, 0.118],
        [0.746, 0.698, 0.13],
        [1.223, 1.288, 0.142],
      ],
      0.051,
      pino,
      s
    );
    perfil(s, 0.821, 0.772, 0.046, 1.15, hoja);
    let planta = fruto(s, 1.234, 1.285, 0.13, 0.219, rosa, 7);
    mov(planta, 's', u => Array(3).fill(0.135 + 0.414 * (r(0.48, 0.726, u) - r(0.912, 1, u))));
    for (let i = 0; i < 3; i++) {
      let gota = B('Gota de vidrio', [0, 0, 0], [0.043, 0.092, 0.055], celeste, s);
      mov(gota, 'p', u => {
        // Bajo el borde del tiesto, ya recogida, la gota vuelve al pitorro antes de otra vuelta.
        const w = r(0.286 + i * 0.068, 0.426 + i * 0.068, u) - r(0.64, 0.85, u);
        return [-0.04 + 0.414 * w, 0.996 - 0.552 * w * w, 0.095];
      });
      mov(gota, 's', u =>
        [0.044, 0.095, 0.054].map(k => k * (0.01 + 0.99 * (r(0.286 + i * 0.068, 0.31 + i * 0.068, u) - r(0.412 + i * 0.068, 0.426 + i * 0.068, u))))
      );
    }
  }
  if (mes === 6) {
    D('Soporte', [0, 0.131, 0], 1.057, 0.254, mundo, s, 44);
    C('Base de observación', [0, 0.286, 0.01], [2.189, 0.124, 0.39], b, s);
    const y = 1.41;
    P('Soporte del sol', [0, 0.218, -0.26], [0, y, -0.26], 0.091, b, s);
    for (let i = 0; i < 16; i++) {
      let k = (i * tau) / 16;
      L(
        'Rayo',
        [0.701 * Math.sin(k), y + 0.701 * Math.cos(k), -0.177],
        [
          [0, 0.328],
          [0.143, -0.044],
          [-0.143, -0.044],
        ],
        0.142,
        i % 2 ? 'miel' : 'oro',
        s,
        [0, 0, -k]
      );
    }
    disco(s, 0, y, -0.07, 0.149, 0.756, '#ffb53a');
    R('Borde de poniente', [0, y, 0.018], 0.675, 0.042, nieve, s);
    for (const d of [-1, 1]) {
      ojo(s, d * 0.291, 1.494, 0.011, 0.081);
      B('Mejilla', [d * 0.438, 1.318, 0.026], [0.108, 0.055, 0.023], rosa, s);
    }
    H(
      'Sonrisa',
      [
        [-0.198, 1.277, 0.029],
        [0, 1.196, 0.036],
        [0.198, 1.277, 0.029],
      ],
      0.028,
      tinta,
      s
    );
    const brazo = G('Luna', [0, 0.346, 0.226], s);
    P('Brazo', [0, 0.01, 0], [0, y - 0.346, 0], 0.042, bronce, brazo);
    disco(brazo, 0, y - 0.346, 0.023, 0.117, 0.592, '#223653');
    R('Limbos', [0, y - 0.346, 0.081], 0.562, 0.025, 'menta', brazo);
    for (let j = 0; j < 6; j++)
      B('Cráter', [0.388 * Math.sin(j * 1.047), y - 0.346 + 0.386 * Math.cos(j * 1.047), 0.097], [0.085, 0.077, 0.026], '#47607a', brazo);
    pluma(brazo, 0, y - 0.346, 0.132, 1.366, -0.422);
    mov(brazo, 'z', u => 1.246 * Math.cos(tau * u));
    par(0, 0.346, 0.28, 0.108);
  }
  if (mes === 7) {
    for (let [i, d] of [
      [0, -1],
      [1, 1],
    ]) {
      let z = -0.304 + i * 0.779,
        y = i === 0 ? 0.755 : 0.146;
      C('Grada', [0, y * 0.5, z], [4.078, y, 0.45], i === 0 ? mundo : 'miel', s);
      C('Carril', [0, y, z], [4.16, 0.072, 0.621], i === 0 ? remate : mundo, s);
      let car = G('Corredor', [0, y, z], s);
      let v = u => (i === 0 ? r(0.021, 0.745, u) : r(0.2, 0.686, u));
      mov(car, 'p', u => [-1.194 + 2.26 * v(u), y + 0.135, z]);
      B('Pie', [0, 0, 0], [0.675, 0.101, 0.263], i ? remate : 'menta', car);
      B('Cuello', [0.398, 0.194, 0], [0.147, 0.294, 0.173], i ? remate : 'menta', car, [0, 0, -0.28]);
      B('Cabeza', [0.49, 0.39, 0], [0.236, 0.199, 0.184], i ? remate : 'menta', car);
      for (let u of [-1, 1]) {
        P('Antena', [0.473, 0.483, u * 0.066], [0.555 + u * 0.122, 0.698, u * 0.098], 0.019, b, car);
        B('Ojo', [0.555 + u * 0.122, 0.698, u * 0.098], 0.06, nieve, car);
        ojo(car, 0.567 + u * 0.122, 0.706, u * 0.098 + 0.047, 0.034);
      }
      let con = G('Concha', [-0.109, 0.382, 0], car);
      B('Concha', [0, 0, 0], [0.422, 0.409, 0.266], i ? flor : c, con, null, 21, 11);
      H(
        'Espiral',
        Array.from({ length: 46 }, (_, j) => {
          const k = j / 45,
            l = 0.015 + 0.321 * k;
          return [l * Math.cos(1.68 * tau * k), l * Math.sin(1.68 * tau * k), 0.266 * Math.sqrt(1 - (l / 0.416) ** 2)];
        }),
        0.034,
        nieve,
        con,
        40
      );
      if (i === 1) pluma(con, -0.032, 0.014, 0.303, 0.692, -0.332);
      mov(con, 'z', u => 0.095 * Math.sin(7 * tau * u) * Math.sin(PI * v(u)));
    }
    P('Llegada', [1.826, 0.15, -0.026], [1.826, 2.14, -0.026], 0.032, bronce, s);
    L(
      'Bandera',
      [1.826, 2.138, -0.015],
      [
        [0, 0],
        [-0.539, -0.127],
        [0, -0.296],
      ],
      0.022,
      flor,
      s
    );
    for (let x of [-1.625, 1.626]) perfil(s, x, 0.791, -0.438, 0.928, hoja);
  }
  if (mes === 8) {
    for (let d of [-1, 1]) {
      const x = 0.912 * d;
      D('Peana', [x, 0.092, 0], 0.463, 0.18, b, s);
      P('Vástago', [x, 0.13, 0], [x, 0.88, 0], 0.066, bronce, s);
      const g = G('Gigante', [x, 0.64, 0], s);
      const gira = G('Giro', undefined, g);
      mov(g, 'z', u => -d * 0.134 * Math.cos(2 * tau * u));
      mov(gira, 'y', u => -d * (0.12 + 0.6 * arco(u, 2)));
      const cuerpo = G('Títere', undefined, gira);
      mov(cuerpo, 'p', u => [0, 0.126 * arco(u + d * 0.062, 4), 0]);
      torno(
        'Túnica',
        [0, -0.347, 0],
        [
          [0, 0],
          [0.472, 0],
          [0.467, 0.12],
          [0.258, 0.844],
          [0, 0.871],
        ],
        d === 1 ? a : c,
        cuerpo,
        20
      );
      for (let j of [0, 1, 2]) R('Galón', [0, -0.292 + j * 0.135, 0], 0.466 - j * 0.043, 0.022, remate, cuerpo, ff);
      if (d < 0) pluma(cuerpo, 0, 0.12, 0.394, 0.827, -0.279);
      else fruto(cuerpo, 0, 0.12, 0.394, 0.125, rosa);
      for (let v of [-1, 1]) {
        P('Manga', [v * 0.223, 0.416, 0], [v * 0.498, 0.082, 0.042], 0.128, d === 1 ? a : c, cuerpo, 0.093);
        B('Guante', [v * 0.513, 0.068, 0.048], 0.108, nieve, cuerpo);
      }
      const cara = G('Máscara', [0, 0.853, 0], cuerpo);
      for (let k of [-1, 1]) {
        B('Oreja', [k * 0.348, 0.318, 0], [0.173, 0.161, 0.125], 'blanco', cara);
        B('Interior', [k * 0.348, 0.318, 0.076], [0.108, 0.098, 0.072], rosa, cara);
      }
      B('Cabeza', [0, 0, 0], [0.514, 0.436, 0.421], 'blanco', cara, null, 24, 11);
      for (let j of [-1, 1]) {
        ojo(cara, j * 0.208, 0.021, 0.391, 0.071);
        B('Rubor', [j * 0.304, -0.104, 0.347], [0.093, 0.054, 0.03], rosa, cara);
      }
      B('Hocico', [0, -0.111, 0.347], [0.207, 0.14, 0.121], 'crema', cara);
      B('Nariz', [0, -0.082, 0.476], [0.081, 0.057, 0.041], tinta, cara);
      if (d === -1) fruto(cara, -0.314, 0.256, 0.29, 0.166, rosa);
      else {
        D('Cinta', [0, 0.357, 0], 0.382, 0.101, mundo, cara);
        B('Pompón', [0, 0.469, 0], 0.137, remate, cara);
      }
    }
  }
  if (mes === 9) {
    for (let d of [-1, 1]) {
      const x = d * 1.403;
      C('Pie de husillo', [x, 0.832, 0], [0.192, 1.624, 0.382], b, s);
      C('Base', [x, 0.127, 0], [0.594, 0.173, 0.731], mundo, s);
      B('Tuerca', [x, 1.511, 0], 0.201, oro, s);
      D('Perno', [x, 1.541, 0], 0.107, 0.351, bronce, s);
    }
    const base = G('Rodillo', [0, 1.215, 0.025], s);
    mov(base, 'x', u => -tau * u);
    P('Tela de añil', [-1.18, 0, 0], [1.18, 0, 0], 0.731, '#233e83', base, 0.731, 44);
    P('Eje', [-1.673, 0, 0], [1.673, 0, 0], 0.088, bronce, base);
    for (let d of [-1, 1]) {
      P('Testa', [d * 1.17, 0, 0], [d * 1.246, 0, 0], 0.773, mundo, base, 0.773, 32);
      R('Orla', [d * 1.103, 0, 0], 0.734, 0.039, remate, base, [0, PI / 2, 0], 34);
    }
    for (let i = 0; i < 6; i++) {
      const g = G('Impresión', [0, 0, 0], base, [(i * PI) / 3, 0, 0]);
      for (let d of [-1, 0, 1]) {
        if (i === 2 && d === 0) pluma(g, 0, 0, 0.771, 1.324, -0.401);
        else if (i % 3 === 1) fruto(g, d * 0.689, 0, 0.772, 0.233, nieve, 6);
        else if (i % 3 === 0) E('Estampa', [d * 0.689, 0, 0.765], 0.239, nieve, g, null, 0.53, 8, 0.051);
        else perfil(g, d * 0.689, -0.124, 0.766, 0.894, celeste);
      }
    }
    P('Manubrio', [1.636, 0, 0], [1.636, 0.404, 0], 0.058, 'miel', base);
    P('Empuñadura', [1.591, 0.404, 0], [1.895, 0.404, 0], 0.071, bronce, base);
    C('Tintero', [0, 0.127, 0], [2.47, 0.254, 0.804], mundo, s);
    C('Tinta', [0, 0.244, 0.125], [2.25, 0.09, 0.485], '#4057b9', s);
  }
  if (mes === 10) {
    let o = G('Hueco', [0, 0.08, -0.056], s);
    C('Fondo', [0, 1.022, -0.319], [1.798, 2.18, 0.251], tinta, o);
    for (let d of [-1, 1]) {
      C('Corteza', [d * 0.932, 1.057, -0.05], [0.237, 2.252, 0.519], b, o);
      let post = G('Postigo', [d * 0.831, 1.083, 0.338], o);
      C('Ventana', [-d * 0.412, 0, 0], [0.805, 1.88, 0.133], d === 1 ? mundo : c, post);
      for (let y of [-0.647, 0.647]) {
        C('Refuerzo', [-d * 0.412, y, 0.072], [0.805, 0.104, 0.052], remate, post);
        B('Clavo', [-d * 0.615, y, 0.126], 0.04, oro, post);
      }
      B('Tirador', [-d * 0.652, -0.103, 0.14], 0.078, oro, post);
      fruto(post, -d * 0.335, 0.354, 0.088, 0.199, nieve, 6);
      mov(post, 'y', u => d * 1.96 * (r(0.038, 0.249, u) - r(0.759, 0.952, u)));
      for (let j = 0; j < 3; j++) perfil(o, d * (1.11 + j * 0.215), 0.03 + j * 0.23, 0.015, 1.134, j % 2 ? hoja : pino);
    }
    C('Umbral', [0, 0.024, 0.004], [2.241, 0.187, 0.762], tierra, o);
    C('Dintel', [0, 2.128, 0.088], [2.285, 0.208, 0.592], tierra, o);
    B('Búho', [0, 0.755, 0], [0.494, 0.649, 0.183], 'miel', o, null, 18, 10);
    let cab = G('Mirada', [0, 1.365, 0], o);
    mov(cab, 'z', u => 0.38 * Math.sin(u * tau * 2) * Math.sin(PI * u));
    B('Cabeza', [0, 0, 0], [0.612, 0.479, 0.175], tierra, cab, null, 20, 10);
    for (let d of [-1, 1]) {
      B('Plumaje', [d * 0.409, 0.707, 0], [0.177, 0.364, 0.137], b, o, [0, 0, d * 0.27]);
      B('Ojo', [d * 0.241, 0.034, 0.119], [0.262, 0.28, 0.093], nieve, cab);
      ojo(cab, d * 0.229, 0.066, 0.202, 0.109);
      L(
        'Orejas',
        [d * 0.431, 0.261, 0],
        [
          [-0.142, -0.12],
          [0.133, -0.128],
          [d * 0.142, 0.33],
        ],
        0.156,
        b,
        cab
      );
      B('Garra', [d * 0.176, 0.187, 0.117], [0.135, 0.096, 0.095], 'oro', o);
    }
    L(
      'Pico',
      [0, -0.114, 0.203],
      [
        [0, -0.143],
        [0.116, 0.053],
        [-0.116, 0.053],
      ],
      0.086,
      'oro',
      cab
    );
    pluma(o, 0, 0.684, 0.204, 1.217, -0.451);
  }
  if (mes === 11) {
    D('Pedestal', [0, 0.109, 0], 0.521, 0.212, mundo, s);
    P('Torre', [0, 0.176, -0.084], [0, 1.287, -0.084], 0.065, bronce, s);
    R('Manivela', [0, 0.633, 0.081], 0.378, 0.047, b, s);
    const g = G('Rueda', [0, 0.633, 0.075], s);
    mov(g, 'z', u => -tau * 4 * u);
    for (let i = 0; i < 3; i++) P('Radio', [0, 0, 0], [0.381 * Math.sin((i * tau) / 3), 0.381 * Math.cos((i * tau) / 3), 0], 0.027, remate, g);
    disco(g, 0, 0, 0, 0.195, 0.088, oro);
    B('Mango', [0, 0.379, 0.086], 0.085, 'coral', g);
    const f = G('Pájaro', [0, 1.531, 0.083], s);
    B('Pecho', [0, -0.116, 0], [0.263, 0.313, 0.385], mundo, f);
    B('Testa', [0, 0.215, 0.075], [0.366, 0.335, 0.363], a, f);
    for (let d of [-1, 1]) {
      B('Antifaz', [d * 0.13, 0.263, 0.385], [0.158, 0.115, 0.052], tinta, f);
      ojo(f, d * 0.144, 0.267, 0.446, 0.064);
      let al = G('Ala', [d * 0.247, 0.007, 0], f);
      B('Hombro', [0, 0, 0], 0.109, bronce, al);
      for (let j = 0; j < 4; j++) {
        B(
          'Remera',
          [(0.557 + 0.123 * j) * d, 0.024 * j, j * 0.12 - 0.21],
          [0.634 + 0.134 * j, 0.086, 0.111],
          [mundo, 'coral', celeste, c][j],
          al,
          [0, -d * 0.025 * j, 0],
          19,
          7
        );
      }
      if (d === 1) pluma(al, 1.242, 0.07, 0.279, 0.917, -1.308);
      mov(al, 'z', u => d * (0.41 * Math.sin(4 * tau * u) - 0.015));
    }
    P('Pico', [0, 0.148, 0.366], [0, 0.07, 0.685], 0.1, 'miel', f, 0.013, 8);
  }
  if (mes === 12) {
    const x = 1.438;
    P('Tronco', [x, 0.055, -0.142], [x, 0.808, -0.142], 0.103, b, s);
    for (let d of [-1, 1]) P('Rama', [x, 0.303, -0.118], [x + 0.502 * d, 0.85, 0.054], 0.075, b, s, 0.037);
    for (let i = 0; i < 5; i++) R('Nido', [x, 0.698 + i * 0.058, 0.114], 0.29 + 0.065 * i, 0.049, [b, 'canela', tierra, 'miel', 'canela'][i], s, ff);
    C('Guía de vuelo', [0, 0.165, -0.268], [3.858, 0.238, 0.202], mundo, s);
    const carro = G('Soporte', [-1, 0, 0.025], s),
      avance = u => r(0.151, 0.885, u);
    mov(carro, 'p', u => [-1.322 + 2.403 * avance(u), 0, 0.027]);
    P('Varilla', [0, 0.184, -0.271], [0, 1.411, -0.271], 0.026, bronce, carro);
    P('Gozne', [0, 1.409, -0.271], [0, 1.409, 0.145], 0.032, bronce, carro);
    const brazo = G('Vuelo', [0, 1.408, 0.154], carro);
    P('Pivote', [0, 0, 0], [0.357, 0, 0], 0.022, 'laton', brazo);
    mov(brazo, 'z', u => PI * (1 - avance(u)));
    let vuelo = G('Nave', [0.357, 0, 0], brazo);
    mov(vuelo, 'z', u => -PI * (1 - avance(u)) - 0.18 * Math.sin(PI * avance(u)));
    const pajaro = ave(vuelo, [0, 0, 0.11], 0.764, true, true);
    for (let i = 0; i < 3; i++) perfil(s, -1.655 + i * 0.314, 0.092, 0.058, 1.21, i % 2 ? pino : hoja);
  }

  unir(root, ejes);
  const en = u => {
    for (const cambia of anim) cambia(u);
  };
  en(0);
  return { root, en };
}
