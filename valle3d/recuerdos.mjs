// (801) Desde dónde se mira un recuerdo en la tele: «Tú» entero, a su tamaño, con los pies en el camino; lo andado, encendido y a la vista; y un trozo de cielo para la fecha.
// Como en vuelos.mjs, no lo decide la tele: se mide aquí contra todo lo que hay levantado en el mapa y queda escrito en `recuerdo-plano.js`, cada mundo el suyo.
//   node recuerdos.mjs [--mira] [carpeta]     · MUNDO=reino|remiendo; con `--mira` no escribe; con carpeta, una foto por tramo. METROS=40-60, solo ese trecho.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const arg = process.argv.slice(2), MIRA = arg.includes('--mira'), FOTOS = arg.find((a) => !a.startsWith('--')), MUNDO = process.env.MUNDO ?? '', CADA = 4, [DESDE, HASTA] = (process.env.METROS ?? '0-9999').split('-').map(Number);
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { enLargo, largos, PARADAS, altura } from './terreno.js'; import { encuadre } from './vuelo-tele.js'; import { baldosas } from './choca.js'; import { CASA, PASOS, rutaDelRecuerdo } from './recuerdo-ruta.js';
const M = Math, L = largos.at(-1); let v, a, mundo;
window.largo = L; window.paradas = PARADAS;
window.arma = async () => {
  const c = document.createElement('canvas'); document.body.append(c);
  v = await montar(c, { caja: () => [960, 540], hora: 'tarde', altitud: 0.6, fijo: true, foto: true, dia: { hoy: '2026-01-14', hermanos: { f: '2026-01-14', ratos: [] } }, alArmar: (x) => { a = x; } });
  a.e.updateMatrixWorld(true);
  mundo = baldosas(a.e, new T.Box3().setFromPoints(Array.from({ length: M.floor(L) }, (_, i) => enLargo(i).p)).expandByScalar(60), new Set([a.osos.grupo, a.vec.grupo]));
  // Todo el que tiene cara: los de la cumbre, los vecinos, los tres y quien ande por ahí. «Tú» no, que es a quien se mira.
  a.e.traverse((o) => { if (!o.isSkinnedMesh || !o.visible || o.material.side === T.BackSide) return; for (let q = o; q; q = q.parent) if (!q.visible) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), alto = b.max.y - b.min.y; if (alto > 1.2 && alto < 14) gente.push([new T.Vector3((b.min.x + b.max.x) / 2, b.min.y + alto * 0.68, (b.min.z + b.max.z) / 2), alto]); });
  return [mundo.cuantos, L];
};
const gente = [], LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.7, 0, -0.7], [-0.7, 0, -0.7], [0, -0.7, -0.7]].map((x) => new T.Vector3(...x).normalize());
const q = new T.Vector3(), w = new T.Vector3(), CARA = [-1.5, 0, 1.5].flatMap((x) => [4, 5.2, 6.6].map((y) => [x, y, 1.4])), CUERPO = [-1, 0, 1].flatMap((x) => [1.4, 2.4, 3.2].map((y) => [x, y, 1])), PIES = [-1, 0, 1].map((x) => [x, 0.75, 1.3]);
const cam = new T.PerspectiveCamera(37, 16 / 9, 0.5, 900);
/** Dónde puede ir la fecha: el centro y medio ancho y alto, de -1 a 1. */
const LETRAS = [-0.5, -0.42, -0.34, 0.34, 0.42, 0.5].flatMap((x) => [0.62, 0.52, 0.42].map((y) => [x, y])), MEDIO = [0.42, 0.24];
/** Lo que ya se sabe de una toma sin mirar nada: es lo menos que le saldrá. */
const talla = (t) => 8.7 / (2 * t.lejos * M.tan((t.fov * M.PI) / 360)), minimo = (t) => M.abs(t.giro) * 0.7 + M.abs(talla(t) - 0.3) * 5 + M.abs(t.alto - 7) * 0.13;
/** Desde el mismo punto, «Tú» se ve igual con cualquier abertura. @type {Map<string, any>} */
let visto = new Map();
function nota(s, toma, dice, cota) {
  const p = enLargo(s).p, no = (k) => { dice[k] = (dice[k] ?? 0) + 1; return null; }, { p: o, o: mira, fov } = encuadre(p, toma, 16 / 9);
  const base = minimo(toma), clave = [o.x, o.y, o.z].map((x) => x.toFixed(2)).join(), ya = visto.get(clave);
  if (ya?.no) return no(ya.no);
  const nunca = (k) => { visto.set(clave, { no: k }); return no(k); };
  if (!ya && o.y < altura(o.x, o.z) + 2.4) return nunca('suelo');
  const ve = (l) => l.reduce((n, [x, y, z]) => n + (mundo.libre(o, q.set(p.x + x, p.y + y, p.z + z)) ? 1 : 0), 0) / l.length;
  if (!ya && ve(CARA) < 1) return nunca('cara');
  if (!ya && ve(CUERPO) < 0.99) return nunca('cuerpo');
  const pies = ya?.pies ?? ve(PIES); if (pies < 0.6) return nunca('pies');
  if (!ya && LADOS.some((x) => mundo.choca(o, x, 3) < 3)) return nunca('pegado');
  visto.set(clave, { pies });
  cam.position.copy(o); cam.fov = fov; cam.lookAt(mira); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // Lo andado: cuánto se ve de cada metro del camino, y más lo que está cerca de él.
  const via = []; let ven = 0, todo = 0;
  for (let u = M.max(0, s - 90); u < s - 1.5; u += 1.5) {
    const c = enLargo(u).p, k = 1 + 1.4 * M.exp(-(s - u) / 22); w.copy(c); w.y += 0.35; q.copy(w).project(cam); todo += k;
    if (M.abs(q.x) < 0.95 && M.abs(q.y) < 0.93) { via.push([q.x, q.y]); if (mundo.libre(o, w)) ven += k; }
  }
  const camino = todo ? ven / todo : 1;
  if (base + (1 - camino) * 6 + (1 - pies) * 1.2 > cota) return no('peor');
  // Los de la cumbre y los vecinos quietos no se cortan ni quedan bajo la fecha: basta con saber dónde están.
  const caras = gente.flatMap(([c, alto]) => { if (c.distanceTo(q.set(p.x, p.y + 5, p.z)) < 3.4) return []; q.copy(c).project(cam); const r = (alto * 0.3) / (c.distanceTo(o) * M.tan((fov * M.PI) / 360)); return q.z < 1 && r > 0.012 ? [[q.x, q.y, r]] : []; });
  let mejor = null;
  const suelo = -0.94;
  for (const [x, y] of LETRAS) {
    if (M.sign(x) === toma.lado) continue;
    if (via.some(([b, c]) => M.abs(b - x) < MEDIO[0] + 0.03 && M.abs(c - y) < MEDIO[1] + 0.05)) continue;
    let cielo = 0, n = 0;
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const l = mundo.choca(o, w.set(x + (i * MEDIO[0]) / 2, y + j * MEDIO[1], 0.5).unproject(cam).sub(o).normalize(), 170); cielo += l === Infinity ? 1 : l / 260; n++; }
    cielo /= n;
    const pisa = caras.filter(([b, c, r]) => M.abs(b - x) < MEDIO[0] + r / 1.78 && M.abs(c - y) < MEDIO[1] + r).length, k = cielo - pisa * 0.5 - M.abs(M.abs(x) - 0.42) * 0.3;
    if (!mejor || k > mejor.k) mejor = { k, x, y, cielo, pisa };
  }
  if (!mejor) return no('fecha');
  const partidas = caras.filter(([b, c, r]) => (M.abs(b) < 1 + r / 1.78 && M.abs(b) > 1 - r / 1.2 && M.abs(c) < 1) || (M.abs(c) < 1 + r && M.abs(c) > 1 - r * 1.3 && M.abs(b) < 1)).length;
  // Lo que le queda delante, muy cerca de la cámara, se come la pantalla.
  let delante = 0, n = 0; for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { if (mundo.choca(o, w.set(i * 0.24, j * 0.31, 0.5).unproject(cam).sub(o).normalize(), 15) < 15) delante++; n++; } delante /= n;
  return { nota: base + (1 - camino) * 6 + (1 - pies) * 1.2 + (1 - mejor.cielo) * 3 + mejor.pisa * 2 + delante * 6 + partidas * 1.4, camino, pies, cielo: mejor.cielo, delante, partidas, talla: talla(toma), letras: [mejor.x, mejor.y] };
}
const TOMAS = [1, -1].flatMap((lado) => [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.62, -0.62, 0.8, -0.8].flatMap((giro) => [32, 38, 44, 52].flatMap((lejos) => [3, 6, 9, 13, 18, 24].flatMap((alto) => [31, 36].flatMap((fov) => [0.3, 0.45].flatMap((corre) => [-0.1, 0.12, 0.34].map((alza) => ({ giro, lejos, alto, lado, fov, corre, alza, gorro: 9 })))))))).sort((a, b) => minimo(a) - minimo(b));
window.busca = (s) => {
  // De la que menos puede costar a la que más, y se deja de mirar cuando ya ninguna puede ganarle a las doce mejores.
  const dice = {}, l = [];
  visto = new Map();
  for (const t of TOMAS) {
    const cota = l[17]?.nota ?? Infinity;
    if (minimo(t) > cota) break;
    const k = nota(s, t, dice, cota);
    if (k) { l.push({ ...t, ...k }); l.sort((x, y) => x.nota - y.nota); }
  }
  // Y el vuelo de verdad: que no roce nada en todo el viaje, y que mientras se lee la fecha, con la cámara andando, se le siga viendo entero.
  const p = enLargo(s).p, ve = (o, l) => l.reduce((n, [x, y, z]) => n + (mundo.libre(o, q.set(p.x + x, p.y + y, p.z + z)) ? 1 : 0), 0) / l.length;
  const vuela = (t) => {
    const via = rutaDelRecuerdo(s, [s, t.giro, t.lejos, t.alto, t.lado, t.fov, t.corre, t.alza], 16 / 9, CASA); let roza = 0, tapan = 0;
    for (let u = 1.5; u < PASOS.fin - 1; u += 0.3) { const { p: o } = via(u); if (o.y < altura(o.x, o.z) + 2.2 || LADOS.some((x) => mundo.choca(o, x, 2.4) < 2.4)) roza++; }
    for (let i = 0; i <= 6; i++) { const { p: o } = via(M.min(PASOS.borra, PASOS.llega + (i * (PASOS.borra - PASOS.llega)) / 6)); tapan += (1 - ve(o, CARA)) * 3 + (1 - ve(o, CUERPO)) * 2 + (1 - ve(o, PIES)) * 0.4; }
    return { roza, tapan };
  };
  let van = null, menos = Infinity;
  for (const t of l) { const k = vuela(t), n = k.roza * 0.6 + k.tapan * 2 + t.nota; if (n < menos) [van, menos] = [{ ...t, ...k, tapan: +k.tapan.toFixed(2) }, n]; }
  return [van ? [van] : [], JSON.stringify(dice), l.length];
};
window.foto = (s, toma, [an, al] = [960, 540]) => {
  const p = enLargo(s).p, { p: o, o: m, fov } = encuadre(p, toma, an / al);
  v.cuadro({ t: 40, dt: 0.05, p: o.toArray(), o: m.toArray(), fov, horas: ['tarde'], altitud: altitudDe(s), pasa: 16.9 });
  const c = document.createElement('canvas'); c.width = an; c.height = al; const k = c.getContext('2d'); k.drawImage(a.r.domElement, 0, 0, an, al);
  if (toma.letras) { k.strokeStyle = '#fff'; const [x, y] = toma.letras; k.strokeRect(((x - MEDIO[0] + 1) / 2) * an, ((1 - y - MEDIO[1]) / 2) * al, MEDIO[0] * an, MEDIO[1] * al); }
  return c.toDataURL('image/jpeg', 0.85);
};
function altitudDe(s) { let x = 0, y = 1; for (let i = 0; i < 40; i++) { const k = (x + y) / 2; if (window.metro(k) < s) x = k; else y = k; } return (x + y) / 2; }
`;
const metro = { name: 'metro', setup(b) { b.onLoad({ filter: /fuente\/terreno\.js$/ }, async ({ path }) => ({ contents: `${(await import('node:fs')).readFileSync(path, 'utf8')}\nglobalThis.metro = (a) => enCamino(a).s;`, loader: 'js' })); } };
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'recuerdos.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error', plugins: [metro] });
const b = await chromium.launch({ executablePath: process.env.NAVEGADOR || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.error(e.message));
  p.setDefaultTimeout(0);
  await p.addScriptTag({ content: outputFiles[0].text });
  const [n, L] = await p.evaluate(() => window.arma());
  console.log(`${MUNDO || 'valle'}: ${(n / 1e3).toFixed(0)} mil triángulos; ${L.toFixed(0)} m de camino; campamentos en ${await p.evaluate(() => window.paradas.map((x) => +x.toFixed(1)).join(', '))}`);
  const lista = process.env.EN ? process.env.EN.split(',').map(Number) : Array.from({ length: Math.ceil(L / CADA) }, (_, i) => Math.min(L - 0.2, 1.5 + i * CADA)).filter((s) => s >= DESDE && s <= HASTA), filas = [];
  for (const s of lista) {
    const [[t], dice, van] = await p.evaluate((s) => window.busca(s), s);
    console.log(`${s.toFixed(1).padStart(6)}  ${t ? `${t.nota.toFixed(2)} [giro ${t.giro} lejos ${t.lejos} alto ${t.alto} lado ${t.lado} fov ${t.fov} corre ${t.corre} alza ${t.alza}] camino ${(t.camino * 100).toFixed(0)} pies ${(t.pies * 100).toFixed(0)} cielo ${(t.cielo * 100).toFixed(0)} delante ${(t.delante * 100).toFixed(0)} partidas ${t.partidas} talla ${t.talla.toFixed(2)} roza ${t.roza} tapan ${t.tapan} letras ${t.letras} (${van})` : `— ${dice}`}`);
    if (t) filas.push([+s.toFixed(1), t.giro, t.lejos, t.alto, t.lado, t.fov, t.corre, t.alza, ...t.letras]);
    if (t && FOTOS) await writeFile(join(FOTOS, `${MUNDO || 'valle'}-${s.toFixed(0).padStart(3, '0')}.jpg`), Buffer.from((await p.evaluate(([s, t]) => window.foto(s, t), [s, t])).split(',')[1], 'base64'));
  }
  if (!MIRA) await writeFile(join(aqui, 'fuente', MUNDO, 'recuerdo-plano.js'), `// (801) Lo escribe \`${MUNDO ? `MUNDO=${MUNDO} ` : ''}node recuerdos.mjs\`: no se edita a mano. Desde dónde se mira un recuerdo en cada tramo del camino:\n// [metro, por qué lado, a cuántos metros, cuánto más alto, de qué lado de la pantalla queda «Tú», abertura, cuánto se corre, cuánto se alza la mirada, y dónde va la fecha: a lo ancho y a lo alto].\nexport const RECUERDOS = [\n${filas.map((f) => `  [${f.join(', ')}],`).join('\n')}\n];\n`);
} finally { await b.close(); }
