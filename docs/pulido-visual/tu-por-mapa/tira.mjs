// «Tú» solo, en una tira de cuadros: el paso, la compra, el reposo y la noche, de cerca. Corre sobre una carpeta donde ya se puso con `pon.mjs`.
//   MUNDO=<'', reino o remiendo> node tira.mjs <carpeta del repositorio> <lista.json> <salida> [nombre…]
// Cada tira: { nombre, traje, n, cada (segundos), desde (a qué segundo), lados: [grados…] (una fila por cámara), anda: [de, a] (a qué segundos camina), vel (metros por segundo), cuesta, compra (cuándo llega), saluda (cuándo empieza), noche, ancho, alto, zoom, col, op (lo que se le pide de más), navidad, prendas (lo que se pone encima: 'capote') }.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const [, , repo, lista, salida, ...cuales] = process.argv, valle = resolve(repo, 'valle3d'), { build } = await import(join(valle, 'mundos.mjs'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(resolve(repo), 'tests/'))('playwright');
const entrada = `import * as T from 'three'; import { oso, calidad, grosor } from './osos.js'; import { U } from './materiales.js'; import { halos } from './camino.js'; import { luzTu } from './tu-mapa.js'; import { peso } from './peso.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.toneMapping = T.NeutralToneMapping ?? T.ACESFilmicToneMapping; document.body.append(r.domElement);
window.hace = (q) => {
  const E = new T.Scene(), cam = new T.PerspectiveCamera(20, q.ancho / q.alto, 1, 200), noche = q.noche ? 1 : 0, s = 7.6 / 100;
  U.uNoche && (U.uNoche.value = noche);
  E.background = new T.Color(noche ? '#2b3a63' : '#9cc3a0');
  E.add(new T.HemisphereLight(noche ? '#8fa6e0' : '#ffffff', noche ? '#3a4668' : '#b9a48a', noche ? 1.1 : 1.7)); const sol = new T.DirectionalLight(noche ? '#a9bcff' : '#fff2dc', noche ? 0.8 : 2.2); sol.position.set(6, 16, 12); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 12, bottom: -4 }); E.add(sol, sol.target);
  const o = oso(q.traje, { alto: 7.6, fase: q.fase ?? 0.4, cabeza: -0.05 }); E.add(o.obj); o.obj.rotation.y = 0;
  if (q.recuerda) o.cambia(q.recuerda);
  if (q.navidad) o.viste('bufanda', '#d9382f', '#fff1dc'); for (const p of q.prendas ?? []) o.viste(p);
  if (noche && luzTu) { const [h, p, ...c] = luzTu, L = new T.Group(), b = o.huesos[h]; b.updateWorldMatrix(true, false); b.add(L); L.add(halos([p.map((x, i) => (i < 3 ? x : x * 0.076))], ...c)); if (h !== undefined) L.position.set(...(luzTu.casa ?? [0, 0, 0])); }
  const piso = new T.Mesh(new T.PlaneGeometry(60, 60, 1, 1), new T.MeshStandardMaterial({ color: noche ? '#4a5b7a' : '#cdb98d' })); piso.rotation.x = -Math.PI / 2 - Math.atan(q.cuesta ?? 0); piso.receiveShadow = true; E.add(piso);
  const rayas = new T.Group(); for (let i = -20; i < 60; i++) { const m = new T.Mesh(new T.BoxGeometry(7, 0.03, 0.12), new T.MeshStandardMaterial({ color: '#8f7d57' })); m.position.set(0, i * (q.cuesta ?? 0), i); rayas.add(m); } E.add(rayas);
  E.traverse((x) => x.layers?.enableAll()); cam.layers.enableAll(); U.uTiempo && (U.uTiempo.value = 0);
  const col = q.col ?? q.n, filas = q.lados.length * Math.ceil(q.n / col), c = Object.assign(document.createElement('canvas'), { width: col * q.ancho, height: filas * q.alto }), g = c.getContext('2d'), P = 2 * Math.PI;
  r.setSize(q.ancho, q.alto, false); r.setPixelRatio(1);
  let t = q.t0 ?? 200, x = 0, zanco = 0, llego = null; const [a0, a1] = q.anda ?? [1e9, 1e9], tot = q.desde + q.cada * (q.n - 1), pa = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  let hechos = 0;
  for (let k = 0; k <= Math.round(tot * 30) + 1 && hechos < q.n; k++) {
    const seg = k / 30, anda = pa(a0, a0 + 0.35, seg) * (1 - pa(a1 - 0.45, a1, seg)), v = (q.vel ?? 3.4) * pa(a0, a0 + 0.7, seg) * (1 - pa(a1 - 0.9, a1 + 0.05, seg));
    x += v / 30; zanco = x / 4.2; t += 1 / 30; if (seg >= a1 && llego === null) llego = seg;
    o.obj.position.set(0, x * (q.cuesta ?? 0) + 0.22, x);
    const cp = q.compra !== undefined ? seg - q.compra : -1, extra = typeof q.op === 'object' ? q.op : {};
    o.anima(t, { anda, zanco, ...(cp >= 0 && { compra: cp }), ...(q.saluda !== undefined && { saluda: pa(q.saluda, q.saluda + 0.5, seg) * (1 - pa(q.saluda + 2.7, q.saluda + 3.3, seg)), brazo: -1 }), ...extra });
    if (seg >= q.desde + hechos * q.cada - 1e-6) {
      q.lados.forEach((gr, j) => {
        const z = q.zoom ?? 1, a = gr / 180 * Math.PI, d = 34 / z, y = o.obj.position.y + (q.mira ?? 4.2); grosor.value = 0.013 * (d / 60); cam.position.set(Math.sin(a) * d, y + (q.pica ?? 0.12) * d, x + Math.cos(a) * d); cam.lookAt(0, y, x); sol.position.set(6, 16 + y, 12 + x); sol.target.position.set(0, y - 4, x); r.render(E, cam);
        const i = hechos % col, f = Math.floor(hechos / col); g.drawImage(r.domElement, i * q.ancho, (f * q.lados.length + j) * q.alto);
        if (!j) { g.font = '600 13px sans-serif'; g.fillStyle = noche ? '#dfe8ff' : '#223'; g.fillText((seg - (q.cero ?? 0)).toFixed(2) + ' s', i * q.ancho + 8, f * q.lados.length * q.alto + 18); }
      }); hechos++;
    }
  }
  return c.toDataURL('image/png');
};`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(valle, 'fuente'), sourcefile: 'tira.js' }, nodePaths: [join(valle, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
await mkdir(salida, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.error(e.stack.slice(0, 900))); p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<body></body>'); await p.addScriptTag({ content: outputFiles[0].text });
  for (const q of JSON.parse(await readFile(lista, 'utf8'))) {
    if (q.tira === false || (q.mundo ?? '') !== (process.env.MUNDO ?? '') || (cuales.length && !cuales.includes(q.nombre))) continue;
    const u = await p.evaluate((x) => window.hace(x), { ancho: 260, alto: 330, lados: [35], desde: 0, cada: 0.1, n: 10, ...q });
    await writeFile(join(salida, `${q.nombre}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(q.nombre);
  }
} finally { await b.close(); }
