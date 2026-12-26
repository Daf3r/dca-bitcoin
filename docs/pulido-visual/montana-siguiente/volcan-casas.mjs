// El pueblo cafetalero de montaña: qué cambia en cada archivo de la app para que las casas sean de este mapa (montes/volcan-casas.js). Va encima de `PUEBLO` y de los once sitios. Con `CASAS_DE_ANTES=1`, sin esto.
const VIEJA = [["'#d4573a'", "'#a9523a'"], ["'#c84a32'", "'#964634'"], ["'#dd6a48'", "'#bb6446'"], ["'#b9422e'", "'#84402f'"], ["'#e07b56'", "'#b5775a'"], ["'#a83c2a'", "'#7d4030'"]];
export const CASAS = ({ pares, lee }) => ({
  'pueblo.js': [pares([
    // La teja vieja: más parda, cada una de su tono, y con musgo.
    ["TEJA = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56']", "TEJA = ['#a9523a', '#964634', '#bb6446', '#84402f', '#b5775a', '#9f5a44']"], ["orilla = '#a83c2a', semi = 1", "orilla = '#7d4030', semi = 1"],
    ['    c.set(tonos[Math.floor(az() * tonos.length)]).multiplyScalar(0.94 + az() * 0.12);', '    conMusgo(c.set(tonos[Math.floor(az() * tonos.length)]).multiplyScalar(0.94 + az() * 0.12), k, f, filas, w);'],
    // Cada casa: de hastial a la plaza si se pide, el alero más largo donde hay balcón, y lo suyo en la fachada.
    ['    for (const s of [-1, 1]) {\n      m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: Math.PI / 2 });', '    if (o.hastial) for (const s of [-1, 1]) m.pon(prisma(w, alto, 0.02), s > 0 ? color : lado, { z: (s * (d - 0.02)) / 2, y: h - 0.001 });\n    for (const s of [-1, 1]) {\n      if (o.hastial) { ventana(m, v, s * (w / 2 + 0.01), 1.55, 0, 0.8, 0.9, MARCO, { ry: (s * Math.PI) / 2 }); continue; }\n      mural(m, \'corona\', { x: s * (w / 2 + 0.02), y: h + 0.62, z: 0, w: 1.62, h: 1.62, ry: (s * Math.PI) / 2 });\n      m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: Math.PI / 2 });'],
    ['    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));', '    m.en({ y: h - 0.02, ry: o.hastial ? Math.PI / 2 : 0 }, () => tejado(m, o.hastial ? d : w, o.hastial ? w : d, alto, { semi, a: o.alero ?? 0.42 }));'],
    ['    extra?.({ w, d, h, az });', "    if (semi > 4) { if (semi % 2) portalito(m, { d, puertaEn, az: semilla(semi * 7) }); else mural(m, 'puerta', { x: puertaEn, y: 1.32, z: d / 2 + 0.03, w: 2.16, h: 2.56 }); }\n    extra?.({ w, d, h, az });"],
    // La librería, de dos pisos, con balcón y de hastial a la plaza.
    ["w: 5.0, d: 4.5, h: 2.75, color: '#fbeedb'", "w: 5.0, d: 4.5, h: 5.1, alto: 2.2, hastial: true, color: '#fbeedb'"], ["    letrero(m, H + 1.25, d / 2 - 0.35, () => {\n      for (const s of [-1, 1]) m.en({ x: 0.33 * s", "    altosDeLaLibreria(m, v, { w: 5, d, h: H, az: semilla(63) }); letrero(m, H + 0.3, d / 2 + 0.16, () => {\n      for (const s of [-1, 1]) m.en({ x: 0.33 * s"],
    ['    for (const x of [-0.55, 0.55]) m.bloque(0.13, 1.3, 0.13, MADO', '    if (z < 2.3) for (const x of [-0.55, 0.55]) m.bloque(0.13, 1.3, 0.13, MADO'],
    ['    for (let i = 0; i < 6; i++) m.caja(0.13, 0.14, 0.5, MADO, {', '    if (!o.hastial) for (let i = 0; i < 6; i++) m.caja(0.13, 0.14, 0.5, MADO, {'],
    // El quiosco, de la misma teja vieja.
    ["const c = i % 2 ? '#dd6a48' : i % 4 ? '#c1492f' : '#cf5638', geo", "const c = i % 2 ? '#bb6446' : i % 4 ? '#8f4231' : '#a9523a', geo"],
    // Los horcones del portal, de madera sobre piedra de lava.
    ["      m.cil(0.15, 0.125, y1 - 0.5, '#fff6e6', { x: cx, y: 0.3 + (y1 - 0.5) / 2, z: zf, n: 10 }).caja(0.42, 0.13, 0.36, TABLA, { x: cx, y: y1 - 0.26, z: zf });\n      m.caja(0.46, 0.34, 0.46, LAVA[Math.floor(az() * 3)], { x: cx, y: 0.17, z: zf, ry: (az() - 0.5) * 0.1 }).cil(0.2, 0.17, 0.12, LAVA_CLARA, { x: cx, y: 0.4, z: zf, n: 10 });", '      horcon(m, cx, 0, y1 - 0.02, zf, az);'],
    ["'#a83c2a', { x: s * (w / 2 + 0.26), y: (y0 + y1) / 2 + 0.04", "'#7d4030', { x: s * (w / 2 + 0.26), y: (y0 + y1) / 2 + 0.04"],
    // La iglesia: de cal, con los filos de basalto, el chapitel de teja y las flores pintadas alrededor de la puerta y del rosetón.
    ["CREMA = '#fdf0d6'", "CREMA = '#fffaf0'"], ["F = '#e27a3f', PIE = '#7f7177'", "F = '#6f6269', PIE = '#5d5359'"], ["m.caja(w - 0.5, h, d, '#efe0cb'", "m.caja(w - 0.5, h, d, '#f6efe0'"], ["m.pon(prisma(w - 0.6, 2, 0.02), '#efe0cb'", "m.pon(prisma(w - 0.6, 2, 0.02), '#f6efe0'"],
    [".placa(arco(1.65, 2.95), 0.1, '#6b3c22'", ".placa(arco(1.65, 2.95), 0.1, '#1f8f8c'"], ["m.caja(0.03, 2.4, 0.03, '#4d2815'", "m.caja(0.03, 2.4, 0.03, '#14686c'"],
    ["    m.torno([[R, 0], [R, 0.3], [R * 0.95, 0.75], [R * 0.8, 1.25], [R * 0.52, 1.68], [0.2, 1.9], [0, 1.92]], '#e8894c', { y: 10.05, n: 28 });\n    for (let i = 0; i < 8; i++) m.en({ y: 10.05, ry: (i / 8) * 6.283 }, () => m.tubo([[R + 0.02, 0.05, 0], [R * 0.97, 0.75, 0], [R * 0.82, 1.27, 0], [R * 0.53, 1.71, 0], [0.12, 1.94, 0]], 0.06, '#c4602f', { n: 5, tramos: 12 }));", '    chapitel(m, R, 10.1);'],
    ['  // La buganvilla que trepa en la esquina.', "  m.en({ x: X, y, z: Z }, () => { mural(m, 'corona', { y: 5.65, z: 0.43, w: 3.3, h: 3.3 }); mural(m, 'puerta', { y: 1.96, z: 0.405, w: 3.24, h: 3.86 }); });\n  pieDeBasalto(m, X, Z);\n  // La buganvilla que trepa en la esquina."],
    // El beneficio, y lo pintado de todas las casas en una sola malla.
    ['  portal(m, v, hal); beneficio(m);', '  portal(m, v, hal); beneficio(m); beneficioDeCafe(m, v, hal);'], ['  G.add(cafe());\n', '  G.add(cafe(), loPintado());\n'],
    // Las losas de la casa celeste y la rosada rodean el beneficio.
    ['if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86)) continue;', 'if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86) || enNave(xx, zz, 0.9)) continue;'],
    // El adoquín, con su dibujo: una flor de café alrededor de la fuente y otra en medio de la plaza, de piedra clara y de barro.
    ['float cae = smoothstep(9.5, 2., length((vMundo.xz - vec2(-38.6, 95.))*vec2(1., 1.25)));', 'float cae = smoothstep(9.5, 2., length((vMundo.xz - vec2(-38.6, 95.))*vec2(1., 1.25))); diffuseColor.rgb = conFlor(diffuseColor.rgb, vMundo.xz);'],
    ["new T.Mesh(losaDePlaza(), mate({ vertexColors: false, map: t }, { cabeza: RUIDO,", 'new T.Mesh(losaDePlaza(), mate({ vertexColors: false, map: t }, { cabeza: RUIDO + FLOR_DE_CAFE,'],
  ]), (t) => `${t}\n${lee('volcan-casas')}
/** El dibujo del suelo: cinco pétalos de piedra clara, su centro de barro y dos anillos. */
const FLOR_DE_CAFE = \`
  vec3 unaFlor(vec3 c, vec2 q, float R) { float r = length(q)/R, a = atan(q.y, q.x), p = abs(cos(a*2.5)); float gr = dot(c, vec3(.33));
    vec3 cal = vec3(.93,.87,.76)*(.42 + 1.05*gr), barro = vec3(.80,.36,.22)*(.42 + 1.15*gr), hoja = vec3(.20,.50,.44)*(.45 + 1.1*gr);
    float petalo = smoothstep(.02, -.02, r - .30 - .44*pow(p, .7)), h2 = smoothstep(.02, -.02, abs(r - .60) - .20*pow(1. - p, 2.2));
    c = mix(c, hoja, h2*.9); c = mix(c, cal, petalo*.92); c = mix(c, barro, smoothstep(.02, -.02, r - .22)*.92); c = mix(c, cal, smoothstep(.02, -.02, abs(r - .86) - .025)*.9); return mix(c, barro, smoothstep(.02, -.02, abs(r - .95) - .035)*.9); }
  vec3 conFlor(vec3 c, vec2 p) { vec2 a = p - vec2(-45.6, 104.2), b = p - vec2(-31.6, 104.6); if (dot(a, a) < 36.) c = unaFlor(c, a, 5.9); if (dot(b, b) < 32.) c = unaFlor(c, b, 5.4); return c; }\`;
const enNave = (x, z, r = 0) => { const { x: X, z: Z, w, d } = BENEFICIO; return Math.abs(x - X) < w / 2 + r && z > Z - d / 2 - r && z < Z + d / 2 + 2.6 + r || Math.hypot(x - X - CHIMENEA[0], z - Z - CHIMENEA[1]) < 1.3 + r; };
export { enNave };`],
  // La misma teja en lo demás: las casas de quienes llegan, sus obras, la escuela, el andén, las cabinas y lo del cerro.
  'barrio.js': [(t) => VIEJA.reduce((q, [de, a]) => q.replaceAll(de, a), t), pares([
    ["pino: [['#1c8074', '#14695f', '#2b9385', '#0f5a53', '#3ba394'], '#0d4d47']", "pino: [['#6d6a5a', '#7c7a66', '#5e5c50', '#88866f', '#6a7452'], '#47463d']"], ["lila: [['#7a5aa0', '#6c4e92', '#8a6ab0', '#614585', '#9a7ac0'], '#4e3770']", "lila: [['#a8685c', '#96584e', '#b97a6b', '#874c44', '#c08d7a'], '#6b3d36']"],
    ["azul: [['#3f6fa0', '#376291', '#4a7db0', '#2f5682', '#5a8cbd'], '#27486d']", "azul: [['#6d6572', '#5e5764', '#7d7581', '#524b58', '#8b838d'], '#443e49']"], ["miel: [['#e2a559', '#d6964a', '#ebb46c', '#c98a40', '#f0c282'], '#a9713a']", "miel: [['#c8925a', '#b98149', '#d6a56e', '#a87341', '#ddb584'], '#855a34']"],
  ])],
  ...Object.fromEntries(['barrio-obras.js', 'calles.js', 'casitas.js'].map((f) => [f, [(t) => VIEJA.reduce((q, [de, a]) => q.replaceAll(de, a), t)]])),
  'escuela.js': [pares([["['#d4573a', '#c84a32', '#dd6a48'][i % 3]", "['#a9523a', '#8f4231', '#bb6446'][i % 3]"]])], 'anden.js': [pares([["TEJA = '#c9502f'", "TEJA = '#a9523a'"]]), (t) => t.replaceAll("'#b9462a'", "'#8f4231'")],
  'teleferico.js': [pares([["i % 2 ? '#c1492f' : '#dd6a48'", "i % 2 ? '#8f4231' : '#b35c40'"], ["'#a83c2a', { y: H + 2.12", "'#7d4030', { y: H + 2.12"]])],
  'camino.js': [pares([["T1 = ['#d2512f', '#e0653c', '#c44829', '#e97848']", "T1 = ['#a9523a', '#bb6446', '#8f4231', '#a5794c']"], ["m.cil(0.16, 0.16, W, '#b9432a'", "m.cil(0.16, 0.16, W, '#7d4030'"], ["ZOCALO = '#c4573a'", "ZOCALO = '#6d6067'"], ["(j / 3) * D * s, T1[(i * 3 + j) % 4]]", "(j / 3) * D * s, Math.sin(i * 0.83 + w) + Math.sin(i * 0.31 + j * 1.9) + j * 0.22 > 1.25 ? (i % 2 ? '#6f8a44' : '#86a050') : T1[(i * 3 + j) % 4]]"]])],
  'vegetacion.js': [pares([["import { enBeneficio, follaje, hoja, hojasMate } from './pueblo.js';", "import { enBeneficio, enNave, follaje, hoja, hojasMate } from './pueblo.js';"], ['if (enBeneficio(x, z, r * s) ||', 'if (enBeneficio(x, z, r * s) || enNave(x, z, r * s) ||']])],
});
