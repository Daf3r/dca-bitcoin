// El pueblo de la tortuga: la plaza y lo que la rodea, hechos con lo que trae el mar. Los modelos están en modelos/pueblo-*.js; aquí se dice qué reemplaza cada uno.
// No se mueve ningún sitio: puertas, aleros, luces, el agua de la fuente, el reloj y las medidas de lo que se pisa siguen donde la app los espera.
export default ({ mas, quita, entre, cambia, pares }) => {
  mas({ 'pueblo.js': [
    [`import { bordilloDeCalle, losaDePlaza, orillaDePlaza } from './calle-del-prado.js';`, `import { bordilloDeCalle, losaDePlaza, orillaDePlaza } from './calle-del-prado.js';
import * as CP from './pueblo-casas.js';
import * as PP from './pueblo-plaza.js';
import { cercaDeDuna, tortugaDeArena } from './pueblo-costa.js';
import { otraOrilla, playaDeAbajo } from './pueblo-playa.js';
import { costa } from './terreno.js';
import { arenaDePlaza, filo } from './pueblo-suelo.js';
import { MAR } from './mar.js';`],
    // Los tejados de teja de todo el valle, de palma.
    (t) => quita(t, 'export function tejado('), (t) => quita(t, 'export function maceta('), (t) => quita(t, 'export function farol('), (t) => quita(t, 'function guirnalda('), (t) => quita(t, 'function bici('), (t) => quita(t, 'function letrero('),
    (t) => entre(t, 'function casa(m, v, o) {', 'const bloqueCasa', `/** Una casa de la playa en su sitio, con su contrato: el alero, la puerta y las piezas que se pintan del color de quien vive ahí. */
function casa(m, v, o) {
  const { x, z, ry = 0, tipo = 'casaConcha', vive } = o, w = o.w ?? 5.3, d = o.d ?? 4.6, h = o.h ?? 2.75, donde = { x, y: o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, z, ry };
  m.en(donde, () => v.en(donde, () => {
    const q = CP[tipo](m, v, { ...o, w, d, h }), punto = (p) => new T.Vector3(...p).applyMatrix4(m.m).toArray(), [px, , pz] = q.puerta;
    ALEROS.push(q.alero.map(punto));
    PUERTAS.push([...punto(q.puerta), ry]);
    if (vive) VIVEN[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [q.de + i, 0]), en: punto([px, 1.1, pz - 0.1]) };
    o.extra?.({ w, d, h });
  }));
}
export const maceta = (m, x, y, z, s, az) => PP.maceta(m, x, y, z, s, az);
export const farol = (m, v, x, z, hal) => PP.farol(m, v, x, z, hal, PISO);
export const tejado = (m, w, d, alto, o = {}) => CP.dosAguas(m, w, d, alto, o);
`),
    (t) => quita(t, 'const bloqueCasa = ', '\n})();\n'), (t) => quita(t, 'function postigo('), (t) => quita(t, '/** Toldo de franjas con ondas. */\nfunction toldo('), (t) => quita(t, 'function iglesia('), (t) => quita(t, 'function ventanaArco('), (t) => quita(t, 'function kiosco('), (t) => quita(t, 'function encaje('), (t) => quita(t, 'function fuente('), (t) => quita(t, 'function ceiba('),
    (t) => t.slice(0, t.indexOf('// ── El edificio de la plaza de cada valle')),
    // El piso.
    (t) => entre(t, 'function plaza(m) {', '  const curva = orillaDePlaza();', 'function plaza(m) {\n  m.en({ x: -33.8, y: altura(-33.8, 118.8) - 0.02, z: 118.8, ry: 0.3, s: 0.86 }, () => tortugaDeArena(m));\n  playaDeAbajo(m, altura); // solo se ve en el teléfono\n  otraOrilla(m, altura, costa); // solo se ve desde las paradas\n  cercaDeDuna(m, [[1.5, 93.5], [5.6, 91.2], [9.8, 90.6], [13, 91.4]], altura);\n'),
    (t) => entre(t, '  const malla = new T.Mesh(losaDePlaza(),', '  malla.receiveShadow', '  const malla = new T.Mesh(losaDePlaza(), arenaDePlaza());\n'),
    (t) => entre(t, '  // El bordillo, piedra a piedra.', '  bordilloDeCalle(m);', `  const b = new T.CatmullRomCurve3(curva.map((q) => q.clone())), q = b.getSpacedPoints(Math.round(b.getLength() / 0.82)).filter((a) => !(a.z < 96 && a.x < -21));
  filo(m, q, PISO, { abanico: (k) => PP.concha(k, 0.62), estrella: (k) => k.en({ rx: -1.1 }, () => PP.concha(k, 0.4)) });
  // El mismo filo sigue por la calle del poniente: los dos lados son los de calle-del-prado.js. Antes el tramo de -60 a -73 quedaba cortado a pelo.
  for (const [l, hasta, sem] of [[[[-104, 102.2], [-95, 101.9], [-89.5, 100.4], [-84.5, 97.6], [-80, 95.0], [-75, 93.9286], [-74, 93.9238], [-48, 93.8]], -73, 21], [[[-60, 115.8], [-74, 115.8933], [-75, 115.9], [-80, 114.6], [-84.5, 111.7], [-89.5, 108.6], [-95, 107.0], [-104, 106.7]], -59, 22]]) {
    const k = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
    filo(m, k.getSpacedPoints(Math.round(k.getLength() / 0.86)).filter((a) => a.x < hasta && a.x > -100.7), PISO, { abanico: (o) => PP.concha(o, 0.62), sem });
  }
`),
    ['  bordilloDeCalle(m);', ''],
    // El farol del poniente pasa al pie de la torre, detrás de todos: donde estaba, en el teléfono cruzaba al músico. El de la derecha se corre un metro, para no cruzar al globero.
    ['[-55.6, 107.5]', '[-57.6, 99]'], ['[-19.2, 105.4]', '[-18, 104]'],
    // Las piezas, cada una en el sitio de siempre.
    ['  EDIFICIO.costa(m, v, -51.2, 95.2, camp);\n  kiosco(m, v, -44.2, 96.6);\n  ceiba(m, h, -39.2, 91.2);', '  PP.iglesia(m, v, -51.2, 95.2, camp, PISO);\n  PP.torre(m, v, -56.3, 94, PISO);\n  PP.quiosco(m, v, -44.2, 96.6, PISO);\n  PP.almendro(m, h, -39.2, 91.2, PISO - 0.05);'],
    (t) => entre(t, '  const pan = () => {', '  // La fila de atrás, en la ladera.', `  casa(m, v, { vive: 'panaderia', tipo: 'panaderia', x: -32.9, y: PISO, z: 91.6, w: 6.0, d: 4.9, h: 2.35, extra: ({ w, d }) => maceta(m, w / 2 - 0.35, 0, d / 2 + 0.55, 1, az) }); // (560) la maceta, fuera de la boca del callejón
  casa(m, v, { vive: 'plaza', tipo: 'casaRespaldo', x: -25.8, y: PISO, z: 91.4, w: 5.3, d: 4.6, h: 2.75, sem: 3, pc: MAR.coral, extra: ({ d }) => maceta(m, 2.45, 0, d / 2 + 0.55, 0.95, az) });
  casa(m, v, { vive: 'libreria', tipo: 'casaRancho', x: -19.2, y: PISO, z: 90.8, ry: -0.18, w: 5.0, d: 4.5, h: 2.85, alto: 1.9, sem: 4, puertaEn: -1.65, pc: MAR.poza, vidrios: [], extra: ({ d, h: H }) => { PP.libreria(m, v, d, H); maceta(m, 2.85, 0, d / 2 + 0.75, 0.85, az); } });
`),
    (t) => entre(t, '  const fila = [', '  fila.forEach(', `  const fila = [
    [-60.5, 67, 0.1, 'casaTorre', { C: ['#fbe3cf', MAR.rosa2, MAR.cal], pc: MAR.poza }, 5], [-52.6, 64.6, 0.02, 'casaRancho', { color: '#f6cf73', pc: MAR.poza }, 6], [-44.8, 66.6, 0.05, 'casaConcha', { techo: ['#d9b48a', '#fff1dc', MAR.cal], pc: MAR.coral }, 7], [-36.9, 64.2, -0.03, 'casaRancho', { color: '#86cdb9', pc: MAR.coral }, 8], [-29.4, 66.2, -0.1, 'casaTorre', { pc: MAR.coral }, 9], [-22.6, 68.6, -0.26, 'casaEntreabierta', { h: 2.45, pc: MAR.carey }, 10],
    [-69, 71, 0.18, 'casaConcha', { techo: [MAR.poza2, '#5cc4b4', MAR.cal], pc: MAR.coral }, 11], [-74, 88, 0.2, 'casaTorre', { C: ['#fbe3cf', MAR.rosa2, MAR.cal], pc: MAR.carey }, 12], [-67.2, 86, 0.12, 'casaRancho', { color: MAR.cal, pc: MAR.carey }, 13], [-79, 76, 0.2, 'casaConcha', { techo: [MAR.coral, MAR.rosa, MAR.cal], pc: MAR.poza }, 14],
  ];
`),
    (t) => entre(t, '  fila.forEach(([x, z, ry, color, zoc, semi], i) =>', '  // Losas que bajan', `  fila.forEach(([x, z, ry, tipo, mas, sem], i) => casa(m, v, { vive: ['', 'amarilla', 'blanca', 'menta', 'celeste', 'rosada'][i], tipo, x, z, ry, w: 5 + (i % 3) * 0.3, d: 4.4, h: 2.7 + (i % 2) * 0.15, sem, fino: false, ...mas }));\n`),
    [`m.bloque(1.5, 0.22, 0.85, i % 2 ? '#e3d3ad' : '#d3c19a', { x: xx, y: altura(xx, zz) + 0.05, z: zz, ry: (az() - 0.5) * 0.2, r: 0.07 });`, `m.esfera(1, i % 2 ? '#f0d6b8' : '#e2b9a0', { x: xx, y: altura(xx, zz) + 0.02, z: zz, ry: (az() - 0.5) * 0.4, sx: 0.74, sy: 0.14, sz: 0.44, n: 9, m: 5 });`],
    ['const fu = fuente(m, -45.6, 104.2);', 'const fu = PP.fuente(m, -45.6, 104.2, PISO);'],
    ['...guirnalda(', '...PP.guirnalda(', true],
    (t) => entre(t, '  m.en({ x: -29.4, y: PISO, z: 97.4, ry: 0.06 }, () => {', '  for (const [x, z, ry] of [[-41.6, 98.4, 0]', '  m.en({ x: -29.4, y: PISO, z: 97.4, ry: 0.06 }, () => PP.puesto(m));\n'),
    (t) => entre(t, '  for (const [x, z, ry] of [[-41.6, 98.4, 0]', '  bici(m, -24.1, 97.0, 0.12);', '  for (const [x, z, ry] of [[-41.6, 98.4, 0], [-51.6, 110.2, 2.5], [-37.5, 111.7, 3.0]]) m.en({ x, y: PISO, z, ry }, () => PP.banca(m));\n'),
    ['  bici(m, -24.1, 97.0, 0.12);', '  m.en({ x: -24.1, y: PISO, z: 97.0, ry: 0.12 }, () => PP.bici(m));'],
    [`const BC = ['#ffd27a', '#ff9e6b', '#fff0c0', '#ffb84d']`, `const BC = ['#8fe3cf', '#ffd07a', '#a9d8f0', '#ffb08f']`],
    ['campana.position.set(-51.2 - 5.1, PISO + 8.85, 95.2 - 1.2);', 'campana.position.set(-51.2, PISO + 7.18, 95.22);'],
  ] });
  // Los dos faroles que se corrieron, también para quien los prende, para quien los esquiva y para los farolitos de septiembre.
  mas({ 'camina.js': [['[-55.6, 107.5, 0.15], [-19.2, 105.4, 0.15]', '[-57.6, 99, 0.15], [-18, 104, 0.15]']], 'farolitos.js': [['[-55.6, 107.5, [', '[-57.6, 99, ['], ['[-19.2, 105.4, [', '[-18, 104, [']], 'luces.js': [['[5, -19.2, 105.4, -17.9, 106.2]', '[5, -18, 104, -16.7, 104.8]'], ['[4, -55.6, 107.5, -54.1, 108.3]', '[4, -57.6, 99, -56.6, 100.6]']] });
  // La escuela: el mismo contrato (las hojas de la puerta, el marco, la pared del mural), en rancho abierto.
  mas({ 'escuela.js': [
    [`import { obra, semilla } from './util.js';`, `import { obra } from './util.js';\nimport { escuela as enPlaya } from './pueblo-escuela.js';`],
    (t) => entre(t, 'export function escuela(m, v, hal, { tejado, maceta }) {', '/** El lienzo de todo lo escrito', 'export const escuela = (m, v, hal, _de) => enPlaya(m, v, hal, { ESCUELA, PISO_E, FRENTE, MARCO, PARED, BASE, MURAL, deEscuela });\n\n'),
    (t) => (t.includes('semilla(') ? t.replace(`import { obra } from './util.js';`, `import { obra, semilla } from './util.js';`) : t),
  ] });
  // La rockola.
  mas({ 'rockola.js': [
    [`import { mezcla, Modelo, paso } from './util.js';`, `import { mezcla, Modelo, paso } from './util.js';\nimport { COLOR, deConcha } from './pueblo-rockola.js';`],
    [`const MADERA = '#9c4326', OSCURA = '#56291a', ORO = '#f2b53c', CREMA = '#fff1d8', TEAL = '#1c9c9c', W`, `const { MADERA, OSCURA, ORO, CREMA, TEAL } = COLOR, W`],
    [`(y > 2.2 ? '#b04f2c' : MADERA)`, `(y > 1.9 ? '#f9c4b0' : MADERA)`],
    (t) => entre(t, '  for (let i = -3; i <= 3; i++) m.en({ x: i * 0.045', '  // Las teclas, en su repisa', ''),
    (t) => entre(t, '  for (let i = -2; i <= 2; i++) m.en({ y: 2.62, z: 0.2', '  // Lo que alumbra:', '  deConcha(m, { W, D, Z });\n'),
    [`m.bloque(1.12, 0.82, 0.05, '#c98a2c', { y: 0.72, z: Z, r: 0.02 })`, `m.bloque(1.12, 0.82, 0.05, OSCURA, { y: 0.72, z: Z, r: 0.02 })`],
  ] });
  // El reloj de la torre: el cerco de coral y madera; las agujas y los números, de tinta. Un poco más grande, para leerlo desde la portada.
  mas({ 'detalles.js': [
    [`'#e27a3f', { ...disco, z: 0.05 }).cil(R + 0.07, R + 0.07, 0.18, '#7a3d1e'`, `'#f0705a', { ...disco, z: 0.05 }).cil(R + 0.07, R + 0.07, 0.18, '#2c5f93'`],
    [`cil(0.095, 0.095, 0.08, '#e27a3f'`, `cil(0.095, 0.095, 0.08, '#f0705a'`],
    [`  G.position.set(-56.3, PISO + 5.62, 95.55);`, `  G.position.set(-56.3, PISO + 5.62, 95.55);\n  G.scale.set(1.1, 1.1, 1);`],
    [`const ALEROS = [[-36.2, -29.7, 3.35, 94.55], [-57.6, -54.9, 7.35, 95.95], [-31.1, -27.8, 2.75, 98.4], [-46.2, -42.2, 4.0, 99.1], [-20.4, -14.6, 3.2, 98.8]];`, `const ALEROS = [[-35.6, -30.2, 2.8, 94.3], [-57.6, -55.0, 7.62, 96.26], [-31.0, -27.9, 2.72, 98.42], [-46.0, -42.4, 4.2, 99.75], [-28.0, -23.6, 3.15, 94.15]];`],
  ], 'enseres.js': [['#6b3c22', '#7c6249', true], ['#7f4a2b', '#927556', true]] });
  // La taquilla y el techito del andén, que asoman detrás de la plaza: de palma. Y el muelle, de madera lavada.
  mas({ 'anden.js': [
    [`import { altura } from './terreno.js';`, `import { altura } from './terreno.js';\nimport { dosAguas } from './pueblo-casas.js';\nimport { conchita } from './pueblo-plaza.js';\nimport { malecon, salvavidas } from './pueblo-malecon.js';`],
    [`const P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0'`, `const P = '#dfb99e', PO = '#c99a84', PC = '#f3e2c8'`],
    // El frente del andén: un malecón de piedra de coral en vez de los arcos.
    (t) => entre(t, '    for (let i = 0; i < n; i++) {\n      const x = x0 + (i + 0.5) * vano;', '    for (let i = 0; i <= n; i++) { const x = tope(', '    malecon(m, x0, x1, Y - 0.5, z1 - 0.1);\n'),
    [`m.bloque(0.9, 0.24, 0.8, PC, { x, y: alto - 0.5 - r, z: z1 - 0.38, r: 0.04 }); if`, `if`],
    [`m.placa(new T.Shape([[-0.22, 0], [0, h], [0.22, 0]].map(([p, q]) => new T.Vector2(p, q))), 0.03, c, { x: tx + x, y: Y + 1.99, z: t1 + 0.08, bisel: 0 });`, `m.en({ x: tx + x, y: Y + 1.99, z: t1 + 0.07 }, () => m.pon(...conchita(h > 0.28 ? '#f0705a' : '#25a79c'), { s: h * 1.15 }));`],
    ['#b9562f', '#e88f86', true], ['#5f9c93', '#25a79c'], [`poste(-2.9, z1 - 0.32);`, `poste(-2.9, z1 - 0.32); salvavidas(m, -1.35, Y + 0.38, z1 + 0.0, 0.3);`],
    (t) => entre(t, '    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++)', `    m.cil(0.13, 0.13, a + 0.42, '#a83f26'`, '    m.en({ x: tx, y: Y + 2.52, z: tm }, () => dosAguas(m, a, medio * 2 - 0.7, (medio - 0.35) * 0.56, { a: 0.3, semi: 3 }));\n'),
    (t) => quita(t, `    m.cil(0.13, 0.13, a + 0.42, '#a83f26'`, '\n'),
    (t) => entre(t, '      for (const l of [-1, 1]) for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++)', `      m.cil(0.13, 0.13, W + 0.5, '#a83f26'`, '      m.en({ y: H + 0.08 }, () => dosAguas(m, W, D, 1.0, { a: 0.2, semi: 5 }));\n'),
    (t) => quita(t, `      m.cil(0.13, 0.13, W + 0.5, '#a83f26'`, '\n'),
    [`VE = '#2f6b5e', VO = '#1f4a42', MAD = '#8a5a34'`, `VE = '#a58868', VO = '#7c6249', MAD = '#8a6e52'`],
  ] });
  // El viaducto pasa a ser un muelle: pilotes, soga y, cada tres claros, un pilar de piedra de coral. El trazo y la altura del riel no cambian. El tren conserva su forma, con unos toques de mar.
  mas({ 'tren.js': [
    [`import { anden } from './anden.js';`, `import { anden } from './anden.js';\nimport { claroDeMuelle, maquinaDeMar, vagonDeMar } from './pueblo-malecon.js';`],
    [`const m = new Modelo(), P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0', vano`, `const m = new Modelo(), P = '#dfb99e', PO = '#c99a84', PC = '#f3e2c8', vano`],
    (t) => entre(t, '      // Un arco: el muro con su hueco', '    });\n  }\n  // La boca del túnel', '      claroDeMuelle(m, L, VIA, i, az); void r;\n'),
    [`v.cil(0.15, 0.15, 0.05, '#fff6d8', { x: 2.06, y: 2.02, rz: Math.PI / 2, n: 12 });`, `v.cil(0.15, 0.15, 0.05, '#fff6d8', { x: 2.06, y: 2.02, rz: Math.PI / 2, n: 12 });\n  maquinaDeMar(m);`],
    [`m.bloque(0.5, 0.12, 0.2, '#2a2f3a', { x: 2.25, y: 0.6, r: 0.03 });`, `m.bloque(0.5, 0.12, 0.2, '#2a2f3a', { x: 2.25, y: 0.6, r: 0.03 }); vagonDeMar(m);`],
  ] });
  // El agua que baja: del túnel a la laguna ya no es un riachuelo sino un estero con cinco pozas de marea en gradas. Va turquesa, y la arena de la orilla queda mojada.
  // La lancha varada de la playita queda más a la derecha: justo detrás de la máquina parecía la trompa del tren.
  mas({ 'playa.js': [['x: -91.6, y: arena(-90.6, -49.8)', 'x: -86.6, y: arena(-85.6, -49.8)']], 'camino.js': [
    (t) => `${t}\nimport { pozasEnGradas } from './pueblo-costa.js';\n`,
    [`boca(pi, roca); // (552)`, `pozasEnGradas(pi, (g) => { g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); G.add(new T.Mesh(g, m)); }, rioBajo, altura);\n  boca(pi, roca); // (552)`],
    [`c = mix(c, uEspuma, smoothstep(.70, .84, f)*.62);`, `float mar = smoothstep(52., 58., vMundo.z); c = mix(c, uEspuma, smoothstep(.70, .84, f)*mix(.62, .40, mar)); c *= mix(vec3(1.), vec3(.80, 1.16, .94), mar);`],
    [`'#8197a6' : '#6b8294'`, `'#e2b9a0' : '#cfa992'`],
  ], 'terreno.js': [
    [`export const LIMITE = {`, `/** Dónde corre la riñonina: 1, un manchón de bejuco; 0, arena. Lo usan el suelo, para pintar la sombra de las guías, y las matas, para ponerse encima. */
export const bejuco = (x, z) => { const n = fbm(x * 0.085 + 31, z * 0.105 + 12, 3); return paso(0.565, 0.64, n) * paso(24, 34, z) * paso(0.2, 0.7, lejosDelCamino(x, z) - 1.8) * paso(1.6, 3.2, lejosDelRio(x, z)) * (1 - paso(-13, -20, x) * paso(84, 88, z) * paso(125, 122, z)) * (1 - (sinMatas(x, z) ? 1 : 0)) * (enEscuelaCerca(x, z) ? 0 : 1) * paso(127, 122.5, z); };\nconst enEscuelaCerca = (x, z) => x > 9 && x < 29 && z > 66 && z < 84;\nexport const LIMITE = {`],
    [`const huerto = paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z);`, `const huerto = bejuco(x, z);`],
    [`const mojada = z > 88 && x > 20 ? 0 : paso(1.75, 0.95, Math.min(altoCerca(x, z)?.d ?? 9, bajoCerca(x, z)?.d ?? 9));`, `const mojada = Math.max(paso(4.2, 1.7, bajoCerca(x, z)?.d ?? 9), paso(1.75, 0.95, altoCerca(x, z)?.d ?? 9), paso(2.3, 0.5, l), paso(2.6, 1.2, arroyoCerca(x, z)?.d ?? 9));`],
    // El monte no llega hasta aquí: antes dejaba un piso parejo, a ras del agua, hasta z = 190, y desde las paradas se veía como una franja lisa de arena. Y la orilla entra y sale: dos ensenadas y tres lenguas de arena.
    ['  return suave(v, monteEn(x, z) - 9 * q, ', '  return suave(v, monteEn(x, z) - 9 * q - 9 * paso(124, 138, z), '],
    ['export const costa = (x) => COSTA(x)', 'const ENTRA = [[6, 9, 22], [40, 7, 17], [26, 6, -13], [54, 6, -15], [-9, 5.5, -11], [-25, 6, 0.9], [-37, 5, 5], [74, 9, -10]];\nexport const costa = (x) => COSTA(x) - ENTRA.reduce((s, [c, w, h]) => s + h * Math.exp(-(((x - c) / w) ** 2)), 0)'],
    // La orilla de enfrente, donde termina la arena: baja despacio al agua en vez de caer de golpe, y se moja.
    [`if (z > 134) h = mezcla(h, -4.6, paso(-0.6, 8, z - costa(x)));`, `if (z > 134) { const q = z - costa(x); h = mezcla(h, Math.min(h, -0.2), paso(-15, -0.5, q)); h = mezcla(h, -4.6, paso(0.5, 11, q)); }`],
    ['for (const d of [-3, -0.4, 1.6, 3.6, 6.4])', 'for (const d of [-13, -9, -6, -4.6, -3.4, -2.2, -1, 0.2, 1.6, 3.8, 6.6])'], ['for (let x = x0; x < x1; x += 2.2) { const z = costa(x) + d; if (z > 134.5', 'for (let x = x0; x < x1; x += x > -30 && x < 66 && Math.abs(d) < 5 ? 0.9 : 2.2) { const z = costa(x) + d; if (z > 122'], ['libre(x, z, 1.5)) pone', 'libre(x, z, x > -30 && x < 66 && Math.abs(d) < 5 ? 0.7 : 1.5)) pone'],
  ] });
  const LAVA = [["'#c98f56'", "'#c9b08d'"], ["'#b97c45'", "'#a58868'"], ["'#d5a068'", "'#d9c3a2'"], ["'#7d4c2a'", "'#7c6249'"], ["'#8a5632'", "'#8f755a'"], ["'#a86c3c'", "'#a58868'"], ["'#22323f'", "'#7c6249'"]];
  mas({ 'laguna.js': [
    [`import { mezcla, Modelo, semilla } from './util.js';`, `import { mezcla, Modelo, semilla } from './util.js';\nimport { altura, lejosDelRio, playa } from './terreno.js';\nimport { barca as lanchita, poza, varadero } from './pueblo-agua.js';\nimport { malla } from './pueblo-plaza.js';`],
    (t) => entre(t, 'export const barca = () => {', 'const pato = () => {', 'export const barca = () => lanchita();\n'),
    ...LAVA.map(([a, b]) => [a, b, true]),
    [`  v.cil(0.13, 0.19, 0.36, '#fff3d0', { x: x0 + 2.5, y: y + 2.48, z: zc - 1.16, n: 6 });`, `  v.esfera(0.24, '#fff3d0', { x: x0 + 2.5, y: y + 2.46, z: zc - 1.16, n: 12 }); malla(m, x0 + 2.5, y + 2.46, zc - 1.16, 0.25);
  // La poza de marea: piedras de coral con su vida, a la orilla. Queda libre el paso al muelle, al puentecito y a la arena donde se sale del agua.
  const orillas = []; for (let i = 0, d = 0; i < playa.length; i++) { const p = playa[i], q = playa[(i + 1) % playa.length]; d += Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > 2.7) { orillas.push(p); d = 0; } }
  poza(m, orillas.slice(0, 40), altura, (a, b) => a > 22 && a < 52 && !(a > 36.2 && a < 52 && b < 98.4) && !(a > 42.6 && b > 99.4 && b < 104) && Math.hypot(a - 25.8, b - 100.2) > 2.4 && Math.hypot(a - 19, b - 100.6) > 5.6 && lejosDelRio(a, b) > 1.8);
  m.en({ x: 52.6, y: altura(52.6, 107.2), z: 107.2, ry: -0.3 }, () => varadero(m));`],
  ], 'huerto.js': [
    // El sendero de este mundo pasaba por en medio del huerto: se corre cinco metros y medio a la derecha, con su mirador. Todo lo demás se calcula desde HUERTO.
    ['HUERTO = { x: -2.1,', 'HUERTO = { x: 3.4,'], ['p: [3.6, 9.4, 103.5], o: [-2.3, 2.5, 81]', 'p: [13.5, 9.6, 102], o: [3.3, 2.5, 81]'],
    [`import { mezcla, Modelo, paso, semilla, tope } from './util.js';`, `import { mezcla, Modelo, paso, semilla, tope } from './util.js';\nimport { lanchasDelHuerto } from './pueblo-agua.js';`],
    [`m.pon(g, (_x, _y, _z, i) => ['#7a5136', '#855a3c', '#6f4a31'][(i * 7 + (i >> 3)) % 3]);`, `m.pon(g, (_x, _y, _z, i) => ['#d8b083', '#cfa678', '#e0bb90'][(i * 7 + (i >> 3)) % 3]);`],
    [`+ (lomo(v) * (1 - paso`, `+ (0.0 * lomo(v) * (1 - paso`],
    (t) => entre(t, '  // La cerca, por detrás y a los lados;', '  // Los surcos.', `  // La cerca de palitos con su soga, y las dos lanchas viejas donde se siembra. A la derecha queda la entrada.
  lanchasDelHuerto(m, pon, { W, D, FILAS, y0 });
  const vara = (a, b, h) => { const [x, z] = aqui(...a), [x2, z2] = aqui(...b), n = 6; m.tubo(Array.from({ length: n + 1 }, (_, i) => { const k = i / n, X = mezcla(x, x2, k), Z = mezcla(z, z2, k); return [X, altura(X, Z) + h, Z]; }), 0.032, '#c4a56b', { n: 5, tramos: 8 }); };
  for (const h of [0.36, 0.72]) { vara([-W / 2, -D / 2], [W / 2, -D / 2], h); vara([-W / 2, -D / 2], [-W / 2, D / 2], h); vara([W / 2, -D / 2], [W / 2, FILAS.paso - 0.8], h); vara([W / 2, FILAS.paso + 0.8], [W / 2, D / 2], h); }
`),
  ], 'temporada.js': [
    [`import { sombras } from './vida.js';`, `import { sombras } from './vida.js';\nimport { cosechado, nadan, salinas, vara } from './pueblo-agua.js';`],
    [`    campo.add(suelo = pinta(tierra(cual)));`, `    campo.add(suelo = pinta(salinas(cual, { aqui, altura, ry: MILPA.ry, an: MILPA.an, al: MILPA.al })));`],
    [`new T.InstancedMesh(maiz(cual), `, `new T.InstancedMesh(nadan(cual), `],
    [`|| (cual === 'tapisca' && falta < 0.3)) continue;`, `|| falta < 0.45 || Math.abs(Math.abs(u) - 1.83) < 0.42) continue;`],
    [`l.push([x, altura(x, z) + 0.16, z, k * (cual === 'siembra' ? 0.45 + 0.75 * brote : 1), cual === 'doblada' || cual === 'tapisca' ? (g / 6.28 - 0.5) * 1.5 : g]);`, `l.push([x, aguaDe() + 0.04, z, k * (cual === 'siembra' ? 0.45 + 0.75 * brote : cual === 'jilote' ? 0.8 : 1.05), g]);`],
    [`const N = 27, SALTO = 1.5`, `/** A qué altura queda el agua de los estanques: la misma cuenta que en salinas(). */
const aguaDe = () => Math.max(...[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => altura(...aqui((a * MILPA.an) / 2, (b * MILPA.al) / 2))))) + 0.035;
const N = 27, SALTO = 1.5`],
    ['cosas = { siembra: chuzo(), otras: cosecha() };', 'cosas = { siembra: vara(), otras: cosechado() };'],
    // El espantapájaros cuida ahora los estanques de las garzas: camisa de poza y su red.
    [`'#c8513c', { y: 1.28, sz: 0.72, n: 22 }`, `'#25a79c', { y: 1.28, sz: 0.72, n: 22 }`], [`'#c8513c', { x: l * 0.22`, `'#25a79c', { x: l * 0.22`],
    (t) => quita(t, 'function maiz(etapa) {'), (t) => quita(t, 'function tierra(etapa) {'), (t) => quita(t, 'const chuzo = ', '\n'), (t) => quita(t, 'const cosecha = () => {', '\n};\n'), (t) => quita(t, 'const mazorca = ', '\n});\n'),
  ] });
  // Donde se posan los pájaros, el tecolote y el gato: los mismos sitios, a la altura de los techos nuevos (medidos con un rayo desde arriba). El gato de la panadería, junto a la chimenea.
  mas({ 'rutas.js': [
    ['const CEIBA = [[-38.6, 10.36, 92.9], [-40.3, 9.88, 92.7], [-37.1, 9.95, 92.6]], ALMENDRO = [[-15.2, 7.95, 96.9], [-16.7, 7.9, 96.6], [-13.8, 7.95, 96.6]];', 'const CEIBA = [[-38.6, 7.12, 92.9], [-40.3, 6.66, 92.7], [-36.2, 5.42, 91.7]], ALMENDRO = [[-13.2, 6.92, 96.2], [-14.6, 6.2, 95.8], [-12, 6.44, 96]];'],
    ['CUMBRERA = [[-30.4, 5.3, 91.95], [-32, 5.28, 91.95], [-28.9, 4.88, 91.95]]', 'CUMBRERA = [[-31.9, 5.4, 91.95], [-34, 5.35, 91.95], [-30.6, 4.5, 91.9]]'],
    ['techo = [-31, 5.3, 91.95]', 'techo = [-31.6, 5.26, 91.95]'],
  ], 'escampa.js': [['[[-32.6, 5.04, 91.95, 0.5, 1.35]', '[[-31.9, 5.38, 91.95, 0.5, 1.35]'], ['[-29.3, 4.98, 91.9, -0.4, 1.35]', '[-34, 5.33, 91.95, -0.4, 1.35]']],
    'escondite.js': [["import { ESCONDITES } from '../../app/static/gato.js';", "import { ESCONDITES as SUYOS } from '../../app/static/gato.js';\nconst ESCONDITES = { ...SUYOS, tejado: { ...SUYOS.tejado, en: [-31.75, 5.24, 92.0, 0.05] }, rosada: { ...SUYOS.rosada, en: [-22.2, 5.06, 68.6, 0.1] } };"], ['tejado: { baja: [[-30.35, 3.95, 89.6]', 'tejado: { baja: [[-30.35, 2.9, 89.6]'], ['rosada: { baja: [[-22.2, 4.2, 66.6]', 'rosada: { baja: [[-22.2, 4.86, 66.1]']],
    // El humo sale por la chimenea del erizo y por la cumbrera de tres ranchos.
    'luces.js': [(t) => entre(t, 'const CHIMENEAS = [', 'function chimeneas()', 'const CHIMENEAS = [[-32.9, PISO + 6.3, 91.6, 1], [-52.6, altura(-52.6, 66.8) + 5.1, 64.6, 1], [-36.9, altura(-36.9, 66.4) + 5.1, 64.2, 1], [-67.2, altura(-67.2, 88.2) + 5.0, 86, 1]];\n')],
    // Por detrás: las torres de caracol no llevan patio, y la caseta del reloj tiene su ventana arriba, no entre las patas.
    'fondos.js': [['  PUERTAS.forEach(([x, y, z, ry], i) => {\n    const [d, corre,', '  PUERTAS.forEach(([x, y, z, ry], i) => {\n    if ([3, 7, 10].includes(i)) return;\n    const [d, corre,'], ["const F = '#e27a3f', iglesia", "const F = '#e88f86', iglesia"], ['for (const y of [2.4, 4.7]) ventana(m, v, -56.3, PISO + y, 94 - 1.56, 0.5, 0.95, F', 'for (const y of [5.7]) ventana(m, v, -56.3, PISO + y, 94 - 1.52, 0.8, 0.95, F']],
  });
  // En Navidad, las luces del quiosco van por el filo del caparazón.
  mas({ 'navidad.js': [[`lu.push([-44.2 + Math.cos(i * 0.2618) * 2.72, PISO + 3.86, 96.6 + Math.sin(i * 0.2618) * 2.72,`, `lu.push([-44.2 + Math.cos(i * 0.2618) * 3.42, PISO + 3.86, 96.6 + Math.sin(i * 0.2618) * 3.06,`]] });
  // Las piedras sueltas del valle, de piedra de coral y no de río.
  mas({ 'vegetacion.js': [[`['#93a5ad', '#7d929e', '#a3aca6'][i % 3]`, `['#e0c0a8', '#cfa992', '#ecd6bc'][i % 3]`], [`0.28 + az() * 0.45, '#a9aea2']`, `0.28 + az() * 0.45, i % 2 ? '#e2b9a0' : '#ecd6bc']`], [`z, s, '#8d8fa6']`, `z, s, '#d2ab96']`]] });
  // El suelo: arena por todas partes, en dunas. El verde queda solo donde corre la riñonina. La duna no cambia de altura: la cresta, el lado en sombra y las rayitas del viento se pintan.
  mas({ 'suelo.js': [
    [`prado = mix(prado, mix(vec3(.42,.27,.12), vec3(.30,.47,.12), smoothstep(.3, .5, s)), vZona.z*.85);`, `prado = mix(vec3(.50,.50,.24), vec3(.66,.61,.33), smoothstep(.25, .75, ruido(P.xz*2.2)));`],
    [`smoothstep(3.4, 1.6, P.y))*(1. - roca);`, `smoothstep(3.4, 1.6, P.y))*(1. - roca);
      are = max(are, (1. - roca)*smoothstep(8., 20., P.z)); are *= 1. - .42*smoothstep(.35, .95, vZona.z)*smoothstep(.34, .66, ruido(P.xz*1.35 + 17.) + (vZona.z - .5)*.22 + (hf - .5)*.12);
      // Las dunas: un lomo claro, su cresta y el lado de sotavento, más tostado; encima, las rayitas que deja el viento.
      float du = P.z*.115 + ruido(P.xz*vec2(.055, .07) + 11.)*2.6 + P.x*.035, df = fract(du), lomo = smoothstep(0., .72, df)*(1. - smoothstep(.86, 1., df)), sota = smoothstep(.74, .90, df)*(1. - smoothstep(.93, 1., df)), fuera = smoothstep(.2, 1.4, P.y)*(1. - smoothstep(92., 98., P.z)*.75);
      float ray = sin(P.z*5.2 + P.x*1.1 + ruido(P.xz*.45)*7.)*smoothstep(.45, .75, ruido(P.xz*.16 + 4.))*smoothstep(150., 70., distance(P, cameraPosition));`],
    [`vec3 arena = mix(vec3(.80,.62,.36), vec3(.93,.79,.52), smoothstep(-.3, .7, P.y + hf*.3));`, `vec3 arena = mix(vec3(.80,.62,.36), vec3(.91,.75,.49), smoothstep(-.3, .7, P.y + hf*.3)); arena = mix(arena, vec3(.93,.80,.57), lomo*.75*fuera); arena = mix(arena, vec3(.76,.55,.36), sota*.62*fuera); arena *= 1. + .035*ray; arena = mix(arena, vec3(.68,.49,.31), .85*smoothstep(.12, -.22, P.y + (hf - .5)*.16)*smoothstep(121., 127., P.z)); arena = mix(arena, vec3(.83,.63,.42), smoothstep(.18, .62, inc)*.55);`],
    [`mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y)*(.8 + .4*hf)`, `mix(vec3(.60,.42,.25), vec3(.70,.51,.32), hf)`],
  ] });
  // El claro de enfrente y el prado: ni tocón, ni palo seco, ni flores de jardín. En vertical se corre hacia la orilla, para que nada quede delante del perro ni de la gente.
  mas({ 'visitas.js': [
    [`import { paloSeco, prado } from './prado.js';`, `import { paloSeco, prado } from './prado.js';\nimport { mataDeLirios, piedraCerebro } from './pueblo-costa.js';`],
    [`alto: [-30.8, 119.4, 1.3] };`, `alto: [-26.4, 125.4, 1.15] };`], [`alto: [-33.4, 119.4, 1, -0.5] };`, `alto: [-33.4, 124.6, 1, -0.5] };`],
    (t) => entre(t, '  // El tocón: corteza', '  // La piedra plana, para tomar', '  piedraCerebro(m, tx, tz, ALTO_TOCON); m.en({ x: fx, z: fz }, () => mataDeLirios(m, [[0, 0, 1.62, 0, 0.3], [0.62, 0.2, 1.24, 0, -0.35], [-0.42, 0.34, 1.02, 0, 0.1], [0.3, -0.42, 1.36, 0, 0.5]])); void az;\n'),
    [`['#8d9aa0', '#b9c2c0']`, `['#d2a890', '#f3dcc4']`],
  ], 'prado.js': [
    [`import { altura } from './terreno.js';`, `import { altura } from './terreno.js';\nimport { mataDeLirios, monteDeUva, pilotes } from './pueblo-costa.js';`],
    (t) => entre(t, '  const [x, z] = PALO[cual], C = [', '/** Una mata de flores altas;', '  pilotes(m, PALO[cual], RAMAS);\n}\n'),
    [`alto: { monte: [[-18.2, 118, 1.15], [-20.4, 126.6, 1.15]], matas: [[-41.2, 121.4, 1.15, 0.6], [-35.4, 124.6, 1.1, 2.1], [-25.4, 123.2, 1.2, 3.8]] }`, `alto: { monte: [[-14.6, 119.4, 1.15], [-17.8, 128.4, 1.15]], matas: [[-46.6, 124.8, 1, 0.6], [-34.6, 127.6, 1.0, 2.1], [-22.2, 122.6, 0.95, 3.8]] }`],
    [`monte: [[-18.2, 118, 1], [25.6, 111.2, 1]]`, `monte: [[-14.4, 118.6, 1], [25.6, 111.2, 1]]`], [`monte: [[-18.2, 118, 1], [7.4, 118.4, 0.95]]`, `monte: [[-14.4, 118.6, 1], [7.4, 118.4, 0.95]]`],
    (t) => entre(t, '    FLORES.forEach(([a, b, h, , gi], j) => {', '  });\n}\n/** Un matorral', '    mataDeLirios(m, FLORES, g); void tonos;\n'),
    (t) => entre(t, '  const az = semilla(semi), y = altura(x, z), V', '/** El monte y las matas', '  monteDeUva(m, [x, z, k], semi, altura(x, z));\n}\n'),
  ] });
  void cambia; void pares;
};
