// «La ceiba»: dos composiciones, en bloques. `m-ceiba-a`, la ceiba hueca; `m-ceiba-b`, la de los pisos. El pueblo es el de hoy, tal cual: el suyo va después de escoger.
import { prado, pueblo } from './ceiba-valle.mjs';
import { FIESTAS } from './ceiba-fiestas.mjs';
import { RAIZ } from './ceiba-raiz.mjs';
import { SITIOS } from './ceiba-sitios.mjs';
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE, COPAS, RETULOS } from './volcan.mjs';
const PIEDRA = { losa: ['#ead9b8', '#d9c39a', '#f3e6cb', '#cdb488'], grada: ['#d9c39a', '#cdb488'], muro: ['#a98e6c', '#927657', '#bfa583', '#7d6449'], muroPie: '#5a4630', bordillo: ['#f6ead0', '#e9d5ac'], canto: { tonos: ['#f3e6cb', '#d3bd95', '#b89f78'], cubre: 0.4, alto: 0.24 }, fin: 0, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5f9a3f', '#8abf50', '#4a8436'], hastaMata: 24 };
/** Quien vive en la ventana grande del tronco: apoya las dos patitas en el alféizar, mira a un lado y a otro y, cada tanto, saluda. De noche se mete y queda la luz. */
const VIVE = (cambia, lee) => ({
  'osos.js': [(t) => `${t}\n${lee('ceiba-ropa')}`],
  'vida.js': [(t) => [["import { mate } from './materiales.js';", "import { mate, U } from './materiales.js';"], ["import { rellanos } from './terreno.js';", "import { rellanos, SUYO } from './terreno.js';"], ["const NOMBRE = { farolero:", "const NOMBRE = { hila: 'Quien hila el algodón', farolero:"],
    ['  // Los que caminan: andan,', `  // Asoma por la ventana del tronco. Las patitas se quedan en el alféizar; cuando saluda, la otra no se mueve.
  const [vx, vy, vz] = SUYO.VENTANA, REPOSA = { en: [15, 41.5, 31], dedos: [-0.35, -0.1, 1], palma: [0, -1, 0.05], polo: [40, 25, -4] };
  pon('hila', vx, vy - 4.36, vz - 0.7, { alto: 4.8, ry: -0.12 }, (t, s) => {
    s.obj.position.y = U.uNoche.value > 0.5 ? -99 : s.casa.p.y;
    const u = (t + 9) % 26, k = paso(0, 0.6, u) * (1 - paso(3, 3.7, u)), v = (t % 17) / 17, lado = paso(0.1, 0.2, v) * (1 - paso(0.42, 0.52, v)) - paso(0.6, 0.7, v) * (1 - paso(0.9, 1, v));
    return { manos: [k > 0.001 ? { capas: [[REPOSA, 1 - k]] } : REPOSA, REPOSA], saluda: k, brazo: -1, mira: [lado * 0.5 * (1 - k), -0.1], gira: 0.16 * lado * (1 - k) };
  });
  // Los que caminan: andan,`]].reduce((q, [de, a]) => cambia(q, de, a), t)],
});
/** Bajo una copa tan ancha, el tronco y el cerro por detrás están siempre a la sombra. Sin esto, el sol se colaba entre dos sombras en franjas de borde recto: parecían un rasgón de la corteza y una terraza. */
const TAPA = { 'materiales.js': [['    s.fragmentShader = s.fragmentShader\n', `    if (trozos.tapa) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\\nfloat bajoLaCopa(vec3 p){ float o = smoothstep(10., -8., p.x); return 1. - smoothstep(-4. + 9.*o, -12. + 11.*o, p.z)*smoothstep(1., .72, length(vec2((p.x - 12.)/112., (p.z + 14.)/58.)))*smoothstep(46., 38., p.y); }').replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/(getSunShadow|getShadow)\\( (sunShadowMap|directionalShadowMap)/g, (q) => trozos.tapa + '*' + q));\n    s.fragmentShader = s.fragmentShader\n`]], 'suelo.js': [['return mate({ vertexColors: false }, {', "return mate({ vertexColors: false }, { tapa: '(bajoLaCopa(vMundo)*smoothstep(.55, 1.15, length((vMundo.xz - vec2(-4., 8.))/vec2(13., 11.))))',"]] };
/** Las piezas de madera del árbol: de noche no toman el azul de la luna, que las volvía cemento; y las de adentro del hueco reciben la luz de sus faroles, como la pared. */
const MADERA_DE_NOCHE = ['outgoingLight*1.35 + vec3(.050,.066,.105), uNoche*(1. - llama));', `outgoingLight*1.35 + mix(vec3(.050,.066,.105), diffuseColor.rgb*vec3(.30,.17,.07), smoothstep(16.5, 18., vMundo.y)), uNoche*(1. - llama));
    if (uNoche > .01) { float dn = smoothstep(1.06, .86, length((vMundo - vec3(27.5,24.,4.))/vec3(13.,19.5,14.5))), lz = 0.; for (int i = 0; i < 3; i++) { vec3 l = i == 0 ? vec3(24.6, 33., -4.) : i == 1 ? vec3(32.2, 32., -4.) : vec3(28.4, 27., 4.); lz += exp(-length((vMundo - l)*vec3(1., .72, 1.))/6.); } outgoingLight += diffuseColor.rgb*vec3(1.35,.70,.26)*uNoche*dn*min(lz + .14, 1.1); }`];
export const ceibas = (V, { PUERTAS, con, lee, terreno, esculpida, roca, CERRO, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  for (const [k, tele] of [['a', [70, 28]], ['b', [70, 28]]]) V[`m-ceiba-${k}`] = con('hoy', {
    'terreno.js': [terreno(`ceiba-${k}`, (q) => `${lee('cuerpo-comun')}\n${lee('ceiba-comun')}\n${q}`), ['.map((k) => largos[junto(rellanos[k])])]', ".map((k) => (k === 'cumbre' ? largos.at(-1) : largos[junto(rellanos[k])]))]"], ...(k === 'b' ? [PUERTAS] : [])],
    'camino.js': [(t) => cambia(t, '  G.userData.pano = pano;', '  G.userData.pano = pano; G.userData.astas = b;'), ...esculpida(`ceiba-${k}`, { cama: '#8a6a48', observatorio: false, piedra: PIEDRA, retoca: (q) => `${lee('ceiba-piezas-comun')}\n${k === 'a' ? lee('ceiba-copa') : ''}\n${q}` }), ...PROPIOS],
    ...COMUN, 'montar.js': [...COMUN['montar.js'], ...RETULOS(cambia, k === 'a' ? { millon: '19, 9.2', cien: '-7.7, 4.6', enTel: "if (an < 600 && k === 'c1M') { const r = enPantalla(p, 4, 14.4); return [an - 8, r[1]]; }\n    if (an < 600 && k === 'c100k') return [96, enPantalla(p, 0, 12.6)[1]];\n    if (an < 600 && k === 'cima') return enPantalla(p, dx - 1.6, dy);\n    if (an > 600 && al < 480 && k === 'c100k') return enPantalla(p, 6.5, -3.4);" } : { millon: '-4, -4.6', cien: '-6.2, 3.4', enTel: "if (k === 'cima') return enPantalla(p, -8.4, 8.4);\n    if (an < 600 && k === 'c1M') return [118, enPantalla(p, 0, 13)[1]];\n    if (an < 600 && k === 'c100k') return [104, enPantalla(p, 0, -4.6)[1]];" })], 'vegetacion.js': [...COMUN['vegetacion.js'], ...COPAS], 'suelo.js': [roca(CERRO), ...TIERRA, ['nieve = 38.2', 'nieve = 99']], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES,
    'globo.js': [['[-28, 34], [-15, 43], [-6, 58]', '[-34, 46], [-24, 56], [-9, 63]'], ['[-20, 54], [-18, 45], [-12, 47], [-4, 58]', '[-21, 57], [-19.4, 51], [-13, 53], [-4, 61]']], // más abierta, hacia el pueblo: pasaba rozando la casa de los 100 mil
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
  // Encima de lo común: quien vive en el tronco y el prado bajo la copa.
  for (const k of ['a', 'b']) for (const [n, l] of Object.entries(TAPA)) V[`m-ceiba-${k}`][n] = [...(V[`m-ceiba-${k}`][n] ?? []), (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t)];
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), mas = (o) => { for (const [n, l] of Object.entries(o)) V['m-ceiba-a'][n] = [...(V['m-ceiba-a'][n] ?? []), ...l]; };
  mas({ 'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { lejosDelRio } from './terreno.js';")] }); mas({ 'boca-cueva.js': [pares([['y: b.y + 0.9, z: b.z - 2.75, sx: 2.0, sy: 1.35, sz: 0.7, ry: 0.2', 'y: b.y + 0.7, z: b.z - 2.7, sx: 2.0, sy: 1.2, sz: 0.6, ry: 0.2']])], 'camino.js': [pares([MADERA_DE_NOCHE, ['  a.y += 0.14;\n', '  a.y += 0.13; a.z -= 0.5;\n']])], 'terreno.js': [pares([['  let alli = 0;', '  for (const q of [0.4, 0.7, 0.88, 1.02, 1.18, 1.4]) for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, { x: ox, z: oz, rx, rz, orilla } = SUYO.OJO, x = ox + Math.cos(a) * rx * q * orilla(a), z = oz + Math.sin(a) * rz * q * orilla(a); if (libre(x, z, 0.6)) pone(x, z); }\n  let alli = 0;']])] }); // el ojo de agua, con su borde fino en la malla del suelo
  // En el frontón de la estación, la ceiba y no la montaña nevada del valle de siempre.
  mas({ 'teleferico.js': [(t) => entre(cambia(t, 'm.placa(a, 0.05, TEJA,', "m.placa(a, 0.05, '#7a5636',").replace('.placa(b, 0.03, CREMA,', ".placa(b, 0.05, '#3f8a46',"), ', a = new T.Shape().moveTo(-1.02, 0)', '    m.placa(a,', ', a = new T.Shape().moveTo(-0.62, 0).lineTo(-0.2, 0.2).lineTo(-0.15, 0.52).lineTo(-0.5, 0.74).lineTo(0.5, 0.74).lineTo(0.15, 0.52).lineTo(0.2, 0.2).lineTo(0.62, 0).lineTo(-0.62, 0), b = new T.Shape().moveTo(-1.08, 0.58).bezierCurveTo(-1.16, 0.86, -0.6, 1.08, 0, 1.08).bezierCurveTo(0.6, 1.08, 1.16, 0.86, 1.08, 0.58).bezierCurveTo(0.7, 0.72, 0.4, 0.6, 0, 0.68).bezierCurveTo(-0.4, 0.6, -0.7, 0.72, -1.08, 0.58);\n')] });
  // La espalda del cerro se enciende solo cuando la cámara queda del otro lado: desde la portada nada de eso se ve, y no se paga.
  mas({ 'montar.js': [["import { caminoEncendido, halos, refugios, rio } from './camino.js';", "import { caminoEncendido, ESPALDA, halos, refugios, rio } from './camino.js';"], ['  e.add(suelo, lejanias[2], enc,', '  e.onBeforeRender = (_r, _s, c) => { for (const g of ESPALDA) g.visible = c.position.z < 34; };\n  e.add(suelo, lejanias[2], enc,']] });
  // Con viento, además de hojas, sale algodón de la copa.
  mas({ 'clima.js': [['  m.frustumCulled = false;\n  return m;\n}\n\n/** Lo que dura cada cosa', '  m.frustumCulled = false; m.add(copos());\n  return m;\n}\n\n/** Lo que dura cada cosa'], (t) => `${t}\n${lee('ceiba-viento')}`] });
  // Las dovelas del viaducto, sin canto redondo: 31 mil triángulos menos y a esa distancia no se nota.
  // Un canto de menos de cuatro centímetros no se ve ni de cerca: caja lisa, de 12 triángulos y no de 108. (Sirve para todos los mapas.)
  if (!process.env.CANTOS) mas({ 'util.js': [['  r = Math.min(r, w / 2, h / 2, d / 2);\n', '  r = Math.min(r, w / 2, h / 2, d / 2);\n  if (r < 0.04) return caja(w, h, d);\n']] });
  mas({ 'tren.js': [['m.bloque(0.46, k === 6 ? 0.78 : 0.56, 0.16,', 'm.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16,']] });
  // La raíz de ceiba, que piden la cueva, la escuela, la laguna, la playa y las paradas, vive en util.js: si viviera en playa.js, camina.js la esperaría en círculo y dentro de la app el 3D no arranca.
  mas({ 'util.js': [(t) => `${t}\n${RAIZ(lee)}`] });
  // La orilla del poniente: arena clara, raíces que bajan al lago y las dos bocas del túnel, redondas y con musgo. Ver montes/ceiba-playa.js.
  mas({ 'playa.js': [pares([
    ["SECA = tinta('#b7a084'), OSCURA = tinta('#957f69'), MOJADA = tinta('#5b4f48'), FONDO = tinta('#5d7d78')", "SECA = tinta('#f6e9cb'), OSCURA = tinta('#e9d3a6'), MOJADA = tinta('#bf9f70'), FONDO = tinta('#6fa596')"],
    ['    f.moveTo(-3, -4).lineTo(-3, y0 + H + 1.15).lineTo(3, y0 + H + 1.15).lineTo(3, -4).lineTo(R, -4).lineTo(R, y0 + H - R).absarc(0, y0 + H - R, R, 0, PI, false).lineTo(-R, -4).lineTo(-3, -4);', '    formaDeBoca(f, y0 + H + 1.15, R, y0 + H - R); lomoDeMusgo(m, y0 + H + 1.15, -6);'],
    [".bloque(6.7, 0.42, 6.3, PC, { y: y0 + H + 1.3, z: -2.9, r: 0.08 }).bloque(1.6, 0.8, 1.5, PC, { y: y0 + H + 1.75, z: -0.7, r: 0.1 });", ';'],
    ['  apeadero(m, luz, az);\n', '  apeadero(m, luz, az); raicesDeLaPlaya(m, semilla(556)); ceibaJoven(m, h, -50.4, -61.4);\n'], ['[-54, -60.8, 10.2, 2.4, -0.2], [-45.4, -57.6, 8.8, 1.9, 0.5],', '[-39.6, -60.4, 8.8, 1.9, 0.5],'], ["0.05, '#5b6570', { n: 6, tramos: 90 }", "0.05, '#5b6570', { n: 4, tramos: 46 }"], ['0.065, c, { n: 6, tramos: 40 }', '0.065, c, { n: 5, tramos: 16 }'], ["0.055, '#fff1d8', { n: 6, tramos: 30 }", "0.055, '#fff1d8', { n: 5, tramos: 14 }"], ["{ x: cx + cos(a) * 0.3, y: cy - 0.26, z: cz + sin(a) * 0.3, n: 9 }", "{ x: cx + cos(a) * 0.3, y: cy - 0.26, z: cz + sin(a) * 0.3, n: 7, m: 5 }"],
    ["roca = ['#7d828c', '#92959b', '#6f747f', '#a09f9c']", "roca = ['#a59f92', '#b9b2a3', '#948d80', '#c6bfae']"],
  ]), (t) => `import { raizC_ } from './util.js';\n${t}\nconst COR_ = ['#6f5b46', '#b9a588', '#e6d9bf'].map((t) => new T.Color(t)), MUS_ = ['#5f8436', '#9db64e'].map((t) => new T.Color(t)), KC_ = new T.Color(), CB = new T.Color();\n${lee('ceiba-playa')}\n${lee('ceiba-playa-raices')}`],
  'tren.js': [pares([
    ['f.moveTo(-3.0, -4).lineTo(-3.0, y0 + H + 1.15).lineTo(3.0, y0 + H + 1.15).lineTo(3.0, -4).lineTo(R, -4).lineTo(R, y0 + H - R).absarc(0, y0 + H - R, R, 0, Math.PI, false).lineTo(-R, -4).lineTo(-3.0, -4);', 'formaDeBoca(f, y0 + H + 1.15, R, y0 + H - R); m.en({ z: 0.2 }, () => { lomoDeMusgo(m, y0 + H + 1.15, -3.2, -1, PIE_BOCA); pieDeLaBoca(m); });'],
    ['    m.bloque(6.7, 0.42, 3.6, PC, { y: y0 + H + 1.3, z: -1.3, r: 0.08 }).bloque(1.6, 0.8, 1.5, PC, { y: y0 + H + 1.75, z: -0.4, r: 0.1 });\n', ''],
  ]), (t) => `import { roca } from './camino.js';\nimport { formaDeBoca, lomoDeMusgo } from './playa.js';\n${t}`] });
  mas(VIVE(cambia, lee)); mas(prado({ pares, lee })); if (!process.env.PUEBLO_DE_HOY) { mas(pueblo({ pares, lee })); mas({ 'teleferico.js': [(t) => entre(cambia(t, "import { mezcla, Modelo, paso } from './util.js';", "import { mezcla, Modelo, paso } from './util.js';\nimport { tejado } from './pueblo.js';"), '  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {\n    // Cinco hiladas', '  // La polea, con sus rayos', '  m.en({ y: H + 0.04, z: tz - 0.08, ry: Math.PI / 2 }, () => tejado(m, 4.1, 6.5, 1.86, { semi: 4 }));\n')] }); } // la estación, con techo de palma como el resto
  mas(SITIOS({ cambia, lee }));
  if (!process.env.FIESTAS_DE_HOY) mas(FIESTAS({ cambia, lee })); // las seis fiestas: ver ceiba-fiestas.mjs
  if (!process.env.SOMBRA_DE_HOY) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(ligera); } // la palma ya dice sola qué no hace sombra
};
