// La meta y el Año Nuevo: el caparazón se enciende placa por placa. En la meta, de abajo hacia arriba y sigue el arrecife, franja por franja, hasta «Tú»; en Año Nuevo, doce placas, una por campanada.
import { ARO, arma, boya, cos, CREMA, enCapa, flor, MAR, mezcla, Modelo, ORO, paso, perlas, PI, placas, placasDeLuz, PLACAS_T, porElAla, porElFilo, ROJO, sin, T, tope, U, valva } from './fiestas-comun.js';
import { flotador, soga } from './mar.js';
import { PISO } from './pueblo.js';
import { CARACOLES } from './pueblo-suelo.js';
/** Los caracoles de piedritas de la plaza (pueblo-suelo.js: CARACOLES), punto por punto: las luces van justo sobre el dibujo. */
function espirales(cada = 0.95) { const l = []; for (const [x, z, r0, r1, p, g, a0] of [0, 1, 2, 4, 5].map((i) => CARACOLES[i])) { let s = 0, ant = null, i = 0; for (let th = (r0 * ARO) / p; th < (r1 * ARO) / p; th += 0.02) { const R = (p * th) / ARO, f = (th - a0) * g, q = [x + cos(f) * R, z + sin(f) * R]; if (q[1] < 99.5 || q[1] > 113.4) { ant = null; continue; } if (ant) s += Math.hypot(q[0] - ant[0], q[1] - ant[1]); ant = q; if (s < cada) continue; s = 0; l.push([q[0], PISO + 0.07, q[1], 0.12, i++ % 4 ? '#ffd98a' : '#ff9d3c', 5]); } } return l; }
/** La meta. `dia.prendida` (0 a 1), para una foto; si no, corre sola: 9 segundos el caparazón y 5 el arrecife. */
export function metaEnLaTortuga() {
  const G = new T.Group(), L = placas(-2), n = L.length, cuantas = { value: 0 }, filo = [], TON = ['#ffb52e', '#ff9a3c', '#ffc94d']; let fija = null, desde = null;
  G.add(placasDeLuz(L, TON, cuantas)); L.forEach((p) => porElFilo(p, 1.9, (x, y, z) => filo.push([x, y, z, 0.24, '#fff0c0', 4.4])));
  const pr = perlas(filo, { fuerza: 0.45 }); G.add(pr);
  const lee = (k) => { cuantas.value = tope(k / 0.62) * (n + 1.2); U.uFiK.value.set(tope((k - 0.60) / 0.40) * 1.05, paso(0.58, 0.64, k), 0); U.uFiA.value.set('#ffb21f'); pr.visible = k > 0.6; };
  G.userData.pon = (d) => { fija = d.prendida ?? null; desde = null; lee(fija ?? 1); };
  G.userData.mueve = (t) => { if (fija !== null) return lee(fija); desde ??= t; lee(U.quieta ? 1 : tope((t - desde - 1.2) / 14)); };
  return enCapa(G);
}
/** Las doce de la campanada, de la primera a la última: suben de izquierda a derecha, hilera por hilera. */
export function lasDoce() { const I = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 16].map((i) => PLACAS_T[i]); return I.sort((a, b) => (Math.abs(a.c.y - b.c.y) > 5 ? a.c.y - b.c.y : a.c.x - b.c.x)); }
export function anoNuevoEnLaTortuga() {
  const G = new T.Group(), L = lasDoce(), cuantas = { value: 0 }, filo = [], TON = ['#ffc12e', '#23b8ab', '#ff6f5c', '#ffd98a', '#8f6be0', '#ffb02e']; G.add(placasDeLuz(L, TON, cuantas));
  L.forEach((p, k) => porElFilo(p, 1.45, (x, y, z, i) => filo.push([x, y, z, i % 3 ? 0.24 : 0.32, i % 3 ? '#fff0c0' : TON[k % 6], 4.6]))); porElAla(1.7, (x, y, z, i) => filo.push([x, y - 0.4, z, 0.32, TON[i % 6], 4.4]), { salta: [[62, 112]] }); G.add(perlas(filo, { fuerza: 0.5 }));
  /** Tres segundos por campanada, los de la app (fin-de-ano.js: GOLPE). Después, las doce encendidas. */
  G.userData.mueve = (_t, doce) => { cuantas.value = doce < 0 || doce > 7200 ? 0 : doce / 3 < 12 ? Math.floor(doce / 3) + paso(0, 0.25, (doce / 3) % 1) + (doce >= 0 ? 0.0 : 0) : 13.2; };
  return enCapa(G);
}
/** El arco de la meta: dos troncos con soga, la gran concha arriba y boyas. Mide 7 × 6.4 m. Sin cifras: esas las pone la app. */
export function arcoDeMeta() {
  const m = new Modelo(), v = new Modelo(), lu = []; for (const s of [-1, 1]) { m.tubo([[s * 3.2, 0, 0], [s * 3.3, 2.2, 0.05], [s * 2.9, 4.2, 0]], 0.2, MAR.tronco, { n: 7, tramos: 7 }); m.torno([[0, 0], [0.75, 0], [0.62, 0.3], [0, 0.42]], ['#ecd2a2', '#f7e6c4'], { x: s * 3.2, n: 12 }); for (let i = 0; i < 4; i++) boya(m, s * (3.45 - 0.05 * i), 0.75 + i * 0.62, 0.3, 0.26, [ORO, '#f0705a', '#25a79c', ORO][i], CREMA, 9); }
  m.tubo([[-2.95, 4.1, 0], [-1.6, 4.9, 0], [0, 5.15, 0], [1.6, 4.9, 0], [2.95, 4.1, 0]], 0.2, MAR.tronco3, { n: 7, tramos: 12 }); m.en({ y: 4.7, z: 0.16 }, () => valva(m, { alto: 1.75, rayos: 11, filas: 6, n: 3, C: ['#ffb52e', CREMA, '#fff0c0', ORO] }));
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = mezcla(-2.95, 2.95, u), y = 4.1 + 1.05 * sin(PI * u) ** 0.8; if (Math.abs(x) < 0.7) continue; flor(m, x, y + 0.1, 0.22, 0.33, i % 2 ? '#ffb52e' : CREMA, i % 2 ? ROJO : ORO, { rx: 1.45, doble: true, n: 7 }); }
  // Cinco boyas de vidrio en su malla, colgadas de una soga amarrada a los dos troncos.
  soga(m, [-2.98, 4.02, 0.1], [2.98, 4.02, 0.1], 0.3, 5).forEach(([x, y, z], i) => { m.tubo([[x, y, z], [x, y - 0.24, z]], 0.02, MAR.soga2, { n: 4, tramos: 1 }); flotador(m, v, x, y - 0.5, z, 0.25, ['#ff8f6e', '#ffd07a', '#8fe3cf', '#ffd07a', '#a9d8f0'][i]); });
  for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17; lu.push([mezcla(-2.9, 2.9, u), 3.95 + 1.05 * sin(PI * u) ** 0.8, 0.12, 0.12, i % 2 ? '#ffe2a0' : '#ffb347', 6]); } const G = arma(m, v); G.add(perlas(lu)); return enCapa(G);
}
/** En la app subían a la montaña unos farolitos de papel. Aquí no: el camino de luz lo hace el caparazón. Queda el nombre, para que el guion de la meta no se entere. */
export const voladores = () => { const G = new T.Group(); G.userData.sube = () => {}; return G; };
/** Las espirales de la plaza, encendidas: el suelo repite lo que hace el caparazón. */
export const espiralesDeLuz = () => enCapa(perlas(espirales(), { fuerza: 0.6 }));
