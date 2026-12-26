// Mide si los osos se mueven con peso, sin navegador (640). movimiento.mjs dice si algo salta; esto, si se siente bien:
//   patina   cuánto resbala el pie que apoya, comparado con lo que avanza el cuerpo (0 %, clavado; 100 %, como en patines)
//   cabeza   cuántos segundos mira antes de voltear el cuerpo (negativo: la cabeza va detrás)
//   asienta  al pararse, cuánto sigue moviéndose en el medio segundo que sigue, en centésimas de su alto
//   orejas   cuánto se quedan atrás al arrancar, parar o brincar (grados)
//   tieso    lo más que alguien a la vista pasa sin mover nada que se note (segundos)
// Uso: node peso.mjs [--segundos 60] [--json salida.json] [--llega] [--fuente carpeta] posada misa=…   (sin nombres, todos los momentos; `nada`, la plaza de siempre)
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from './mundos.mjs';
globalThis.DE_CORRIDO = true; // el plan de cada cambio de escena, entero en el primer cuadro (momentos.js)

const aqui = dirname(fileURLToPath(import.meta.url)), arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1]; };
const DURA = Number(lee('--segundos', 60)), JSON_EN = lee('--json', ''), PARTE = lee('--parte', ''), FUENTE = lee('--fuente', ''), LLEGA = arg.includes('--llega') && Boolean(arg.splice(arg.indexOf('--llega'), 1)), PASO = 1 / 30;
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { outputFiles } = await build({
  stdin: { contents: "export { vida } from './vida.js'; export { momentos, MOMENTO } from './momentos.js'; export { hayCirco } from './camina.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export { MOMENTO_MUNDO } from './guiones-mundo.js'; export * as T from 'three';", resolveDir: FUENTE ? resolve(FUENTE) : join(aqui, 'fuente'), sourcefile: 'medida.js' },
  nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'peso-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const { vida, momentos, MOMENTO, MOMENTO_MUNDO, hay, llegan, hayCirco, T } = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });
const diez = hay('los-diez'); // (666) los que solo viven en un mundo
if (diez) llegan(diez.visten);

const { hypot, abs, max, min, PI, atan2 } = Math, DATO = { obra: 10, cosecha: 10, reparte: 10, siembra: 5 }, DE_DOCE = { finde: -400, doce: -100 }, DE_CIRCO = /^(carpa|ensayo|funcion)$/;
const v = new T.Vector3(), q = new T.Quaternion(), corto = (a) => a - 2 * PI * Math.round(a / (2 * PI)), rumbo = (o) => { v.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(q)); return atan2(v.x, v.z); };
/** Corre un momento y apunta, de cada quien, cuadro por cuadro, lo que hace falta para las cinco medidas. */
function corre(k, dato) {
  const nom = k === 'nada' ? '' : k, g = vida(), m = momentos(g, false, (t) => (DE_DOCE[k] ?? 36000) + t, () => ({ hoy: '2026-12-24', hora: 12 })), H = new Map(), t0 = 100;
  hayCirco(DE_CIRCO.test(k));
  if (diez) m.suma(diez);
  if (LLEGA) { m.pon('', true, ''); m.mueve(t0 - PASO); g.anima(t0 - PASO, [0, 0], false, null); }
  m.pon(nom, !LLEGA, dato);
  for (let n = 0; n < DURA / PASO; n++) {
    const t = t0 + n * PASO;
    m.mueve(t);
    g.anima(t, [0, 0], false, null);
    m.remata(t);
    g.grupo.updateMatrixWorld(true);
    for (const s of g.todos) {
      if (!s.obj.visible) { H.delete(s.quien); continue; }
      const e = s.obj.matrixWorld.getMaxScaleOnAxis(), de = (i) => s.huesos[i].getWorldPosition(v).toArray(), p = s.obj.getWorldPosition(v).toArray();
      if (!H.has(s.quien)) H.set(s.quien, []);
      H.get(s.quien).push({ e, p, cu: rumbo(s.huesos[1]), ca: rumbo(s.huesos[2]), pies: [13, 14].map((i) => [-3.5, 3, 8].map((z) => { v.set(0, -6, z).applyMatrix4(s.huesos[i].matrixWorld); return v.toArray(); })), cabeza: de(2), manos: [de(11), de(12)], oreja: [s.huesos[15].rotation.x, s.huesos[15].rotation.z, s.huesos[16].rotation.z] });
    }
  }
  return H;
}
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), mitad = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : null);
function mide(H) {
  const sale = { patina: [], cabeza: [], asienta: [], orejas: [], tieso: 0 }, quien = {};
  for (const [w, L] of H) {
    const N = L.length, vel = (i, de) => hypot(...[0, 2].map((j) => de(L[i])[j] - de(L[i - 1])[j])) / PASO, va = L.map((_, i) => (i ? vel(i, (x) => x.p) : 0)), mio = { patina: [], cabeza: [], asienta: [], orejas: [], tieso: 0 };
    let quieto = 0;
    for (let i = 1; i < N; i++) {
      const u = L[i], a = L[i - 1], alto = u.e * 100;
      // El pie que apoya: el de más abajo de los dos; y de él, la parte que pisa (el talón, la planta o la punta), que es la que no debe correrse.
      if (va[i] > 0.35) { const bajo = u.pies.map((p) => min(...p.map((x) => x[1]))), j = bajo[0] < bajo[1] ? 0 : 1, vuela = min(...bajo) - u.p[1] > 0.012 * alto; mio.patina.push(vuela ? 0 : min(2, min(...[0, 1, 2].filter((n) => u.pies[j][n][1] < bajo[j] + 0.03 * alto).map((n) => vel(i, (x) => x.pies[j][n]))) / va[i])); }
      const d = max(...[(x) => x.cabeza, ...[0, 1].map((j) => (x) => x.manos[j])].map((f) => hypot(...[0, 1, 2].map((j) => f(u)[j] - f(a)[j])))) / PASO / alto;
      quieto = d < 0.0016 && abs(corto(u.ca - a.ca)) / PASO < 0.02 ? quieto + PASO : 0;
      mio.tieso = max(mio.tieso, quieto);
    }
    // Voltearse: el cuerpo gira más de 35° en segundo y medio. ¿Quién lleva primero la cuarta parte del giro?
    for (let i = 20; i + 60 < N; i++) {
      const g0 = corto(L[i + 45].cu - L[i].cu);
      if (abs(g0) < 0.6 || abs(corto(L[i].cu - L[i - 4].cu)) > 0.03) continue;
      const llega = (f) => { for (let j = -18; j < 60; j++) if (corto(f(L[i + j]) - f(L[i - 20 + 0])) / g0 > 0.25) return j * PASO; return 2; };
      mio.cabeza.push(llega((x) => x.cu) - llega((x) => x.ca));
      i += 45;
    }
    // Pararse: venía andando y se queda quieto al menos ocho décimas.
    for (let i = 12; i + 26 < N; i++) if (va[i] < 0.06 && va[i - 1] >= 0.06 && max(...va.slice(i - 10, i)) > 0.6 && max(...va.slice(i + 1, i + 24)) < 0.06) {
      const rel = (x, f) => f(x).map((c, j) => c - x.p[j]), fin = rel(L[i + 24], (x) => x.cabeza);
      mio.asienta.push(max(...L.slice(i, i + 15).map((x) => hypot(...rel(x, (y) => y.cabeza).map((c, j) => c - fin[j])))) / L[i].e);
    }
    const o = L.map((x) => x.oreja[0]);
    mio.orejas.push(((max(...o) - min(...o)) * 180) / PI);
    quien[w] = { patina: media(mio.patina), anda: mio.patina.length * PASO, cabeza: mitad(mio.cabeza), giros: mio.cabeza.length, asienta: media(mio.asienta), paradas: mio.asienta.length, orejas: mio.orejas[0], tieso: mio.tieso };
    for (const c of ['patina', 'cabeza', 'asienta', 'orejas']) sale[c].push(...mio[c]);
    sale.tieso = max(sale.tieso, mio.tieso);
  }
  return { patina: media(sale.patina), cabeza: mitad(sale.cabeza), asienta: media(sale.asienta), orejas: media(sale.orejas), tieso: sale.tieso, giros: sale.cabeza.length, paradas: sale.asienta.length, quien };
}
let lista = arg.length ? arg : ['nada', ...new Set([...Object.values(MOMENTO), ...Object.keys(MOMENTO_MUNDO)])].filter((k) => k !== 'anden').map((k) => (DATO[k] ? `${k}=${DATO[k]}` : k));
if (PARTE) { const [i, n] = PARTE.split('/').map(Number); lista = lista.filter((_, j) => j % n === i - 1); }
const todo = {}, f = (x, d = 0, m = '') => (x == null ? '—' : x.toFixed(d) + m).padStart(7);
console.log(`${'momento'.padEnd(18)} patina  cabeza asienta  orejas   tieso`);
for (const x of lista) {
  const [k, dato = ''] = x.split('='), r = mide(corre(k, dato));
  todo[x] = r;
  console.log(`${x.padEnd(16)} ${f(r.patina == null ? null : r.patina * 100, 0, ' %')} ${f(r.cabeza, 2, 's')} ${f(r.asienta, 1)} ${f(r.orejas, 0, '°')} ${f(r.tieso, 1, 's')}`);
}
if (JSON_EN) await writeFile(JSON_EN, JSON.stringify(todo));
