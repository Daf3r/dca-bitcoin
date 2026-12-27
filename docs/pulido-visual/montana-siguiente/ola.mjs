// (Boceto 56) «La ola»: dos composiciones del puerto que se heló. `m-ola-a`, la flota detenida; `m-ola-b`, el puerto bajo la ola. El contorno es el de `m-ola` y no se toca.
import { FAROL_APARTE } from './farol-aparte.mjs';
import { FIESTAS_OLA } from './ola-fiestas.mjs';
import { conTuDe } from './tu-en-mapa.mjs';
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE } from './volcan.mjs';
import { mundoDeOla } from './ola-mundo.mjs';
/** El hielo de este mapa es turquesa, no azul: así no se cruza con las islas ni con la nieve de diciembre. */
const TURQUESA = [['vec3(.10,.38,.62)', 'vec3(.05,.41,.52)'], ['vec3(.20,.56,.76)', 'vec3(.12,.58,.66)'], ['vec3(.42,.76,.87)', 'vec3(.40,.80,.81)'], ['vec3(.05,.27,.50)', 'vec3(.02,.28,.40)']];
export const olas = (V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre, OLEAJE, FRANJAS, LASCAS_DE }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a, todos]) => (todos ? q.replaceAll(de, a) : cambia(q, de, a)), t), HIELO = pares([...TURQUESA,
    // La costura de cada franja era un escalón de un punto y salía punteada: se ablanda según lo ancha que se vea.
    ['  // Cada franja es una capa', '  float gw = min(fwidth(w), .5);\n  // Cada franja es una capa'], ['smoothstep(.15*an + .02, .0, q)*.9)', 'max(smoothstep(.15*an + .02 + gw, .0, q), smoothstep(1. - gw*1.2, 1., q))*.9/(1. + gw*5.)*smoothstep(.48, .22, gw))'], ['smoothstep(.06, .0, abs(q - .30 - an*.3))', 'smoothstep(.06 + gw, .0, abs(q - .30 - an*.3))/(1. + gw*6.)*smoothstep(.48, .22, gw)'],
    // Las grietas finas cruzaban las franjas casi a plomo y parecían rayones: fuera. El hielo ya se lee por sus capas.
    ['h += vec3(.16,.17,.16)*smoothstep(.045, .010, l.z)*smoothstep(.56, .72, ruido(P.xy*.085 + P.z*.06)); ', '']])(FRANJAS);
  const fuera = (t, de) => { const i = t.indexOf(de); if (i < 0) throw new Error(`no encuentro ${de}`); const j = t.indexOf('\n}\n', i); return t.slice(0, i) + t.slice(j + 3); };
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', ''], ['  repisa(c, 5.7, 3.9);\n', '']];
  /** El barco de la cumbre, con los colores de este puerto. */
  const GALEON = [["W = ['#8a5232', '#9c6240', '#7a4529']", "W = ['#a83a2b', '#b8452f', '#8f3023']"], ["=== K - 2 ? '#2f8a80'", "=== K - 2 ? '#e0a53c'"], ["'#2f8a80', { x: -4.4, y: 2.55", "'#34323a', { x: -4.4, y: 2.55"]];
  /** El lomo: hielo a la vista, con la espuma en vetas que suben; la nieve ya no lo tapa. */
  const LOMO = (cuanta) => ({ ...OLEAJE, cabeza: `uniform float uReloj;\n${HIELO}`, color: pares([['ni = smoothstep(.40, .50, ve2 + clamp((P.y - 27.)*.0095, -.13, .26) + (hf - .5)*.09)', `ni = smoothstep(${cuanta}, ve2 + clamp((P.y - 40.)*.006, -.10, .14) + (hf - .5)*.09)`]])(OLEAJE.color) });
  const hasta = (n) => `${lee(n).split('\nfunction llegada(')[0]}\n`;
  const base = (k, { cose = [], tele = [62, 22], piedra, cama, forma = 'ola', cuanta = '.62, .72', vege = [], suelo = [] }) => con('hoy', {
    'terreno.js': [terreno(forma)],
    'camino.js': [(t) => cambia(t, "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }"),
      piezas('ola-piezas', { cama, piedra, bandera: [3.6, -2.4, 8.8] }, (q) => `${pares([...GALEON, ['function llegada(m, v, ha, b, o) {', 'function llegadaDeOla(m, v, ha, b, o) {'], ['function propio(m) {', 'function propioDeOla(m) {'], ['function agüita(G) { G.add(laOla()); }\n', ''], ['-2.1 - q * 1.7][j] * g,', '-2.1 - q * 1.7][j] * g * (0.30 + 0.62 * ruido(i * 0.19, 2.5)),'], ...cose])(q).replace('/*FRANJAS*/', () => `${LASCAS_DE()}\nuniform float uReloj;\n${HIELO}`)}\n${lee('ola-cascos')}\n${lee('ola-hielo')}\n${k === 'c' ? hasta('ola-a-piezas') + hasta('ola-b-piezas') : ''}${lee(`ola-${k}-piezas`)}`), ...PROPIOS],
    ...COMUN, 'vegetacion.js': [...COMUN['vegetacion.js'], ...vege], 'suelo.js': [roca(LOMO(cuanta)), ...TIERRA, ['nieve = 38.2', 'nieve = 99'], ...suelo], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES,
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
    'util.js': [['  r = Math.min(r, w / 2, h / 2, d / 2);\n', '  r = Math.min(r, w / 2, h / 2, d / 2);\n  if (r < 0.04) return caja(w, h, d);\n']], 'tren.js': [['m.bloque(0.46, k === 6 ? 0.78 : 0.56, 0.16,', 'm.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16,']],
  });
  const mas = (n, o) => { for (const [f, l] of Object.entries(o)) V[n][f] = [...(V[n][f] ?? []), ...l]; };
  // ── A · La flota detenida. El suelo es el mar: placas de hielo viejo con su orilla blanca; el bosque son mástiles y las matas, boyas y flores de escarcha. ──
  const MAR = `      { vec2 pm = P.xz*vec2(.085,.125) + (vec2(ruido(P.xz*.16), ruido(P.xz*.16 + 7.)) - .5)*.30; vec3 pl = lascas(pm), pc = lascas(pm*2.7 + 3.);
        float loma = fbm(P.xz*.045 + 1.); vec3 hondo = vec3(.045,.315,.385), medio = vec3(.13,.49,.54), leche = vec3(.42,.735,.745);
        prado = mix(mix(hondo, medio, smoothstep(.2, .8, pl.x)), leche, smoothstep(.40, .72, pl.y*.55 + loma*.6)*.85);
        prado = mix(prado, prado*1.16 + .03, smoothstep(.06, .0, pc.z)*.5); prado = mix(prado, vec3(.86,.955,.95), smoothstep(.075, .03, pl.z + (hf - .5)*.03)*.88);
        prado = mix(prado, vec3(.90,.965,.96), smoothstep(.60, .70, ruido(P.xz*.21 + 5.)*.7 + ruido(P.xz*.8)*.3 + smoothstep(.0,.35,inc)*.12)*.75); }
      // Huerto: surcos de tierra y hojas.`;
  V['m-ola-a'] = base('a', { cama: '#6b4a34', cuanta: '.60, .70', piedra: { losa: ['#d9a768', '#c8935a', '#e6ba7e'], grada: ['#c99a62', '#b88650', '#d8ab74'], muro: ['#8a5a38', '#9c6a44', '#7a4c2e'], muroPie: '#5b3a26', bordillo: ['#7a4a2c', '#8a5836', '#6b3f26'], canto: { tonos: ['#e9f7f8', '#bfe3e6'], cubre: 0, alto: 0.2 }, tablas: [1, 1], fin: 3 },
    suelo: [['      // Huerto: surcos de tierra y hojas.', MAR], ['mix(vec3(.42,.27,.12), vec3(.30,.47,.12), smoothstep(.3, .5, s))', 'mix(vec3(.30,.62,.65), vec3(.86,.95,.95), smoothstep(.3, .5, s))']],
    vege: [['if (y < 14 && az() < 0.24) arboles', 'if (az() < 0.6 || (x > 12 && x < 47 && z < 52)) continue;\n    if (y < 14 && az() < 0.24) arboles'], ['    if (az() < 0.3) arboles[i % 2].push(', '    if (az() < 0.5) continue;\n    if (az() < 0.3) arboles[i % 2].push('], ['export function pino(n = 9) {', `export function pino(n = 9) { const m = new Modelo(); void n;
  m.cil(0.085, 0.15, 5.2, '#7c5334', { y: 2.4, n: 5, abierto: true }).pon(new T.OctahedronGeometry(0.16, 0), '#e6b04a', { y: 5.05 });
  for (const l of [1, -1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l > 0 ? [0, 4.95, 0, 0, 4.3, 0, 1.25, 4.6, 0.1] : [0, 4.95, 0, 1.25, 4.6, 0.1, 0, 4.3, 0], 3)); g.computeVertexNormals(); m.pon(g, '#ffffff'); }
  for (const [y, w, r] of [[3.9, 1.9, 0.24], [2.6, 2.6, 0.33]]) { m.cil(0.05, 0.05, w, '#6b4630', { y, rz: Math.PI / 2, n: 4, abierto: true }); m.tubo([[-w * 0.46, y - 0.12, 0.07], [0, y - 0.26, 0.1], [w * 0.46, y - 0.12, 0.07]], (t) => r * (0.55 + 0.45 * Math.sin(Math.PI * t)), ['#d8c9b0', '#ffffff'], { n: 4, tramos: 4, tapas: false }); }
  for (const l of [-1, 1]) m.tubo([[l * 0.62, -0.1, 0.2], [0, 4.4, 0]], 0.02, '#d9c79c', { n: 3, tramos: 1, tapas: false });
  m.pon(new T.OctahedronGeometry(0.62, 0), ['#a8d8dc', '#ffffff'], { y: -0.05, sy: 0.5, ry: 0.6 }); return m.geometria(); }\nfunction pinoDeSiempre(n = 9) {`],
      ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "['#ffffff', '#ffe9c4', '#f3c06a', '#e98268', '#fff4dc'][Math.floor(az() * 5)]"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22).getStyle()', "['#ffffff', '#ffe9c4', '#f3c06a', '#e98268', '#fff4dc'][Math.floor(az() * 5)]"],
      ['export function redondo(semi) {', `export function redondo(semi) { const m = new Modelo(), b = semi % 4 === 1; m.m.makeRotationZ(b ? 0.2 : -0.26);
  m.torno([[0, -0.5], [0.62, -0.4], [0.86, 0.1], [0.72, 0.52], [0.2, 0.7]], ['#cfc3b8', '#ffffff'], { n: 9 }).cil(0.87, 0.87, 0.2, '#fff4de', { y: 0.16, n: 9, abierto: true }).cil(0.06, 0.09, 1.5, '#4a4a55', { y: 1.3, n: 4, abierto: true }).pon(new T.OctahedronGeometry(0.24, 0), '#ffe2a0', { y: 2.1 });
  m.m.identity(); m.pon(new T.OctahedronGeometry(0.9, 0), ['#9fd3d8', '#ffffff'], { y: -0.35, sy: 0.45 }); return m.geometria(); }\nfunction redondoDeSiempre(semi) {`],
      ["VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c']", "VERDES = ['#d8513c', '#e8aa42', '#c9452f', '#f0b852', '#2f8f88']"], ["OTONO = ['#ffb53d', '#f5a02e', '#ffc85c']", "OTONO = ['#e8aa42', '#d8513c', '#f2dcb0']"],
      ['export function mata(sola) {', `export function mata(sola) { const m = new Modelo(); for (const [x, y, z, s, r] of sola ? [[0, 0.1, 0, 0.5, 0.4], [0.4, 0.05, 0.15, 0.3, 1.3]] : [[0, 0.15, 0, 0.62, 0.4], [0.55, 0.05, 0.15, 0.42, 1.3], [-0.5, 0.02, 0.2, 0.36, 2.2]]) m.pon(new T.IcosahedronGeometry(s, 0), ['#8cc9d0', '#ffffff'], { x, y, z, ry: r, rz: r, sy: 0.8 }); return m.geometria(); }\nfunction mataDeSiempre(sola) {`],
      ["az() < 0.12 ? '#e9b24a' : VERDES[i % 5]]);", "'#ffffff']);"], ["['#4f9a50', '#62ab55', '#458c55']", "['#ffffff', '#dff2f3', '#c4e6e9']"], ["['#6fa64c', '#7fb354', '#639a48', '#93bf5e']", "['#ffffff', '#e2f4f5', '#f6fcfc', '#cdebed']"], ["['#7fae50', i % 2 ? '#a9d06c' : '#c4e58a']", "['#a5d6da', i % 2 ? '#e6f7f7' : '#ffffff']"],
      ["['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61']", "['#ffffff', '#ffd9e4', '#fff0c8', '#d8f4ff', '#ffffff', '#ffc9d6']"], ["'#4f8f45'", "'#bfe6ea'"], ["'#5aa04f'", "'#d6f0f2'"], ["'#4f9447'", "'#c6e9ec'"], ["i % 3 ? (i % 2 ? '#2f8f63' : '#46a873') : '#69bd80'", "i % 3 ? (i % 2 ? '#7cc3cc' : '#a3dbe0') : '#e6f8f8'"]] });
  const deCasa = V['m-ola-a']['pueblo.js']?.length ?? 0;
  mas('m-ola-a', { 'pueblo.js': [(t) => fuera(t, 'export function tejado('), pares([
    ['    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));', '    m.en({ y: h - 0.02 }, () => v.en({ y: h - 0.02 }, () => { tejado(m, w, d, alto, { semi }); ojosDelTecho(m, v, w, d, alto, semi); }));'],
    ["    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });", "    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });\n    for (let i = 1; i < 6; i++) m.caja(w + 0.05, 0.035, d + 0.05, mezclaColor(color, '#3a2320', 0.35), { y: 0.62 + (i * (h - 0.7)) / 6 }); // las tablas"],
    ["m.bloque(0.72, 1.9, 0.72, '#c9714c', { x: chimenea, y: h + alto + 0.05, z: -0.7, r: 0.06 }).bloque(0.92, 0.2, 0.92, '#8f4530', { x: chimenea, y: h + alto + 0.98, z: -0.7, r: 0.05 })", "m.cil(0.24, 0.22, 2, '#4a4a55', { x: chimenea, y: h + alto + 0.05, z: -0.7, n: 9 }).cil(0.4, 0.08, 0.3, '#383842', { x: chimenea, y: h + alto + 1.2, z: -0.7, n: 9 })"],
    ["k.fillStyle = '#c79560';\n  k.fillRect(0, 0, 512, 512);", 'tablones(k, az);'], ['  const filas = 12, alto = 512 / filas;', '  const filas = 0, alto = 512 / 12;'],
    ["az() < 0.5 ? '#cdbb98' : '#b9a684'", "az() < 0.5 ? '#8a5a38' : '#75482b'"], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#c99a62' : '#b5834f'"],
    ["F = '#e27a3f', PIE = '#d9b98a'", "F = '#b5402f', PIE = '#3e3b43'"], ["'#e8894c', { y: 10.05, n: 28 }", "'#3e3b43', { y: 10.05, n: 28 }"], ["0.06, '#c4602f', { n: 5, tramos: 12 }", "0.06, '#e6b04a', { n: 5, tramos: 12 }"],
    ["AZ = '#1c9c9c', AZO = '#157d80'", "AZ = '#c44e3b', AZO = '#a33728'"],
    ['  const deEscuela = escuela(', '  { const y = altura(3.4, 76); m.cil(0.09, 0.13, 6.4, \'#7c5334\', { x: 3.4, y: y + 3, z: 76, n: 7 }).esfera(0.17, \'#e6b04a\', { x: 3.4, y: y + 6.25, z: 76, n: 8 }); tendida(m, [3.4, y + 5.7, 76], [11.0, y + 6.3, 79.4], 5, 0, 0.55); }\n  const deEscuela = escuela('],
    ["['#3d7f3f', '#7fb552']", "['#5e8f86', '#d9efe6']", true],
  ]), (t) => { const C = ['#c9472f', '#e0a53c', '#f3e3c2', '#2f8580', '#b8402f', '#e9b85a']; let i = 0; return t.replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/'#[0-9a-f]{6}'(?=, '#)/g, () => `'${C[i++ % C.length]}'`) + d); },
  (t) => `${t}\n${lee('ola-a-pueblo')}`] });
  // Lo que seguía siendo del valle de siempre: el monte del claro, las palmeras de la playa y la teja del andén.
  mas('m-ola-a', { 'prado.js': [["V = [['#4a7a42', '#86b05c'], ['#3f6d45', '#74a355'], ['#5b8547', '#9cbf66']]", "V = [['#7fb4bb', '#f1fbfa'], ['#6ba6b0', '#dff3f3'], ['#93c4c6', '#ffffff']]"], ["i % 2 ? '#8fb560' : '#6c9a4e'", "i % 2 ? '#e4f5f4' : '#b9dfe2'"]], 'playa.js': [["A = tinta('#2f7d4a'), B = tinta('#8cc455')", "A = tinta('#6faeb2'), B = tinta('#eefaf7')"], ["'#9fb35a'", "'#d5eeee'"]], 'anden.js': [["TEJA = '#c9502f'", "TEJA = '#2f8580'"], ["'#b9462a'", "'#28736f'", true]] });
  // ── B · El puerto bajo la ola. Solo la ola está helada: la costa es brezal, así que el verano, las flores y las golondrinas tienen sentido. ──
  const BREZAL = `      { float bz = fbm(P.xz*.11 + 2.), bq = ruido(P.xz*.62 + 11.), bf = ruido(P.xz*2.3), bt = ruido(P.xz*.12 + 21.) + (bq - .5)*.42 + (bf - .5)*.22; vec3 ocre = vec3(.47,.385,.165), musgo = vec3(.245,.315,.125), brezo = vec3(.335,.165,.285), flor = vec3(.56,.30,.47), liquen = vec3(.60,.58,.40);
        prado = mix(ocre, musgo, smoothstep(.40, .60, bz + (bq - .5)*.2)); prado = mix(prado, mix(brezo, flor, smoothstep(.56, .70, bf)), smoothstep(.52, .66, bt)*.85); prado = mix(prado, liquen, smoothstep(.74, .80, bq*.6 + bf*.4)*.5); prado *= .93 + .14*smoothstep(.3, .6, bf);
        prado = mix(prado, mix(vec3(.20,.235,.275), vec3(.33,.37,.40), smoothstep(.35, .65, bq)), smoothstep(.30, .44, inc)*.92); // lo parado es pizarra
        // Lo que está al pie de la ola amanece escarchado.
        prado = mix(prado, vec3(.80,.90,.90), smoothstep(13.2, 16.6, P.y + (bq - .5)*3.2)*.88); }
      // Huerto: surcos de tierra y hojas.`;
  V['m-ola-b'] = base('b', { cose: [['for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (', 'for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (i > 0 || ']], cama: '#6b4a34', cuanta: '.60, .70', piedra: { losa: ['#b9a88e', '#a89679', '#c8b99e'], grada: ['#ab9a80', '#9a886c', '#bcab90'], muro: ['#6d5a49', '#7b6654', '#5f4d3f'], muroPie: '#4a3b31', bordillo: ['#8f3023', '#a33728', '#8f3023'], canto: { tonos: ['#e9f7f8', '#bfe3e6'], cubre: 0, alto: 0.2 }, tablas: [1, 1], fin: 3 },
    suelo: [['      // Huerto: surcos de tierra y hojas.', BREZAL]],
    vege: [['export function pino(n = 9) {', `export function pino(n = 9) { const m = new Modelo(); void n; m.cil(0.12, 0.17, 1.1, '#6b4a38', { y: 0.4, n: 5, abierto: true });
  for (const [y, r, h, a] of [[1.35, 1.28, 1.7, 0], [2.35, 1.02, 1.6, 0.5], [3.3, 0.74, 1.4, 1.1], [4.15, 0.45, 1.25, 1.7]]) m.pon(new T.ConeGeometry(r, h, 7), ['#8f9f98', '#ffffff'], { y, ry: a, rz: 0.03 * (a - 0.8) }); return m.geometria(); }\nfunction pinoDeSiempre(n = 9) {`],
      ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "['#3f7d78', '#4d8d80', '#336a6c', '#5a9a88', '#c98a3a'][Math.floor(az() * 5)]"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22).getStyle()', "['#336a6c', '#3f7d78', '#4d8d80', '#2c5c61'][Math.floor(az() * 4)]"],
      // Delante del puerto no crece nada alto: es lo que hay que ver.
      ['if (y < 14 && az() < 0.24) arboles', 'if (x > 29 && x < 68 && z < 76 && z > 4) continue;\n    if (y < 14 && az() < 0.24) arboles'], ["VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c']", "VERDES = ['#d98a34', '#a86a94', '#e0a53c', '#c4622f', '#94587f']"], ["['#4f9a50', '#62ab55', '#458c55']", "['#8f7a34', '#8a5578', '#6f7a44']"], ["['#6fa64c', '#7fb354', '#639a48', '#93bf5e']", "['#c79a3e', '#b5743a', '#a89a4a', '#d8b254']"], ["['#7fae50', i % 2 ? '#a9d06c' : '#c4e58a']", "['#b98d3c', i % 2 ? '#dcb760' : '#ecd48c']"],
      ["['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61']", "['#ffffff', '#c98adf', '#e6c8f2', '#f7a6c8', '#fff0c8', '#b26fd0']"]] });
  mas('m-ola-b', { 'pueblo.js': [(t) => fuera(t, 'export function tejado('), pares([
    ['    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));', '    m.en({ y: h - 0.02 }, () => v.en({ y: h - 0.02 }, () => { tejado(m, w, d, alto, { semi }); desvan(m, v, w, d, alto, semi); }));'],
    ["    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });", "    m.pon(bloqueCasa(w, h, d), color, { y: h / 2 });\n    for (let i = 1; i < 6; i++) m.caja(w + 0.05, 0.035, d + 0.05, mezclaColor(color, '#3a2320', 0.35), { y: 0.62 + (i * (h - 0.7)) / 6 });\n    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.2, h, 0.2, '#f4e6c8', { x: (a * w) / 2, y: h / 2, z: (b * d) / 2 });"],
    ["m.bloque(0.72, 1.9, 0.72, '#c9714c', { x: chimenea, y: h + alto + 0.05, z: -0.7, r: 0.06 }).bloque(0.92, 0.2, 0.92, '#8f4530', { x: chimenea, y: h + alto + 0.98, z: -0.7, r: 0.05 })", "m.caja(0.7, 2.6, 0.7, '#a9a196', { x: chimenea, y: h + alto + 0.35, z: -0.7 }).caja(0.92, 0.2, 0.92, '#6d6a72', { x: chimenea, y: h + alto + 1.6, z: -0.7 })"],
    ["k.fillStyle = '#c79560';", "k.fillStyle = '#6f6a68';"], ["['#e4b57f', '#dcab74', '#e9bf8b', '#d8a56c', '#e6ba84', '#cf9d68']", "['#a39c94', '#948d87', '#b0a99f', '#8a8480', '#9c968f', '#bab2a5']"],
    ["F = '#e27a3f', PIE = '#d9b98a'", "F = '#b5402f', PIE = '#4c4a55'"], ["'#e8894c', { y: 10.05, n: 28 }", "'#3e3b43', { y: 10.05, n: 28 }"], ["0.06, '#c4602f', { n: 5, tramos: 12 }", "0.06, '#e6b04a', { n: 5, tramos: 12 }"], ["AZ = '#1c9c9c', AZO = '#157d80'", "AZ = '#c44e3b', AZO = '#a33728'"],
    ["['#3d7f3f', '#7fb552']", "['#a8512a', '#eda03f']", true],
  ]), (t) => { const C = ['#b5402f', '#dba23a', '#f1e2c2', '#a33728', '#2f8580', '#c44e3b']; let i = 0; return t.replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/'#[0-9a-f]{6}'(?=, '#)/g, () => `'${C[i++ % C.length]}'`) + d); }, (t) => `${t}\n${lee('ola-b-pueblo')}`],
  'prado.js': [["V = [['#4a7a42', '#86b05c'], ['#3f6d45', '#74a355'], ['#5b8547', '#9cbf66']]", "V = [['#8a4a2a', '#d98a3c'], ['#7d5a2c', '#c79a3e'], ['#8f3f2a', '#cf6f38']]"], ["i % 2 ? '#8fb560' : '#6c9a4e'", "i % 2 ? '#dcb760' : '#b98d3c'"]], 'anden.js': [["TEJA = '#c9502f'", "TEJA = '#3e3b43'"], ["'#b9462a'", "'#4a4852'", true]], 'playa.js': [["A = tinta('#2f7d4a'), B = tinta('#8cc455')", "A = tinta('#8a6a2e'), B = tinta('#d9a94a')"]] });
  // ── C · La mezcla (escogida el 26 dic 2026): la flota de la A y el puerto de la B. El mar está helado; la tierra viva empieza en la orilla de la escuela. ──
  // El huerto de la abuela, en el sitio que ya usa la app en los otros mapas (en el de siempre lo cruzaría el sendero), queda en medio de la bahía: tiene su islote, para que nada crezca sobre el hielo.
  /** Dónde hay tierra: positivo, tierra; negativo, hielo; en metros, más o menos. La misma cuenta en JS (siembra) y en el sombreador (pinta). */
  const TIERRA_JS = `
/** (La ola) La orilla: positivo, tierra; negativo, mar helado. */
export const tierra = (x, z) => { const s = 7.2 + 1.4 * Math.sin(z * 0.16 + 0.5) + 0.7 * Math.sin(z * 0.47 + 1) - 10 * paso(109, 121, z), alto = 50 + 2 * Math.sin(x * 0.19) + Math.sin(x * 0.47 + 2) - 20 * paso(50, 64, x); return Math.max(Math.min(x - s, z - alto), Math.min(z - 114 - 0.9 * Math.sin(x * 0.4), -13.5 - x), 5.6 + 0.5 * Math.sin(x * 1.3 + z) - Math.hypot(x - (-2.2), (z - 97.6) * 1.12)); };\n`;
  const TIERRA_GL = 'float sT = 7.2 + 1.4*sin(P.z*.16 + .5) + .7*sin(P.z*.47 + 1.) - 10.*smoothstep(109., 121., P.z), aT = 50. + 2.*sin(P.x*.19) + sin(P.x*.47 + 2.) - 20.*smoothstep(50., 64., P.x), ti = max(min(P.x - sT, P.z - aT), min(P.z - 114. - .9*sin(P.x*.4), -13.5 - P.x)); ti = max(ti, 5.6 + .5*sin(P.x*1.3 + P.z) - length((P.xz - vec2(-2.2, 97.6))*vec2(1., 1.12)));';
  const FIN = '      // Huerto: surcos de tierra y hojas.', cuerpo = (q) => q.slice(0, q.lastIndexOf(FIN));
  /** Hielo de mar: se ve hacia adentro. Turquesa hondo, vetas más claras, burbujas en fila y grietas finas; la nieve va aparte, blanca y en montoncitos. */
  const HIELO_C = `      { vec2 pm = P.xz*vec2(.075,.11) + (vec2(ruido(P.xz*.16), ruido(P.xz*.16 + 7.)) - .5)*.34; vec3 pl = lascas(pm), pc = lascas(pm*2.9 + 3.);
        float loma = fbm(P.xz*.05 + 1.), veta = fbm(P.xz*vec2(.16,.30) + 9.), nv = ruido(P.xz*.17 + 5.)*.72 + ruido(P.xz*.7)*.28 + smoothstep(.0,.35,inc)*.10;
        prado = mix(vec3(.012,.215,.285), vec3(.045,.375,.435), smoothstep(.15, .85, pl.x)); prado = mix(prado, vec3(.17,.565,.60), smoothstep(.46, .66, veta)*.75);
        prado = mix(prado, vec3(.34,.70,.71), smoothstep(.52, .70, loma)*.55); prado += vec3(.05,.10,.10)*smoothstep(.72, .80, ruido(P.xz*3.1 + 4.))*smoothstep(.45, .60, veta);
        float gc = fwidth(pc.z), gl = fwidth(pl.z); prado = mix(prado, vec3(.55,.86,.86), smoothstep(.030 + gc*1.5, .008, pc.z)*.40/(1. + gc*45.)); prado = mix(prado, vec3(.88,.97,.96), smoothstep(.040 + gl, .012, pl.z + (hf - .5)*.016)*.85/(1. + gl*14.));
        float dsh = smoothstep(.55, 1., uSeca)*.085, nevd = smoothstep(.655 + dsh, .70 + dsh, nv);
        // El verano de aquí es el deshielo: de febrero a abril la nieve se recoge y deja charcos claros donde estaba. En mayo vuelve.
        prado = mix(prado, vec3(.30,.78,.80), smoothstep(.640, .668, nv)*(1. - nevd)*step(.001, dsh)*.72); prado = mix(prado, vec3(.86,.985,.985), smoothstep(.022, .006, abs(nv - .655))*step(.001, dsh)*.5);
        prado = mix(prado, vec3(.93,.965,.975), nevd*.96); }\n`;
  const COSTA = `      { ${TIERRA_GL} float tn = ti + (ruido(P.xz*.9 + 3.) - .5)*1.1 + (ruido(P.xz*2.6) - .5)*.3; vec3 hielo; vec3 vivo;
${HIELO_C}        hielo = prado;
${cuerpo(BREZAL)}        vivo = prado;
        // La orilla, de afuera hacia adentro: placas rotas con su canto blanco, la línea mojada, los guijarros y la arena; después, el musgo.
        vec3 plr = lascas(P.xz*.42 + 11.); hielo = mix(hielo, mix(vec3(.62,.90,.90), vec3(.94,.985,.985), step(.42, plr.x)), smoothstep(-3.6, -1.5, tn)*.9); hielo = mix(hielo, vec3(.02,.20,.26), smoothstep(-3.4, -1.4, tn)*smoothstep(.10, .045, plr.z)*.85);
        vec3 pg = lascas(P.xz*1.15 + 4.); float gg = fwidth(pg.z); vec3 guija = mix(vec3(.40,.37,.35), vec3(.72,.66,.58), pg.x)*mix(1., .62, smoothstep(.10 + gg, .03, pg.z)/(1. + gg*4.)), arena = vec3(.74,.62,.43); vivo = mix(mix(guija, arena, smoothstep(.7, 1.7, tn)), vivo, smoothstep(1.7, 2.7, tn + (hf - .5)*.8));
        prado = mix(hielo, vivo, smoothstep(-.10, .10, tn)); prado = mix(prado, vec3(.03,.15,.18), smoothstep(.20, .05, abs(tn))*.8);
        // Detrás del teleférico la orilla cae a pico: por debajo del musgo, el corte es de hielo.
        prado = mix(prado, franjas(P, P.y*.50 + P.x*.05 + .6*ruido(P.xz*.2), 0.), smoothstep(.34, .50, inc + (hf - .5)*.1)*smoothstep(46., 52., P.x)); }
${FIN}`;
  /** De noche, cada farol que quedó dentro del hielo alumbra lo que tiene alrededor, y se apaga hacia afuera. */
  const DENTRO = [[-1.4, 107.6], [-13.6, 104.8], [0.4, 90.6], [-14, 79], [-3.4, 60.4], [-20, 66]], BRASA = `{ const vec2 FH[${DENTRO.length}] = vec2[${DENTRO.length}](${DENTRO.map(([x, z]) => `vec2(${x.toFixed(1)}, ${z.toFixed(1)})`).join(', ')}); float fh = 0.; for (int i = 0; i < ${DENTRO.length}; i++) { vec2 e = vMundo.xz - FH[i]; fh += exp(-dot(e, e)*.055) + .5*exp(-dot(e, e)*.5); }
      outgoingLight += vec3(1.,.47,.12)*min(fh, 1.3)*uFaroles*(.10 + diffuseColor.rgb*.85); }`;
  const MASTIL = `function mastil() { const m = new Modelo();
  m.cil(0.085, 0.15, 5.2, '#7c5334', { y: 2.4, n: 5, abierto: true }).pon(new T.OctahedronGeometry(0.16, 0), '#e6b04a', { y: 5.05 });
  for (const l of [1, -1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l > 0 ? [0, 4.95, 0, 0, 4.3, 0, 1.25, 4.6, 0.1] : [0, 4.95, 0, 1.25, 4.6, 0.1, 0, 4.3, 0], 3)); g.computeVertexNormals(); m.pon(g, '#e2543c'); }
  for (const [y, w, r] of [[3.9, 1.9, 0.24], [2.6, 2.6, 0.33]]) { m.cil(0.05, 0.05, w, '#6b4630', { y, rz: Math.PI / 2, n: 4, abierto: true }); m.tubo([[-w * 0.46, y - 0.12, 0.07], [0, y - 0.26, 0.1], [w * 0.46, y - 0.12, 0.07]], (t) => r * (0.55 + 0.45 * Math.sin(Math.PI * t)), ['#d8c9b0', '#ffffff'], { n: 4, tramos: 4, tapas: false }); }
  for (const l of [-1, 1]) m.tubo([[l * 0.62, -0.1, 0.2], [0, 4.4, 0]], 0.02, '#d9c79c', { n: 3, tramos: 1, tapas: false });
  m.pon(new T.OctahedronGeometry(0.62, 0), ['#a8d8dc', '#ffffff'], { y: -0.05, sy: 0.5, ry: 0.6 }); return m.geometria(); }`;
  const BOYA = `const m = new Modelo(); m.m.makeRotationZ(-0.26);
  m.torno([[0, -0.5], [0.62, -0.4], [0.86, 0.1], [0.72, 0.52], [0.2, 0.7]], ['#cfc3b8', '#ffffff'], { n: 9 }).cil(0.87, 0.87, 0.2, '#fff4de', { y: 0.16, n: 9, abierto: true }).cil(0.06, 0.09, 1.5, '#4a4a55', { y: 1.3, n: 4, abierto: true }).pon(new T.OctahedronGeometry(0.24, 0), '#ffe2a0', { y: 2.1 });
  m.m.identity(); m.pon(new T.OctahedronGeometry(0.9, 0), ['#9fd3d8', '#ffffff'], { y: -0.35, sy: 0.45 }); return m.geometria();`;
  const VELAS = "['#ffffff', '#ffe9c4', '#fff4dc'][i % 3]", enHielo = (s) => `const ti = tierra(x, z);
    if (ti < 1.4) { if (ti < -2 && az() < ${s} && !(x > 10 && x < 72 && z < 56)) { const k = az() < 0.74 ? 0 : 1; arboles[k].push([x, y - 0.05, z, s * 0.95, k ? VERDES[i % 5] : ${VELAS}]); } continue; }
    if (x > 24 && x < 70 && z < 66) continue; // delante del barco no crece nada alto\n`;
  V['m-ola-c'] = base('c', { cose: [['/** Un témpano:', `${lee('ola-barca')}\n/** Un témpano:`], [`  asiento(m, rellanos.osos, { arriba: '#f1f7fb', tapa: ['#ffffff', '#e8f1f7'], canto: ['#a9d3e8', '#c6e4f1', '#8cc0dc'], pie: ['#5f9fc6', '#79b3d3', '#4a89b4'], hielo: true });`, '  barcaDeLosTres(m, rellanos.osos);'], ['for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (', 'for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (i > 5 || ']], cama: '#6b4a34', cuanta: '.60, .70', piedra: { losa: ['#d9a768', '#c8935a', '#e6ba7e'], grada: ['#c99a62', '#b88650', '#d8ab74'], muro: ['#8a5a38', '#9c6a44', '#7a4c2e'], muroPie: '#5b3a26', bordillo: ['#7a4a2c', '#8a5836', '#6b3f26'], canto: { tonos: ['#e9f7f8', '#bfe3e6'], cubre: 0, alto: 0.2 }, tablas: [1, 1], fin: 3 },
    suelo: [['brillo: `', `brillo: \`${BRASA}\n      `], [FIN, COSTA], ['mix(vec3(.42,.27,.12), vec3(.30,.47,.12), smoothstep(.3, .5, s))', 'mix(vec3(.30,.62,.65), vec3(.86,.95,.95), smoothstep(.3, .5, s))']],
    vege: [(t) => cambia(t, "} from './terreno.js';", ", tierra } from './terreno.js';").replace(/, *, tierra/, ', tierra'),
      ['export function pino(n = 9) {', `${MASTIL}\nexport function pino(n = 9) { const m = new Modelo(); void n; m.cil(0.12, 0.17, 1.1, '#6b4a38', { y: 0.4, n: 5, abierto: true });
  for (const [y, r, h, a] of [[1.35, 1.28, 1.7, 0], [2.35, 1.02, 1.6, 0.5], [3.3, 0.74, 1.4, 1.1], [4.15, 0.45, 1.25, 1.7]]) m.pon(new T.ConeGeometry(r, h, 7), ['#8f9f98', '#ffffff'], { y, ry: a, rz: 0.03 * (a - 0.8) }); return m.geometria(); }\nfunction pinoDeSiempre(n = 9) {`],
      ['export function redondo(semi) {', `export function redondo(semi) { if (semi % 4 === 1) return mastil(); ${BOYA} }\nfunction redondoDeSiempre(semi) {`],
      ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "['#3f7d78', '#4d8d80', '#336a6c', '#5a9a88', '#c98a3a'][Math.floor(az() * 5)]"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22).getStyle()', "['#336a6c', '#3f7d78', '#4d8d80', '#2c5c61'][Math.floor(az() * 4)]"],
      ['if (y < 14 && az() < 0.24) arboles', `${enHielo('0.34')}    if (false) arboles`], ['    if (az() < 0.3) arboles[i % 2].push(', `    ${enHielo('0.42')}    if (false) arboles[i % 2].push(`],
      ['c === 3 ? OTONO[0] : VERDES[c]', "c % 2 ? VERDES[c] : '#ffffff'"], ['if (az() < 0.94) cafe.push', 'if (tierra(a, b) > 1 && az() < 0.94) cafe.push'], ['    matas.push([x, y - 0.1, z,', '    if (tierra(x, z) > 1.6) matas.push([x, y - 0.1, z,'], ['if (g + prim * 0.16 < 0.54) continue;', 'if (g + prim * 0.16 < 0.54 || tierra(x, z) < 1.8) continue;'], ['y > 40 ? \'#e8f0f8\' :', "tierra(x, z) < 0 ? ['#c4ecef', '#f4fbfb', '#93d3da'][i % 3] : y > 40 ? '#e8f0f8' :"], ["s, '#8d8fa6']", "s, tierra(p.x, p.z) < 0 ? '#c9edf0' : '#8d8fa6']"], ['    mag.push([p.x,', '    if (tierra(p.x, p.z) > 1) mag.push([p.x,'],
      ["VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c']", "VERDES = ['#d8513c', '#e8aa42', '#c9452f', '#f0b852', '#2f8f88']"], ["['#4f9a50', '#62ab55', '#458c55']", "['#8f7a34', '#8a5578', '#6f7a44']"], ["['#6fa64c', '#7fb354', '#639a48', '#93bf5e']", "['#c79a3e', '#b5743a', '#a89a4a', '#d8b254']"], ["['#7fae50', i % 2 ? '#a9d06c' : '#c4e58a']", "['#b98d3c', i % 2 ? '#dcb760' : '#ecd48c']"],
      ["['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61']", "['#ffffff', '#c98adf', '#e6c8f2', '#f7a6c8', '#fff0c8', '#b26fd0']"]] });
  V['m-ola-c']['terreno.js'] = [...V['m-ola-c']['terreno.js'], (t) => t + TIERRA_JS];
  /** Paredes de aquí: tabla pintada, brea abajo, esquineros claros y latón. La iglesia y las tiendas, y también la escuela. */
  const BREA = '#33323a', ESQ = '#f6ead0', deTabla = (t) => {
    const i = t.indexOf('function iglesia('), j = t.indexOf('\n}\n', i); let g = t.slice(i, j);
    g = pares([["F = '#b5402f', PIE = '#3e3b43'", `F = '${ESQ}', PIE = '${BREA}'`], ["'#efe0cb'", "'#a83a2b'", true], ['m.placa(s, 0.7, CREMA,', "m.placa(s, 0.7, '#b5402f',"], ["'#fff8e6'", `'${ESQ}'`], ['m.cil(1.02, 1.02, 0.2, F,', "m.cil(1.02, 1.02, 0.2, '#e6b04a',"], ['m.caja(tw, 6.9, tw, CREMA, { y: 3.45 })', "m.caja(tw, 6.9, tw, '#b5402f', { y: 3.45 })"],
      ['    // Rosetón.\n', `    // Las tablas, de pie, y las del costado.
    for (let x = -2.9; x < 3; x += 0.58) { const a = Math.abs(x), q = a > 2.4 ? 5.6 : a > 1.45 ? 5.9 + (2.4 - a) * 1.1 : 7.75 - a * 0.5; m.caja(0.04, q - 0.9, 0.05, '#7f281c', { x, y: 0.85 + (q - 0.9) / 2, z: 0.385 }); }
    for (const k of [-1, 1]) for (let z = -1; z > -8.6; z -= 0.62) m.caja(0.05, h - 0.85, 0.045, '#762519', { x: k * (w - 0.5) / 2, y: 0.8 + (h - 0.85) / 2, z });
    // Rosetón.\n`], ['    // El cuerpo de campanas:', `    for (const k of [-1, 1]) { for (let q = -1.1; q < 1.2; q += 0.44) { m.caja(0.04, 6, 0.04, '#7f281c', { x: q, y: 3.8, z: (k * tw) / 2 }); m.caja(0.04, 6, 0.04, '#7f281c', { x: (k * tw) / 2, y: 3.8, z: q }); } for (const l of [-1, 1]) m.caja(0.26, 6.1, 0.26, '${ESQ}', { x: (k * (tw - 0.14)) / 2, y: 3.85, z: (l * (tw - 0.14)) / 2 }); }
    // El cuerpo de campanas:`]])(g);
    t = t.slice(0, i) + g + t.slice(j);
    const C = ['#b5402f', '#dba23a', '#2f8580', '#a33728', '#e2cfa4', '#c44e3b']; let n = 0;
    t = t.replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/'#[0-9a-f]{6}', '#[0-9a-f]{6}'/g, () => `'${C[n++ % C.length]}', '${BREA}'`) + d);
    return pares([["color: '#4f9fd6', zoc: '#2f6cab'", `color: '#b5402f', zoc: '${BREA}'`], ["color: '#f2bd4c', zoc: '#c97434'", `color: '#dba23a', zoc: '${BREA}'`], ["color: '#fbeedb', zoc: '#1d7f80'", `color: '#2f8580', zoc: '${BREA}'`],
      ['    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31 });', `    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31 });\n    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.24, h - 0.6, 0.24, '${ESQ}', { x: (a * (w - 0.08)) / 2, y: 0.6 + (h - 0.6) / 2, z: (b * (d - 0.08)) / 2 });`]])(t);
  };
  mas('m-ola-c', { 'escuela.js': [["CAL = '#fdf3dd', AZUL = '#3f86c6', AZULO = '#2c649e'", "CAL = '#dba23a', AZUL = '#2c7f7a', AZULO = '#1f5f5c'"], ['.caja(W + 0.08, 0.95, D + 0.08, AZUL, { y: 0.47 })', `.caja(W + 0.08, 0.95, D + 0.08, '${BREA}', { y: 0.47 })`], ["'#1f5f8f'", "'#22384f'"],
    ['{ y: 0.3, z: FRENTE, r: 0.03 });', `{ y: 0.3, z: FRENTE, r: 0.03 });\n    for (let i = 0; i < 7; i++) m.caja(W + 0.05, 0.04, D + 0.05, '#a5741f', { y: 1.3 + i * 0.36 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.28, H - 0.95, 0.28, '${ESQ}', { x: (a * (W - 0.1)) / 2, y: 0.95 + (H - 0.95) / 2, z: (b * (D - 0.1)) / 2 });`]] });
  mas('m-ola-c', { 'pueblo.js': [...V['m-ola-a']['pueblo.js'].slice(deCasa), ["['#5e8f86', '#d9efe6']", "['#a8512a', '#eda03f']", true].slice(0, 2), (t) => t.replaceAll("['#5e8f86', '#d9efe6']", "['#a8512a', '#eda03f']"),
    // El árbol grande de la plaza crece en medio tonel con tierra: debajo hay tablas y mar. (El redondo pasó a la orilla: ola-fiestas.mjs.)
    ['  const deEscuela = escuela(', "  for (const [x, z, r] of [CEIBA_]) { const y = Math.max(PISO - 0.05, altura(x, z)) + 0.02; m.cil(r, r * 0.92, 0.9, '#8a5a38', { x, y: y + 0.4, z, n: 18 }).cil(r + 0.05, r + 0.03, 0.14, '#e6b04a', { x, y: y + 0.68, z, n: 18 }).cil(r * 0.98, r * 0.95, 0.12, '#e6b04a', { x, y: y + 0.22, z, n: 18 }).cil(r * 0.92, r * 0.92, 0.08, '#4a3524', { x, y: y + 0.84, z, n: 18 }); }\n  const deEscuela = escuela("],
    (t) => { const q = t.match(/ceiba\(m, h, (-?[\d.]+), (-?[\d.]+)\)/); if (!q) throw new Error('no encuentro la ceiba de la plaza'); return t.replace('[CEIBA_]', `[[${q[1]}, ${q[2]}, 2.5]]`); }, deTabla],
  // El oficio de cada quien, junto a los de los vecinos. Las que llevan algo con las dos patitas no mueven los brazos al respirar.
  'gestos.js': [['  const OFICIO = {\n', `  const OFICIO = {\n${lee('ola-oficios')}`], ["['panadera', 'maestra', 'musico'].includes(quien), bajo", "['panadera', 'maestra', 'musico', 'velera', 'hielera'].includes(quien), bajo"]],
  // Sus animales: la gallina y el gallo son aquí frailecillos; los zanates y los pericos, gaviotas; el garrobo y el cusuco, la foca; la rana, su cría, que sale de un hoyo del hielo; el venado y los suyos, renos;
  // el conejo, una liebre gris de orejas negras; el búho, un búho nival; el torogoz, una golondrina de mar; la ardilla, la gris del pinar; y el perro del pueblo tira del trineo (gris, de orejas paradas y arnés rojo).
  'animales.js': [["const HACER = {", `${lee('ola-animales')}\nconst HACER = {\n  foca: focaDeAqui, frailecillo: frailecilloDeAqui,`],
    [/  gallina: \(a\) => corral\(.*/, '  gallina: frailecilloDeAqui,'], [/  gallo: \(a\) => corral\(.*/, '  gallo: frailecilloDeAqui,'],
    [/ {2}cusuco\(\{ obj, pieza \}\) \{/, '  cusuco: focaDeAqui,\n  cusucoDeTierra({ obj, pieza }) {'], [/ {2}garrobo\(\{ obj, pieza \}\) \{/, '  garrobo: focaDeAqui,\n  garroboDeTierra({ obj, pieza }) {'], [/ {2}rana\(\{ obj, pieza \}\) \{/, '  rana: (a) => focaDeAqui(a, { cria: true }),\n  ranaDeCharca({ obj, pieza }) {'],
    ["const C = '#c0733c', L = '#ffe9c6'", "const C = '#8c7d78', L = '#fff4e2'", true], ["O = '#6a3f2c'", "O = '#474650'", true], ["A = '#a88258'", "A = '#e0cba6'", true],
    // El reno: melena crema, sin motas y con astas también ella; su cría, sin astas.
    ["m.tubo([[0, 43, 9], [0, 52, 14], [0, 63 - b, 20]], (t) => mezcla(11, 7, t ** 0.8), C,", "m.tubo([[0, 43, 9], [0, 52, 14], [0, 63 - b, 20]], (t) => mezcla(cria ? 11 : 12.6, 7.4, t ** 0.9), L, { n: 18, tramos: 12 }).tubo([[0, 43, 9], [0, 52, 14], [0, 63 - b, 20]], (t) => mezcla(11, 7, t ** 0.8), C,"], ["bola(m, C, 0, 43, 9, 11.4, 11.4, 10.4);", "bola(m, cria ? C : L, 0, 43, cria ? 9 : 10.4, 11.4, cria ? 11.4 : 13, 10.8);"],
    ["(t) => mezcla(2, 0.9, t), A", "(t) => mezcla(2.7, 1.3, t), A"], ["(t) => mezcla(1.5, 0.8, t), A", "(t) => mezcla(2, 1.1, t), A"], ["(t) => mezcla(1.4, 0.8, t), A", "(t) => mezcla(2, 1.1, t), A"], ["{ astas: false, cria }", "{ astas: !cria, cria }"], ["for (const [x, y, z] of motas) m.sin(() => bola(m, L,", "for (const [x, y, z] of cria ? motas : []) m.sin(() => bola(m, L,"],
    ["const P = '#e6c3a0';", "const P = '#bcc9d1';"], ["const R = '#c9552c', P = '#e8793a', L = '#ffdca8';", "const R = '#46566a', P = '#7489a0', L = '#fff0d8';"],
    ["const P = '#9a5f3c', O = '#6d3c2a', L = '#ffe6bd';", "const P = '#f4f3ee', O = '#d3dde3', L = '#ffffff';"], ["'#b97b4c'", "'#8b9aa8'"], ["'#a96b45'", "'#8b9aa8'"],
    ["const V = '#1fae8b', T0 = '#25d3c8', C = '#e8873c', A = '#0f6f9c', N = '#1d2440';", "const V = '#a9c3d3', T0 = '#ffffff', C = '#fffaf0', A = '#6f93ab', N = '#1d2440';"],
    ["const V = '#6fbf3f', O = '#2f8f4c', L = '#e4f08c', AZUL = '#2f7fe0', CLARO = '#7cc0ff';", "const V = '#fffaf0', O = '#dfe8ec', L = '#ffffff', AZUL = '#52667a', CLARO = '#9fb4c2';"],
    [/  zanate: \(a\) => corral\(.*/, "  zanate: (a) => corral(a, { cuerpo: '#fffaf0', ala: '#9fb4c2', cola: ['#fffaf0', '#dfe8ec'], cuello: '#fffaf0', arco: 0, sin: true }),"], ["const patas = sin ? '#3a3f55'", "const patas = sin ? '#f0a23a'"], ["sin ? '#3a3f55' : '#f5a62e'", "sin ? '#f0a23a' : '#f5a62e'"],
    ["'#b8703c'", "'#7f8f9d'", true], ["'#7c4326'", "'#4d5c69'", true], ["collar(m, 55, 17.8, 17.4, -5, '#d8432f', ORO);", "collar(m, 55, 17.8, 17.4, -5, '#d8432f', ORO); for (const l of [-1, 1]) bola(m, CREMA, 10.6 * l, 66, 14, 10.4, 10, 10);"],
    (t) => t.replace(/const orejas = \[-1, 1\]\.map\(\(l\) => pieza\(cabeza, \[18 \* l, 90, 1\][\s\S]*?\)\)\);\n/, "const orejas = [-1, 1].map((l) => pieza(cabeza, [15 * l, 91, 0], (m) => oreja(m, l, 14.6, 88, 0, 27, 10.4, C, '#f4b5a0', 0.26)));\n")],
  // La foca anda a panzazos: más despacio que el garrobo y el cusuco, y de su alto.
  'rutas.js': [["corre = (...via) => ({ anda: via, v: 3.2 })", "corre = (...via) => ({ anda: via, v: 1.25 })"], ["[['garrobo', 2.6]]", "[['garrobo', 2.1]]"], ["huyeAlMonte(4.2, op)", "huyeAlMonte(2, op)"], ["[['cusuco', 2.9]]", "[['cusuco', 2.1]]"], ["trota = (...via) => ({ anda: via, v: 1.55 * e })", "trota = (...via) => ({ anda: via, v: 1.2 * e })"], ["[['rana', 1.75]]", "[['rana', 1.35]]"]],
  // Sus cosas, en la utilería.
  'utileria.js': [['export const UTILERIA = {', `${lee('ola-cosas')}\nexport const UTILERIA = {\n  ...DE_LA_OLA,`]],
  // El farol de latón que alguien lleva en la mano se enciende de noche: la piel de los osos reconoce ese color.
  'osos.js': [(t) => `${t}\n${lee('ola-gente')}\n${lee('ola-gente-2')}\n${lee('ola-vecinos')}`, ['    if (ropa) m.tinte = tinte(q, ropa);', "    LIBRE_.si = ropa === 'libre'; if (ropa && !LIBRE_.si) m.tinte = tinte(q, ropa);"], ['const SUELTOS = { ', 'const SUELTOS = { hoyero: [MANO_D, [21.5, 30, 24]], '], ["uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));`", "uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));\n    { float bl = smoothstep(.72, .9, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))), ro = smoothstep(.12, .5, (outgoingLight.r - outgoingLight.b)/max(outgoingLight.r, .02)), kb = bl*max(.72*4.*uNoche*(1. - uNoche), uNoche*mix(.32, .94, ro)); outgoingLight = mix(outgoingLight, min(dot(outgoingLight, vec3(.30,.52,.18)), 1.05)*mix(vec3(.96, 1., 1.10), vec3(1.10, 1.0, .84), ro), kb); } // de tarde y junto a los faroles el pelo sigue blanco: tibio, nunca rosado\n    outgoingLight = mix(outgoingLight, vec3(1.25, .82, .34)*(.86 + .24*max(normal.z, 0.)), (1. - smoothstep(.015, .045, distance(diffuseColor.rgb, vec3(1., .716, .254))))*uNoche);`"]],
  // El monte donde se meten los animales es aquí un bote volteado; las matas, las de la B.
  'prado.js': [...V['m-ola-b']['prado.js'].slice(-2), ['/** El monte y las matas de un encuadre', `${lee('ola-escondite')}\n/** El monte y las matas de un encuadre`], ['matorral(m, q, 3 + i)', 'esconditeDeBote(m, q, 3 + i)']], 'anden.js': V['m-ola-a']['anden.js'].slice(-2),
  'playa.js': [["A = tinta('#2f7d4a'), B = tinta('#8cc455')", "A = tinta('#6faeb2'), B = tinta('#eefaf7')"], ["'#9fb35a'", "'#d5eeee'"]] });
  mundoDeOla(mas, { lee, pares, cambia, V });
  // La rockola del valle es aquí un organillo de barco: mismo sitio, misma función y los mismos segundos de la canción.
  mas('m-ola-c', { 'rockola.js': [(t) => { const i = t.indexOf('function mueble() {'), j = t.indexOf('\n}\n', i) + 3; if (i < 0) throw new Error('no encuentro el mueble'); return `${t.slice(0, i)}${lee('ola-organillo')}${t.slice(j)}`; }, pares([['vQ = position.xy - vec2(0., 1.98)', `vQ = position.xy - vec2(0., 1.16)`],
    ['float r = length(vQ), a = atan(vQ.y, vQ.x);', 'float r = length(vQ)*.75, a = atan(vQ.y, vQ.x);'], ['vec3 disco = vec3(.035,.03,.045)*(1. + .7*sin(r*190.)) + brilla*smoothstep(.30, .16, abs(r - .22) + .12);', 'vec3 disco = mix(vec3(.62,.40,.13), vec3(.93,.70,.30), .55 + .45*cos(a*2. - 1.4))*(.94 + .06*sin(r*240.)) + brilla*.5;'],
    ['vec3 sello = ', 'float an = r*42., pi = floor(an), ce = atan(g.y, g.x)*2.6*(pi - 3.); disco *= 1. - .72*step(.45, fract(sin(floor(ce)*12.99 + pi*78.2)*43758.5))*smoothstep(.36, .28, abs(fract(an) - .5))*smoothstep(.42, .34, abs(fract(ce) - .5))*step(6., pi)*step(pi, 12.); vec3 sello = ']])] });
  if (!process.env.FIESTAS_DE_HOY) mas('m-ola-c', FIESTAS_OLA({ cambia, lee })); // las seis fiestas: ver ola-fiestas.mjs
  // En las fiestas, la mitad de la plaza o más es gente del puerto: hacen el papel de quien ese día descansa (montes/ola-papeles.js).
  if (!process.env.FIESTAS_DE_HOY) mas('m-ola-c', { 'vida.js': [(t) => `${t}\n${lee('ola-papeles')}`],
    'navidad.js': [(t) => `${t}\nexport { fiestaDeIslas };\n`],
    // Nadie le tapa la cara a otro: en la boda, quien reparte cartas y la maestra se corren a la derecha; en el cumpleaños, quien vende globos se arrima a la mesa y la música, al árbol.
    'guiones.js': [pares([['cartero: [-26.5, 105.3, -0.7, aplaude(2)], musico: [-42.2, 102.6, 0.6, musica[3]],\n        osezna: [-37.6, 106.4, 0.4, lanza(0)], osezno: [-30.2, 106.6, -0.4, lanza(1.2)], maestra: [-23.6, 105.4, -0.9, aplaude(0.5)],', 'globero: [-26.5, 101, -0.45, aplaude(3)], cartero: [-24.8, 102.2, -0.7, aplaude(2)], musico: [-42.2, 102.6, 0.6, musica[3]],\n        osezna: [-37.6, 106.4, 0.4, lanza(0)], osezno: [-30.2, 106.6, -0.4, lanza(1.2)], maestra: [-23.6, 105.6, -0.85, aplaude(0.5)],'],
      ['globero: [-41.3, 103.0, 0.6, canta1(4)],', 'globero: [-39.3, 102.6, 0.42, canta1(4)],'], ['musico: [-44.2, 101.4, 0.5, musica[3]],\n      };\n      const quien = sopla', 'musico: [-42.6, 101.2, 0.45, musica[3]],\n      };\n      const quien = sopla'],
      ['musico: [-43.6, 103.4, 0.8, (t) => ({ toca: 1, mece: 0.6', 'musico: [-25.2, 104.6, -0.95, (t) => ({ toca: 1, mece: 0.6']])],
    'regateo.js': [['globero: [-44.0, 100.7, 0.55', 'globero: [-41.2, 100.3, 0.45']], // ninguna cara detrás de la fuente, tampoco desde el teléfono
    'momentos.js': [pares([['globero: [-39.5, 104.6, 0.85, brinda(0.7)], pesc', 'globero: [-40.9, 103.8, 0.95, brinda(0.7)], pesc'], ["const c = `${quien} ${k} ${lado}`;", "const c = `${quien} ${de[quien].cuerpo ?? ''} ${k} ${lado}`;"], ["musico: [-41.7, 101.6, 0.4, (t) => ({ toca: 1, mece: Math.sin(t * 2.6) })],", "musico: [-50.2, 101.6, 0.5, (t) => ({ toca: 1, mece: Math.sin(t * 2.6) })],"], ["const c = `${quien} ${k}`;", "const c = `${quien} ${de[quien].cuerpo ?? ''} ${k}`;"]])],
    'montar.js': [(t) => t.replace(/import \{([^}]*)\} from '\.\/vida\.js';/, (q, l) => `import {${l.trimEnd().replace(/,$/, '')}, PAPELES, papelesDe } from './vida.js';`), pares([["    const momento = momentoDe(dia);\n    cofre.pon", "    const momento = momentoDe(dia);\n    papelesDe(osos, PAPELES[momento] ? momento : fiestaDeIslas(dia).de === 'pascua' ? 'pascua' : '');\n    cofre.pon"], ["import { ARBOL, cohetes, fiestasDeLaOla,", "import { ARBOL, cohetes, fiestaDeIslas, fiestasDeLaOla,"]])] });
  for (const n of ['m-ola-a', 'm-ola-b', 'm-ola-c']) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(n, ligera); }
  // En las curvas cerradas, los tablones van en abanico: cada uno va de una orilla a la otra, ancho por fuera y angosto por dentro. Así no se montan ni dejan huecos.
  // `FILO`: las dos orillas del camino. Donde la de adentro se cruzaría consigo misma, se recoge hacia el centro.
  mas('m-ola-c', { 'camino.js': [["  for (const [de, a] of tramosDe(undefined)) {\n    // Las juntas", `  const FILO = {}; for (const l of [-1, 1]) {
    // Se recoge poco a poco hasta que cada punto quede delante del anterior, y se empareja.
    let d = camino.map((_c, i) => orilla(i, l) - 0.03); const en = (i) => { const q = dan(i, l, d[i]); return [q.x, q.y, q.z]; };
    for (let vez = 0; vez < 60; vez++) { let mal = 0; for (let i = 0; i < d.length - 1; i++) { const A = en(i), B = en(i + 1); if ((B[0] - A[0]) * camino[i].t.x + (B[2] - A[2]) * camino[i].t.z < 0.1) { d[i] *= 0.95; d[i + 1] *= 0.95; mal++; } } d = d.map((x, i) => Math.min(x, ((d[i - 1] ?? x) + 2 * x + (d[i + 1] ?? x)) / 4)); if (!mal) break; }
    FILO[l] = d.map((_x, i) => en(i));
  }
  for (const [de, a] of tramosDe(undefined)) {
    // Las juntas`], ["      if (P.arena && cu < 0.5) continue;\n", `      if (P.arena && cu < 0.5) continue;
      if (P.tablas && i < a && ORILLAS[i].curva >= 0.1) {
        const grada = cu > 0.3, k = grada ? Math.max(1, Math.round(Math.abs(n.p.y - c.p.y) / 0.36)) : 2, borde = (l, t) => { const A = FILO[l][i], B = FILO[l][i + 1]; return A.map((x, e) => mezcla(x, B[e], t)); };
        for (let j = 0; j < k; j++) {
          const t0 = j / k + 0.012, t1 = (j + 1) / k - 0.012, Q = [borde(-1, t0), borde(1, t0), borde(1, t1), borde(-1, t1)], y = mezcla(c.p.y, n.p.y, (j + 0.5) / k) + 0.06;
          for (const [p, q] of [[0, 3], [1, 2]]) if ((Q[q][0] - Q[p][0]) * c.t.x + (Q[q][2] - Q[p][2]) * c.t.z < 0.03) { const me = Q[p].map((x, e) => (x + Q[q][e]) / 2); Q[p] = me; Q[q] = [me[0] + c.t.x * 0.03, me[1], me[2] + c.t.z * 0.03]; }
          const T_ = Q.map(([x, b, z]) => [x, grada ? y : b + 0.16, z]), B_ = T_.map(([x, b, z]) => [x, b - (grada ? 0.62 : 0.2), z]), pos = [], cara = (...q) => { for (const e of [0, 1, 2, 0, 2, 3]) pos.push(...q[e]); };
          cara(...T_); for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; cara(B_[e], B_[f], T_[f], T_[e]); }
          let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
          if (g.attributes.normal.getY(0) < 0) { for (let e = 0; e < pos.length; e += 9) for (let f = 0; f < 3; f++) [pos[e + 3 + f], pos[e + 6 + f]] = [pos[e + 6 + f], pos[e + 3 + f]]; g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); }
          m.hueso = LOSA(s + (j / k) * dl); m.pon(g, grada ? tonoDe(P.grada, y) : ['#c08a54', '#a8733f', '#cf9d66'][Math.floor(az() * 3)]);
        }
        continue;
      }
`]] });
  mas('m-ola-c', FAROL_APARTE);
  // «Tú», vestido del puerto (montes/tu-ola.js), con lo común de docs/pulido-visual/tu-por-mapa.
  V['m-ola-c'] = conTuDe(V['m-ola-c'], { id: 'ola', Nombre: 'Ola', texto: lee('tu-ola') });
};
