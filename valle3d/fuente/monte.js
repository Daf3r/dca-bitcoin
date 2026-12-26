// La montaña de siempre: su silueta, que sale de MONTE proyectada desde la cámara de la portada, el camino, los rellanos de sus campamentos y el río.
// Es lo que un mundo cambia primero (mundos.mjs): lo demás del valle (terreno.js) pregunta aquí y no sabe qué montaña es.
import { MONTE, RIO, RUTA } from './geometria.js';
import { cinta, toca } from './cintas.js';
import { F, HORIZONTE, OJO, puntosDe, rayo } from './encuadre.js';
import { espalda as talla, tallado } from './talla.js';
import { fbm, mezcla, paso, ruido, suave, tabla } from './util.js';

const monte = puntosDe(MONTE).slice(0, -2);
const cima = monte.reduce((a, b) => (b[1] < a[1] ? b : a));
export const PICO = rayo(cima[0], cima[1], OJO.z);
const lado = (izq) => {
  const p = monte.filter(([x]) => (izq ? x < cima[0] : x > cima[0])).map(([x, y]) => rayo(x, y, OJO.z)).map((v) => [Math.abs(v.x - PICO.x), v.y]);
  return tabla([[0, PICO.y], ...p.sort((a, b) => a[0] - b[0])]);
};
const izquierda = lado(true), derecha = lado(false);
const frente = tabla([[0, PICO.y], [4, 53.4], [9, 46.5], [16, 38.5], [27, 29.2], [40, 20.6], [55, 13], [70, 7.2], [84, 3.2], [96, 0.6], [104, -0.6], [130, -4]]);
const espalda = tabla([[0, PICO.y], [20, 36], [45, 14], [72, -3], [110, -9]]);
const filoDe = (() => {
  const p = monte.map(([x, y]) => [x, y]);
  return (px) => {
    if (px <= p[0][0]) return 1200;
    for (let i = 1; i < p.length; i++) if (px <= p[i][0]) return mezcla(p[i - 1][1], p[i][1], (px - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
    return 1200;
  };
})();
/** Lo más alto que puede llegar un punto sin salirse de la silueta de siempre, visto desde la portada. */
const techo = (x, z) => {
  const d = OJO.z - z, c = Math.max(filoDe(960 + (x / d) * F), 0);
  return OJO.y + ((HORIZONTE - c) / F) * d;
};

/** La altura de la montaña en ese punto. */
export function monteEn(x, z) {
  const dx = x - PICO.x, r = Math.hypot(dx, z);
  if (r > 128) return -9;
  const s = r < 1e-4 ? 0 : (z * z) / (r * r), t = s ** 1.25;
  let h = mezcla(dx < 0 ? izquierda(r) : derecha(r), z > 0 ? frente(r) : espalda(r), t);
  // Contrafuertes de roca que bajan en abanico desde la cumbre. En el filo casi no se notan: la silueta es la de siempre.
  const abanico = dx / (9 + (PICO.y - h) * 0.72), filo = mezcla(0.22, 1, paso(0.02, 0.4, s));
  const roca = paso(11, 26, h) * paso(56, 44, h);
  if (roca > 0) {
    const a = abanico * 6.2 + ruido(x * 0.06, z * 0.06) * 1.4;
    const cresta = 1 - Math.abs(2 * ruido(a, h * 0.035 + 3.1) - 1), fina = 1 - Math.abs(2 * ruido(a * 2.7 + 9, h * 0.07) - 1);
    h += roca * filo * ((cresta - 0.5) * 6.4 + (fina - 0.5) * 2.4);
  }
  // Lomas redondas en el pie.
  const prado = paso(24, 14, h) * paso(-0.5, 4, h);
  h += prado * mezcla(0.35, 1, filo) * ((fbm(x * 0.062 + 4, z * 0.062, 2) - 0.5) * 7.4 + (ruido(x * 0.16, z * 0.16) - 0.5) * 1.3);
  if (z < -7) h = Math.min(talla(dx, z, h), Math.max(h, techo(x, z) - 0.4)); // (621) nunca asoma por encima de la silueta
  return z > -40 ? -suave(-h, -techo(x, z), 0.7) : h;
}
/** ¿Está tallado por detrás? Ahí el terreno lleva los mismos puntos que por delante. */
export const conDetalle = (x, z) => tallado(x - PICO.x, z);
/** Cada cuántos metros va un punto del terreno a esa altura; sin respuesta, lo del valle. */
export const finura = (h) => (h > 42 ? 1.05 : h > 16 ? 1.75 : 0);

/** El camino, sobre el suelo que da `h`. */
export const trazaCamino = (h) => cinta(puntosDe(RUTA), 0.8, 9, h, 0.1, 1.75);
/** El suelo a `d` metros del centro del camino, que ahí va a la altura `y`; `h`, el de antes de abrirlo, y `ancho`, medio ancho. */
export const alPieDelCamino = ({ y, d }, _nodo, h, ancho) => mezcla(y - 0.12, h, paso(ancho * 0.98, 3.8, d));
/** Los tramos en que algo tapa a «Tú», en metros de camino: los cruza andando, pero ningún saldo lo deja ahí. Aquí no hay. */
export const OCULTOS = [];
/** (656) Lo que se levanta encima del suelo y no está en él, para la sombra del faro. Aquí, nada: la montaña es suelo. */
export const encima = (_x, _z) => -99;
/** Donde no crece nada. */
export const sinMatas = (_x, _z) => false;

/** Los rellanos de los campamentos: { nombre, p, r, orla, largo }; `h`, el suelo con el camino ya abierto. `suelto`: no se talla en la ladera (va sobre otra cosa). */
export const trazaRellanos = (h) => [
  ['cabana', 872, 560, 4.0, 2.4, 1.5], ['torre', 1012, 362, 3.3, 2, 1.5], ['cumbre', 1163, 150, 3.5, 1.5, 1.25],
  ['osos', 1180, 220, 3.1, 1.5, 1.4], ['poza', 1281, 536, 3.2, 1.6, 1.2], ['mirador', 1252, 352, 2.7, 1.5, 1.12],
].map(([nombre, px, py, r, orla, largo]) => ({ nombre, p: rayo(px, py, toca(px, py, h)), r, orla, largo }));

const medio = puntosDe(RIO.match(/^M[^L]*/)[0]), corte = medio.findIndex(([, y]) => y > 503), sigue = medio.findIndex(([, y]) => y > 541);
/** El río, en dos tramos: del nevero al salto, y de la poza a la laguna. */
export const trazaRioAlto = (h) => cinta(medio.slice(0, corte + 1), 0.9, 6, h, 0.05);
export const trazaRioBajo = (h) => cinta(medio.slice(sigue), 0.9, 7, h, 0.05);
