// Pone el «Tú» de cada mapa en una carpeta del repositorio: copia sus módulos a `valle3d/fuente/` y hace los cambios chicos que pide osos.js. Si algo no está tal como se espera, se detiene sin tocar nada.
//   node pon.mjs <carpeta del repositorio> [--todos]
// Cada mundo baja solo el suyo (`tu-mapa.js`, uno por carpeta). Con `--todos`, el valle lleva los seis: es para la hoja de revisión, no para la app.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , repo] = process.argv, todos = process.argv.includes('--todos');
if (!repo) { console.error('Uso: node pon.mjs <carpeta del repositorio> [--todos]'); process.exit(1); }
const fuente = join(repo, 'valle3d/fuente'), NOMBRE = { valle: 'Valle', reino: 'Reino', remiendo: 'Remiendo', islas: 'Islas', volcan: 'Volcan', ceiba: 'Ceiba' };
/** Archivo → pares [lo que hay, lo que queda]. Lo que ya trajeron los guardianes (las piezas con hueso propio) no se repite. */
const CAMBIOS = {
  'osos.js': [
    ["import { vistenPatria } from './ropa-patria.js';", "import { vistenPatria } from './ropa-patria.js';\nimport { vistenTu } from './tu-mapa.js';"],
    ['    if (v >= 20) { reparteDeMas(', '    if (v >= 50) { si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso\n    if (v >= 20) { reparteDeMas('],
    ['demas: m.demas, regazo }]', 'demas: m.demas, regazo, piezas: m.piezas, mueve: m.mueve, holgura: m.holgura }]'],
    ['  else if (art.regazo) huesoDelRegazo(b);\n', '  else if (art.regazo) huesoDelRegazo(b);\n  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n'],
    ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;'],
    ["const SENTADOS = new Set(['guia'", "Object.assign(VESTIR, vistenTu({ ...COSE, PELO, ORO, tela, linea, pano, ala, visera })); // «Tú», con lo de este mapa\nconst SENTADOS = new Set(['guia'"],
  ],
};
const sale = new Map();
for (const [archivo, pares] of Object.entries(CAMBIOS)) {
  let t = readFileSync(join(fuente, archivo), 'utf8');
  for (const [a, b] of pares) {
    if (t.split(a).length !== 2) { console.error(`${archivo}: no encuentro una sola vez «${a.slice(0, 90)}»`); process.exit(1); }
    t = t.replace(a, () => b);
  }
  sale.set(archivo, t);
}
const mapa = (ids, de) => `// Quién es «Tú» en este mapa.\n${ids.map((i) => `import { vistenTu${NOMBRE[i]} } from '${de}tu-${i}.js';`).join('\n')}\nexport const vistenTu = (c) => { const v = { ${ids.map((i) => `...vistenTu${NOMBRE[i]}(c)`).join(', ')} }; return { ...v, tu: v['tu-${ids[0]}'], caminante: v['camina-${ids[0]}'] }; };\n`;
for (const f of ['tu-comun.js', ...Object.keys(NOMBRE).map((i) => `tu-${i}.js`)]) copyFileSync(join(aqui, f), join(fuente, f));
for (const [archivo, t] of sale) writeFileSync(join(fuente, archivo), t);
writeFileSync(join(fuente, 'tu-mapa.js'), mapa(todos ? Object.keys(NOMBRE) : ['valle'], './'));
for (const i of ['reino', 'remiendo']) writeFileSync(join(fuente, i, 'tu-mapa.js'), mapa([i], './'));
console.log('Listo.');
