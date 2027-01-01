// (669) Cuánto sitio deja quien camina: la distancia más corta, en planta, entre los de un mundo que van andando y los demás osos o los muebles de la plaza. Sin navegador.
// Cuenta el cuerpo, la cabeza, las manos con lo que llevan y la capa. Al llegar a su puesto y al salir de él manda lo cerca que ya estén ahí.
// Uso: MUNDO=remiendo node holgura.mjs [--menos 0.5] [--desde 100] [--solo hechicero] [i/n] [velitas trono …]   [nidos>marea hamaca>cepillada|dic …]   (sin nombres, todos los ratos y todas las fechas en que sale alguien de fuera; con otro `--desde`, el segundo en que empieza, salen en otro orden)
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from './mundos.mjs';
import { CARTELES } from '../app/static/programa-plaza.js';
globalThis.DE_CORRIDO = true;

const aqui = dirname(fileURLToPath(import.meta.url)), arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1]; };
const MENOS = Number(lee('--menos', 0.5)), DESDE = Number(lee('--desde', 100)), SOLO = lee('--solo', ''), parte = arg.findIndex((a) => /^\d+\/\d+$/.test(a)), [PI_, PN] = parte < 0 ? [1, 1] : arg.splice(parte, 1)[0].split('/').map(Number);
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { outputFiles } = await build({
  stdin: { contents: "export { vida } from './vida.js'; export { momentos, MOMENTO } from './momentos.js'; export { FIJOS } from './camina.js'; export { PISO } from './pueblo.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export * as T from 'three';", resolveDir: join(aqui, 'fuente') },
  nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'holgura-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const { vida, momentos, FIJOS, hay, llegan, PISO, T } = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });
const diez = hay('los-diez'); if (!diez) { console.log('este mundo no tiene gente aparte'); process.exit(0); }
llegan(diez.visten);

/** El día de cada fecha: algunas cambian de gente. */
const FECHA = { posada: '2026-12-09', villancico: '2026-12-09', cenareal: '2026-12-24', misareal: '2026-12-24', docereal: '2026-12-24', tamales: '2026-12-24', cena: '2026-12-24', estrena: '2026-12-25', limpia: '2026-12-31', finde: '2026-12-31', genesis: '2027-01-03', guarda: '2027-01-06', abuelos: '2027-01-17', amistad: '2027-02-14', boda: '2027-02-27', ramos: '2027-03-21', silencio: '2027-03-26', lectura: '2027-04-23', cruz: '2027-05-03', mananitas: '2027-05-10', pizza: '2027-05-22', padre: '2027-06-17', arbol: '2027-06-21', maestro: '2027-06-22', adorna: '2027-08-05', baile: '2027-08-05', moneda: '2027-09-07', ahuachapan: '2027-09-07', antorcha: '2027-09-14', farolitos: '2027-09-14', desfile: '2027-09-15', patria: '2027-09-15', cuelga: '2027-10-01', pinata: '2027-10-01', dulces: '2027-10-01', cartas: '2027-10-09', difuntos: '2026-11-01', velitas: '2026-11-02', musicos: '2026-11-22', cumple: '2027-04-12', meta: '2027-06-08' };
const RATOS = process.env.MUNDO !== 'remiendo' ? Object.keys(diez.MOMENTO_MUNDO) : ['primercafe', 'ciencias', 'travesura', 'paso', 'siesta', 'torres', 'poda', 'trono', 'rasgadura', 'faroles', 'martillo', 'fresca', 'trueno'], SUYOS = new Set(Object.keys(diez.anchos)), DE_CASA = ['guia', 'camisita', 'chiquitin', 'tu', 'pescador'];
const { hypot, max, min } = Math, PASO = 1 / 10, v = new T.Vector3();
/** Las rondas de un oso en planta: [x, z, radio, qué es]. */
function rondas(s) {
  const e = s.obj.matrixWorld.getMaxScaleOnAxis(), en = (i, x = 0, y = 0, z = 0) => { v.set(x, y, z).applyMatrix4(s.huesos[i].matrixWorld); return [v.x, v.z]; }, L = [[...en(1), 21 * e, 'cuerpo'], [...en(2, 0, 20), 25 * e, 'cabeza']];
  for (const i of [11, 12]) { const lleva = s.huesos[i].children.some((o) => !o.isBone && o.visible && o.isObject3D); L.push([...en(i, 0, -5, lleva ? 5 : 0), (lleva ? 10 : 6.5) * e, lleva ? 'lo que lleva' : 'mano']); }
  if (CON_CAPA.includes(s.quien)) L.push([...en(1, 0, -10, -17), 19 * e, 'capa']);
  return L;
}
const CON_CAPA = ['hechicero', 'martillo', 'cuernos', 'rey'], libre = (A, B) => { let l = Infinity, q = ''; for (const a of A) for (const b of B) { const d = hypot(a[0] - b[0], a[1] - b[1]) - a[2] - b[2]; if (d < l) [l, q] = [d, `${a[3]} · ${b[3]}`]; } return [l, q]; };
const deMueble = (A, e) => { let l = Infinity, q = ''; for (const [x, z, r, n] of A) { const d = (e.length === 4 ? hypot(max(e[0] - x, 0, x - e[1]), max(e[2] - z, 0, z - e[3])) : hypot(x - e[0], z - e[1]) - e[2]) - r; if (d < l) [l, q] = [d, n]; } return [l, q]; };
function mide(como) {
  // «nidos>marea», de un rato al que sigue de verdad; «…|dic», con el portal de diciembre puesto. Un nombre solo, desde la plaza de siempre y de vuelta.
  const [paso, dic] = como.split('|'), [k, de = null] = paso.split('>').reverse(), hoy = (dic && de !== null ? '2026-12-09' : null) ?? FECHA[k] ?? '2027-02-03', g = vida(), navidad = hoy.slice(5) >= '12-01' || hoy.slice(5) <= '01-06', hora = k === 'finde' ? -400 : 36000, m = momentos(g, false, (t) => hora + t, () => ({ hoy, hora: 10 })), sale = new Map();
  g.crecen?.(hoy); m.suma(diez);
  if (CARTELES[k]) m.suma(hay('plaza-viva'));
  const cuadros = [], t0 = DESDE, IDA = 42, cambia = de === null ? [[t0, k], [t0 + IDA, '']] : [[t0, k]]; let i = 0;
  m.pon(de ?? '', true, '', navidad); m.mueve(t0 - PASO); g.anima(t0 - PASO, [0, 0], false, null);
  for (let n = 0; n * PASO < (de === null ? IDA + 30 : IDA); n++) {
    const t = t0 + n * PASO;
    if (i < cambia.length && t >= cambia[i][0]) { m.pon(cambia[i][1], false, k === 'meta' && !i ? 'etapa' : CARTELES[k] && !i ? (process.env.MUNDO === 'reino' ? '2/1' : '2/2') : '', navidad); i++; }
    m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); g.grupo.updateMatrixWorld(true);
    const ven = new Map(g.todos.filter((s) => s.obj.visible && !DE_CASA.includes(s.quien)).map((s) => [s.quien, { R: rondas(s), x: s.obj.position.x, y: s.obj.position.y, z: s.obj.position.z }]));
    cuadros.push({ t, ven, est: m.estorbos });
  }
  // Quién anda: un cuarto de metro por segundo o más.
  const anda = (q, n) => { const a = cuadros[n - 2]?.ven.get(q), b = cuadros[n + 2]?.ven.get(q); return Boolean(a && b) && hypot(a.x - b.x, a.z - b.z) / (4 * PASO) > 0.25; };
  for (const q of SUYOS) {
    if (SOLO && q !== SOLO) continue;
    let tramo = null; const tramos = [];
    cuadros.forEach((_, n) => { if (anda(q, n)) { if (!tramo) tramos.push(tramo = [n, n]); tramo[1] = n; } else if (tramo && n - tramo[1] > 4) tramo = null; });
    for (const [a, b] of tramos) for (let n = a; n <= b; n++) {
      const c = cuadros[n], yo = c.ven.get(q); if (!yo || yo.y > 5 || yo.z < 95) continue; // por detrás de las casas no se ve
      const en = (w) => [a - 3, b + 3].map((j) => { const f = cuadros[max(0, min(cuadros.length - 1, j))], x = f.ven.get(q), y = f.ven.get(w); return x && y ? libre(x.R, y.R)[0] : Infinity; });
      const apunta = (que, l, con) => { const id = `${q} ← ${que}`, h = sale.get(id); if (!h || l < h.l) sale.set(id, { l, t: c.t - t0, con, y: yo.y, x: yo.x, z: yo.z }); };
      for (const [w, o] of c.ven) { if (w === q || Math.abs(o.y - yo.y) > 3) continue; const [l, con] = libre(yo.R, o.R); if (l < MENOS && l < min(...en(w)) - 0.02) apunta(w, l, con); }
      for (let e of [...FIJOS, ...c.est]) {
        // Una banca, la fuente o una mesa le quedan por debajo de las manos: ahí cuentan el cuerpo y la capa. La fuente se angosta hacia arriba, y lo suyo (el trono, su mesa) no es estorbo.
        const puntas = [a, b].map((j) => cuadros[j].ven.get(q)).filter(Boolean), sube = yo.y - PISO, pila = e === FIJOS[0], alto = e.length === 4 || e[2] === 0.15 || (e[2] > 2 && !pila);
        if (pila) e = [e[0], e[1], sube < 1 ? e[2] : sube < 2.1 ? 1.4 : 0.7];
        if (sube > (alto ? 6 : pila ? 3.6 : 1.6) || (c.est.includes(e) && puntas.some((p) => deMueble([[p.x, p.z, 0, '']], e)[0] < 2.2))) continue;
        const mio = (R) => (alto || pila && sube > 1 ? R : R.filter((r) => ['cuerpo', 'capa'].includes(r[3]))), [l, con] = deMueble(mio(yo.R), e); if (l >= MENOS) continue;
        const quieto = min(...[a - 3, b + 3].map((j) => { const f = cuadros[max(0, min(cuadros.length - 1, j))].ven.get(q); return f ? deMueble(mio(f.R), e)[0] : Infinity; })); if (l < quieto - 0.02) apunta(`mueble en ${((e.length === 4 ? (e[0] + e[1]) / 2 : e[0])).toFixed(1)}, ${((e.length === 4 ? (e[2] + e[3]) / 2 : e[1])).toFixed(1)}`, l, con);
      }
    }
  }
  return sale;
}
const lista = (arg.length ? arg : [...RATOS, ...Object.keys(FECHA), ...Object.keys(CARTELES)]).filter((_, i) => i % PN === PI_ - 1); let mal = 0;
for (const k of lista) {
  const s = [...mide(k)].sort((a, b) => a[1].l - b[1].l); if (s.length) mal++;
  console.log(`${s.length ? '✗' : '✓'} ${k}`);
  for (const [id, { l, t, con, x, y, z }] of s) console.log(`   ${id}: ${l.toFixed(2)} m a los ${t.toFixed(1)} s, en ${x.toFixed(1)}, ${z.toFixed(1)}${y > PISO + 0.4 ? `, a ${(y - PISO).toFixed(1)} m del suelo` : ''} (${con})`);
}
console.log(mal ? `${mal} de ${lista.length} con alguien a menos de ${MENOS} m al pasar` : `en ${lista.length} momentos, quien camina deja ${MENOS} m libres`);
process.exit(mal ? 1 : 0);
