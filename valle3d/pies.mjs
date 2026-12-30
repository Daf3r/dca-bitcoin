// (879) Cuánto se desliza cada pie mientras pisa, sin navegador: en cada apoyo, lo que recorre por el suelo la parte de la planta que lo toca.
//   node pies.mjs                          los cambios de escena de un día corriente
//   node pies.mjs nada amanece clases sombra      esos, de dos en dos
// Separa el arranque y la frenada (medio segundo), el giro (más de 40° por segundo) y la marcha pareja. MUNDO=reino o MUNDO=remiendo, los de ese mapa (sin la armadura, que va por el aire).
globalThis.DE_CORRIDO = true;
import { build } from './mundos.mjs';

const PASO = 1 / 60, DURA = 20, TOCA = 0.012, arg = process.argv.slice(2), nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
const PARES = arg.length ? arg : 'nada amanece amanece clases clases sombra sombra siesta siesta trompo trompo pupusas pupusas fresca fresca noche amanece mercado domingo nada nada lluvia lluvia pupusas'.split(' ');
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { outputFiles } = await build({
  stdin: { contents: "export { vida } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export { momentos } from './momentos.js'; export { Vector3 } from 'three';", resolveDir: new URL('fuente', import.meta.url).pathname },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const { vida, hay, llegan, momentos, Vector3 } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), van = ['los-diez', 'peluche'].map(hay).filter(Boolean), v = new Vector3();
for (const m of van) llegan(m.visten);
const FASES = ['arranque', 'giro', 'frenada', 'parejo'], todo = Object.fromEntries(FASES.map((f) => [f, []]));

/** Los puntos de la planta de cada pie: los más bajos de los que siguen solo a su hueso. */
const plantas = new WeakMap(), planta = (piel) => {
  if (!plantas.has(piel)) {
    const { position: p, skinIndex: h, skinWeight: w } = piel.geometry.attributes;
    plantas.set(piel, [13, 14].map((i) => { const l = []; for (let j = 0; j < p.count; j++) if (h.getX(j) === i && w.getX(j) > 0.99) l.push(j); l.sort((a, b) => p.getY(a) - p.getY(b)); return l.slice(0, Math.ceil(l.length / 3)).filter((_, k) => k % 3 === 0); }));
  }
  return plantas.get(piel);
};
for (let n = 0; n + 1 < PARES.length; n += 2) {
  const [a, b] = [PARES[n], PARES[n + 1]].map((k) => (k === 'nada' ? '' : k)), g = vida(), m = momentos(g, false, (t) => 36000 + t, () => ({ hoy: '2027-02-03', hora: 12 }));
  g.crecen('2027-02-03');
  for (const q of van) m.suma(q);
  m.pon(a, true, '', false);
  const osos = g.todos.filter((s) => s.quien !== 'armadura').map((s) => ({ s, piel: s.obj.children.find((h) => h.isSkinnedMesh && h.geometry.attributes.color), va: [], pie: [{ antes: null, d: 0 }, { antes: null, d: 0 }], apoyos: [] })).filter((o) => o.piel);
  for (let k = -180; k * PASO < DURA; k++) {
    const t = 100 + k * PASO;
    if (!k) m.pon(b, false, '', false);
    m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t);
    if (k < 0) continue;
    for (const o of osos) {
      const { position: p, rotation: r } = o.s.obj, u = o.va.at(-1), pasa = o.s.obj.visible && p.y < 12, c = { x: p.x, z: p.z, r: r.y, v: 0, w: 0 };
      if (u) { c.v = Math.hypot(p.x - u.x, p.z - u.z) / PASO; c.w = Math.abs(Math.atan2(Math.sin(r.y - u.r), Math.cos(r.y - u.r))) / PASO; }
      o.va.push(c);
      if (!pasa || c.v < 0.05 && c.w < 0.1 || c.v > 12) { for (const q of o.pie) { if (q.d) o.apoyos.push([q.k0, o.va.length - 1, q.d]); q.antes = null; q.d = 0; } continue; }
      o.s.obj.updateMatrixWorld(true);
      const puntos = planta(o.piel).map((l) => l.map((j) => { o.piel.getVertexPosition(j, v).applyMatrix4(o.piel.matrixWorld); return [v.x, v.y, v.z]; })), suelo = p.y;
      o.pie.forEach((q, i) => {
        const P = puntos[i], d = [];
        if (q.antes) for (let j = 0; j < P.length; j++) if (P[j][1] < suelo + TOCA && q.antes[j][1] < q.suelo + TOCA) d.push(Math.hypot(P[j][0] - q.antes[j][0], P[j][2] - q.antes[j][2]));
        if (d.length) { d.sort((x, y) => x - y); if (!q.d) q.k0 = o.va.length - 1; q.d += d[d.length >> 1] + 1e-9; } else if (q.d) { o.apoyos.push([q.k0, o.va.length - 1, q.d]); q.d = 0; }
        q.antes = P; q.suelo = suelo;
      });
    }
  }
  for (const o of osos) for (const [k0, k1, d] of o.apoyos) {
    const quieto = (i) => (o.va[i]?.v ?? 0) < 0.05, cerca = (i, s) => Array.from({ length: 30 }, (_, j) => i + j * s).some(quieto), w = Math.max(...o.va.slice(k0, k1 + 1).map((q) => q.w));
    todo[cerca(k0, -1) ? 'arranque' : cerca(k1, 1) ? 'frenada' : w > 0.7 ? 'giro' : 'parejo'].push([d * 100, o.s.quien, `${PARES[n]} → ${PARES[n + 1]}`, (k0 * PASO).toFixed(1)]);
  }
}
console.log('fase        apoyos  mediana    p95   el peor');
for (const f of FASES) { const l = todo[f].sort((a, b) => a[0] - b[0]), q = (u) => l[Math.floor((l.length - 1) * u)]?.[0].toFixed(1) ?? '-', p = l.at(-1); console.log(`${f.padEnd(10)}  ${String(l.length).padStart(6)}  ${q(0.5).padStart(4)} cm  ${q(0.95).padStart(4)} cm   ${p ? `${p[0].toFixed(1)} cm, ${p[1]}, ${p[2]}, a los ${p[3]} s` : ''}`); }
if (process.env.VER) for (const f of FASES) for (const p of todo[f].slice(-6)) console.log(f, p[0].toFixed(1), ...p.slice(1));
