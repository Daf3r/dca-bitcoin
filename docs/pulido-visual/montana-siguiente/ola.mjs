// (Boceto 56) «La ola»: dos composiciones del puerto que se heló. `m-ola-a`, la flota detenida; `m-ola-b`, el puerto bajo la ola. El contorno es el de `m-ola` y no se toca.
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE, COPAS } from './volcan.mjs';
/** El hielo de este mapa es turquesa, no azul: así no se cruza con las islas ni con la nieve de diciembre. */
const TURQUESA = [['vec3(.10,.38,.62)', 'vec3(.05,.41,.52)'], ['vec3(.20,.56,.76)', 'vec3(.12,.58,.66)'], ['vec3(.42,.76,.87)', 'vec3(.40,.80,.81)'], ['vec3(.05,.27,.50)', 'vec3(.02,.28,.40)']];
export const olas = (V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre, OLEAJE, FRANJAS, LASCAS_DE }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a, todos]) => (todos ? q.replaceAll(de, a) : cambia(q, de, a)), t), HIELO = pares(TURQUESA)(FRANJAS);
  const fuera = (t, de) => { const i = t.indexOf(de); if (i < 0) throw new Error(`no encuentro ${de}`); const j = t.indexOf('\n}\n', i); return t.slice(0, i) + t.slice(j + 3); };
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', ''], ['  repisa(c, 5.7, 3.9);\n', '']];
  /** El barco de la cumbre, con los colores de este puerto. */
  const GALEON = [["W = ['#8a5232', '#9c6240', '#7a4529']", "W = ['#a83a2b', '#b8452f', '#8f3023']"], ["=== K - 2 ? '#2f8a80'", "=== K - 2 ? '#e0a53c'"], ["'#2f8a80', { x: -4.4, y: 2.55", "'#34323a', { x: -4.4, y: 2.55"]];
  /** El lomo: hielo a la vista, con la espuma en vetas que suben; la nieve ya no lo tapa. */
  const LOMO = (cuanta) => ({ ...OLEAJE, cabeza: `uniform float uReloj;\n${HIELO}`, color: pares([['ni = smoothstep(.40, .50, ve2 + clamp((P.y - 27.)*.0095, -.13, .26) + (hf - .5)*.09)', `ni = smoothstep(${cuanta}, ve2 + clamp((P.y - 40.)*.006, -.10, .14) + (hf - .5)*.09)`]])(OLEAJE.color) });
  const base = (k, { tele = [62, 22], piedra, cama, forma = 'ola', cuanta = '.62, .72', vege = [], suelo = [] }) => con('hoy', {
    'terreno.js': [terreno(forma)],
    'camino.js': [(t) => cambia(t, "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }"),
      piezas('ola-piezas', { cama, piedra, bandera: [3.6, -2.4, 8.8] }, (q) => `${pares([...GALEON, ['function llegada(m, v, ha, b, o) {', 'function llegadaDeOla(m, v, ha, b, o) {'], ['function propio(m) {', 'function propioDeOla(m) {'], ['function agüita(G) { G.add(laOla()); }\n', ''], ['-2.1 - q * 1.7][j] * g,', '-2.1 - q * 1.7][j] * g * (0.30 + 0.62 * ruido(i * 0.19, 2.5)),']])(q).replace('/*FRANJAS*/', () => `${LASCAS_DE()}\nuniform float uReloj;\n${HIELO}`)}\n${lee('ola-cascos')}\n${lee('ola-hielo')}\n${lee(`ola-${k}-piezas`)}`), ...PROPIOS],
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
  for (const [y, w, r] of [[3.9, 1.9, 0.24], [2.6, 2.6, 0.33]]) { m.cil(0.05, 0.05, w, '#6b4630', { y, rz: Math.PI / 2, n: 4, abierto: true }); m.tubo([[-w * 0.46, y - 0.12, 0.07], [0, y - 0.26, 0.1], [w * 0.46, y - 0.12, 0.07]], (t) => r * (0.55 + 0.45 * Math.sin(Math.PI * t)), ['#d8c9b0', '#ffffff'], { n: 5, tramos: 6, tapas: false }); }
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
  mas('m-ola-a', { 'prado.js': [["V = [['#4a7a42', '#86b05c'], ['#3f6d45', '#74a355'], ['#5b8547', '#9cbf66']]", "V = [['#7fb4bb', '#f1fbfa'], ['#6ba6b0', '#dff3f3'], ['#93c4c6', '#ffffff']]"], ["i % 2 ? '#8fb560' : '#6c9a4e'", "i % 2 ? '#e4f5f4' : '#b9dfe2'"]], 'playa.js': [["A = tinta('#2f7d4a'), B = tinta('#8cc455')", "A = tinta('#6faeb2'), B = tinta('#eefaf7')"], ["'#9fb35a'", "'#d5eeee'"]], 'anden.js': [["TEJA = '#c9502f'", "TEJA = '#2f8580'"]] });
  for (const n of ['m-ola-a']) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(n, ligera); }
  void COPAS;
};
