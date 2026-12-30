// (873) El mirador del otro lado del arroyo: el puente que lleva a él, tendido de costilla en costilla de la roca, su muro de piedra y su baranda.
import * as T from 'three';
import { altura } from './terreno.js';
import { semilla } from './util.js';

const MADERA = ['#c98f52', '#b47a40', '#a96f38'], POSTE = '#7a4526', SOGA = '#e6cf9c', PERILLA = '#ffce5a', { hypot, max, min, sin, cos, atan2, PI } = Math;
/** El poste con su perilla; se hunde un poco en lo que pisa. */
const poste = (m, x, y, z, alto) => m.cil(0.1, 0.12, alto + 0.35, POSTE, { x, y: y + alto / 2 - 0.17, z, n: 7 }).esfera(0.13, PERILLA, { x, y: y + alto + 0.06, z, n: 8 });
/** La soga cuelga entre dos puntos. */
const soga = (m, p, q, cae, g = 0.045) => m.tubo(Array.from({ length: 5 }, (_, i) => [p[0] + ((q[0] - p[0]) * i) / 4, p[1] + ((q[1] - p[1]) * i) / 4 - sin((i / 4) * PI) * cae, p[2] + ((q[2] - p[2]) * i) / 4]), g, SOGA, { n: 5, tramos: 8, tapas: false });

/** Puente de `a` a `b`. Se apoya donde la roca sobresale y entre apoyo y apoyo cuelga; en lo empinado, las tablas van a nivel, como gradas. */
export function puente(m, a, b) {
  const N = 48, largo = hypot(b.x - a.x, b.z - a.z), hx = (b.x - a.x) / largo, hz = (b.z - a.z) / largo, ry = atan2(hx, hz), az = semilla(873);
  const piso = Array.from({ length: N + 1 }, (_, i) => { const x = a.x + (hx * largo * i) / N, z = a.z + (hz * largo * i) / N; return i % N ? max(...[-0.6, 0, 0.6].map((l) => altura(x + hz * l, z - hx * l))) + 0.18 : (i ? b : a).y; });
  // Los apoyos: los puntos que tocaría una soga tirante puesta encima.
  const ap = [];
  piso.forEach((y, i) => { while (ap.length > 1 && (y - piso[ap.at(-2)]) * (ap.at(-1) - ap.at(-2)) >= (piso[ap.at(-1)] - piso[ap.at(-2)]) * (i - ap.at(-2))) ap.pop(); ap.push(i); });
  const postes = ap.filter((q, i) => !i || i === ap.length - 1 || q - ap[i - 1] > 4); // donde la roca es redonda la soga toca varias veces: basta uno
  const y = (s) => { const i = min(N - 1e-6, max(0, (s / largo) * N)); let k = 0; while (ap[k + 1] < i) k++; const u = (i - ap[k]) / (ap[k + 1] - ap[k]), claro = ((ap[k + 1] - ap[k]) / N) * largo; return piso[ap[k]] * (1 - u) + piso[ap[k + 1]] * u - claro * 0.2 * u * (1 - u); };
  const en = (s, l = 0, alto = 0) => [a.x + hx * s + hz * l, y(s) + alto, a.z + hz * s - hx * l];
  let s = 0.1;
  while (s < largo - 0.05) {
    const pend = (y(min(largo, s + 0.15)) - y(max(0, s - 0.15))) / 0.3, [x, h, z] = en(s);
    m.bloque(1.32 + az() * 0.1, 0.1, 0.34, MADERA[(az() * 3) | 0], { x, y: h, z, ry: ry + (az() - 0.5) * 0.05, rx: -Math.atan(pend) * (Math.abs(pend) > 0.5 ? 0.12 : 1), r: 0.03 });
    s += 0.37 / hypot(1, Math.abs(pend) > 0.5 ? pend * 0.75 : pend);
  }
  for (const l of [-0.56, 0.56]) {
    m.tubo(Array.from({ length: 33 }, (_, i) => en((largo * i) / 32, l, -0.12)), 0.07, POSTE, { n: 5, tramos: 48 });
    postes.forEach((q, i) => {
      const s0 = (q / N) * largo, p = en(s0, l * 1.12); poste(m, ...p, 1.12);
      if (!i) return;
      const s1 = (postes[i - 1] / N) * largo, d = s0 - s1, t = Math.round(d / 0.85), r = en(s1, l * 1.12), cae = d * 0.05;
      for (const alto of [1.02, 0.55]) soga(m, [r[0], r[1] + alto, r[2]], [p[0], p[1] + alto, p[2]], cae, alto > 1 ? 0.05 : 0.03);
      for (let j = 1; j < t; j++) { const u = j / t, e = en(s1 + d * u, l * 1.12); m.tubo([e, [e[0], r[1] * (1 - u) + p[1] * u + 1.02 - sin(u * PI) * cae, e[2]]], 0.026, SOGA, { n: 4, tramos: 1, tapas: false }); }
    });
  }
}

/** Lo que sostiene el mirador `p` y lo que cuida la orilla: hiladas de piedra que bajan hasta donde la ladera las recibe, y la baranda, abierta por donde llega el puente (`hacia`). */
export function baranda(m, p, hacia) {
  const az = semilla(285), RX = 3.1, RZ = 2.75, llega = atan2(-hacia.z / RZ, -hacia.x / RX), TONO = ['#8d9a9c', '#7b8b92', '#a3aba6'];
  const en = (g, e) => [p.x + cos(g) * (RX + e), p.z + sin(g) * (RZ + e)];
  for (let h = 1; h < 5; h++) {
    const e = 0.02 + h * 0.2, n = 15 + ((h * 7) % 5), top = p.y + 0.1 - h * 0.5, corre = az();
    for (let i = 0; i < n; i++) {
      const g = ((i + corre + (az() - 0.5) * 0.1) / n) * PI * 2, [x, z] = en(g, e), [x1, z1] = en(g, e + 0.36), alto = 0.52 + az() * 0.08, suelo = altura(x1, z1);
      if (sin(g) < -0.3 || suelo > top - 0.08 || altura(x, z) < top - 1.2) { az(); continue; }
      m.bloque(((PI * (RX + RZ + e * 2)) / n) * (1.0 + az() * 0.05), alto, 0.66 + az() * 0.12, TONO[(h + i * 2) % 3], { x, y: top - alto / 2, z, ry: -g + PI / 2, rx: -0.12, r: 0.1 });
    }
  }
  const G = Array.from({ length: 7 }, (_, i) => llega - 0.42 - i * 0.44), P = G.map((g) => { const [x, z] = en(g, -0.16); return [x, p.y + 0.12, z]; });
  P.forEach((q, i) => {
    poste(m, ...q, 0.86);
    if (i) for (const alto of [0.78, 0.42]) soga(m, [P[i - 1][0], q[1] + alto, P[i - 1][2]], [q[0], q[1] + alto, q[2]], 0.09, alto > 0.5 ? 0.045 : 0.03);
  });
}
