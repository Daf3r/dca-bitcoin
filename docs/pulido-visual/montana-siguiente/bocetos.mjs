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
  .replace("['escalinata', 36]]", "['escalinata', 36], ['alfiletero'], ['telar'], ['relojes'], ['gata'], ['cierre'], ['jardin'], ['dedal', 36], ['puntada', 36], ['arena'], ['taller'], ['ladera'], ['cangrejos'], ['tubo'], ['chorro'], ['organo', 36], ['volcancito', 36], ['cuna'], ['pila'], ['semilla'], ['zompopos'], ['trenza'], ['hojas'], ['nidos', 36], ['lienzo', 36], ['camarote'], ['brocha'], ['velero'], ['foca'], ['tempano'], ['carambano'], ['ballena', 36], ['botadura', 36]]")
  .replace('pon(g, c.p); }', 'pon(g, c.p); g.position.y += c.sube ?? 0; }')
  .replace('  reparte(reparto);\n', (l) => `${l}  if (lugar) { const l = [], p = new T.Vector3(); armado.e.traverse((o) => { if (o.userData.tu) l.push([o, Math.abs(o.parent.getWorldPosition(p).x - (q.p[0] + q.o[0]) / 2)]); }); l.sort((a, b) => a[1] - b[1]); l.forEach(([o], i) => { o.visible = i === 0; }); }\n`) // un solo «Tú»: el del lugar que se mira
  .replace('o.obj.rotation.y = q.ry ?? 0;', "o.obj.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0, 'YXZ');")
  .replace('minify: true', `banner: { js: '"use strict";' }, minify: ${!process.env.CLARO}`) // estricto, como un módulo: lo que falla en la app falla aquí
  // CLARO=1: sin apretar, para leer en qué función falló algo
  .replace(/chromium\.launch\(\{/, "chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium',");
// MIDE=2: además, las 30 mallas que más triángulos ponen (con su sombra), y dónde están.
const PESAN = `window.pesan = () => { const l = [], c = new T.Vector3(), d = new T.Vector3(), B = new T.Box3(); armado.e.traverseVisible((o) => { if (!o.isMesh) return; const g = o.geometry, n = ((g.index ?? g.attributes.position).count / 3) * (o.isInstancedMesh ? o.count : 1); B.setFromObject(o); B.getCenter(c); B.getSize(d); let q = o, r = ''; while (q) { if (q.name) r = q.name + '/' + r; q = q.parent; } l.push([Math.round(n / 1000), o.castShadow ? 's' : '-', o.isInstancedMesh ? 'x' + o.count : o.isSkinnedMesh ? 'oso' : '', r, 'en ' + c.toArray().map(Math.round), 'mide ' + d.toArray().map(Math.round)].join(' ')); }); const s = (f) => l.filter(f).reduce((q, x) => q + parseInt(x) * (x.includes(' s ') ? 2 : 1), 0); return ['osos ' + s((x) => x.includes(' oso ')) + ', repetidas ' + s((x) => / x\\d/.test(x)) + ', fijas ' + s((x) => !/ x\\d| oso /.test(x)), ...l.sort((a, b) => parseInt(b) - parseInt(a)).slice(0, ${process.env.CUANTAS ?? 30})]; };`;
const mide = process.env.MIDE ? guion.replace('window.toma = (', () => `window.llamadas = () => v.info;\n${PESAN}\nwindow.toma = (`).replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    { const { calls, triangles } = await p.evaluate(() => window.llamadas()); console.log(nombre, calls, 'llamadas', Math.round(triangles / 1000), 'mil triángulos'); if (process.env.MIDE === '2') console.log((await p.evaluate(() => window.pesan())).join('\\n')); }") : guion;
// CHOCA=1: en qué momento del gesto «Tú» toca algo fijo de su parada (ceiba-paradas.mjs).
const choca = process.env.CHOCA ? mide.replace('else await guarda(nombre, url);', "else console.log(JSON.stringify(await p.evaluate(() => window.choques ?? 0), null, 1));") : mide;
const donde = process.env.DONDE ? choca.replace('window.toma = (', "window.sitios = () => { const l = []; armado.e.traverse((o) => { if (o.isSkinnedMesh && o.visible && o.parent?.visible && !l.some((x) => x[0] === o.parent.id)) { const g = o.parent, p = new T.Vector3(); g.getWorldPosition(p); l.push([g.id, ...p.toArray(), g.rotation.y, g.scale.x * 100].map((v) => Math.round(v * 100) / 100)); } }); return l; }\nwindow.toma = (").replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    console.log(nombre, JSON.stringify(await p.evaluate(() => window.sitios())));") : process.env.CUENTA ? choca.replace('window.toma = (', "window.cuenta = () => { const r = []; const ve = (o, d) => { if (!o.visible) return; const n = o.isMesh || o.isPoints || o.isLine; if (n) r.push([d, (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 | 0, o.count ?? 1, (o.castShadow ? 's' : '-') + (o.frustumCulled ? 'f' : '-') + (o.layers.mask), o.material.type ?? '', o.material.color?.getHexString?.() ?? ''].join(' ')); o.children.forEach((c, i) => ve(c, d + '.' + i)); }; ve(armado.e, ''); return r; };\nwindow.toma = (").replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    console.log((await p.evaluate(() => window.cuenta())).join('\\n'));") : choca;
// SILUETA=solo: además, nada más que el terreno, para que no lo tapen los pinos ni las casas.
const queda = process.env.SILUETA === 'solo' ? donde.replace('window.toma = ({ junto, lugar, brasa, reparto = {}, ...q }) => {', (l) => `${l}\n  armado.e.traverse((o) => { if (o.material && o.material.color?.getHexString?.() !== 'ff00ff') o.layers.disableAll(); });`) : donde;
// NEGRO=1: el contorno. Solo la montaña (de la cámara, lo que va de 172 a 275 metros), en negro sobre blanco.
const negro = process.env.NEGRO ? queda.replace("  if (!q.capas) return lienzo.toDataURL('image/png');", (l) => `  { const { e, r, cam } = armado; e.traverse((o) => { if (o.isSkinnedMesh || o.isPoints || o.isSprite || o.isLine || (o.isMesh && o.material.transparent)) o.visible = false; }); e.fog = null; e.background = new T.Color('#ffffff'); e.overrideMaterial = new T.MeshBasicMaterial({ color: '#000000', side: T.DoubleSide }); cam.near = 172; cam.far = 275; cam.updateProjectionMatrix(); r.render(e, cam); }\n${l}`) : queda;
// PIES=1: también, a qué altura está lo que se pisa en cada punto [x, y desde donde se busca, z] de `reparto.pisos` (un camino, una grada).
// PIES=1: a cuántos centímetros del suelo queda cada pata de los osos de la toma (y el asiento, si están sentados). Con más de 6, vuela; con menos de -12, está hundida. Mira contra todo lo que se ve menos los osos.
const PIES = `window.pies = () => { const { e } = armado, rayo = new T.Raycaster(), v = new T.Vector3(), l = new T.Vector3(), abajo = new T.Vector3(0, -1, 0), suelos = [], tal = [];
  rayo.layers.enableAll(); // las losas y lo que no se refleja en el agua van en otra capa
  const deOso = (o) => { for (; o; o = o.parent) if (hechosTodos.has(o)) return true; return false; }, hechosTodos = new Set([...hechos.values()].map((o) => o.obj));
  e.updateMatrixWorld(true);
  e.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh && !deOso(o) && !(o.material.transparent && !(o.material.opacity > 0.9))) suelos.push(o); });
  for (const [k, { obj }] of hechos) { if (!obj.parent) continue; const p = [null, null, null], s = obj.scale.x;
    obj.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; const q = o.geometry.attributes.position, salto = Math.max(1, Math.floor(q.count / 9000));
      for (let i = 0; i < q.count; i += salto) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); l.copy(v); obj.worldToLocal(l); const c = Math.abs(l.x) < 7 && l.z < 12 ? 2 : l.x < -4 ? 0 : l.x > 4 ? 1 : -1; if (c >= 0 && l.y < 60 && (!p[c] || v.y < p[c].y)) p[c] = v.clone(); } });
    const mide = (q) => { if (!q) return null; rayo.set(new T.Vector3(q.x, q.y + 0.22 * 100 * s, q.z), abajo); rayo.far = 40; const h = rayo.intersectObjects(suelos, false)[0]; return h ? Math.round((q.y - h.point.y) * 100) : 999; };
    tal.push([k, ...p.map(mide)]); }
  for (const [x, y, z] of window.pisos ?? []) { rayo.set(new T.Vector3(x, y, z), abajo); rayo.far = 60; const h = rayo.intersectObjects(suelos, false)[0]; tal.push(['piso ' + x.toFixed(2) + ' ' + z.toFixed(2), h ? Math.round(h.point.y * 100) / 100 : 999, Math.round(altura(x, z) * 100) / 100]); }
  return tal; };`;
const conPies = process.env.PIES ? negro.replace('window.toma = (', () => `${PIES}\nwindow.toma = (`).replace('  reparte(reparto);\n', '  window.pisos = reparto.pisos;\n  reparte(reparto);\n').replace('else await guarda(nombre, url);', "else await guarda(nombre, url);\n    for (const [k, i, d, a] of await p.evaluate(() => window.pies())) console.log(...(a === undefined ? [nombre, k, 'pisa', i, 'terreno', d] : ['pies', nombre, k, 'izquierda', i, 'derecha', d, 'asiento', a]));") : negro;
// CAMINOS=1: lo usa caminos-hermanos.mjs. `reparto.estorbos`: qué casillas tienen algo entre 0.55 y 2.4 metros del suelo. `reparto.tramos`: con rayos, a qué altura se pisa, qué hay enfrente y cuánto techo queda.
const CAMINOS = `window.caminos = () => { const { e } = armado, l = [], v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], M = new T.Matrix4(), I = new T.Matrix4(); e.updateMatrixWorld(true);
  e.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh && !(o.material.transparent && !(o.material.opacity > 0.9))) l.push(o); });
  if (window.susEstorbos) { const { X0, Z0, NX, NZ, C, piso } = window.susEstorbos, E = new Uint8Array(NX * NZ);
    for (const o of l) { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count; for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); }
      for (let i = 0; i < n; i += 3) { let fuera = 0; for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(M); const [a, b, c] = v; if (Math.min(a.x, b.x, c.x) > X0 + NX * C || Math.max(a.x, b.x, c.x) < X0 || Math.min(a.z, b.z, c.z) > Z0 + NZ * C || Math.max(a.z, b.z, c.z) < Z0) continue;
        const q = Math.min(300, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / 0.3)); for (let s = 0; s <= q; s++) for (let t = 0; t <= q - s; t++) { const g = s / q, h = t / q, f = 1 - g - h, x = Math.round((a.x * f + b.x * g + c.x * h - X0) / C), z = Math.round((a.z * f + b.z * g + c.z * h - Z0) / C); if (x < 0 || z < 0 || x >= NX || z >= NZ) continue; const y = a.y * f + b.y * g + c.y * h - piso[x + z * NX]; if (y > 0.55 && y < 2.4) E[x + z * NX] = 1; } } } }
    return ['ESTORBOS', [...E]]; }
  // Los triángulos se reparten por casillas de dos metros: con eso cada rayo mira unos cientos y no tres millones.
  const LADO = 2, K = (x, z) => Math.floor(x / LADO) + ',' + Math.floor(z / LADO), H = new Map(); for (const { P } of window.susTramos) for (const [x, , z] of P) for (const a of [-2, 0, 2]) for (const b of [-2, 0, 2]) H.set(K(x + a, z + b), []);
  for (const o of l) { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, que = (o.name || o.parent?.name || o.type + ' ' + p.count) + (o.isInstancedMesh ? ' (repetido)' : ''); for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); }
    for (let i = 0; i < n; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(M); const [a, b, c] = v, x0 = Math.floor(Math.min(a.x, b.x, c.x) / LADO), x1 = Math.floor(Math.max(a.x, b.x, c.x) / LADO), z0 = Math.floor(Math.min(a.z, b.z, c.z) / LADO), z1 = Math.floor(Math.max(a.z, b.z, c.z) / LADO); if (x1 - x0 > 60 || z1 - z0 > 60) continue; let f = null; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const h = H.get(x + ',' + z); if (h) h.push(f ??= [a.clone(), b.clone(), c.clone(), que]); } } } }
  const R = new T.Ray(), P = new T.Vector3(), D = new T.Vector3(), Q0 = new T.Vector3(), toca = (x, y, z, d, lejos) => { R.set(P.set(x, y, z), d); let m = null; const casas = new Set([K(x, z), K(x + d.x * Math.min(lejos, 2), z + d.z * Math.min(lejos, 2))]); for (const c of casas) for (const f of H.get(c) ?? []) { if (!R.intersectTriangle(f[0], f[1], f[2], false, Q0)) continue; const q = Q0.distanceTo(P); if (q <= lejos && (!m || q < m.distance)) m = { distance: q, point: Q0.clone(), que: f[3] }; } return m; }, ABAJO = new T.Vector3(0, -1, 0), ARRIBA = new T.Vector3(0, 1, 0);
  return ['TRAMOS', window.susTramos.map(({ P: Q, ancho, alto }) => { const piso = [], choca = []; let techo = 99, enTecho = null; Q.forEach(([x, y, z], i) => { let s = -99; for (const [a, b] of [[0, 0], [0.22, 0.13], [-0.13, 0.22], [-0.22, -0.13], [0.13, -0.22]]) { const h = toca(x + a, y + 1.3, z + b, ABAJO, 9); if (h) s = Math.max(s, h.point.y); } if (s === -99) s = y; piso.push(Math.round(s * 100) / 100); const t = toca(x, s + 0.6, z, ARRIBA, 12); if (t && t.distance + 0.6 < techo) { techo = t.distance + 0.6; enTecho = [x, s, z, t.que]; } const n = Q[i + 1]; if (!n) return; D.set(n[0] - x, 0, n[2] - z); const d = D.length(); if (d < 0.05) return; D.divideScalar(d); const lx = -D.z, lz = D.x, sube = (n[1] - y) / d; D.y = sube; D.normalize();
      for (const a of [-ancho, 0, ancho]) for (const w of [0.7, 0.32 * alto, 0.6 * alto]) { const c = toca(x + lx * a, s + w, z + lz * a, D, d + 0.05); if (c) { choca.push([c.point.x, c.point.y, c.point.z, c.que + ', a ' + (c.point.y - s).toFixed(1) + ' m del suelo']); break; } } }); return { piso, techo, enTecho, choca }; })]; };`;
const conCaminos = process.env.CAMINOS ? conPies.replace('window.toma = (', () => `${CAMINOS}\nwindow.toma = (`).replace('  reparte(reparto);\n', '  window.susEstorbos = reparto.estorbos; window.susTramos = reparto.tramos;\n  reparte(reparto);\n').replace('else await guarda(nombre, url);', "else { const [q, d] = await p.evaluate(() => window.caminos()); console.log(q + ' ' + JSON.stringify(d)); }") : conPies;
// En una toma, `ve`: la vista o el paseo de la app desde donde se mira (cumbre, tu, letrero, teleferico, globo…) y `lleva`, cuántos segundos después de pedirla.
const conVistas = conCaminos.replace('  v.cuadro(q);\n', "  window.enMetros = q.enMetros ?? -1;\n  window.llegaHace = q.llegaHace;\n  window.gatoVa = q.gatoVa && ((r) => Number(r >= q.gatoVa[0] && r < q.gatoVa[1]));\n  if (q.gatoVa) { const dt = 1 / 15, n = Math.round((q.lleva ?? 0) / dt); v.ponDia({}); v.cuadro({ ...q, dt: 0, ver: false }); for (let i = 1; i <= n; i++) v.cuadro({ ...q, t: q.t + i * dt, dt, ver: false }); v.cuadro({ ...q, t: q.t + n * dt }); } else if (q.ve) { const dt = 1 / 15, n = Math.round((q.lleva ?? 6) / dt); v.cuadro({ ...q, dt: 0, ver: false }); v.ve(q.ve); for (let i = 1; i <= n; i++) v.cuadro({ ...q, t: q.t + i * dt, dt, ver: false, vuela: true }); v.cuadro({ ...q, t: q.t + n * dt, vuela: true }); } else v.cuadro(q);\n");
// TOCA='1330,470;900,600': qué punto del mundo se ve en esos pixeles de la foto, para colocar una pieza donde se quiere.
const TOCA = `window.toca = (l, an, al) => { const { e, cam } = armado, R = new T.Raycaster(); R.layers.enableAll(); const s = []; e.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh && !(o.material.transparent && !(o.material.opacity > 0.9))) s.push(o); });
  return l.map(([x, y]) => { R.setFromCamera(new T.Vector2((x / an) * 2 - 1, 1 - (y / al) * 2), cam); const h = R.intersectObjects(s, false)[0]; return [x, y, ...(h ? h.point.toArray().map((v) => Math.round(v * 10) / 10) : ['cielo'])].join(' '); }); };`;
const conToca = process.env.TOCA ? conVistas.replace('window.toma = (', () => `${TOCA}\nwindow.toma = (`).replace('else await guarda(nombre, url);', `else await guarda(nombre, url);\n    console.log((await p.evaluate((l) => window.toca(l, ${process.env.TOCA_EN ?? '1920, 1080'}), ${JSON.stringify(process.env.TOCA.split(';').map((q) => q.split(',').map(Number)))})).join('\\n'));`) : conVistas;
const paso = join(valle, `.boceto-${process.pid}.mjs`);
await writeFile(paso, conToca);
process.argv = [process.argv[0], paso, resolve(lista), resolve(carpeta)];
try { await import(pathToFileURL(paso)); } finally { await rm(paso, { force: true }); }
