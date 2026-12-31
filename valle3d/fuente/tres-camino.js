// (680) A saludar a «Tú», en cualquier mapa: de su sitio de arriba bajan por una escalera corta al camino y se le paran delante, sin que nadie le tape la cara a otro. Cada mapa dice dónde está su escalera
// (`tres-lugares.js`); lo demás es la misma cuenta, vista desde la portada.
import { PISA } from './mundo.js';
import { enLargo, largos } from './terreno.js';
import { GORRO_TU } from './tu-traje.js';
import { mezcla, tope } from './util.js';

const { abs, atan2, floor, hypot, max, min } = Math;
/** Cuánto se pisa por encima del eje del camino de «Tú». */
export const ENCIMA = 0.22;
const CIMA = largos.at(-1);
/** El metro `s` del camino, [x, z, a qué altura se pisa]. */
export const enCamino = (s) => { const { x, y, z } = enLargo(tope(s, 0, CIMA)).p; return [x, z, y + ENCIMA + PISA(s)]; };
/** Lo que ocupa cada uno visto desde la portada, en metros: medio ancho, alto y desde dónde empieza la cara (la del guía, con la del chiquitín encima). */
const CAJA = { tu: [3.1, 7.9, 3.2], camisita: [1.95, 5.5, 2.3], guia: [2.4, 9.7, 2.9], fijo: [2.6, 8.4, 3.2] };
/** Cuánto camino tiene que verse entre los zapatos de quien queda más arriba y la cabeza de quien queda debajo, para que no parezca parado encima. */
const CLARO = 2.4;
const vista = (q, s) => { const [x, z, y] = Array.isArray(s) ? s : enCamino(s), k = 200 / (220 - z), X = (x - 0.9) * k, Y = (y - 24) * k, [a, h, c] = CAJA[q]; return { z, X, k, Y, x0: X - a * k, x1: X + a * k, y0: Y, y1: Y + h * k, cara: Y + c * k }; };
/** Cuánto le tapa el de delante al de detrás: la cara y, con `cuerpo`, todo lo demás. */
const tapa = (a, b, cuerpo = false) => { const [f, t] = a.z > b.z ? [a, b] : [b, a]; return max(0, min(min(f.x1, t.x1) - max(f.x0, t.x0), min(f.y1 + (cuerpo ? CLARO : 0), t.y1) - max(f.y0, cuerpo ? t.y0 : t.cara))); };

/** (691) La cara sola, sin los brazos, para medirla con el sombrero de «Tú», que en el reino es ancho y de punta (tu-traje.js: GORRO_TU). */
const CARA = { camisita: 1.75, guia: 2.1 };
/** Cuánto de la cara de `t` queda detrás de ese sombrero. */
const bajoElAla = (T, t, q) => (T.z < t.z ? 0 : max(0, ...GORRO_TU.map(([a, y0, y1]) => min(min(T.X + a * T.k, t.X + CARA[q] * t.k) - max(T.X - a * T.k, t.X - CARA[q] * t.k), min(T.Y + y1 * T.k, t.y1) - max(T.Y + y0 * T.k, t.cara)))));

/** @param {{ BAJADA: number, ESCALERA: any, NIDO: number, saludan: () => any, dentro?: [number, number], fijos?: number[][], cerca?: string, lejos?: string }} op en qué metro del camino acaba su escalera; la escalera (tres-cosas.js); a qué altura están arriba; lo que hacen
 * al saludar; y, si la escalera es corta, hasta dónde siguen ya arriba para que «Tú» pase sin rozarlos (685); y, si en la montaña hay otros osos que no se mueven de su sitio, dónde, [x, z, altura]: que ninguno parezca parado encima de otro (686); y quién se le para más cerca y quién más lejos (830) */
export function alCamino({ BAJADA, ESCALERA, NIDO, saludan, dentro, fijos = [], cerca = 'camisita', lejos: LEJANO = 'guia' }) {
  const FIJOS = fijos.map((p) => vista('fijo', p)), pisa = (v) => FIJOS.some((f) => tapa(f, v, true) > 0);
  const SALE = ESCALERA.c.getPointAt(0), ADENTRO = dentro ? hypot(dentro[0] - SALE.x, dentro[1] - SALE.z) : 0;
  /** Hasta qué metro se cuenta su escalera, como si fuera más camino: así suben por ella delante de «Tú» (`casa`). */
  const ARRIBA = () => BAJADA + (dentro ? ESCALERA.L + ADENTRO : ESCALERA.L * 0.78);
  /** Dónde queda el metro `s`, [x, z, altura]; con `casa`, al llegar a su escalera siguen por ella. */
  const enSubida = (s, casa) => { if (!casa || s <= BAJADA) return enCamino(s); const { c, L, piso } = ESCALERA, pasa = s - BAJADA - L; if (dentro && pasa > 0) { const k = tope(pasa / ADENTRO); return [mezcla(SALE.x, dentro[0], k), mezcla(SALE.z, dentro[1], k), mezcla(piso(0), NIDO, tope(pasa))]; } const d = max(0, L - (s - BAJADA)), p = c.getPointAt(d / L), k = tope((s - BAJADA) / 0.8), e = enCamino(BAJADA); return [mezcla(e[0], p.x, k), mezcla(e[1], p.z, k), mezcla(e[2], piso(d), k)]; };
  /** Hacia dónde se sube en el metro `s`. */
  const cuestaArriba = (s, casa) => { const a = enSubida(s - 0.4, casa), b = enSubida(s + 0.4, casa); return atan2(b[0] - a[0], b[1] - a[1]); };
  /** (693) Por qué metro va quien está en [x, y, z]; con `casa`, su escalera cuenta como más camino. Nulo si anda por su nieve. */
  function metroDe([x, y, z], casa) {
    let s = 0, d = Infinity;
    const fin = casa ? ARRIBA() : CIMA, busca = (a, b, cada) => { for (let q = max(0, a); q <= min(b, fin); q += cada) { const [u, w, v] = enSubida(q, casa), e = hypot(u - x, w - z, (v - y) / 2); if (e < d) [s, d] = [q, e]; } };
    busca(0, fin, 0.5);
    busca(s - 0.5, s + 0.5, 0.02);
    return d < 0.5 ? s : null;
  }
  let sabe = NaN, sabido = null;
  /**
   * A cuántos metros de camino de «Tú» se paran, si va por el metro `tu`: lo más cerca que se pueda sin que nadie le tape la cara a otro, tampoco con el ala del sombrero. El de la camisita, el más cercano; el guía, con el chiquitín a hombros, detrás de él.
   * Van delante; cerca de la cumbre no caben, y van detrás. Nulo donde su escalera llega al camino, que no hay por dónde pasarle al lado, y donde todo sitio taparía a alguien: ahí lo saludan desde su nieve.
   */
  function separa(tu) {
    if (tu === sabe) return sabido;
    sabe = tu;
    sabido = null;
    const T = vista('tu', tu);
    let mejor = Infinity;
    for (const lado of [1, -1]) {
      for (let i = 5.5; i <= 20; i += 0.5) {
        const A = vista(cerca, tu + lado * i), a = tapa(T, A), a2 = tapa(T, A, true), h = bajoElAla(T, A, cerca);
        if (a > 0.4 || a2 > 1.6 || pisa(A)) continue;
        for (let j = i + 5; j <= i + 22; j += 0.5) {
          if (lado > 0 ? tu + j > BAJADA - 3 : tu - j < BAJADA + 2) break;
          const G = vista(LEJANO, tu + lado * j), ala = h + bajoElAla(T, G, LEJANO), g2 = tapa(T, G, true), t = a + tapa(T, G) + tapa(A, G), n = t * 6 + (a2 + tapa(A, G, true)) * 1.6 + g2 * 9 + (i - 5.5) * 0.5 + (j - i - 5) * 0.35 + ala * 24;
          if (t < 0.4 && ala < 0.3 && g2 < 0.35 && tapa(A, G, true) < 1.2 && n < mejor && !pisa(G)) { mejor = n; sabido = { [cerca]: lado * i, [LEJANO]: lado * j }; }
        }
      }
    }
    return sabido;
  }
  /** Dónde se paran los tres con «Tú» en el metro `tu`, a `lejos` metros de él (`separa`). Nulo si lo saludan desde su nieve. */
  function saludar(tu, lejos = separa(tu)) {
    if (!lejos) return null;
    const T0 = enCamino(tu), en = {}, estan = {}, altos = {};
    for (const q of ['camisita', 'guia']) {
      en[q] = tu + lejos[q];
      const [x, z, y] = enSubida(en[q], lejos.casa);
      altos[q] = y;
      // De frente a quien mira la app, y un poco hacia «Tú».
      estan[q] = [x, z, tope(atan2(T0[0] - x, T0[1] - z), -0.8, 0.8)];
    }
    estan.chiquitin = estan.guia;
    return { ...saludan(), estan, en, altos };
  }
  /** De `de`, en su nieve, al metro `s` del camino: por dónde se camina, [x, z, a qué altura se pisa], punto por punto. Con `casa`, un metro de más allá de `BAJADA` es de la escalera. */
  function rutaACamino(de, s, casa) {
    // Ya van arriba, o por la última grada: derecho a su sitio.
    if (casa && dentro && s > BAJADA + ESCALERA.L * 0.75) { const [x, z, y] = enSubida(s, true), d = hypot(x - de[0], z - de[1]), n = max(2, Math.ceil(d / 0.3)); return Array.from({ length: n + 1 }, (_, i) => [mezcla(de[0], x, i / n), mezcla(de[1], z, i / n), mezcla(NIDO, y, tope((i / n) * d - d + 1))]); }
    const { c, L, piso } = ESCALERA, l = [], n = Math.ceil(L / 0.2), E0 = 0.2, p0 = c.getPointAt(E0), y0 = piso(E0 * L);
    for (let i = 0, m = Math.ceil(hypot(p0.x - de[0], p0.z - de[1]) / 0.3); i < m; i++) l.push([mezcla(de[0], p0.x, i / m), mezcla(de[1], p0.z, i / m), mezcla(NIDO, y0, tope((i / m) * hypot(p0.x - de[0], p0.z - de[1]) - hypot(p0.x - de[0], p0.z - de[1]) + 1, 0, 1))]);
    const m = s > BAJADA && casa ? floor(n * (1 - (s - BAJADA) / L)) : n; // ya van por la escalera
    for (let i = Math.ceil(n * E0); i <= m; i++) { const p = c.getPointAt(i / n); l.push([p.x, p.z, piso((i / n) * L)]); }
    if (m < n) return l;
    const a = s < BAJADA ? BAJADA : BAJADA + 0.8, k = max(1, Math.ceil(abs(s - a) / 0.35));
    for (let i = 0; i <= k; i++) l.push(enCamino(mezcla(a, s, i / k)));
    return l;
  }
  return { ARRIBA, cuestaArriba, metroDe, separa, saludar, rutaACamino };
}
