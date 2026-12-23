// Fotos del valle en 3D para las tarjetas de la app: `node postales.mjs <lista.json> <carpeta>`. Cada toma es
// { nombre, an, al, dia, foto }, y `foto` es lo que recibe `cuadro` (montar.js): { t, p, o, fov, horas, altitud, anda },
// más `junto` (contar desde un sitio) y `reparto` ({ osos, cosas, sin }: quién sale y quién no). Sale en PNG.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , lista, carpeta] = process.argv;
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const entrada = `import * as T from 'three';
import { animal } from './animales.js';
import { refugio } from './bosque.js';
import { EN_MANO } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { montar } from './montar.js';
import { calidad, oso } from './osos.js';
import { carpa } from './parada.js';
import { altura, camino, enCamino } from './terreno.js';
import { UTILERIA } from './utileria.js';
import { luciernagas } from './visitas.js';
let v, lienzo, armado, puestos = [];
const hechos = new Map();
/** Lo que se lleva en la mano: algunas piezas se eligen primero y se arman después. */
const enMano = (que, con) => { const o = { ...EN_MANO, ...EN_MANO_ANO, ...UTILERIA }[que](...con); return typeof o === 'function' ? o() : o; };
/** Luciérnagas quietas: cuántas, en qué instante, con qué tamaño y a lo ancho de cuánto. */
const enjambre = (n, t, k, ancho) => { const g = luciernagas(n); g.userData.mueve(t, 0, 0, 0, k, ancho); return g; };
const cosa = ({ que, con = [], p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => {
  const g = new T.Group();
  g.add(que === 'carpa' ? carpa({ x: 0, y: 0, z: 0, firme: 0 }, ...con) : que === 'animal' ? animal(...con).obj : que === 'refugio' ? refugio(...con) : que === 'luciernagas' ? enjambre(...con) : enMano(que, con));
  g.position.set(...p);
  g.rotation.set(...r);
  g.scale.setScalar(s);
  return g;
};
/** Los actores de una foto: osos y objetos en el valle. \`y\` nulo: sobre el suelo. */
function reparte({ osos = [], cosas = [], sin = [], vacio }) {
  for (const f of puestos) f();
  puestos = [];
  for (const s of armado.osos.todos) if (sin === 'todos' || sin.includes(s.quien)) { const antes = s.obj.visible; s.obj.visible = false; puestos.push(() => { s.obj.visible = antes; }); }
  // «vacio»: tampoco lo que tienen al lado los osos (el farol de la cumbre).
  if (vacio) for (const c of armado.osos.grupo.children) if (!armado.osos.todos.some((s) => s.obj === c) && c.visible) { c.visible = false; puestos.push(() => { c.visible = true; }); }
  const pon = (o, [x, y, z]) => { o.position.set(x, y ?? altura(x, z), z); armado.e.add(o); puestos.push(() => o.removeFromParent()); };
  osos.forEach((q, i) => {
    const k = q.quien + i;
    if (!hechos.has(k)) hechos.set(k, oso(q.quien, { alto: q.alto ?? 3.4, fase: q.fase ?? i * 1.3 }));
    const o = hechos.get(k), manos = q.manos?.map((m) => (typeof m === 'string' ? TOMA[m] : m));
    o.obj.scale.setScalar((q.alto ?? 3.4) / 100);
    o.obj.rotation.y = q.ry ?? 0;
    if (q.guarda) o.guarda(true);
    for (const n of q.prendas ?? []) o.viste(...[n].flat());
    for (const [l, c] of q.da ?? []) { const g = o.da(l, cosa(c), manos[l]); puestos.push(() => g.removeFromParent()); }
    for (const c of q.junto ?? []) { const g = cosa(c); o.obj.add(g); puestos.push(() => g.removeFromParent()); }
    o.anima(q.t ?? 1, { ...q.pose, ...(manos && { manos }) });
    // «sombra»: solo la suya, para poner encima un retrato (la foto del «Equipo del guía»).
    if (q.sombra) o.obj.traverse((h) => { if (h.material) { h.material = h.material.clone(); h.material.colorWrite = h.material.depthWrite = false; } });
    pon(o.obj, q.p);
  });
  for (const c of cosas) { const g = cosa({ ...c, p: [0, 0, 0] }); pon(g, c.p); }
}
window.abre = async (an, al, dia) => {
  v?.destruye();
  hechos.clear();
  puestos = [];
  calidad.detalle = 1.3;
  lienzo?.remove();
  lienzo = document.createElement('canvas');
  document.body.append(lienzo);
  v = await montar(lienzo, { caja: () => [an, al], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia, alArmar: (a) => { armado = a; } });
};
// \`junto\`: la cámara y lo que mira, contados desde un sitio del valle («tu», un refugio) en vez de desde el centro.
/** Una cabina del teleférico: se busca por cómo gira. */
const cabina = () => { let c; armado.e.traverse((o) => { if (!c && o.isGroup && o.rotation.order === 'YXZ' && o.parent.userData.focos) c = o; }); return c.position.toArray(); };
/** Por dónde pasa el sendero en la foto, de una altitud a otra: el centro y los dos bordes, en milésimas del ancho y del alto. */
window.traza = ([a, b], [an, al], { p, o, fov }) => {
  const c = new T.PerspectiveCamera(fov, an / al, 0.5, 900);
  c.position.set(...p);
  c.position.y = Math.max(c.position.y, altura(p[0], p[2]) + 1.5);
  c.lookAt(...o);
  c.updateMatrixWorld();
  return Array.from({ length: 61 }, (_, i) => {
    const q = enCamino(a + ((b - a) * i) / 60), { w } = camino[q.i], n = 3 / (Math.hypot(w.x, w.z) || 1);
    return [0, -1, 1].flatMap((l) => { const v = q.p.clone().add(new T.Vector3(w.x * n * l, 0.3, w.z * n * l)).project(c); return [v.x * 500 + 500, 500 - v.y * 500].map(Math.round); });
  });
};
window.toma = ({ junto, reparto = {}, ...q }) => {
  if (junto) {
    if (q.altitud !== undefined || junto === 'cabina') v.cuadro({ ...q, p: undefined });
    const d = junto === 'cabina' ? cabina() : v.donde(junto);
    q.p = q.p.map((n, i) => n + d[i]);
    q.o = q.o.map((n, i) => n + d[i]);
    for (const x of [...(reparto.osos ?? []), ...(reparto.cosas ?? [])]) x.p = x.p.map((n, i) => (n === null ? null : n + d[i]));
  }
  reparte(reparto);
  v.cuadro(q);
  return lienzo.toDataURL('image/png');
};
window.donde = (k) => v.donde(k);
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const tomas = JSON.parse(await readFile(lista, 'utf8'));
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  let antes = '';
  for (const { nombre, an, al, dia = {}, foto, traza } of tomas) {
    const clave = JSON.stringify([an, al, dia]);
    if (clave !== antes) await p.evaluate(([w, h, d]) => window.abre(w, h, d), [an, al, dia]);
    antes = clave;
    const url = await p.evaluate((q) => window.toma(q), foto);
    await writeFile(resolve(carpeta, `${nombre}.png`), Buffer.from(url.split(',')[1], 'base64'));
    if (traza) await writeFile(resolve(carpeta, `${nombre}.json`), JSON.stringify(await p.evaluate(([a, m, f]) => window.traza(a, m, f), [traza, [an, al], foto])));
  }
  console.log(`${tomas.length} fotos en ${resolve(carpeta)}`);
} finally { await b.close(); }
