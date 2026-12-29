// Los tres campamentos y la cumbre. La montaña no se toca: se cambian solo la casa de los 100 mil, la almeja del millón (y su sitio, que estaba bajo tierra), la llegada, la repisa de los hermanos y las estaciones del teleférico.
// Los modelos están en modelos/camp-*.js. Las tres casitas del arrecife son hijas de la casa caracola; CASITAS=0 enseña las de antes, de remolino. TORTUGA_VIVE=1 mueve a la tortuga, para comprobar que nada va sobre lo que se mueve (también apagada).
const CASITAS = process.env.CASITAS !== '0', VIVE = process.env.TORTUGA_VIVE;
export default ({ mas, entre, cambia, pares }) => {
  // El llano del millón: estaba en (36.4, 12.6), fuera del caparazón, y quedaba hundido en un pozo a 4 m de altura, veinte metros por debajo de donde llega «Tú». Va en un plato de coral, a la altura del camino, sin excavar la ladera.
  mas({ 'terreno.js': [pares([['torre: [36.4, 12.6, 2.8, 1, 1.2]', 'torre: [35, 6, 2.8, 1, 1.2]'], ['    rellanos: { cabana:', "    sueltos: ['torre'], piso: { torre: 26.6 },\n    rellanos: { cabana:"]])] });
  mas({ 'camino.js': [
    (t) => `import { casaCaracola, casita as casitaDeMar, NACAR } from './camp-casa.js';\nimport { almejaConPerla } from './camp-almeja.js';\nimport { bancaDeConcha, descanso, granAbanico, lamparaDeConcha, repisaDeCinco } from './camp-cumbre.js';\nimport { halosDeCampo, Movible } from './camp-comun.js';\n${t}`,
    (t) => cambia(t, '  repisa(c, 5.7, 3.9);\n', ''),
    // La llegada: la bandera, sola y por encima de todo; la banca de concha y la baranda de luces.
    (t) => entre(t, 'function llegada(m, v, ha, b, o) {', 'function propio(', `const CAMPO = { a: null, h: [] };
function llegada(m, v, ha, b, o) {
  const a = (CAMPO.a = new Movible()), h = (CAMPO.h = []), dos = (q, f) => m.en(q, () => a.en(q, f)); void v; void ha;
  // La cumbre: abanico por detrás, bandera a la izquierda y más alta que el abanico y que las aletas de la mochila.
  dos({ x: 8.9, y: 51.4, z: -13, rx: -0.04 }, () => granAbanico(m, a, h));
  { const x = 1.9, z = -10, y = altura(x, z) - 0.2; b.push([x, y, z, 71.2 - y, 1.35, NARANJA]); m.torno([[0.62, -0.1], [0.5, 0.16], [0.3, 0.3], [0.16, 0.5]], '#fff1dc', { x, y: y + 0.15, z, n: 12 }); }
  m.en({ x: 13.4, y: altura(13.4, -8) + 0.02, z: -8, ry: -0.35 }, () => bancaDeConcha(m));
  [[5.4, -4.4], [12.4, -2.6], [14.9, -4.6]].forEach(([x, z], i) => { const q = { x, y: altura(x, z), z, ry: (x - 10) * 0.06, s: 1.25 }; dos(q, () => lamparaDeConcha(m, a, h, { l: [0.05 + i * 0.07, 0.2 + i * 0.07] })); });
}
`),
    (t) => entre(t, '  const c = rellanos.cabana; caracola(m, v, ha,', "{ const [x, , z] = enCareyB(141, 0.55);", `  const c = rellanos.cabana, A = CAMPO.a, H = CAMPO.h, dos = (q, f) => m.en(q, () => A.en(q, f)), tt = rellanos.torre;
  { const q = { x: c.x + 0.2, y: c.y + 0.3, z: c.z - 0.6, ry: 0.02 }, k = Math.cos(q.ry), s = Math.sin(q.ry); dos(q, () => casaCaracola(m, A, H, { suelo: (a, b) => altura(q.x + a * k + b * s, q.z - a * s + b * k) - q.y })); }
  dos({ x: tt.x, y: tt.y, z: tt.z, ry: -0.12 }, () => almejaConPerla(m, A, H, { pie: 6.2 }));
  // Donde se para «Tú» al llegar: su ficha mide 4 m y la grada, metro y medio.
  descanso(m, { x: -21.29, y: 5.97, z: 55.15, ry: -0.325 }, altura, { a: 2.35, gradas: [9, 0.445, 0.205, 1.9] }); descanso(m, { x: 23.38, y: 27.4, z: 6.95, ry: 0.16 }, altura, { a: 2.25, z1: 3.6, gradas: [2, 0.34, 0.4, 1.8] });
  // Del camino al plato: tres gradas de coral.
  for (const [x, y, z, w] of [[28.4, 25.1, 7.9, 1.7], [29.4, 25.7, 7.5, 1.9], [30.3, 26.2, 7.1, 2]]) { m.bloque(w, 0.5, 1.7, x > 29 && x < 30 ? '#ffd9c4' : '#fff1dc', { x, y, z, ry: 0.3, r: 0.16 }); const p = Math.min(altura(x, z), y - 0.6) - 0.4; m.torno([[0.34, p], [0.26, mezcla(p, y, 0.4)], [0.4, y - 0.5], [0.72, y - 0.2]], ['#c9566a', '#ff8f7a'], { x, z, n: 10 }); } // cada una en su pie de coral
  `),
    (t) => cambia(entre(t, '  asiento(m, rellanos.osos, { arriba:', '\n}\n', '  { const o = rellanos.osos; dos({ x: o.x, y: o.y, z: o.z }, () => repisaDeCinco(m, A, H)); }'), 'return { malla, vidrio, halos: ha, banderas: banderas(b) };', 'return { malla, vidrio, halos: ha, banderas: banderas(b), campos: [CAMPO.a.malla(), halosDeCampo(CAMPO.h)] };'),
    // Tres corales del jardín que quedaban dentro del abanico y de la grada de abajo.
    pares([[", [4.4, -11, 1.2, 'naranja', 0]]", ']'], ["for (const [x, z, s, k] of [[-4.6, -1.4, 1.05, 'naranja'], [19,", 'for (const [x, z, s, k] of [[19,']]),
    // La bandera de la meta está siempre izada, como hoy: se ve desde el primer día. Lo que se abre al llegar es el abanico, con sus luces.
    (t) => cambia(t, 'uIza.y : uIza.z; transformed.x', 'uIza.y : 1.; transformed.x'),
    (t) => cambia(t, "    normal: 'nm = normalize(nm + vec3(cos(vMundo.x*2.1", "    brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*1.05, .62*uNoche);', // de noche no se apaga: es la meta\n    normal: 'nm = normalize(nm + vec3(cos(vMundo.x*2.1"),
    ...(CASITAS ? [(t) => entre(t, 'function caracola(m, v, ha, x, y, z,', '/** El millón: el mirador de la almeja.', `const HIJAS = { // cada una con su color y lo que se corre y se gira en su repisa para que la puerta quede a la vista: la lila huye del coral amarillo, y la turquesa, del sendero
  '#f7a58e': [{ ...NACAR, veta: '#ff9d8c', honda: '#e2584f', junta: '#ffd9cf', puerta: '#1f9fa0' }, 0, 0, 0], '#b48ae0': [{ ...NACAR, veta: '#b48ae0', honda: '#6f4bb8', junta: '#dccdf5', puerta: '#ff9ec2' }, -1.8, 0.4, -0.22], '#4fb3b0': [{ ...NACAR, veta: '#5cc4b4', honda: '#167a78', junta: '#c4ebe2', puerta: '#f0604f' }, -0.5, -0.2, 0.22] };
function caracola(m, v, ha, x, y, z, { s = 1, ry = 0, tono = ['', '#f7a58e'], luz = 3.4 } = {}) { const [C, dx, dz, dr] = HIJAS[tono[1]]; ambos(m, v, { x: x + dx, y, z: z + dz, ry: ry + dr, s }, () => { casitaDeMar(m, v, { C, s: s < 0.9 ? 0.8 : 1 }); ha.push([...enMundo(m, 2, 1.4, 2), luz]); }); }
`)] : []),
  ] });
  // Dónde se para «Tú» (el sendero no cambia). En los 100 mil, las gradas del descanso las sube de un tirón y espera arriba, no metido en ellas. En el millón, la pared del arrecife queda a un paso y las aletas de la mochila se le metían:
  // ahí se hace metro y medio hacia afuera, sobre el descanso, y vuelve al sendero al seguir.
  mas({ 'terreno.js': [pares([
    ['export function enLargo(s) {\n', "export function enLargo(s0) {\n  const P1 = PARADAS[1], P2 = PARADAS[2] + 4.5, s = s0 <= P1 - 3.5 || s0 >= P1 + 4.5 ? s0 : s0 < P1 - 0.6 ? mezcla(P1 - 3.5, P1 + 4.3, (s0 - P1 + 3.5) / 2.9) : mezcla(P1 + 4.3, P1 + 4.5, (s0 - P1 + 0.6) / 5.1);\n"],
    ['  return { p: p3, s, i: f > 0.5', '  { const u = tope(1 - Math.abs(s - P2) / 3), q = 1.5 * u * u * (3 - 2 * u); p3.x += 0.16 * q; p3.z += 0.99 * q; }\n  return { p: p3, s: s0, i: f > 0.5'],
  ])] });
  // El farol que caía en medio del descanso de los 100 mil va en su esquina de afuera, donde no estorba a la ficha.
  mas({ 'faroles.js': [(t) => cambia(t, '  void L; void altura; void lejosDelCamino;\n', "  for (const q of en) if (Math.hypot(q.x + 21.3, q.z - 55.1) < 2.3) { const a = -1.95, b = 2.3, k = Math.cos(-0.325), s = Math.sin(-0.325); q.x = -21.29 + a * k + b * s; q.z = 55.15 - a * s + b * k; q.y = 5.97; }\n  void L; void altura; void lejosDelCamino;\n")] });
  // El teleférico: las dos estaciones, las torres, los pórticos y el techo de la cabina.
  mas({ 'teleferico.js': [
    (t) => `import * as CE from './camp-estacion.js';\n${t}`,
    (t) => entre(t, '/** Una estación, con la salida de las cabinas hacia -z.', '/** Lo que mide una cabina,', `export const estacion = (m, v, suelo, piedra) => CE.estacion(m, v, suelo, piedra, { LADO, CAE, FIERRO });
export const torre = (m, y) => CE.torre(m, y, { LADO, ABRE: ABRE[2], FIERRO });
const portico = (m, y, pies) => CE.portico(m, y, pies, { LADO, FIERRO });
`),
    (t) => entre(t, "  m.pon(new T.SphereGeometry(1, 28, 8, 0, 6.2832, 0, Math.PI / 2), '#2a6fb4'", '  // La puerta, con su manija.', '  CE.techoDeCabina(m, y2 + 0.05, W * 0.645, D * 0.655);\n'),
    pares([["ROJO = '#dd4a34'", "ROJO = '#ee6350'"], ["'#9d2f24'", "'#b8443a'"], ["'#b9c0b8' : '#a5b0b0'", "'#f3dcc0' : '#e2c6aa'"], ["AMARILLO = ['#f0b04a', '#b8742a']", "AMARILLO = ['#f4bd55', '#a9803c']"], ["const MAD = '#a9683a', MADO = '#6e4026'", "const MAD = '#a58868', MADO = '#7c6249'"]]),
  ] });
  // Se abren cuando «Tú» llega y se recogen si baja, siempre poco a poco: 2.4 s los 100 mil, 3.2 s el millón y 4.4 s la cumbre.
  mas({ 'montar.js': [pares([
    ['ref.vidrio, ref.banderas, halos(', 'ref.vidrio, ref.banderas, ...ref.campos, halos('],
    [`    [['x', 'cabana'], ['y', 'torre']].forEach(([k, nombre], i) => {
      const s = PARADAS[i + 1] - 1, va = !guia || guia.abre > 0.5 || tu.s >= s ? 1 : 0;
      ponBandera(i, deUna ? va : iza[k] + Math.sign(va - iza[k]) * Math.min(dt / 1.6, Math.abs(va - iza[k])));`, `    [['x', 'cabana', 2.4], ['y', 'torre', 3.2], ['z', 'cumbre', 4.4]].forEach(([k, nombre, dura], i) => {
      const s = PARADAS[i + 1] - 1, va = fijas?.[i] ?? (tu.s >= s ? 1 : 0);
      ponBandera(i, deUna ? va : iza[k] + Math.sign(va - iza[k]) * Math.min(dt / dura, Math.abs(va - iza[k])));`],
    ['  function ponBandera(i, v) {\n    iza[i ? \'y\' : \'x\'] = v;', '  function ponBandera(i, v) {\n    iza[\'xyz\'[i]] = v;'],
    ['castShadow = iza.x === 1 && iza.y === 1;', 'castShadow = true;'],
    ['  function izaBanderas(dt, deUna,', '  let fijas = null; // en una foto, cuánto lleva abierto cada campamento\n  function izaBanderas(dt, deUna,'],
    ['  function mueve(dt = 0) {\n', '  function mueve(dt = 0) {\n    if (!guia) izaBanderas(dt, dt === 0 || reposo.matches);\n'],
    ['      banderas?.forEach((v, i) => ponBandera(i, v));', '      fijas = banderas ?? null; izaBanderas(0, true);'],
  ])] });
  // Para las fotos: los dos más chicos, sentados (tomas/camp-cinco.mjs). En la app ya existen; esto no hace nada ahí.
  mas({ 'enseres.js': [(t) => cambia(t, 'export const EN_MANO = {', "export const EN_MANO = {\n  sentado: (quien, alto) => { const g = globalThis.CINCO(T, quien, pielYLinea()); g.scale.setScalar(alto / 100); return g; },"), (t) => (/import \{[^}]*pielYLinea/.test(t) ? t : `import { pielYLinea } from './osos.js';\n${t}`)] });
  if (VIVE) mas({ 'camino.js': [(t) => `import { mueveTortuga, pesoDeTortuga } from './camp-tortuga.js';\n${cambia(t, "const g = m.geometria(); g.deleteAttribute('hueso'); const a = new T.Mesh(g, pielDeTortuga(", `const g = m.geometria(); g.deleteAttribute('hueso'); { const p = g.attributes.position, c = g.attributes.color, F = ${JSON.stringify({ saluda: { s: 1 }, atras: { s: -1 }, respira: { r: 1, t: 1 }, duerme: { d: 1, r: -1 }, mapa: {} }[VIVE] ?? {})}; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], w = pesoDeTortuga(...q), k = Math.max(w.cabeza, w.aleta, w.timon); p.setXYZ(i, ...mueveTortuga(q, F)); if (${VIVE === 'mapa'}) c.setXYZ(i, c.getX(i) * (1 - k) + k, c.getY(i) * (1 - k) + 0.12 * k, c.getZ(i) * (1 - k) + 0.1 * k); } } const a = new T.Mesh(g, pielDeTortuga(`)}`] });
};
