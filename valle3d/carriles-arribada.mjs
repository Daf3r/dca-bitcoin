// (846) Busca los carriles de la arribada (fuente/tortuga/arribada.js: CARRILES): por dónde sube cada golfina, por dónde baja y a qué segundo sale, para que ninguna toque a otra ni a nada de la playa.
//   node valle3d/carriles-arribada.mjs [semilla] [vueltas]
// Prueba al azar y se queda con la vuelta en que caben más; tarda hasta siete minutos e imprime la tabla. Solo hace falta si cambias la playa, su paso o su talla. En este orden, la primera es Lola: pon ahí una que se vea bien en la tele.
import { carga } from '../tests/medidas_3d.mjs';

const { altura, visitaPor, donde, tallaDe, CADA, SU_PASO } = await carga('tortuga', "export { altura } from './terreno.js'; export { visitaPor, donde } from './anidan-dia.js'; export { tallaDe } from './anidan-especies.js'; export { CADA, SU_PASO } from './arribada.js';");
const [,, sem = '4', vueltas = '900'] = process.argv; let q = +sem * 9301 + 7; const az = () => (q = (q * 16807) % 2147483647) / 2147483647;
const T0 = tallaDe('golfina'), DT = 3, n = CADA / DT, A = -0.42, { hypot, sin, cos, atan2, min, max, PI, abs } = Math, mix = (p, r, t) => p + (r - p) * t;
const borde = []; for (let x = -34; x <= 37; x += 0.5) for (let z = 135; z <= 159.5; z += 0.5) { const h = altura(x, z) - A; if (h > 0 && h < 0.9) { const gx = altura(x + 0.7, z) - altura(x - 0.7, z), gz = altura(x, z + 0.7) - altura(x, z - 0.7), g = hypot(gx, gz); if (g > 0.02 && altura(x - gx / g * 1.2, z - gz / g * 1.2) < A) borde.push([x, z, -gx / g, -gz / g]); } }
// Lo que hay en la playa: [x, z, radio].
const EST = [[-37, 124.5, 2.4], [-33, 124.5, 2], [-34, 119, 2.4], [-33.5, 128, 2.4], [-18.5, 118, 3.4], [-13.5, 113.7, 1.7], [-15, 117.5, 1.3], [0, 123, 3.7], [7, 122.5, 3.7], [11.5, 121.8, 2.3], [8.5, 128, 1.8], [-6.5, 119.4, 0.9], [-3, 119.6, 1], [8.6, 119, 0.9], [25.5, 111, 3.5], [35.5, 111, 3.3], [27.5, 116.4, 2.6], [17.5, 143, 2.1], [20, 147, 2.3], [22, 152.5, 2], [33.5, 141, 1.9], [31.7, 148.5, 2.1], [-4.8, 147, 2.5], [-7, 152.3, 2.1], [-2.4, 144.7, 0.7], [-3.5, 148.7, 1.1], [-9, 157, 2], [35.7, 137.5, 1.5], [23, 158, 2], [40, 127, 3], [40.5, 119, 4], [9, 157, 3.6], [17.5, 116, 1.4], [13, 112.8, 1], [6, 117, 1], [-41, 135, 5], [-41, 125, 5], [-40, 146, 5]];
const libre = (x, z, r) => EST.every(([a, b, s]) => hypot(x - a, z - b) > s + r);
const NIDOS = []; for (const [z, l] of [[121.8, [-27.6, -23, -10.6, 16.2, 20.6, 25.2, 30, 34.4]], [126.4, [-29.4, -25, -20.6, -16.2, -11.8, -7.4, 14, 18.6, 23.2, 27.8, 32.4]], [131, [-31, -26.6, -22.2, -17.8, -13.4, -9, -4.4, 0, 12.4, 17, 21.6, 26.2, 31]], [135.8, [-28.4, -24, -19.6, -15.2, -10.8, -6.2, 15, 19.6, 24.2, 28.8]], [140.6, [-26, -20, -14, -8.4, 22, 27]], [117.2, [-9.8, 21.8, 33]]]) for (const x of l) if (libre(x, z, 1.1)) NIDOS.push([x, z]);
// [a un lado, adelante, radio], en la medida de su cuerpo
const CIR = [[0, 5.2, 2.1], [0, 1.6, 3.8], [0, -2.2, 3.6], [5.6, 0.6, 1.9], [-5.6, 0.6, 1.9]];
const pone = (P, s) => { const c = sin(P[2]), d = cos(P[2]); return CIR.map(([x, z, r]) => [P[0] + (c * z + d * x) * s, P[1] + (d * z - c * x) * s, r * s]); };
function posibles([x, z]) {
  const l = [], E = borde.filter(([a, b]) => hypot(a - x, b - z) < 38 && hypot(a - x, b - z) > 5 && b > z - 3);
  for (let i = 0; i < 700 && l.length < 26; i++) {
    const e = E[Math.floor(az() * E.length)], s = E[Math.floor(az() * E.length)]; if (!e || !s || hypot(e[0] - s[0], e[1] - s[1]) > 20) continue;
    const via = ([a, b, nx, nz], w) => { const m = hypot(a - x, b - z), ux = (x - a) / m, uz = (z - b) / m; return [[a + nx * 9 - ux, b + nz * 9 - uz], [a + nx * 3.4, b + nz * 3.4], [a - nx * 2, b - nz * 2], [mix(a, x, 0.55) + w * uz, mix(b, z, 0.55) - w * ux], [x, z]]; };
    const sube = via(e, (az() - 0.5) * 5), baja = via(s, (az() - 0.5) * 6).reverse(); if (altura(...sube[0]) > A - 0.5 || altura(...baja.at(-1)) > A - 0.5) continue;
    const t = T0 * (0.66 + 0.14 * az()), v = visitaPor({ nido: [x, z], sube, baja }, 'frente', 'golfina', t, SU_PASO); if (v.T[6] > 500) continue;
    let bien = true; for (const c of [v.sube, v.baja]) for (let d = 0.8; d < c.L && bien; d += 0.8) { const [a, b, r] = c.en(d), r0 = c.en(d - 0.8)[2]; if (abs((((r - r0 + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI) > 0.26 || !libre(a, b, 1)) bien = false; }
    if (!bien) continue; const L = []; for (let k = 0; k * DT < v.T[6]; k++) { const h = donde(v, k * DT); L.push(pone([h.x, h.z, h.ry], t)); } l.push({ sube, baja, nido: [x, z], t: t / T0, L, T: v.T[6] });
  }
  return l;
}
const POS = NIDOS.map(posibles); console.error('nidos', NIDOS.length, 'con camino', POS.filter((l) => l.length).length, POS.map((l) => l.length).join());
const choca = (a, oa, b, ob) => { for (let k = 0; k < n; k++) { const i = (k - oa + n) % n, j = (k - ob + n) % n; if (i >= a.L.length || j >= b.L.length) continue; const p = a.L[i], q2 = b.L[j]; if (hypot(p[1][0] - q2[1][0], p[1][1] - q2[1][1]) > 5) continue; for (const c of p) for (const d of q2) if (hypot(c[0] - d[0], c[1] - d[1]) < c[2] + d[2] + 0.1) return true; } return false; };
let mejor = [], pm = 0; const t0 = performance.now(); for (let v = 0; v < +vueltas && performance.now() - t0 < 400000; v++) {
  const van = [], ord = POS.map((_, i) => i).sort((a, b) => (NIDOS[a][1] > 128 ? 1 : 0) - (NIDOS[b][1] > 128 ? 1 : 0) || az() - 0.5);
  for (const i of ord) { let ok = null; for (let k = 0; k < 90 && POS[i].length && !ok; k++) { const c = POS[i][Math.floor(az() * POS[i].length)], o = Math.floor(az() * n); if (van.every((w) => !choca(c, o, w.c, w.o))) ok = { c, o }; } if (ok) van.push(ok); }
  const p = van.reduce((t, w) => t + (w.c.nido[1] < 128 ? 1.6 : 1), 0); if (p > pm) { pm = p; mejor = van; console.error(v, van.length, van.filter((w) => w.c.nido[1] < 128).length); }
}
const r1 = (l) => l.map((p) => p.map((x) => +x.toFixed(1)));
for (const { c, o } of mejor.sort((a, b) => a.c.nido[1] - b.c.nido[1] || a.c.nido[0] - b.c.nido[0])) console.log(`  ${JSON.stringify([o * DT, +c.t.toFixed(2), r1(c.sube), r1(c.baja.slice(1))]).replaceAll(',', ', ')},`);
