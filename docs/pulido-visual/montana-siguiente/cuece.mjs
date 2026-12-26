// Cuece el cuerpo de una montaña: lo esculpe una vez, le quita los triángulos que desde el valle no se ven y lo guarda en `montes/<nombre>.cocido`.
// `node cuece.mjs reino [cuánto se puede apartar la peña, en metros] [y los vecinos, en su medida]`. Usa la misma cuenta que ya simplifica las piezas en la app (app/static/detalle-3d.js).
import { createRequire } from 'node:module';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

process.env.CRUDO = '1';
const [n, aparta = '', gente = '1.3'] = process.argv.slice(2), raiz = fileURLToPath(new URL('../../../', import.meta.url)), { build } = createRequire(join(raiz, 'valle3d/package.json'))('esbuild');
const { VESTIDOS } = await import('./vestidos.mjs'), { huellaDe } = await import('./montanas.mjs'), { simplifica } = await import(pathToFileURL(join(raiz, 'app/static/detalle-3d.js')));
const cambios = VESTIDOS[`m-${n}-b`] ?? VESTIDOS[`m-${n}`], sale = join(tmpdir(), `cuece-${process.pid}.mjs`);
await build({ stdin: { contents: "export { refugios, rio } from './camino.js'; export * from './terreno.js';", resolveDir: join(raiz, 'valle3d/fuente') }, bundle: true, format: 'esm', platform: 'node', outfile: sale, logLevel: 'error', plugins: [{ name: 'v', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
  for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  return { contents: t, loader: 'js' };
}); } }] });
const q = []; let vecinos = []; globalThis.CUAJADO = ({ P, N, I }, k = 0, h = 0.6) => { q[k] ??= { P: P.slice(), N: N.slice(), I: I.slice(), h }; };
globalThis.VECINDAD = (l) => { vecinos = l.map(([g, c]) => ({ P: g.attributes.position.array, N: g.attributes.normal.array, C: g.attributes.color?.array, I: g.index.array, filo: new Set(c.index.array) })); };
const v = { ...(await import(pathToFileURL(sale))) }; v.refugios(); v.rio(); await rm(sale);
/** Se simplifica por la forma y el color, sin mirar normales: la luz de la peña la da la cara, y a un vecino de cuarenta puntos de alto no se le nota. */
function guarda({ P, N, C, I: ix, filo }, eps, fino) {
  const g = simplifica({ pos: P, indice: ix, col: C }, eps); let r = g.next(); while (!r.done) r = g.next();
  let J = [...(r.value ?? ix)], borde = 0; if (filo) { const a = [], b = []; for (let i = 0; i < J.length; i += 3) (filo.has(J[i]) ? a : b).push(J[i], J[i + 1], J[i + 2]); borde = a.length; J = a.concat(b); } // primero lo que lleva contorno; ojos, nariz y cachetes, al final
  const va = new Map(), I = Array.from(J, (i) => { if (!va.has(i)) va.set(i, va.size); return va.get(i); }), O = [...va.keys()], B = [];
  const pon = (d) => { let u = d < 0 ? -d * 2 - 1 : d * 2; do { const b = u % 128; u = Math.floor(u / 128); B.push(u ? b | 128 : b); } while (u); };
  for (let e = 0; e < 3; e++) { let a = 0; for (const o of O) { const x = Math.round(P[o * 3 + e] * fino); pon(x - a); a = x; } }
  for (const o of O) for (let e = 0; e < 3; e++) B.push(Math.round(N[o * 3 + e] * 127) & 255);
  if (C) for (const o of O) for (let e = 0; e < 3; e++) B.push(Math.round(Math.sqrt(Math.max(0, Math.min(1, C[o * 3 + e]))) * 255));
  let a = 0; for (const i of I) { pon(i - a); a = i; }
  const b = Buffer.concat([Buffer.from(new Uint32Array([O.length, I.length, C ? 1 + borde : 0, fino]).buffer), Buffer.from(B)]);
  console.log(`${n}: ${Math.round(ix.length / 3)} triángulos → ${I.length / 3}; ${O.length} puntos; ${(b.length / 1024).toFixed(0)} KB, ${(gzipSync(b).length / 1024).toFixed(0)} KB comprimido`); return b.toString('base64');
}
if (n === 'remiendo-a') { const S = v.SUYO; v.escondido = (k, x, y, z) => v.altura(x, z) > y + 0.5 || (k < 2 ? S.trono(x, y, z) < -0.4 || Math.min(S.cara(x, y, z), S.manos(x, y, z), S.broches(x, y, z)) < -0.4 : S.piel(x, y, z) < -0.5); }
/** La malla apretada: lo que lee `cuaja.js: desaprieta`. Las tres cuentas de adivinar se toman de allá, para que sean las mismas. */
const cua = await readFile(new URL('./montes/cuaja.js', import.meta.url), 'utf8'), { desaprieta, recorre, adivina, octaedro } = new Function(`${cua.slice(cua.indexOf('function desaprieta('), cua.indexOf('function cuaja('))}; return { desaprieta, recorre, adivina, octaedro };`)();
function aprieta({ P, N, I: ix }, eps, [fino, gira], k) {
  const g = simplifica({ pos: P, indice: ix }, eps); let r = g.next(); while (!r.done) r = g.next(); const de = new Map(), T = [], J = Array.from(r.value ?? ix); // lo que queda bajo tierra o metido en otra pieza no se guarda
  if (v.escondido) { let j = 0; for (let i = 0; i < J.length; i += 3) if (![0, 1, 2].every((e) => v.escondido(k, P[J[i + e] * 3], P[J[i + e] * 3 + 1], P[J[i + e] * 3 + 2]))) for (let e = 0; e < 3; e++) J[j++] = J[i + e]; J.length = j; }
  // Puntos que al redondear caen juntos son uno; los triángulos que se quedan sin área sobran.
  const K = new Map(), viejo = [], une = new Map(); for (const i of new Set(J)) { const k = [0, 1, 2].map((e) => Math.round(P[i * 3 + e] * fino)).join(); if (!K.has(k)) { K.set(k, viejo.length); viejo.push(i); } une.set(i, K.get(k)); }
  for (let i = 0; i < J.length; i += 3) { const t = [une.get(J[i]), une.get(J[i + 1]), une.get(J[i + 2])]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) T.push(t); }
  const X = (i, e) => Math.round(P[viejo[i] * 3 + e] * fino), libre = new Set(T.keys()); T.forEach((t, i) => { for (let e = 0; e < 3; e++) { const k = t[e] * 65536 + t[(e + 1) % 3]; de.has(k) ? de.get(k).push(i) : de.set(k, [i]); } });
  const M = new Uint16Array(9 * 64).fill(1024), B = []; let bajo = 0, rango = 0xffffffff, cola = 0, guarda = 1;
  const corre = () => { if (bajo < 0xff000000 || bajo >= 2 ** 32) { const lleva = Math.floor(bajo / 2 ** 32); do { B.push((cola + lleva) & 255); cola = 255; } while (--guarda); cola = Math.floor(bajo / 2 ** 24) & 255; } guarda++; bajo = (bajo % 2 ** 24) * 256; };
  const bit = (k, v) => { const c = (rango >>> 11) * M[k]; if (!v) { rango = c; M[k] += (2048 - M[k]) >> 4; } else { bajo += c; rango = (rango - c) >>> 0; M[k] -= M[k] >> 4; } while (rango < 0x1000000) { rango = (rango << 8) >>> 0; corre(); } };
  const pon = (k, v) => { v++; k *= 64; const g = 31 - Math.clz32(v); for (let j = 0; j < g; j++) bit(k + j, 1); bit(k + g, 0); for (let j = g - 1; j >= 0; j--) bit(k + 20 + (j === g - 1 ? g : 20 + j), (v >> j) & 1); return v - 1; }, conSigno = (k, d) => pon(k, d < 0 ? -d * 2 - 1 : d * 2);
  const nuevoDe = new Int32Array(viejo.length).fill(-1), orden = [], L = [], I = []; let toca, falta = [];
  recorre(viejo.length, T.length * 3, I, (a, b, c) => { const h = orden.length; for (let e = 0; e < 3; e++) { const p = a < 0 ? (h ? L[h * 3 - 3 + e] : 0) : L[a * 3 + e] + L[b * 3 + e] - L[c * 3 + e], x = X(toca, e); conSigno(e, x - p); L.push(x); } nuevoDe[toca] = h; orden.push(toca); return h; }, (k, orilla) => {
    if (!orilla) { if (!falta.length) { const i = libre.values().next().value; libre.delete(i); falta = [...T[i]]; } const v = falta.shift(); toca = v; return pon(5, nuevoDe[v] < 0 ? 0 : orden.length - nuevoDe[v]); }
    const [p, q, s, a] = orilla, l = de.get(orden[q] * 65536 + orden[p])?.find((i) => libre.has(i)); if (l === undefined) return pon(3, 3); libre.delete(l);
    const t = T[l], v = t[(t.indexOf(orden[p]) + 1) % 3]; toca = v; const j = nuevoDe[v]; return pon(3, j < 0 ? 0 : j === s ? 1 : j === a ? 2 : 3 + orden.length - j);
  }, () => orden.length);
  const A = adivina(L, I, orden.length); for (let j = 0; j < orden.length; j++) { const n = orden[j], o = viejo[n], [u, v] = octaedro(A, j, gira), [x, y] = octaedro(N.slice(o * 3, o * 3 + 3), 0, gira); conSigno(6, x - u); conSigno(7, y - v); }
  for (let i = 0; i < 5; i++) corre(); const b = Buffer.concat([Buffer.from(new Uint32Array([orden.length, I.length, fino | (gira << 8)]).buffer), Buffer.from(B)]);
  console.log(`${n}: ${Math.round(ix.length / 3)} triángulos → ${I.length / 3}; ${orden.length} puntos; ${(b.length / 1024).toFixed(1)} KB, ${(gzipSync(b.toString('base64')).length / 1024).toFixed(1)} KB comprimido`); // Se lee de vuelta y se compara, punto por punto: si algo no cuadra, no se guarda.
  const w = desaprieta(b.toString('base64')); if (w.I.join() !== I.join() || w.P.some((q, i) => q !== L[i] / fino)) throw new Error('lo leído no es lo guardado'); let peor = 1; orden.forEach((n, j) => { const o = viejo[n] * 3; peor = Math.min(peor, w.N[j * 3] * N[o] + w.N[j * 3 + 1] * N[o + 1] + w.N[j * 3 + 2] * N[o + 2]); }); if (peor < 0.996) throw new Error(`una normal se va ${peor}`);
  return `~${b.toString('base64')}`;
}
/** Cada malla: cuántos pasos por metro y en cuántos pasos va la normal. De lejos, cuatro centímetros no se ven; la cara se mira de cerca. */
const APRETADAS = { 'remiendo-a': [[24, 31, 0.22], [48, 31, 0.08], [96, 63, 0.05], [48, 40, 0.06], [48, 40, 0.06]], 'ceiba-a': [[24, 31, 0.11]] };
const l = [...q.map((x, k) => (APRETADAS[n] ? aprieta : guarda)(x, APRETADAS[n] && !aparta ? APRETADAS[n][k][2] : Number(aparta || 0.16) * Math.min(1, x.h / q[0].h), APRETADAS[n]?.[k] ?? 128, k)), ...vecinos.map((x) => guarda(x, Number(gente), 8))];
await writeFile(new URL(`./montes/${n}.cocido`, import.meta.url), `${huellaDe(n)}\n${l.join(' ')}`);
