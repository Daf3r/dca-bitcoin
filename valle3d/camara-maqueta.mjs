// (622) La cámara de la maqueta: que se mueva pareja y que nunca quede dentro de nada.
//   node camara-maqueta.mjs [--n 900] [--dia '{...}'] [--altitud 0.6]    movimiento: por cada gesto, la velocidad y el cambio más brusco entre dos cuadros;
//                                                                        dentro: en `n` sitios al azar, en qué cayó la cámara (con 1 m de aire)
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from './mundos.mjs';

const s = { type: /** @type {const} */ ('string') }, { values: o } = parseArgs({ options: { n: { ...s, default: '900' }, dia: { ...s, default: '{}' }, altitud: { ...s, default: '0.6' }, solo: { ...s, default: '' } } });
const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const entrada = `for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { montar } from './montar.js';
let cam, ctl, e;
const u = OrbitControls.prototype.update; OrbitControls.prototype.update = function (...a) { cam = this.object; ctl = this; return u.apply(this, a); };
const ad = T.Object3D.prototype.add; T.Object3D.prototype.add = function (...a) { if (this.isScene && !e) e = this; return ad.apply(this, a); };
const V = new T.Vector3(), W = new T.Vector3(), M = new T.Matrix4(), B = new T.Box3();
window.abre = async (dia, altitud) => {
  const c = document.createElement('canvas'); document.body.append(c); c.style.cssText = 'width:1280px;height:720px';
  window.v = await montar(c, { caja: () => [1280, 720], hora: 'dia', altitud, dia: JSON.parse(dia), fijo: true });
  await v.maqueta.prepara(); v.ve('maqueta');
};
/** Graba la cámara \`ms\` mientras pasa \`hace\`: giro de la vista en grados por segundo, y el salto de velocidad entre cuadros vecinos. */
window.graba = (ms, hace) => new Promise((f) => {
  const q = []; let t0 = performance.now(); (0, eval)(hace);
  requestAnimationFrame(function anda(t) { q.push([t, cam.position.clone(), cam.getWorldDirection(new T.Vector3()), ctl.target.clone()]); if (t - t0 < ms) requestAnimationFrame(anda); else {
    const w = [], z = [];
    for (let i = 1; i < q.length; i++) { const dt = Math.max(0.008, (q[i][0] - q[i - 1][0]) / 1000); w.push(q[i][2].angleTo(q[i - 1][2]) * 57.3 / dt); z.push(q[i][1].distanceTo(q[i - 1][1]) / dt / q[i][1].distanceTo(q[i][3])); }
    const salto = (l) => { let m = 0; for (let i = 3; i < l.length; i++) m = Math.max(m, Math.abs((l[i] + l[i - 1]) / 2 - (l[i - 2] + l[i - 3]) / 2)); return m; };
    f({ cuadros: q.length, giro: Math.max(...w).toFixed(1), saltoGiro: salto(w).toFixed(1), avance: Math.max(...z).toFixed(2), saltoAvance: salto(z).toFixed(2) });
  } });
});
window.dentro = async (n) => {
  const cosas = [];
  e.updateMatrixWorld(true);
  const nombre = (o) => { const l = []; for (let p = o; p && !p.isScene; p = p.parent) if (p.name) l.unshift(p.name); return l.join('/') || o.type + ' ' + (o.geometry.attributes.position?.count ?? 0); };
  e.traverseVisible((o) => {
    if (!o.isMesh || o.userData.mesa) return;
    if (o.isSkinnedMesh) { o.computeBoundingBox(); cosas.push([B.copy(o.boundingBox).applyMatrix4(o.matrixWorld).clone(), 'OSO ' + nombre(o)]); return; }
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); const c = B.copy(b).applyMatrix4(M); if (!c.isEmpty() && c.max.x - c.min.x < 14) cosas.push([c.clone(), 'copia ' + nombre(o)]); }
    else { const c = B.copy(b).applyMatrix4(o.matrixWorld); if (c.max.x - c.min.x < 14 && c.max.z - c.min.z < 14) cosas.push([c.clone(), nombre(o)]); }
  });
  const cae = {}, sitio = {}; let r = 7; const azar = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const da = cam.position.clone();
  for (let i = 0; i < n; i++) {
    ctl.target.set(-90 + azar() * 180, 4, -72 + azar() * 194);
    const th = azar() * 6.283, ph = 0.5 + azar() * 0.92, d = 26 + azar() * azar() * 60;
    cam.position.setFromSphericalCoords(d, ph, th).add(ctl.target);
    for (let k = 0; k < 3; k++) maq.encuadra(1);
    if (i % 200 === 0) await new Promise(requestAnimationFrame);
    const p = cam.position;
    for (const [c, k] of cosas) if (c.distanceToPoint(p) < 1) { cae[k] = (cae[k] ?? 0) + 1; sitio[k] ??= [p.x, p.y, p.z, ctl.target.x, ctl.target.y, ctl.target.z].map((x) => +x.toFixed(1)).join(' ') + '  caja ' + [...c.min.toArray(), ...c.max.toArray()].map((x) => x.toFixed(0)); }
  }
  return { cosas: cosas.length, cae: Object.entries(cae).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, m]) => m + ' · ' + k + ' · ' + sitio[k]) };
};
window.listo = true;`;
// La maqueta se deja a mano, para pedirle la cámara sin esperar cuadros.
const aMano = { name: 'a-mano', setup(q) { q.onLoad({ filter: /[\\/]maqueta\.js$/ }, async ({ path }) => ({ contents: (await readFile(path, 'utf8')).replace('return {\n    grupo: G, prepara,', 'return window.maq = {\n    grupo: G, prepara,') })); } };
const { outputFiles } = await build({ plugins: [aMano], stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  p.setDefaultTimeout(90000);
  p.on('pageerror', (x) => console.error(x.stack.slice(0, 900)));
  await p.setContent('<!doctype html><body style="margin:0"></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  await p.evaluate(([d, a]) => window.abre(d, a), [o.dia, Number(o.altitud)]);
  if (o.solo !== 'dentro') {
    for (const [que, ms, hace] of [
      ['al llegar', 3200, "v.ve('portada', 0.01); v.ve('maqueta')"], ['una flecha', 1400, 'v.maqueta.mueve(0.26, 0, 1)'],
      ['flecha apretada', 2200, 'let n = 0; const i = setInterval(() => { v.maqueta.mueve(0.26, 0, 1); if (++n > 8) clearInterval(i); }, 190)'],
      ['acercarse tres veces', 2400, 'for (let i = 0; i < 3; i++) setTimeout(() => v.maqueta.mueve(0, 0, 0.78), i * 250)'], ['más cerca', 2400, 'for (let i = 0; i < 5; i++) setTimeout(() => v.maqueta.mueve(0, 0, 0.78), i * 250)'],
      ['flecha, de cerca', 1400, 'v.maqueta.mueve(0.26, 0, 1)'], ['bajar, de cerca', 1600, 'v.maqueta.mueve(0, 0.3, 1)'], ['girar bajo, de cerca', 2400, 'v.maqueta.mueve(1.6, 0, 1)'], ['alejarse del todo', 3000, 'for (let i = 0; i < 7; i++) setTimeout(() => v.maqueta.mueve(0, 0, 1.28), i * 200)'],
    ]) console.log(que.padEnd(24), JSON.stringify(await p.evaluate(([m, h]) => window.graba(m, h), [ms, hace])));
  }
  if (o.solo !== 'mueve') { const q = await p.evaluate((n) => window.dentro(n), Number(o.n)); console.log(q.cosas, 'cosas'); console.log(q.cae.join('\n') || 'nunca quedó dentro de nada'); }
} finally { await b.close(); }
