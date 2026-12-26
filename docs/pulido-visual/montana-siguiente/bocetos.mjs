// Fotos del valle con otro vestido, para decidir: `node bocetos.mjs <estudio> <vestido> <lista.json> <carpeta>`.
// `estudio`: postales (el valle), o retratos (un oso con fondo transparente). Con MIDE=1 dice también las llamadas de dibujo de cada foto; con DONDE=1, dónde está cada oso. `vestido`: una entrada de vestidos.mjs.
// No toca la app ni valle3d/fuente: cambia el texto de los archivos al vuelo, mientras esbuild los empaqueta. Un cambio que no encuentra lo suyo falla.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '../../..'), valle = join(raiz, 'valle3d');
const [, , estudio, vestido, lista, carpeta] = process.argv, cambios = VESTIDOS[vestido];
if (!cambios) throw new Error(`No hay vestido «${vestido}». Están: ${Object.keys(VESTIDOS).join(', ')}`);
globalThis.vestido = {
  name: 'vestido',
  setup(b) {
    const usados = new Set();
    b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
      const n = path.split('/').at(-1), lista = [...(cambios[n] ?? [])];
      // SILUETA=1: el terreno, de un solo color plano, para comparar perfiles píxel a píxel.
      if (process.env.SILUETA && n === 'suelo.js') lista.push(['import { EPOCA }', "import * as T from 'three';\nimport { EPOCA }"], ['  return mate({ vertexColors: false }, {', "  if (cen === PICO) return new T.MeshBasicMaterial({ color: '#ff00ff', fog: false, toneMapped: false });\n  return mate({ vertexColors: false }, {"]);
      // En una toma, `gatoVa: [a, b]`: el gato deja su escondite en el segundo `a` y puede volver desde el `b`, como cuando llueve; `lleva`, cuántos segundos se deja correr.
      if (n === 'montar.js') lista.push(['tr.userData.va(reloj).falta, tiempo.hoy.lluvia);', 'tr.userData.va(reloj).falta, globalThis.gatoVa?.(reloj) ?? tiempo.hoy.lluvia);'],
        // En una toma, `enMetros`: «Tú» a esos metros de la salida, aunque ningún saldo lo deje ahí (los puentes que solo se cruzan).
        ['tu = enCamino(alt, campos);', 'tu = globalThis.enMetros >= 0 ? enLargo(globalThis.enMetros) : enCamino(alt, campos);']);
      if (!lista.length) return;
      usados.add(n);
      let t = await readFile(path, 'utf8');
      for (const c of lista) {
        if (typeof c === 'function') { t = c(t); continue; }
        const [de, a, todos] = c;
        if (typeof de === 'string' ? !t.includes(de) : !de.test(t)) throw new Error(`${n}: no encuentro «${String(de).slice(0, 90)}»`);
        t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a);
      }
      return { contents: t, loader: 'js' };
    });
    b.onEnd(() => { for (const n of Object.keys(cambios)) if (!usados.has(n)) console.error(`aviso: ${n} no se cargó`); });
  },
};
const guion = (await readFile(join(valle, `${estudio}.mjs`), 'utf8'))
  .replace("dirname(fileURLToPath(import.meta.url))", JSON.stringify(valle))
  .replace(/await build\(\{/, 'await build({ plugins: [globalThis.vestido],')
  .replace("['escalinata', 36]]", "['escalinata', 36], ['alfiletero'], ['telar'], ['relojes'], ['gata'], ['cierre'], ['jardin'], ['dedal', 36], ['puntada', 36]]")
  .replace('pon(g, c.p); }', 'pon(g, c.p); g.position.y += c.sube ?? 0; }')
  .replace('  reparte(reparto);\n', (l) => `${l}  if (lugar) { const l = [], p = new T.Vector3(); armado.e.traverse((o) => { if (o.userData.tu) l.push([o, Math.abs(o.parent.getWorldPosition(p).x - (q.p[0] + q.o[0]) / 2)]); }); l.sort((a, b) => a[1] - b[1]); l.forEach(([o], i) => { o.visible = i === 0; }); }\n`) // un solo «Tú»: el del lugar que se mira
  .replace('o.obj.rotation.y = q.ry ?? 0;', "o.obj.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0, 'YXZ');")
  .replace(/chromium\.launch\(\{/, "chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium',");
const mide = process.env.MIDE ? guion.replace('window.toma = (', 'window.llamadas = () => v.info;\nwindow.toma = (').replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    { const { calls, triangles } = await p.evaluate(() => window.llamadas()); console.log(nombre, calls, 'llamadas', Math.round(triangles / 1000), 'mil triángulos'); }") : guion;
const donde = process.env.DONDE ? mide.replace('window.toma = (', "window.sitios = () => { const l = []; armado.e.traverse((o) => { if (o.isSkinnedMesh && o.visible && o.parent?.visible && !l.some((x) => x[0] === o.parent.id)) { const g = o.parent, p = new T.Vector3(); g.getWorldPosition(p); l.push([g.id, ...p.toArray(), g.rotation.y, g.scale.x * 100].map((v) => Math.round(v * 100) / 100)); } }); return l; }\nwindow.toma = (").replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    console.log(nombre, JSON.stringify(await p.evaluate(() => window.sitios())));") : process.env.CUENTA ? mide.replace('window.toma = (', "window.cuenta = () => { const r = []; const ve = (o, d) => { if (!o.visible) return; const n = o.isMesh || o.isPoints || o.isLine; if (n) r.push([d, (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 | 0, o.count ?? 1, (o.castShadow ? 's' : '-') + (o.frustumCulled ? 'f' : '-') + (o.layers.mask), o.material.type ?? '', o.material.color?.getHexString?.() ?? ''].join(' ')); o.children.forEach((c, i) => ve(c, d + '.' + i)); }; ve(armado.e, ''); return r; };\nwindow.toma = (").replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    console.log((await p.evaluate(() => window.cuenta())).join('\\n'));") : mide;
// SILUETA=solo: además, nada más que el terreno, para que no lo tapen los pinos ni las casas.
const queda = process.env.SILUETA === 'solo' ? donde.replace('window.toma = ({ junto, lugar, brasa, reparto = {}, ...q }) => {', (l) => `${l}\n  armado.e.traverse((o) => { if (o.material && o.material.color?.getHexString?.() !== 'ff00ff') o.layers.disableAll(); });`) : donde;
// NEGRO=1: el contorno. Solo la montaña (de la cámara, lo que va de 172 a 275 metros), en negro sobre blanco.
const negro = process.env.NEGRO ? queda.replace("  if (!q.capas) return lienzo.toDataURL('image/png');", (l) => `  { const { e, r, cam } = armado; e.traverse((o) => { if (o.isSkinnedMesh || o.isPoints || o.isSprite || o.isLine || (o.isMesh && o.material.transparent)) o.visible = false; }); e.fog = null; e.background = new T.Color('#ffffff'); e.overrideMaterial = new T.MeshBasicMaterial({ color: '#000000', side: T.DoubleSide }); cam.near = 172; cam.far = 275; cam.updateProjectionMatrix(); r.render(e, cam); }\n${l}`) : queda;
// En una toma, `ve`: la vista o el paseo de la app desde donde se mira (cumbre, tu, letrero, teleferico, globo…) y `lleva`, cuántos segundos después de pedirla.
const conVistas = negro.replace('  v.cuadro(q);\n', "  window.enMetros = q.enMetros ?? -1;\n  window.llegaHace = q.llegaHace;\n  window.gatoVa = q.gatoVa && ((r) => Number(r >= q.gatoVa[0] && r < q.gatoVa[1]));\n  if (q.gatoVa) { const dt = 1 / 15, n = Math.round((q.lleva ?? 0) / dt); v.ponDia({}); v.cuadro({ ...q, dt: 0, ver: false }); for (let i = 1; i <= n; i++) v.cuadro({ ...q, t: q.t + i * dt, dt, ver: false }); v.cuadro({ ...q, t: q.t + n * dt }); } else if (q.ve) { const dt = 1 / 15, n = Math.round((q.lleva ?? 6) / dt); v.cuadro({ ...q, dt: 0, ver: false }); v.ve(q.ve); for (let i = 1; i <= n; i++) v.cuadro({ ...q, t: q.t + i * dt, dt, ver: false, vuela: true }); v.cuadro({ ...q, t: q.t + n * dt, vuela: true }); } else v.cuadro(q);\n");
const paso = join(valle, `.boceto-${process.pid}.mjs`);
await writeFile(paso, conVistas);
process.argv = [process.argv[0], paso, resolve(lista), resolve(carpeta)];
try { await import(pathToFileURL(paso)); } finally { await rm(paso, { force: true }); }
