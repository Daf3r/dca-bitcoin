// Por dónde caminan los tres hermanos de una escena a la siguiente, con números: `node caminos-hermanos.mjs hoy` (o `reino`, `ceiba`, `ola`).
// 1. El navegador mira la escena de verdad y apunta qué casillas estorban a la altura del cuerpo. 2. Se busca el camino que las rodea. 3. Se
// recorre con rayos: a qué altura se pisa, qué queda enfrente y cuánto hay encima de la cabeza.
import './lienzo.mjs';
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { monta } from './monta.mjs';
import { VESTIDOS } from './vestidos.mjs';

const { hypot, max, min, round, floor, ceil, abs, atan2, PI } = Math, mapa = process.argv[2] ?? 'hoy', VESTIDO = { hoy: 'h-siempre', reino: 'h-reino', ceiba: 'h-ceiba', ola: 'h-ola' }[mapa];
VESTIDOS[VESTIDO] ??= {};
const v = await monta(VESTIDO, "export * as camina from './camina.js';"), { suelo, SALIDAS } = v.camina;
/** A qué paso van, en metros por segundo: el del chiquitín, que es el que manda. De grandes, el doble, porque miden casi el doble. */
const VEL = { V: 1.3, G: 2.4 }, CUERPO = { V: 0.65, G: 1.1 }, ALTO = { V: 3.5, G: 6.7 };
const con = (extra) => ({ nombre: 'camino', an: 320, al: 180, dia: {}, foto: { t: 5, horas: ['dia'], altitud: 0.05, p: [0, 60, 160], o: [0, 5, 60], fov: 40, reparto: { sin: ['guia', 'camisita', 'chiquitin'], osos: [], cosas: [], ...extra } } });
async function navegador(tomas, etiqueta) {
  const f = join(tmpdir(), `caminos-${process.pid}.json`); await writeFile(f, JSON.stringify(tomas));
  return await new Promise((ok, no) => { let s = ''; const p = spawn(process.execPath, ['bocetos.mjs', 'postales', VESTIDO, f, tmpdir()], { env: { ...process.env, CAMINOS: '1' }, cwd: import.meta.dirname, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', (d) => { s += d; }); p.on('close', (c) => (c ? no(new Error(s)) : ok(s.split('\n').filter((l) => l.startsWith(etiqueta)).map((l) => JSON.parse(l.slice(etiqueta.length)))))); });
}

// ── El valle: por el prado y la plaza ──
const ALTA = mapa === 'ceiba' || mapa === 'ola', C = 0.5, X0 = -72, Z0 = ALTA ? -10 : 44, NX = 268, NZ = ALTA ? 290 : 148, en = (i, j) => [X0 + i * C, Z0 + j * C], casilla = (x, z) => [round((x - X0) / C), round((z - Z0) / C)];
/** Lo que la app ya camina hoy (camina.js: PRADO, LOMA, PINTURA): por ahí no se busca nada nuevo. */
const PRADO = [[-10, 106], [0, 105.4], [10, 104.9], [20, 105.4], [32, 104], [41, 103], [43.4, 101.7], [45.5, 101.7], [48.7, 101.7], [50.8, 101.7], [51.4, 98.8], [50.2, 95.4], [47.6, 95.2]], LOMA = [[0, 104.4], [5.4, 99], [7.6, 94], [11.4, 90], [14.2, 86], [14.9, 81]], MURAL = [[-10, 106], ...LOMA.slice(0, 5), [15.4, 87], [20, 84], [21, 79.8], [21.4, 75.4]];
function busca(M, de, a) {
  const [ai, aj] = casilla(...de), [bi, bj] = casilla(...a), n0 = ai + aj * NX, n1 = bi + bj * NX, ido = new Float32Array(NX * NZ).fill(Infinity), viene = new Int32Array(NX * NZ).fill(-1), Q = [[0, n0]]; ido[n0] = 0;
  while (Q.length) {
    let m = 0; for (let k = 1; k < Q.length; k++) if (Q[k][0] < Q[m][0]) m = k; const [, n] = Q.splice(m, 1)[0]; if (n === n1) break; const i = n % NX, j = floor(n / NX);
    for (const [di, dj, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) {
      const p = i + di, q = j + dj; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const o = p + q * NX, sube = abs(suelo(...en(p, q)) - suelo(...en(i, j))) / (C * l), g = ido[n] + l * 0.5 * (M[n] + M[o]) * (1 + 3 * max(0, sube - 0.25) + (sube > 0.8 ? 20 : 0));
      if (g < ido[o] - 1e-4) { ido[o] = g; viene[o] = n; Q.push([g + hypot(p - bi, q - bj), o]); }
    }
  }
  const P = []; for (let n = n1; n >= 0; n = viene[n]) P.unshift(en(n % NX, floor(n / NX)));
  // Se estira: rectas largas, mientras no salgan más caras.
  const libre = ([a, b], [c, d]) => { const n = ceil(hypot(c - a, d - b) / 0.25); for (let k = 1; k < n; k++) { const x = a + ((c - a) * k) / n, z = b + ((d - b) * k) / n, [i, j] = casilla(x, z), u = [(c - a) / n / 0.25 * 0.6, (d - b) / n / 0.25 * 0.6]; if (M[i + j * NX] > 1.7 || abs(suelo(x + u[0], z + u[1]) - suelo(x, z)) > 0.33) return false; } return true; };
  const R = [P[0]]; for (let i = 0; i < P.length - 1; ) { let j = min(P.length - 1, i + 90); while (j > i + 1 && !libre(P[i], P[j])) j--; R.push(P[j]); i = j; } R[0] = de; R[R.length - 1] = a; return R;
}
const parejo = (P, cada = 0.5) => { const L = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = ceil(hypot(...b.map((x, k) => x - a[k])) / cada); for (let k = 1; k <= n; k++) L.push(a.map((x, j) => x + ((b[j] - x) * k) / n)); } return L; };
const minutos = (s) => (s < 60 ? `${round(s)} s` : `${floor(s / 60)} min ${String(round(s % 60)).padStart(2, '0')} s`);

const tramos = [];
if (mapa === 'hoy') {
  const piso = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) piso.push(round(suelo(...en(i, j)) * 100) / 100);
  const [E] = await navegador([con({ estorbos: { X0, Z0, NX, NZ, C, piso } })], 'ESTORBOS '), T0 = console.error('estorbos listos', process.uptime() | 0), M = new Float32Array(NX * NZ).fill(1);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const [x, z] = en(i, j); let d = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < NX && q < NZ && (E[p + q * NX] || piso[p + q * NX] < v.AGUA + 0.12)) d = min(d, hypot(a, b) * C); }
    if (d < CUERPO.V) M[i + j * NX] = 30; else if (d < 1.2) M[i + j * NX] = 1.6; if (v.enPueblo(x, z)) M[i + j * NX] *= 0.9;
  }
  const TREN = SALIDAS[1].sigue.at(-1), T = [
    // Lo que va entre corchetes de más ya existe; lo demás se busca.
    ['la bodega', 'el muelle', [-14.4, 55.6], [6, 104.8], [], PRADO.slice(2)], ['el muelle', 'la escuela', null, null, [...PRADO].reverse().slice(0, 10), LOMA.slice(2)], ['la escuela', 'las cartas', [14.6, 81.2], [-41.4, 72.2]], ['las cartas', 'la plaza', [-41.4, 72.2], [-29.6, 102.4]],
    ['la plaza', 'la siesta', [-29.6, 102.4], [-34, 104.2]], ['la siesta', 'el mural', [-34, 104.2], [-10, 106], [], MURAL.slice(1)], ['el mural', 'la salida del tren', [22.4, 75], TREN], ['la salida del tren', 'la bodega', TREN, [-13, 54]]];
  for (const [de, a, p, q, antes = [], luego = []] of T) { const R = [...antes, ...(p ? busca(M, p, q) : []), ...luego]; tramos.push({ de, a, talla: 'V', R, P: parejo(R).map(([x, z]) => [x, suelo(x, z), z]) }); }
  // De grandes, por el camino: del rellano a cinco metros de «Tú», que esté donde esté.
  const L = v.largos.at(-1), N = 162, SALE = [[20, 42.62, 12.4], [17.35, 42.75, 12.4], [16.3, 43.25, 12.4], [15.3, 43.75, 12.3], [14.5, 42.75, 12.3], [13.8, 41.75, 12.3], [13.1, 40.8, 12.3], [11.6, 39.4, 12.3]], porCamino = (s0, s1) => { const n = ceil(abs(s1 - s0) / 0.5); return Array.from({ length: n + 1 }, (_, k) => v.enLargo(s0 + ((s1 - s0) * k) / n).p.toArray()); };
  for (const [q, alt] of [['«Tú», con 100 mil', 0.332], ['«Tú», recién salido', 0.02]]) { const s = v.enCamino(alt).s; tramos.push({ de: 'el rellano', a: q, talla: 'G', R: [], P: [...parejo(SALE), ...porCamino(N, s + 10)] }); }
} else if (ALTA) {
  // Del pie del hueco al camino y por el pueblo se busca; por el lomo de la raíz van por el camino del mapa.
  const piso = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) piso.push(round(suelo(...en(i, j)) * 100) / 100);
  const [E] = await navegador([con({ estorbos: { X0, Z0, NX, NZ, C, piso } })], 'ESTORBOS '), M = new Float32Array(NX * NZ).fill(1); console.error('estorbos listos', process.uptime() | 0);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const [x, z] = en(i, j); let d = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < NX && q < NZ && (E[p + q * NX] || piso[p + q * NX] < v.AGUA + 0.12)) d = min(d, hypot(a, b) * C); } if (d < CUERPO.V) M[i + j * NX] = 30; else if (d < 1.2) M[i + j * NX] = 1.6; if (v.enPueblo(x, z)) M[i + j * NX] *= 0.9; }
  const L = v.largos.at(-1), enS = (s) => v.enLargo(s).p.toArray(), cerca = ([x, z], y) => { let m = [1e9, 0]; for (let s = 0; s <= L * 0.6; s += 0.25) { const p = enS(s), d = hypot(p[0] - x, p[2] - z, y === undefined ? 4 * (p[1] - suelo(p[0], p[2])) : 2 * (p[1] - y)); if (d < m[0]) m = [d, s]; } return m[1]; };
  const por = (s0, s1) => { const n = ceil(abs(s1 - s0) / 0.5); return Array.from({ length: n + 1 }, (_, k) => enS(s0 + ((s1 - s0) * k) / n)); }, dos = (P) => P.map(([x, z]) => [x, suelo(x, z), z]), PUERTA = [28.8, -2.2], sSube = (() => { let u = 0; for (let s = 40; s <= 110; s += 0.5) { const p = enS(s); if (p[1] - suelo(p[0], p[2]) < 0.35) u = s; else break; } return u - 1; })(), sCasa = cerca([-9.6, 5.6], 24), xz = (s) => { const p = enS(s); return [p[0], p[2]]; };
  if (mapa === 'ceiba') console.log(`el camino mide ${L.toFixed(0)} m; se entra en el metro ${sSube.toFixed(0)} (${xz(sSube).map((x) => x.toFixed(1))}) y la casa del algodón queda en el ${sCasa.toFixed(0)} (${enS(sCasa).map((x) => x.toFixed(1))})`);
  const deLaCeiba = () => [['la puerta roja', 'la casa del algodón', [busca(M, PUERTA, xz(sSube)), por(sSube, sCasa)]], ['la casa del algodón', 'el patio del añil', [por(sCasa, 0), busca(M, xz(0), [-35.4, 121.4])]], ['el patio del añil', 'las cartas', [busca(M, [-35.4, 121.4], [-41.4, 72.2])]], ['las cartas', 'la plaza', [busca(M, [-41.4, 72.2], [-29.6, 102.4])]], ['la siesta', 'el gato', [busca(M, [-34, 104.2], [-14.6, 77.6])]], ['el gato', 'el atardecer, al pie de la casa', [busca(M, [-14.6, 77.6], xz(sSube)), por(sSube, sCasa)]], ['el atardecer, al pie de la casa', 'la puerta roja', [por(sCasa, sSube), busca(M, xz(sSube), PUERTA)]]];
  // En la ola: donde se frena el bote, el pescado de la foca, el bote volteado del gato y, por el camino, la verga del palo grande y la escotilla de popa.
  const FRENA = [16.4, 46.4], FOCA = [-7.2, 108], GATO = [-17.4, 122], sPalo = v.enCamino?.(0.6667)?.s ?? 0, deLaOla = () => [['donde frena el bote', 'la foca', [busca(M, FRENA, FOCA)]], ['la foca', 'las cartas', [busca(M, FOCA, [-41.4, 72.2])]], ['las cartas', 'la plaza', [busca(M, [-41.4, 72.2], [-29.6, 102.4])]], ['la siesta', 'el gato', [busca(M, [-34, 104.2], GATO)]], ['el gato', 'el palo grande', [busca(M, GATO, xz(0)), por(0, sPalo)]], ['el palo grande', 'la cumbre', [por(sPalo, L)]]];
  const tramea = mapa === 'ola' ? deLaOla : deLaCeiba;
  // Lo que los rayos encuentran (un estribo, un techo bajo) se marca y se busca otra vez, hasta que no estorbe nada.
  const pasada = async (P) => (await navegador([con({ tramos: P.map((p) => ({ P: p.map((q) => q.map((x) => round(x * 100) / 100)), ancho: CUERPO.V * 0.8, alto: ALTO.V })) })], 'TRAMOS '))[0], arma = (partes) => partes.flatMap((p) => (p[0].length === 2 ? parejo(dos(parejo(p))) : p));
  const marca = (x, z, r) => { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const [a, b] = en(i, j), d = hypot(a - x, b - z); if (d < r) M[i + j * NX] = max(M[i + j * NX], 60); } };
  let T = tramea(); for (let vez = 0; vez < 6; vez++) {
    const H = await pasada(T.map(([, , p]) => arma(p))); let n = 0;
    H.forEach((h, k) => { const partes = T[k][2]; for (const [x, , z] of h.choca) if (partes.some((p) => p[0].length === 2 && parejo(p).some(([a, b]) => hypot(a - x, b - z) < 1.2))) { marca(x, z, 0.9); n++; } const P = arma(partes); h.piso.forEach((y, i) => { if (i && abs(y - h.piso[i - 1]) > 0.6 && partes.some((p) => p[0].length === 2 && parejo(p).some(([a, b]) => hypot(a - P[i][0], b - P[i][2]) < 0.3))) { marca(P[i][0], P[i][2], 0.8); n++; } }); });
    console.error(`pasada ${vez + 1}: ${n} estorbos`); if (!n) break; T = tramea();
  }
  for (const [de, a, partes] of T) tramos.push({ de, a, talla: 'V', R: partes.filter((p) => p[0].length === 2).flat(), P: partes.flatMap((p) => (p[0].length === 2 ? parejo(dos(parejo(p))) : p)) });
} else {
  // En el reino todo pasa por la calle: basta con saber a cuántos metros queda cada sitio.
  const L = v.largos.at(-1), cerca = ([x, y, z]) => { let m = [1e9, 0]; for (let s = 0; s <= L; s += 0.25) { const p = v.enLargo(s).p, d = hypot(p.x - x, 2 * (p.y - y), p.z - z); if (d < m[0]) m = [d, s]; } return m; };
  const S = { 'la torre de los libros': [52, 36, 2], '«Tú», en la entrada': [28.6, 15.9, 22.1], 'el pozo': [-2.2, 27.9, 7.5], 'el castillo': [35.6, 39.4, -4], 'las cartas': [18.8, 29.3, 11.6], 'la plaza': [-10, 0.4, 96], 'lo alto': [23, 51.8, -10.4] }, m = Object.fromEntries(Object.entries(S).map(([k, p]) => { const [d, s] = cerca(p); console.log(`${k}: metro ${s.toFixed(1)} de ${L.toFixed(0)}, a ${d.toFixed(1)} m de la calle`); return [k, s]; }));
  for (const [de, a, talla] of [['la torre de los libros', '«Tú», en la entrada', 'G'], ['la torre de los libros', 'el pozo', 'V'], ['el pozo', 'el castillo', 'V'], ['el castillo', 'las cartas', 'V'], ['las cartas', 'la plaza', 'V'], ['la plaza', 'el pozo', 'V'], ['el pozo', 'lo alto', 'V'], ['lo alto', 'la torre de los libros', 'V']]) { const n = ceil(abs(m[a] - m[de]) / 0.5) || 1; tramos.push({ de, a, talla, R: [], P: Array.from({ length: n + 1 }, (_, k) => v.enLargo(m[de] + ((m[a] - m[de]) * k) / n).p.toArray()) }); }
}
console.error('rutas listas', process.uptime() | 0); const [H] = await navegador([con({ cosas: mapa === 'hoy' ? [{ que: 'aleroDeNieve', p: [22.9, 42.5, 12.6] }, { que: 'gradasDeNieve', p: [14.9, 40.75, 12.4] }] : [], tramos: tramos.map(({ P, talla }) => ({ P: P.map((p) => p.map((x) => round(x * 100) / 100)), ancho: CUERPO[talla] * 0.8, alto: ALTO[talla] })) })], 'TRAMOS ');
for (const [i, { de, a, talla, R, P }] of tramos.entries()) {
  const h = H[i], largo = P.reduce((l, p, k) => l + (k ? hypot(p[0] - P[k - 1][0], p[2] - P[k - 1][2]) : 0), 0); let cuesta = 0, grada = 0; h.piso.forEach((y, k) => { if (k > 2) { const d = hypot(P[k][0] - P[k - 3][0], P[k][2] - P[k - 3][2]); if (d > 0.8) cuesta = max(cuesta, (atan2(abs(y - h.piso[k - 3]), d) * 180) / PI); } if (k) grada = max(grada, abs(y - h.piso[k - 1])); });
  const lejos = h.piso.map((y, k) => abs(y - P[k][1])), peor = lejos.indexOf(max(...lejos));
  console.log(`\n${de} → ${a} (${talla}): ${round(largo)} m, ${minutos(largo / VEL[talla])}; la cuesta más fuerte, ${round(cuesta)}°; el escalón más alto, ${round(grada * 100)} cm; del suelo que dan las cuentas al que se ve, hasta ${round(max(...lejos) * 100)} cm (en ${P[peor].map((x) => x.toFixed(1))}); techo más bajo, ${h.techo > 90 ? 'ninguno' : `${h.techo.toFixed(1)} m, en ${h.enTecho.slice(0, 3).map((x) => x.toFixed(1))} (${h.enTecho[3]})`}`);
  const dif = h.piso.map((y, k) => y - P[k][1]).sort((x, y) => x - y), lomos = []; h.piso.forEach((y, k) => { if (y - P[k][1] > 0.4) { const u = lomos.at(-1); if (u && k - u[1] < 4) u[1] = k; else lomos.push([k, k]); } });
  console.log(`  lo que se pisa está, casi siempre, a ${round(dif[floor(dif.length / 2)] * 100)} cm de las cuentas${lomos.length ? `; más de 40 en ${lomos.map(([k, u]) => `[${P[k].map((x) => x.toFixed(1))}] (${round((u - k) * 0.5 + 0.5)} m)`).join(', ')}` : ''}`);
  if (R.length) console.log('  por', R.map((p) => `[${p.map((x) => round(x * 10) / 10).join(', ')}]`).join(' '));
  for (const [x, y, z, que] of h.choca.slice(0, 12)) console.log(`  estorba en ${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}: ${que}`); if (h.choca.length > 12) console.log(`  …y ${h.choca.length - 12} más`);
}
