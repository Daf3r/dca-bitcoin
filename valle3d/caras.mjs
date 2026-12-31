// Quién le tapa la cara a quién en la plaza (645). Con cada escena ya puesta se mira un minuto desde las cámaras de la app (la portada y la plaza, a 1920 y a 390) y
// desde donde la miran las hojas de contacto (`hojas.mjs`), que es como se revisa;
// se pinta la profundidad de los osos, sus sombreros y sus cosas, y se cuenta cuánta cara de cada uno queda detrás de otro.
//   node caras.mjs [--parte 1/3] [--desde 12] [--hasta 60] [--todo] [--datos salida.json] [--fotos carpeta] [escena …]     (sin nombres, todas)
// Sale lo que pasa de un tercio durante más de cinco segundos seguidos. Los que dan la espalda no cuentan. De quien está en alto (una escalera, un andamio) mira también
// lo que lo sostiene: si otro lo tapa, parece subido en su hombro. Con `--vistas`, una foto de cada cámara aunque no haya nada que decir. Necesita Playwright (o PLAYWRIGHT).
//   node caras.mjs --diciembre fresca siesta …     (657: con el portal puesto y el de los globos en su sitio de diciembre, que es otro)
//   node caras.mjs --visita costura clases mercado …     (648: con el pueblo lleno y el vecino de ese paso asomado a la plaza; solo se asoma con las escenas de todos los días)
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1]; }, hay = (k) => { const i = arg.indexOf(k); return i >= 0 && Boolean(arg.splice(i, 1)); };
const [parte, partes] = lee('--parte', '1/1').split('/').map(Number), DESDE = Number(lee('--desde', 12)), HASTA = Number(lee('--hasta', 60)), TODO = hay('--todo'), VISTAS = hay('--vistas'), VISITA = lee('--visita', ''), DICIEMBRE = hay('--diciembre'), DATOS = lee('--datos', ''), FOTOS = lee('--fotos', ''), TERCIO = 1 / 3, SEGUIDO = 5;
/** (720) En el reino, en la tortuga y en las islas la fecha dice por dónde entran y qué llevan puesto: sin `--diciembre`, un día de febrero. */
const HOY = ['reino', 'tortuga', 'islas'].includes(process.env.MUNDO) && !DICIEMBRE ? '2027-02-03' : '2026-12-24';
/** Los que se tapan a propósito: se abrazan, bailan pegados, van en fila o llevan a otro en brazos. */
const TODOS = '*', APOSTA = { desfile: TODOS, palmas: TODOS, /* pasan en fila por delante */ reparte: TODOS, /* la abuela rodea a cada vecino para darle lo suyo */ };
const entrada = `import { CARTELES } from '../../app/static/programa-plaza.js'; import * as T from 'three'; import { montar } from './montar.js'; import { MOMENTO } from './momentos.js'; import { DIARIO } from './guiones.js'; import { MOMENTO_MUNDO } from './guiones-mundo.js'; import { PISO } from './pueblo.js';
globalThis.DE_CORRIDO = true;
const VISITA = globalThis.VISITA = '${VISITA}', aqui = () => [...a.osos.todos, ...(VISITA ? a.vec.todos.filter((o) => o.obj.position.x > -62 && o.obj.position.z > 90) : [])].filter((o) => o.obj.visible && !LEJOS.has(o.quien));
let v, a, t = 100;
const DE = Object.fromEntries(Object.entries({ ...DIARIO, ...MOMENTO, ...MOMENTO_MUNDO }).reverse().map(([turno, k]) => [k, turno]));
window.escenas = () => [...Object.keys(DE), ...Object.keys(CARTELES), 'meta', 'navidad', 'cocina']; // la cocina del cachorrito llega en su archivo (732); la fiesta de una meta y un día corriente de diciembre no tienen turno: se piden aparte
window.arma = async (an, al) => {
  const c = document.createElement('canvas'); document.body.append(c);
  v = await montar(c, { caja: () => [an, al], hora: 'dia', altitud: 0.6, fijo: true, foto: false, doce: VISITA ? () => 40000 + t : undefined, dia: { hoy: '${HOY}' }, alArmar: (x) => { a = x; } });
};
const pasa = window.pasa = (s, dt = 1 / 20) => { for (let n = Math.round(s / dt); n-- > 0; ) { t += dt; v.cuadro({ t, dt, ver: false, horas: ['dia'], altitud: 0.6 }); } };
window.escena = (k) => {
  LUGAR = k === 'playa' ? 'playa' : 'plaza';
  const dia = { hoy: VISITA ? '2027-02-03' : '${HOY}', ...(VISITA && { pueblo: { n: 16, parte: null, nuevo: '', recien: VISITA, obras: 6, lleva: 0, arbol: 12 } }), hora: VISITA ? 11 : 12, turno: DE[k] ?? (k === 'cocina' ? k : ''), navidad: ${DICIEMBRE} || k === 'posada' || k === 'navidad' || /^(nb|n25|f31|e1|e6)-/.test(DE[k] ?? ''), obra: /^(obra|inaugura)$/.test(k) ? 10 : 0, meta: k === 'meta' ? 'campamento' : '' }, que = { siembra: [5, 'siembra', 0], cosecha: [10, 'guisquil', 1], reparte: [10, 'guisquil', 2] }[k];
  if (que) dia.huerto = { mes: que[0], que: que[1], fase: que[2] };
  if (/^(finde|doce)$/.test(k)) dia.doce = -100;
  // Los actores se eligen con el mismo registro que la plaza. Vaciar el cartel
  // al pasar al guion siguiente evita que se quede el de la función anterior.
  dia.plazaViva = null;
  if (CARTELES[k]) {
    dia.hora = 6.5;
    dia.turno = 'amanece';
    dia.plazaViva = { nombre: k, turno: v.momentoDe(dia.turno, dia.navidad, dia), dato: '2', mapa: ${Math.max(0, ['', 'reino', 'remiendo'].indexOf(process.env.MUNDO ?? ''))} };
  }
  v.ponDia({ ...dia, deUna: true }); pasa(1);
  if (CARTELES[k] && v.momento !== k) throw Error('No entró ' + k);
};
/** Los puntos de una cara, en las medidas de la cabeza: del centro a los lados y de la barbilla a la frente. */
const CARA = [];
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) { const g = i * 0.24, e = j * 0.21; CARA.push(new T.Vector3(30 * Math.sin(g) * Math.cos(e), 22 + 26.5 * Math.sin(e), 1 + 28 * Math.cos(g) * Math.cos(e))); }
const AN = 480, AL = 270, RT = new T.WebGLRenderTarget(AN, AL), HONDO = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), pix = new Uint8Array(AN * AL * 4), cam = new T.PerspectiveCamera(30, AN / AL, 4, 400), w = new T.Vector3(), q = new T.Vector3(), LEJOS = new Set(['guia', 'camisita', 'chiquitin', 'tu']);
HONDO.side = T.DoubleSide; cam.layers.enable(1);
const ASPECTO = { 1920: 16 / 9, 390: 390 / 844 }, medio = (l) => l.sort((x, y) => x - y)[l.length >> 1];
let LUGAR = 'plaza'; // desde dónde se mira de cerca: la plaza o, si se fueron a la playa, la playa
/** Donde se pone la cámara de las hojas de contacto: un poco de lado y cerca del grupo. */
function deCerca(l) {
  const cerca = (o) => l.filter((x) => Math.hypot(x.x - o.x, x.z - o.z) < 14), c = l.map(cerca).sort((p, q) => q.length - p.length)[0], caja = new T.Box3().setFromPoints(c), m = caja.getCenter(new T.Vector3());
  const d = Math.max(Math.max(12, caja.max.x - caja.min.x + 5) / 2 / Math.tan((30 * Math.PI) / 360) / 1.69, 15) + (caja.max.z - caja.min.z) / 2;
  return new T.Vector3(m.x + d * 0.12, 2.5 + d * 0.26 + 2.5, m.z + d);
}
/** Desde el sitio de la app: de cerca, con su encuadre; la portada, acercada a los que están juntos, para que cada cara tenga más puntos (tapa lo mismo). */
function encuadra(k, p, l) {
  const [vista, an] = k.split(/[ ,]+/); cam.position.copy(p);
  if (vista !== 'portada' && vista !== 'cerca') { globalThis.CON_AS(ASPECTO[an]); const v = globalThis.LA_VISTA(vista); cam.lookAt(v.o); cam.fov = v.fov; }
  else {
    const o = new T.Vector3(medio(l.map((x) => x.x)), medio(l.map((x) => x.y)), medio(l.map((x) => x.z))); cam.lookAt(o); cam.updateMatrixWorld();
    let tan = 0.02; for (const x of l) if (x.distanceTo(o) < 13) { q.copy(x).applyMatrix4(cam.matrixWorldInverse); tan = Math.max(tan, (Math.abs(q.x) + 2) / -q.z / cam.aspect, (Math.abs(q.y) + 2) / -q.z); }
    cam.fov = (Math.atan(tan) * 360) / Math.PI;
  }
  const lejos = medio(l.map((x) => x.distanceTo(p)));
  cam.near = Math.max(1, lejos - 60); cam.far = lejos + 60; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
}
/** Cuánta cara se le tapa a cada quien desde donde mira cada vista: { vista: { quien: [cuánto, quién lo tapa] } }. */
window.mira = (s) => {
  pasa(s);
  const sale = {}, G = [a.osos.grupo, globalThis.EL_MOM()?.grupo, VISITA && a.vec.grupo].filter(Boolean), quita = [];
  a.e.updateMatrixWorld(true);
  const cadena = new Set(G.flatMap((g) => { const l = []; for (let o = g; o; o = o.parent) l.push(o); return l; }));
  const osos = aqui().map((o) => { const m = o.huesos[2].matrixWorld; return { quien: o.quien, caras: CARA.map((c) => c.clone().applyMatrix4(m)), centro: new T.Vector3(0, 22, 1).applyMatrix4(m), frente: new T.Vector3(0, 0, 1).transformDirection(m), pie: o.obj.position.clone(), radio: 0.95 * new T.Vector3(30, 0, 0).applyMatrix4(m).distanceTo(new T.Vector3(0, 0, 0).applyMatrix4(m)) }; });
  // Lo que sostiene a quien está en alto: de sus pies al suelo, un paso de ancho. En la plaza el suelo es liso.
  // (666) El que trepa cuelga de su hilo: a él no lo sostiene nada desde abajo.
  for (const x of [...osos]) if (LUGAR === 'plaza' && x.quien !== 'trepa' && x.pie.z > 92 && x.pie.x < -14 && x.pie.y > PISO + 1.2) { const H = x.pie.y - PISO, l = []; for (let i = 1; i <= 6; i++) for (const k of [-0.45, 0, 0.45]) l.push(new T.Vector3(x.pie.x + k, PISO + (H * i) / 7, x.pie.z)); osos.push({ quien: 'debajo de ' + x.quien, de: x, caras: l, centro: l[9], radio: 0.4 }); }
  if (!osos.length) return { sale, donde: {}, sitios: [] };
  // (656) Lo que llevan en la mano y en la cabeza se dibuja junto, en una pieza que cuelga de la escena (una-pieza.js): también cuenta. Escondida, un paraguas no tapaba a nadie.
  const oculta = (o) => { for (const h of o.children) if (h.visible && !G.includes(h) && !h.userData.juntas) { if (cadena.has(h)) oculta(h); else if (!h.isLight) { h.visible = false; quita.push(h); } } };
  oculta(a.e);
  const fondo = a.e.background, niebla = a.e.fog; a.e.background = null; a.e.fog = null; a.e.overrideMaterial = HONDO;
  const r = a.r, antes = r.getRenderTarget(), color = r.getClearColor(new T.Color()), alfa = r.getClearAlpha(), sombra = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setClearColor('#ffffff', 1);
  // Dos cámaras que caen en el mismo sitio tapan lo mismo: se miran una vez.
  const sitios = new Map();
  for (const an of [1920, 390]) for (const k of ['portada', LUGAR]) { globalThis.CON_AS(ASPECTO[an]); const { p } = globalThis.LA_VISTA(k), c = p.toArray().map((x) => x.toFixed(1)).join(' '); if (sitios.has(c)) sitios.get(c)[0] += ', ' + k + ' ' + an; else sitios.set(c, [k + ' ' + an, p.clone()]); }
  if (LUGAR === 'plaza') sitios.set('cerca', ['cerca', deCerca(osos.filter((o) => o.frente).map((o) => o.centro))]);
  for (const [k, p] of sitios.values()) {
    encuadra(k, p, osos.filter((o) => o.frente).map((o) => o.centro));
    r.setRenderTarget(RT); r.clear(); r.render(a.e, cam); r.readRenderTargetPixels(RT, 0, 0, AN, AL, pix);
    sale[k] = {};
    for (const x of osos) {
      const alla = w.copy(p).sub(x.centro).normalize();
      if (x.frente && x.frente.dot(alla) < 0.3) continue;
      let tapan = 0, n = 0; const quienes = {};
      for (const c of x.caras) {
        q.copy(c).project(cam);
        const px = Math.round((q.x * 0.5 + 0.5) * AN), py = Math.round((q.y * 0.5 + 0.5) * AL);
        if (px < 0 || py < 0 || px >= AN || py >= AL || Math.abs(q.z) > 1) continue;
        n++;
        const i = (py * AN + px) * 4, z = globalThis.DESEMPACA(pix, i), d = globalThis.ALEJA(z, cam.near, cam.far), suyo = -w.copy(c).applyMatrix4(cam.matrixWorldInverse).z;
        if (d > suyo - 0.8) continue; // lo suyo (el ala del sombrero, la mano, lo que come) queda más cerca que eso
        tapan++;
        // ¿Quién? El oso más pegado a ese rayo de los que están delante.
        const rayo = new T.Ray(p.clone(), c.clone().sub(p).normalize());
        let mejor = 1.9, quien = 'algo'; for (const y of osos) if (y !== x && y.frente && y !== x.de && y.centro.distanceTo(p) < x.centro.distanceTo(p)) { const e = rayo.distanceToPoint(y.centro) / (y.radio / 0.95); if (e < mejor) { mejor = e; quien = y.quien; } }
        quienes[quien] = (quienes[quien] ?? 0) + 1;
      }
      if (n) sale[k][x.quien] = [tapan / n, Object.entries(quienes).sort((p, q) => q[1] - p[1])[0]?.[0] ?? ''];
    }
  }
  a.e.overrideMaterial = null; a.e.background = fondo; a.e.fog = niebla; r.setRenderTarget(antes); r.setClearColor(color, alfa); r.shadowMap.autoUpdate = sombra;
  for (const h of quita) h.visible = true;
  return { sale, donde: Object.fromEntries(osos.filter((o) => o.frente).map((o) => [o.quien, o.centro.toArray().map((x) => +x.toFixed(2))])), sitios: [...sitios.values()].map(([k, p]) => [k, p.toArray().map((x) => +x.toFixed(2))]) };
};
/** La plaza como se ve ahora desde una de las cámaras, acercada a los que están. */
window.foto = (k) => {
  const [vista, an] = k.split(/[ ,]+/), l = aqui().map((o) => new T.Vector3(0, 22, 1).applyMatrix4(o.huesos[2].matrixWorld)); if (an) globalThis.CON_AS(ASPECTO[an]);
  encuadra(k, vista === 'cerca' ? deCerca(l) : globalThis.LA_VISTA(vista).p, l);
  cam.near = 1; cam.far = 4200; cam.updateProjectionMatrix();
  const r = a.r; r.setSize(960, 540, false); r.render(a.e, cam); return r.domElement.toDataURL('image/jpeg', 0.8);
};
// Como lo empaca Three (packDepthToRGBA) y lo que mide de lejos.
globalThis.DESEMPACA = (b, i) => (b[i] / 255) * (255 / 256) + (b[i + 1] / 255) * (255 / 65536) + (b[i + 2] / 255) * (255 / 16777216) + (b[i + 3] / 255) / 16777216;
globalThis.ALEJA = (z, n, f) => (n * f) / (f - z * (f - n));`;
// El valle no enseña sus vistas ni quién está en la plaza: se le pide aquí, al empaquetarlo, sin tocar su código.
const abre = { name: 'abre', setup(b) { b.onLoad({ filter: /fuente\/montar\.js$/ }, async ({ path }) => {
  const s = await readFile(path, 'utf8'), ancla = '\n  let nadan = 0, rodea = false';
  if (s.split(ancla).length !== 2) throw new Error('montar.js cambió: falta dónde pedir las vistas');
  return { contents: s.replace(ancla, () => `\n  globalThis.LA_VISTA = (k) => vista(k); globalThis.EL_MOM = () => mom; globalThis.CON_AS = (x) => { as = x; };${ancla}`), loader: 'js' };
}); } };
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'caras.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error', plugins: [abre] });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let mal = 0; const datos = {};
try {
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  p.on('pageerror', (e) => console.error(e.message));
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(() => window.arma(64, 36));
  const todas = arg.length ? arg : (await p.evaluate(() => window.escenas())).sort().filter((_, i) => i % partes === parte - 1);
  for (const k of todas) {
    const l = new Map(), desde = k === 'meta' ? 2 : DESDE; // la meta empieza de una vez: nadie llega andando
    await p.evaluate(([q, n]) => { window.escena(q); window.pasa(n); }, [k, desde - 1]);
    const minuto = await p.evaluate((n) => Array.from({ length: n }, () => window.mira(1)), HASTA - desde + 1);
    for (const [i, { sale: ve }] of minuto.entries()) {
      // Quien da la espalda no tiene cara que tapar: a los dos segundos se empieza a contar otra vez.
      for (const x of l.values()) if (!ve[x.vista]?.[x.quien]) { if (++x.falta > 1) x.va = 0; } else x.falta = 0;
      for (const [vista, osos] of Object.entries(ve)) for (const [quien, [cuanto, tapa]] of Object.entries(osos)) {
      const c = `${vista} ${quien}`, x = l.get(c) ?? { vista, quien, va: 0, falta: 0, largo: 0, peor: 0, tapan: {}, cuando: 0 };
      x.va = cuanto > TERCIO ? x.va + 1 : 0;
      if (x.va) x.tapan[tapa] = (x.tapan[tapa] ?? 0) + 1;
      if (x.va > x.largo) { x.largo = x.va; x.cuando = desde + i - x.va + 1; }
      x.peor = Math.max(x.peor, cuanto);
      l.set(c, x);
      }
    }
    const malos = [...l.values()].filter((x) => x.largo > SEGUIDO && (TODO || !(APOSTA[k] === TODOS || APOSTA[k]?.includes(x.quien)))).map((x) => ({ ...x, tapan: Object.entries(x.tapan).sort((p, q) => q[1] - p[1])[0][0] }));
    // Lo mismo desde varias cámaras se dice una vez.
    const junto = new Map();
    for (const x of malos) { const c = `${x.quien} ← ${x.tapan}`; junto.set(c, [...(junto.get(c) ?? []), x]); }
    if (junto.size) mal++;
    if (DATOS) datos[k] = { minuto, malos };
    if (FOTOS && malos.length) for (const v of new Set(malos.map((x) => x.vista.split(', ')[0]))) await writeFile(join(FOTOS, `${k}-${v.replace(' ', '-')}.jpg`), Buffer.from((await p.evaluate((x) => window.foto(x), v)).split(',')[1], 'base64'));
    if (FOTOS && VISTAS) for (const { sitios } of [minuto.at(-1)]) for (const [v] of sitios) await writeFile(join(FOTOS, `${k}-${v.split(', ')[0].replace(' ', '-')}.jpg`), Buffer.from((await p.evaluate((x) => window.foto(x), v.split(', ')[0])).split(',')[1], 'base64'));
    console.log(`${junto.size ? '✗' : '✓'} ${k}`);
    for (const [c, xs] of junto) { const y = xs.sort((p, q) => q.largo - p.largo)[0]; console.log(`   ${c}: hasta ${Math.round(100 * Math.max(...xs.map((x) => x.peor)))} % de la cara, ${y.largo} s seguidos desde el ${y.cuando} · ${xs.map((x) => x.vista).join(', ')}`); }
  }
} finally { await b.close(); }
if (DATOS) await writeFile(DATOS, JSON.stringify(datos));
console.log(mal ? `${mal} escenas con caras tapadas` : 'nadie le tapa la cara a otro');
process.exitCode = mal ? 1 : 0;
