// (764) Los dos amigos en el tablado: dónde se sienta y dónde duerme cada uno, y por dónde va Puppy de la trampilla hasta ahí. Sale de las escaleras, pasa por encima de la almohada del chiquitín, cruza por delante de la manta y baja las
// dos gradas. Todo va contado desde la manta y el tablado de cada mapa (tres-lugares.js).
import { CENA, MIDE } from './peluche-lugares.js';
import { NIDO, PUESTOS, TABLADO } from './tres-lugares.js';
import { anda, enTramo } from './tres-plan.js';
import { mezcla, paso } from './util.js';

const { hypot, max, min, PI, sin } = Math, { x: TX, z: TZ, baja, fondo, grada, lugar, cama } = TABLADO, [MX, , MZ] = PUESTOS.manta, [AX, , AZ] = PUESTOS.almohada, L = MIDE.arriba;
/** El piso del tablado y lo que levanta cada cojín. */
export const SUELO = NIDO - baja, COJIN = 0.17;
/** Cada uno en el tablado: `casa`, de pie, [x, z, hacia dónde mira] (Puppy, un paso a la derecha: así no roza a su amigo con la charola al voltearse); `orilla`, sentado en su cojín con las patitas al aire, y `cama`, donde duerme, [x, y, z]. */
export const SILLA = Object.fromEntries(Object.keys(lugar).map((q) => [q, { casa: [TX + lugar[q] + (q === 'peque' ? 0 : 0.55), TZ + fondo - 1, 0], orilla: [TX + lugar[q], SUELO + COJIN, TZ + fondo - 0.42], cama: [TX + cama[q], SUELO + 0.02, TZ + fondo - (q === 'peque' ? 1.15 : 1.3)] }]));
/** El piso, bajando las dos gradas. */
// (772) En el reino las gradas son más altas que una zancada. Puppy y el pequeño toman impulso antes de llegar al canto.
// La distancia al primer peldaño incluye la vuelta desde los cojines. Usar solo Z los levantaría antes de salir del asiento.
const impulso = (z) => TABLADO.salta ? 0.08 * paso(TZ - 1.35, TZ - 0.7, z) * paso(TZ + 0.95, TZ + 0.18, z) : 0;
function salvaGradas(x, z) {
  const d = hypot(min(0, x - TX - grada), max(0, z - TZ + 0.2)), k = min(1, max(0, (2.48 - d) / 2.16));
  return mezcla(SUELO, NIDO, k) + 2.8 * k * (1 - k) + impulso(z);
}
export const RAMPA = TABLADO.salta ? salvaGradas : (_x, z) => mezcla(NIDO, SUELO, paso(TZ - 0.35, TZ + 1, z)) * 0.3 + mezcla(NIDO, SUELO, min(1, max(0, (z - TZ + 0.35) / 1.35))) * 0.7;
/** De la grada de arriba a la de abajo. */
export const GRADAS = [[TX + grada, TZ - 0.4], [TX + grada, TZ + 1.25]];
/** Pisa la cobija doblada sobre la almohada. Los pies se adelantan al cuerpo al subir
 * y la última punta tarda en librar la pila al bajar. En el reino la trampilla queda
 * más lejos y le da tiempo de empezar a subir un poco antes. */
function PISO(x, z) {
  if (z > TZ - 0.36) return RAMPA(x, z);
  const d = hypot(x - AX - 0.05, z - AZ);
  const fuera = z > AZ ? paso(1.57, 2.04, d) : paso(1.22, TABLADO.salta ? 1.97 : 1.53, d);
  return NIDO + impulso(z) + 1.048 * (1 - fuera);
}
/** De la trampilla hacia arriba: las escaleras, en segundos. */
export const ESCALA = 3.8;
const PIE = CENA.sube[2], SIRVE = CENA.sirve, POR = [[AX + 0.05, AZ + 0.48]];
/** Por delante de la manta, de donde sirve a la primera grada: a un metro y medio largo de los que están sentados. */
const DELANTE = GRADAS[0][0] < MX + 1 ? [[MX + 2.8, MZ + 1.72], [MX + 1.2, MZ + 1.86], [GRADAS[0][0] + 0.7, MZ + 1.86]] : [[GRADAS[0][0] + 0.25, GRADAS[0][1] + 0.05]];
const ida = (a, via, b, r = a[2]) => ({ ve: anda(0, 'arriba', a, via, b, { vel: 1.45, piso: PISO }), viene: anda(0, 'arriba', [b[0], b[1], b[2]], [...via].reverse(), [a[0], a[1], r], { vel: 1.45, piso: PISO }) });
const ARRIBA = [PIE[0], PIE[2], 0.1], ABAJO = SILLA.peluche.casa;
/** Los tres tramos a pie: a donde sirve, de ahí al tablado, y todo de corrido. `ve`, hacia el tablado; `viene`, de regreso. */
export const TRAMOS = { sirve: ida(ARRIBA, POR, SIRVE, PI), baja: ida(SIRVE, [...DELANTE, GRADAS[1]], ABAJO), todo: ida(ARRIBA, [...POR, [SIRVE[0], SIRVE[1] - 0.2], ...DELANTE, GRADAS[1]], ABAJO, PI) };
for (const g of Object.values(TRAMOS)) g.dura = g.ve.t1;
/** El más chico, cuando sube a ver a los de arriba: se para donde Puppy sirve la cena, junto al chiquitín. */
export const VISITA = ida(SIRVE, [...DELANTE, GRADAS[1]], SILLA.peque.casa);
/** En las escaleras de la trampilla: `k`, de 0 (adentro) a 1 (arriba). Devuelve su punto y lo que lleva andado; de bajada va de espaldas a quien mira. */
export function enEscalera(k, vuelve) {
  const [a, b, c] = vuelve ? CENA.baja : CENA.sube, q = k * (1.6 - 0.6 * k), i = 1 - q;
  return { p: [...[0, 1, 2].map((j) => i * i * a[j] + 2 * i * q * (2 * b[j] - 0.5 * a[j] - 0.5 * c[j]) + q * q * c[j]), vuelve ? PI : 0.1], anda: 0.75 * (1 - paso(0.84, 1, k)), dist: q * 5.2 };
}
/** En el tramo `cual`, a los `u` segundos de ida; de `vuelve`, lo que falta para terminar. */
export function enPaso(cual, u, vuelve) {
  const g = TRAMOS[cual], d = enTramo(vuelve ? g.viene : g.ve, vuelve ? g.dura - u : u);
  return { p: [d.x, d.y, d.z, d.ry], anda: d.anda, dist: d.dist };
}
/** De pie en el tablado a sentado en su cojín, de un brinquito: `k`, cuánto lleva de camino; `w`, cuánto está sentado, y `e`, cuánto se ha recogido a dormir. Puppy duerme sentado, y se corre de un brinquito. */
export function seSienta(q, k, l = L, e = 0, w = k) {
  const { casa, orilla, cama: c } = SILLA[q], suyo = q === 'peluche', hondo = 0.115 * l * w;
  return [mezcla(mezcla(casa[0], orilla[0], k), c[0], e), mezcla(mezcla(SUELO, orilla[1], k) - hondo, c[1] - (suyo ? hondo : 0), e) + 1.2 * k * (1 - k) + (suyo ? 0.45 * sin(PI * e) ** 2 : 0), mezcla(mezcla(casa[1], orilla[2], k), c[2], e), 0];
}
