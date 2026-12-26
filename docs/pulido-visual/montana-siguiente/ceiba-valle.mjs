// (Boceto 56) Lo que rodea a la ceiba A: el prado bajo la copa y, encima, su pueblo. `ceiba.mjs` pone la montaña y llama aquí.
/** La sombra moteada: el prado se oscurece bajo la copa y la luz baja en motas que apenas se mecen. De noche casi no se nota. */
const MOTAS = `      { float dc = length((P.xz - vec2(30., 16.))/vec2(56., 58.)), so = smoothstep(1., .62, dc + (ruido(P.xz*.07) - .5)*.4)*(1. - uNoche*.7);
        float m1 = ruido(P.xz*.30 + vec2(sin(uTiempo*.23)*.10, 3.)), m2 = ruido(P.xz*.78 + vec2(9., cos(uTiempo*.19)*.12)), lu = smoothstep(.50, .60, m1*.62 + m2*.38);
        prado = mix(prado, prado*mix(vec3(.50,.69,.76), vec3(1.26,1.18,.82), lu), so);
        float ho = smoothstep(.36, .16, dc + (hf - .5)*.14)*smoothstep(.40, .62, ruido(P.xz*.55 + 4.)); prado = mix(prado, vec3(.36,.29,.15)*(.8 + .4*hf), ho*.55); }
      // Huerto: surcos de tierra y hojas.`;
const SOMBRILLA = `export function pino(n = 9) { const m = new Modelo(), verde = n === 9 ? ['#8fa58a', '#ffffff'] : ['#3f8450', '#98c860']; m.tubo([[0, -0.1, 0], [0.05, 1.3, 0], [0, 2.5, 0]], (t) => 0.2 - 0.09 * t, '#b39a78', { n: 4, tramos: 2, tapas: false });
  for (const [x, y, z] of [[0.7, 2.75, 0.15], [-0.72, 2.6, -0.1]]) m.tubo([[0, 1.7, 0], [x, y, z]], 0.08, '#a98e6c', { n: 3, tramos: 1, tapas: false });
  for (const [x, y, z, r, a] of [[0, 3.2, 0, 1.22, 8], [0.92, 2.84, 0.2, 0.82, 6], [-0.94, 2.72, -0.1, 0.86, 6]]) { const g = new T.SphereGeometry(r, a, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), w = p.getZ(i), k = 0.9 + 0.22 * ruido(u * 2.4 + x * 5 + 9, w * 2.4 + v + 9); p.setXYZ(i, u * k * 1.08, (v > 0 ? v * 0.5 : v * 0.26) * k, w * k); } g.computeVertexNormals(); m.pon(g, verde, { x, y, z }); if (a < 8) m.partes.at(-1).sinSombra = true; }
  return m.geometria(); }
function pinoDeSiempre(n = 9) {`;
export const prado = ({ pares, lee }) => ({
  'suelo.js': [(t) => { const a = '      // Huerto: surcos de tierra y hojas.'; if (!t.includes(a)) throw new Error('no encuentro el huerto'); return t.replace(a, () => MOTAS); },
    // La arena de la orilla no sube por la ladera: donde el cerro cae derecho al lago, sus manchas se veían como un raspón.
    pares([['float are = vZona.x*(1. - roca);', 'float are = vZona.x*(1. - roca)*(1. - smoothstep(.5, 1.3, P.y)*smoothstep(.07, .20, inc));']])],
  'vegetacion.js': [
    (t) => { const i = t.indexOf('export function pino(n = 9) {'), j = t.indexOf('function pinoDeSiempre(n = 9) {'); if (i < 0 || j < 0) throw new Error('no encuentro el pino'); return t.slice(0, i) + SOMBRILLA + t.slice(j + 'function pinoDeSiempre(n = 9) {'.length); },
    pares([["import { roca } from './camino.js';", "import { enRaiz, ESPALDA, PUNTOS_R, roca } from './camino.js';"], ['siembra(redondo(i * 2 + 1), copa, l)', 'siembra(redondo(i * 2 + 1).scale(1.2, 0.86, 1.2), copa, l)'], ['if (enClaro(x, z, r * s) ||', 'if ((alto > 2 && enRaiz(x, z, 0.5 * s)) || enClaro(x, z, r * s) ||'], ['  G.add(h, f, arbol, suelo);', '  G.add(h, f, arbol, suelo, bajoLaCeiba(nor), espaldaVerde([copa, monte, nor, pi]));']]),
    (t) => `${t}\n${lee('ceiba-prado')}`,
  ],
  // La otra orilla: monte de hoja ancha, no pinos.
  'lejania.js': [pares([['new T.ConeGeometry(1, 3.2, 5, 1).translate(0, 1.5, 0)', 'new T.IcosahedronGeometry(1.25, 0).scale(1.25, 1, 1.25).translate(0, 0.5, 0)'], ["color: '#2f6f55'", "color: '#4a8a52'"]])],
});
// ── El pueblo de los telares y el añil: qué cambia en cada archivo para que las casas sean de este mapa (montes/ceiba-pueblo.js). ──
const PAJA = [["'#d4573a'", "'#d8ae64'"], ["'#c84a32'", "'#c69a50'"], ["'#dd6a48'", "'#e4c07c'"], ["'#b9422e'", "'#b88c48'"], ["'#e07b56'", "'#edd094'"], ["'#a83c2a'", "'#8b6534'"]];
/** Quita una función entera de un archivo: la de aquí ocupa su nombre. */
const fuera = (t, de) => { const i = t.indexOf(de); if (i < 0) throw new Error(`no encuentro ${de}`); const j = t.indexOf('\n}\n', i); return t.slice(0, i) + t.slice(j + 3); };
export const pueblo = ({ pares, lee }) => ({
  'pueblo.js': [(t) => ['export function faldon(', 'export function tejado(', 'export function farol('].reduce(fuera, t), pares([
    ["TEJA = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56']", "TEJA = ['#d8ae64', '#c69a50', '#e4c07c', '#b88c48', '#edd094']"],
    // Cada casa: paredes redondas, zócalo y cimiento con la misma curva, ventanas redondas, puerta en arco y lo suyo por fuera.
    ["    m.caja(w + 0.12, 1.6, d + 0.12, '#a89f8d', { y: -0.72 }); // cimiento: en la ladera, la casa se apoya entera\n    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });\n    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31 });", "    muro(m, w, d, [[-1.52, 0.09], [0.06, 0.09]], '#8d7a62'); muro(m, w, d, [[0, 0], [h, 0]], (px) => (Math.abs(px) > w / 2 - 0.06 ? lado : color)); muro(m, w, d, [[0.04, 0.05], [0.52, 0.05], [0.62, 0]], zoc);"],
    ['const bloqueCasa = (() => {', 'export const bloqueCasa = (() => {'],
    ['      ventana(m, v, s * (w / 2 + 0.01), 1.55, 0, 0.8, 0.9, MARCO,', '      redonda(m, v, s * (w / 2 + 0.01), 1.55, 0, 0.8, 0.9, MARCO,'], ['      if (postigos) for (const k of [-1, 1]) postigo(m, s * (w / 2 + 0.05), 1.55, k * 0.68, postigos, (s * Math.PI) / 2);\n', ''],
    ['      ventana(m, v, vx, 1.58, d / 2 + 0.01, 0.92, 0.95, MARCO);\n      if (postigos) for (const k of [-1, 1]) postigo(m, vx + k * 0.78, 1.58, d / 2 + 0.05, postigos, 0);', '      redonda(m, v, vx, 1.62, d / 2 + 0.01, 0.98, 1.0, MARCO);'],
    ['{ enArco: arcoP });', '{ enArco: true });'], ["'#a8512f', { x: vx, y: 0.92", "'#a8743c', { x: vx, y: 0.92"],
    ['    extra?.({ w, d, h, az });', '    vestida(m, { w, d, h, puertaEn, vidrios, semi, az: semilla(semi * 13), flores }); extra?.({ w, d, h, az });'],
    // La iglesia: el filo de madera, la cúpula de flor y las raíces en la torre.
    ["F = '#e27a3f', PIE = '#d9b98a'", "F = '#b57a48', PIE = '#c9a878'"],
    ["    m.torno([[R, 0], [R, 0.3], [R * 0.95, 0.75], [R * 0.8, 1.25], [R * 0.52, 1.68], [0.2, 1.9], [0, 1.92]], '#e8894c', { y: 10.05, n: 28 });\n    for (let i = 0; i < 8; i++) m.en({ y: 10.05, ry: (i / 8) * 6.283 }, () => m.tubo([[R + 0.02, 0.05, 0], [R * 0.97, 0.75, 0], [R * 0.82, 1.27, 0], [R * 0.53, 1.71, 0], [0.12, 1.94, 0]], 0.06, '#c4602f', { n: 5, tramos: 12 }));", '    cupulaDeFlor(m, R, 10.02); raicesDeTorre(m, tw);'],
    [".placa(arco(1.65, 2.95), 0.1, '#6b3c22'", ".placa(arco(1.65, 2.95), 0.1, '#31549f'"], ["m.caja(0.03, 2.4, 0.03, '#4d2815'", "m.caja(0.03, 2.4, 0.03, '#213b78'"], ["m.caja(0.05, 2.7, 0.04, '#2f170d'", "m.caja(0.05, 2.7, 0.04, '#1b2f62'"],
    // El kiosco: un hongo.
    ["AZ = '#1c9c9c', AZO = '#157d80'", "AZ = '#31549f', AZO = '#264282'"],
  ]), (t) => { const i = t.indexOf('    // El techo, de gajos.'), j = t.indexOf("    m.cil(0.02, 0.02, 0.6, MADO, { y: 3.35, n: 5 })"); if (i < 0 || j < i) throw new Error('no encuentro el techo del kiosco'); return `${t.slice(0, i)}    techoDeHongo(m, R);\n${t.slice(j)}`; },
  // La plaza: rodajas de tronco en vez de ladrillo.
  (t) => { const i = t.indexOf("  k.fillStyle = '#c79560';"), j = t.indexOf('  const t = new T.CanvasTexture(c);\n  t.wrapS'); if (i < 0 || j < i) throw new Error('no encuentro el dibujo de la plaza'); return `${t.slice(0, i)}  rodajas(k, az);\n${t.slice(j)}`; },
  pares([
    ["az() < 0.5 ? '#cdbb98' : '#b9a684'", "az() < 0.5 ? '#a9835a' : '#8f6d48'"], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#d9b07a' : '#c1935c'"],
    // La fuente, labrada en madera y con sus azulejos de añil.
    ["P = '#efe3c8', PO = '#cbb894', AZ = '#e08a4f'", "P = (_x, h) => (h > 0.78 ? '#e6c391' : h < 0.24 ? '#8a6a48' : '#b98a5a'), PO = ['#a47a50', '#dcb27c'], AZ = '#31549f'"], ["i % 2 ? AZ : '#2f9ba0'", "i % 2 ? AZ : '#fff1d6'"],
    ["toldo(m, 0, 2.95, -0.75, 3.0, 1.65, ['#dd4a34', '#fff4de']);", "toldo(m, 0, 2.95, -0.75, 3.0, 1.65, ['#31549f', '#fff4de']);"],
    ['  const deEscuela = escuela(', '  patioDelAnil(m); telarGrande(m, v, hal); tendederos(m); G.add(cuerdaDelAlgodon(m), oficioVivo());\n  const deEscuela = escuela('], ['  G.add(quieto, vid, verde, suelo, bomb, agua,', '  G.add(telasTendidas());\n  G.add(quieto, vid, verde, suelo, bomb, agua,'],
    ['const quieto = new T.Mesh(m.geometria(), mate()), vid', 'const quieto = new T.Mesh(m.geometria(), mate({}, lumbreDelRancho())), vid'],
    ['if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86)) continue;', 'if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86) || enTelares(xx, zz, 0.7)) continue;'],
  ]), (t) => `${t}\n${lee('ceiba-pueblo')}`],
  'vegetacion.js': [pares([['if (y < 0.05 || y > 9 || lejosDelCamino(x, z) < 1.4', 'if (y < 0.05 || y > 9 || enTelares(x, z, 0.3) || lejosDelCamino(x, z) < 1.4'], ["import { follaje, hoja, hojasMate } from './pueblo.js';", "import { bajoLaCuerda, enTelares, follaje, hoja, hojasMate } from './pueblo.js';"], ['if ((alto > 2 && enRaiz(', 'if (enTelares(x, z, r * s) || (alto > 2 && bajoLaCuerda(x, z, 2.9 + r * s)) || (alto > 2 && enRaiz(']])],
  // El oficio: quien teje y quien mueve el tinte son los vecinos de siempre, en los ratos en que solo miraban (montes/ceiba-oficio.js).
  'guiones.js': [pares([["import { PISO } from './pueblo.js';", "import { PISO, PUESTO, VIVO } from './pueblo.js';"],
    ['abuela: [-43.5, 101.4, 0.6, aplaude(5)], panadera: [-29.4', "abuela: enPuesto('teje', teje), globero: enPuesto('tinte', tine), panadera: [-29.4"],
    ['        abuela: [-37.0, 101.2, 0.2, (t) => ({ ...aplaude(0)(t), baja: 0.3 })], maestra', "        abuela: enPuesto('teje', teje), panadera: enPuesto('tinte', tine), maestra"],
  ]), (t) => `${t}\n${lee('ceiba-oficio')}`],
  // La misma palma en lo demás: las casas de quienes llegan, sus obras, la escuela, el andén y las cabinas.
  'barrio.js': [(t) => PAJA.reduce((q, [de, a]) => q.replaceAll(de, a), t), pares([
    ["pino: [['#1c8074', '#14695f', '#2b9385', '#0f5a53', '#3ba394'], '#0d4d47']", "pino: [['#a9a45a', '#969250', '#bdb56c', '#858446', '#cfc582'], '#66632f']"], ["lila: [['#7a5aa0', '#6c4e92', '#8a6ab0', '#614585', '#9a7ac0'], '#4e3770']", "lila: [['#c2a183', '#b08f72', '#d3b597', '#a18165', '#e0c6aa'], '#7a5f49']"],
    ["azul: [['#3f6fa0', '#376291', '#4a7db0', '#2f5682', '#5a8cbd'], '#27486d']", "azul: [['#b9ac90', '#a79a7f', '#cbbfa4', '#978b72', '#dad0b8'], '#6f6551']"],
  ])],
  ...Object.fromEntries(['barrio-obras.js', 'calles.js', 'casitas.js', 'obra.js', 'porton.js'].map((f) => [f, [(t) => PAJA.reduce((q, [de, a]) => q.replaceAll(de, a), t)]])),
  'escuela.js': [pares([["['#d4573a', '#c84a32', '#dd6a48'][i % 3]", "['#d8ae64', '#b88c48', '#e4c07c'][i % 3]"]])], 'anden.js': [pares([["TEJA = '#c9502f'", "TEJA = '#c99a50'"]]), (t) => t.replaceAll("'#b9462a'", "'#a87a3c'").replaceAll("'#a83f26'", "'#8f6430'")],
});
