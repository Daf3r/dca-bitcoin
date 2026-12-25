// A quién se le tapa la cara en la calle nueva, y con qué: otro vecino, un farol, los caballitos, el tobogán (634). Se mira desde las dos cámaras de la app, la del
// monitor y la del teléfono. Lo que está quieto se pinta una vez, por lo hondo que queda; cada vecino es su silueta; y con eso se recorre el día entero, segundo a segundo.
//   node caras-calle.mjs [--n 16,12,8] [--obras 6] [--dias 2027-02-03,2027-06-18] [--todo] [--pasan]     (`--pasan`: también quien pasa caminando por delante)
// Sale quien, parado, lleva más de cinco segundos con más de un quinto de la cara tapada, o con más de la mitad del cuerpo. Al caminar se vale un momento, y a quien queda entero
// detrás de una casa (en la calle de atrás) no se le ve: no cuenta. Sale también quien parece parado sobre la cabeza de otro: los dos quietos, y las patas del de atrás a menos de un
// décimo del alto del de delante, contado desde su coronilla. Necesita Playwright.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg[i + 1]; };
const NN = lee('--n', '16,12,8').split(',').map(Number), OBRAS = lee('--obras', '6').split(',').map(Number), DIAS = lee('--dias', '2027-02-03,2027-06-18').split(','), TODO = arg.includes('--todo'), PASAN = arg.includes('--pasan');
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { PASOS } from '../../app/static/pueblo-crece.js'; import { miraLaCalle } from './barrio-plano.js'; import { suelo } from './camina.js';
import { agenda, donde, lugar, VIDA } from './vecindad.js';
let v, a, t = 100;
const pasa = (s) => { for (let i = Math.round(s * 10); i--; ) { t += 0.1; v.cuadro({ t, dt: 0.1, ver: false, vuela: true }); } };
const puebloDe = (n, obras, parte) => ({ n, parte, nuevo: '', recien: '', obras, lleva: 0, arbol: 12 }), DIA = { hoy: '2027-02-03', hora: 11, turno: '' };
window.arma = async () => {
  const c = document.createElement('canvas');
  v = await montar(c, { caja: () => [64, 36], hora: 'dia', altitud: 0.6, fijo: true, foto: false, dia: { ...DIA, pueblo: puebloDe(16, 6, null) }, doce: () => 39600 + t, alArmar: (x) => { a = x; } });
  v.ahorra(false); // que no se salte lo pequeño: aquí el lienzo mide un dedo
  pasa(3); siluetas();
};
// ── Lo hondo: cada punto, a cuántos metros queda lo primero que se topa la vista ──

const PROF = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), abre = (b, i) => (b[i] / 255) * (255 / 256) + (b[i + 1] / 255) * (255 / 65536) + (b[i + 2] / 255) * (255 / 16777216) + (b[i + 3] / 255) / 16777216;
function pinta(cam, an, al, deja) {
  const { e, r } = a, quita = [];
  e.updateMatrixWorld(true);
  e.traverse((o) => { if (o === e || o.isLight || !o.visible) return; const m = o.material; if (!deja(o) || (m && (o.isPoints || m.isShaderMaterial || m.transparent))) { if (m || !deja(o)) { quita.push([o, o.layers.mask]); o.layers.mask = 0; } } });
  const RT = new T.WebGLRenderTarget(an, al), b = new Uint8Array(an * al * 4), f = e.background, n = e.fog, c0 = r.getClearColor(new T.Color()), k0 = r.getClearAlpha(), s0 = r.shadowMap.autoUpdate, s1 = r.shadowMap.needsUpdate;
  e.background = null; e.fog = null; e.overrideMaterial = PROF; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; r.setClearColor('#fff', 1);
  cam.layers.enable(1); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); r.info.reset(); // con otra cuenta de cuadros, los huesos se ponen al día
  r.setRenderTarget(RT); r.clear(); r.render(e, cam); r.readRenderTargetPixels(RT, 0, 0, an, al, b); r.setRenderTarget(null);
  e.background = f; e.fog = n; e.overrideMaterial = null; r.setClearColor(c0, k0); r.shadowMap.autoUpdate = s0; r.shadowMap.needsUpdate = s1; RT.dispose();
  for (const [o, m] of quita) o.layers.mask = m;
  const z = new Float32Array(an * al);
  for (let i = 0; i < z.length; i++) { const d = abre(b, i * 4); z[i] = d > 0.9999 ? 1e6 : cam.isOrthographicCamera ? 1 : (cam.near * cam.far) / (cam.far - d * (cam.far - cam.near)); }
  return z;
}
const de = (g) => { const s = new Set(); g.traverse((o) => s.add(o)); return s; };
// ── La silueta de cada vecino, de pie y con lo que lleva: cuadritos de cinco centímetros, y dónde le queda la cara ──
const SIL = {}, SW = 140, SH = 110, PASO = 0.05, CARA = [];
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) { const g = i * 0.24, e = j * 0.21; CARA.push(new T.Vector3(30 * Math.sin(g) * Math.cos(e), 22 + 26.5 * Math.sin(e), 1 + 28 * Math.cos(g) * Math.cos(e))); }
function siluetas() {
  const cam = new T.OrthographicCamera((-SW * PASO) / 2, (SW * PASO) / 2, SH * PASO, 0, 0.1, 40), G = de(a.vec.grupo), piezas = [...G].filter((o) => o.isSkinnedMesh);
  for (const p of piezas) p.frustumCulled = false;
  for (const o of a.vec.todos) {
    for (const x of a.vec.todos) x.obj.scale.setScalar(1e-4);
    o.obj.scale.copy(o.talla); o.obj.position.set(0, 0, 300); o.obj.rotation.y = 0.3; o.obj.visible = true;
    cam.position.set(0, 0, 320); cam.lookAt(0, 0, 300);
    const z = pinta(cam, SW, SH, (x) => !x.material || (piezas.includes(x) && x.material.side !== T.BackSide)), m = new Uint8Array(SW * SH), l = [];
    z.forEach((d, i) => { if (d < 1e5) { m[i] = 1; if (i % 5 === 0) l.push([((i % SW) + 0.5) * PASO - (SW * PASO) / 2, (Math.floor(i / SW) + 0.5) * PASO]); } });
    const h = o.huesos[2], base = new T.Matrix4().makeTranslation(0, 0, -300);
    // Hasta dónde llega por arriba en cada columna, y las columnas donde pisa.
    const cima = Array.from({ length: SW }, (_, i) => { for (let j = SH; j--; ) if (m[j * SW + i]) return (j + 1) * PASO; return 0; }), pies = []; for (let i = 0; i < SW; i++) if ([0, 1, 2, 3, 4].some((j) => m[j * SW + i])) pies.push((i + 0.5) * PASO - (SW * PASO) / 2);
    SIL[o.quien] = { m, cima, pies, cuerpo: l, cara: CARA.map((c) => { const q = c.clone().applyMatrix4(h.matrixWorld).applyMatrix4(base); return [q.x, q.y, q.z]; }) };
  }
}
// ── Lo que está quieto, desde cada cámara, en tres momentos: así un caballito que pasa no cuenta y el techo sí ──
const CAMARAS = { 1920: 16 / 9, 390: 390 / 844 }, AN = 2400, AL = 1350; let FONDO = {};
window.fondo = (n, obras, parte = null) => {
  v.ponDia({ ...DIA, pueblo: puebloDe(n, obras, parte), deUna: true }); FONDO = {};
  for (const k of Object.keys(CAMARAS)) { const m = miraLaCalle(CAMARAS[k]), cam = new T.PerspectiveCamera(48, AN / AL, 12, 160), real = new T.PerspectiveCamera(m.fov, CAMARAS[k], 1, 400); for (const c of [cam, real]) { c.position.set(...m.p); c.lookAt(...m.o); c.updateMatrixWorld(); c.updateProjectionMatrix(); } FONDO[k] = { cam, real, p: m.p, z: [] }; }
  for (let i = 0; i < 3; i++) { pasa(3.7); const gente = new Set([...de(a.osos.grupo), ...de(a.vec.grupo)]); for (const f of Object.values(FONDO)) f.z.push(pinta(f.cam, AN, AL, (o) => !gente.has(o))); }
};
const w = new T.Vector3(), alto = (s) => suelo(s.x, s.z) + (s.z < 97 ? 0.07 : 0.02);
/** Los puntos de alguien en su sitio: la cara gira con él; el cuerpo es su silueta. */
const puntos = (q, s, que) => { const y = alto(s), c = Math.cos(s.ry - 0.3), n = Math.sin(s.ry - 0.3); return SIL[q][que].map(([x, h, z = 0]) => (que === 'cara' ? [s.x + x * c + z * n, y + h, s.z - x * n + z * c] : [s.x + x, y + h, s.z])); };
/** ¿Lo tapa algo quieto? */
const estorba = (f, [x, y, z]) => { w.set(x, y, z).applyMatrix4(f.cam.matrixWorldInverse); const d = -w.z; w.applyMatrix4(f.cam.projectionMatrix); const i = Math.floor((w.x * 0.5 + 0.5) * AN), j = Math.floor((w.y * 0.5 + 0.5) * AL); if (i < 0 || j < 0 || i >= AN || j >= AL) return false; let n = 0; for (const m of f.z) if (m[j * AN + i] < d - 0.12) n++; return n > 1; };
/** ¿Lo tapa la silueta de otro, parado en \`o\`? */
const tapa = (f, [x, y, z], q, o) => { if (o.z < z + 0.3) return false; const k = (o.z - z) / (f.p[2] - z), i = Math.floor((x + (f.p[0] - x) * k - o.x) / PASO + SW / 2), j = Math.floor((y + (f.p[1] - y) * k - alto(o)) / PASO); return i >= 0 && j >= 0 && i < SW && j < SH && SIL[q].m[j * SW + i] === 1; };
/** ¿Parece \`q\`, en \`s\`, parado sobre la cabeza de \`p\`, en \`o\`? Qué parte de sus patas cae ahí. */
const encima = (f, q, s, p, o) => {
  if (o.z < s.z + 0.3) return 0;
  const { cima } = SIL[p], { pies } = SIL[q], H = Math.max(...cima), k = (o.z - s.z) / (f.p[2] - s.z), y = f.p[1] + (alto(s) - f.p[1]) * (1 - k) - alto(o); let n = 0;
  for (const x of pies) { const c = cima[Math.floor((s.x + x + (f.p[0] - s.x - x) * k - o.x) / PASO + SW / 2)] ?? 0; if (c > H * 0.75 && Math.abs(y - c) < H * 0.1 && !estorba(f, [s.x + x, alto(s) + 0.2, s.z])) n++; }
  return n / pies.length;
};
const seVe = (f, s) => { w.set(s.x, alto(s) + 2.4, s.z).project(f.real); return Math.abs(w.x) < 1 && Math.abs(w.y) < 1; };
const cache = new Map();
/** Cuánto le tapan a \`q\` en \`s\`: las cosas (\`null\`) u otro en su sitio. Una lista de sí y no por cada punto. */
window.nuevaCuenta = () => cache.clear();
function lista(k, q, s, que, otro, o) { const c = [k, q, s.x, s.z, s.ry, que, otro, o?.x, o?.z].join(); if (!cache.has(c)) cache.set(c, puntos(q, s, que).map((p) => (otro ? tapa(FONDO[k], p, otro, o) : estorba(FONDO[k], p)))); return cache.get(c); }
const parte = (l) => l.filter(Boolean).length / (l.length || 1);
/** Cada sitio contra las cosas quietas: { cámara: { quien.rato: [cara, cuerpo] } }. */
window.cosas = (estan, V = VIDA) => Object.fromEntries(Object.keys(FONDO).map((k) => [k, Object.fromEntries(estan.flatMap((q) => ['suyo', 'rato', 'tarde', 'vuelta'].filter((r) => V[q][r] && seVe(FONDO[k], V[q][r])).map((r) => [q + '.' + r, [parte(lista(k, q, V[q][r], 'cara')), parte(lista(k, q, V[q][r], 'cuerpo'))]])))]));
const encimaDe = (k, q, s, p, o) => { const c = ['encima', k, q, s.x, s.z, p, o.x, o.z].join(); if (!cache.has(c)) cache.set(c, encima(FONDO[k], q, s, p, o)); return cache.get(c); };
const rato = (x) => Object.entries(VIDA[x.q]).find(([, o]) => o === x.s)?.[0] ?? '?';
/** Un día entero: quién, parado, pasa más de cinco segundos tapado. */
window.dia = (dia, estan, PASAN = false) => {
  const R = {};
  for (let h = 6; h < 21; h++) {
    const A = agenda(h, estan, { dia, asoma: '' }), va = {};
    for (let s = h * 3600; s < h * 3600 + 3600; s += 1) {
      const P = estan.map((q) => { const g = lugar(A[q], s), d = donde(g, s); return { q, x: d[0], z: d[1], ry: d[2], quieto: !g.P && !g.fila, s: g.s, casa: Math.hypot(d[0] - VIDA[q].casa.x, d[1] - VIDA[q].casa.z) < 0.12 }; }).filter((x) => !x.casa);
      for (const k of Object.keys(FONDO)) for (const x of P) {
        const c = k + ' ' + x.q;
        if (!x.quieto || !seVe(FONDO[k], x.s)) { va[c] = va[c + ' c'] = va[c + ' e'] = 0; continue; }
        const otros = P.filter((o) => o !== x && (o.quieto || PASAN) && o.z > x.z + 0.3 && Math.abs(o.x - x.x) < 9), cuanto = (que) => { const l = lista(k, x.q, x.s, que).slice(), quien = {}; if (parte(l)) quien.algo = parte(l); for (const o of otros) { const m = o.quieto ? lista(k, x.q, x.s, que, o.q, o.s) : puntos(x.q, x.s, que).map((p) => tapa(FONDO[k], p, o.q, o)); const n = parte(m); if (n) { quien[o.q] = n; m.forEach((si, i) => { l[i] ||= si; }); } } return [parte(l), Object.entries(quien).sort((p, q) => q[1] - p[1])[0]?.[0]]; };
        if (s % 5 === 0) {
          const bajo = otros.find((o) => o.quieto && encimaDe(k, x.q, x.s, o.q, o.s) > 0.2), e = c + ' e'; va[e] = bajo ? (va[e] ?? 0) + 5 : 0;
          if (va[e] > 5) { const n = k + ' · ' + x.q + '.' + rato(x) + ' parece parado sobre ' + bajo.q + '.' + rato(bajo), y = R[n] ??= { s: 0, h: +(s / 3600).toFixed(2) }; y.s += va[e] === 10 ? 10 : 5; }
        }
        const [cara, deQuien] = cuanto('cara'), [cuerpo, deQuien2] = s % 5 ? [0] : cuanto('cuerpo');
        if (s % 5 === 0) va[c + ' c'] = cuerpo > 0.5 && [deQuien2, cuerpo];
        const [porQuien, medio] = va[c + ' c'] || ['', 0], mal = (cara > 0.2 || medio) && !(parte(lista(k, x.q, x.s, 'cara')) > 0.95 && parte(lista(k, x.q, x.s, 'cuerpo')) > 0.9);
        va[c] = mal ? (va[c] ?? 0) + 1 : 0;
        if (va[c] > 5) { const n = k + ' · ' + x.q + '.' + rato(x) + ' ← ' + (cara > 0.2 ? deQuien : porQuien), y = R[n] ??= { s: 0, cara: 0, cuerpo: 0, h: +(s / 3600).toFixed(2) }; y.s += va[c] === 6 ? 6 : 1; y.cara = Math.max(y.cara, +cara.toFixed(2)); y.cuerpo = Math.max(y.cuerpo, +medio.toFixed(2)); }
      }
    }
  }
  return R;
};
window.quienes = (n) => PASOS.slice(0, n).flatMap((p) => p.quien ?? []);`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'caras-calle.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let mal = 0;
try {
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  p.on('pageerror', (e) => console.error(e.message));
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(() => window.arma());
  for (const n of NN) for (const obras of OBRAS) {
    const R = await p.evaluate(([n, obras, dias, pasan]) => { window.nuevaCuenta(); const estan = window.quienes(n); window.fondo(n, obras, n < 16 ? 3 : null); return { cosas: window.cosas(estan), dias: dias.map((d) => window.dia(d, estan, pasan)) }; }, [n, obras, DIAS, PASAN]);
    console.log(`— ${n} pasos, ${obras} obras`);
    for (const [k, l] of Object.entries(R.cosas)) for (const [q, [cara, cuerpo]] of Object.entries(l)) if (TODO || (cara > 0.1 || cuerpo > 0.4) && !(cara > 0.95 && cuerpo > 0.9)) console.log(`   ${k} · ${q}: una cosa le tapa ${Math.round(cara * 100)} % de la cara y ${Math.round(cuerpo * 100)} % del cuerpo`);
    const junto = {};
    for (const d of R.dias) for (const [q, x] of Object.entries(d)) { const y = junto[q] ??= { s: 0, cara: 0, cuerpo: 0, h: x.h }; y.s += x.s; y.cara = Math.max(y.cara, x.cara ?? 0); y.cuerpo = Math.max(y.cuerpo, x.cuerpo ?? 0); }
    for (const [q, x] of Object.entries(junto).sort((p, q) => q[1].s - p[1].s)) { mal++; console.log(`✗ ${q}: ${(x.s / DIAS.length / 60).toFixed(1)} min al día${x.cara || x.cuerpo ? `, hasta ${Math.round(x.cara * 100)} % de la cara y ${Math.round(x.cuerpo * 100)} % del cuerpo` : ''}, desde las ${x.h}`); }
  }
} finally { await b.close(); }
console.log(mal ? `${mal} por arreglar` : 'a nadie se le tapa la cara en la calle, ni parece parado sobre otro');
process.exitCode = mal ? 1 : 0;
