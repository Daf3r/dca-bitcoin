// Los valles de prueba. Cada vestido dice, por archivo de valle3d/fuente, qué texto se cambia por cuál (o una función que recibe el archivo entero).
// «hoy» es el valle de siempre. Nada de esto entra en la app: son bocetos para decidir.
import { hermanosEnLaCeiba } from './ceiba-hermanos.mjs';
import { conHermanos } from './hermanos.mjs';
import { hermanosEnLaOla } from './ola-hermanos.mjs';
import { conSombraLigera } from './sombra-ligera.mjs';
import { readFileSync } from 'node:fs';
import { montanas } from './montanas.mjs';
import { receta } from './recetas.mjs';

const extra = (n) => readFileSync(new URL(`./piezas/${n}.js`, import.meta.url), 'utf8');
const glsl = ([r, g, b]) => `vec3(${[r, g, b].map((v) => v.toFixed(3)).join(',')})`;

/** Otra silueta para la montaña: el camino, el río y los rellanos se acomodan solos sobre ella (terreno.js los proyecta). */
const silueta = (monte, ruta) => (t) => {
  let r = t.replace(/export const MONTE='([^']*)'/, (_, m) => `export const MONTE='${monte ?? m}';\nexport const MONTE_HOY='${m}'`);
  if (ruta) r = r.replace(/export const RUTA='([^']*)'/, (_, m) => `export const RUTA='${ruta}';\nexport const RUTA_HOY='${m}'`);
  else r += "\nexport const RUTA_HOY = RUTA;";
  return r;
};
/** Las siluetas y los suelos de cada montaña. Prado: dos verdes, uno claro y los dos de lo alto; piedra: cuatro tonos; y a qué altura empiezan la nieve y la roca. */
const SILUETA = {
  pinar: 'M130 905L250 812L330 716L398 650L470 548L545 488L640 452L735 430L800 352L872 300L950 268L1020 190L1107.7 148.8L1114.9 145.0L1119.7 143.2L1123.7 126.4L1136.5 112.0L1144.5 102.4L1162.1 92.8L1176.5 78.4L1187.7 108.8L1197.3 134.4L1212 160L1236 226L1282 268L1326 214L1362 172L1388 150L1408 186L1432 252L1500 330L1572 372L1640 470L1746 590L1850 700L1951.3 815L3871.3 880L-1651.0 880Z',
  piedra: 'M-260 880L20 838L240 776L430 700L590 606L720 508L830 408L920 316L1000 232L1060 176L1107.7 141L1122 122L1140 104L1162.1 90L1176.5 78.4L1190 100L1206 124L1224 150L1276 214L1340 300L1420 398L1510 492L1610 580L1730 664L1880 744L2060 806L3871.3 880L-1651.0 880Z',
  costa: 'M40 905L200 836L330 800L450 742L540 640L590 520L640 440L720 404L830 372L905 336L960 250L1010 186L1060 158L1107.7 146L1119.7 138L1136.5 112.0L1150 98L1162.1 90L1176.5 78.4L1192 92L1206 118L1222 150L1250 236L1290 330L1322 398L1410 430L1500 446L1546 520L1590 620L1660 700L1780 772L1951.3 830L3871.3 880L-1651.0 880Z',
  nieve: 'M120 905L260 806L350 700L420 640L470 520L520 440L548 408L590 470L640 500L700 420L760 330L800 262L838 330L880 352L940 292L1000 226L1060 176L1107.7 148.8L1123.7 126.4L1144.5 102.4L1162.1 92.8L1176.5 78.4L1187.7 108.8L1200 142L1222 206L1262 268L1296 300L1330 238L1356 196L1384 262L1420 340L1452 380L1486 330L1512 300L1546 390L1600 480L1690 570L1790 680L1880 760L1951.3 830L3871.3 880L-1651.0 880Z',
};
const SUELO = {
  pinar: { prado: [[0.165, 0.31, 0.085], [0.27, 0.4, 0.1], [0.46, 0.5, 0.15], [0.06, 0.18, 0.12], [0.11, 0.25, 0.12]], piedra: [[0.25, 0.2, 0.25], [0.5, 0.42, 0.4], [0.19, 0.14, 0.21], [0.62, 0.53, 0.47]], nieve: 47, roca: 21 },
  piedra: { prado: [[0.12, 0.36, 0.1], [0.24, 0.5, 0.1], [0.42, 0.6, 0.14], [0.05, 0.22, 0.09], [0.1, 0.32, 0.1]], piedra: [[0.075, 0.075, 0.1], [0.2, 0.18, 0.21], [0.05, 0.05, 0.075], [0.32, 0.24, 0.22]], nieve: 99, roca: 15 },
  costa: { prado: [[0.3, 0.42, 0.13], [0.42, 0.52, 0.16], [0.62, 0.62, 0.26], [0.14, 0.3, 0.12], [0.2, 0.38, 0.14]], piedra: [[0.42, 0.27, 0.16], [0.72, 0.5, 0.3], [0.33, 0.19, 0.13], [0.85, 0.66, 0.42]], nieve: 99, roca: 13 },
  nieve: { prado: [[0.62, 0.74, 0.76], [0.78, 0.87, 0.87], [0.9, 0.95, 0.95], [0.5, 0.65, 0.72], [0.66, 0.79, 0.84]], piedra: [[0.16, 0.24, 0.4], [0.36, 0.5, 0.68], [0.1, 0.17, 0.32], [0.56, 0.7, 0.84]], nieve: 24, roca: 12 },
  barro: { prado: [[0.2, 0.34, 0.1], [0.33, 0.44, 0.12], [0.55, 0.54, 0.2], [0.08, 0.22, 0.12], [0.14, 0.3, 0.13]], piedra: [[0.4, 0.17, 0.11], [0.68, 0.33, 0.2], [0.3, 0.11, 0.09], [0.8, 0.47, 0.3]], nieve: 99, roca: 17 },
  anil: { prado: [[0.1, 0.32, 0.2], [0.18, 0.42, 0.24], [0.36, 0.54, 0.3], [0.04, 0.2, 0.17], [0.08, 0.28, 0.21]], piedra: [[0.13, 0.17, 0.42], [0.28, 0.35, 0.66], [0.09, 0.11, 0.32], [0.45, 0.52, 0.78]], nieve: 44, roca: 19 },
};
const cambiaColores = (t, { prado, piedra }) => [
  ['mix(vec3(.150,.335,.120), vec3(.235,.430,.130)', `mix(${glsl(prado[0])}, ${glsl(prado[1])}`], ['vec3(.36,.52,.16)', glsl(prado[2])], ['mix(vec3(.050,.190,.140), vec3(.085,.255,.150)', `mix(${glsl(prado[3])}, ${glsl(prado[4])}`],
  ['mix(vec3(.130,.235,.330), vec3(.300,.440,.520)', `mix(${glsl(piedra[0])}, ${glsl(piedra[1])}`], ['mix(vec3(.085,.170,.275), vec3(.42,.53,.58)', `mix(${glsl(piedra[2])}, ${glsl(piedra[3])}`],
].reduce((q, [de, a]) => { if (!q.includes(de)) throw new Error(`suelo.js: no encuentro «${de}»`); return q.replace(de, a); }, t);
/** El suelo del valle, con los colores de `cual`; y una copia de cada uno (SUELOS) para las montañas que se ven a lo lejos. */
const suelo = (cual, ...mas) => [
  (t) => {
    const f = t.slice(t.indexOf('export function materialSuelo')), copia = (n, c) => `${(c ? cambiaColores(f, c) : f).replace('export function materialSuelo', `function suelo_${n}`)}`;
    const propio = cual ? cambiaColores(t, SUELO[cual]).replace('nieve = 38.2, roca = 19.5', `nieve = ${SUELO[cual].nieve}, roca = ${SUELO[cual].roca}`) : t;
    return `${propio}\n${copia('hoy')}\n${Object.entries(SUELO).map(([n, c]) => copia(n, c)).join('\n')}\nexport const SUELOS = { hoy: (o, q) => suelo_hoy({ ...o, nieve: 38 * q, roca: 19.5 * q }), ${Object.entries(SUELO).map(([n, c]) => `${n}: (o, q) => suelo_${n}({ ...o, nieve: ${c.nieve} * q, roca: ${c.roca} * q })`).join(', ')} };`;
  },
  ...mas,
];
const tejas = (tonos, orilla) => [
  [/TEJA = \[[^\]]*\]/, `TEJA = [${tonos.map((c) => `'${c}'`).join(', ')}]`],
  ["orilla = '#a83c2a'", `orilla = '${orilla}'`],
];
/** Las fachadas de la fila de atrás. */
const fachadas = (c) => [
  (t) => { let i = 0; return t.replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/'#[0-9a-f]{6}'(?=, '#)/g, () => `'${c[i++ % c.length]}'`) + d); },
];
/** Montañas a lo lejos, en vez de la nevada chica de detrás. Sin decir cuál, la de hoy con todas sus luces: es la anterior. */
const lejos = (lista, solas = false) => [
  ["import { LEJOS } from './geometria.js';", "import { LEJOS, MONTE_HOY, RUTA_HOY } from './geometria.js';\nimport { puntosDe } from './encuadre.js';\nimport { brillo, halos } from './camino.js';\nimport { Modelo as Pieza } from './util.js';"],
  ["import { materialSuelo } from './suelo.js';", "import { materialSuelo, SUELOS } from './suelo.js';"],
  ['G.add(im, segunda());', `${solas ? 'G.clear();' : 'G.add(im);'} G.add(...${JSON.stringify(lista)}.map(montanaLejos));`],
  (t) => `${t}\n${extra('anterior')}`,
];
const ANTERIOR = [{ px: 400, d: 820, k: 0.4 }];
/** Los vecinos nuevos, cosidos con las herramientas de osos.js. */
const vecinos = {
  'osos.js': [
    ["import { mezcla, Modelo, paso, tabla, tope } from './util.js';", "import { mezcla, Modelo, paso, semilla, tabla, tope } from './util.js';"],
    ['obj.scale.setScalar(alto / 100);', 'obj.scale.setScalar(alto / 100);\n  if (PORTE[quien]) b[0].scale.set(...PORTE[quien]);'],
    ["const SENTADOS = new Set(", `${extra('vecinos')}\n${extra('vecinos-propios')}\nconst SENTADOS = new Set(`],
  ],
};
/** Los negocios y casas nuevos, entre las piezas de la calle. */
const negocios = { 'calles.js': [['export const CALLES = { pinoDePlaza', `${extra('negocios')}\n${extra('hitos')}\n${extra('puestos')}\nexport const CALLES = { hito, transporte, puesto, negocio, barrio, setos, gradas, tarima, arbolLibro, valija: () => maleta(), pinoDePlaza`], (t) => `import { maleta } from './forasteros.js';\nimport { sobre } from './terreno.js';\nimport { florido } from './vegetacion.js';\n${t}`], 'vegetacion.js': [['function florido() {', 'export function florido() {']] };
/** El edificio de la plaza, en el sitio de la iglesia, y los colores del kiosco. */
const plaza = (cual, k1, k2, propios) => [
  ['iglesia(m, v, -51.2, 95.2, camp);', `EDIFICIO.${cual}(m, v, -51.2, 95.2, camp);`],
  ["AZ = '#1c9c9c', AZO = '#157d80'", `AZ = '${k1}', AZO = '${k2}'`],
  ['  G.userData.campana = campana;', `  G.userData.campana = campana;\n  G.add(propiosEn(...${JSON.stringify(propios)}));`],
  (t) => `import { propiosEn } from './calles.js';\n${t}\n${extra('edificios')}`,
];
const nuevos = { ...vecinos, ...negocios };
/** Los negocios que se mudan llevan el tejado del valle, menos los de los pinares y los de hoy, que ya van bien. */
const techos = (tonos, orilla) => ({ 'calles.js': [...negocios['calles.js'], ['\nfunction local(', `\nfor (const k of ['lila', 'cafe', 'pino', 'azul', 'barro']) TEJAS_DE[k] = ${JSON.stringify([tonos, orilla])};\nfunction local(`]] });
export const VESTIDOS = {
  hoy: {},
  vecinos: nuevos,
  pinar: {
    ...nuevos,
    'geometria.js': [silueta(SILUETA.pinar)],
    'suelo.js': suelo('pinar'),
    'pueblo.js': [...tejas(['#2f7f78', '#256c69', '#3b9087', '#1f5f60', '#4a9d90'], '#1c5152'), ...plaza('pinar', '#d5602f', '#b84c24', ['pino', 700, 480, 0.8, 'vagoneta'])],
    'vegetacion.js': [["OTONO = ['#ffb53d', '#f5a02e', '#ffc85c']", "OTONO = ['#ff6a3c', '#f04c32', '#ff9a3d']"], ['az() < 0.3 ? OTONO[i % 3] : VERDES[i % 5]]);\n    else pinos', 'az() < 0.62 ? OTONO[i % 3] : VERDES[i % 5]]);\n    else pinos']],
    'lejania.js': lejos(ANTERIOR),
  },
  // Camino 2: el valle de hoy, entero, y en la otra orilla otro pueblo con la montaña que sigue.
  orillas: {
    ...nuevos,
    'geometria.js': [silueta(null)],
    'suelo.js': suelo(null),
    'lejania.js': lejos([{ px: 360, d: 640, k: 0.52, monte: SILUETA.pinar, suelo: 'pinar', hasta: 0.34, casas: { n: 95, u: [-66, 74], w: [84, 122], tejas: '#2f7f78', mide: 0.52 } }]),
  },
  // El volcán dormido: cono de roca negra, prado muy verde y tejados de barro oscuro.
  piedra: {
    ...nuevos,
    ...techos(['#7b4638', '#6a3a31', '#8d5342', '#5f342d', '#99604a'], '#4c2822'),
    'geometria.js': [silueta(SILUETA.piedra)],
    'suelo.js': suelo('piedra'),
    'pueblo.js': [...tejas(['#7b4638', '#6a3a31', '#8d5342', '#5f342d', '#99604a'], '#4c2822'), ...fachadas(['#f2c14e', '#e8793f', '#59a9a0', '#f4e3c3', '#d9566b', '#6b8fc9']), ...plaza('piedra', '#e0a033', '#c4832a', ['arco', 640, 640, 0.9, 'camioncito'])],
    'vegetacion.js': [["['#4f9a50', '#62ab55', '#458c55']", "['#c9402f', '#4f9a50', '#3f8a48']"], ["OTONO = ['#ffb53d', '#f5a02e', '#ffc85c']", "OTONO = ['#ffd23d', '#ffc02e', '#ffe06a']"]],
    'lejania.js': lejos([{ ...ANTERIOR[0], monte: SILUETA.pinar, suelo: 'pinar' }]),
  },
  // La costa: peñón dorado, palmeras en vez de pinos, ranchos de palma y arena.
  costa: {
    ...nuevos,
    ...techos(['#cfa866', '#bf9656', '#dcb877', '#b28a4c', '#e3c487'], '#96703a'),
    'geometria.js': [silueta(SILUETA.costa)],
    'suelo.js': suelo('costa', ['float are = vZona.x*(1. - roca);', 'float are = max(vZona.x, smoothstep(86., 97., P.z + (hn - .5)*16.)*smoothstep(3.4, 1.6, P.y))*(1. - roca);']),
    'pueblo.js': [...tejas(['#cfa866', '#bf9656', '#dcb877', '#b28a4c', '#e3c487'], '#96703a'), ...fachadas(['#7fd0cf', '#fff3dc', '#ff9f80', '#8cc7ee', '#ffd676', '#f7b6c6']), ...plaza('costa', '#ff7f5c', '#e5644a', ['molino', 690, 440, 1, 'busito'])],
    'vegetacion.js': [['export function pino(n = 9) {', `${extra('palma')}\nfunction pinoDeSiempre(n = 9) {`], ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22)', "C.set('#ffffff').multiplyScalar(0.86 + az() * 0.2)"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22)', "C.set('#ffffff').multiplyScalar(0.8 + az() * 0.2)"], ["OTONO = ['#ffb53d', '#f5a02e', '#ffc85c']", "OTONO = ['#ff8fb8', '#ff7aa8', '#ffa6c8']"]],
    'horas.js': [["agua: '#159aa6', aguaBaja: '#6fd3c4'", "agua: '#0fa3bf', aguaBaja: '#7fe6d2'"]],
    'lejania.js': lejos([{ ...ANTERIOR[0], monte: SILUETA.piedra, suelo: 'piedra' }]),
  },
  // La más alta: agujas de hielo, nieve casi hasta el pueblo y tejados blancos.
  nieve: {
    ...nuevos,
    ...techos(['#eef4f8', '#dfeaf2', '#f8fbfd', '#d3e2ec', '#ffffff'], '#b7cbd9'),
    'geometria.js': [silueta(SILUETA.nieve)],
    'suelo.js': suelo('nieve'),
    'pueblo.js': [...tejas(['#eef4f8', '#dfeaf2', '#f8fbfd', '#d3e2ec', '#ffffff'], '#b7cbd9'), ...fachadas(['#d9566b', '#e7a13d', '#3f8f96', '#7a6ab8', '#c8503c', '#4f86b8']), ...plaza('nieve', '#c43d35', '#a5302b', ['cristales', 690, 560, 1.1, 'quitanieves']), ["['#3d7f3f', '#7fb552']", "['#9fbecb', '#f6fbfd']", true], ['diffuseColor.rgb *= .90 + .14*mp;', 'diffuseColor.rgb *= .90 + .14*mp; diffuseColor.rgb = mix(diffuseColor.rgb*vec3(.86,.94,1.04), vec3(.80,.88,.95), smoothstep(.62, .84, ruido(vMundo.xz*.21 + 4.) + .28*ruido(vMundo.xz*.9)));']],
    'vegetacion.js': [["['#3a7a55', '#7fb98a'], { y, ry: i * 0.7 }", "['#eaf3f7', '#4f8f7c'], { y, ry: i * 0.7 }"], ["VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c']", "VERDES = ['#dfeaf0', '#cfe0ea', '#e8f1f5', '#d6e6ee', '#f2f7fa']"], ["OTONO = ['#ffb53d', '#f5a02e', '#ffc85c']", "OTONO = ['#dfeaf0', '#e8f1f5', '#ffffff']"], ["['#6fa64c', '#7fb354', '#639a48', '#93bf5e']", "['#b9cfd6', '#cbdde2', '#a9c3cc', '#dbe8ec']"], ["['#4f9a50', '#62ab55', '#458c55']", "['#cfe0e4', '#dfeaee', '#bcd2d8']"], ["['#7fae50', i % 2 ? '#a9d06c' : '#c4e58a']", "['#bcd3da', i % 2 ? '#e2eff3' : '#f4fafc']"], ["i % 3 ? (i % 2 ? '#2f8f63' : '#46a873') : '#69bd80'", "i % 3 ? (i % 2 ? '#8fb9b4' : '#b4d3d2') : '#e6f3f4'"], ["['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61']", "['#ffffff', '#cfe6f5', '#a9cdea', '#ffffff', '#dcd3f2', '#eef6fb']"], ["'#5aa04f'", "'#a9c6c6'"], ["'#4f9447'", "'#a9c6c6'"], ["'#4f8f45'", "'#9dbcbc'"]],
    'prado.js': [["V = [['#4a7a42', '#86b05c'], ['#3f6d45', '#74a355'], ['#5b8547', '#9cbf66']]", "V = [['#a9c4cc', '#f4fafc'], ['#b7cdd6', '#ffffff'], ['#9fbbc6', '#eaf4f8']]"]],
    'lejania.js': lejos([{ ...ANTERIOR[0], monte: receta(9).monte, suelo: 'anil' }]),
  },
  // La cordillera de un bitcoin: diez montañas, vistas desde el lago. La primera es la de hoy.
  cordillera: {
    // Sin la bruma de lejos, para que cada montaña tenga su color.
    'horas.js': [['nieblaD: 0.00115', 'nieblaD: 0.00022'], ['nieblaD: 0.00098', 'nieblaD: 0.00034']],
    'geometria.js': [silueta(null)],
    'suelo.js': suelo(null),
    'lejania.js': lejos([['hoy', null], ['pinar', 'pinar'], ['piedra', 'piedra'], ['anil', 'costa', 1], ['costa', 'costa'], ['barro', 'pinar', 1], ['pinar', 'piedra', 1], ['anil', null, 1], ['piedra', 'nieve', 1], ['nieve', 'nieve']].map(([s, m, espejo], i) => ({
      en: [-405 + i * 88, 0, -790 - (i % 2 ? 150 : 0)], d: 1000, k: 0.2 + i * 0.009 + (i % 2) * 0.052 + (i === 9 ? 0.05 : 0), suelo: s, ...(m && { monte: SILUETA[m] }), espejo: Boolean(espejo), hasta: i ? (i === 1 ? 0.45 : 0) : 1, casas: { n: i < 2 ? 34 : 0, u: [-50, 50], w: [94, 116] },
    })), true),
  },
};
/** El valle nuevo mientras el pueblo se levanta: de las diez casas de atrás, las primeras `n`. */
const vaConstruyendo = (v, n) => ({ ...v, 'pueblo.js': [...v['pueblo.js'], ['  fila.forEach(([x, z, ry, color, zoc, semi], i) => casa(', `  fila.splice(${n});\n  fila.forEach(([x, z, ry, color, zoc, semi], i) => casa(`]] });
VESTIDOS['pinar-dia1'] = vaConstruyendo(VESTIDOS.pinar, 0);
VESTIDOS['pinar-mitad'] = vaConstruyendo(VESTIDOS.pinar, 6);

/** Las tres cosas de una montaña de receta, elegidas por su número entre las cuatro hechas a mano. El hito se para en su ladera. */
const tres = (n, m) => {
  const q = [...m.monte.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((v) => [+v[1], +v[2]]), i = q.findIndex(([x]) => x > 700), k = (700 - q[i - 1][0]) / (q[i][0] - q[i - 1][0]), y = q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k;
  return plaza(['pinar', 'piedra', 'costa', 'nieve'][(n + 1) % 4], m.tonos[0], m.orilla, [['molino', 'pino', 'arco', 'cristales'][n % 4 ? (n + 2) % 4 : 1], 700, Math.min(690, Math.round(y + 46)), 0.85, ['vagoneta', 'camioncito', 'busito', 'quitanieves'][(n * 3) % 4]]);
};
/** Cualquier montaña de la receta: `receta-12`, con la 11 encendida enfrente. */
const PALMERAS = VESTIDOS.costa['vegetacion.js'].slice(0, 3), FLOR = VESTIDOS.costa['vegetacion.js'][3], ROJO = VESTIDOS.pinar['vegetacion.js'];
for (let n = 2; n <= 400; n++) Object.defineProperty(VESTIDOS, `receta-${n}`, { get() {
  const m = receta(n), a = receta(n - 1);
  SUELO.esta = m.suelo; SUELO.antes = a.suelo;
  return {
    ...nuevos,
    'geometria.js': [silueta(m.monte)],
    'suelo.js': suelo('esta'),
    ...techos(m.tonos, m.orilla),
    'pueblo.js': [...tejas(m.tonos, m.orilla), ...tres(n, m)],
    'vegetacion.js': { pinos: [], 'pinos y otoño': ROJO, palmeras: [...PALMERAS, FLOR], 'árboles en flor': [FLOR, ROJO[1]] }[m.bosque].concat(negocios['vegetacion.js'].filter((c) => !PALMERAS.concat(ROJO, [FLOR]).includes(c))),
    'lejania.js': lejos([{ ...ANTERIOR[0], ...(n > 2 && { monte: a.monte, suelo: 'antes' }) }]),
  };
} });
// La noche del primer bitcoin: los diez caminos encendidos a la vez.
VESTIDOS['cordillera-llena'] = { ...VESTIDOS.cordillera, 'lejania.js': VESTIDOS.cordillera['lejania.js'].map((c) => Array.isArray(c) && c[0] === 'G.add(im, segunda());' ? [c[0], c[1].replace(/"hasta":[\d.]+/g, '"hasta":1').replace(/"n":0/g, '"n":34')] : c) };
VESTIDOS['piedra-mitad'] = vaConstruyendo(VESTIDOS.piedra, 6);
VESTIDOS['costa-mitad'] = vaConstruyendo(VESTIDOS.costa, 6);
// (cada vestido con su propio bosque también deja usar el árbol del libro)
for (const k of Object.keys(VESTIDOS)) if (VESTIDOS[k]['calles.js'] && VESTIDOS[k]['vegetacion.js'] !== negocios['vegetacion.js']) VESTIDOS[k]['vegetacion.js'] = [...VESTIDOS[k]['vegetacion.js'], ...negocios['vegetacion.js']];
/** La otra orilla, con `n` casas ya levantadas. */
for (const n of [3, 6, 9, 14]) VESTIDOS[`enfrente-${n}`] = { 'siguiente.js': [["'#ffb45a', 0.8), tren);", `'#ffb45a', 0.8), tren, ...poblada(alli, ${n}));`], (t) => `${t.replace("import { fbm, mezcla, Modelo, paso, ruido, semilla, tinta }", "import { fbm, mezcla, Modelo, paso, ruido, semilla, tinta }")}\n${extra('enfrente')}`] };
/** Las bolas de vidrio del estante, una por valle terminado. */
VESTIDOS.estante = {
  'geometria.js': [silueta(null)],
  'recuerdos.js': [["import { mate } from './materiales.js';", "import { mate } from './materiales.js';\nimport { MONTE_HOY, RUTA_HOY } from './geometria.js';\nimport { puntosDe } from './encuadre.js';"], (t) => `${t}\n${extra('estante').replace(/__([A-Z]+)__/g, (_, k) => `'${SILUETA[k.toLowerCase()]}'`)}`],
};

// El borde de las tarjetas en el valle de los pinares: una rama con sus piñas (se fotografía con `retratos`).
VESTIDOS['borde-pinos'] = { 'guirnaldas.js': [['export const BORDES = {', `${extra('borde')}\nexport const BORDES = { pinos,`]] };
// El mismo oficio, otra persona: cuatro médicos que salen de la receta de ositos.
VESTIDOS['receta-osos'] = { ...negocios, 'osos.js': [...vecinos['osos.js'], ['const SENTADOS = new Set(', `${extra('receta-osos')}\nconst SENTADOS = new Set(`]] };
/** Para el clip: la heladera llega con su maleta y todavía sin el sorbete, así puede saludar. */
VESTIDOS['vecina-llega'] = { ...nuevos, 'osos.js': [...vecinos['osos.js'], (t) => {
  const i = t.indexOf('\n  heladera(m) {'), f = t.indexOf('\n  florista(m) {'), h = t.slice(i, f), sin = h.replace('ALZA(1, R)', '{ ...R, codo: [28, 33, 4], mano: [22, 24, 14], cierra: 0.42 }').replace(/\n      m\.hueso = MANO_D;[\s\S]*?m\.hueso = CUERPO;/, '');
  if (i < 0 || sin.length > h.length - 300) throw new Error('la heladera cambió');
  return t.slice(0, i) + sin + t.slice(f);
}] };

// Las montañas con su propia subida.
montanas(VESTIDOS);
// Los tres de la cumbre, para que anden por el valle.
conHermanos(VESTIDOS);
hermanosEnLaCeiba(VESTIDOS);
hermanosEnLaOla(VESTIDOS);
// La sombra ligera en otros mapas, para comparar.
conSombraLigera(VESTIDOS);
