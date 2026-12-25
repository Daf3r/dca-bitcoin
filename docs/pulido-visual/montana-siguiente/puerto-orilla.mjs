// (Boceto 56) La orilla del puerto del cielo: los cambios de texto que visten los lugares del paseo cuando el valle es «Islas del cielo». Lo usa montanas.mjs para `m-puerto`; las piezas nuevas están en
// montes/cielo-a-orilla.js y los cinco lugares que se hicieron de nuevo, en montes/cielo-a-lugares.js. Ni nombres, ni orden, ni sitios cambian.
const ROCA = "['#b97f64', '#deb08e']", ROCAS = "['#deb08e', '#ecc9a4', '#cf9c7a', '#f3dcb8']";

export const orillaDelPuerto = ({ todosLos, entre, lee }) => ({
  // Lo que ya está hecho para la plaza y aquí se vuelve a usar.
  'pueblo.js': [(t) => `${t}\nexport { casco, gajos, lona, manguerote };\n`],
  // Los faroles del sendero, de barco. La luz no se mueve.
  'orilla.js': [todosLos([
    ["import { CAMPO, LUGARES } from './lago.js';", "import { CAMPO, farolDePaseo, LUGARES } from './lago.js';"],
    ["      m.cil(0.13, 0.1, 0.18, F, { x, y: y + 0.06, z, n: 10 }).cil(0.055, 0.045, 2.1, F, { x, y: y + 1.05, z, n: 8 }).cil(0.13, 0.19, 0.05, F, { x, y: y + 2.12, z, n: 6 }).cil(0.26, 0.06, 0.2, F, { x, y: y + 2.6, z, n: 6 }).esfera(0.055, '#ffce5a', { x, y: y + 2.74, z, n: 8 });\n      v.cil(0.12, 0.19, 0.38, '#fff3d0', { x, y: y + 2.32, z, n: 6 });\n", '      farolDePaseo(m, v, x, y, z);\n'],
    ["const { m, v, h } = c, F = '#2b3f4c', pts", 'const { m, v, h } = c, pts'],
    // El arbolito de Navidad de cada lugar sigue siendo un pino: en una copa redonda, las lucecitas quedaban colgando debajo.
    ['chorro: materiales().chorro, obra: materiales().obra,', 'chorro: materiales().chorro, obra: materiales().obra, hojas: materiales().hojas, brilla: materiales().luz,'],
    ['P.pino(h, x, y, z, 1.05, () => 0.5);', 'P.pinoDeLuces(h, x, y, z, 1.05);'],
    // El sendero, de tablas entre dos maderos. Las tablas quedan por debajo de la brasa, que se enciende encima como hoy.
    ["PIEDRA = tonos('#3d5468', '#7d8f9c')", "PIEDRA = tonos('#a0683f', '#c98a5a')"],
  ]), (t) => entre(t, '      const raya = barrido(', '    }\n    const brasas', "      for (let i = a; i < b; i++) { const o = pts[i], d = pts[i + 1].p; c.m.caja(PASO - 0.03, 0.04, 1.36 * K, ['#d8b083', '#d2a676', '#deb98d', '#cda06f'][(i * 7 + (i >> 2) + (q.azar % 4)) % 4], { x: (o.p.x + d.x) / 2, y: (o.p.y + d.y) / 2 + 0.086, z: (o.p.z + d.z) / 2, ry: -Math.atan2(o.t.z, o.t.x) }); }\n")],
  // Los letreros: el techito es un bote boca abajo, y los postes llevan cabo.
  'carteles.js': [todosLos([
    ["import { Modelo } from './util.js';", "import { casco } from './pueblo.js';\nimport { Modelo } from './util.js';"],
    ["  for (const k of [-1, 1]) m.bloque(AN + 0.5, 0.12, 0.62, k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });", "  m.en({ y: 3.62, z: -0.1 }, () => casco(m, AN / 2 + 0.12, 0.5, 0.62, '#e2735a', '#b5503f', 1, { filas: 4, timon: false, t0: 0.62, lanza: 0.5 }));\n  for (const a of [-1.75, 1.75]) m.cil(0.19, 0.19, 0.22, '#e9c98b', { x: a, y: 0.55, z: -0.2, n: 9 });"],
  ])],
  // Los cristales (azul pasado de 1) conservan su color de noche; lo demás que alumbra sigue ámbar.
  'camino.js': [todosLos([['*1.1, claro);\n        #endif', '*1.1, claro); if (vColor.b > 1.02) { enc = vColor.rgb*vec3(.95); claro = 1.; }\n        #endif']])],
  'vegetacion.js': [(t) => t.replace('function pinoDeSiempre(', 'export function pinoDeSiempre(')],
  'plantas.js': [todosLos([
    ["import { pino, redondo } from './vegetacion.js';", "import { pino, pinoDeSiempre, redondo } from './vegetacion.js';"],
    ['export const P = {', "export const P = {\n  pinoDeLuces(m, x, y, z, s) { pega(m, una('pinoDeLuces', () => pinoDeSiempre(11)), '#d4e6d0', { x, y: y - 0.06, z, sx: s, sy: s * 1.125, sz: s, ry: 3.15 }); },"],
  ])],
  // El mirador: un barco varado, con la popa en la orilla y la proa hacia la isla del faro. El catalejo, quien mira y quien cuenta siguen donde estaban, ahora en cubierta.
  'mirador-faro.js': [todosLos([
    ["import { barca } from './laguna.js';", "import { lamina } from './enseres-ano.js';\nimport { barca } from './laguna.js';\nimport { cabo, fanal, paloDeOrilla } from './lago.js';\nimport { casco } from './pueblo.js';"],
    ["ROJO = '#e2492f', CAL = '#fff6e4', AZUL = '#1f6f86'", "ROJO = '#e2735a', CAL = '#fff1da', AZUL = '#2a7f80'"],
    ['ramal: [CX, 2.4, 0.8]', 'ramal: [2.75, 3.7, 0.5]'], ['estorba: [[CX, CZ, 4.5], [CX, 2.2, 1.9],', 'estorba: [[CX, CZ, 4.8], [2.2, 2.2, 2.2], [2.8, 3.6, 1.2],'],
    ['Y = c.y(CX, 1.9) + 0.3, n = 26;', 'Y = c.y(CX, 1.9) + 0.78;'], ["['#7f8a92', '#b9bdb2']", "['#b06f63', '#e8c09c']"], ['i < 4; i++) { const [a, d] = pts[i - 1]', 'i < 6; i++) { const [a, d] = pts[i - 1]'],
  ]), (t) => entre(t, '    // La terraza: el muro de piedra', '    c.lamp(CX, Y + 1.6, CZ + R + 0.4, 6.2);', lee('cielo-a-mirador'))],
  // El molino (también sale en la franja de las pestañas): casco por techo, manga de aire por chimenea y las palas de la rueda, de lona.
  'lugares.js': [todosLos([
    ["import { follaje, hojasMate, mata, puerta, tejado } from './pueblo.js';", "import { follaje, hojasMate, manguerote, mata, puerta, tejado } from './pueblo.js';"],
    ["m.bloque(w, 1.75, d, ['#a5a294', '#c6c2b1'], { y: 0.72, r: 0.1 });", `m.bloque(w, 1.75, d, ${ROCA}, { y: 0.72, r: 0.1 });`],
    ['sillares(m, w, 1.6, 0.02, az)).en({ x: w / 2, ry: PI / 2 }, () => sillares(m, d, 1.6, 0.02, az));', `sillares(m, w, 1.6, 0.02, az, ${ROCAS})).en({ x: w / 2, ry: PI / 2 }, () => sillares(m, d, 1.6, 0.02, az, ${ROCAS}));`],
    ['1.95, { a: 0.42, semi: 9 }', '1.95, { a: 0.42, semi: 8 }'],
    ["    m.bloque(0.5, 1.5, 0.5, '#c97a56', { x: -1.15, y: 4.7, z: -0.75, r: 0.05 }).bloque(0.64, 0.16, 0.64, '#8f4a33', { x: -1.15, y: 5.45, z: -0.75, r: 0.04 });\n    luces(m, v, [[-2.5, 3.1, 2.42], [-1.25, 3.1, 2.42], [0, 3.1, 2.42], [1.25, 3.1, 2.42], [2.5, 3.1, 2.42]], 0.14, 0.32);\n    luces(m, v, [[2.72, 3.1, 2.3], [2.72, 5.36, 0], [2.72, 3.1, -2.3]], 0, 0.36);", '    manguerote(m, -1.15, 5.3, -0.95, 0.92, -0.2);\n    luces(m, v, [[-2.6, 2.9, 2.5], [-1.3, 2.9, 2.6], [0, 2.9, 2.6], [1.3, 2.9, 2.6], [2.3, 2.9, 2.4]], 0.14, 0.32);'],
    ["m.bloque(0.5, 0.07, 0.86, i % 2 ? '#c78948' : MADC, { x: R - 0.17, r: 0.02 })", "m.bloque(0.62, 0.07, 0.88, i % 2 ? '#fff1da' : '#e2735a', { x: R - 0.17, r: 0.02 })"],
    ["m.tubo(arcoP(0.72), 0.06, MAD, { n: 7, tramos: 18 })", "m.tubo(arcoP(0.72), 0.06, '#e9c98b', { n: 7, tramos: 18 })"],
  ])],
  'lago.js': [todosLos([
    ["import { follaje } from './pueblo.js';", "import { casco, follaje, gajos, lona } from './pueblo.js';"], ["tonos = ['#e2492f', '#fff4de', '#1f8f8c', '#ffce5a']", 'tonos = [VCORAL, VLONA, VTURQ, VSOL]'],
    // El embarcadero: la portada con su lona, el mástil con la vela aferrada y, donde esperaba el velero, un bote con globo.
    ["for (const l of [-1, 1]) m.bloque(3.3, 0.11, 0.95, l > 0 ? '#2f8a72' : '#246b5a', { y: Y + 3.86, z: l * 0.38, rx: l * 0.55, r: 0.03 });", 'm.en({ y: Y + 3.56 }, () => lona(m, 3.6, 0.98, 0.62, VCORAL));'],
    ['[[-1.6, Y + 3.62, 0.82], [0, Y + 3.62, 0.82], [1.6, Y + 3.62, 0.82]]', '[[-1.7, Y + 3.5, 1.04], [0, Y + 3.5, 1.04], [1.7, Y + 3.5, 1.04]]'],
    ["m.cil(0.13, 0.08, 6.6, '#fff4de', { x: -5.9, y: Y + 3.2, z: -2.6, n: 10 }).esfera(0.17, ORO, { x: -5.9, y: Y + 6.6, z: -2.6, n: 12 }).bloque(1.7, 0.1, 0.1, '#fff4de', { x: -5.9, y: Y + 5.1, z: -2.6, r: 0.03 });", "paloDeOrilla(m, -5.9, Y, -2.6, 6.5, 0.14); m.cil(0.07, 0.07, 2.7, VROBLE, { x: -5.9, y: Y + 5.2, z: -2.44, rz: PI / 2, n: 7 }).cil(0.18, 0.18, 2.3, VLONA, { x: -5.9, y: Y + 5, z: -2.4, rz: PI / 2, n: 9 }); for (let i = 0; i < 5; i++) m.cil(0.2, 0.2, 0.08, VSOGA, { x: -5.9 + (i / 4 - 0.5) * 2, y: Y + 5, z: -2.4, rz: PI / 2, n: 9 });"],
    ["m.cil(0.1, 0.07, 3.6, '#fff4de', { x: 5.3, y: Y + 1.9, z: -2.75, n: 9 }).esfera(0.13, ORO, { x: 5.3, y: Y + 3.75, z: -2.75, n: 10 });", 'paloDeOrilla(m, 0.85, Y, -2.75, 3.7, 0.11);'],
    // La guirnalda acaba antes del bote: si llegaba al palo del fondo, le cruzaba el casco.
    ['[5.3, Y + 3.6, -2.75], 0.75, 17)', '[0.85, Y + 3.6, -2.75], 0.5, 11)'],
    ["m.cil(0.06, 0.05, 1.9, FIERRO, { x, y: Y + 0.95, z: -2.7, n: 8 }).cil(0.24, 0.06, 0.18, FIERRO, { x, y: Y + 2.36, z: -2.7, n: 6 }).cil(0.12, 0.18, 0.05, FIERRO, { x, y: Y + 1.92, z: -2.7, n: 6 }); v.cil(0.11, 0.18, 0.34, '#fff3d0', { x, y: Y + 2.11, z: -2.7, n: 6 });", 'm.cil(0.08, 0.06, 1.9, VROBLE, { x, y: Y + 0.95, z: -2.7, n: 7 }).cil(0.11, 0.11, 0.2, VSOGA, { x, y: Y + 1.5, z: -2.7, n: 8 }); fanal(m, v, x, Y + 2.11, -2.7, 0.92);'],
    ["< 0.42 ? '#e2492f' : '#fff6e4')", '< 0.42 ? VCORAL : VLONA)'], ["i % 2 ? '#fff4de' : '#1f8f8c'", 'i % 2 ? VLONA : VCORAL'],
    ["const vl = velero(); m.pon(vl, vl.attributes.color.array, { x: -2.6, y: -0.2, z: -6.1, s: 0.56, ry: 0.12 });", 'boteDelPaseo(c, 2.75, Y + 0.06, -2.72);'],
    // El arco de las campanas: los tres cuerpos son de tablas, las molduras y las dovelas llevan los colores de las velas, y a cada lado se tiende una.
    ["CAL = '#fff3df', CAL2 = '#f3e2c6', TJ = '#c9573a', PI1 = '#c9bda6'", "CAL = '#e2b88a', CAL2 = '#fff1da', TJ = VCORAL, PI1 = VTABLAO"], ["i % 2 ? '#d9714e' : '#c9573a'", 'i % 2 ? VLONA : VCORAL'],
    ["m.bloque(0.9, 5.6, 0.5, CAL2, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 })", 'm.bloque(0.9, 5.6, 0.5, VROBLE, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 }).bloque(0.98, 0.34, 0.6, VSOGA, { x, y: y + 4.6, z: Z + F / 2 + 0.1, r: 0.12 })'], ["(i + j) % 2 ? '#2f7fa8' : '#fff4de'", '(i + j) % 2 ? VTURQ : VLONA'], ["i % 2 ? '#2f7fa8' : '#ffce5a'", 'i % 2 ? VTURQ : VSOL'], ["i % 2 ? '#d9cdb4' : '#e6dcc6'", "i % 2 ? '#c79a6a' : '#d8b083'"],
    ["    // Pilastras, zócalo de azulejo y arcos de ladrillo.\n", "    for (const [w, a, q, yy, b] of [[15.2, 5.9, V1, y + 0.4, 0], [12.2, 3.7, V2, y + 6.6, 2], [5.4, 3.3, V3, y + 10.5, 1.5]]) tablazon(m, w, a, q, yy, Z + F / 2 + 0.07, 0.6, b);\n    for (const s of [-1, 1]) velaDeCuchillo(m, [s * 6.3, y + 10.1, Z + 0.5], [s * 13.5, c.y(s * 13.6, 1) + 3.5, 1], [s * 8.3, y + 3, Z + 1.3], 0.75, [VLONA, VLONA, s > 0 ? VTURQ : VSOL, VLONA, s > 0 ? VTURQ : VSOL, VLONA]);\n"],
    ["banderines(m, [-7.4, y + 7.9, Z + 0.3], [-13.6, c.y(-13.6, 1) + 3.6, 1.0], 0.7, 11); banderines(m, [7.4, y + 7.9, Z + 0.3], [13.6, c.y(13.6, 1) + 3.6, 1.0], 0.7, 11); for (const s of [-1, 1]) m.cil(0.1, 0.08, 3.8, '#fff4de', { x: s * 13.6, y: c.y(s * 13.6, 1) + 1.8, z: 1, n: 9 }).esfera(0.15, ORO, { x: s * 13.6, y: c.y(s * 13.6, 1) + 3.75, z: 1, n: 10 });", 'for (const s of [-1, 1]) paloDeOrilla(m, s * 13.6, c.y(s * 13.6, 1) - 0.1, 1, 3.9, 0.13);'],
    ["m.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 3.9, z: Z + 1.1, n: 5 }).cil(0.24, 0.06, 0.2, FIERRO, { x: s * 4.9, y: y + 3.6, z: Z + 1.1, n: 6 }); v.cil(0.12, 0.2, 0.4, '#fff3d0', { x: s * 4.9, y: y + 3.3, z: Z + 1.1, n: 6 });", 'm.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 4, z: Z + 1.1, n: 5 }); fanal(m, v, s * 4.9, y + 3.3, Z + 1.1, 1.1);'],
    ['P.palma(h, -11.2, c.y(-11.2, -1.2), -1.2, 1.55, az); P.palma(h, 11.4, c.y(11.4, -1.4), -1.4, 1.5, az);', 'P.palma(h, -10.6, c.y(-10.6, -4.6), -4.6, 1.55, az); P.palma(h, 10.8, c.y(10.8, -4.8), -4.8, 1.5, az);'],
  ]),
  // Las garzas, el vado, las ninfas y la escalinata se arman de nuevo (cielo-a-lugares.js), con sus nombres y en su sitio.
  (t) => [['const garzas = {', 'const petalo ='], ['const ninfas = {', '// Los dos lugares grandes'], ['const PIE =', '/** Un muro con vanos'], ['vado.campo', 'export const LUGARES']].reduce((q, [a, b]) => entre(q, a, b, ''), t).replace(/export const LUGARES.*/, '') + `\n${lee('cielo-a-orilla')}\n${lee('cielo-a-lugares')}\nexport const LUGARES = { faro: mirador, molino, embarcadero, garzas, vado, ninfas, arco, escalinata };\n`],
});
