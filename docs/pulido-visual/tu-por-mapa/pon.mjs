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
    ['    if (v >= 20) { reparteDeMas(', '    if (v >= 50) { si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso (guardianes)\n    if (v >= 20) { reparteDeMas('],
    ['    if (vColor.r < -5.) outgoingLight', '    if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight'], // lo que alumbra siempre
    ['demas: m.demas, regazo }]', 'demas: m.demas, regazo, piezas: m.piezas, mueve: m.mueve, holgura: m.holgura }]'],
    ['  else if (art.regazo) huesoDelRegazo(b);\n', '  else if (art.regazo) huesoDelRegazo(b);\n  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n'],
    ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;'],
['VESTIR[`${q}-${t}`] = (m) => VESTIR.tu(m, peana, ATUENDO[t]);', 'VESTIR[`${q}-${t}`] = (m) => VESTIR.tu(m, peana, ATUENDO[t]);\nObject.assign(VESTIR, vistenTu({ ...COSE, PELO, ORO, tela, linea, pano, ala, visera })); // «Tú», con lo de este mapa'],
  ],
  'vida.js': [
    ["import { brillo, halos } from './camino.js';", "import { brillo, halos } from './camino.js';\nimport { luzTu } from './tu-mapa.js';"],
    ['  // El farolito de la cumbre y una sombra', "  // De noche, «Tú» lleva su luz: la del casco, la del libro o la del hilo.\n  if (luzTu) yo.obj.add(halos([luzTu[0].map((x, i) => (i < 3 ? x : x * 0.076))], ...luzTu.slice(1)));\n  // El farolito de la cumbre y una sombra"],
  ],
};
const sale = new Map();
for (const [archivo, pares] of Object.entries(CAMBIOS)) {
  let t = readFileSync(join(fuente, archivo), 'utf8').replace('si[i * 4] = v - 9; sw', 'si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw'); // los guardianes solo contaban con los osos de más huesos
  for (const [a, b] of pares) {
    if (t.includes(b)) continue; // ya lo trajeron los guardianes
    if (t.split(a).length !== 2) { console.error(`${archivo}: no encuentro una sola vez «${a.slice(0, 90)}»`); process.exit(1); }
    t = t.replace(a, () => b);
  }
  sale.set(archivo, t);
}
const LUCES = new Set(['valle', 'reino', 'remiendo', 'volcan']);
// El traje del mapa ocupa el lugar de las siete ropas de las paradas: así se ve en la app sea cual sea la parada.
const mapa = (ids, de) => `// Quién es «Tú» en este mapa.\n${ids.map((i) => `import { vistenTu${NOMBRE[i]}${LUCES.has(i) ? `, luz${NOMBRE[i]}` : ''} } from '${de}tu-${i}.js';`).join('\n')}\nexport const vistenTu = (c) => { const v = { ${ids.map((i) => `...vistenTu${NOMBRE[i]}(c)`).join(', ')} }; for (const t of ['', '-tren', '-senda', '-faro', '-molino', '-cristal', '-nido', '-cabina']) { v['tu' + t] = v['tu-${ids[0]}']; v['caminante' + t] = v['camina-${ids[0]}']; } return v; };\nexport const luzTu = ${LUCES.has(ids[0]) ? `luz${NOMBRE[ids[0]]}` : 'null'};\n`;
for (const f of ['tu-comun.js', 'tu-remiendo-sombreros.js', ...Object.keys(NOMBRE).map((i) => `tu-${i}.js`)]) copyFileSync(join(aqui, f), join(fuente, f));
for (const [archivo, t] of sale) writeFileSync(join(fuente, archivo), t);
writeFileSync(join(fuente, 'tu-mapa.js'), mapa(todos ? Object.keys(NOMBRE) : ['valle'], './'));
for (const i of ['reino', 'remiendo']) writeFileSync(join(fuente, i, 'tu-mapa.js'), mapa([i], './'));
console.log('Listo.');
