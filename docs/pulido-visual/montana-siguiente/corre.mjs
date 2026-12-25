// Lo que cuesta un vestido dentro de la app, con sus propios ahorros puestos: `node corre.mjs hoy m-reino`. Un renglón por tamaño: llamadas, triángulos (con las
// sombras de ese cuadro y sin ellas), tiempo de armado, geometrías, texturas, lo que ocupan, y lo que queda después de cerrarlo.
// `FOTO=carpeta` guarda además cómo se ve, ya simplificado; con `ENTERO=1`, el tamaño de teléfono sale sin la versión ligera, para ponerlas lado a lado.
// Los dibujos se cuentan pero no se pintan: aquí no hay tarjeta gráfica, así que los cuadros por segundo no se miden.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '../../..'), valle = join(raiz, 'valle3d');
const { build } = createRequire(join(valle, 'package.json'))('esbuild'), { chromium } = createRequire('/')('playwright');
const { servidor, pagina } = await import(pathToFileURL(join(raiz, 'tests/segunda_base.mjs')));
const compila = async (cambios) => (await build({ entryPoints: [join(valle, 'fuente/montar.js')], write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', plugins: [{ name: 'v', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
  for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  return { contents: t, loader: 'js' };
}); } }] })).outputFiles[0].text;
const s = await servidor('largo', raiz), b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const TODOS = [['1920 × 1080', 1920, 1080, false], ['390 × 844', 390, 844, true], ['844 × 390', 844, 390, true]], cuales = process.env.SOLO ? TODOS.filter((q) => q[0].startsWith(process.env.SOLO)) : TODOS;
try {
  for (const k of process.argv.slice(2)) {
    const js = await compila(VESTIDOS[k]), kb = gzipSync(js, { level: 6 }).length / 1024;
    for (const [nombre, an, al, liviano] of cuales) {
      const ligero = liviano && !process.env.ENTERO;
      const { p, abrir, cerrar } = await pagina(b, s.url, { width: 700, height: 500, hora: '10' });
      p.setDefaultTimeout(600_000);
      await p.route('**/valle-3d.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: js }));
      await abrir('/?motor=svg');
      await p.evaluate((q) => { [window.QUE, window.FOTO] = q; }, [Boolean(process.env.QUE), Boolean(process.env.FOTO)]);
      const r = await p.evaluate(async ({ an, al, ligero, densa }) => {
        const { montar } = await import('/valle-3d.js'), { hiloDelDetalle } = await import('/dia-3d.js'), GL = WebGL2RenderingContext.prototype, PINTA = {};
        Object.defineProperty(window, 'devicePixelRatio', { value: densa }); // un teléfono dibuja al doble, y de eso depende cuánto se simplifica
        for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { PINTA[k] = GL[k]; GL[k] = () => {}; }
        const lienzo = document.createElement('canvas'); document.body.append(lienzo); let X = null; const t0 = performance.now();
        const v = await montar(lienzo, { caja: () => [an, al], hora: 'dia', vista: 'portada', t: 40, fijo: true, ligero, altitud: 0.55, dia: { turno: '' }, alArmar: (x) => { X = x; }, hilo: hiloDelDetalle }), arma = performance.now() - t0;
        v.pausa(true);
        const cuadro = (sombras) => { v.cuadro({ t: 40, horas: ['dia'], altitud: 0.55, sombras, ligera: true }); return { ...v.info }; };
        const de = cuadro(true); for (let i = 0; i < 9000 && (v.ahorro.faltan > 0 || i < 500); i++) { cuadro(false); await new Promise((s) => setTimeout(s, 1)); }
        const faltan = v.ahorro.faltan, con = cuadro(true), sin = cuadro(false), geos = new Set(); let oct = 0; X.e.traverse((o) => { if (o.geometry) geos.add(o.geometry); });
        const vistos = new Set(); for (const g of geos) for (const a of [...Object.values(g.attributes), g.index]) if (a?.array && !vistos.has(a.array)) { vistos.add(a.array); oct += a.array.byteLength; }
        const que = !window.QUE ? null : (() => { const l = []; X.e.traverseVisible((o) => { if (!o.isMesh) return; const g = o.geometry, u = g.userData.entera ?? g, n = (q) => (q.index?.count ?? q.attributes.position?.count ?? 0) / 3 * (o.isInstancedMesh ? o.count : 1); g.computeBoundingSphere(); const c = g.boundingSphere, by = Object.values(u.attributes).reduce((s, a) => s + (a.array?.byteLength ?? 0), u.index?.array.byteLength ?? 0); l.push([Math.round(n(u) / 1e3), Math.round(n(g) / 1e3), o.castShadow ? 'S' : '-', o.isSkinnedMesh ? 'oso' : o.isInstancedMesh ? `x${o.count}` : 'malla', o.material.type.slice(4, 12), (by / 1048576).toFixed(1), o.name || o.parent?.name || '', [...c.center.toArray(), c.radius].map((q) => Math.round(q)).join(',')]); }); return l.sort((a, b) => b[1] * (b[2] === 'S' ? 2 : 1) - a[1] * (a[2] === 'S' ? 2 : 1)).slice(0, 400).map((q) => q.join(' ')); })();
        let foto = null; if (window.FOTO) { Object.assign(GL, PINTA); cuadro(true); cuadro(true); foto = lienzo.toDataURL('image/png'); }
        const m = X.r?.info.memory, antes = m && { ...m }; v.destruye(); return { arma, de: de.triangles, con, sin, antes, despues: m && { ...m }, oct, faltan, que, foto };
      }, { an, al, ligero, densa: liviano || process.env.FOTO ? 2 : 1 });
      const M = (n) => (n / 1e6).toFixed(2);
      console.log([k, nombre, `${kb.toFixed(0)} KB`, `llamadas ${r.con.calls}/${r.sin.calls}`, `triángulos ${M(r.de)} M al abrir, ${M(r.con.triangles)} con sombras, ${M(r.sin.triangles)} sin`, `arma ${Math.round(r.arma)} ms`, `formas ${(r.oct / 1048576).toFixed(1)} MB`, r.antes ? `geometrías ${r.antes.geometries}→${r.despues.geometries}, texturas ${r.antes.textures}→${r.despues.textures}` : '', r.faltan ? `faltan ${r.faltan}` : ''].join(' · '));
      if (r.que) console.log(r.que.join('\n')); // enteros y simplificados en miles, si hace sombra, qué es, material, MB y dónde
      if (r.foto) { await mkdir(process.env.FOTO, { recursive: true }); await writeFile(join(process.env.FOTO, `${k}-${an}${liviano && !ligero ? '-entero' : ''}.png`), Buffer.from(r.foto.split(',')[1], 'base64')); }
      await cerrar().catch(() => {});
    }
  }
} finally { await b.close(); s.parar(); }
