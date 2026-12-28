// (763) A quién se le tapa la cara cuando los tres hermanos, el más chico y Puppy están juntos: en la mesa del almuerzo y en la cumbre. `caras.mjs` mira solo a los vecinos; esta los mira a todos, con sus
// mallas, sus gorros y lo que llevan, a la hora que se pida y desde las cámaras de la app: la portada, la plaza o la cumbre, y la que sigue a los hermanos, a 1920 y a 390.
//   node caras-tres.mjs --hora 12:20:30 --hasta 13:22 --cada 13            todo el almuerzo, cada 13 segundos
//   node caras-tres.mjs --hora 19:05 --hasta 19:20 --cada 7 --en cumbre
//   … --tope 0.2      cuánta cara tapada es demasiado (0.2)     --dia 2027-01-13     --todo   dice también lo que no llega al tope      --solo peque,peluche   solo esas caras      --donde   dónde está parado cada quien, su cara y desde dónde se mira     --meta principal   la fiesta de una meta, desde esa hora
// Dice de cada cara la mayor parte que se le tapa, cuánto del rato pasa del tope, y quién. Quien da la espalda no cuenta. Sale con error si a alguien se le tapa más del tope en más de la vigésima parte del rato.
// Con `MUNDO=reino`, en el reino. Necesita Playwright (o PLAYWRIGHT). La usa tests/los_cinco_se_ven.mjs.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright'), s = (d) => ({ type: /** @type {const} */ ('string'), default: d }), si = { type: /** @type {const} */ ('boolean'), default: false };
const { values: o } = parseArgs({ options: { hora: s('12:20:30'), hasta: s(''), cada: s('13'), en: s('plaza'), dia: s('2026-11-18'), tope: s('0.2'), solo: s(''), todo: si, donde: si, meta: s('') } });
const seg = (h) => h.split(':').reduce((n, x, i) => n + Number(x) * [3600, 60, 1][i], 0), DE = seg(o.hora), HASTA = o.hasta ? seg(o.hasta) : DE + 60, TOPE = Number(o.tope), PARTE = 1 / 20;
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { conEllos, gatoCon, ratosDe } from '../../app/static/hermanos-3d.js'; import { momentoEn } from '../../app/static/fechas-3d.js'; import { otroDia } from '../../app/static/dia-3d.js'; import { semanaDelCirco } from '../../app/static/en-el-pueblo.js';
const M = '${process.env.MUNDO ?? ''}', F = '${o.dia}'; let v, a, s = ${DE} - 6, t = 100, hoy = '';
// El reparto de ese día y el cielo son los mismos durante los 300 segundos del turno. La meta sí puede entrar entre dos cuadros.
let clave, datos;
const elDia = () => {
  const C = window.libroCielo, h = Math.floor(s / 300) / 12, meta = s > ${DE} ? '${o.meta}' : '', k = h + '/' + meta;
  if (clave === k) return datos;
  clave = k;
  const r = ratosDe(C, F, {}, M);
  datos = { ...otroDia(F, h), hermanos: { f: F, ratos: r, circo: semanaDelCirco(F), portal: F.slice(5) >= '12-01' || F.slice(5) <= '01-06' }, gato: gatoCon({}, r, h, M), turno: conEllos(momentoEn(C, F, h), r, h, M), ...(meta && { meta }) };
  return datos;
};
const anda = (n, dt) => { for (let i = 0; i < n; i++) { s += dt; t += dt; const q = elDia(); const k = q.turno + q.meta; if (k !== hoy) { if (hoy) v.ponDia(q); hoy = k; } v.cuadro({ t, dt, ver: false, horas: ['dia'], altitud: 0.6 }); } };
window.arma = async () => { const c = document.createElement('canvas'); document.body.append(c); v = await montar(c, { caja: () => [64, 36], hora: 'dia', altitud: 0.6, fijo: true, foto: false, doce: () => s, dia: elDia(), alArmar: (x) => { a = x; } }); await new Promise((r) => setTimeout(r, 50)); anda(180, 1 / 30); };
const CARA = [];
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) { const g = i * 0.24, e = j * 0.21; CARA.push(new T.Vector3(30 * Math.sin(g) * Math.cos(e), 22 + 26.5 * Math.sin(e), 1 + 28 * Math.cos(g) * Math.cos(e))); }
const AN = 480, AL = 270, RT = new T.WebGLRenderTarget(AN, AL), HONDO = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), pix = new Uint8Array(AN * AL * 4), cam = new T.PerspectiveCamera(30, AN / AL, 4, 400), w = new T.Vector3(), q = new T.Vector3();
cam.layers.enable(1);
const hondo = (i) => (pix[i] / 255) * (255 / 256) + (pix[i + 1] / 255) * (255 / 65536) + (pix[i + 2] / 255) * (255 / 16777216) + (pix[i + 3] / 255) / 16777216;
/** Los de esa parte del valle: los vecinos, los tres y quienes andan con ellos. */
const estan = () => { const h = globalThis.EL_HER(); return [...a.osos.todos, ...h.todos, ...Object.values(h.visitas).filter((x) => x.grupo.visible).flatMap((x) => x.todos)].filter((x, i, l) => x.obj.visible && l.indexOf(x) === i && (${JSON.stringify(o.en)} === 'cumbre' ? x.obj.position.y > 25 && x.obj.position.z < 40 && x.quien !== 'tu' : x.obj.position.z > 90 && x.obj.position.x < -8)); };
window.mira = (cada) => {
  anda(Math.max(1, Math.round((cada - 0.4) / 0.25)), (cada - 0.4) / Math.max(1, Math.round((cada - 0.4) / 0.25))); anda(12, 1 / 30);
  a.e.updateMatrixWorld(true);
  const osos = estan().map((x) => { const m = x.huesos[2].matrixWorld; return { quien: x.quien, pie: x.obj.position.toArray(), caras: CARA.map((c) => c.clone().applyMatrix4(m)), centro: new T.Vector3(0, 22, 1).applyMatrix4(m), frente: new T.Vector3(0, 0, 1).transformDirection(m), r: new T.Vector3(30, 0, 0).applyMatrix4(m).distanceTo(new T.Vector3(0, 0, 0).applyMatrix4(m)) }; }), sale = [], sitios = new Map(), r = a.r;
  for (const an of [1920, 390]) for (const k of ['portada', '${o.en}']) { globalThis.CON_AS(an > 400 ? 16 / 9 : 390 / 844); const p = globalThis.LA_VISTA(k).p, c = p.toArray().map((x) => x.toFixed(1)).join(); if (sitios.has(c)) sitios.get(c)[0] += ', ' + k + ' ' + an; else sitios.set(c, [k + ' ' + an, p.clone()]); }
  if (!osos.length) return { sale, s };
  const fondo = a.e.background, niebla = a.e.fog, antes = r.getRenderTarget(), color = r.getClearColor(new T.Color()), alfa = r.getClearAlpha(); r.shadowMap.autoUpdate = false; r.setClearColor('#ffffff', 1); a.e.background = null; a.e.fog = null; a.e.overrideMaterial = HONDO;
  const medio = (l) => (Math.min(...l) + Math.max(...l)) / 2;
  for (const [k, p] of sitios.values()) {
    // Desde el sitio de la app, acercada a ellos: tapa lo mismo y cada cara tiene más puntos.
    const l = osos.filter((x) => ${JSON.stringify(o.solo)} === '' || ${JSON.stringify(o.solo.split(','))}.includes(x.quien)).map((x) => x.centro); if (!l.length) continue;
    cam.position.copy(p); cam.lookAt(medio(l.map((x) => x.x)), medio(l.map((x) => x.y)), medio(l.map((x) => x.z))); cam.updateMatrixWorld();
    let tan = 0.01; for (const x of l) { q.copy(x).applyMatrix4(cam.matrixWorldInverse); tan = Math.max(tan, (Math.abs(q.x) + 2) / -q.z / cam.aspect, (Math.abs(q.y) + 2) / -q.z); }
    const lejos = medio(l.map((x) => x.distanceTo(p))); cam.fov = (Math.atan(tan) * 360) / Math.PI; cam.near = Math.max(1, lejos - 60); cam.far = lejos + 60; cam.updateProjectionMatrix();
    r.setRenderTarget(RT); r.clear(); r.render(a.e, cam); r.readRenderTargetPixels(RT, 0, 0, AN, AL, pix);
    for (const x of osos) {
      if (x.frente.dot(w.copy(p).sub(x.centro).normalize()) < 0.3) continue;
      let n = 0, tapan = 0; const de = {};
      for (const c of x.caras) {
        q.copy(c).project(cam); const px = Math.round((q.x / 2 + 0.5) * AN), py = Math.round((q.y / 2 + 0.5) * AL);
        if (px < 0 || py < 0 || px >= AN || py >= AL) continue;
        n++;
        const z = hondo((py * AN + px) * 4), d = (cam.near * cam.far) / (cam.far - z * (cam.far - cam.near));
        if (d > -w.copy(c).applyMatrix4(cam.matrixWorldInverse).z - 1.05 * x.r) continue; // lo suyo (la mano, el ala del sombrero, lo que come) queda más cerca que eso
        tapan++;
        const rayo = new T.Ray(p.clone(), c.clone().sub(p).normalize()); let mejor = 2.4, quien = 'algo';
        for (const y of osos) if (y !== x && y.centro.distanceTo(p) < x.centro.distanceTo(p) + 0.5) { const e = rayo.distanceToPoint(y.centro) / y.r; if (e < mejor) { mejor = e; quien = y.quien; } }
        de[quien] = (de[quien] ?? 0) + 1;
      }
      if (n > 30) sale.push([k, x.quien, tapan / n, Object.entries(de).sort((c, d) => d[1] - c[1])[0]?.[0] ?? '']);
    }
  }
  a.e.overrideMaterial = null; a.e.background = fondo; a.e.fog = niebla; r.setRenderTarget(antes); r.setClearColor(color, alfa);
  return { sale, s, donde: osos.map((x) => [x.quien, ...x.pie]), ojos: [...sitios].map(([c, [k]]) => k + ': ' + c), caras: osos.map((x) => [x.quien, ...x.centro.toArray()]) };
};
window.listo = true;`;
// El valle no enseña sus vistas ni a los hermanos: se le piden aquí, al empaquetarlo, sin tocar su código.
const abre = { name: 'abre', setup(b) { b.onLoad({ filter: /fuente\/montar\.js$/ }, async ({ path }) => {
  const t = await readFile(path, 'utf8'), ancla = '\n  let nadan = 0, rodea = false';
  if (t.split(ancla).length !== 2) throw new Error('montar.js cambió: falta dónde pedir las vistas');
  return { contents: t.replace(ancla, () => `\n  globalThis.LA_VISTA = (k) => vista(k); globalThis.EL_HER = () => her; globalThis.CON_AS = (x) => { as = x; };${ancla}`), loader: 'js' };
}); } };
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'caras-tres.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error', plugins: [abre] });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), l = new Map();
let mal = 0, veces = 0;
try {
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 700)));
  await p.addScriptTag({ path: join(aqui, '../app/static/cielo.js') });
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(() => window.arma());
  for (let u = DE; u <= HASTA; u += Number(o.cada)) {
    const m = await p.evaluate((n) => window.mira(n), Number(o.cada));
    veces++;
    if (o.donde && veces === 1) console.log((m.ojos ?? []).join(' · '), '\n   caras', (m.caras ?? []).map(([q, ...x]) => `${q} ${x.map((n) => n.toFixed(2))}`).join(' · '));
    if (o.donde) console.log(new Date(Math.round(m.s * 1000)).toISOString().slice(11, 19), (m.donde ?? []).map(([q, x, y, z]) => `${q} ${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`).join(' · '));
    for (const [k, quien, cuanto, de] of m.sale) {
      const c = `${k}|${quien}`, x = l.get(c) ?? { k, quien, n: 0, pasa: 0, peor: 0, cuando: 0, de: {} };
      x.n++;
      if (cuanto > TOPE) { x.pasa++; x.de[de] = (x.de[de] ?? 0) + 1; }
      if (cuanto > x.peor) { x.peor = cuanto; x.cuando = m.s; x.quienPeor = de; }
      l.set(c, x);
    }
  }
} finally { await b.close(); }
const solo = o.solo ? o.solo.split(',') : null;
// No basta con contar vecinos. Si falta una cara pedida, no la puede sustituir la de quien pasaba por ahí.
const vistos = new Set([...l.values()].map((x) => x.quien));
for (const nombre of solo ?? []) if (!vistos.has(nombre)) {
  mal++;
  console.log(`✗ ${nombre}: ninguna vista llegó a medirle la cara`);
}
for (const x of [...l.values()].filter((y) => !solo || solo.includes(y.quien)).sort((p, q) => q.pasa / q.n - p.pasa / p.n || q.peor - p.peor)) {
  const no = x.pasa / x.n > PARTE;
  if (no) mal++;
  if (no || o.todo) console.log(`${no ? '✗' : '✓'} ${x.quien}, desde la ${x.k}: ${x.pasa ? `${Object.entries(x.de).sort((p, q) => q[1] - p[1])[0][0]} le tapa más de ${Math.round(TOPE * 100)} % de la cara el ${Math.round((100 * x.pasa) / x.n)} % del rato; ` : ''}lo peor, ${Math.round(100 * x.peor)} %${x.peor ? ` (${x.quienPeor})` : ''} a las ${new Date(Math.round(x.cuando * 1000)).toISOString().slice(11, 19)}`);
}
console.log(`${mal ? '✗' : '✓'} ${veces} momentos, ${vistos.size} osos: ${mal ? `${mal} caras tapadas` : 'a todos se les ve la cara'}`);
process.exitCode = mal || !l.size ? 1 : 0;
