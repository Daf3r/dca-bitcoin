// (681) Desde dónde se mira a «Tú» cuando entra una compra, en cualquier punto del camino. La cámara no lo decide en la tele: se mide aquí, contra todo lo que hay
// levantado en el mapa, y queda escrito en `vuelo-plano.js` (cada mundo, el suyo). Cada dos metros de camino se prueban unos cientos de sitios y se queda el que lo deja
// ver entero, con cielo detrás de la cifra, sin nada pegado a la cámara y con el vuelo libre desde la portada.
//   node vuelos.mjs [--mira] [--todo] [carpeta]     · MUNDO=reino|remiendo|tortuga|islas; con `--mira` no escribe, solo dice; con carpeta, una hoja de fotos
// (686) El tramo cuyas tomas siguen valiendo se queda como está: solo se busca de nuevo donde algo se puso en medio. Con `--todo`, el plano entero.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const arg = process.argv.slice(2), MIRA = arg.includes('--mira'), TODO = arg.includes('--todo'), FOTOS = arg.find((a) => !a.startsWith('--')), MUNDO = process.env.MUNDO ?? '', CADA = 2, [DESDE, HASTA] = (process.env.METROS ?? '1-9999').split('-').map(Number);
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { enLargo, largos, PARADAS, altura } from './terreno.js'; import { OCULTOS } from './monte.js'; import { OJO } from './encuadre.js'; import { DE_PIE, encuadre } from './vuelo-tele.js'; import { PLANO } from './vuelo-plano.js';
const M = Math, L = largos.at(-1), LADO = 3; let v, a, casillas, tri;
window.largo = L; window.paradas = PARADAS;
window.arma = async () => {
  const c = document.createElement('canvas'); document.body.append(c);
  v = await montar(c, { caja: () => [960, 540], hora: 'dia', altitud: 0.6, fijo: true, foto: true, dia: { hoy: '2026-12-12', hermanos: { f: '2026-12-12', ratos: [] } }, alArmar: (x) => { a = x; } });
  a.e.updateMatrixWorld(true);
  // Todo lo que se levanta y no se mueve, triángulo a triángulo. Lo transparente (halos, humo, agua) no tapa; a los vecinos y a los tres se les cuenta aparte.
  const caja = new T.Box3().setFromPoints(Array.from({ length: M.floor(L) }, (_, i) => enLargo(i).p)).expandByScalar(42), pos = [], V = [0, 1, 2].map(() => new T.Vector3()), mm = new T.Matrix4();
  const nadie = new Set([a.osos.grupo, a.vec.grupo]);
  const mete = (o) => {
    if (!o.visible || nadie.has(o)) return;
    if (o.isMesh && !o.isSkinnedMesh && ![o.material].flat()[0].transparent && !o.userData.juntas) {
      const g = o.geometry, p = g.attributes.position, ix = g.index?.array, n = ix ? ix.length : p?.count ?? 0, copias = o.isInstancedMesh ? o.count : 1;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (p && g.boundingSphere.radius < 900) for (let c = 0; c < copias; c++) {
        if (o.isInstancedMesh) { o.getMatrixAt(c, mm); mm.premultiply(o.matrixWorld); } else mm.copy(o.matrixWorld);
        for (let i = 0; i < n; i += 3) {
          let dentro = false;
          for (let k = 0; k < 3; k++) { V[k].fromBufferAttribute(p, ix ? ix[i + k] : i + k).applyMatrix4(mm); dentro ||= caja.containsPoint(V[k]); }
          if (dentro) for (const q of V) pos.push(q.x, q.y, q.z);
        }
      }
    }
    for (const h of o.children) mete(h);
  };
  mete(a.e);
  tri = new Float32Array(pos); casillas = new Map();
  const en = (x) => M.floor(x / LADO), clave = (x, y, z) => ((x + 512) * 1024 + (y + 512)) * 1024 + z + 512;
  for (let i = 0; i < tri.length; i += 9) {
    const r = [0, 1, 2].map((k) => [en(M.min(tri[i + k], tri[i + k + 3], tri[i + k + 6])), en(M.max(tri[i + k], tri[i + k + 3], tri[i + k + 6]))]);
    if ((r[0][1] - r[0][0]) * (r[1][1] - r[1][0]) * (r[2][1] - r[2][0]) > 4000) continue;
    for (let x = r[0][0]; x <= r[0][1]; x++) for (let y = r[1][0]; y <= r[1][1]; y++) for (let z = r[2][0]; z <= r[2][1]; z++) { const c = clave(x, y, z); (casillas.get(c) ?? casillas.set(c, []).get(c)).push(i); }
  }
  window.clave = clave;
  return [tri.length / 9, casillas.size, L];
};
/** A cuántos metros choca un rayo, o Infinity. */
function choca(o, d, hasta) {
  let x = M.floor(o.x / LADO), y = M.floor(o.y / LADO), z = M.floor(o.z / LADO), s = 0, mejor = Infinity;
  const sx = M.sign(d.x) || 1, sy = M.sign(d.y) || 1, sz = M.sign(d.z) || 1, ax = M.abs(LADO / (d.x || 1e-9)), ay = M.abs(LADO / (d.y || 1e-9)), az = M.abs(LADO / (d.z || 1e-9));
  let tx = ((sx > 0 ? x + 1 : x) * LADO - o.x) / (d.x || 1e-9), ty = ((sy > 0 ? y + 1 : y) * LADO - o.y) / (d.y || 1e-9), tz = ((sz > 0 ? z + 1 : z) * LADO - o.z) / (d.z || 1e-9);
  while (s <= hasta) {
    const l = casillas.get(window.clave(x, y, z));
    if (l) {
      for (const i of l) {
        const ux = tri[i + 3] - tri[i], uy = tri[i + 4] - tri[i + 1], uz = tri[i + 5] - tri[i + 2], wx = tri[i + 6] - tri[i], wy = tri[i + 7] - tri[i + 1], wz = tri[i + 8] - tri[i + 2];
        const px = d.y * wz - d.z * wy, py = d.z * wx - d.x * wz, pz = d.x * wy - d.y * wx, det = ux * px + uy * py + uz * pz;
        if (M.abs(det) < 1e-9) continue;
        const qx = o.x - tri[i], qy = o.y - tri[i + 1], qz = o.z - tri[i + 2], u = (qx * px + qy * py + qz * pz) / det;
        if (u < 0 || u > 1) continue;
        const rx = qy * uz - qz * uy, ry = qz * ux - qx * uz, rz = qx * uy - qy * ux, w = (d.x * rx + d.y * ry + d.z * rz) / det;
        if (w < 0 || u + w > 1) continue;
        const t = (wx * rx + wy * ry + wz * rz) / det;
        if (t > 0.02 && t < mejor) mejor = t;
      }
    }
    s = M.min(tx, ty, tz);
    if (mejor <= s) return mejor <= hasta ? mejor : Infinity;
    if (tx <= ty && tx <= tz) { x += sx; tx += ax; } else if (ty <= tz) { y += sy; ty += ay; } else { z += sz; tz += az; }
  }
  return Infinity;
}
const d0 = new T.Vector3(), libre = (o, q) => { d0.subVectors(q, o); const l = d0.length(); return choca(o, d0.divideScalar(l), l - 0.05) === Infinity; };
/** Lo que mide «Tú»: su cara y su cuerpo, en metros desde sus pies. */
const CARA = [-1.7, -0.85, 0, 0.85, 1.7].flatMap((x) => [3.8, 4.8, 5.8, 6.9].map((y) => [x, y, 1.6])), CUERPO = [-1.1, 0, 1.1].flatMap((x) => [0.5, 1.2, 2.2, 3.1].map((y) => [x, y, 0.9]));
const cam = new T.PerspectiveCamera(37, 16 / 9, 0.5, 900), q = new T.Vector3();
/** Qué tan buena es una toma con «Tú» en \`p\`: [nota, cara, cuerpo, cielo, delante, vuelo]. Menos es mejor. */
function nota(p, toma, dice = {}, justo = 0.95) {
  const no = (k) => { dice[k] = (dice[k] ?? 0) + 1; return null; };
  const { p: o, o: mira, fov } = encuadre(p, toma, 16 / 9);
  if (o.y < altura(o.x, o.z) + 1.6) return no('suelo');
  const ve = (l) => l.reduce((n, [x, y, z]) => n + (libre(o, q.set(p.x + x, p.y + y, p.z + z)) ? 1 : 0), 0) / l.length;
  const cara = ve(CARA);
  if (cara < justo) return no('cara');
  const cuerpo = ve(CUERPO);
  if (cuerpo < 0.66) return no('cuerpo');
  // Lo que queda pegado a la cámara, por los seis lados: que ni la roce.
  for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0.7, 0, -0.7], [-0.7, 0, -0.7], [0, -0.7, -0.7]]) if (choca(o, d0.set(x, y, z).normalize(), 2.2) < 2.2) return no('pegado');
  cam.position.copy(o); cam.fov = fov; cam.lookAt(mira); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const rayo = (x, y, l) => choca(o, d0.set(x, y, 0.5).unproject(cam).sub(o).normalize(), l);
  // Detrás de la cifra, cielo o lejanía: la montaña ahí es peor cuanto más cerca.
  let cielo = 0, n = 0;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const l = rayo(toma.lado * (-0.86 + i * 0.17), 0.8 - j * 0.18, 70); cielo += l === Infinity ? 1 : l / 160; n++; }
  cielo /= n;
  // Y ninguna cara de los tres de la cumbre debajo de ella: puede que ese rato no estén, pero no se cuenta con eso.
  let pisa = 0;
  for (const s of a.osos.todos.slice(0, 3)) {
    const c = a.osos.cabeza(s, 0.7), z = -d0.copy(c).applyMatrix4(cam.matrixWorldInverse).z, r = (s.alto * 0.24) / (z * M.tan((fov * M.PI) / 360));
    d0.copy(c).project(cam);
    const x = -d0.x * toma.lado;
    if (z > 1 && r > 0.02 && x > -0.05 - r && x < 1 + r && d0.y < 0.9 + r && d0.y > 0.14 - r) pisa++;
  }
  let delante = 0; n = 0;
  for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { if (rayo(i * 0.23, j * 0.31, 11) < 11) delante++; n++; }
  delante /= n;
  // El vuelo, en línea recta desde la portada y con su holgura.
  const casa = new T.Vector3(OJO.x, OJO.y, OJO.z), lado = new T.Vector3().subVectors(o, casa).normalize();
  let vuelo = 0;
  for (const [x, y] of [[0, 0], [1.8, 0], [-1.8, 0], [0, 1.6], [0, -1.6]]) if (!libre(q.set(casa.x + x, casa.y + y, casa.z), new T.Vector3(o.x + x, o.y + y, o.z))) vuelo++;
  if (vuelo) return no('vuelo');
  const raro = M.abs(toma.giro - DE_PIE.giro * toma.lado) * 1.1 + M.max(0, M.abs(toma.giro) - 0.6) * 1.6 + M.abs(M.log(toma.lejos / DE_PIE.lejos)) * 1.6 + M.abs(toma.alto - DE_PIE.alto) * 0.13 + (toma.lado < 0 ? 0.3 : 0);
  return { nota: (1 - cara) * 8 + (1 - cuerpo) * 1.6 + (1 - cielo) * 0.9 + delante * 4 + (pisa ? 1.6 + pisa * 0.2 : 0) + raro, cara, cuerpo, cielo, delante };
}
const GIROS = [0, 0.08, -0.15, 0.3, -0.35, 0.55, -0.55, 0.8, -0.8, 1.05, -1.05], LEJOS = [19.5, 17, 22.5, 14.5], ALTOS = [1.4, 0, 3.2, 5.2, 7.6, 10];
const arma = (G, L, A) => [1, -1].flatMap((lado) => G.flatMap((giro) => L.flatMap((lejos) => A.map((alto) => ({ giro, lejos, alto, lado })))));
const TOMAS = arma(GIROS, LEJOS, ALTOS), MAS = arma([0.08, -0.15, 0.2, 0.42, -0.45, 0.68, -0.68, 0.92, -0.92, 1.2, -1.2], [12.5, 26, 19.5, 15.5], [2.2, 4.2, 6.4, 8.8, 12, 15]);
/** Las tomas de ahora en el metro \`s\`, si todas siguen valiendo ahí, un paso antes y uno después, y hacia los lados que dicen. */
window.sigue = (s, cada) => {
  const fila = PLANO.find((x) => M.abs(x[0] - s) < 0.06), ps = [s, M.max(0.2, s - cada / 2), M.min(L, s + cada / 2)].map((x) => enLargo(x).p);
  const vale = ([giro, lejos, alto, lado, , pasos, sinCara = 0]) => ps.every((p) => nota(p, { giro, lejos, alto, lado }, {}, sinCara ? 1 - sinCara - 0.03 : 0.95)) && [0.1, -0.1].every((g, i) => !(pasos & (1 + i)) || [g, g / 2].every((k) => ps.every((p) => nota(p, { giro: giro + k, lejos, alto, lado }))));
  return fila && fila.slice(1).every(vale) ? fila : null;
};
/** Las mejores en el metro \`s\`: tienen que valer también un paso antes y uno después. */
window.busca = (s, cada) => {
  window.dice = {};
  const ps = [s, M.max(0.2, s - cada / 2), M.min(L, s + cada / 2)].map((x) => enLargo(x).p), l = [];
  if (OCULTOS.some(([x, y]) => s > x && s < y)) return [];
  let justo = 0.95;
  for (const t of [...TOMAS, null, ...MAS]) {
    // Donde ninguna de las de siempre vale (en el valle, la copa de un árbol le roza la mejilla), se prueban más y se queda la que menos le tape.
    if (!t) { if (l.length) break; justo = 0.75; continue; }
    let peor = null;
    for (const p of ps) { const k = nota(p, t, window.dice, justo); if (!k) { peor = null; break; } if (!peor || k.nota > peor.nota) peor = k; }
    if (peor) l.push({ ...t, ...peor });
  }
  l.sort((x, y) => x.nota - y.nota);
  // La segunda, para cuando un letrero del camino se cruza en la primera: tiene que mirar desde otro lado.
  const dos = l.find((x) => x.lado !== l[0].lado || M.abs(x.giro - l[0].giro) > 0.35);
  const van = dos ? [l[0], dos] : l.slice(0, 1);
  // Y hasta cuatro más, cada una de otro lado o de más arriba: para cuando algún hermano anda junto a él y se cruza en las primeras.
  for (const x of l) if (van.length && van.length < 6 && van.every((y) => x.lado !== y.lado ? M.abs(x.giro - y.giro) > 0.2 || M.abs(x.alto - y.alto) > 2 : M.abs(x.giro - y.giro) > 0.35 || M.abs(x.alto - y.alto) > 3)) van.push(x);
  // Y otras seis, también de giros intermedios: las que más se aparten de las que ya hay, sin llegar a verlo de perfil: para destapar a quien queda justo detrás de su patita, de su bastón o de su sombrero.
  const mira = (t) => { let peor = null; for (const p of ps) { const k = nota(p, t, {}, justo); if (!k) return null; if (!peor || k.nota > peor.nota) peor = k; } return { ...t, ...peor }; };
  if (l.length && justo > 0.9) for (const t of arma([0.2, -0.25, 0.42, -0.45, 0.68, -0.68], [19.5, 16.5], [2.4, 6.4]).filter((x) => x.lado > 0)) { const x = mira(t) ?? mira({ ...t, lado: -1 }); if (x) l.push(x); }
  const lejos = (x) => M.min(3, ...van.map((y) => M.hypot((x.giro - y.giro) / 0.2, (x.alto - y.alto) / 2.5))) - x.nota * 0.4;
  for (let k = 0; k < 6 && l.length; k++) { const y = l.filter((q) => M.abs(q.giro) < 0.85 && !van.includes(q)).reduce((a, b) => (a && lejos(a) >= lejos(b) ? a : b), null); if (y && lejos(y) > -1) van.push(y); }
  // Hacia qué lado puede dar la cámara un paso de dos metros y seguir viéndolo entero: 1, el de los giros que crecen; 2, el otro; 3, los dos.
  for (const t of van) t.pasos = [0.1, -0.1].reduce((n, g, i) => n + ([g, g / 2].every((k) => ps.every((p) => nota(p, { giro: t.giro + k, lejos: t.lejos, alto: t.alto, lado: t.lado }))) ? 1 + i : 0), 0);
  return van;
};
window.foto = (s, toma, [an, al] = [960, 540], hora = 'dia') => {
  const p = enLargo(s).p, { p: o, o: m, fov } = encuadre(p, toma, an / al), alt = altitudDe(s);
  v.cuadro({ t: 40, dt: 0.05, p: o.toArray(), o: m.toArray(), fov, horas: [hora], altitud: alt });
  return a.r.domElement.toDataURL('image/jpeg', 0.85);
};
/** La altitud que cae en ese metro: se busca. */
function altitudDe(s) { let x = 0, y = 1; for (let i = 0; i < 40; i++) { const k = (x + y) / 2; if (window.metro(k) < s) x = k; else y = k; } return (x + y) / 2; }
`;
const metro = { name: 'metro', setup(b) { b.onLoad({ filter: /fuente\/terreno\.js$/ }, async ({ path }) => ({ contents: `${(await import('node:fs')).readFileSync(path, 'utf8')}\nglobalThis.metro = (a) => enCamino(a).s;`, loader: 'js' })); } };
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'vuelos.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error', plugins: [metro] });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.error(e.message));
  p.setDefaultTimeout(0);
  await p.addScriptTag({ content: outputFiles[0].text });
  const [n, c, L] = await p.evaluate(() => window.arma());
  console.log(`${MUNDO || 'valle'}: ${(n / 1e3).toFixed(0)} mil triángulos en ${c} casillas; ${L.toFixed(0)} m de camino`);
  const plan = [], igual = {};
  for (let s = DESDE; s < Math.min(HASTA, L + CADA / 2); s += CADA) {
    const m = Math.min(s, L - 0.2), fila = TODO ? null : await p.evaluate(([s, c]) => window.sigue(s, c), [m, CADA]);
    if (fila) { igual[m] = fila; plan.push([m, fila.slice(1).map(([giro, lejos, alto, lado]) => ({ giro, lejos, alto, lado })), '']); continue; }
    plan.push([Math.min(s, L - 0.2), await p.evaluate(([s, c]) => window.busca(s, c), [Math.min(s, L - 0.2), CADA]), await p.evaluate(() => JSON.stringify(window.dice))]);
  }
  console.log(`${Object.keys(igual).length} tramos siguen valiendo; ${plan.length - Object.keys(igual).length} se buscan de nuevo: ${plan.filter(([s]) => !igual[s]).map(([s]) => s.toFixed(0)).join(', ')}`);
  for (const [s, l, dice] of plan) if (!igual[s]) console.log(`${s.toFixed(1).padStart(6)}  ${l.length ? l.map((t) => `${t.nota.toFixed(2)} [giro ${t.giro} lejos ${t.lejos} alto ${t.alto} lado ${t.lado}] cara ${(t.cara * 100).toFixed(0)} cuerpo ${(t.cuerpo * 100).toFixed(0)} cielo ${(t.cielo * 100).toFixed(0)} delante ${(t.delante * 100).toFixed(0)}`).join('  ·  ') : `— ${dice}`}`);
  if (!MIRA) {
    const filas = plan.filter(([, l]) => l.length).map(([s, l]) => igual[s] ? `  ${JSON.stringify(igual[s]).replaceAll(',', ', ')},` : `  [${+s.toFixed(1)}, ${l.map((t) => `[${t.giro}, ${t.lejos}, ${t.alto}, ${t.lado}, ${t.cielo > 0.84 ? 1 : 0}, ${t.pasos}${t.cara < 0.95 ? `, ${+(1 - t.cara).toFixed(2)}` : ''}]`).join(', ')}],`);
    await writeFile(join(aqui, 'fuente', MUNDO, 'vuelo-plano.js'), `// (681) Lo escribe \`${MUNDO ? `MUNDO=${MUNDO} ` : ''}node vuelos.mjs\`: no se edita a mano. Desde dónde se mira a «Tú» en cada tramo del camino: [metro, toma, otras…], y cada toma,\n// [por qué lado, a cuántos metros, cuánto más alto, de qué lado de la pantalla queda él, si detrás de la cifra hay cielo, hacia qué lados se puede dar un paso, cuánto de su cara tapa un árbol]. Cómo se usa, en vuelo-tele.js.\nexport const PLANO = [\n${filas.join('\n')}\n];\n`);
  }
  // `TOMA=giro,lejos,alto,lado`: esa, para mirar un sitio que no salió.
  const [giro, lejos, alto, lado] = (process.env.TOMA ?? '').split(',').map(Number), una = process.env.TOMA && [{ giro, lejos, alto, lado }];
  if (FOTOS) for (const [s, l] of una ? plan.map(([q]) => [q, una]) : plan.filter((_, i) => i % 6 === 0)) for (const [k, t] of l.entries()) await writeFile(join(FOTOS, `${MUNDO || 'valle'}-${s.toFixed(0).padStart(3, '0')}-${k}.jpg`), Buffer.from((await p.evaluate(([s, t]) => window.foto(s, t), [s, t])).split(',')[1], 'base64'));
} finally { await b.close(); }
