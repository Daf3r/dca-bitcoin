// Revisa cómo se mueven los osos y las cosas de cada momento, cuadro por cuadro y sin navegador: que nada dé saltos, que ningún brazo se
// estire de más ni se tuerza la muñeca, y que nada se aplaste. Es la parte «en movimiento» de la revisión de un modelo (LEEME.md); la tira de
// cuadros se mira aparte, porque hay cosas que solo se ven.
// Uso: node movimiento.mjs [--segundos 60] [--fino] [--llega] ensayo funcion obra=10 cosecha=5   (sin nombres, todos)
//      node movimiento.mjs --seguidos 24 nada obra=15 nada reparte=5 nada   (uno tras otro, a pie: nadie se encima ni salta; `nada` es la plaza de siempre)
//      `=dato` es lo que ese momento necesita saber (el mes del huerto, las tardes de obra); `--llega`, cómo caminan hasta su puesto.
import { build } from 'esbuild';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : Number(arg.splice(i, 2)[1]); };
const MIRA = lee('--mira', 0), DURA = lee('--segundos', 60), SEGUIDOS = lee('--seguidos', 0), llega = arg.includes('--llega') && Boolean(arg.splice(arg.indexOf('--llega'), 1)), PASO = 1 / 30;
/** Lo que se perdona: metros de salto en un cuadro (en un adulto), cuánto se estira un brazo (el motor llega a 1.3) y grados que gira de golpe una patita.
 * Con `--fino`, lo que se le pide a algo nuevo; sin él, lo que no se le perdona a nada. */
const TOPE = arg.includes('--fino') && arg.splice(arg.indexOf('--fino'), 1) ? { salto: 0.1, cosa: 0.25, estira: 1.31, tuerce: 34 } : { salto: 0.3, cosa: 0.6, estira: 1.31, tuerce: 45 };

// Las texturas que se dibujan en un lienzo no hacen falta aquí.
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false };
const { outputFiles } = await build({
  stdin: { contents: "export { vida } from './vida.js'; export { momentos, MOMENTO } from './momentos.js'; export { hayCirco } from './camina.js'; export { estacion } from './forasteros.js'; export { tren, ALTO } from './tren.js'; export * as T from 'three';", resolveDir: join(aqui, 'fuente'), sourcefile: 'movimiento.js' },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'movimiento-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const { vida, momentos, MOMENTO, hayCirco, estacion, tren, ALTO, T } = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });

const PARTES = { cabeza: 2, 'patita izq.': 11, 'patita der.': 12, 'pie izq.': 13, 'pie der.': 14 }, V = () => new T.Vector3(), Q = () => new T.Quaternion(), q1 = Q(), pos = V(), esc = V();
const DE_DOCE = { finde: -400, doce: -100 }, DE_CIRCO = /^(carpa|ensayo|funcion)$/;
/** Pone un momento, lo deja correr y apunta lo peor de cada quien y de cada cosa. */
function mide(k, dato) {
  if (k === 'anden') return mide2(dato);
  const gente = vida(), m = momentos(gente, false, (t) => (DE_DOCE[k] ?? 36000) + t), raiz = new T.Group(), antes = new Map(), malo = new Map(), t0 = 100;
  hayCirco(DE_CIRCO.test(k));
  raiz.add(gente.grupo, m.grupo);
  const apunta = (quien, que, cuanto, t, tope) => { const c = `${quien} · ${que}`, x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (cuanto > tope) x.n++; if (cuanto > x.peor) { x.peor = cuanto; x.t = t; } x.tope = tope; malo.set(c, x); };
  const salta = (quien, que, p, escala, t, tope) => { // cuánto se aparta de donde lo llevaba su propio paso
    const c = `${quien} ${que}`, l = antes.get(c) ?? [];
    if (l.length === 2) apunta(quien, `${que} da un salto (m)`, Math.hypot(...[0, 1, 2].map((i) => p[i] - 2 * l[1][i] + l[0][i])) / escala, t, tope);
    antes.set(c, [...l, p].slice(-2));
    if (MIRA && Math.abs(t - MIRA) < 0.17 && globalThis.process.env.QUIEN === c) console.log('     ', c, t.toFixed(3), p.map((x) => x.toFixed(3)).join(' '));
  };
  if (llega) { m.pon('', true, ''); m.mueve(t0 - PASO); gente.anima(t0 - PASO, [0, 0], false, null); }
  m.pon(k, !llega, dato);
  for (let n = 0; n < DURA / PASO; n++) {
    const t = t0 + n * PASO, u = n * PASO;
    m.mueve(t);
    gente.anima(t, [0, 0], false, null);
    m.remata(t);
    raiz.updateMatrixWorld(true);
    for (const s of gente.todos) {
      if (!s.obj.visible) { for (const c of [...antes.keys()]) if (c.startsWith(`${s.quien} `)) antes.delete(c); continue; }
      if (['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)) continue;
      const talla = s.alto / 3.55;
      for (const [que, i] of Object.entries(PARTES)) {
        s.huesos[i].getWorldPosition(pos);
        salta(s.quien, que, pos.toArray(), talla, u, TOPE.salto);
      }
      for (const [que, codo, mano] of [['brazo izq.', 9, 11], ['brazo der.', 10, 12]]) {
        const c = `${s.quien} largo ${codo}`, L = s.huesos[codo].position.length(), L0 = antes.get(c) ?? L;
        antes.set(c, Math.min(L, L0));
        apunta(s.quien, `${que} se estira (veces)`, L / Math.min(L, L0), u, TOPE.estira);
        const w = `${s.quien} giro ${mano}`, g = s.huesos[mano].getWorldQuaternion(Q()), a = antes.get(w);
        if (a) apunta(s.quien, `${que}, la muñeca gira de golpe (°)`, (a.angleTo(g) * 180) / Math.PI, u, TOPE.tuerce);
        antes.set(w, g);
      }
      const e = s.obj.scale;
      if (Math.max(Math.abs(e.x - e.y), Math.abs(e.z - e.y)) > 1e-4) apunta(s.quien, 'se aplasta', Math.max(e.x, e.y, e.z) / Math.min(e.x, e.y, e.z), u, 1.001);
    }
    // Lo que rueda, vuela o se lleva en la mano. Lo que son muchas cosas chiquitas (papelillos, chispas) se mira a ojo.
    if (!llega) m.grupo.traverseVisible((o) => { // (al llegar, las cosas crecen en su sitio)
      if (o === m.grupo || o.isInstancedMesh || o.isPoints || !(o.isMesh || o.parent === m.grupo)) return;
      o.matrixWorld.decompose(pos, q1, esc);
      if (pos.y < -20 || (o.children.length && o.children.every((h) => !h.visible)) || Math.max(Math.abs(esc.x), Math.abs(esc.y)) < 0.03) return antes.delete(`cosa ${nombre(o)} pieza`); // guardada
      if (Number.isNaN(pos.x)) return apunta(`cosa ${o.name || o.id}`, 'sin sitio (NaN)', 9, u, 0);
      salta(`cosa ${nombre(o)}`, 'pieza', pos.toArray(), 1, u, TOPE.cosa);
    });
  }
  return [...malo].filter(([, x]) => x.n).sort((a, b) => b[1].peor / b[1].tope - a[1].peor / a[1].tope);
}
/** (543) El andén no es de la plaza: su gente y su tren van aparte. Se miran la llegada o la salida enteras, y un rato de la espera. */
function mide2(sale) {
  const est = estacion(), tr = tren(), antes = new Map(), malo = new Map();
  for (const [a, b] of [[0, 70], [ALTO.sale - 60, ALTO.sale + 50]]) {
    antes.clear();
    for (let y = a; y < b; y += PASO) {
      tr.userData.para(y, y, true);
      tr.userData.mueve(y);
      est.mueve(y, y, sale === 'sale', tr.userData.vagon);
      est.grupo.updateMatrixWorld(true);
      const mira = (c, p, escala, tope) => { const l = antes.get(c) ?? [], d = l.length === 2 ? Math.hypot(...[0, 1, 2].map((i) => p[i] - 2 * l[1][i] + l[0][i])) / escala : 0, x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (d > tope) x.n++; if (d > x.peor) { x.peor = d; x.t = y; } x.tope = tope; malo.set(c, x); antes.set(c, [...l, p].slice(-2)); };
      for (const [q, s] of Object.entries(est.todos)) for (const [que, i] of Object.entries(PARTES)) { if (s.obj.visible) { s.huesos[i].getWorldPosition(pos); mira(`${q} · ${que} da un salto (m)`, pos.toArray(), s.alto / 3.55, TOPE.salto); } else antes.delete(`${q} · ${que} da un salto (m)`); }
      if (!tr.userData.vagon.visible) antes.delete('el vagón · da un salto (m)'); else mira('el vagón · da un salto (m)', tr.userData.vagon.position.toArray(), 1, 0.03);
    }
  }
  return [...malo].filter(([, x]) => x.n).sort((p, q) => q[1].peor - p[1].peor);
}
const nombre = (o) => { let p = o; while (p && !p.userData.nombre && p.parent?.parent) p = p.parent; return `${p?.userData.nombre ?? '?'} #${o.id}`; };
const DATO = { obra: 10, cosecha: 10, reparte: 10, siembra: 5 }, lista = arg.length ? arg : [...new Set(Object.values(MOMENTO))].map((k) => (DATO[k] ? `${k}=${DATO[k]}` : k));
let mal = 0;
/** Un momento tras otro, caminando de uno al siguiente: nadie salta ni pisa el sitio de otro. */
function seguidos() {
  const gente = vida(), k0 = lista.map((x) => x.split('=')), m = momentos(gente, false, (t) => (DE_DOCE[k0.find(([k]) => DE_DOCE[k])?.[0]] ?? 36000) + t), malos = [];
  let t = 40, antes = {};
  hayCirco(false);
  m.pon('', true, '');
  for (const [i, [k, dato = '']] of k0.entries()) {
    const nom = k === 'nada' ? '' : k;
    hayCirco(DE_CIRCO.test(k) || (k === 'nada' && DE_CIRCO.test(k0[i - 1]?.[0] ?? '')));
    m.pon(nom, !i, dato);
    for (let n = 0; n < SEGUIDOS * 10; n++, t += 0.1) {
      m.mueve(t);
      gente.anima(t, [0, 0], false, null);
      m.remata(t);
      const S = Object.fromEntries(gente.todos.filter((s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu', 'pescador'].includes(s.quien)).map((s) => [s.quien, s.obj.position.toArray()])), Q = Object.keys(S), di = (que) => malos.push(`${i} ${k} a los ${(n / 10).toFixed(1)} s: ${que}`);
      for (const q of Q) {
        const [x, y, z] = S[q], w = antes[q];
        if (w && (Math.hypot(x - w[0], z - w[2]) > 0.6 || Math.abs(y - w[1]) > 0.5)) di(`${q} salta de ${w.map((v) => v.toFixed(1))} a ${S[q].map((v) => v.toFixed(1))}`);
        for (const r of Q) if (r < q && Math.hypot(x - S[r][0], z - S[r][2]) < 0.75) di(`${q} encima de ${r} en ${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
      antes = S;
    }
  }
  console.log(malos.length ? malos.slice(0, 40).join('\n') : 'nadie se encima ni salta');
  process.exit(malos.length ? 1 : 0);
}
if (SEGUIDOS) seguidos();
for (const x of lista) {
  const [k, dato = ''] = x.split('='), l = mide(k, dato);
  if (l.length) mal++;
  console.log(`${l.length ? '✗' : '✓'} ${x}`);
  for (const [que, { n, peor, t }] of l.slice(0, 14)) console.log(`   ${que}: ${peor.toFixed(2)} en el segundo ${t.toFixed(1)}${n > 1 ? ` · ${n} cuadros` : ''}`);
}
process.exitCode = mal ? 1 : 0;
console.log(mal ? `${mal} de ${lista.length} con algo que mirar` : `${lista.length} momentos, todo se mueve parejo`);
