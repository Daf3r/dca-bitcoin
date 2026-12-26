// (656) Cada cosa en su sitio, medido en las mallas de verdad, con el valle entero armado y sin pintar un píxel. En todos los mapas, el gato escondido se sienta encima
// de las cosas y no dentro: sus trece sitios y los brincos con que baja. Y en el reino y en el mundo remendado, ninguna pieza queda en el aire ni ningún árbol metido en una pared (659, 663). Armar el mapa otra vez en la misma página da el mismo (656). Con VER=1 enseña lo medido. Necesita npm ci --prefix valle3d.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { build } = await import('../valle3d/mundos.mjs');
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
import { brincosDe } from './escondite.js';
import { altura } from './terreno.js';
import { ESCONDITES } from '../../app/static/gato.js';
let e;
const mete = T.Object3D.prototype.add; T.Object3D.prototype.add = function (...a) { if (this.isScene) e ??= this; return mete.apply(this, a); };
/** Las piezas que no tocan ni el suelo ni nada que lo toque: se reparten los triángulos en celdas de 22 cm y se juntan las que se tocan. Dentro del reino y su prado. */
window.flota = () => {
  const V = 0.22, X0_ = -75, X1_ = 98, Z0_ = -42, Z1_ = 124, padre = [], info = [], occ = new Map(), q = new T.Matrix4(), P3 = [new T.Vector3(), new T.Vector3(), new T.Vector3()], d1 = new T.Vector3(), d2 = new T.Vector3(), w = new T.Vector3();
  const raiz = (i) => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; }, une = (a, b) => { a = raiz(a); b = raiz(b); if (a !== b) padre[Math.max(a, b)] = Math.min(a, b); };
  const mete = (o, M, inst) => {
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, llave = new Map(), id = new Int32Array(p.count), loc = [], rz = (i) => { while (loc[i] !== i) i = loc[i] = loc[loc[i]]; return i; };
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500); let g = llave.get(k); if (g === undefined) { g = loc.length; loc.push(g); llave.set(k, g); } id[i] = g; }
    if (inst) for (let i = 1; i < loc.length; i++) loc[i] = 0;
    const at = (i) => (ix ? ix.getX(i) : i);
    for (let i = 0; i < n; i += 3) { const a = rz(id[at(i)]); loc[rz(id[at(i + 1)])] = a; loc[rz(id[at(i + 2)])] = rz(a); }
    const mio = new Map();
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) P3[k].fromBufferAttribute(p, at(i + k)).applyMatrix4(M);
      const [A, B, C] = P3; if (Math.max(A.x, B.x, C.x) < X0_ || Math.min(A.x, B.x, C.x) > X1_ || Math.max(A.z, B.z, C.z) < Z0_ || Math.min(A.z, B.z, C.z) > Z1_) continue;
      const r = rz(id[at(i)]); let c = mio.get(r); if (c === undefined) { c = padre.length; padre.push(c); mio.set(r, c); info.push({ o: o.id, b: new T.Box3(), n: 0, inst: Boolean(inst) }); }
      const f = info[c]; f.n++; for (const v of P3) f.b.expandByPoint(v);
      d1.subVectors(B, A); d2.subVectors(C, A); const m = Math.max(1, Math.min(400, Math.ceil(Math.max(d1.length(), d2.length(), B.distanceTo(C)) / (V * 0.8))));
      for (let s = 0; s <= m; s++) for (let u = 0; u <= m - s; u++) { w.copy(A).addScaledVector(d1, s / m).addScaledVector(d2, u / m); if (w.x < X0_ || w.x > X1_ || w.z < Z0_ || w.z > Z1_ || w.y < -8 || w.y > 80) continue; const k = (Math.floor((w.x - X0_) / V) * 800 + Math.floor((w.z - Z0_) / V)) * 420 + Math.floor((w.y + 8) / V); const e = occ.get(k); if (e === undefined) occ.set(k, c); else if (e !== c) une(e, c); }
    }
  };
  e.updateMatrixWorld(true);
  e.traverseVisible((o) => { if (!o.isMesh || o.isSkinnedMesh) return; const m = [o.material].flat()[0]; if (m.transparent || !(m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial)) return; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, q); if (Math.abs(q.determinant()) < 1e-6) continue; q.premultiply(o.matrixWorld); if (q.elements[12] < X0_ || q.elements[12] > X1_ || q.elements[14] < Z0_ || q.elements[14] > Z1_) continue; mete(o, q.clone(), true); } else mete(o, o.matrixWorld, false); });
  // Las celdas vecinas también cuentan como apoyo.
  for (const [k, c] of occ) for (const s of [1, 420, 420 * 800, 421, 419]) { const e = occ.get(k + s); if (e !== undefined && e !== c) une(e, c); }
  const g = new Map(); info.forEach((f, i) => { const r = raiz(i); let e = g.get(r); if (!e) g.set(r, e = { b: new T.Box3(), n: 0, k: 0, o: new Set() }); e.b.union(f.b); e.n += f.n; e.k++; e.o.add(f.o + (f.inst ? 'i' : '')); });
  return [...g.values()].sort((a, b) => b.n - a.n).map((e) => ({ de: e.b.min.toArray().map((x) => Math.round(x * 10) / 10), a: e.b.max.toArray().map((x) => Math.round(x * 10) / 10), n: e.n, k: e.k, o: [...e.o].slice(0, 6) }));
};
/** Los árboles y las matas del pueblo y sus campos que quedan metidos en algo levantado: de su eje salen rayos a los lados, a tres alturas, hasta dos tercios de lo que abren. */
window.metidos = () => {
  const celdas = new Map(), siembras = [], M = new T.Matrix4(), t = [new T.Vector3(), new T.Vector3(), new T.Vector3()], R = new T.Ray(), da = new T.Vector3(), sale = [];
  e.traverseVisible((o) => {
    if (o.isInstancedMesh) { siembras.push(o); return; }
    if (!o.isMesh || o.isSkinnedMesh || [o.material].flat()[0].transparent || [o.material].flat()[0].isShaderMaterial) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) t[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
      const X = t.map((q) => q.x), Z = t.map((q) => q.z), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
      if (z1 < 40 || z0 > 125 || x1 < -100 || x0 > 70 || x1 - x0 > 12 || z1 - z0 > 12 || t.every((q) => Math.abs(q.y - altura(q.x, q.z)) < 0.4)) continue; // (el suelo no cuenta)
      const c = t.map((q) => q.clone()); for (let x = Math.floor(x0 / 2); x <= Math.floor(x1 / 2); x++) for (let z = Math.floor(z0 / 2); z <= Math.floor(z1 / 2); z++) { const k = x + ',' + z; if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(c); }
    }
  });
  const topa = (largo) => { for (const s of [0, 1, 2, 3]) if (s <= largo + 1) for (const c of celdas.get(Math.floor((R.origin.x + R.direction.x * Math.min(s, largo)) / 2) + ',' + Math.floor((R.origin.z + R.direction.z * Math.min(s, largo)) / 2)) ?? []) if (R.intersectTriangle(...c, false, da) && da.distanceTo(R.origin) <= largo) return true; return false; };
  let mirados = 0;
  for (const o of siembras) for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, M); M.premultiply(o.matrixWorld);
    const c = (o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox)).clone().applyMatrix4(M), x = M.elements[12], z = M.elements[14], alto = c.max.y - c.min.y, abre = (c.max.x - c.min.x + c.max.z - c.min.z) / 4;
    if (z < 42 || z > 122 || x < -98 || x > 68 || alto < 0.9 || alto > 14 || abre < 0.8) continue;
    let dan = 0; mirados++;
    for (const f of [0.35, 0.6, 0.8]) for (let k = 0; k < 8; k++) { R.origin.set(x, c.min.y + alto * f, z); R.direction.set(Math.cos(k * Math.PI / 4), 0, Math.sin(k * Math.PI / 4)); if (topa(abre * 0.62)) dan++; }
    if (dan > 5) sale.push([x, z].map((q) => q.toFixed(1)).join(', '));
  }
  return { mirados, sale };
};
/** Una cifra por cada forma del valle: la suma de sus puntos, cada uno con su peso, y dónde está puesta. */
const formas = () => {
  const l = []; e.updateMatrixWorld(true);
  e.traverse((o) => { const p = o.geometry?.attributes.position; if (!p) return; let s = 0; for (const [q, n] of [[p.array, p.array.length], [o.matrixWorld.elements, 16], ...(o.isInstancedMesh ? [[o.instanceMatrix.array, o.count * 16]] : [])]) for (let i = 0; i < n; i++) s += q[i] * (1 + (i % 97)); l.push(Math.round(s * 100) / 100); });
  return l;
};
const arma = async () => { e = undefined; const c = document.createElement('canvas'); return montar(c, { gl: window.sinTarjeta(c), caja: () => [300, 200], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} }); };
window.mide = async (flota) => {
  const v = await arma(), una = formas(), sale = {}, rayos = [];
  const pide = ([x, y, z]) => rayos.push({ x, y, z, da: -9 }) - 1;
  for (const id of Object.keys(ESCONDITES)) {
    if (!ESCONDITES[id].en) continue;
    v.ponDia({ gato: id }); v.cuadro({ t: 40, sombras: false });
    // Debajo de él, y donde pone las patas de adelante.
    const p = v.gato.pies, ry = ESCONDITES[id].en[3];
    sale[id] = { en: v.gato.id, bajo: pide(p), patas: [-0.16, 0.16].map((a) => pide([p[0] + Math.sin(ry) * 0.42 + Math.cos(ry) * a, p[1], p[2] + Math.cos(ry) * 0.42 - Math.sin(ry) * a])), brincos: brincosDe(id).map(pide) };
  }
  // Una pasada por todos los triángulos sólidos: ni osos, ni el propio gato, ni lo que se transparenta. De cada punto queda lo más alto que tiene debajo, hasta un metro por encima.
  const M = new T.Matrix4(), t = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const mira = (o, m) => {
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, caja = (o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox)).clone().applyMatrix4(m), cerca = rayos.filter((r) => r.x >= caja.min.x && r.x <= caja.max.x && r.z >= caja.min.z && r.z <= caja.max.z);
    if (cerca.length) for (let i = 0; i < n; i += 3) {
      const [A, B, C] = t; for (let k = 0; k < 3; k++) t[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m);
      const d = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z);
      if (Math.abs(d) > 1e-9) for (const r of cerca) { const a = ((B.z - C.z) * (r.x - C.x) + (C.x - B.x) * (r.z - C.z)) / d, b = ((C.z - A.z) * (r.x - C.x) + (A.x - C.x) * (r.z - C.z)) / d; if (a < 0 || b < 0 || a + b > 1) continue; const y = a * A.y + b * B.y + (1 - a - b) * C.y - r.y; if (y < 1 && y > r.da) r.da = y; }
    }
  };
  e.updateMatrixWorld(true);
  e.traverseVisible((o) => {
    if (!o.isMesh || o.isSkinnedMesh || [o.material].flat()[0].transparent) return;
    for (let p = o; p; p = p.parent) if (p.name === 'escondido') return;
    if (!o.isInstancedMesh) mira(o, o.matrixWorld);
    else for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); if (Math.abs(M.determinant()) > 1e-6) mira(o, M.premultiply(o.matrixWorld)); }
  });
  const sueltas = flota ? window.flota() : [], metidos = flota ? window.metidos() : null;
  v.destruye();
  const w = await arma(), otra = formas(); w.destruye();
  const da = (i) => rayos[i].da;
  return [{ piezas: una.length, cambian: una.length === otra.length ? una.filter((x, i) => x !== otra[i]).length : -1 }, sueltas, metidos, Object.fromEntries(Object.entries(sale).map(([id, s]) => [id, { en: s.en, bajo: da(s.bajo), patas: Math.max(...s.patas.map(da)), brincos: s.brincos.map(da) }]))];
};`;
const b = await chromium.launch();
try {
  for (const [mundo, nombre] of [['', 'el valle'], ['reino', 'el reino'], ['remiendo', 'el mundo remendado']]) {
    const antes = process.env.MUNDO;
    process.env.MUNDO = mundo;
    const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
    process.env.MUNDO = antes ?? '';
    const p = await b.newPage();
    p.on('pageerror', (/** @type {any} */ x) => console.error(x.stack.slice(0, 600)));
    await p.addInitScript(sinTarjeta);
    await p.route('http://valle.prueba/**', (/** @type {any} */ r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await p.goto('http://valle.prueba/');
    await p.addScriptTag({ content: outputFiles[0].text });
    const [veces, sueltas, metidos, sitios] = await p.evaluate((/** @type {boolean} */ f) => /** @type {any} */ (window).mide(f), Boolean(mundo)), todos = Object.entries(sitios);
    if (process.env.VER) for (const q of sueltas) console.log(JSON.stringify(q));
    if (process.env.VER) for (const [id, s] of todos) console.log(nombre, id, s.en, s.bajo.toFixed(2), s.patas.toFixed(2), s.brincos.map((/** @type {number} */ q) => q.toFixed(2)).join(' '));
    const lejos = (/** @type {number} */ q, tope = 0.2) => Math.abs(q) > tope;
    // Detrás del puesto, lo de delante son las cajas de fruta: ahí se asoma, no pisa.
    const hundidos = todos.filter(([id, s]) => s.en !== id || lejos(s.bajo) || (id !== 'puesto' && s.patas > 0.2)).map(([id, s]) => `${id} (debajo ${s.bajo.toFixed(2)} m, delante ${s.patas.toFixed(2)} m)`);
    const caen = todos.filter(([, s]) => s.brincos.some((/** @type {number} */ q) => lejos(q, 0.25))).map(([id, s]) => `${id} (${s.brincos.map((/** @type {number} */ q) => q.toFixed(2)).join(', ')})`);
    cumple(todos.length === 13 && !hundidos.length, `en ${nombre}, el gato se sienta encima en sus ${todos.length} escondites, con las patas a la vista${hundidos.length ? `, menos en ${hundidos.join('; ')}` : ''}`);
    cumple(!caen.length, `en ${nombre}, cada brinco con que baja cae donde se pisa${caen.length ? `, menos en ${caen.join('; ')}` : ''}`);
    cumple(veces.piezas > 150 && !veces.cambian, `en ${nombre}, armarlo otra vez da las mismas ${veces.piezas} piezas${veces.cambian ? `, menos ${veces.cambian}` : ''}`);
    if (mundo) {
      // La primera es el mundo entero. Los libros de la torre vuelan a propósito, la campana cuelga de su eje y la barca y dos piedras están en el agua; lo de menos de 20 triángulos es el recorte de la orilla.
      const libro = (/** @type {any} */ q) => q.n === 108 && q.de[1] > 43, agua = (/** @type {any} */ q) => q.de[1] < -0.5, campana = (/** @type {any} */ q) => q.de[0] > -58 && q.a[0] < -55 && q.de[1] > 7.5 && q.a[1] < 10;
      // (663) En el mundo remendado, las peñas de la noche también vuelan. Y lo que se sale de lo medido queda partido: ese no cuenta.
      const pena = (/** @type {any} */ q) => mundo === 'remiendo' && q.n === 96 && q.de[1] > 14, partido = (/** @type {any} */ q) => q.de[2] < -42;
      const aire = sueltas.slice(1).filter((/** @type {any} */ q) => q.n >= 20 && !libro(q) && !agua(q) && !campana(q) && !pena(q) && !partido(q));
      cumple(sueltas[0]?.n > 5e5 && !aire.length, `en ${nombre}, ninguna pieza queda en el aire${aire.length ? `, menos ${aire.map((/** @type {any} */ q) => `${q.n} triángulos de [${q.de}] a [${q.a}]`).join('; ')}` : ''}`);
      cumple(metidos.mirados > 60 && !metidos.sale.length, `en ${nombre}, ningún árbol ni mata de los ${metidos.mirados} del pueblo quedó metido en una pared${metidos.sale.length ? `, menos en ${metidos.sale.join('; ')}` : ''}`);
    }
    await p.close();
  }
} finally { await b.close(); }
process.exit(mal ? 1 : 0);
