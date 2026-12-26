// La gente del mundo remendado, para verla sin tocar la app ni los otros mapas. Arma los vestidos `g-hoy` (el valle de siempre), `g-reino` y `g-remendado`, su propio mundo, con ella dentro.
//   node remendado-osos.mjs postales g-hoy tomas/remendado-osos.json /tmp/x     como `bocetos.mjs`: fotos del valle (`retratos`, los del estudio)
//   node remendado-hoja.mjs hoja /tmp/rey.png rey inventor                      seis lados, el contorno en negro y a 90 px, cada quien en su renglón
// Otra sesión que quiera a esta gente en su mapa: `import { conGente } from './remendado-osos.mjs'` y `V['mi-mapa'] = conGente(V['mi-mapa'])`.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`remendado: no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const pares = (l) => Object.assign((t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), { pares: l }); // `pares`, para remendado-a-fuente.mjs

/** Lo que el motor de los osos aprende para esta gente. Nadie más lo nota: sin esas opciones, cada oso sale igual que antes. */
const OSOS = [
  pares([
    // Las orejas que salen de una capucha, de una melena o de un casco.
    ["ala: [24.5, 95, -2, 8.6, 0.4] }", "ala: [24.5, 95, -2, 8.6, 0.4], capucha: [25.4, 97.4, -3, 9.4, 0.5], melena: [25, 95.5, -1, 9.2, 0.5], casco: [25, 97, -2, 8.8, 0.46] }"],
    ["const [ox, oy, oz, or, giro] = {", "if (o.orejas === 'no') { (m.orejas ??= [])[l < 0 ? 0 : 1] = [20 * l, 88, 0]; m.hueso = CABEZA; if (!o.careta) m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR)); continue; }\n    const [ox, oy, oz, or, giro] = {"],
    // Con careta no hace falta lo que ella tapa.
    ['if (!o.capucha) for (const [x, y, a, k, z] of', 'if (!o.capucha && !o.careta && !o.sinMechones) for (const [x, y, a, k, z] of'],
    ['m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR));\n    if (o.cejas', 'if (!o.careta) m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR));\n    if (o.cejas'],
    ["  m.pon(new T.SphereGeometry(1, 22, 14), HOCICO,", "  if (!o.careta) m.pon(new T.SphereGeometry(1, 22, 14), HOCICO,"],
    ["  m.sin(() => {\n    m.pon(new T.SphereGeometry(1, 18, 12), NARIZ", "  if (!o.careta) m.sin(() => {\n    m.pon(new T.SphereGeometry(1, 18, 12), NARIZ"],
    ["    if (o.ojos === 'felices') {", "    if (o.ojos === 'no') continue;\n    if (o.ojos === 'felices') {"],
    // Unas piernas propias, para quien se sienta en una silla.
    ['  patas(m, o);\n  alza(', '  if (o.patas) o.patas(m); else patas(m, o);\n  alza('],
    // Debajo de un traje entero no se ve el pelo: el torso va con menos lados y sin contorno. Con careta, tampoco la cabeza.
    ["    m.torno(TORSO, PELO, { sz: FONDO, n: 30 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });", "    if (o.traje) m.sin(() => m.torno(TORSO, o.traje === true ? PELO : o.traje, { sz: FONDO, n: 14 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 10 })); else m.torno(TORSO, PELO, { sz: FONDO, n: 30 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });"],
    ["  const g = new T.SphereGeometry(1, 32, 22), p = g.attributes.position;", "  const g = o.careta ? new T.SphereGeometry(1, 20, 12) : o.tapada ? new T.SphereGeometry(1, 26, 16) : new T.SphereGeometry(1, 32, 22), p = g.attributes.position;"],
    ["  g.computeVertexNormals();\n  m.pon(g, PELO);", "  g.computeVertexNormals();\n  if (o.careta || o.tapada) m.sin(() => m.pon(g, PELO)); else m.pon(g, PELO);"],
    // Una luz que solo se enciende de noche: los ojos del rey.
    ["borde*(.4 + .6*max(normal.y*.5 + .5, 0.));`,", "borde*(.4 + .6*max(normal.y*.5 + .5, 0.));\n    if (vColor.r < -5.) outgoingLight = mix(vec3(vColor.r + 10., vColor.gb)*.07, vec3(vColor.r + 10., vColor.gb)*1.25, uNoche);`,"],
    // El guante: la patita entera, de su color y sin almohadillas.
    ["  m.esfera(1, PELO, { y: 2.9 * gr, sx: 7.1 * gr", "  if (m.hierro) { manoHierro(m, l, gr, cierra); m.m = antes; return; }\n  const PIEL_M = m.guante ?? PELO;\n  m.esfera(1, PIEL_M, { y: 2.9 * gr, sx: 7.1 * gr"],
    ['(1 + 0.1 * Math.sin(Math.PI * u)), PELO, { n: 9, tramos: 5 });', '(1 + 0.1 * Math.sin(Math.PI * u)), PIEL_M, { n: 9, tramos: 5 });'],
    ['2.6 * gr, PELO, { n: 9, tramos: 5 });\n  if (cierra < 0.6) m.sin(', '2.6 * gr, PIEL_M, { n: 9, tramos: 5 });\n  m.palma?.(gr, cierra);\n  if (cierra < 0.6 && !m.guante) m.sin('],
    ["  mano(m, l, F, Y, Z, cierra, gr);\n  const giro", "  m.guante = o.guante; m.palma = o.enPalma; m.hierro = o.hierro;\n  mano(m, l, F, Y, Z, cierra, gr);\n  m.guante = m.palma = null;\n  const giro"],
    // Las piezas de una armadura: rígidas, cada una con su hueso, como las de verdad. `p(u, perfil, color, 'brazo' | 'codo' | 'mano')`: a qué altura del brazo y su contorno.
    ["  const corta = o.manga && largo < 0.5", "  o.placas?.((u, perfil, color, de = 'brazo', extra) => { const r = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), cur.getTangentAt(Math.min(1, u))), 'YXZ'), p = en(Math.min(1, u)), n = m.partes.length; m.en({ x: p[0], y: p[1], z: p[2], rx: r.x, ry: r.y, rz: r.z }, () => { m.torno(perfil.map(([a, b]) => [a > 0 ? piel(u) + a - 6 : 0, b]), color, { n: 14 }); extra?.(m, piel(u)); }); for (const g of m.partes.slice(n)) firmes.set(g, de === 'mano' ? (l < 0 ? MANO_I : MANO_D) : de === 'codo' ? HIJO[m.hueso] : m.hueso); }, l);\n  const corta = o.manga && largo < 0.5"],
    // Debajo de la manga, el brazo es del color del guante: si la muñeca se dobla, no asoma pelo.
    ["piel(mezcla(t0, 1, u)) - (o.manga ? 0.4 : 0), PELO, {", "piel(mezcla(t0, 1, u)) - (o.manga ? 0.4 : 0), o.guante ?? PELO, {"],
    // Un brazo que se estira lleva más vueltas y sus propios huesos (remendado-motor.js).
    ['N = 14, boca = (u)', 'KE = o.elastico ? 40 : K, N = 14, boca = (u)'],
    // Su hombro va con el cuerpo y su puño con la patita: si no, se estirarían con la manga. Y debajo no lleva pelo, que no se ve.
    ["  anillos.set(m.partes.at(-1), 13);\n", "  anillos.set(m.partes.at(-1), 13);\n  if (o.elastico) m.partes.length = n0;\n  const firmes = new Map();\n"],
    ["z: h.z, n: 14 });\n    if (o.puno) {", "z: h.z, n: 14 });\n    if (o.elastico) firmes.set(m.partes.at(-1), m.hueso);\n    if (o.puno) {"],
    ["      anillos.set(m.partes.at(-1), 17);", "      anillos.set(m.partes.at(-1), 17);\n      if (o.elastico) firmes.set(m.partes.at(-1), l < 0 ? MANO_I : MANO_D);"],
    ["    if (corta.includes(g)) continue;", "    if (corta.includes(g)) continue;\n    if (firmes.has(g)) { const w = g.attributes.hueso; for (let i = 0; i < w.count; i++) w.setX(i, firmes.get(g)); continue; }"],
    ["{ n: N, tramos: K, tapas: false });\n    anillos.set(m.partes.at(-1), N + 1);", "{ n: N, tramos: KE, tapas: false });\n    anillos.set(m.partes.at(-1), N + 1);"],
    ['w.setX(i, e >= 0.995 ? HIJO[B] : B + e);', 'w.setX(i, o.elastico ? (l < 0 ? 20 : 30) + 9.98 * u : e >= 0.995 ? HIJO[B] : B + e);\n      // Al estirarse, lo que la normal tenga a lo largo del brazo crece con él y el contorno se perdía: se deja solo la que mira hacia fuera.\n      if (o.elastico) { const N3 = g.attributes.normal, tg = cur.getTangentAt(u).transformDirection(m.m); for (let i = a; i < a + n; i++) { q.fromBufferAttribute(N3, i); q.addScaledVector(tg, -q.dot(tg)).normalize(); N3.setXYZ(i, q.x, q.y, q.z); } }'],
    ['{ h, c, f: F, giro, fija: o.fija };', '{ h, c, f: F, giro, fija: o.fija, elastico: o.elastico };\n  if (o.elastico) m.demas = true;'],
    ['const v = h.getX(i) % 100, a = Math.floor(v + 1e-4)', 'const v = h.getX(i) % 100;\n    if (v >= 20) { reparteDeMas(v, si, sw, i * 4); continue; }\n    const a = Math.floor(v + 1e-4)'],
    ['{ brazos: m.brazos, orejas: m.orejas, sentado: m.sentado }', '{ brazos: m.brazos, orejas: m.orejas, sentado: m.sentado, demas: m.demas, vuelo: m.vuelo }'],
    ['  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL)', '  if (art.demas) huesosDeMas(b, art, dy);\n  else if (art.vuelo) huesosDeFalda(b);\n  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL)'],
    // Sentada, las suelas quedan a la vista: claras, como las del osezno; oscuras parecían dos hoyos.
    ["bota: '#b03a5a', cejas: '#d2ab8c'", "bota: '#b03a5a', suela: '#ffe9e4', cejas: '#d2ab8c'"],
    // La falda que se dobla al sentarse (remendado-motor.js): lo que queda por fuera del torso, de la cintura al ruedo, obedece también a sus dos huesos.
    ['  const y0 = o.y ?? 7, r = o.r ?? 29, c = o.capas;', '  const y0 = o.y ?? 7, r = o.r ?? 29, c = o.capas;\n  m.vuelo = [y0, r];'],
    ['    const a = Math.floor(v + 1e-4)', '    if (m.vuelo && !m.demas && v === CUERPO && reparteFalda(g.attributes.position, i, m.vuelo, si, sw)) continue;\n    const a = Math.floor(v + 1e-4)'],
    ["import { AGARRE, gestos } from './gestos.js';", "import { AGARRE, gestos } from './gestos.js';\nimport { huesosDeFalda, huesosDeMas, reparteDeMas, reparteFalda } from './gestos.js';"],
    ['const SUELTOS = { globero:', 'const SUELTOS = { ...SUELTOS_R, globero:'],
    ['const SENTADOS = new Set([', `${lee('remendado-gente')}\nconst SENTADOS = new Set(['rey-trono', `],
  ]),
];
const GESTOS = [
  pares([
    ['monta = 0 } = {}) => {', 'monta = 0, sienta = 0, viento = 0, alarga = null, voltea = 0, vuela: flota = 0, bota = 0 } = {}) => {'],
    ['      // En una sola pata: el peso se va a la otra.', "      if (sienta) { cu.position.y -= SIENTA.baja * sienta; for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set(-1.32 * sienta, 0, 0.2 * l * sienta); p.position.set((9.6 + SIENTA.abre * sienta) * l, p.position.y - SIENTA.pata * sienta, (vuelo ? SIENTA.falda : SIENTA.sale) * sienta); pie.rotation.set((0.2 + 0.1 * sin(f * 1.7 + l)) * sienta, 0, 0); } } else pi.position.z = pd.position.z = 0;\n      vuelo?.(sienta);\n      b[0].rotation.z = Math.PI * voltea;\n      if (flota) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((l < 0 ? 0.16 : -0.1) * flota + 0.05 * sin(t * 1.7 + l) * flota, 0, 0.05 * l * flota); pie.rotation.set((0.5 + 0.06 * sin(t * 2.1 + l)) * flota, 0, 0); }\n      if (bota) fd.rotation.x -= 0.6 * bota; // la punta, al compás; el talón, en el suelo\n      // En una sola pata: el peso se va a la otra."],
    // El rey, en su trono: las botas se mecen despacio y solo hacia adelante; detrás está el asiento.
    ['    // Los brazos, de reposo.', "    if (quien === 'rey-trono') for (const [p, q] of [[pi, 0], [pd, 2.4]]) p.rotation.set(-0.17 * paso(-0.2, 1, sin(f * 0.9 + q)), 0, 0);\n    // Los brazos, de reposo."],
    ['      rodea(a.meta);\n      llega(a);', '      rodea(a.meta);\n      if (a.tiras) a.tiras.alarga(alarga && alarga.lado === (a.l < 0 ? 0 : 1) ? alarga : null, a, dy);\n      llega(a);\n      a.tiras?.sigue(a, E, W, dy);'],
    ['  const [zurdo, diestro] = brazos;', '  const [zurdo, diestro] = brazos;\n  if (art.demas) for (const a of brazos) if (art.brazos[a.l < 0 ? 0 : 1].elastico) { a.giro0 = art.brazos[a.l < 0 ? 0 : 1].giro; a.tiras = brazoLargo(a, b, dy); }\n  const capa = art.demas ? capaQueCuelga(b) : null, vuelo = art.vuelo && !art.demas ? faldaQueSeDobla(b) : null;'],
    ['    ca.position.y = base[2].y + res * 0.35', '    capa?.(t + fase, { anda, viento, gira: cu.rotation.y, cae: sal });\n    ca.position.y = base[2].y + res * 0.35'],
  ]),
  (t) => `${t}\n${lee('remendado-motor')}`,
];
const COSAS = [(t) => cambia(t, "import { mate } from './materiales.js';", "import { mate, U as UR } from './materiales.js';"), (t) => cambia(t, "import { hilo, piscucha } from './enseres-ano.js';", "import { banderines, EN_MANO_ANO, hilo, piscucha } from './enseres-ano.js';"), (t) => cambia(t, 'export const UTILERIA = {', `${lee('remendado-cosas')}\nexport const UTILERIA = {\n  ...DEL_REMENDADO,`)];
/** En el estudio, una cosa puede traer su propia postura: es la del brazo que se estira. */
const ESTUDIO = [(t) => cambia(t, 'cosa(c), manos[l])', 'cosa(c), toma(c.toma) ?? manos[l])'), (t) => cambia(t, 'window.listo = true;', "window.pesa = (q) => { let n = 0, d = 0; oso(q).obj.traverse((c) => { if (c.isMesh) { d++; n += c.geometry.index.count / 3; } }); return [n, d]; };\nwindow.listo = true;")];

/** En una toma del valle: `faroles`, cuánto hay encendido de cada uno de los seis de la plaza (en el orden de la ronda, luces.js); `tiempo`, la lluvia y el gris de ese cuadro; `destello`, el fogonazo. */
const VALLE = pares([
  ['      horaFoto = aguja ?? {', '      const { faroles: enc, tiempo: cl, destello = 0, sinBichos, tren: tR, petalos = 0 } = arguments[0]; (globalThis.petalosR ??= { value: 0 }).value = petalos; globalThis.farolR = enc; globalThis.trenR = tR; globalThis.sinBichos = sinBichos;\n      if (cl) tiempo.pon(cl, true);\n      horaFoto = aguja ?? {'],
  ['mezclaHoras(LISTAS[a], LISTAS[b], k) : luzDelPaso(seguida);\n      alumbra();', 'mezclaHoras(LISTAS[a], LISTAS[b], k) : luzDelPaso(seguida);\n      alumbra();\n      if (destello) { cen.intensity *= 1 + 1.5 * destello; rel.intensity *= 1 + 3 * destello; UC.uGris.value *= 1 - 0.4 * destello; }'],
]);
/** `petalos`: cuántos segundos van atrasados los pétalos de la boda (los que el hechicero les quitó). Su reloj es el de todos menos ese atraso. */
const PETALOS = pares([['uniforms: { ...U, uFuerza: fuerza },\n    vertexShader: `attribute vec4 k; attribute vec3 c; uniform float uTiempo, uFuerza;', 'uniforms: { ...U, uFuerza: fuerza, uAtras: petalo ? (globalThis.petalosR ??= { value: 0 }) : { value: 0 } },\n    vertexShader: `attribute vec4 k; attribute vec3 c; uniform float uTiempo, uFuerza, uAtras;'], ['float u = fract(uTiempo*(.11 + .06*k.x) + k.y), t = uTiempo*(2.4 + k.z*2.4) + k.x*40.;', 'float T = uTiempo - uAtras, u = fract(T*(.11 + .06*k.x) + k.y), t = T*(2.4 + k.z*2.4) + k.x*40.;']]);
/** `sinBichos`: el perro y el gato de la plaza, fuera de la toma. */
const BICHOS = pares([["{ perro: toca !== 'perro' && solo, gato: enBanca,", "{ perro: toca !== 'perro' && solo && !globalThis.sinBichos, gato: enBanca && !globalThis.sinBichos, yaEsta: true,"], ['yaEsta: deGolpe, gatoYa }', 'gatoYa }']]);
const LUCES = pares([['    RONDA.forEach(([i], k) => { LAMPARAS[i].w = alcance[k] * prende[k]; U.uFarol.value[k] = prende[k]; });', '    RONDA.forEach(([i], k) => { const f = globalThis.farolR?.[k] ?? prende[k]; LAMPARAS[i].w = Math.max(0.001, alcance[k] * f); U.uFarol.value[k] = f; });']]);

/** El tren, a las órdenes de una toma: `tren: { s, cada, tumba, humo, brio, gris }`, listas de por dónde iba la máquina hace 0, `cada`, 2·`cada`… segundos, cuánto se tuerce la chimenea y cómo sale el humo. La chimenea va aparte, con un aro para la llave. */
const TREN = pares([
  ["  m.torno([[0.2, 0], [0.17, 0.5], [0.24, 0.62], [0.36, 0.82], [0.36, 0.92], [0.27, 0.92], [0.22, 0.7]], AO, { x: 1.35, y: 1.86, n: 18 });", "  { const c = new Modelo(); c.torno([[0.2, -0.06], [0.2, 0], [0.17, 0.5], [0.24, 0.62], [0.36, 0.82], [0.36, 0.92], [0.27, 0.92], [0.22, 0.7]], AO, { n: 18 }).torno([[0.17, 0.3], [0.235, 0.32], [0.235, 0.42], [0.17, 0.44]], O, { n: 18 }); for (let i = 0; i < 6; i++) c.cil(0.035, 0.035, 0.05, AO, { x: Math.cos(i * 1.047 + 0.3) * 0.24, y: 0.37, z: Math.sin(i * 1.047 + 0.3) * 0.24, rx: Math.PI / 2, ry: -i * 1.047 - 0.3 + Math.PI / 2, n: 6 }); m.chimenea = c; m.torno([[0.3, 0], [0.27, 0.09], [0.2, 0.1]], O, { x: 1.35, y: 1.9, n: 18 }); }"],
  ["    g.add(a, b);\n    G.add(g);", "    g.add(a, b);\n    if (m.chimenea) { chimenea = new T.Mesh(m.chimenea.geometria(), mm); chimenea.position.set(1.35, 1.9, 0); chimenea.castShadow = true; g.add(chimenea); }\n    G.add(g);"],
  ["  let atras = 0;\n  for (const [m, v, largo] of", "  let atras = 0, chimenea = null;\n  const gris = new T.Color();\n  for (const [m, v, largo] of"],
  ["  const va = (t) => {\n", "  const va = (t) => {\n    const R = globalThis.trenR, en = R && ((l, e) => { const k = Math.min(l.length - 1.001, Math.max(0, e / R.cada)), i = Math.floor(k); return l[i] + (l[i + 1] - l[i]) * (k - i); });\n    if (R) return { s: R.s[0], antes: (e) => en(R.s, e), desde: 60 + t, y: -1, R, en };\n"],
  ["    const { s, antes, desde } = va(t), corre", "    const { s, antes, desde, R, en: de } = va(t), corre"],
  ["    piezas.forEach(([g, d]) => {\n      const q = s - d", "    chimenea.rotation.z = -(R?.tumba[0] ?? 0);\n    piezas.forEach(([g, d]) => {\n      const q = s - d"],
  ["sc = antes(edad) + 1.35, brio = paso(0, 2.2, sc - antes(edad + 0.4) - 1.35);", "tu = R ? de(R.tumba, edad) : 0, sc = antes(edad) + 1.35 + 0.95 * Math.sin(tu), brio = R ? de(R.brio, edad) : paso(0, 2.2, sc - antes(edad + 0.4) - 1.35);\n      hg.setColorAt(i, gris.setScalar(R ? de(R.gris, edad) : 1));"],
  ["(0.42 + 0.58 * brio); // parado, apenas resopla\n      M.makeScale(r, r * 0.92, r).setPosition(p.x - vida * 1.1 +", "(R ? 0.08 + 0.92 * brio : 0.42 + 0.58 * brio);\n      M.makeScale(r, r * 0.92, r).setPosition(p.x - vida * (R ? 3.4 : 1.1) - (R ? 0.95 * Math.sqrt(vida) : 0) +"],
  ["VIA + 2.85 + Math.sqrt(vida) * 2.3", "VIA + 2.85 - 0.95 * (1 - Math.cos(tu)) + Math.sqrt(vida) * 2.3"],
  ["    hg.instanceMatrix.needsUpdate = true;\n  };\n  return G;", "    hg.instanceMatrix.needsUpdate = true;\n    if (hg.instanceColor) hg.instanceColor.needsUpdate = true;\n  };\n  return G;"],
  ["outgoingLight = mix(outgoingLight*.9, hu, .5 + .25*normal.y);' }", "\\n#ifdef USE_COLOR\\n hu *= vec3(vColor); outgoingLight *= vec3(vColor);\\n #endif\\n outgoingLight = mix(outgoingLight*.9, hu, .5 + .25*normal.y);' }"],
]);
/** El mismo mapa, con esta gente dentro. */
export const conGente = (V) => ({ ...V, 'osos.js': [...(V['osos.js'] ?? []), ...OSOS], 'gestos.js': [...(V['gestos.js'] ?? []), ...GESTOS], 'utileria.js': [...(V['utileria.js'] ?? []), ...COSAS], 'retrato.js': [...(V['retrato.js'] ?? []), ...ESTUDIO], 'montar.js': [...(V['montar.js'] ?? []), VALLE], 'luces.js': [...(V['luces.js'] ?? []), LUCES], 'visitas.js': [...(V['visitas.js'] ?? []), BICHOS], 'tren.js': [...(V['tren.js'] ?? []), TREN], 'enseres-ano.js': [...(V['enseres-ano.js'] ?? []), PETALOS] });
/** Para esbuild: cambia el texto de la fuente al vuelo. */
export const enchufe = (cambios) => ({ name: 'gente', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => { const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8'); for (const f of l) t = typeof f === 'function' ? f(t) : cambia(t, f[0], f[1]); return { contents: t, loader: 'js' }; }); } });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { VESTIDOS } = await import('./vestidos.mjs');
  VESTIDOS['g-hoy'] = conGente(VESTIDOS.hoy ?? {});
  VESTIDOS['g-reino'] = conGente(VESTIDOS['m-reino-b']);
  VESTIDOS['g-remendado'] = conGente(VESTIDOS['m-remiendo-a']);
  await import('./bocetos.mjs');
}
