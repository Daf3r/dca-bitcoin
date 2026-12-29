// El muelle por donde llega el tren y lo que lo viste de mar. La vía ya no va sobre arcos de cantera: va sobre pilotes de madera amarrados, y cada tres claros, un pilar de piedra de coral con conchas metidas.
// El trazo, la altura del riel, el andén y la forma de la máquina son los de la app.
import * as T from 'three';
import { MAR } from './piezas-mar.js';
import { abanico } from './casas.js';
import { conchita } from './plaza-mar.js';
import { hecho, semilla } from './util.js';

const { PI } = Math, ARO = PI * 2;
export const PIEDRA = ['#dfb99e', '#f0d9c0', '#c99a84'];
/** Conchas y cantos metidos en un paño de piedra de w × h, sobre el plano z = 0 mirando a +z, desde y = 0. */
export function incrusta(m, w, h, sem = 1, { n = 9, conchas = 3 } = {}) {
  const az = semilla(sem * 37 + 2); for (let i = 0; i < n; i++) m.pon(new T.IcosahedronGeometry(1, 0), PIEDRA[1 + (i % 2)], { x: (az() - 0.5) * w * 0.82, y: h * (0.06 + 0.88 * ((i + az() * 0.7) / n)), z: 0.0, sx: 0.2 + az() * 0.14, sy: 0.12 + az() * 0.08, sz: 0.09, rz: az() * 0.5 });
  for (let i = 0; i < conchas; i++) m.en({ x: (i % 2 ? 0.2 : -0.22) * w, y: h * (0.2 + (0.62 * i) / Math.max(1, conchas - 1)), z: 0.06, rz: (az() - 0.5) * 0.9 }, () => m.pon(...conchita([MAR.coral, MAR.cal, MAR.rosa2][(i + sem) % 3]), { s: 0.46 }));
}
/** Un claro del muelle: se escribe en el marco del tramo, con x a lo largo de la vía. `L`, lo que mide; `VIA`, la altura del riel; `i`, cuál es. */
export function claroDeMuelle(m, L, VIA, i, az) {
  const M = [MAR.tronco3, MAR.tronco, '#b99b78'], alto = VIA - 0.62, lejos = i > 13; // más allá de lo que alcanza la portada, sin lo menudo
  if (i % 3 === 1) { // el pilar de piedra de coral
    m.bloque(1.7, alto + 4.4, 2.3, PIEDRA[0], { x: L / 2, y: (alto - 4.4) / 2 - 0.1, r: 0.3 }).bloque(2.05, 0.34, 2.66, MAR.cal, { x: L / 2, y: alto - 0.1, r: 0.1 }).bloque(2.2, 1.6, 2.8, PIEDRA[2], { x: L / 2, y: 0.4, r: 0.35 });
    if (!lejos) m.en({ x: L / 2, y: 1.2, z: 1.16 }, () => incrusta(m, 1.5, alto - 1.9, i + 3));
  } else for (const z of [-1.08, 1.08]) { // dos pilotes que abren hacia abajo, con su banda de sal y sus lapas
    const s = Math.sign(z), a = az() * 0.12 - 0.06; m.tubo([[L / 2, alto, z], [L / 2 + a, alto * 0.45, z + s * 0.24], [L / 2 + a * 2, -4.6, z + s * 0.66]], (t) => 0.21 + 0.05 * t, (_x, y) => (y < 0.9 ? MAR.tronco2 : M[(i + (z > 0 ? 1 : 0)) % 3]), { n: lejos ? 5 : 7, tramos: 3, tapas: false });
    if (z > 0 && !lejos) { m.cil(0.29, 0.29, 0.24, MAR.soga, { x: L / 2 + a * 0.6, y: alto * 0.62, z: z + 0.2, n: 9 }); m.tubo([[L / 2, alto * 0.55, 1.3], [L / 2 + 1.55, alto - 0.05, 1.12]], 0.11, M[1], { n: 5, tramos: 1, tapas: false }).tubo([[L / 2, alto * 0.55, 1.3], [L / 2 - 1.55, alto - 0.05, 1.12]], 0.11, M[1], { n: 5, tramos: 1, tapas: false }); }
  }
  if (i % 3 !== 1) m.caja(0.42, 0.36, 3.0, M[2], { x: L / 2, y: alto + 0.02 });
  // El tablero: dos vigas, las puntas de las tablas y la baranda de soga con sus boyas.
  for (const z of [-1.1, 1.1]) m.caja(L, 0.3, 0.26, M[1], { y: VIA - 0.46, z });
  const T9 = lejos ? 1 : 9; for (let k = 0; k < T9; k++) m.caja(L / T9 - (lejos ? 0 : 0.05), 0.14, 2.86, M[(k * 2 + i) % 3], { x: -L / 2 + (k + 0.5) * (L / T9), y: VIA - 0.25 });
  for (const l of [-1, 1]) {
    m.caja(L, 0.09, 0.09, '#5b6570', { y: VIA - 0.05, z: 0.5 * l });
    if (l > 0 || !lejos) for (let k = 0; k < 3; k++) { const x = -L / 2 + (k + 0.5) * (L / 3); m.cil(0.075, 0.09, 0.86, M[k % 2], { x, y: VIA + 0.2, z: 1.3 * l, n: 5 }); if (l > 0) { const f = (h, r) => m.tubo([[x, h, 1.31], [x + L / 6, h - 0.13, 1.33], [x + L / 3, h, 1.31]], r, MAR.soga, { n: 3, tramos: 3, tapas: false }); f(VIA + 0.55, 0.045); f(VIA + 0.26, 0.035); if ((i + k) % 3 === 0 && !lejos) m.esfera(0.17, (i + k) % 2 ? MAR.coral : MAR.cal, { x, y: VIA + 0.3, z: 1.5, sy: 1.15, n: 8 }); } }
    if (l < 0) m.caja(L, 0.07, 0.07, M[0], { y: VIA + 0.55, z: -1.3 });
  }
}
/** El frente del andén: un malecón de piedra de coral, con el pie más oscuro, hileras de cantos y abanicos. x0 a x1, de y = -4.8 a `alto`, en z. */
export const malecon = hecho('estrella', function malecon(m, x0, x1, alto, z) {
  const w = x1 - x0, cx = (x0 + x1) / 2, az = semilla(41); m.bloque(w - 0.1, alto + 4.6, 0.62, PIEDRA[0], { x: cx, y: (alto - 4.6) / 2, z: z - 0.4, r: 0.12 }).bloque(w + 0.1, 0.3, 0.86, MAR.cal, { x: cx, y: alto - 0.12, z: z - 0.32, r: 0.08 });
  const n = 5, v = w / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * v; m.en({ x, y: 1.6, z: z - 0.08 }, () => incrusta(m, v, alto - 2.3, i + 11, { n: 7, conchas: 0 })); m.en({ x, y: alto * 0.5 + 0.4, z: z - 0.04 }, () => abanico(m, 1.35, [[MAR.coral, MAR.cal], [MAR.poza, MAR.cal], [MAR.rosa2, MAR.cal]][i % 3], { hondo: 0.14 })); }
  for (let i = 0; i <= n; i++) m.tubo([[x0 + i * v, -4.6, z + 0.1], [x0 + i * v, 1.5, z + 0.04], [x0 + i * v + (az() - 0.5) * 0.06, alto + 0.1, z]], 0.17, i % 2 ? MAR.tronco : MAR.tronco3, { n: 7, tramos: 3 });
});
/** Los toques de mar de la máquina: un abanico por escudo, el salvavidas en la cabina y una guirnalda de boyas a lo largo de la caldera. */
export function maquinaDeMar(m) {
  m.en({ x: 1.99, y: 0.98, ry: PI / 2 }, () => abanico(m, 0.82, [MAR.coral, MAR.cal], { ancho: 1.15 }));
  for (const l of [-1, 1]) {
    salvavidas(m, -1.3, 1.28, 0.74 * l, 0.3); for (let i = 0; i < 6; i++) m.en({ x: -0.42 + i * 0.4, y: 0.86, z: 0.6 * l, rz: PI, ry: l > 0 ? 0 : PI }, () => m.pon(...conchita(i % 2 ? MAR.rosa2 : MAR.cal), { s: 0.36 }));
  }
}
export const salvavidas = (m, x, y, z, r) => { for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(r, r * 0.27, 6, 4, ARO / 8), i % 2 ? MAR.cal : MAR.coral, { x, y, z, rz: (i / 8) * ARO }); };
/** Lo de cada vagón: una soga con boyas bajo las ventanas, a los lados de la puerta. */
export function vagonDeMar(m) { for (const s of [-1, 1]) for (const l of [-1, 1]) { m.tubo([[s * 0.78, 1.42, 0.74 * l], [s * 1.34, 1.16, 0.77 * l], [s * 1.92, 1.42, 0.74 * l]], 0.032, MAR.soga, { n: 4, tramos: 6, tapas: false }); for (const [t, c] of [[-0.3, MAR.cal], [0, MAR.miel], [0.3, MAR.cal]]) m.esfera(0.085, c, { x: s * 1.35 + t, y: 1.13 + Math.abs(t) * 0.42, z: 0.8 * l, n: 7, m: 5 }); } }
