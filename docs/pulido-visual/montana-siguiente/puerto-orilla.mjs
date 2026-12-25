// (Boceto 56) La orilla del puerto del cielo: los cambios de texto que visten los lugares del paseo cuando el valle es «Islas del cielo». Lo usa montanas.mjs para `m-puerto`; las piezas nuevas están en
// montes/cielo-a-orilla.js. Ni nombres, ni orden, ni sitios: solo la piel de lo que hizo alguien. Las garzas, el vado y las ninfas quedan igual.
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
    ['P.pino(h, x, y, z, 1.05, () => 0.5);', 'P.pinoDeLuces(h, x, y, z, 1.05);'],
    // El sendero, de tablas entre dos maderos. Las tablas quedan por debajo de la brasa, que se enciende encima como hoy.
    ["PIEDRA = tonos('#3d5468', '#7d8f9c')", "PIEDRA = tonos('#a0683f', '#c98a5a')"],
  ]), (t) => entre(t, '      const raya = barrido(', '    }\n    const brasas', "      for (let i = a; i < b; i++) { const o = pts[i], d = pts[i + 1].p; c.m.caja(PASO - 0.03, 0.04, 1.36 * K, ['#d8b083', '#d2a676', '#deb98d', '#cda06f'][(i * 7 + (i >> 2) + (q.azar % 4)) % 4], { x: (o.p.x + d.x) / 2, y: (o.p.y + d.y) / 2 + 0.086, z: (o.p.z + d.z) / 2, ry: -Math.atan2(o.t.z, o.t.x) }); }\n")],
  // Los letreros: el techito es un bote boca abajo, y los postes llevan cabo.
  'carteles.js': [todosLos([
    ["import { Modelo } from './util.js';", "import { casco } from './pueblo.js';\nimport { Modelo } from './util.js';"],
    ["  for (const k of [-1, 1]) m.bloque(AN + 0.5, 0.12, 0.62, k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });", "  m.en({ y: 3.62, z: -0.1 }, () => casco(m, AN / 2 + 0.12, 0.5, 0.62, '#e2735a', '#b5503f', 1, { filas: 4, timon: false, t0: 0.62, lanza: 0.5 }));\n  for (const a of [-1.75, 1.75]) m.cil(0.19, 0.19, 0.22, '#e9c98b', { x: a, y: 0.55, z: -0.2, n: 9 });"],
  ])],
  'vegetacion.js': [(t) => t.replace('function pinoDeSiempre(', 'export function pinoDeSiempre(')],
  'plantas.js': [todosLos([
    ["import { pino, redondo } from './vegetacion.js';", "import { pino, pinoDeSiempre, redondo } from './vegetacion.js';"],
    ['export const P = {', "export const P = {\n  pinoDeLuces(m, x, y, z, s) { pega(m, una('pinoDeLuces', () => pinoDeSiempre(11)), '#d4e6d0', { x, y: y - 0.06, z, sx: s, sy: s * 1.125, sz: s, ry: 3.15 }); },"],
  ])],
  // El mirador: la terraza es una cubierta redonda; el muro, de la piedra rosada de las islas.
  'mirador-faro.js': [todosLos([
    ["import { barca } from './laguna.js';", "import { barca } from './laguna.js';\nimport { fanal, paloDeOrilla } from './lago.js';"],
    ["ROJO = '#e2492f', CAL = '#fff6e4', AZUL = '#1f6f86'", "ROJO = '#e2735a', CAL = '#fff1da', AZUL = '#2a7f80'"],
    ["R + 0.1, 3.2, '#8d857a'", "R + 0.1, 3.2, '#a06a54'"], ["['#b3aa9a', '#c4bba9', '#a39b8d', '#cfc5b0']", ROCAS],
    ["['#d8cdb4', '#efe6cd'], { x: CX, y: Y, z: CZ, n: 52 }", "['#a86a44', '#c98a5a'], { x: CX, y: Y, z: CZ, n: 52 }"], ["['#d6c39c', '#c9b48b', '#e0d0ad', '#cdbb98']", "['#d8b083', '#cf9f70', '#e2b88a', '#c79a6a']"], ["i ? '#cfc4ab' : '#e2d8bf'", "i ? '#c79a6a' : '#d8b083'"], ["k ? '#d8952e' : ROJO", "k ? '#d8973a' : ROJO"],
    ["      m.cil(0.04, 0.04, 0.2, FIERRO, { x, y: Y + 1.06, z, n: 7 }).cil(0.15, 0.1, 0.05, FIERRO, { x, y: Y + 1.17, z, n: 6 }).cil(0.24, 0.05, 0.18, FIERRO, { x, y: Y + 1.62, z, n: 6 }).esfera(0.05, ORO, { x, y: Y + 1.74, z, n: 8 });\n      v.cil(0.17, 0.11, 0.34, '#fff3d0', { x, y: Y + 1.36, z, n: 6 });\n", '      m.cil(0.05, 0.05, 0.2, MADO, { x, y: Y + 1.04, z, n: 7 }); fanal(m, v, x, Y + 1.36, z, 0.95);\n'],
  ])],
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
    // La gran escalinata: la piedra es la de las islas, los tableros van en turquesa, arriba un casco volteado hace de techo y los pebeteros son fanales.
    ["const PIE = '#d9cfb4', PIE2 = '#c4b897', PIEO = '#a3987c';", "const PIE = '#ecc9a4', PIE2 = '#deb08e', PIEO = '#b97f64';"], ["['#b8ab88', '#d2c7a8']", "['#cf9c7a', '#e8bd97']"], ["['#e0d6ba', '#b3a682', '#a3967a']", "['#f3dcb8', '#d39c78', '#c48a6a']"], ["i % 2 ? '#eee4ca' : '#dfd4b6'", "i % 2 ? '#fff1da' : '#f3dcb8'"],
    ["m.bloque(1.5, 0.56, 0.09, '#b8452f'", 'm.bloque(1.5, 0.56, 0.09, VTURQO'], ["[0, 1.3]], [PIEO, PIE], { x, y, z, s, n: 20 }); v.torno([[0, 1.3], [0.36, 1.42], [0.32, 1.8], [0.13, 2.4], [0, 2.7]], '#ffb43e', { x, y, z, s, n: 12 }).torno([[0, 1.3], [0.2, 1.42], [0.15, 1.8], [0, 2.2]], '#fff0b4', { x, y, z: z + 0.16 * s, s, n: 10 });", '[0, 1.3]], [PIEO, PIE], { x, y, z, s, n: 20 }); fanal(m, v, x, y + 1.95 * s, z, 1.75 * s);'],
    [".bloque(5.7, 0.7, 2.5, '#b8452f', { y: top + 2.66, z: Zt, r: 0.06 })", '.bloque(5.7, 0.7, 2.5, VTURQO, { y: top + 2.66, z: Zt, r: 0.06 })'], ["i % 2 ? '#f7e7c2' : '#2f9ba0', { x: -2.4", 'i % 2 ? VLONA : VCORAL, { x: -2.4'],
    ["for (const [x, a] of [[-1.8, 0.7], [-0.9, 1.05], [0, 1.4], [0.9, 1.05], [1.8, 0.7]]) m.bloque(0.72, a, 0.5, x ? PIE : '#efe6cd', { x, y: top + 3.18 + a / 2, z: Zt, r: 0.07 });", 'm.en({ y: top + 3.12, z: Zt }, () => casco(m, 3.9, 1.95, 2.5, VCORAL, VCORALO, 1));'],
    ["m.cil(0.09, 0.07, 4.4, '#8a5a34', { x: s * 3.75, y: top - 2 * A + 2.1, z: Z + 0.9, n: 9 }).esfera(0.15, ORO, { x: s * 3.75, y: top - 2 * A + 4.35, z: Z + 0.9, n: 10 });", 'paloDeOrilla(m, s * 3.75, top - 2 * A - 0.05, Z + 0.9, 4.4, 0.1);'], ["'#ff8420', 0.03)", 's > 0 ? VSOL : VTURQ, 0.03)'],
    // El arco de las campanas: los tres cuerpos son de tablas, las molduras y las dovelas llevan los colores de las velas, y a cada lado se tiende una.
    ["CAL = '#fff3df', CAL2 = '#f3e2c6', TJ = '#c9573a', PI1 = '#c9bda6'", "CAL = '#e2b88a', CAL2 = '#fff1da', TJ = VCORAL, PI1 = VTABLAO"], ["i % 2 ? '#d9714e' : '#c9573a'", 'i % 2 ? VLONA : VCORAL'],
    ["m.bloque(0.9, 5.6, 0.5, CAL2, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 })", 'm.bloque(0.9, 5.6, 0.5, VROBLE, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 }).bloque(0.98, 0.34, 0.6, VSOGA, { x, y: y + 4.6, z: Z + F / 2 + 0.1, r: 0.12 })'], ["(i + j) % 2 ? '#2f7fa8' : '#fff4de'", '(i + j) % 2 ? VTURQ : VLONA'], ["i % 2 ? '#2f7fa8' : '#ffce5a'", 'i % 2 ? VTURQ : VSOL'], ["i % 2 ? '#d9cdb4' : '#e6dcc6'", "i % 2 ? '#c79a6a' : '#d8b083'"],
    ["    // Pilastras, zócalo de azulejo y arcos de ladrillo.\n", "    for (const [w, a, q, yy, b] of [[15.2, 5.9, V1, y + 0.4, 0], [12.2, 3.7, V2, y + 6.6, 2], [5.4, 3.3, V3, y + 10.5, 1.5]]) tablazon(m, w, a, q, yy, Z + F / 2 + 0.07, 0.6, b);\n    for (const s of [-1, 1]) velaDeCuchillo(m, [s * 6.3, y + 10.1, Z + 0.5], [s * 13.5, c.y(s * 13.6, 1) + 3.5, 1], [s * 8.3, y + 3, Z + 1.3], 0.75, [VLONA, VLONA, s > 0 ? VTURQ : VSOL, VLONA, s > 0 ? VTURQ : VSOL, VLONA]);\n"],
    ["banderines(m, [-7.4, y + 7.9, Z + 0.3], [-13.6, c.y(-13.6, 1) + 3.6, 1.0], 0.7, 11); banderines(m, [7.4, y + 7.9, Z + 0.3], [13.6, c.y(13.6, 1) + 3.6, 1.0], 0.7, 11); for (const s of [-1, 1]) m.cil(0.1, 0.08, 3.8, '#fff4de', { x: s * 13.6, y: c.y(s * 13.6, 1) + 1.8, z: 1, n: 9 }).esfera(0.15, ORO, { x: s * 13.6, y: c.y(s * 13.6, 1) + 3.75, z: 1, n: 10 });", 'for (const s of [-1, 1]) paloDeOrilla(m, s * 13.6, c.y(s * 13.6, 1) - 0.1, 1, 3.9, 0.13);'],
    ["m.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 3.9, z: Z + 1.1, n: 5 }).cil(0.24, 0.06, 0.2, FIERRO, { x: s * 4.9, y: y + 3.6, z: Z + 1.1, n: 6 }); v.cil(0.12, 0.2, 0.4, '#fff3d0', { x: s * 4.9, y: y + 3.3, z: Z + 1.1, n: 6 });", 'm.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 4, z: Z + 1.1, n: 5 }); fanal(m, v, s * 4.9, y + 3.3, Z + 1.1, 1.1);'],
    ['P.palma(h, -11.2, c.y(-11.2, -1.2), -1.2, 1.55, az); P.palma(h, 11.4, c.y(11.4, -1.4), -1.4, 1.5, az);', 'P.palma(h, -10.6, c.y(-10.6, -4.6), -4.6, 1.55, az); P.palma(h, 10.8, c.y(10.8, -4.8), -4.8, 1.5, az);'],
  ]), (t) => `${t}\n${lee('cielo-a-orilla')}`],
});
