// Enseres de la costa para las nueve fiestas del Libro. Medidas locales de la pieza original.
// Un dibujo adicional sólo mientras la pieza está a la vista.
import * as T from 'three';
import { Modelo } from './util.js';
import { mate, RUIDO } from './materiales.js';

const lados = [-1, 1], giro = Math.PI * 2;
const ROJO = '#d74d46', PANO = '#fff1c8', TURQUESA = '#238a8a', AZUL = '#174969', ORO = '#ffbf4f';
const BRONCE = ['#824121', '#eab45f'], CORDON = ['#bb844c', '#ffe5a4'], TABLA = ['#764124', '#cc8352'];

function aro(m, x, y, z, r, tubo, color, dePie = false) {
  m.pon(new T.TorusGeometry(r, tubo, 5, 24), color, { x, y, z, rx: dePie ? 0 : Math.PI / 2 });
}
function cabo(m, puntos, r, color = CORDON, n = 12) {
  m.tubo(puntos, r, color, { n: 5, tramos: n, tapas: false });
}

function pie(m, x, z, r, h, color = TURQUESA) {
  m.hueso = 0;
  m.torno([[r, 0], [r * 1.1, h * .5], [r, h], [0, h]], TABLA, { x, z, n: 14 });
  m.hueso = 1;
  for (const k of [.14, .8]) aro(m, x, h * k, z, r * 1.036, .041, BRONCE);
  m.cil(r * 1.12, r * 1.12, h * .24, color, { x, y: h * .48, z, n: 14 });
}

function alianzas(m) {
  for (const k of lados) {
    pie(m, k * 2.35, 0, .39, .91, PANO);
    aro(m, k * .215, 4.66, .345 - k * .052, .347, .049, ['#ba722d', '#ffe589'], true);
    cabo(m, [[0, 5, .23], [k * .87, 5.14, .21], [k * 2.26, 3.17, .13], [k * 2.38, .57, .13]], .064, PANO, 22);
    m.hueso = 2;
    for (let j = 0; j < 4; j++) {
      const d = k * (2.6 + j * .087);
      cabo(m, [[k * 2.45, 2.64, 0], [d, 2.45, .12], [k * 2.62, 1.32, .07], [k * 2.46, .72, .1]], .049, j === 3 ? '#f6b397' : PANO);
    }
  }
}

function cumple(m) {
  // Los regalos, las velas y los vasos quedan en su sitio. El paño cae por delante del mantel.
  m.hueso = 2;
  m.caja(1.08, .66, .03, TURQUESA, { y: .89, z: 1.164 });
  for (const k of lados) m.caja(.045, .66, .028, PANO, { x: .457 * k, y: .89, z: 1.19 });
  m.hueso = 1;
  aro(m, 0, .887, 1.197, .215, .025, ORO, true);
  for (let i = 0; i < 8; i++) {
    const a = i * giro / 8;
    m.cil(.065, 0, i % 2 ? .122 : .218, i % 2 ? ORO : PANO, { x: -.088 * Math.sin(a), y: .887 + .088 * Math.cos(a), z: 1.2, rz: a, n: 4 });
    m.cil(.014, .022, .114, PANO, { x: (i - 3.5) * .13, y: .51, z: 1.162, n: 5 });
  }
  for (const x of lados) for (const z of lados) pie(m, x * 2, z * .85, .131, .31);
}

function cruz(m) {
  // La fruta del Día de la Cruz queda rodeada por tejido de tule y conchas.
  for (let j = 0; j < 3; j++) aro(m, 0, .077 + j * .079, 0, 1.318 - j * .064, .052, j === 1 ? '#9b6436' : CORDON);
  m.hueso = 1;
  for (let j = 0; j < 15; j++) {
    const a = giro * j / 15;
    m.en({ x: Math.sin(a) * 1.345, z: Math.cos(a) * 1.345, ry: a }, () => {
      m.esfera(.061, TURQUESA, { y: .162, n: 6 });
      for (let k = -2; k <= 2; k++) m.esfera(.036, k % 2 ? PANO : '#ffa782',
        { x: k * .054, y: .109, z: .08, sy: 2.23, rz: -.26 * k, n: 5, m: 4 });
    });
  }
}

function palmas(m) {
  for (const k of lados) {
    pie(m, k * 1.95, 0, .42, .89, ROJO);
    for (let i = 0; i < 6; i++) {
      const r = .29 + i * .17, h = 2.81 - i * .235, x = k * (1.92 + r);
      m.hueso = 0;
      cabo(m, [[k * 1.95, .86, .21], [k * (1.95 + r * .25), 1.33, .22], [x, h, .19]], .039, '#669343', 5);
      m.hueso = 2;
      for (let j = 0; j < 5; j++) m.esfera(.072, [PANO, '#f6878a', ORO][i % 3],
        { x: x + Math.sin(j * 1.257) * .095, y: h + Math.cos(j * 1.257) * .095, z: .204, n: 6, m: 4 });
    }
  }
}

function circo(m) {
  m.hueso = 1;
  aro(m, 0, .1, 0, 1.239, .039, TURQUESA);
  aro(m, 0, .566, 0, 1.191, .037, BRONCE);
  // El doble zigzag de un tambor, entre las estrellas de la tarima.
  for (let j = 0; j < 10; j++) {
    const a = (j + .5) * giro / 10;
    for (const k of lados) {
      const b = a + k * .135;
      cabo(m, [[Math.sin(a) * 1.245, .1, Math.cos(a) * 1.245],
        [Math.sin(b) * 1.18, .573, Math.cos(b) * 1.18]], .023, PANO, 1);
    }
  }
}

function pantalla(m) {
  for (const k of lados) {
    pie(m, k * 4.04, 0, .387, .65, AZUL);
    // Dos cortinas estrechas, por fuera de la superficie que recibe la película.
    m.hueso = 2;
    for (let j = 0; j < 5; j++) {
      const x = k * (4.07 + j * .127);
      cabo(m, [[x, 7.06, .045], [x, 5.87, .12 + j % 2 * .093], [4.096 * k, 3.79, .127], [x, 2.26, .13]],
        .092, j === 4 ? ORO : j % 2 ? '#a33140' : ROJO, 13);
    }
    m.hueso = 1;
    aro(m, k * 4.066, 3.8, .11, .199, .041, ORO);
  }
  cabo(m, [[-4.04, 7.23, .045], [0, 7, .045], [4.04, 7.23, .045]], .034, CORDON, 24);
  m.hueso = 3;
  for (let j = -7; j <= 7; j++) {
    const x = j * .536;
    m.esfera(.088, ['#ffda80', '#f69866', '#ffe6ad'][(j + 7) % 3], { x, y: 6.948 + .014 * x * x, z: .053, n: 7, m: 5 });
  }
}

function mercado(m) {
  // Los compradores y la abuela pasan detrás. Los pies caen en las esquinas delanteras de la manta.
  for (const k of lados) {
    const x = k * 3.42;
    pie(m, x, 1.15, .147, .48);
    m.hueso = 0;
    m.cil(.074, .067, 4.68, TABLA, { x, y: 2.34, z: 1.15, n: 9 });
    m.cil(.063, .063, 3.73, TABLA, { x, y: 4.91, z: -.55, rx: Math.PI / 2 + .16, n: 8 });
    cabo(m, [[x, 3.64, 1.15], [x, 5.04, -.66]], .058, TABLA, 1);
  }
  m.hueso = 2;
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * .575, c = i % 2 ? PANO : i % 4 ? TURQUESA : AZUL;
    m.caja(.577, .061, 3.744, c, { x, y: 4.98, z: -.55, rx: .16 });
    m.caja(.577, .191, .076, c, { x, y: 4.591, z: 1.297 });
    m.cil(.286, .286, .066, c, { x, y: 4.52, z: 1.295, rx: Math.PI / 2, n: 14 });
  }
  m.hueso = 1;
  for (const z of [-2.38, 1.29]) m.cil(.068, .068, 7.61, BRONCE, { x: 0, y: 4.92 - z * .16 - .088, z, rz: Math.PI / 2, n: 9 });
}

function fogata(m) {
  m.hueso = 1;
  for (const h of [.17, .366]) aro(m, 0, h, 0, 1.55, .047, ['#553431', '#bd7440']);
  for (let j = 0; j < 14; j++) {
    const a = giro * j / 14;
    m.en({ x: 1.55 * Math.sin(a), z: 1.55 * Math.cos(a), ry: a }, () => {
      m.cil(.047, .067, .379, BRONCE, { y: .19, n: 6 });
      m.esfera(.072, '#cf924e', { y: .387, n: 6, m: 4 });
      m.hueso = 3;
      m.caja(.112, .095, .046, '#ff8835', { y: .27, z: .067, rz: .785 });
      m.hueso = 1;
    });
  }
}

function premio(m) {
  // La cinta del ganador se sigue entregando por el otro lado.
  m.cil(.106, .106, .339, PANO, { x: -.387, y: 1.475, z: .091, n: 10 });
  for (const y of [1.34, 1.63]) m.cil(.172, .172, .049, TABLA, { x: -.387, y, z: .091, n: 14 });
  m.hueso = 2;
  for (let j = 0; j < 10; j++) {
    const a = giro * j / 10;
    m.en({ x: Math.sin(a) * .9, z: Math.cos(a) * .9, ry: a, rx: -.119 }, () => {
      m.caja(.33, .33, .042, j % 2 ? ROJO : PANO, { y: .653, z: .048, rz: .785 });
      m.caja(.16, .16, .049, j % 2 ? ORO : TURQUESA, { y: .653, z: .081, rz: .785 });
    });
  }
}

const OFICIO = { arco: alianzas, pastel: cumple, 'cruz de mayo': cruz, 'arco de mayo': palmas,
  'tarima del circo': circo, sabana: pantalla, canastos: mercado, fogata, 'mesa del premio': premio };

export function visteLaFiesta(pieza) {
  const nombre = pieza.userData.nombre;
  const cual = nombre?.startsWith('sabana ') ? 'sabana' : nombre;
  if (!Object.hasOwn(OFICIO, cual) || pieza.userData.guarnicion) return;
  const m = new Modelo();
  OFICIO[cual](m);
  const o = new T.Mesh(m.geometria(), mate({}, {
    cabezaV: 'attribute float hueso; varying float vClase; varying vec3 vTejido;',
    vertice: 'vClase = hueso; vTejido = position;',
    cabeza: 'varying float vClase; varying vec3 vTejido;\n' + RUIDO,
    color: `
      vec2 q = vec2(vTejido.x+.65*vTejido.z,vTejido.y+.23*vTejido.z);
      float cerca = 1. - smoothstep(.008,.063,length(fwidth(q)));
      if (vClase < .5) {
        float veta = ruido(q * vec2(5.,2.));
        diffuseColor.rgb *= .84 + .22*veta + .088*sin(q.x*77. + 6.*veta)*cerca;
      } else if (vClase > 1.5 && vClase < 2.5) {
        diffuseColor.rgb *= .96 + cerca*(.088*sin(146.*q.x)*sin(131.*q.y) + .055*sin(q.x*27.));
      }`,
    brillo: `
      if (vClase > .5 && vClase < 1.5) outgoingLight += .23 * pow(max(dot(normalize(vViewPosition),normal),0.),16.);
      if (vClase > 2.5) outgoingLight += diffuseColor.rgb * (.26 + uNoche); `,
  }));
  o.name = 'Puerto · ' + cual;
  o.receiveShadow = true;
  o.castShadow = cual === 'canastos';
  o.layers.mask = pieza.layers.mask;
  pieza.add(o);
  pieza.userData.guarnicion = true;
}
