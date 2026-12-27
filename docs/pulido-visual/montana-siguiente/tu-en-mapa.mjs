// (Boceto 56) Viste a «Tú» en un boceto con el formato de `docs/pulido-visual/tu-por-mapa` (rama claude/bocetos-guardianes): un archivo `montes/tu-<mapa>.js`, igual que tu-volcan.js o tu-ceiba.js, y lo común se lee de esa rama tal como quedó
// aprobado (`SUYO`). Cuando esos archivos estén en `valle3d/fuente`, el del mapa se copia ahí y esto sobra.
//   V['m-ola-c'] = conTuDe(V['m-ola-c'], { id: 'ola', Nombre: 'Ola', texto: lee('tu-ola') })
import { execFileSync } from 'node:child_process';
const SUYO = '2581bcdc', CARPETA = 'docs/pulido-visual/tu-por-mapa', leidos = new Map();
const de = (...a) => execFileSync('git', a, { encoding: 'utf8', cwd: import.meta.dirname, stdio: ['ignore', 'pipe', 'ignore'] });
const git = (f) => {
  if (!leidos.has(f)) { try { leidos.set(f, de('show', `${SUYO}:${CARPETA}/${f}`)); } catch { de('fetch', 'origin', 'claude/bocetos-guardianes'); leidos.set(f, de('show', `${SUYO}:${CARPETA}/${f}`)); } }
  return leidos.get(f);
};
/** Un módulo, metido en una función: sus importaciones salen de `TU_M` y lo que exporta queda ahí. */
function modulo(nombre, t) {
  const salen = [];
  t = t.replace(/^import \* as T from 'three';$/m, '').replace(/^import \{([^}]+)\} from '([^']+)';$/gm, (_, q, de) => `const {${q.replace(/ as /g, ': ')}} = TU_M['${de}'];`)
    .replace(/^export \{([^}]+)\};$/gm, (_, q) => { salen.push(...q.split(',').map((x) => x.trim())); return ''; })
    .replace(/^export function (\w+)/gm, (_, n) => { salen.push(n); return `function ${n}`; })
    // `export const A = …, B = …;` puede declarar varios en la misma línea: se cuentan solo las comas de afuera.
    .replace(/^export const (.*)$/gm, (_, l) => { let hondo = 0, q = ''; for (const c of l) { if ('([{'.includes(c)) hondo++; else if (')]}'.includes(c)) hondo--; q += hondo ? ' ' : c; } for (const [, n] of `, ${q}`.matchAll(/, (\w+) = /g)) salen.push(n); return `const ${l}`; });
  return `TU_M['./${nombre}'] = (() => {\n${t}\nreturn { ${[...new Set(salen)].join(', ')} };\n})();\n`;
}
export function conTuDe(base, { id, Nombre, texto }) {
  const G = id.toUpperCase(), cambia = (t, de, a) => { if (t.split(de).length !== 2) throw new Error(`tu-en-mapa: no encuentro una sola vez «${de.slice(0, 90)}»`); return t.replace(de, () => a); }, pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t);
  // tu-comun y tu-recuerdos se piden el uno al otro: el segundo va dentro de la función del primero, con sus propios nombres.
  const rec = git('tu-recuerdos.js').replace(/^import .*$/gm, '').replace(/^export (const|function) /gm, '$1 '), comun = git('tu-comun.js').replace(/^import \{ ponRecuerdos \}.*$/m, '').replace(/^export \{ mezcla, paso, tope \};$/m, '');
  const juntos = modulo('tu-comun.js', comun).replace('\nreturn {', () => `\nconst TU_REC = (() => {\n${rec}\nreturn { leeRecuerdos, ponRecuerdos, PROPIO, COLOR };\n})(), { ponRecuerdos } = TU_REC;\nreturn { TU_REC, mezcla, paso, tope,`);
  const mapa = `const TU_M = { './util.js': { mezcla, paso, tabla, tope } };\n${modulo('tu-motor.js', git('tu-motor.js'))}${juntos}TU_M['./tu-recuerdos.js'] = TU_M['./tu-comun.js'].TU_REC;\n${modulo(`tu-${id}.js`, texto)}
export const { conCapote } = TU_M['./tu-comun.js'], { alLlegar, COMPRA } = TU_M['./tu-motor.js'], luzTu = TU_M['./tu-${id}.js'].luz${Nombre}, posaTu = TU_M['./tu-${id}.js'].POSA_${G};
const trajeTu = TU_M['./tu-${id}.js'].tu${Nombre}, hazTu = (q) => { const [, quien, resto, como] = /^(tu|caminante)(?:-(?!(?:suelta|echado)$)(.*?))?(-suelta|-echado)?$/.exec(q); return (m) => TU_M['./tu-comun.js'].visteTu(m, COSE, trajeTu(COSE), quien === 'tu', { suelta: Boolean(como), echado: como === '-echado', recuerdos: TU_M['./tu-recuerdos.js'].leeRecuerdos(resto) }); };
const deCamino = (q) => (/^(tu|caminante)(-|$)/.test(q) ? hazTu(q) : null);
PRENDAS.capote = (m, _baja, [cayo] = [1]) => TU_M['./tu-comun.js'].capote(m, COSE, trajeTu(COSE).capote, cayo);
`;
  return { ...base,
    'osos.js': [...(base['osos.js'] ?? []), pares([
      ['const COSE = { base, prenda,', 'const COSE = { PELO, ORO, tela, linea, pano, ala, visera, base, prenda,'],
      ['    VESTIR[q](m);\n', '    const suya = deCamino(q);\n    if (suya) suya(m); else VESTIR[q](m);\n'],
      ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;'],
    ]),
    // Lo que en `main` ya está desde el lote de los guardianes (las piezas con hueso propio, el hueso de la falda y lo que alumbra solo), para la base de esta rama, que es anterior.
    (t) => (t.includes('piezas: m.piezas') ? t : pares([
      ['*(.4 + .6*max(normal.y*.5 + .5, 0.));', "*(.4 + .6*max(normal.y*.5 + .5, 0.));\n    if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight = mix(vec3(vColor.r + 10., vColor.gb)*.07, vec3(vColor.r + 10., vColor.gb)*1.25, uNoche);"],
      ['    si[i * 4] = a;\n', '    if (v >= 50) { si[i * 4] = v - 50 + 18; sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso\n    si[i * 4] = a;\n'],
      ['sentado: m.sentado }]', 'sentado: m.sentado, piezas: m.piezas, mueve: m.mueve }]'],
      ['baja(art.orejas[0]), baja(art.orejas[1]),\n  ], padre = [-1, 0, 1, 1, 1, 0, 0, 2, deQuien, 3, 4, 9, 10, 5, 6, 2, 2];', 'baja(art.orejas[0]), baja(art.orejas[1]), [0, 22 + dy, 0],\n  ], padre = [-1, 0, 1, 1, 1, 0, 0, 2, deQuien, 3, 4, 9, 10, 5, 6, 2, 2, 1];'],
      ["  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL)", "  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL)"],
    ])(t)),
    (t) => `${t}\n${mapa}`],
    'gestos.js': [...(base['gestos.js'] ?? []), pares([['return Object.assign(anima, { giroDe });', 'return Object.assign(anima, { giroDe, brazos, llega });']])],
    'vida.js': [...(base['vida.js'] ?? []), pares([
      ["import { brillo, halos } from './camino.js';", "import { brillo, halos } from './camino.js';\nimport { alLlegar, conCapote, luzTu } from './osos.js';"],
      ["  let abrigo = null, puesto = 'tren',", "  let abrigo = null, capote = null, mojado = false, cubre = 0, lleva = '', puesto = 'tren',"],
      ['    grupo: G, todos,\n', "    grupo: G, todos,\n    llueve(si, dt = 1, deUna = false) { capote ??= conCapote((k) => yo.viste('capote', k)); const ya = (cubre = capote(si, dt, deUna)) === 1; if (ya !== mojado) { mojado = ya; this.vistelo(); } },\n"],
      ['vistelo(traje) { if (traje && traje !== puesto) yo.cambia(`tu-${puesto = traje}`); },', "vistelo(traje) { if (traje) lleva = traje; const q = mojado ? ':' : lleva; if (q && q !== puesto) yo.cambia(`tu-${puesto = q}`); },"],
    ]), (t) => (t.includes('mira = volteador()') ? pares([
      ["sube = { anda: 0, zanco: 0 }, mira = volteador();", "sube = { anda: 0, zanco: 0 }, mira = volteador(), llegada = alLlegar();"],
      ['return sube.anda > 0.01 ? (c?.va ? { ...sube, ...c.va } : sube) : { ...de, ...c };', 'return Object.assign(llegada(t, sube, sube.anda > 0.01 ? { ...sube, ...c?.va } : { ...de, ...c }, c), { cubre });'],
    ])(t) : pares([
      ['sube = { anda: 0, zanco: 0 };', 'sube = { anda: 0, zanco: 0 }, llegada = alLlegar();'],
      ['(t) => (sube.anda > 0.01 ? sube : quieto(t)));', '(t) => Object.assign(llegada(t, sube, { ...(sube.anda > 0.01 ? sube : quieto(t)) }), { cubre }));'],
    ])(t)), pares([
      ['  // El farolito de la cumbre y una sombra', '  if (luzTu) { const [h, p, ...c] = luzTu; yo.huesos[h].add(halos([p.map((x, i) => (i < 3 ? x : x * 0.076))], ...c)); }\n  // El farolito de la cumbre y una sombra'],
    ])],
    'montar.js': [...(base['montar.js'] ?? []), pares([['    osos.anima(reloj, [suave.x, suave.y]', '    osos.llueve(tiempo.hoy.lluvia > 0.08, dt, FOTO || !cuadro || reposo.matches);\n    osos.anima(reloj, [suave.x, suave.y]']])],
  };
}
