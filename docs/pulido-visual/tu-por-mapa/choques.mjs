// La medida fina de «Tú»: que la patita no suelte la vara, que nada de lo que lleva se le meta en el cuerpo, la cabeza, la mochila o la capa, que la punta no resbale y que todo vaya parejo. Corre donde ya se puso con `pon.mjs`.
//   MUNDO=<'', reino o remiendo> node choques.mjs <carpeta del repositorio> <traje…>
// Las medidas son las del oso (100 de alto). «hondo»: cuánto entra (negativo, cuánto aire queda). «brinco»: cuánto cambia su paso de un cuadro a otro, a 60 por segundo.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const [, , repo, ...trajes] = process.argv, valle = resolve(repo, 'valle3d'), { build } = await import(join(valle, 'mundos.mjs'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(resolve(repo), 'tests/'))('playwright');
const entrada = `import * as T from 'three'; import { oso } from './osos.js';
window.mide = (traje, casos) => { const REINO = traje.endsWith('reino') || ${process.env.MUNDO === 'reino'};
  const o = oso(traje, { alto: 7.6, fase: 0.4, cabeza: -0.05 }), b = o.huesos, s = 7.6 / 100, malla = o.obj.children[1], g = malla.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, inv = malla.skeleton.boneInverses, vara = o.anima.cargando >= 0 ? 18 + o.anima.cargando : 0; const D = o.anima.brazos?.[1]; D && console.log('hombro', D.h.toArray().map((v) => v.toFixed(1)).join(), 'brazo', (D.L1 + D.L2).toFixed(1), 'mano', D.f.toArray().map((v) => v.toFixed(1)).join());
  // Los puntos de cada hueso, sin moverse, en una rejilla.
  const de = new Map(), C = 6;
  for (let i = 0; i < P.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (W.getComponent(i, j) > W.getComponent(i, k)) k = j; const h = I.getComponent(i, k); if (!de.has(h)) de.set(h, []); de.get(h).push(i); }
  const red = new Map();
  const rejilla = (h) => { if (red.has(h)) return red.get(h); const R = new Map(); for (const i of de.get(h) ?? []) { const c = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.floor(v / C)).join(); (R.get(c) ?? R.set(c, []).get(c)).push(i); } red.set(h, R); return R; };
  const p = new T.Vector3(), q = new T.Vector3(), M = new T.Matrix4(), RI = new T.Matrix4();
  /** Cuánto entra el punto en lo que cuelga de ese hueso. Más allá de 6, no importa. */
  const hondo = (v, h) => {
    const R = rejilla(h), c = [v.x, v.y, v.z].map((x) => Math.floor(x / C)); let mejor = 1e9, m = -1;
    for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (const i of R.get([c[0] + a, c[1] + e, c[2] + f].join()) ?? []) { const d = (P.getX(i) - v.x) ** 2 + (P.getY(i) - v.y) ** 2 + (P.getZ(i) - v.z) ** 2; if (d < mejor) { mejor = d; m = i; } }
    if (m < 0) return -6;
    if (mejor > C * C) return -6;
    const dentro = -((v.x - P.getX(m)) * N.getX(m) + (v.y - P.getY(m)) * N.getY(m) + (v.z - P.getZ(m)) * N.getZ(m));
    // Si el punto más cercano queda de lado y no de frente, es la orilla de algo delgado (la visera, el ala): no está dentro.
    return dentro > 0 && dentro < 0.45 * Math.sqrt(mejor) ? -Math.sqrt(mejor) : dentro;
  };
  const unos = (h, n) => { const L = de.get(h) ?? [], k = Math.max(1, Math.floor(L.length / n)); return L.filter((_, i) => i % k === 0); };
  // Lo que lleva: la vara (sin la parte que va dentro de la patita) y, si trae más piezas grandes, el libro.
  const lleva = vara ? [['vara', vara, unos(vara, 420), [1, 2, 11, 9, 15, 16]]] : [];
  if (REINO) for (const h of [18, 19]) lleva.push(['libro', h, unos(h, 260), [1, 2, 3, 9, 11, 12, 15, 16, vara]]);
  lleva.push(['patita izquierda', 11, unos(11, 160), [1, 2]]);
  const parte = { 1: 'cuerpo', 2: 'cabeza', 3: 'brazo', 9: 'brazo', 11: 'patita', 12: 'patita derecha', 15: 'oreja', 16: 'oreja', [vara]: 'vara' }, F = new T.Vector3(), sale = [];
  for (const q0 of casos) {
    const peor = {}, resbala = [], brinco = {}, antes = {}, vel = {}; let suelta = 0, gira = 0, x = 0, t = q0.t0 ?? 200, puesta = null, f0 = null, r0 = null;
    const n = Math.round(q0.dura * 60), sua = (a, c, v) => { const u = Math.min(1, Math.max(0, (v - a) / (c - a))); return u * u * (3 - 2 * u); };
    for (let k = 0; k <= n; k++) {
      const seg = k / 60, [a0, a1] = q0.anda ?? [1e9, 1e9], anda = sua(a0, a0 + 0.35, seg) * (1 - sua(a1 - 0.45, a1, seg)), v = (q0.vel ?? 3.4) * sua(a0, a0 + 0.7, seg) * (1 - sua(a1 - 0.9, a1 + 0.05, seg)), cp = q0.compra !== undefined ? seg - q0.compra : -1;
      t += 1 / 60; x += v / 60; o.obj.position.set(0, x * (q0.cuesta ?? 0) + 0.22, x);
      const u = (t - 4) % 13;
      o.anima(t, { anda, zanco: x / 4.2, ...(cp >= 0 && { compra: cp }), ...(q0.saluda && anda < 0.01 && cp < 0 && { saluda: u < 1 ? sua(0, 0.5, u) : 1 - sua(2.7, 3.3, u) }), ...q0.op });
      if (k < 2) continue;
      o.obj.updateMatrixWorld(true); RI.copy(o.obj.matrixWorld).invert();
      const enRaiz = (h) => M.copy(RI).multiply(b[h].matrixWorld);
      // La patita, contra la vara: en la vara, siempre en el mismo punto.
      const V = new T.Matrix4().multiplyMatrices(enRaiz(vara), inv[vara]), H = new T.Matrix4().copy(V).invert().multiply(enRaiz(12)), f = new T.Vector3().setFromMatrixPosition(H), r = new T.Quaternion(); H.decompose(new T.Vector3(), r, new T.Vector3());
      if (!f0) { f0 = f; r0 = r; } suelta = Math.max(suelta, f.distanceTo(f0)); gira = Math.max(gira, r.angleTo(r0) * 57.3);
      if (k % 2 === 0) for (const [nombre, h, puntos, contra] of lleva) {
        const A = new T.Matrix4().multiplyMatrices(enRaiz(h), inv[h]);
        for (const c of contra) {
          const B = new T.Matrix4().multiplyMatrices(enRaiz(c), inv[c]).invert().multiply(A); let max = -9;
          for (const i of puntos) { p.fromBufferAttribute(P, i).applyMatrix4(B); const d = hondo(p, c); if (d > max) max = d; }
          const cl = nombre + ' / ' + parte[c]; if (!(peor[cl]?.[0] >= max)) peor[cl] = [+max.toFixed(2), +seg.toFixed(2)];
        }
      }
      // Los brincos: la punta, el libro, las patitas y la cabeza.
      const puntos = { punta: F.set(21.3, -1, 14.4).clone().applyMatrix4(V), 'patita izquierda': new T.Vector3().setFromMatrixPosition(enRaiz(11)), 'patita derecha': new T.Vector3().setFromMatrixPosition(enRaiz(12)), cabeza: new T.Vector3(0, 40, 0).applyMatrix4(enRaiz(2)) };
      if (REINO) puntos.libro = new T.Vector3(-57, 94, 0).applyMatrix4(new T.Matrix4().multiplyMatrices(enRaiz(18), inv[18]));
      for (const [c, w] of Object.entries(puntos)) { if (antes[c]) { const d = w.clone().sub(antes[c]); if (vel[c]) { const j = d.distanceTo(vel[c]); if (!(brinco[c]?.[0] >= j)) brinco[c] = [+j.toFixed(2), +seg.toFixed(2)]; } vel[c] = d; } antes[c] = w; }
      // La punta plantada: en el mundo, quieta.
      const suelo = puntos.punta.clone().applyMatrix4(o.obj.matrixWorld), alto = (suelo.y - suelo.z * (q0.cuesta ?? 0)) / s;
      if (anda > 0.99 && alto < 0.6) { if (puesta) resbala.push(Math.hypot(suelo.x - puesta.x, suelo.z - puesta.z) / s * 60); puesta = suelo; } else puesta = null;
    }
    sale.push({ caso: q0.caso, 'la patita se aparta de la vara': +suelta.toFixed(3), 'y gira (grados)': +gira.toFixed(2), 'la punta resbala (por segundo; mitad y peor)': [0.5, 0.999].map((c) => +(resbala.sort((a, e) => a - e)[Math.floor(c * resbala.length)] ?? 0).toFixed(1)), hondo: Object.fromEntries(Object.entries(peor).filter(([, v]) => v[0] > -2.5).sort((a, c) => c[1][0] - a[1][0])), brinco });
  }
  return sale;
};`;
const CASOS = [
  { caso: 'parado y saludando', dura: 34, saluda: true },
  { caso: 'anda en lo llano', dura: 5, anda: [0.3, 4.4] },
  { caso: 'sube', dura: 5, anda: [0.3, 4.4], cuesta: 0.3 },
  { caso: 'baja', dura: 5, anda: [0.3, 4.4], cuesta: -0.2 },
  { caso: 'aprisa', dura: 4, anda: [0.3, 3.4], cuesta: 0.15, vel: 6.5 },
  { caso: 'llega y guarda la compra', dura: 7, anda: [0.3, 1.8], compra: 1.8, cuesta: 0.15 },
];
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(valle, 'fuente'), sourcefile: 'choques.js' }, nodePaths: [join(valle, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
const b = await chromium.launch();
try {
  const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  await p.setContent('<body></body>'); await p.addScriptTag({ content: outputFiles[0].text });
  for (const t of trajes) { console.log(`── ${t}`); for (const r of await p.evaluate(([x, c]) => window.mide(x, c), [t, process.env.CASO ? CASOS.filter((c) => c.caso.includes(process.env.CASO)) : CASOS])) console.log(JSON.stringify(r)); }
} finally { await b.close(); }
