// (621) La espalda de la montaña: las aristas, los barrancos y las lomas de la ladera que mira al norte. Solo manda por detrás del filo, así que desde
// la portada no cambia ni un punto. La llama `terreno.js`; el bosque que crece encima está en espalda.js.
import { fbm, paso, ruido } from './util.js';

const { abs, atan2, hypot } = Math;
/** Una arista: 1 en el lomo y 0 en el fondo del barranco. */
const arista = (a, r) => 1 - abs(2 * ruido(a, r) - 1);
/**
 * Cuánto manda: nada en el filo; nada hacia el poniente, por donde el teléfono de pie mira la montaña de lado (montar.js: `ALTO`) y su silueta tampoco
 * cambia; y nada junto al túnel de la playa (playa.js), que tiene su sitio medido. `u`, metros a la derecha de la cumbre.
 */
const manda = (u, z) => paso(-8, -21, z) * paso(-0.58, -0.2, atan2(u, -z)) * paso(17, 36, hypot(u + 53, z + 36));

/** ¿Está tallado? Ahí el terreno lleva los mismos puntos que por delante; en lo demás de atrás, pocos. */
export const tallado = (u, z) => hypot(u, z) < 88 && manda(u, z) > 0.02;

/** La altura de la ladera en ese punto, ya tallada. */
export function espalda(u, z, h) {
  const k = manda(u, z);
  if (k <= 0) return h;
  const a = atan2(u, -z), r = hypot(u, z), cuerpo = paso(7, 24, r) * paso(84, 58, r), alta = paso(12, 26, h) * paso(58, 44, h), baja = paso(23, 12, h) * paso(-1.5, 4, h);
  // Cinco lomos que bajan del pico, cada vez más abiertos, y canales entre ellos.
  let d = (arista(a * 1.7 + 11.3 + ruido(r * 0.05, 2) * 0.35, r * 0.012) - 0.52) * 12.5 * cuerpo;
  // La roca, en lascas y repisas.
  d += alta * ((arista(a * 5.2 + 3, r * 0.045) - 0.5) * 4.6 + (ruido(u * 0.17, h * 0.42 + z * 0.06) - 0.5) * 3.2);
  // Al pie, lomas redondas, y la orilla entra y sale.
  d += baja * ((fbm(u * 0.07 + 21, z * 0.07 + 5, 2) - 0.5) * 11 + (ruido(u * 0.19 + 4, z * 0.19) - 0.5) * 1.8);
  d += (ruido(a * 2.6 + 7, 3.3) - 0.42) * 7.5 * paso(46, 64, r) * paso(96, 74, r);
  return h + d * k;
}
