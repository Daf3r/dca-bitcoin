// (Boceto 56) «Los pinares»: dos composiciones. `m-pinares-a`, la aldea colgada, con la montaña de `m-pinar`; `m-pinares-b`, la garganta, con montaña nueva (montes/garganta.js).
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE } from './volcan.mjs';
import { mundoDePinares } from './pinares-mundo.mjs';
export const pinares = (V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, GRANITO, conNubes, teleferico, cambia, entre }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a, todos]) => (todos ? q.replaceAll(de, a) : cambia(q, de, a)), t);
  const fuera = (t, de) => { const i = t.indexOf(de); if (i < 0) throw new Error(`no encuentro ${de}`); const j = t.indexOf('\n}\n', i); return t.slice(0, i) + t.slice(j + 3); };
  // Los dos refugios de siempre se quitan: cada composición trae los suyos.
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  const tinta = (t, { techo, filo, laca }) => t.replace(/\/\*TECHO\*\/\[[^\]]*\]/, JSON.stringify(techo)).replace(/\/\*FILO\*\/'[^']*'/, `'${filo}'`).replace(/\/\*LACA\*\/'[^']*'/, `'${laca}'`);
  /** Un abeto de conos, ligero. */
  const ABETO = (tonos) => ['export function pino(n = 9) {', `export function pino(n = 9) { const m = new Modelo(); void n; m.cil(0.12, 0.17, 1.1, '#6b4a38', { y: 0.4, n: 5, abierto: true });
  for (const [y, r, h, a] of [[1.35, 1.28, 1.7, 0], [2.35, 1.02, 1.6, 0.5], [3.3, 0.74, 1.4, 1.1], [4.15, 0.45, 1.25, 1.7]]) m.pon(new T.ConeGeometry(r, h, 7), ${JSON.stringify(tonos)}, { y, ry: a, rz: 0.03 * (a - 0.8) }); return m.geometria(); }\nfunction pinoDeSiempre(n = 9) {`];
  const PINOS = (alto, bajo) => [['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', `${JSON.stringify(alto)}[Math.floor(az() * ${alto.length})]`], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22).getStyle()', `${JSON.stringify(bajo)}[Math.floor(az() * ${bajo.length})]`],
    // En la peña solo crecen los pinos viejos, que van aparte.
    ['if (y < 14 && az() < 0.24) arboles', 'if (y > 24) continue;\n    if (y < 14 && az() < 0.24) arboles'], ['if (y < 0.5 || (izq &&', 'if (y > 24 || y < 0.5 || (izq &&']];
  // Los arces, las matas y el cafetal, con menos caras: se ven igual de lejos y dejan sitio para las fiestas y las paradas (de 3.48 a 3.2 millones).
  const LIGERAS = [["{ n: 7, tramos: 5 });\n  follaje(m, 0, 2.05, 0, 0.98, ['#9aa79a', '#ffffff'], semi);\n  for (let i = 0; i < 4; i++) {\n    const a = i * 1.57 + az();", "{ n: 5, tramos: 3 });\n  follaje(m, 0, 2.05, 0, 0.98, ['#9aa79a', '#ffffff'], semi, true);\n  for (let i = 0; i < 3; i++) {\n    const a = i * 2.09 + az();"],
    ["  follaje(m, 0.5, 0.2, 0.12, 0.44, ['#93a493', '#f4f4f0'], 2, true);\n  if (sola) return m.geometria();\n", "  if (sola) return m.geometria();\n"], ["m.esfera(0.062, '#ffd86b', { y: 0.47, n: 6, m: 4 });", "m.esfera(0.062, '#ffd86b', { y: 0.47, n: 5, m: 3 });"]];
  /** El suelo: musgo hondo, helecho claro y, bajo los pinos, la cama de agujas. */
  const MUSGO = ['      // Huerto: surcos de tierra y hojas.', `      { float bz = fbm(P.xz*.075 + 2.), bq = ruido(P.xz*.62 + 11.), bf = ruido(P.xz*2.3), bt = fbm(P.xz*.09 + 21.); vec3 hondo = vec3(.085,.205,.085), claro = vec3(.215,.355,.105), helecho = vec3(.36,.455,.135), aguja = vec3(.33,.205,.115);
        prado = mix(hondo, claro, smoothstep(.36, .62, bz + (bq - .5)*.22)); prado = mix(prado, helecho, smoothstep(.60, .74, bt*.7 + bf*.3)*.8); prado = mix(prado, aguja, smoothstep(.50, .62, ruido(P.xz*.16 + 5.)*.72 + bq*.28)*smoothstep(8., 14., P.y)*.75); prado *= .92 + .16*smoothstep(.3, .6, bf); }
      // Huerto: surcos de tierra y hojas.`];
  /** Las casas del pueblo: zócalo de tablas oscuras, paño claro y maderos a la vista. */
  const CASAS = [["    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });", "    void lado; m.pon(bloqueCasa(w, h, d), color, { y: h / 2 }).caja(w + 0.08, h * 0.4, d + 0.08, MADERO[1], { y: h * 0.2 }).caja(w + 0.14, 0.16, d + 0.14, MADERO[2], { y: h * 0.41 }).caja(w + 0.14, 0.2, d + 0.14, MADERO[2], { y: h - 0.1 });\n    for (const a of [-1, -0.34, 0.34, 1]) for (const b of [-1, 1]) if (Math.abs(a) === 1 || b < 0) m.caja(0.2, h, 0.2, MADERO[2], { x: (a * w) / 2, y: h / 2, z: (b * d) / 2 });"],
    (t) => { const C = ['#f2e3c4', '#e9d3a8', '#f4ead2', '#e6c9a0', '#efdcb8', '#dfc39a']; let i = 0; return t.replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/'#[0-9a-f]{6}'(?=, '#)/g, () => `'${C[i++ % C.length]}'`) + d); }];
  /** Lo demás del valle que lleva techo, del color de este pueblo: la torre del reloj, la estación del teleférico y el andén. */
  const tejados = ({ techo: [a, b, c], filo }, copa) => ({ 'pueblo.js': [["VERDE = ['#2f7f78', '#256c69', '#3b9087']", `VERDE = ['${a}', '${b}', '${c}']`], ["['#3d7f3f', '#7fb552']", JSON.stringify(copa), true]], 'teleferico.js': [["TEJA = '#1d7f80'", `TEJA = '${a}'`], ["'#1a7274' : '#23908f'", `'${b}' : '${c}'`], ["'#125a5e'", `'${filo}'`]], 'anden.js': [["TEJA = '#c9502f'", `TEJA = '${a}'`], ["'#b9462a'", `'${b}'`, true]] });
  const cose = (l) => (t) => l.reduce((q, e) => (typeof e === 'function' ? e(q) : cambia(q, e[0], e[1])), t);
  // El vestido `pinar` trae la calle de negocios nuevos (calles.js, osos.js), que importa en círculo y no abre dentro de la app: aquí solo se toma su iglesia de troncos.
  { const { 'osos.js': _o, 'calles.js': _c, 'pueblo.js': p, ...resto } = V.pinar, ult = p.at(-1); V['pinar-solo'] = { ...resto, 'pueblo.js': [...p.slice(0, -2), (t) => ult(t).replace("import { propiosEn } from './calles.js';\n", '')] }; }
  const base = (forma, cual, { color, piedra, cama, tele, bandera, granito = GRANITO, suelo = [], vege = [], pueblo = [] }) => con('pinar-solo', {
    'terreno.js': [terreno(forma)],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", `from './terreno.js';\nimport { ${cual === 'garganta-piezas' ? 'filos, cantoDe, enTerraza, ESCALERA, NIVEL as NIVEL_T, BANCAL, bordeDe, bordoEn, ESTANQUES, orillaDe' : 'filos'} } from './terreno.js';`), piezas(cual, { cama, piedra, bandera }, (q) => tinta(`${lee('pinares-comun')}\n${lee('pinares-techo')}\n${cual === 'garganta-piezas' ? lee('pinares-bancales') : ''}\n${q}`, color)), ...PROPIOS],
    // El farol de papel que alguien lleva en la mano se enciende de noche: la piel de los osos reconoce ese color.
    'osos.js': [(t) => `${t}\n${lee('pinares-gente')}\n${lee('pinares-gente-2')}\n${lee('pinares-vecinos')}`, ['    if (ropa) m.tinte = tinte(q, ropa);', "    LIBRE_P.si = ropa === 'libre'; if (ropa && !LIBRE_P.si) m.tinte = tinte(q, ropa);"], ["uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));`", "uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));\n    outgoingLight = mix(outgoingLight, vec3(1.25, .82, .34)*(.86 + .24*max(normal.z, 0.)), (1. - smoothstep(.015, .045, distance(diffuseColor.rgb, vec3(1., .716, .254))))*uNoche);`"]],
    ...COMUN, 'vegetacion.js': [...COMUN['vegetacion.js'], ABETO(['#93a89c', '#ffffff']), ...LIGERAS, ...vege], 'suelo.js': [roca(granito), ...TIERRA, (t) => cambia(t, 'nieve = 47', 'nieve = 99'), MUSGO, ...suelo], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES, 'lejania.js': conNubes,
    'pueblo.js': [(t) => fuera(t, 'export function tejado('), cose(CASAS), ...pueblo, (t) => `${t}\n${tinta(lee('pinares-pueblo'), color)}\n${tinta(lee('pinares-techo'), color).replace(/(const|function) (aro_|aguaCurva)/g, '$1 $2')}`],
    'util.js': [['  r = Math.min(r, w / 2, h / 2, d / 2);\n', '  r = Math.min(r, w / 2, h / 2, d / 2);\n  if (r < 0.04) return caja(w, h, d);\n']], 'tren.js': [['m.bloque(0.46, k === 6 ? 0.78 : 0.56, 0.16,', 'm.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16,']],
  });
  const PIEDRA = { losa: ['#ddccb4', '#c9b79f', '#ebdcc6', '#b7a792'], grada: ['#e6d6bd', '#cbb99f'], muro: ['#b9a698', '#a59286', '#c8b6a5', '#94827a'], canto: { tonos: ['#a3948b', '#bcada0', '#8b7d76', '#cfc2b2'], cubre: 0.45, alto: 0.24 }, tablas: [27, 9.5], fin: 3, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5c8f45', '#7dab55', '#4a7c3c'], hastaMata: 60 };
  const JADE = { techo: ['#2f7f78', '#256c69', '#3b9087'], filo: '#1c5152', laca: '#c4472c' };
  V['m-pinares-a'] = base('pinar', 'aldea-piezas', { color: JADE, piedra: PIEDRA, cama: '#6b5a4c', tele: [62, 25], bandera: [-2.5, -1.6, 9.6], vege: PINOS(['#2f6b52', '#3b7a58', '#28604d', '#4a8a5c', '#35735a'], ['#28604d', '#2f6b52', '#3b7a58', '#235646']) });
  V['m-pinares-b'] = base('garganta', 'garganta-piezas', { color: { techo: ['#526577', '#465867', '#617688'], filo: '#2b3843', laca: '#c4472c' }, piedra: PIEDRA, cama: '#6b5a4c', tele: [62, 28], bandera: [-2.5, -1.6, 9.6],
    vege: PINOS(['#2f6b52', '#3b7a58', '#28604d', '#4a8a5c', '#35735a'], ['#28604d', '#2f6b52', '#3b7a58', '#235646']), granito: { ...GRANITO, color: GRANITO.color.replace('vec3(.46,.36,.34), vec3(.72,.60,.52)', 'vec3(.50,.345,.34), vec3(.80,.625,.56)').replace('vec3(.70,.60,.52), (1. - muro)*.6', 'vec3(.74,.60,.53), (1. - muro)*.6') } });
  const mas = (n, o) => { for (const [f, l] of Object.entries(o)) V[n][f] = [...(V[n][f] ?? []), ...l]; };
  mas('m-pinares-b', tejados({ techo: ['#526577', '#465867', '#617688'], filo: '#2b3843' }, ['#a3342b', '#ec6a3d']));
  // En la garganta el último puente pasa por encima de la aguja: el campamento se busca también por su altura, o «Tú» aparece arriba, en el pino.
  mas('m-pinares-b', { 'terreno.js': [["const junto = ({ x, z }) => camino.reduce((m, n, i) => { const d = Math.hypot(n.p.x - x, n.p.z - z);", "const junto = ({ x, y, z }) => camino.reduce((m, n, i) => { const d = Math.hypot(n.p.x - x, n.p.y - y, n.p.z - z);"]] });
  mundoDePinares(mas, { lee, pares, cambia, V });
  mas('m-pinares-a', tejados(JADE, ['#c07d18', '#ffcf52']));
  for (const n of ['m-pinares-a', 'm-pinares-b']) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(n, ligera); }
};
