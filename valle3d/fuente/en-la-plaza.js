// (941) Las actividades de los cinco en la plaza: los barquitos en la fuente, la rayuela, el baño de Puppy y la serenata. Es un archivo aparte (aparte.js): se pide de día con el de los juegos, y si no llega se quedan de pie en su sitio.
// Dónde está cada una, en plaza-lugares.js; a qué hora y qué día, en app/static/hermanos-3d.js (`actosDe`). Lo que llevan es de cada mapa: `<mundo>/plaza-cosas.js`. Todo sale del segundo de la vuelta (`u`): a la misma hora, lo mismo en todos los aparatos.
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { APLAUDE, bota, CINCO, L, pasos, posa, TAPA } from './juegos-base.js';
import { ABRAZA, RADIO } from './juegos.js';
import * as C from './plaza-cosas.js';
import { ACTOS as DONDE, EN_LA_FUENTE, FUENTE, RAYUELA, TINA } from './plaza-lugares.js';
import { TOCA } from './plaza-reloj.js';
import { PISO } from './pueblo.js';
import { capas, entre } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, floor, max, min, sin } = Math, G = 'guia', K = 'camisita', Q = 'chiquitin', P = 'peluche', B = 'peque', RAD = PI / 180;
const corto = (a) => a - 2 * PI * Math.round(a / (2 * PI));

/** Una actividad: lo que dura una vuelta, por dónde va cada quien (`sitio(q, u)`: [x, z, hacia dónde mira]) y lo que hace (`hace(q, u)`). Entre una vuelta y otra (`u` menor que 0 o mayor que `T`) siguen con lo que dice `queda`. */
const acto = (T, { sitio, hace, queda, cambia }) => ({
  T, va: Object.fromEntries(CINCO.map((q) => [q, pasos((u) => sitio(q, u), T, L[q])])), cambia,
  hace: (q, u, resto) => { const H = u < 0 || u >= T ? queda(q, u < 0 ? -u : u - T, resto) : hace(q, u); H.manos = H.manos.map((m) => { const c = m && (m.capas ? m : capas([m, 1])); return c && HOCICO[q] ? { capas: c.capas.map(([p, k]) => [alLado(q, Array.isArray(p) ? posa(p[0], p[1], p[2]) : p), k]) } : c; }); return H; }, // los-juegos.js las quiere todas por capas
});
/** El hocico de Puppy y el del más chico salen mucho: la patita que les quedaría adentro se corre a la orilla. El centro y lo que mide a cada lado, con la manopla puesta. */
const HOCICO = { peluche: [[0, 64.4, 18], [29, 27, 31]], peque: [[0, 60, 19.4], [27.5, 23, 27]] };
function alLado(q, p) {
  const [c, r] = HOCICO[q], e = [0, 1, 2].map((i) => (p.en[i] + 5.4 * p.dedos[i] - c[i]) / r[i]), d = Math.hypot(...e);
  return d >= 1 ? p : { ...p, en: p.en.map((x, i) => x + e[i] * r[i] * (1 / max(0.2, d) - 1)) };
}
/** Lo que hace el cuerpo, contado como una lista (juegos-base.js: `actua`), con las patitas más despacio: aquí todo se hace con calma. */
function actua(u, l, H = { cola: 1 }) {
  const m = [[], []];
  for (const [que, a, b, n = 1] of l) {
    if (que === 'brinca') { H.brinca ||= bota(a, b, u); continue; }
    const k = n * entre(a, a + 0.8, b - 0.8, b, u);
    if (!k) continue;
    if (typeof que === 'string') H[que] = (H[que] ?? 0) + k;
    else for (const i of [0, 1]) m[i].push([typeof que === 'function' ? que(u, i) : que, k]);
  }
  // Si dos gestos se pisan, se reparten la patita: entre los dos nunca mandan de más.
  H.manos = m.map((c) => { const s = max(1, c.reduce((n, [, k]) => n + k, 0)); return c.length ? capas(...c.map(([p, k]) => [p, k / s])) : null; });
  return H;
}
/** Quieto, sin quedarse congelado: respira, mira alrededor y pasa el peso de una pata a la otra. */
const vivo = (q, u, mas = {}) => { const s = u + CINCO.indexOf(q) * 1.7; return { cola: 1, mece: 0.3 * sin(s * 1.1), gira: 0.22 * sin(s * 0.6), manos: [null, null], ...mas }; };
const en = (r, q) => DONDE[r].en[q];
/** Aplaude; quien tiene el hocico largo, más abajo. */
const aplaude = (q, u) => { const [a, b, k] = APLAUDE(u), m = HOCICO[q] ? (p) => ({ ...p, en: [p.en[0], p.en[1] - 8, p.en[2] + 3] }) : (p) => p; return [m(a), m(b), k]; };

// ── 1. Los barquitos en la fuente ──
/** Con la patita en el agua, y la otra en la orilla. */
const AL_AGUA = { en: [13, 37, 46], dedos: [-0.1, -0.3, 1], palma: [0, -1, 0.1], polo: [40, 28, 4] }, ORILLA = { en: [20, 40, 34], dedos: [-0.15, -0.1, 1], palma: [0, -1, 0.1], polo: [40, 28, 2] };
const FLOTA = 42;
/** Lo que mide el barquito de cada quien: según su dueño, que le tiene que quedar de sombrero. */
const MIDE = (q) => C.BARCO.mide * (0.55 + 0.16 * L[q]);
/** Con el barquito agarrado de la proa y de la popa: `alto`, de enfrente del pecho a encima de la cabeza. */
const AGARRA = (q, alto = 0) => ({ en: [mezcla((50 * MIDE(q)) / L[q] + 1.5, max(35, (50 * MIDE(q)) / L[q] + 11), alto) + (HOCICO[q] ? 9 * sin(PI * alto) : 0), mezcla(40, 80, alto), mezcla(37, 0, alto)], dedos: [-0.15, mezcla(0.25, 0.85, alto), mezcla(1, 0.4, alto)], palma: [-1, 0.1, 0], polo: [44, mezcla(24, 58, alto), 4] });
/** El barquito es también su sombrero: se lo quita, lo pone en el agua y al final lo saca y se lo vuelve a poner. `puesto`: cuánto lo tiene en la cabeza; `enElAgua`, cuánto flota; lo demás, en las patitas. */
const PONE = 2.8, SACA = 31.4, SE_LO_PONE = 33.4;
const enLaCabeza = (u) => 1 - paso(1, 2, u) * (1 - paso(SE_LO_PONE, SE_LO_PONE + 1, u)), flota1 = (u) => paso(PONE, PONE + 0.9, u) * (1 - paso(SACA, SACA + 1, u));
/** Las dos patitas arriba, por fuera de las orejas. */
const ARRIBA = (q) => (HOCICO[q] ? { ...V.sube, en: [42, 74, 0] } : V.sube);
/** Cuándo sopla cada quien. Los de la izquierda mandan los suyos al frente; de este lado, el de Puppy no se mueve y se hace fila detrás, hasta que sopla con todas sus fuerzas y salen los tres. */
const SOPLAN = { chiquitin: 6.2, camisita: 7.6, peque: 9, guia: 10.4, peluche: 12 }, MOJA = 17.4, VUELVEN = 25.4, DE_ESTE_LADO = [P, B, G];
/** En qué grado de la fuente va el barquito de `q`. */
function barco(q, u) {
  const de = EN_LA_FUENTE[q], a = C.BARCO.alla[q], i = DE_ESTE_LADO.indexOf(q), sale = i < 0 ? SOPLAN[q] + 0.7 : MOJA + 0.1 + i * 0.12, espera = i > 0 ? EN_LA_FUENTE[P] + i * C.BARCO.lugar : de;
  const k = i > 0 ? paso(SOPLAN[q] + 0.7, SOPLAN[q] + 3, u) : 0, m = paso(sale, sale + (i < 0 ? 3.4 : 4.6), u), v = paso(VUELVEN + 0.6, VUELVEN + 6, u), va = mezcla(mezcla(de, espera, k), a, m);
  return { g: mezcla(va, de, v), choca: i < 0 ? 0 : entre(sale + 3.6, sale + 4, sale + 4.4, sale + 5.4, u) };
}
/** Ese grado, en metros. */
const enElAgua = (g) => { const a = g * RAD, r = C.BARCO.r(g); return [FUENTE[0] + sin(a) * r, FUENTE[1] + cos(a) * r]; };
/** Hacia dónde voltea `q` para ver un barquito: el suyo o, si ya se fue, el de Puppy. */
const hacia = (q, g) => { const [x, z, ry] = en('flota', q), [a, b] = enElAgua(g); return tope(corto(atan2(a - x, b - z) - ry), -0.75, 0.75); };
const flota = acto(FLOTA, {
  sitio: (q) => en('flota', q),
  queda: vivo,
  hace(q, u) {
    const s = SOPLAN[q], esP = q === P, mio = barco(q, u), suyo = barco(P, u), ve = paso(13, 14, u) * (1 - paso(24, 25, u));
    const l = [[(v) => AGARRA(q, 1 - paso(1, 2, v)), 0, PONE + 1], [AL_AGUA, PONE - 0.3, 4.8], ['baja', 1.8, 4.8, 0.75], ['prepara', 1.8, 4.8, 0.5], [ORILLA, s - 1.2, s + 2.6], ['baja', s - 1, s + 2.4, 0.65], ['prepara', s - 0.9, s + 0.3, 0.8]];
    if (esP) l.push([ORILLA, 13, MOJA + 0.6], ['baja', 13, MOJA + 0.5, 0.85], ['prepara', 14, 15.2, 0.9], ['prepara', MOJA - 1.4, MOJA, 1], [V.alas, MOJA + 0.1, MOJA + 5.2]);
    else l.push([(v, i) => (i ? V.panza : V.boca), MOJA + 0.6 + 0.2 * CINCO.indexOf(q), 23.6], ['cielo', MOJA + 0.8, 22, 0.25], [(v, i) => (i ? { ...AL_AGUA, en: [AL_AGUA.en[0] + 5 * sin(v * 5), AL_AGUA.en[1], AL_AGUA.en[2] - 3 + 3 * cos(v * 5)] } : ORILLA), VUELVEN - 0.6, VUELVEN + 5.6], ['baja', VUELVEN - 0.6, VUELVEN + 5.6, 0.6]);
    l.push([AL_AGUA, SACA - 0.8, SACA + 1], ['baja', SACA - 0.8, SACA + 1.2, 0.7], [(v) => AGARRA(q, paso(SE_LO_PONE, SE_LO_PONE + 1, v)), SACA + 0.2, SE_LO_PONE + 1.9], [ARRIBA(q), SE_LO_PONE + 1.4, 41.4, 0.9], ['brinca', SE_LO_PONE + 2.1 + 0.15 * CINCO.indexOf(q), esP ? 6 : 4]);
    const H = actua(u, l), risa = esP ? 0 : entre(MOJA + 0.8, MOJA + 1.4, 22.6, 23.6, u), sacude = esP ? entre(MOJA + 2, MOJA + 2.5, MOJA + 4, MOJA + 4.7, u) : 0;
    H.gira = (H.gira ?? 0) + hacia(q, mezcla(mio.g, suyo.g, esP ? 0 : ve)) * entre(4, 5, 30, 31, u);
    H.mece = 0.25 * sin(u * 1.1 + CINCO.indexOf(q)) + 0.5 * risa * sin(u * 9 + CINCO.indexOf(q)) + 1.3 * sacude * sin(u * 21);
    if (sacude) { H.ladea = 0.22 * sacude * sin(u * 21 + 0.7); H.escucha = [sacude * (0.5 + 0.5 * sin(u * 21)), sacude * (0.5 - 0.5 * sin(u * 21))]; }
    return H;
  },
});

// ── 2. La rayuela ──
const PASO = 9, BRINCO = 0.62, SALTAN = [K, G, P, Q, B];
/** En qué puesto va cada quien, contado desde que empieza la vuelta: 0 es la salida, y de ahí para arriba, la fila de atrás. */
const PUESTO = [[RAYUELA.sale, RAYUELA.z, PI / 2], ...RAYUELA.puestos.map((x) => [x, RAYUELA.fila, 0.02])], SALE = 1.1, CAE = SALE + BRINCO * (RAYUELA.casillas.length + 1);
/** El más chico, que va de último, cae afuera y se queda sentado: en qué brinco, a los cuántos segundos de su turno, lo que se tarda y dónde cae. */
const MAL = 4, TROPIEZA = SALE + BRINCO * (MAL + 1), TARDA = 4.2, AFUERA = [RAYUELA.casillas[MAL] + 0.35, RAYUELA.z + 1.05], RAYA = PASO * 5 + TARDA;
/** De quién es el turno, y en qué segundo de sus brincos va: sentado, el tiempo no le corre. */
function turno(u) { const n = min(4, floor(u / PASO)), w = u - n * PASO; return { n, w: n < 4 || w < TROPIEZA ? w : max(TROPIEZA, w - TARDA), cae: n < 4 ? -1 : w - TROPIEZA }; }
/** Cuánto está sentado. */
const sentado = (u) => { const { cae } = turno(u); return entre(-0.16, 0.12, TARDA - 1.1, TARDA - 0.3, cae); };
const cuantos = (q) => { const i = SALTAN.indexOf(q); return i ? 5 - i : 0; };
/** Dónde pisa en el brinco `n`, y el camino de la casilla del cielo a la fila. */
const casilla = (n) => (n < 0 ? RAYUELA.sale : RAYUELA.casillas[n] ?? RAYUELA.fin);
function enRayuela(q, u) {
  const { n, w, cae } = turno(u), p = (cuantos(q) + n) % 5, a = PUESTO[p], b = PUESTO[(p + 1) % 5];
  if (p) { const t = p === 4 ? 1.8 : 2.2 + (4 - p) * 0.75, k = paso(t, t + (p === 4 ? 5.6 : 2.9), w); return p === 4 ? [mezcla(a[0], b[0], k), mezcla(a[1], b[1], paso(0.15, 1, k)), mezcla(a[2], b[2], paso(0.6, 1, k))] : [mezcla(a[0], b[0], k), a[1] - 0.25 * sin(PI * k), a[2]]; }
  if (w < CAE) { const v = tope((w - SALE) / BRINCO, 0, 7.999), i = floor(v), k = w < SALE ? 0 : paso(0.04, 0.74, v - i), pisa = (j) => (n === 4 && j === MAL ? AFUERA : [casilla(j), RAYUELA.z]), [a0, b0] = pisa(i - 1), [a1, b1] = pisa(i);
    if (cae >= 0 && cae < TARDA) return [...AFUERA, mezcla(PI / 2, 0.35, paso(0, 0.5, cae) * (1 - paso(TARDA - 0.7, TARDA, cae)))];
    return [mezcla(a0, a1, k), mezcla(b0, b1, k), PI / 2];
  }
  const k = paso(CAE + 0.1, PASO - 0.3, w);
  return [mezcla(RAYUELA.fin, b[0], k) + 0.9 * sin(PI * k), mezcla(RAYUELA.z, b[1], k), mezcla(PI / 2, b[2], paso(0.5, 1, k))];
}
const salta = (q, u) => { const { n, w } = turno(u); return (cuantos(q) + n) % 5 === 0 ? w : -1; };
const rayuela = acto(RAYA, {
  sitio: enRayuela,
  // Mientras brinca no da pasos, y sentado toca el suelo.
  cambia(q, u, d) {
    const w = salta(q, u);
    if (w < 0) return {};
    const s = q === B ? sentado(u) : 0;
    return { anda: d.anda * (1 - paso(SALE - 0.25, SALE, w) * (1 - paso(CAE, CAE + 0.3, w))), y: PISO + 0.02 - 0.115 * L[q] * s };
  },
  queda: (q, u) => ({ ...vivo(q, u), manos: q === K ? [null, null] : [aplaude(q, u), aplaude(q, u)].map((m) => ({ capas: [[m, entre(0.6, 1.2, 3.4, 4.2, u)]] })) }),
  hace(q, u) {
    const w = salta(q, u), { n, cae } = turno(u), quien = SALTAN[n], v = w < 0 ? -1 : (w - SALE) / BRINCO, i = floor(v);
    if (w >= 0) {
      const alza = entre(SALE - 0.5, SALE, CAE, CAE + 0.6, w), unPie = (j) => (j < 0 || j === 3 || j === 5 || j > 6 || (q === B && j === MAL) ? 0 : 1), s = q === B ? sentado(u) : 0, H = { cola: 1, brinca: v >= 0 && v < 8 && !(q === B && cae >= 0 && cae < TARDA) ? v - i : 0, prepara: entre(0.3, 0.9, SALE - 0.05, SALE + 0.2, w), mece: 0, manos: [capas([{ ...V.alas, en: [V.alas.en[0], V.alas.en[1] + 7 * sin(u * 10), V.alas.en[2]] }, alza]), capas([{ ...V.alas, en: [V.alas.en[0], V.alas.en[1] - 7 * sin(u * 10), V.alas.en[2]] }, alza])] };
      // En las casillas de una va en un pie; en las de dos, con los dos.
      if (v >= 0 && v < 8) H.patas = [{ k: 0 }, { rx: 0.9, k: mezcla(unPie(i - 1), unPie(i), paso(0.05, 0.7, v - i)) * (1 - s) }];
      // ¡Pum! Sentado, mira a los demás, se ríe y se sacude.
      if (s) Object.assign(H, { sienta: s, patalea: 0.8 * entre(1.2, 1.7, TARDA - 1.3, TARDA - 0.8, cae), prepara: 0.5 * entre(-0.1, 0, 0.1, 0.4, cae), ladea: 0.16 * s * sin(cae * 7) * (1 - paso(0.2, 1.3, cae)), gira: -0.5 * entre(1, 1.6, TARDA - 1.4, TARDA - 0.8, cae), cielo: 0.25 * s, manos: H.manos.map((m, j) => capas(...(m?.capas ?? []).map(([p, k]) => [p, k * (1 - s)]), [V.boca, j ? 0 : s * entre(0.9, 1.5, TARDA - 1.4, TARDA - 0.8, cae)])) });
      return H;
    }
    // Los que esperan la siguen con la mirada y aplauden.
    const [x, z, ry] = enRayuela(q, u), [a, b] = enRayuela(quien, u), m = n < 4 ? entre(0.4, 1.2, 7.4, 8.4, u % PASO) : entre(0.4, 1.2, 7.4 + TARDA, 8.4 + TARDA, u - 4 * PASO), pena = entre(0.1, 0.8, 2.6, 3.4, cae), s = u + CINCO.indexOf(q) * 0.7, ap = m * (1 - pena) * (0.35 + 0.65 * paso(-0.2, 0.4, sin(s * 0.9)));
    return { cola: 1, gira: tope(corto(atan2(a - x, b - z) - ry), -0.8, 0.8) * m, mece: 0.35 * sin(u * 3.1 + CINCO.indexOf(q)) + 0.3 * entre(1.4, 2, 3.6, 4.4, cae) * sin(u * 9), manos: [capas([aplaude(q, u), ap], [V.boca, pena]), capas([aplaude(q, u), ap], [V.panza, pena])] };
  },
});

// ── 3. El baño de Puppy ──
const BANO = 48, ENTRA = 2.2, SACUDE = 19.6, SALE_T = 25, SECA = 28.4, ORILLA_T = en('tina', P), DENTRO = [TINA[0], TINA[1], 0.02];
/** Cuánto lleva dentro de la tina, y a cuánto del suelo va por el aire. */
const adentro = (u) => paso(ENTRA + 0.05, ENTRA + 0.85, u) * (1 - paso(SALE_T + 0.05, SALE_T + 0.85, u)), porElAire = (u) => max(sin(PI * tope((u - ENTRA) / 0.9)), sin(PI * tope((u - SALE_T) / 0.9))) ** 1.4;
/** Con el cepillo de mango largo; con la cubeta, llena y volcada; con la toalla abierta; y con el aro de las pompas. */
const FROTA = (u) => ({ en: [20 + 5 * sin(u * 6.5), 47 + 3 * cos(u * 6.5), 40], dedos: [-0.25, -0.1, 1], palma: [-0.2, -1, 0], polo: [42, 34, 0] }), CUBETA = { en: [16.5, 39, 37], dedos: [-0.2, 0.2, 1], palma: [-1, 0, 0], polo: [40, 22, 2] }, TOALLA = { en: [23, 50, 33], dedos: [-0.1, 0.35, 0.9], palma: [-0.3, -0.9, 0.2], polo: [42, 32, 2] }, AL_SOPLO = { en: [14, 40, 50], dedos: [-0.3, 0.75, 0.5], palma: [-0.9, 0, -0.2], polo: [40, 30, 4] }, ALTO = { en: [15, 44, 50], dedos: [-0.15, 0.95, 0.2], palma: [0, 0.2, 1], polo: [42, 34, 4] };
export const vuelca = (u) => entre(8.4, 9.3, 11, 12, u);
const tina = acto(BANO, {
  sitio(q, u) {
    const a = en('tina', q);
    if (q === P) { const k = adentro(u); return [mezcla(a[0], DENTRO[0], k), mezcla(a[1], DENTRO[1], k), mezcla(a[2], DENTRO[2], k)]; }
    // El chiquitín se le acerca con la toalla.
    if (q === Q) { const k = paso(SECA - 1.6, SECA, u) * (1 - paso(43, 45.4, u)); return [mezcla(a[0], ORILLA_T[0] - 1.32, k), mezcla(a[1], ORILLA_T[1] - 0.35, k), mezcla(a[2], 1.25, k)]; }
    return a;
  },
  cambia: (q, u, d) => (q === P ? { anda: 0, y: PISO + 0.02 + 0.24 * adentro(u) + 1.05 * porElAire(u) } : {}),
  queda: (q, u) => vivo(q, u, q === B ? { manos: [null, AL_SOPLO] } : q === K ? { manos: [CUBETA, CUBETA] } : q === Q ? { manos: [TOALLA, TOALLA] } : {}),
  hace(q, u) {
    const i = CINCO.indexOf(q), tapa = entre(SACUDE + 0.3 + i * 0.12, SACUDE + 0.9 + i * 0.12, SACUDE + 3.4, SACUDE + 4.4, u), rie = entre(SACUDE + 4, SACUDE + 4.6, SECA, SECA + 1, u), H = { cola: 1, mece: 0.3 * sin(u * 1.1 + i) + 0.4 * rie * sin(u * 9 + i), gira: 0, manos: [null, null] };
    if (q === P) {
      const s = entre(SACUDE, SACUDE + 0.5, SACUDE + 3, SACUDE + 3.6, u), seca = entre(SECA, SECA + 0.8, 40, 41, u), feliz = entre(5, 6, 18.4, 19.2, u);
      return { cola: 1, prepara: entre(ENTRA - 0.5, ENTRA - 0.1, ENTRA + 0.1, ENTRA + 0.3, u) + entre(SALE_T - 0.5, SALE_T - 0.1, SALE_T + 0.1, SALE_T + 0.3, u), cielo: 0.22 * feliz, duerme: 0.75 * feliz * (0.5 + 0.5 * sin(u * 0.9)) + seca * 0.6 * (0.5 + 0.5 * sin(u * 1.4)), mece: 1.7 * s * sin(u * 23) + 0.6 * seca * sin(u * 8) + 0.35 * feliz * sin(u * 2.2), ladea: 0.24 * s * sin(u * 23 + 0.8), gira: 0.35 * s * sin(u * 23) + 0.25 * feliz * sin(u * 1.1), escucha: [s * (0.5 + 0.5 * sin(u * 23)), s * (0.5 - 0.5 * sin(u * 23))],
        brinca: bota(44.6, 3, u), manos: [0, 1].map((j) => capas([{ ...V.sube, en: [44, 70 + 4 * sin(u * 5 + j * 2), -2] }, 0.85 * feliz], [V.alas, s], [V.junta, 0.8 * seca])) };
    }
    if (q === G) { const f = entre(4.4, 5.4, 18.2, 19.2, u) * (1 - tapa); H.manos = [capas([TAPA, tapa], [V.reposa, 0.6 * f]), capas([FROTA(u), 1 - tapa])]; H.baja = 0.45 * f; H.dobla = 0.15 * f; H.gira = 0.1 * f; }
    if (q === K) { const v = vuelca(u); H.manos = [capas([CUBETA, 1 - 0.4 * tapa], [TAPA, 0 * tapa]), CUBETA]; H.baja = 0.2 * v; H.cielo = -0.1 * v; H.ladea = 0.1 * v; H.duerme = tapa; H.gira = -0.35 * tapa; }
    if (q === Q) { const f = entre(SECA + 0.4, SECA + 1, 40, 41.4, u); H.manos = [0, 1].map((j) => ({ ...TOALLA, en: [TOALLA.en[0] - 4 * f, TOALLA.en[1] + 3 * f * sin(u * 8 + j * PI), TOALLA.en[2] + 4 * f] })); H.duerme = tapa; H.gira = -0.4 * tapa; H.mece += 0.4 * f * sin(u * 8); }
    if (q === B) { const f = entre(0.4, 1.2, SACUDE - 0.4, SACUDE + 0.4, u) + entre(30, 31, 45, 46, u), o = sin(u * 0.8); H.manos = [capas([ALTO, tapa]), capas([AL_SOPLO, 1])]; H.prepara = 0.35 * f * (0.5 + 0.5 * o); H.cielo = 0.25 * f; H.duerme = tapa; H.brinca = bota(SACUDE + 5, 2, u); }
    return H;
  },
});

// ── 4. La serenata ──
const CANTA = 50, { fin: FIN, tarde: TARDE } = TOCA;
/** Cuándo entra cada quien: uno por uno, y Puppy nunca. */
const ENTRAN = { guia: 3, camisita: 8, chiquitin: 13, peque: 18, peluche: TARDE }, PULSO = 2 * PI / 1.12;
/** Cuánto toca ya, y el compás. */
export const toca = (q, u) => entre(ENTRAN[q], ENTRAN[q] + 0.8, FIN - 0.4, FIN, u), pulso = (u, k = 1) => sin(u * PULSO * k);
const PALO = (k) => ({ en: [15, 47 + 9 * max(0, k), 33], dedos: [-0.25, -0.15 + 0.35 * max(0, k), 1], palma: [0, -1, -0.1], polo: [38, 34, 2] }), MARACA = (k) => ({ en: [31, 53 + 5 * k, 27], dedos: [-0.05, 0.9, 0.35], palma: [-0.9, 0, 0.1], polo: [44, 34, 4] }), PLATILLO = (k) => ({ en: [6 + 27 * k, 42, 37 - 5 * k], dedos: [0, 0.8, 0.6 - 0.3 * k], palma: [-1 + 0.4 * k, 0, 0.75 * k], polo: [42, 34, 2] });
const PANDERO = [{ en: [21, 32, 35], dedos: [-0.1, 0.72, 0.62], palma: [-0.95, 0, 0.1], polo: [42, 30, 4] }, (k) => ({ en: [5 + 14 * k, 37, 39], dedos: [-0.45, 0.75, 0.4], palma: [-0.95, 0, -0.1], polo: [42, 36, 2] })];
const serenata = acto(CANTA, {
  sitio: (q) => en('serenata', q),
  queda: (q, u) => { const h = tocando(q, 0, 0); return { ...vivo(q, u), manos: h }; },
  hace(q, u) {
    const k = toca(q, u), i = CINCO.indexOf(q), tarde = entre(TARDE + 0.5, TARDE + 0.9, 42.6, 43.4, u), H = { cola: 1, mece: 0.9 * k * pulso(u, 0.5), gira: 0.18 * k * sin(u * 0.9 + i), cielo: 0.18 * entre(FIN - 0.4, FIN, FIN + 1.4, FIN + 2, u), baja: 0.12 * k * (0.5 + 0.5 * pulso(u)), manos: tocando(q, u, k) };
    if (q === P) {
      // Con la pata lleva el compás, muy serio; mira a un lado y al otro, cuenta… y entra cuando ya todos acabaron.
      const c = entre(1.5, 2.2, FIN - 0.2, FIN + 0.4, u);
      Object.assign(H, { patas: [{ k: 0 }, { rx: -0.32 * max(0, pulso(u)) * c, k: c }], gira: 0.55 * c * sin(u * 0.55) , mece: 0.35 * c * pulso(u, 0.5), cielo: 0, prepara: entre(TARDE - 1, TARDE - 0.3, TARDE - 0.1, TARDE + 0.2, u), brinca: bota(TARDE, 1, u), ladea: 0.12 * entre(41, 41.6, 43.6, 44.4, u) });
    } else {
      const [x, z, ry] = en('serenata', q), [a, b] = en('serenata', P); H.gira = mezcla(H.gira, tope(corto(atan2(a - x, b - z) - ry), -0.8, 0.8), tarde); H.mece += 0.5 * entre(41.4, 42, 45, 46, u) * sin(u * 9 + i); H.brinca = bota(TARDE + 0.12 + i * 0.04, 1, u);
    }
    return H;
  },
});
/** Las dos patitas con su instrumento; `k`, cuánto toca. Sin tocar también lo tienen en las manos. */
function tocando(q, u, k) {
  const p = pulso(u), n = pulso(u, 2);
  if (q === G) return [PALO(k * p), PALO(-k * p)];
  if (q === K) return [MARACA(k * n), MARACA(-k * n)];
  if (q === Q) return [PANDERO[0], PANDERO[1](1 - k * max(0, p))];
  if (q === B) return [PALO(k * n), PALO(-k * n)].map((x) => ({ ...x, en: [x.en[0], x.en[1] - 3, x.en[2] + 5] }));
  const c = u < TARDE - 0.35 ? 1 : 1 - paso(TARDE - 0.12, TARDE, u) + paso(TARDE + 0.1, TARDE + 0.6, u); // ¡chas!
  return [PLATILLO(c), PLATILLO(c)];
}

// ── 5. Da la patita ── El de la camisita le enseña a Puppy; el guía y el chiquitín se pasan la pelota detrás, y el más chico mira hasta que ya no aguanta y lo abraza.
/** La pelota: cuánto dura una ida y vuelta, y de qué segundo a cuál va por el aire, de ida y de regreso. */
const PASE = 5.4, VA = [1.2, 2.4], VIENE = [3.8, 5], LECCION = 48.6;
/** Las tres pruebas: pone la barbilla, da las dos y, ¡ahora sí!, da una. Después, el abrazo. */
const BARBILLA = [4.4, 5.6, 8.2, 9.2], LAS_DOS = [12, 13, 15.6, 16.6], UNA = [19.4, 20.8, 25, 26], ABRAZO = [30.6, 32, 41, 42.4];
const PIDE = { en: [2, 31, 46], dedos: [-0.05, 0.1, 1], palma: [0, 1, 0.1], polo: [36, 18, 6] }, SE_LA_DA = { en: [2, 43, 47], dedos: [-0.05, -0.1, 1], palma: [0, -1, 0.1], polo: [36, 30, 6] };
const abrazados = (u) => entre(...ABRAZO, u);
const patita = acto(LECCION, {
  sitio(q, u) {
    const [x, z, ry] = en('patita', q), [xp, zp] = en('patita', P);
    if (q === B) { const k = paso(28.6, 30.6, u) * (1 - paso(43, 45.6, u)); return [mezcla(x, xp + 1.24, k), mezcla(z, zp + 0.3, k), mezcla(ry, -0.12, k)]; }
    if (q === P) return [x, z, mezcla(ry, 0.12, paso(28.4, 29.8, u) * (1 - paso(43, 44.4, u)))];
    return [x, z, ry];
  },
  queda: (q, u) => ({ ...vivo(q, u), manos: q === G ? [ABRAZA(L[q]), ABRAZA(L[q])] : [null, null] }),
  hace(q, u) {
    const i = CINCO.indexOf(q), a = entre(...BARBILLA, u), d = entre(...LAS_DOS, u), si = entre(...UNA, u), k = abrazados(u), H = { cola: 1, mece: 0.25 * sin(u * 1.1 + i), gira: 0, manos: [null, null] };
    if (q === G || q === Q) {
      // Se la pasan; de reojo ven cómo va la lección, y aplauden cuando le sale.
      const c = u % PASE, tiene = q === G ? 1 - paso(VA[0] - 0.05, VA[0] + 0.25, c) + paso(VIENE[1] - 0.25, VIENE[1], c) : paso(VA[1] - 0.25, VA[1], c) * (1 - paso(VIENE[0] - 0.05, VIENE[0] + 0.25, c)), lanza = q === G ? entre(VA[0] - 0.7, VA[0] - 0.15, VA[0], VA[0] + 0.3, c) : entre(VIENE[0] - 0.7, VIENE[0] - 0.15, VIENE[0], VIENE[0] + 0.3, c), espera = 1 - tope(tiene);
      const m = capas([{ ...ABRAZA(L[q]), en: [ABRAZA(L[q]).en[0] + 5 * espera, 37 + 6 * espera - 5 * lanza, ABRAZA(L[q]).en[2] + 3 * espera] }, 1]);
      return { ...H, manos: [m, m], prepara: 0.4 * lanza, cielo: 0.15 * espera, gira: (q === G ? -0.35 : 0.3) * tope(tiene) * (0.5 + 0.5 * sin(u * 0.6)) };
    }
    if (q === K) {
      // Le pide la patita con la palma arriba; se ríe, dice que no con la cabeza y vuelve a enseñarle.
      const pide = max(entre(2, 3, 9.2, 10.2, u), entre(11, 12, 16.6, 17.6, u), entre(17.8, 18.8, 25.2, 26.4, u)), no = entre(8.8, 9.3, 10.4, 11, u) + entre(16.2, 16.7, 17.6, 18.2, u), feliz = entre(26, 26.8, 29.6, 30.4, u), rie = entre(33, 34, 39, 40, u);
      return { ...H, baja: 0.5 * pide, prepara: 0.3 * pide, gira: 0.42 * no * sin(u * 8), mece: H.mece + 0.5 * (a + d + rie) * sin(u * 8.6), cielo: -0.1 * pide + 0.2 * feliz, brinca: bota(26.2, 4, u),
        manos: [capas([V.junta, 0.75 * pide], [V.sube, feliz], [V.boca, rie]), capas([{ ...PIDE, en: [PIDE.en[0], PIDE.en[1] + 5 * a + (si > 0.9 ? 3.4 * sin((u - 21) * 7) : 0), PIDE.en[2]] }, pide], [V.sube, feliz], [V.panza, rie])] };
    }
    if (q === P) {
      const duda = entre(2.6, 3.4, 4.2, 4.8, u) + entre(10.4, 11.2, 12, 12.6, u) + entre(17.8, 18.6, 19.4, 20, u), feliz = entre(26, 26.6, 28, 28.6, u);
      return { ...H, ladea: 0.24 * duda * (u > 10 && u < 13 ? -1 : 1) + 0.1 * k, baja: 0.75 * a, prepara: 0.35 * a, mece: H.mece + 0.9 * (a + d + si) * sin(u * 9) * 0.4 + 0.5 * k * sin(u * 1.8), cielo: 0.2 * si + 0.3 * k * entre(33, 33.6, 35, 36, u), brinca: bota(26.4, 3, u), duerme: 0.8 * k * paso(35, 36.5, u), escucha: [duda, 0],
        manos: [capas([SE_LA_DA, d], [V.alas, 0.6 * entre(30.4, 31, 32.4, 33.4, u)], [ARRIBA(q), feliz], [V.cruza, 0]), capas([{ ...SE_LA_DA, en: [SE_LA_DA.en[0], SE_LA_DA.en[1] + (si > 0.9 ? 4.7 * sin((u - 21) * 7) : 0), SE_LA_DA.en[2]] }, max(d, si)], [ARRIBA(q), feliz], [V.rodea, k * paso(32.4, 33.6, u)])] };
    }
    // El más chico: mira, brinca del gusto, corre y lo abraza. No lo suelta.
    const mira = 1 - paso(27.6, 28.4, u), gusto = entre(20.6, 21.2, 27.4, 28, u);
    return { ...H, gira: -0.2 * mira, ladea: -0.14 * k, mece: H.mece + 0.7 * k * sin(u * 1.8), duerme: k * paso(32.6, 33.6, u), brinca: bota(26.2, 2, u), cielo: 0.15 * k,
      manos: [capas([V.junta, 0.8 * mira * (1 - gusto)], [aplaude(q, u), gusto * mira], [V.rodea, k]), capas([V.junta, 0.8 * mira * (1 - gusto)], [aplaude(q, u), gusto * mira], [V.cruza, k])] };
  },
});

// ── 6. El arrullo ── Puppy se cae del sueño: el chiquitín le presta su bufanda, el guía lo carga y todos callados. El más chico también se duerme, recostado en la pierna del guía.
const DUERME = 101, CARGA = [12.2, 14.2], BAJA = [86, 88], SE_SIENTA = [19.4, 20.6, 84, 85.2], PRESTA = [4.3, 9.3], DEVUELVE = [90.6, 95.6];
/** Cuánto lo lleva ya en brazos; y de quién es la bufanda: 0, del chiquitín; 1, la tiene puesta Puppy. */
const enBrazos = (u) => paso(...CARGA, u) * (1 - paso(...BAJA, u)), prestada = (u) => tope((u - PRESTA[0]) / (PRESTA[1] - PRESTA[0])) - tope((u - DEVUELVE[0]) / (DEVUELVE[1] - DEVUELVE[0]));
const DEBAJO = [{ en: [17, 18.5, 35], dedos: [-0.55, 0.05, 0.85], palma: [0, 1, -0.2], polo: [40, 14, 4] }, { en: [21, 24.5, 34], dedos: [-0.6, 0.05, 0.8], palma: [0, 1, -0.2], polo: [42, 18, 4] }];
/** Las manos con la bufanda: la agarran del nudo, la pasan por encima de la cabeza, la llevan al frente y se la pasan a Puppy por encima de la suya. */
const CON_BUFANDA = [[0, 16, 45, 28], [0.12, 17, 46, 29], [0.32, 26, 60, 26], [0.5, 25, 50, 34], [0.68, 30, 57, 38], [0.88, 22, 41, 46], [1, 14, 38, 48]];
const PONE_BUFANDA = (k) => { const i = max(1, CON_BUFANDA.findIndex(([a]) => k <= a)), a = CON_BUFANDA[i - 1], b = CON_BUFANDA[i], w = paso(a[0], b[0], k), [x, y, z] = [1, 2, 3].map((n) => mezcla(a[n], b[n], w)); return { en: [x, y, z], dedos: [-0.35, 0.35, 0.85], palma: [-0.9, 0, -0.35], polo: [44, y - 18, 2] }; };
const pecho = new T.Vector3(), ejeY = new T.Vector3(), rumbo = new T.Euler(0, 0, 0, 'YXZ'), giroG = new T.Quaternion();
/** En brazos del guía: acostado de lado a lado, con la cabeza en su brazo y la cara hacia donde el guía mira. Va pegado a su cuerpo, así que se mece con él. */
function enSuPecho(p, guia, k) {
  if (!guia || !k) return {};
  guia.obj.updateMatrixWorld(true);
  const ry = guia.obj.rotation.y, rz = -(PI / 2 - 0.38) * k, rx = -0.4 * k, l = L.peluche;
  guia.huesos[1].localToWorld(pecho.set(-7, 21.5, 39));
  ejeY.set(0, 1, 0).applyEuler(rumbo.set(rx, ry, rz));
  const c = paso(0, 1, k), y = [pecho.x - ejeY.x * 0.43 * l, pecho.y - ejeY.y * 0.43 * l, pecho.z - ejeY.z * 0.43 * l];
  for (let i = 0; i < 3; i++) p[i] += (y[i] - p[i]) * c;
  p[3] += corto(ry - p[3]) * c;
  return { rx, rz, enBrazos: c };
}
const arrullo = acto(DUERME, {
  sitio(q, u) {
    const [x, z, ry] = en('arrullo', q), [xg, zg] = en('arrullo', G);
    // El chiquitín se arrima a ponérsela, y luego les deja lugar; el más chico se va a recostar.
    if (q === Q) { const k = paso(2, 4, u) * (1 - paso(9.7, 11.6, u)) + paso(88.2, 90.2, u) * (1 - paso(96, 98, u)); return [mezcla(x, -34.5, k), mezcla(z, 105.55, k), mezcla(ry, -1.45, k)]; }
    if (q === P) return [x, z, mezcla(ry, 1.35, paso(2.2, 3.8, u) * (1 - paso(9.8, 11.4, u)) + paso(88.6, 90, u) * (1 - paso(96, 97.4, u)))];
    if (q === B) { const k = paso(16, 18.8, u) * (1 - paso(85.6, 88, u)); return [mezcla(x, xg + 1.52, k), mezcla(z, zg + 0.24, k), mezcla(ry, -0.22, k)]; }
    return [x, z, ry];
  },
  cambia(q, u, d) {
    if (q === P) { const k = enBrazos(u); return k ? { anda: 0, carga: (p, guia) => enSuPecho(p, guia, k) } : {}; }
    if (q === B) { const s = entre(...SE_SIENTA, u); return s ? { anda: d.anda * (1 - s), y: PISO + 0.02 - 0.115 * L[q] * s } : {}; }
    return {};
  },
  queda: vivo,
  hace(q, u) {
    const i = CINCO.indexOf(q), k = enBrazos(u), H = { cola: 1, mece: 0.2 * sin(u * 0.9 + i), gira: 0, manos: [null, null] }, calla = (a) => entre(a, a + 0.8, a + 3.4, a + 4.2, u);
    if (q === P) {
      // Cabecea, se restriega un ojo, bosteza… y ya en brazos, ni se entera.
      const s = 1 - paso(CARGA[0], CARGA[0] + 0.6, u), n = max(0, sin(u * 1.35)) ** 2 * s * paso(0, 1, u), despierta = entre(84, 85.4, 88, 89, u);
      return { ...H, cola: k ? 0.15 : 1, baja: 0.55 * n + 0.1 * k, duerme: min(1, max(n * 1.3, 0.35 * s, entre(CARGA[0], CARGA[0] + 1.6, 83, 84.6, u))) * (u > 88 ? 0 : 1), mece: H.mece * (1 - k) + 0.5 * n * sin(u * 0.7), ladea: 0.12 * n + 0.05 * k * sin(u * 0.7), brinca: bota(98.3, 2, u), sienta: 0.35 * k,
        manos: [capas([V.panza, k * (1 - despierta)], [V.alas, 0.8 * despierta]), capas([{ en: [38, 73, 23], dedos: [-0.6, 0.7, 0.1], palma: [-0.5, 0, -1], polo: [50, 50, 4] }, entre(1, 1.8, 3.6, 4.4, u)], [V.panza, k * (1 - despierta)], [V.alas, 0.8 * despierta])] };
    }
    if (q === G) {
      const carga = entre(CARGA[0] - 1, CARGA[0], CARGA[1] - 0.6, CARGA[1] + 0.8, u) + entre(BAJA[0] - 0.8, BAJA[0] + 0.6, BAJA[1], BAJA[1] + 1, u), m = entre(CARGA[0] - 1.2, CARGA[0] + 0.2, BAJA[1], BAJA[1] + 1.2, u), canta = k * (0.5 + 0.5 * sin(u * 0.33));
      return { ...H, baja: 0.55 * carga + 0.22 * k, prepara: 0.8 * carga, mece: H.mece * (1 - k) + 0.75 * k * sin(u * 0.9), gira: 0.12 * k, ladea: 0.05 * k * sin(u * 0.9), duerme: 0.55 * canta, manos: [capas([DEBAJO[0], m]), capas([DEBAJO[1], m])] };
    }
    if (q === Q) {
      const b = prestada(u), va = u < 50 ? entre(PRESTA[0] - 0.7, PRESTA[0], PRESTA[1], PRESTA[1] + 0.7, u) : entre(DEVUELVE[0] - 0.7, DEVUELVE[0], DEVUELVE[1], DEVUELVE[1] + 0.7, u), mima = entre(15, 16, 26, 27, u) + entre(52, 53, 62, 63, u);
      return { ...H, gira: 0.1 * k, baja: 0.2 * mima, cielo: 0.15 * va, manos: [capas([PONE_BUFANDA(b), va], [V.junta, 0.8 * k]), capas([PONE_BUFANDA(b), va], [V.junta, 0.8 * k * (1 - mima)], [{ en: [10, 47 + 2 * sin(u * 2.6), 44], dedos: [-0.1, 0.3, 1], palma: [-0.2, -1, 0], polo: [38, 34, 4] }, mima])], brinca: bota(98.4, 2, u) };
    }
    if (q === K) {
      // Vigila que nadie haga ruido: ¡shh!, a un lado y al otro.
      const c = calla(21) + calla(43) + calla(66), v = entre(30, 31, 39, 40, u) + entre(54, 55, 63, 64, u);
      return { ...H, gira: -0.75 * c + 0.1 * v, baja: 0.15 * c + 0.25 * v, prepara: 0.12 * c, manos: [capas([V.panza, 0.8 * k * (1 - v)], [V.junta, v]), capas([{ ...V.boca, en: [6, 53, 35], dedos: [-0.15, 0.95, 0.1] }, c], [V.junta, v])], brinca: bota(98.2, 2, u) };
    }
    // El más chico: lo mira, bosteza, se sienta contra la pierna del guía y se duerme también.
    const s = entre(...SE_SIENTA, u), d = entre(23, 26, 81, 83, u), bosteza = entre(13, 13.8, 15, 15.8, u);
    return { ...H, sienta: s, mece: H.mece * (1 - d), baja: 0.4 * d + 0.04 * d * sin(u * 1.35), ladea: 0.2 * d, duerme: max(d, 0.6 * bosteza), cielo: 0.3 * bosteza + 0.25 * entre(9, 10, 12.6, 13, u), brinca: bota(98.6, 2, u), manos: [capas([V.panza, 0.9 * d]), capas([aplaude(q, 0)[0], 0.8 * bosteza], [V.panza, 0.9 * d])] };
  },
});

/** Las actividades, como las pide juegos.js. */
export const ACTOS = { flota, rayuela, tina, serenata, patita, arrullo };
Object.assign(ACTOS.flota, { barco }); // para los barquitos (`objetos`) y las pruebas

// ── Lo que llevan y lo que hay ──
const M = new T.Matrix4(), A = new T.Vector3(), E = new T.Vector3(), O = new T.Quaternion(), O2 = new T.Quaternion(), DE_LADO = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0.35), R = new T.Euler(), NADA = new T.Matrix4().makeScale(0, 0, 0);
/** Varias copias de una misma pieza en un solo dibujo: los barquitos, las baquetas, las gotas. */
function copias(una, n, tonos) {
  let m; una.traverse((o) => { m ??= o.isMesh ? o : undefined; });
  const o = new T.InstancedMesh(m.geometry, m.material, n);
  o.layers.set(1); o.frustumCulled = false; o.castShadow = Boolean(m.castShadow); o.receiveShadow = true;
  if (tonos) tonos.forEach((c, i) => o.setColorAt(i, new T.Color(c)));
  for (let i = 0; i < n; i++) o.setMatrixAt(i, NADA);
  return o;
}
/** Gotas que saltan de `de` en el segundo `t0`: suben, se abren y caen. */
function gotas(o, i0, n, u, t0, de, { abre = 1.2, sube = 1.6, r = 0.07, dura = 0.9, seguido = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const w = u - t0 - (i / n) * seguido, v = w / dura, a = i * 2.4, s = 0.5 + 0.5 * sin(i * 7.7);
    if (v <= 0 || v >= 1) { o.setMatrixAt(i0 + i, NADA); continue; }
    const k = r * (0.6 + 0.7 * s) * (1 - v * 0.5);
    o.setMatrixAt(i0 + i, M.makeScale(k, k * 1.25, k).setPosition(de[0] + sin(a) * abre * (0.4 + 0.6 * s) * v, de[1] + sube * (0.6 + 0.6 * s) * 4 * v * (1 - v) * 0.6 - 0.5 * v * v, de[2] + cos(a) * abre * (0.4 + 0.6 * s) * v));
  }
}
/** Un ancla en esa patita: lo que se le cuelga queda a plomo en la postura `toma`, en medidas de oso. */
const mano = (s, i, toma) => { const g = new T.Group(); s.da(i, g, toma); return g; };
const donde = (o) => { o.updateWorldMatrix(true, false); return o.matrixWorld; };

/** Lo de cada actividad, como lo pide los-juegos.js (`COSAS`). */
export const objetos = (pieza) => ({
  patita() {
    const o = pieza(C.pelota), antes = new T.Vector3(), eje = new T.Vector3();
    /** En las manos de `q`: a esa altura y ahí enfrente. */
    const tiene = (q, v) => { const [x, z, ry] = en('patita', q), d = (21 * L[q]) / 100 + RADIO * 0.9; return v.set(x + sin(ry) * d, PISO + 0.37 * L[q], z + cos(ry) * d); };
    return { que: [o], mueve(u, { hay, salta }) {
      const c = u < 0 || u >= LECCION ? 0 : u % PASE, ida = c > VA[0] && c < VA[1] ? (c - VA[0]) / (VA[1] - VA[0]) : c >= VA[1] ? 1 : 0, vuelve = c > VIENE[0] ? tope((c - VIENE[0]) / (VIENE[1] - VIENE[0])) : 0, k = ida * (1 - vuelve), aire = (ida > 0 && ida < 1 ? ida * (1 - ida) : 0) + vuelve * (1 - vuelve);
      o.position.copy(tiene(G, A)).lerp(tiene(Q, E), k); o.position.y += 5.2 * aire;
      o.scale.setScalar((RADIO / 10) * hay);
      eje.set(o.position.z - antes.z, 0, antes.x - o.position.x); const d = eje.length();
      if (!salta && aire && d > 1e-4 && d < 1) o.quaternion.premultiply(O.setFromAxisAngle(eje.multiplyScalar(1 / d), d / RADIO));
      antes.copy(o.position);
    } };
  },
  arrullo() {
    const o = pieza(C.bufanda), puntas = copias(pieza(C.fleco), 2), nudo = pieza(C.nudo), V3 = () => new T.Vector3(), [hi, hd, medio, lado, alza, atras, baja, M0, W] = Array.from({ length: 9 }, V3), G4 = new T.Quaternion();
    let malla, manos = null;
    o.traverse((x) => { if (x.isMesh) malla = x; }); malla.frustumCulled = nudo.frustumCulled = false;
    /** Anudada al cuello de `s`: `e`, para qué lado empieza a dar la vuelta. */
    const anudada = (s, e, t, v) => {
      if (t < 0.17 || t > 0.83) { const n = t < 0.5 ? 0 : 1, c = 1 - (n ? 1 - t : t) / 0.17; v.set(e * (n ? 5.4 : -3.6) * (0.5 + 0.7 * c), 28 - (n ? 25 : 20) * c, 21.5 + 2.4 * sin(PI * min(1, c * 0.8)) - 1.2 * c); }
      else { const a = ((t - 0.17) / 0.66) * 2 * PI; v.set(sin(a) * 18.8 * e, 31 - 1.8 * cos(a) + 1, 1 + cos(a) * 18.4 + 2 * max(0, cos(a)) ** 8); }
      return s.huesos[1].localToWorld(v);
    };
    return { que: [o, puntas, nudo], mueve(u, { quien, hay }) {
      const b = u < 0 || u > DUERME ? 0 : prestada(u), de = quien(Q), a = quien(P), l = mezcla(L[Q], L[P], paso(0.3, 0.7, b)) / 100, suelta = paso(0, 0.13, b), ata = paso(0.87, 1, b), en1 = b < 0.5 ? de : a;
      de.obj.updateMatrixWorld(true); a.obj.updateMatrixWorld(true);
      manos ??= [0, 1].map((i) => mano(de, i, PONE_BUFANDA(0.5)));
      hi.setFromMatrixPosition(donde(manos[0])); hd.setFromMatrixPosition(donde(manos[1]));
      de.huesos[1].getWorldQuaternion(G4); lado.set(1, 0, 0).applyQuaternion(G4); if (medio.subVectors(hd, hi).dot(lado) < 0) { medio.copy(hi); hi.copy(hd); hd.copy(medio); }
      // La mitad de la tira: de su nuca, por encima de su cabeza, al frente; y de ahí, por encima de la de Puppy, a su nuca. Por fuera de las cabezas, no por adentro.
      const cabeza = (s, v, alto, fondo) => s.huesos[2].localToWorld(v.set(0, alto, fondo)), nuca = (s, v) => s.huesos[1].localToWorld(v.set(0, 33, -17));
      medio.addVectors(hi, hd).multiplyScalar(0.5);
      const k1 = paso(0.1, 0.33, b), k2 = paso(0.27, 0.52, b), k3 = paso(0.46, 0.7, b), k4 = paso(0.66, 0.9, b), arco = (k) => 4 * k * (1 - k);
      nuca(de, M0).lerp(cabeza(de, W, 53, 0), k1); atras.set(0, 0, -0.55).applyQuaternion(de.huesos[1].getWorldQuaternion(G4)); M0.addScaledVector(atras, arco(k1) * (1 - k2));
      W.copy(medio); W.y -= 0.34; M0.lerp(W, k2); M0.addScaledVector(atras, -0.8 * arco(k2) * (1 - k3));
      a.huesos[1].getWorldQuaternion(G4); atras.set(0, 0, -0.5).applyQuaternion(G4);
      M0.lerp(cabeza(a, W, 53, 0), k3); M0.addScaledVector(atras, -0.8 * arco(k3) * (1 - k4)); M0.lerp(nuca(a, W), k4); M0.addScaledVector(atras, arco(k4));
      // Al pasar por una cabeza se abre a su ancho.
      const abre = 0.36 * L[Q] * k1 * (1 - k2) + 0.34 * L[P] * k3 * (1 - paso(0.8, 0.95, b));
      lado.subVectors(hd, hi); const ancho = lado.length() / 2; lado.normalize();
      const enManos = (t, v) => {
        if (t < 0.17 || t > 0.83) { const n = t < 0.5 ? 0 : 1, c = 1 - (n ? 1 - t : t) / 0.17; v.copy(n ? hd : hi); v.y -= (n ? 25 : 20) * l * c; return v; }
        const w = (t - 0.17) / 0.66, c = cos(PI * w), h = sin(PI * w) ** 0.8;
        return v.copy(medio).lerp(M0, h).addScaledVector(lado, -c * ancho - Math.sign(c) * Math.abs(c) ** 0.5 * h * max(0, abre - ancho * 0.6));
      };
      const por = (t, v) => { if (suelta < 1) { anudada(de, -1, t, v); return suelta ? v.lerp(enManos(t, W), suelta) : v; } if (ata > 0) { anudada(a, 1, t, v); return ata < 1 ? v.lerp(enManos(t, W), 1 - ata) : v; } return enManos(t, v); };
      en1.huesos[1].getWorldQuaternion(G4); alza.set(0, 1, 0).applyQuaternion(G4); lado.set(b < 0.5 ? 1 : -1, 0, 0).applyQuaternion(G4);
      C.enlaza(malla, por, lado, alza, l * max(0.001, hay), puntas);
      const ve = max(1 - suelta, ata); nudo.visible = ve > 0.01; // se deshace en sus manos
      en1.huesos[1].localToWorld(nudo.position.set(0, 28.5, 22.4)).lerp(medio, 1 - ve); nudo.quaternion.copy(G4); nudo.scale.setScalar(max(0.0001, l * ve * hay));
    } };
  },
  flota() {
    const cascos = copias(pieza(C.casco), 5, C.TONOS), velas = copias(pieza(C.vela), 5), agua = copias(pieza(C.gota), 26);
    let puesto = null;
    return { que: [cascos, velas, agua], mueve(u, { quien, hay }) {
      puesto ??= CINCO.map((q) => [0, 1].map((i) => mano(quien(q), i, AGARRA(q))));
      CINCO.forEach((q, i) => {
        const w = tope(u, 0, FLOTA), { g, choca } = barco(q, w), l = DE_ESTE_LADO.includes(q) ? -1 : 1, [x, z] = enElAgua(g), [a, b] = enElAgua(g + l), s = max(0.0001, MIDE(q) * hay), ola = u + i * 1.3, n = flota1(w), c = enLaCabeza(w), h = quien(q).huesos[2];
        A.setFromMatrixPosition(donde(puesto[i][0])).add(E.setFromMatrixPosition(donde(puesto[i][1]))).multiplyScalar(0.5); A.y -= 0.12 * MIDE(q);
        A.lerp(E.set(x, PISO + C.BARCO.agua + 0.018 * sin(ola * 2.3), z), n); A.y += 0.5 * sin(PI * n);
        O.setFromEuler(R.set(0.05 * n * sin(ola * 1.9), atan2(z - b, a - x) + 0.12 * n * sin(ola * 0.7), n * (0.06 * sin(ola * 2.1) + 0.3 * choca * sin(u * 14)), 'YXZ'));
        // De sombrero, entre las orejas.
        if (c > 0) { A.lerp(h.localToWorld(E.set(0, C.BARCO.gorro, 0)), c); A.y += 0.14 * sin(PI * c); O.slerp(h.getWorldQuaternion(O2).multiply(DE_LADO), c); }
        M.compose(A, O, E.setScalar(s));
        cascos.setMatrixAt(i, M); velas.setMatrixAt(i, M);
      });
      const [x, z] = en('flota', P), k = 0.62;
      gotas(agua, 0, 26, u, MOJA, [mezcla(FUENTE[0], x, k), PISO + 1, mezcla(FUENTE[1], z, k)], { abre: 1.3, sube: 2.1, r: 0.085, dura: 1.1 });
      cascos.instanceMatrix.needsUpdate = velas.instanceMatrix.needsUpdate = agua.instanceMatrix.needsUpdate = true;
    } };
  },
  rayuela() {
    const suelo = C.rayuela(pieza);
    return { que: [suelo], mueve(_u, { hay }) { suelo.userData.pinta?.(hay); } };
  },
  tina() {
    const t = pieza(C.tina), gorro = pieza(C.espumita), toalla = pieza(C.toalla), cubeta = pieza(C.cubeta), cepillo = pieza(C.cepillo), aro = pieza(C.pompero), pompas = C.pompas(), agua = copias(pieza(C.gota), 46);
    let puesto = null;
    return { que: [t, gorro, toalla, cubeta, cepillo, aro, pompas, agua], mueve(u, { quien, hay }) {
      t.position.set(TINA[0], PISO + 0.02, TINA[1]); t.scale.setScalar(max(0.001, hay));
      puesto ??= { [K]: [0, 1].map((i) => mano(quien(K), i, CUBETA)), [Q]: [0, 1].map((i) => mano(quien(Q), i, TOALLA)), cepillo: (() => { const g = mano(quien(G), 1, FROTA(0)); g.add(cepillo); return g; })(), aro: (() => { const g = mano(quien(B), 1, AL_SOPLO); g.add(aro); return g; })(), gorro: (() => { const g = new T.Group(); g.position.y = -49; g.add(gorro); quien(P).huesos[2].add(g); return g; })() };
      // Un gorrito de espuma, desde que el guía frota hasta que se sacude.
      gorro.scale.setScalar(max(0.001, hay * paso(5, 9, u) * (1 - paso(SACUDE + 0.4, SACUDE + 2, u))));
      for (const o of [cepillo, aro]) o.scale.setScalar(max(0.001, hay));
      // La cubeta, entre las dos patitas de quien la lleva; se vuelca hacia la tina.
      const s = quien(K), v = vuelca(u), l = s.alto / 100;
      A.setFromMatrixPosition(donde(puesto[K][0])).add(E.setFromMatrixPosition(donde(puesto[K][1]))).multiplyScalar(0.5);
      cubeta.position.copy(A); cubeta.position.y += 0.12 * v; cubeta.rotation.set(1.75 * v, s.obj.rotation.y, 0, 'YXZ'); cubeta.scale.setScalar(max(0.001, l * hay));
      const ry = s.obj.rotation.y;
      gotas(agua, 0, 20, u, 9, [A.x + sin(ry) * 0.75, A.y - 0.05, A.z + cos(ry) * 0.75], { abre: 0.28, sube: 0.1, r: 0.075, dura: 0.55, seguido: 2 });
      gotas(agua, 20, 26, u, SACUDE + 0.3, [TINA[0], PISO + 1.7, TINA[1]], { abre: 2.6, sube: 1.5, r: 0.075, dura: 1, seguido: 2.6 });
      // La toalla: abierta en las patitas del chiquitín, y después sobre los hombros de Puppy.
      const c = quien(Q), k = paso(SECA, SECA + 0.9, u) * (1 - paso(41, 42, u));
      A.setFromMatrixPosition(donde(puesto[Q][0])).add(E.setFromMatrixPosition(donde(puesto[Q][1]))).multiplyScalar(0.5);
      const p = quien(P); p.obj.updateMatrixWorld(true);
      toalla.position.copy(A).lerp(p.huesos[1].localToWorld(E.set(0, 30, -3)), k); toalla.position.y += 0.25 * sin(PI * k);
      toalla.rotation.set(0, c.obj.rotation.y + corto(p.obj.rotation.y - c.obj.rotation.y) * k, 0); toalla.scale.set(max(0.001, hay * mezcla(1, 1.06, k)), max(0.001, hay), max(0.001, hay * mezcla(0.22, 1, k)));
      pompas.userData.mueve(u, donde(puesto.aro), hay);
      agua.instanceMatrix.needsUpdate = true;
    } };
  },
  serenata() {
    const tambor = C.tambor(), marimba = pieza(C.marimba), palos = copias(pieza(C.baqueta), 4), maracas = copias(pieza(C.maraca), 2, C.MARACAS), pandero = pieza(C.pandero), platillos = copias(pieza(C.platillo), 2);
    let puesto = null;
    return { que: [tambor, marimba, palos, maracas, pandero, platillos], mueve(_u, { quien, hay }) {
      puesto ??= (() => { quien(G).huesos[1].add(tambor); const m = { palos: [G, B].flatMap((q) => [0, 1].map((i) => mano(quien(q), i, q === G ? PALO(0) : { ...PALO(0), en: [15, 44, 38] }))), maracas: [0, 1].map((i) => mano(quien(K), i, MARACA(0))), platillos: [0, 1].map((i) => mano(quien(P), i, PLATILLO(0))), pandero: mano(quien(Q), 0, PANDERO[0]) }; m.pandero.add(pandero); return m; })();
      tambor.scale.setScalar(max(0.001, hay)); pandero.scale.setScalar(max(0.001, hay));
      const [x, z, ry] = en('serenata', B), l = L.peque / 100;
      marimba.position.set(x + sin(ry) * 1.02, PISO + 0.02, z + cos(ry) * 1.02); marimba.rotation.y = ry; marimba.scale.setScalar(max(0.001, l * hay));
      for (const [o, k] of [[palos, 'palos'], [maracas, 'maracas'], [platillos, 'platillos']]) { puesto[k].forEach((g, i) => o.setMatrixAt(i, M.copy(donde(g)).scale(E.setScalar(max(0.001, hay))))); o.instanceMatrix.needsUpdate = true; }
    } };
  },
});

// ── El pueblo, mientras tanto ──
export { guiones } from './plaza-vecinos.js';
