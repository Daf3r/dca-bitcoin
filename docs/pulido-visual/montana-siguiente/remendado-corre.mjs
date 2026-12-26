// Lo que cuestan los diez a la vez dentro de la app, con sus ahorros puestos (las piezas de lejos simplificadas y la versión ligera del teléfono): `node remendado-corre.mjs`.
// Compara la plaza del mundo remendado con los vecinos de siempre, con los diez en su lugar y con los diez sin nada en las manos ni alrededor. SOLO=390 mide un tamaño nada más; FOTO=carpeta guarda cómo se ve.
// Los dibujos se cuentan, no se cronometran: aquí no hay tarjeta gráfica.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { conGente } from './remendado-osos.mjs';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '../../..'), valle = join(raiz, 'valle3d');
const { build } = createRequire(join(valle, 'package.json'))('esbuild'), { chromium } = createRequire('/')('playwright');
const { servidor, pagina } = await import(pathToFileURL(join(raiz, 'tests/segunda_base.mjs')));
const contents = "export { montar } from './montar.js'; export { calidad, oso } from './osos.js'; export { UTILERIA } from './utileria.js'; export { altura } from './terreno.js'; export { TOMA } from './gestos.js'; export * as T from 'three';";
// Los cambios del mapa vienen de tres formas: una función, un texto por otro o una expresión regular.
const cambios = conGente(VESTIDOS['m-remiendo-a']), enchufe = { name: 'mundo', setup(q) { q.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
  for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  return { contents: t, loader: 'js' };
}); } };
const js = (await build({ stdin: { contents, resolveDir: join(valle, 'fuente') }, write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', logLevel: 'error', plugins: [enchufe] })).outputFiles[0].text;
const reparto = JSON.parse(await readFile(join(aqui, 'tomas/remendado-mundo.json'), 'utf8')).find((t) => t.nombre === 'ro-portada-dia').foto.reparto;
const TAMANOS = [['teléfono, 390 × 844', 390, 844, true], ['monitor, 1920 × 1080', 1920, 1080, false]].filter(([, w]) => !process.env.SOLO || String(w) === process.env.SOLO), CASOS = (process.env.CASOS ?? 'vecinos,diez,solos,nadie').split(',');
const s = await servidor('largo', raiz), b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [nombre, an, al, ligero] of TAMANOS) for (const caso of CASOS) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 700, height: 500, hora: '10' });
    p.setDefaultTimeout(900_000);
    p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
    await p.route('**/valle-3d.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: js }));
    await abrir('/?motor=svg');
    const r = await p.evaluate(async ({ an, al, ligero, caso, reparto, foto }) => {
      const { montar, oso, UTILERIA, altura, TOMA, T } = await import('/valle-3d.js'), { hiloDelDetalle } = await import('/dia-3d.js'), GL = WebGL2RenderingContext.prototype, PINTA = {};
      Object.defineProperty(window, 'devicePixelRatio', { value: ligero ? 2 : 1 });
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { PINTA[k] = GL[k]; GL[k] = () => {}; }
      const lienzo = document.createElement('canvas'); document.body.append(lienzo); let X = null;
      const v = await montar(lienzo, { caja: () => [an, al], hora: 'dia', vista: 'portada', t: 40, fijo: true, ligero, altitud: 0.55, dia: { turno: '' }, alArmar: (x) => { X = x; }, hilo: hiloDelDetalle });
      v.pausa(true);
      const PLAZA = ['panadera', 'abuela', 'globero', 'maestra', 'musico', 'cartero', 'osezna', 'osezno'], mios = [];
      const cosa = ({ que, con = [], p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => { const g = new T.Group(); g.add(UTILERIA[que](...con)); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); return g; };
      if (caso === 'diez' || caso === 'solos') {
        for (const q of reparto.osos) {
          const o = oso(q.quien, { alto: q.alto, fase: q.fase }), manos = q.manos?.map((m) => (typeof m === 'string' ? TOMA[m] : m));
          o.obj.scale.setScalar(q.alto / 100); o.obj.rotation.set(q.rx ?? 0, q.ry, q.rz ?? 0, 'YXZ'); if (q.guarda) o.guarda(true);
          if (caso === 'diez') for (const [l, c] of q.da ?? []) o.da(l, cosa(c), manos[l]);
          o.anima(q.t, { ...q.pose, ...(manos && { manos }) });
          o.obj.position.set(q.p[0], q.p[1] ?? altura(q.p[0], q.p[2]), q.p[2]); X.e.add(o.obj); mios.push([q.quien, o.obj]);
        }
        if (caso === 'diez') for (const c of reparto.cosas) { const g = cosa(c); X.e.add(g); mios.push([c.que, g]); }
      }
      const cuadro = (sombras) => { if (caso !== 'vecinos') for (const q of X.osos.todos) if (PLAZA.includes(q.quien)) q.obj.visible = false; v.cuadro({ t: 40, horas: ['dia'], altitud: 0.55, sombras, ligera: true }); return { ...v.info }; };
      cuadro(true); for (let i = 0; i < 9000 && (v.ahorro.faltan > 0 || i < 500); i++) { cuadro(false); await new Promise((s) => setTimeout(s, 1)); }
      const con = cuadro(true), sin = cuadro(false), n = (g) => (g.index?.count ?? g.attributes.position?.count ?? 0) / 3;
      const cuenta = (raiz) => { let d = 0, a = 0, e = 0; raiz.traverseVisible((o) => { if (!o.isMesh) return; d++; a += n(o.geometry); e += n(o.geometry.userData.entera ?? o.geometry); }); return [d, Math.round(e), Math.round(a)]; };
      const suyos = mios.map(([q, o]) => [q, ...cuenta(o)]), hoy = caso === 'vecinos' ? X.osos.todos.filter((q) => PLAZA.includes(q.quien)).map((q) => [q.quien, ...cuenta(q.obj)]) : [];
      let png = null; if (foto) { Object.assign(GL, PINTA); cuadro(true); cuadro(true); png = lienzo.toDataURL('image/png'); }
      const faltan = v.ahorro.faltan; v.destruye(); return { con, sin, suyos, hoy, faltan, png };
    }, { an, al, ligero, caso, reparto, foto: Boolean(process.env.FOTO) });
    const M = (q) => (q / 1e6).toFixed(3), suma = (l, i) => l.reduce((t, q) => t + q[i], 0), l = r.suyos.length ? r.suyos : r.hoy;
    console.log(`${nombre} · ${caso}: ${r.con.calls} dibujos con sombras y ${r.sin.calls} sin; ${M(r.con.triangles)} y ${M(r.sin.triangles)} millones de triángulos${l.length ? ` · lo suyo: ${suma(l, 1)} piezas, ${Math.round(suma(l, 2) / 1000)} mil triángulos enteros, ${Math.round(suma(l, 3) / 1000)} mil a esa distancia` : ''}${r.faltan ? ` · faltan ${r.faltan}` : ''}`);
    if (process.env.QUE && l.length) console.log(l.map(([q, d, e, a]) => `   ${q}: ${d} piezas, ${e} → ${a}`).join('\n'));
    if (r.png) { await mkdir(process.env.FOTO, { recursive: true }); await writeFile(join(process.env.FOTO, `corre-${an}-${caso}.png`), Buffer.from(r.png.split(',')[1], 'base64')); }
    await cerrar().catch(() => {});
  }
} finally { await b.close(); s.parar(); }
