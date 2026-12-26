// Los diez, pasados al código de la app de hoy: `node remendado-a-fuente.mjs <valle3d de main> <carpeta>`. Escribe en <carpeta> los archivos nuevos y los que cambian, ya con el hueso 18, para copiarlos y
// repasarlos: no toca la app. Sale de lo mismo que los bocetos (montes/remendado-*.js y remendado-osos.mjs), así que no hay dos versiones. Si algo de `main` cambió, dice qué no encontró.
//   lo común:  huesos-de-mas.js y aparte.js, nuevos; osos.js, gestos.js, peso.js, mundo.js, tren.js y enseres-ano.js, con lo suyo dormido
//   del mundo: remiendo/los-diez.js (la entrada del archivo aparte), remiendo/gente-diez.js y remiendo/cosas-diez.js
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conGente } from './remendado-osos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), monte = (n) => readFileSync(join(aqui, `montes/remendado-${n}.js`), 'utf8');
const una = (t, de, a, donde) => { if (t.split(de).length !== 2) throw new Error(`${donde}: ${t.split(de).length - 1} veces «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const varias = (t, l, donde) => l.reduce((q, [de, a]) => una(q, de, a, donde), t);
/** Los parches del boceto, con lo que cambia de hoy: [en el boceto, en la app]. `null`, sobra. */
const pasa = (parche, texto, arreglos) => { let t = texto; for (const [de, a] of parche.pares) { const r = arreglos.find(([q]) => de.startsWith(q)); if (r?.[1] === null) continue; const [d2, a2] = r ? r[1](de, a) : [de, a]; t = una(t, d2, a2, de.slice(0, 40)); } return t; };

/** Las clases de three que piden los archivos aparte: el valle se las presta, para no llevar otra copia. */
const clases = (...l) => [...new Set(l.flatMap((t) => [...t.replace(/\/\/.*$/gm, '').matchAll(/\bT\.([A-Z]\w+)/g)].map((m) => m[1])))].sort();

export function aFuente(valle) {
  const lee = (n) => readFileSync(join(valle, 'fuente', n), 'utf8'), P = conGente({}), S = {};
  // ── Los huesos de más ──
  let m = monte('motor');
  m = varias(m, [
    ['// Al pasarlo a la app: `main` ya usa el hueso 17 para la falda, así que aquí DESDE sería 18 (y CAPA y los 20 a 50 de `hueso` siguen igual).\n', ''],
    ['Huesos de más, del 17 en adelante', 'Huesos de más, del 18 en adelante'], ['DESDE = 17', 'DESDE = 18'], ['function brazoLargo', 'export function brazoLargo'], ['function capaQueCuelga', 'export function capaQueCuelga'], [' Este texto entra en gestos.js.', ''],
  ], 'motor');
  m = `${m.slice(0, m.indexOf('// ── La falda, al sentarse.'))}// ── La falda, al sentarse. El ruedo es la falda de siempre (el hueso 17, que mueve peso.js): baja al suelo y se abre. El regazo (18) cuelga de ella y la sube por delante, encima de las patas:
// así los zapatos salen por debajo. Cuánto obedece cada punto sale de dónde está; de pie, el regazo está quieto y la falda es la de siempre. ──
/** Sentado en el suelo, en medidas de oso: cuánto baja el cuerpo, cuánto bajan, se abren y salen las patas (y con falda, que es más ancha, cuánto más). */
export const SIENTA = { baja: 8.6, pata: 6.6, abre: 2.4, sale: 7, falda: 13 };
const CINTURA = 33, REGAZO = [8, 25];
/** De lo que un punto obedece a la falda (\`e\`, de 0 a 1), cuánto es del regazo: solo lo que queda por fuera del torso y por delante. */
export function delRegazo(pos, i, [y0, r], e) {
  const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i) / 0.9, R = Math.hypot(x, z), en = y > y0 + 17 ? mezcla(23.4, Math.max(r - 6, 25), tope((33 - y) / (16 - y0))) : mezcla(Math.max(r - 6, 25), r, tope((y0 + 17 - y) / 17) ** 1.3);
  if (y > CINTURA || R < en - 1.4) return 0;
  const a = Math.abs(Math.atan2(x, z));
  return e * paso(1.25, 0.66, a) * (1 - 0.85 * paso(0.5, 0.1, a));
}
export function huesoDelRegazo(b) { const h = new T.Bone(); h.position.set(0, REGAZO[0] - CINTURA, REGAZO[1]); b[17].add(h); b.push(h); }
/** Al final de cada cuadro, después de que peso.js puso la falda. \`k\`, cuánto se ha sentado. */
export function sientaFalda(falda, regazo, k) {
  const a = 1 + 0.13 * k, y = 1 - 0.1 * k;
  falda.scale.set(falda.scale.x * a, y, falda.scale.z * a);
  if (regazo) { regazo.position.set(0, (REGAZO[0] + 25 * k ** 0.8 - CINTURA) / y, (REGAZO[1] + 4 * k) / a); regazo.scale.set(1 / a, 1 / y, 1 / a); regazo.rotation.x = -0.5 * k; }
}
`;
  S['huesos-de-mas.js'] = `import * as T from 'three';\nimport { mezcla, paso, tope } from './util.js';\n\n${m.replace('const mezclaN = (a, b, t) => a + (b - a) * t;\n', '').replaceAll('mezclaN', 'mezcla').replace('const NB = 9', 'const { cos, sin } = Math, UNO = new T.Quaternion();\nconst NB = 9')}`;

  // ── osos.js ──
  let o = pasa(P['osos.js'][0], lee('osos.js'), [
    ["import { AGARRE, gestos }", (de) => [de, `${de}\nimport { delRegazo, huesoDelRegazo, huesosDeMas, reparteDeMas } from './huesos-de-mas.js';\nimport { SE_SIENTAN } from './mundo.js';`]],
    ['const SUELTOS = { globero:', null], // SUELTOS_R quedó vacío
    ['const SENTADOS = new Set([', null], // lo pone los-diez.js al llegar
    ["  m.esfera(1, PELO, { y: 2.9 * gr", (de, a) => [de, a.replace('manoHierro(m,', 'm.hierro(m,')]], // la mano de hierro la trae el traje: `hierro` es la función
    ['  const y0 = o.y ?? 7, r = o.r ?? 29, c = o.capas;', null], // main ya guarda m.falda y m.vuelo
    ['    const a = Math.floor(v + 1e-4)', null],
    ["bota: '#b03a5a', cejas", null], // la suela clara, abajo: solo donde se sienta
    ['  const obj = new T.Group(), cuerpo', (de) => [de, `  if (art.demas) huesosDeMas(b, art, dy);\n  else if (art.regazo) huesoDelRegazo(b);\n${de}`]],
    ['{ brazos: m.brazos, orejas', (de) => [de, '{ brazos: m.brazos, orejas: m.orejas, sentado: m.sentado, demas: m.demas, regazo }']],
    ['const v = h.getX(i) % 100, a = ', (de) => [`${de}, r = Math.max(0, v - a);`, `const v = h.getX(i) % 100;\n    if (v >= 20) { reparteDeMas(v, si, sw, i * 4); continue; }\n    const a = Math.floor(v + 1e-4), r = Math.max(0, v - a);`]],
  ]);
  o = varias(o, [
    ["bota: '#b03a5a', cejas: '#d2ab8c'", "bota: '#b03a5a', ...(SE_SIENTAN.includes('osezna') && { suela: '#ffe9e4' }), cejas: '#d2ab8c'"],
    ['  const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);', "  const regazo = !m.demas && m.vuelo && SE_SIENTAN.includes(quien.split('~')[0]) ? [m.falda, m.vuelo] : null;\n  const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);"],
    ['    sw[i * 4] = 255 - sw[i * 4 + 1];\n', '    sw[i * 4] = 255 - sw[i * 4 + 1];\n    if (regazo && a === CUERPO && r) { const q = Math.round(delRegazo(alto, i, regazo, r) * 255); si[i * 4 + 2] = 18; sw[i * 4 + 2] = q; sw[i * 4 + 1] -= q; }\n'],
    ['export const QUIENES = Object.keys(VESTIR);', "/** Los que llegan después, en su propio archivo (aparte.js), se cosen con lo mismo. */\nexport const llegan = (visten) => visten({ ...COSE, PELO, NARIZ, PATA_I, PATA_D, mofle, caraZ, hocicoZ, ovalo, linea, montanita, trazo, v3, VESTIR, SENTADOS });\nexport const QUIENES = Object.keys(VESTIR);"],
  ], 'osos.js');
  S['osos.js'] = o;

  // ── gestos.js ──
  let g = pasa(P['gestos.js'][0], lee('gestos.js'), [
    ['monta = 0 } = {}) => {', () => ['monta = 0, prepara = 0 } = {}) => {', 'monta = 0, prepara = 0, sienta = 0, viento = 0, alarga = null, voltea = 0, vuela: flota = 0, bota = 0 } = {}) => {']],
    ['      // En una sola pata', (de, a) => [de, a.replace(' else pi.position.z = pd.position.z = 0;\n      vuelo?.(sienta);', '\n      if (fal.userData.tela) fal.userData.sienta = sienta;').replace('(vuelo ? SIENTA', '(fal.userData.tela ? SIENTA')]],
    ['  const [zurdo, diestro] = brazos;', (de, a) => [de, a.replace(', vuelo = art.vuelo && !art.demas ? faldaQueSeDobla(b) : null', ', fal = b[17]')]],
  ]);
  g = varias(g, [["import { PATAS_CUELGAN } from './mundo.js';", "import { brazoLargo, capaQueCuelga, SIENTA } from './huesos-de-mas.js';\nimport { PATAS_CUELGAN } from './mundo.js';"], ["PATAS_CUELGAN && quien !== 'guia'", "PATAS_CUELGAN && quien !== 'guia' && quien !== 'rey-trono'"]], 'gestos.js');
  S['gestos.js'] = g;
  S['peso.js'] = varias(lee('peso.js'), [["import { paso, tope } from './util.js';", "import { sientaFalda } from './huesos-de-mas.js';\nimport { paso, tope } from './util.js';"], ['0.14) - 0.5 * cuerpo.z);\n', '0.14) - 0.5 * cuerpo.z);\n    if (fa.userData.sienta !== undefined) sientaFalda(fa, b[18], fa.userData.sienta);\n']], 'peso.js');
  // La ficha de cada mundo lleva el renglón: las que no lo dicen no compilan. En la del remendado, ['osezna'].
  for (const n of readdirSync(join(valle, 'fuente'), { recursive: true }).filter((f) => /(^|\/)mundo\.js$/.test(f))) S[n] = lee(n).replace(/\n*$/, `\n/** Quién de los de falda se sienta en el suelo en este mundo: lleva un hueso más, el del regazo (huesos-de-mas.js). */\nexport const SE_SIENTAN = [${n.startsWith('remiendo') ? "'osezna'" : ''}];\n`);
  S['tren.js'] = P['tren.js'].reduce((t, f) => f(t), lee('tren.js'));
  // Los pétalos de la boda: su reloj se puede atrasar (`ATRAS`), y con eso el hechicero los frena.
  S['enseres-ano.js'] = varias(P['enseres-ano.js'].reduce((t, f) => f(t), lee('enseres-ano.js')), [['(globalThis.petalosR ??= { value: 0 })', 'ATRAS'], ['/** Papelillos de colores', '/** Cuántos segundos van atrasados los pétalos. */\nexport const ATRAS = { value: 0 };\n/** Papelillos de colores']], 'enseres-ano.js');

  // ── Lo que viaja aparte ──
  const gente = monte('gente').replace(/const SUELTOS_R = \{\};?\n?/, '').replace(/\bhierro: true\b/g, 'hierro: manoHierro'), cosas = monte('cosas');
  S['remiendo/gente-diez.js'] = `import * as T from 'three';\nimport { mezcla, Modelo, paso, tabla, tope } from './util.js';\n\n/** Recibe con qué se cose (osos.js: llegan). */\nexport function visten({ CUERPO, CABEZA, PATA_I, PATA_D, PIE_I, PIE_D, FONDO, PELO, NARIZ, VESTIR, SENTADOS, base, prenda, falda, correa, sabana, enRopa, enTorso, anchoTorso, mofle, caraZ, hocicoZ, ovalo, linea, montanita, trazo, v3 }) {\n${gente}SENTADOS.add('rey-trono');\n}\n`;
  S['remiendo/cosas-diez.js'] = `import * as T from 'three';\nimport { banderines, EN_MANO_ANO, hilo } from './enseres-ano.js';\nimport { mate, U as UR } from './materiales.js';\nimport { Modelo } from './util.js';\n\nlet MATE;\nconst malla = (m) => { const h = new T.Mesh(m.geometria(), (MATE ??= mate())); h.castShadow = h.receiveShadow = true; return h; };\n${cosas}export { DEL_REMENDADO as COSAS };\n`;
  S['remiendo/los-diez.js'] = "// La entrada del archivo aparte. El valle la llama cuando ya bajó, con `llegan` (osos.js): desde ahí `oso('rey')` existe, y `COSAS` tiene lo que llevan.\nexport { COSAS } from './cosas-diez.js';\nexport { visten } from './gente-diez.js';\n";
  const T3 = clases(gente, cosas);
  S['aparte.js'] = `// Lo que un mundo trae después de pintar, en su propio archivo (compilar.mjs: \`APARTE\`). Va sin librería: el valle le presta la suya con \`PRESTA\`, y así no hay dos copias.
// Si no llega, se queda lo de siempre. En las herramientas y en las pruebas, mundos.mjs pone en lugar de este archivo uno que ya lo trae.
import { ${T3.join(', ')} } from 'three';
import { banderines, EN_MANO_ANO, hilo } from './enseres-ano.js';
import { mate, U } from './materiales.js';
import { mezcla, Modelo, paso, tabla, tope } from './util.js';

const PRESTA = {
  three: { ${T3.join(', ')} },
  './enseres-ano.js': { banderines, EN_MANO_ANO, hilo }, './materiales.js': { mate, U }, './util.js': { mezcla, Modelo, paso, tabla, tope },
};
const van = {}, ya = {};
/** Lo que ya llegó, o nada. */
export const hay = (nombre) => ya[nombre] ?? null;
/** Lo baja una sola vez. Si falla, la próxima vez que se pida se intenta de nuevo. */
export const trae = (nombre) => (van[nombre] ??= import(\`\${new URL(\`./valle-3d-\${nombre}.js\`, import.meta.url).href}\${new URL(import.meta.url).search}\`)
  .then((m) => (ya[nombre] = m.default((q) => PRESTA[q]))).catch((e) => { delete van[nombre]; throw e; }));
`;
  return S;
}
/** Compila un archivo aparte: lo de fuera (three y lo común) queda como \`require('./x.js')\`, y lo contesta aparte.js. */
export async function aparte(esbuild, entrada, suyos = /-diez\.js$/) {
  const presta = new Set(), r = await esbuild.build({
    entryPoints: [entrada], write: false, bundle: true, format: 'cjs', target: 'es2022', minify: true, legalComments: 'none', supported: { 'template-literal': false },
    plugins: [{ name: 'aparte', setup(b) { b.onResolve({ filter: /.*/ }, ({ path, kind }) => { if (kind === 'entry-point' || suyos.test(path)) return; presta.add(path); return { path, external: true }; }); } }],
  });
  return { presta: [...presta], texto: `export default (require, module = {}) => {${r.outputFiles[0].text};return module.exports;};\n` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , valle, carpeta] = process.argv, S = aFuente(resolve(valle));
  for (const [n, t] of Object.entries(S)) { const a = join(resolve(carpeta), n); mkdirSync(dirname(a), { recursive: true }); writeFileSync(a, t); console.log(`${n} · ${(t.length / 1024).toFixed(1)} KB`); }
}
