// (941) Las actividades de los cinco en la plaza: los barquitos en la fuente, la rayuela, el baño de Puppy y la serenata. Es un archivo aparte (aparte.js): se pide de día con el de los juegos, y si no llega se quedan de pie en su sitio.
// Dónde está cada una, en plaza-lugares.js; a qué hora y qué día, en app/static/hermanos-3d.js (`actosDe`). Lo que llevan es de cada mapa: `<mundo>/plaza-cosas.js`. Todo sale del segundo de la vuelta (`u`): a la misma hora, lo mismo en todos los aparatos.
import * as T from 'three';
import { empuna, TOMA as V } from './gestos.js';
import { ABRAZA, APLAUDE, bota, CINCO, L, posa, RADIO } from './juegos-base.js';
import * as C from './plaza-cosas.js';
import { ACTOS as DONDE, A_LA_ORILLA, EN_LA_FUENTE, FUENTE, RAYUELA, TINA } from './plaza-lugares.js';
import { TOCA } from './plaza-reloj.js';
import { PISO } from './pueblo.js';
import { capas, entre } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, floor, max, min, sin } = Math, G = 'guia', K = 'camisita', Q = 'chiquitin', P = 'peluche', B = 'peque', RAD = PI / 180;
const corto = (a) => a - 2 * PI * Math.round(a / (2 * PI));

/** Lo mismo para los cinco, con lo suyo de cada quien. */
const deCada = (f) => Object.fromEntries(CINCO.map((q) => [q, f(q)]));
/** Una actividad: lo que dura una vuelta, por dónde va cada quien (`sitio(q, u)`: [x, z, hacia dónde mira]) y lo que hace (`hace(q, u)`). Entre una vuelta y otra (`u` menor que 0 o mayor que `T`) siguen con lo que dice `queda`. */
const acto = (T, { sitio, hace, queda, cambia }) => ({
  T, sitio, cambia, // los pasos los pone juegos.js (`sumaPlaza`)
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
/** Una postura de la patita (gestos.js: TOMA): la muñeca, hacia dónde caen los dedos y la palma, hacia dónde dobla el codo, cuánto cierra y cuánto puede estirarse el brazo. */
const pose = (en, dedos, palma, polo, cierra, estira) => ({ en, dedos, palma, polo, cierra, estira });
/** Un puño en lo que agarra: por dónde pasa, hacia dónde va, y hacia dónde caen los dedos y la palma. */
const puno = (...a) => ({ ...empuna(...a), cierra: 1 }), tres = (a, b, k) => a.map((x, i) => mezcla(x, b[i], k));
/** Se ríe con las dos patitas en la panza, y se protege con la palma por delante, a un lado: la cara siempre a la vista. */
const RIE = V.panza, ESCUDO = pose([29, 49, 24], [-0.1, 0.96, 0.15], [-0.1, -0.1, 1], [46, 30, -2], 0.06);
/** «¡Ay!»: las dos patitas juntas debajo de la barbilla, sin taparse la boca. */
const bajoLaBarba = (q) => (HOCICO[q] ? { ...V.junta, en: [V.junta.en[0], 30, 31] } : { ...V.junta, en: [V.junta.en[0], 34, 30] });
/** Aplaude: las palmas se juntan de verdad y se separan; `n`, cuánto se abren, y en 0 se quedan juntas. Quien tiene el hocico largo, más abajo. */
const aplaude = (q, u, n = 1) => { const [a, b, k] = APLAUDE(u), m = (p) => ({ ...p, en: HOCICO[q] ? [p.en[0], p.en[1] - 8, p.en[2] + 3] : p.en, cierra: 0.1 }); return [m(a), m(b), k * n]; };

// ── 1. Los barquitos en la fuente ──
/** El borde de la fuente: a cuánto del medio y a qué altura, en metros. Los chicos tienen el hombro más bajo que él: pasan la patita por encima, nunca a través. */
const BORDE = { r: 2.53, alto: 0.98 };
/** Con la patita en el agua, y la otra en la orilla. */
const AL_AGUA = deCada((q) => pose([q === B ? 30 : HOCICO[q] ? 20 : 13, max(37, (100 * (BORDE.alto + 0.13)) / L[q]), 46], [-0.1, -0.35, 0.95], [0, -1, 0.1], [40, 30, 4], 0.15, 1.45));
const ORILLA = deCada((q) => pose([q === B ? 34 : HOCICO[q] ? 25 : 20, (100 * BORDE.alto) / L[q] + (q === B ? 4.5 : 6), (100 * (A_LA_ORILLA[q] - BORDE.r)) / L[q] - 4.6], [-0.15, -0.1, 1], [0, -1, 0.1], [42, 30, 2], 0.15, 1.45));
const FLOTA = 42;
/** Lo que mide el barquito de cada quien: según su dueño, que le tiene que quedar de sombrero. */
const MIDE = (q) => C.BARCO.mide * (0.55 + 0.16 * L[q]);
/** Con el barquito entre las dos palmas, una en la proa y la otra en la popa, enfrente de la panza; `alto`, cuánto lo levanta. */
const AGARRA = (q, alto = 0) => pose([(50 * MIDE(q)) / L[q] + 2, (q === K ? 41 : 36) + 10 * alto, 34], [-0.15, 0.15, 1], [-1, 0.1, 0], [44, 20 + 8 * alto, 4], 0.3);
/** El barquito es también su sombrero: se agacha y le cae en las manos, lo pone en el agua y al final lo saca, lo avienta y le cae otra vez en la cabeza. `puesto`: cuánto lo tiene en la cabeza; `enElAgua`, cuánto flota; lo demás, en las patitas. */
const PONE = 2.8, SACA = 31.4, SE_LO_PONE = 33.6;
const enLaCabeza = (u) => 1 - paso(1, 1.8, u) * (1 - tope((u - SE_LO_PONE) / 0.95)), flota1 = (u) => paso(PONE, PONE + 0.9, u) * (1 - paso(SACA, SACA + 1, u));
/** Las dos patitas arriba, por detrás de las orejas: a los de lado, el brazo les tapaba la cara. */
const ARRIBA = (q) => ({ ...V.sube, en: [HOCICO[q] ? 40 : V.sube.en[0], HOCICO[q] ? 74 : V.sube.en[1], -13], cierra: 0.1 });
/** Cuándo sopla cada quien. Los de la izquierda mandan los suyos al frente; de este lado, el de Puppy no se mueve y el del guía se queda atorado detrás, hasta que sopla con todas sus fuerzas y salen los dos. */
const SOPLAN = { chiquitin: 6.2, peque: 7.6, camisita: 9, guia: 10.4, peluche: 12 }, MOJA = 17.4, VUELVEN = 25.4, DE_ESTE_LADO = [P, G];
/** En qué grado de la fuente va el barquito de `q`. */
function barco(q, u) {
  const de = C.BARCO.parte?.[q] ?? EN_LA_FUENTE[q], a = C.BARCO.alla[q], i = DE_ESTE_LADO.indexOf(q), sale = i < 0 ? SOPLAN[q] + 0.7 : MOJA + 0.1 + i * 0.12, espera = i > 0 ? EN_LA_FUENTE[P] + i * C.BARCO.lugar : de; // `parte`: donde lo ponen los de la izquierda, si el de siempre les deja poco lugar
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
    const l = [[AGARRA(q), 0.5, PONE + 0.9], ['baja', 0.3, 2.3, 0.9], ['dobla', 0.3, 2.3, 0.24], [AL_AGUA[q], PONE - 0.3, 4.8], ['baja', 2, 4.8, 0.75], ['prepara', 1.8, 4.8, 0.5], [ORILLA[q], s - 1.2, s + 2.6], ['baja', s - 1, s + 2.4, 0.65], ['prepara', s - 0.9, s + 0.3, 0.8]];
    if (esP) l.push([ORILLA[q], 13, MOJA + 0.6], ['baja', 13, MOJA + 0.5, 0.85], ['prepara', 14, 15.2, 0.9], ['prepara', MOJA - 1.4, MOJA, 1], [V.alas, MOJA + 0.1, MOJA + 5.2]);
    else l.push([RIE, MOJA + 0.6 + 0.2 * CINCO.indexOf(q), 23.6], ['cielo', MOJA + 0.8, 22, 0.25], [(v, i) => (i ? { ...AL_AGUA[q], en: [AL_AGUA[q].en[0] + 5 * sin(v * 5), AL_AGUA[q].en[1], AL_AGUA[q].en[2] - 3 + 3 * cos(v * 5)] } : ORILLA[q]), VUELVEN - 0.6, VUELVEN + 5.6], ['baja', VUELVEN - 0.6, VUELVEN + 5.6, 0.6]);
    l.push([AL_AGUA[q], SACA - 0.8, SACA + 1], ['baja', SACA - 0.8, SACA + 1.2, 0.7], [(v) => AGARRA(q, 1.6 * entre(SE_LO_PONE - 0.25, SE_LO_PONE + 0.1, SE_LO_PONE + 0.3, SE_LO_PONE + 0.8, v)), SACA + 0.2, SE_LO_PONE + 0.8], ['prepara', SE_LO_PONE - 0.9, SE_LO_PONE + 0.1, 0.9], ['cielo', SE_LO_PONE - 0.2, SE_LO_PONE + 1.1, 0.3], [ARRIBA(q), SE_LO_PONE + 1, 41.4, 0.9], ['brinca', SE_LO_PONE + 1.5 + 0.15 * CINCO.indexOf(q), esP ? 6 : 4]);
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
/** Cae con peso: toca el suelo, rebota dos veces, cada vez menos, y se queda. En metros. */
const rebota = (c) => 0.2 * sin(PI * tope((c - 0.14) / 0.3)) + 0.06 * sin(PI * tope((c - 0.44) / 0.18));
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
    return { anda: d.anda * (1 - paso(SALE - 0.25, SALE, w) * (1 - paso(CAE, CAE + 0.3, w))), y: PISO + 0.02 - 0.115 * L[q] * s + (q === B ? rebota(turno(u).cae) : 0) };
  },
  queda: (q, u) => ({ ...vivo(q, u), manos: q === K ? [null, null] : [aplaude(q, u), aplaude(q, u)].map((m) => ({ capas: [[m, entre(0.6, 1.2, 3.4, 4.2, u)]] })) }),
  hace(q, u) {
    const w = salta(q, u), { n, cae } = turno(u), quien = SALTAN[n], v = w < 0 ? -1 : (w - SALE) / BRINCO, i = floor(v);
    if (w >= 0) {
      const alza = entre(SALE - 0.5, SALE, CAE, CAE + 0.6, w), unPie = (j) => (j < 0 || j === 3 || j === 5 || j > 6 || (q === B && j === MAL) ? 0 : 1), s = q === B ? sentado(u) : 0, H = { cola: 1, brinca: v >= 0 && v < 8 && !(q === B && cae >= 0 && cae < TARDA) ? v - i : 0, prepara: entre(0.3, 0.9, SALE - 0.05, SALE + 0.2, w), mece: 0, manos: [capas([{ ...V.alas, en: [V.alas.en[0], V.alas.en[1] + 7 * sin(u * 10), V.alas.en[2]] }, alza]), capas([{ ...V.alas, en: [V.alas.en[0], V.alas.en[1] - 7 * sin(u * 10), V.alas.en[2]] }, alza])] };
      // En las casillas de una va en un pie; en las de dos, con los dos.
      if (v >= 0 && v < 8) H.patas = [{ k: 0 }, { rx: 0.9, k: mezcla(unPie(i - 1), unPie(i), paso(0.05, 0.7, v - i)) * (1 - s) }];
      // ¡Pum! Rebota, se queda viendo la raya que pisó, y entonces se ríe.
      if (s) Object.assign(H, { sienta: s, patalea: 0.8 * entre(1.8, 2.2, TARDA - 1.3, TARDA - 0.8, cae), prepara: 0.9 * entre(0.02, 0.1, 0.14, 0.26, cae) + 0.45 * entre(0.38, 0.46, 0.48, 0.58, cae), ladea: 0.16 * s * sin(cae * 7) * (1 - paso(0.2, 0.9, cae)), gira: 0.62 * entre(0.5, 0.8, 1.6, 2, cae) - 0.4 * entre(1.9, 2.3, TARDA - 1.4, TARDA - 0.8, cae), baja: 0.55 * entre(0.5, 0.8, 1.5, 1.9, cae), cielo: 0.25 * entre(1.7, 2.1, TARDA - 1.2, TARDA - 0.6, cae), manos: H.manos.map((m, j) => capas(...(m?.capas ?? []).map(([p, k]) => [p, k * (1 - s)]), [RIE, s * entre(1.6, 2.1, TARDA - 1.4, TARDA - 0.8, cae)])) });
      return H;
    }
    // Los que esperan la siguen con la mirada y aplauden.
    const [x, z, ry] = enRayuela(q, u), [a, b] = enRayuela(quien, u), m = n < 4 ? entre(0.4, 1.2, 7.4, 8.4, u % PASO) : entre(0.4, 1.2, 7.4 + TARDA, 8.4 + TARDA, u - 4 * PASO), pena = entre(0.1, 0.8, 2.6, 3.4, cae), s = u + CINCO.indexOf(q) * 0.7, ap = m * (1 - pena) * (0.35 + 0.65 * paso(-0.2, 0.4, sin(s * 0.9)));
    return { cola: 1, gira: tope(corto(atan2(a - x, b - z) - ry), -0.8, 0.8) * m, mece: 0.35 * sin(u * 3.1 + CINCO.indexOf(q)) + 0.3 * entre(1.4, 2, 3.6, 4.4, cae) * sin(u * 9), manos: [0, 1].map(() => capas([aplaude(q, u), ap], [bajoLaBarba(q), pena])) };
  },
});

// ── 3. El baño de Puppy ──
const BANO = 48, ENTRA = 2.2, SACUDE = 19.6, SALE_T = 25, SECA = 28.4, ORILLA_T = en('tina', P), DENTRO = [TINA[0], TINA[1], 0.02], LA_ECHA = [SECA - 0.5, SECA + 1.4], LA_QUITA = [40.2, 42.2];
/** A un lado de la cara: por ahí pasa la patita de Puppy al subir y al bajar, que su hocico es ancho. */
const POR_EL_LADO = pose([49, 50, 8], [0.3, 0.85, 0.3], [-0.6, 0.1, 0.8], [58, 34, -2]);
/** Puppy, adentro de la toalla: las dos patitas recogidas en la panza, sin salirse de la tela. */
const ACURRUCA = pose([11, 24, 21], [-0.85, 0.1, 0.35], [-0.2, 0, -1], [25, 16, 2]);
/** Cuánto lleva puesta la toalla, y cuánto la levanta para pasarla por encima de la cabeza. */
/** La cabeza, el hocico y las orejas de Puppy, cada uno en medidas de su hueso: [hueso, centro, radios]. Lo que se le echa encima resbala por fuera, también con la oreja al vuelo. */
const CABEZA = [[2, [0, 21, 0], [29.4, 29.4, 29.6]], [2, [0, 15, 19], [18, 15, 25]], [15, [-5.5, -16, -4], [14, 23, 10.5]], [16, [5.5, -16, -4], [14, 23, 10.5]]];
/** Saca `v` (del mundo) de esos bultos, por lo más corto desde su centro. */
function porFuera(huesos, v, aire) {
  for (const [n, [x, y, z], [a, b, c]] of CABEZA) {
    huesos[n].worldToLocal(v); const r = Math.hypot((v.x - x) / a, (v.y - y) / b, (v.z - z) / c) / aire;
    if (r < 1) { const k = 1 / max(r, 0.05); v.set(x + (v.x - x) * k, y + (v.y - y) * k, z + (v.z - z) * k); }
    huesos[n].localToWorld(v);
  }
  return v;
}
const envuelto = (u) => paso(...LA_ECHA, u) * (1 - paso(...LA_QUITA, u)), porArriba = (u) => entre(SECA - 0.9, SECA - 0.1, SECA + 0.4, SECA + 1.1, u) + entre(40, 40.9, 41.5, 42.3, u);
/** Cuánto lleva dentro de la tina, y a cuánto del suelo va por el aire. */
const adentro = (u) => paso(ENTRA + 0.05, ENTRA + 0.85, u) * (1 - paso(SALE_T + 0.05, SALE_T + 0.85, u)), porElAire = (u) => max(sin(PI * tope((u - ENTRA) / 0.9)), sin(PI * tope((u - SALE_T) / 0.9))) ** 1.4;
/** El cepillo, agarrado del mango por arriba: listo (`k` = 0) o con las cerdas en la cabeza de Puppy, dando vueltitas. `CERDAS`: a dónde llegan y hacia dónde empujan. */
const CERDAS = { en: [0, 71, 54], sale: [0.1, 0.9, -0.42], largo: 27, alto: 7 }; // en medidas del guía, que está inclinado
const frotando = (u) => { const [x, y, z] = CERDAS.en, c = [x + 4.5 * sin(u * 6.5), y + 1.4 * cos(u * 6.5), z + 2.6 * cos(u * 6.5)].map((v, i) => v + CERDAS.alto * CERDAS.sale[i]), de = [18 + 2 * sin(u * 6.5), 56 + cos(u * 6.5), 35]; return { de, eje: c.map((v, i) => v - de[i]) }; };
const FROTA = (k, u = 0) => { const { de, eje } = frotando(u), l = Math.hypot(...eje); return puno(tres([26, 37, 24], de, k), tres([-0.1, 0.92, 0.38], eje.map((v) => v / l), k), tres([-1, 0.1, 0.5], [-1, 0.1, 0.15], k), tres([-0.3, 0, -1], [0, -1, -0.1], k), [46, mezcla(20, 36, k), 2]); };
/** La cubeta, entre las dos palmas: enfrente de la panza, o en alto para vaciarla. El aro de las pompas, del mango. */
const CUBETA = (k) => pose([20.6, mezcla(34, 41, k), mezcla(30, 38, k)], [-0.12, 0.15, 1], [-1, 0, 0], [45, mezcla(22, 34, k), 0], 0.2);
/** La toalla, de las dos puntas de arriba: abierta de par en par (`k` = 0) o cerrada sobre el pecho de Puppy; `y`, cuánto la levanta. Nunca la suelta. */
const TOALLA = (k = 0, y = 0, z = 0) => puno([mezcla(31, 9.5, k), mezcla(43, 36, k) + y, mezcla(29, 33, k) + z], tres([1, 0, 0], [0.45, 0, 0.9], k), tres([0, 0.15, 1], [-1, 0.1, 0.3], k), [0, -1, 0.1], [44, 26 + 0.6 * y, 0]);
const DEL_ARO = [-0.28, 0.66, 0.7], AL_SOPLO = puno([19, 33, 34], DEL_ARO, [-0.3, -0.1, 1], [-1, 0, 0], [42, 20, 2]);
const ARRIMA = 0.165, VUELCA = 1;
export const vuelca = (u) => entre(8.4, 9.3, 11, 12, u);
const tina = acto(BANO, {
  sitio(q, u) {
    const a = en('tina', q);
    const k = adentro(u), va = paso(SECA - 2.8, SECA - 0.7, u) * (1 - paso(43, 45.6, u));
    if (q === P) return [mezcla(a[0], DENTRO[0], k), mezcla(a[1], DENTRO[1], k), mezcla(mezcla(a[2], DENTRO[2], k), -1.15, va)];
    // El chiquitín se le acerca con la toalla, y quedan de perfil, uno frente al otro.
    if (q === Q) return [mezcla(a[0], ORILLA_T[0] - 1.72, va), mezcla(a[1], ORILLA_T[1] - 0.22, va), mezcla(a[2], 1.43, va)];
    // El de la camisita se arrima a vaciar la cubeta, y se hace para atrás.
    if (q === K) { const c = 1 - ARRIMA * entre(7, 8.4, 11.6, 13, u); return [TINA[0] + (a[0] - TINA[0]) * c, TINA[1] + (a[1] - TINA[1]) * c, a[2]]; }
    return a;
  },
  cambia: (q, u, d) => (q === P ? { anda: 0, y: PISO + 0.02 + 0.24 * adentro(u) + 1.05 * porElAire(u) } : {}),
  queda: (q, u) => vivo(q, u, q === B ? { manos: [null, AL_SOPLO] } : q === K ? { manos: [CUBETA(0), CUBETA(0)] } : q === Q ? { manos: [TOALLA(), TOALLA()] } : q === G ? { manos: [FROTA(0), null] } : {}),
  hace(q, u) {
    const i = CINCO.indexOf(q), tapa = entre(SACUDE + 0.3 + i * 0.12, SACUDE + 0.9 + i * 0.12, SACUDE + 3.4, SACUDE + 4.4, u), rie = entre(SACUDE + 4, SACUDE + 4.6, SECA, SECA + 1, u), H = { cola: 1, mece: 0.3 * sin(u * 1.1 + i) + 0.4 * rie * sin(u * 9 + i), gira: 0, manos: [null, null] };
    if (q === P) {
      const s = entre(SACUDE, SACUDE + 0.5, SACUDE + 3, SACUDE + 3.6, u), seca = entre(SECA - 0.8, SECA, 41.3, 42.1, u), feliz = entre(5, 6, 18.4, 19.2, u), lado = entre(4.7, 5.4, 5.8, 6.5, u) + entre(18, 18.7, 19, 19.7, u);
      return { cola: 1, prepara: entre(ENTRA - 0.5, ENTRA - 0.1, ENTRA + 0.1, ENTRA + 0.3, u) + entre(SALE_T - 0.5, SALE_T - 0.1, SALE_T + 0.1, SALE_T + 0.3, u), cielo: 0.22 * feliz, duerme: 0.75 * feliz * (0.5 + 0.5 * sin(u * 0.9)) + seca * 0.6 * (0.5 + 0.5 * sin(u * 1.4)), mece: 1.7 * s * sin(u * 23) + 0.6 * seca * sin(u * 8) + 0.35 * feliz * sin(u * 2.2), ladea: 0.24 * s * sin(u * 23 + 0.8), gira: 0.35 * s * sin(u * 23) + 0.25 * feliz * sin(u * 1.1), escucha: [s * (0.5 + 0.5 * sin(u * 23)), s * (0.5 - 0.5 * sin(u * 23))],
        brinca: bota(44.6, 3, u), manos: [0, 1].map((j) => capas([{ ...V.sube, en: [44, 70 + 4 * sin(u * 5 + j * 2), -2] }, 0.85 * feliz * (1 - 0.9 * entre(6.6, 7.6, 12.4, 13.6, u)) * (1 - lado)], [POR_EL_LADO, lado * (1 - s)], [V.alas, s], [ACURRUCA, seca])) };
    }
    if (q === G) { const f = entre(4.4, 5.6, 18, 19.2, u); H.manos = [FROTA(f, u), capas([ESCUDO, tapa], [V.reposa, 0.6 * f], [RIE, 0.8 * rie])]; /* con la de atrás: la otra le tapaba la boca */ H.baja = 0.45 * f; H.dobla = 0.16 * f; H.gira = 0.1 * f + 0.35 * tapa; H.duerme = tapa; }
    if (q === K) { const v = vuelca(u), a = entre(6.2, 7.4, 12, 13.2, u); H.manos = [CUBETA(a), CUBETA(a)]; H.dobla = -0.05 * a; H.cielo = 0.35 * v; H.ladea = 0.1 * v; H.duerme = tapa; H.gira = -0.35 * tapa; }
    // La abre, se la pasa por encima de la cabeza y le seca la espalda, un tirón de cada lado, sin soltar las puntas.
    if (q === Q) { const f = envuelto(u), v = sin(u * 7) * entre(SECA + 1.4, SECA + 2, 39.4, 40.2, u), y = 21 * porArriba(u) + 7 * tapa; H.manos = [0, 1].map((j) => capas([TOALLA(f, y, (j ? 2.6 : -2.6) * v), 1])); H.dobla = 0.1 * max(f, porArriba(u)); H.duerme = tapa; H.gira = -0.4 * tapa - 0.2 * f; H.mece += 0.3 * v; }
    if (q === B) { const f = entre(0.4, 1.2, SACUDE - 0.4, SACUDE + 0.4, u) + entre(30, 31, 45, 46, u), o = sin(u * 0.8); H.manos = [capas([ESCUDO, tapa], [RIE, 0.8 * rie]), AL_SOPLO]; H.prepara = 0.35 * f * (0.5 + 0.5 * o); H.cielo = 0.25 * f; H.duerme = tapa; H.brinca = bota(SACUDE + 5, 2, u); }
    return H;
  },
});

// ── 4. La serenata ──
const CANTA = 50, { fin: FIN, tarde: TARDE } = TOCA;
/** Cuándo entra cada quien: uno por uno, y Puppy nunca. Todo va por golpes, de `GOLPE` segundos. */
const GOLPE = 1.12, ENTRAN = { guia: 2 * GOLPE, camisita: 5 * GOLPE, chiquitin: 8 * GOLPE, peque: 11 * GOLPE, peluche: TARDE }, PULSO = 2 * PI / GOLPE;
/** El baile: dos pasitos a un lado y dos al otro, todos parejos; y de tres en tres golpes, el turno de cada quien: da un paso al frente y los demás lo voltean a ver. `BAILAN`, desde qué golpe; `LUCEN`, de quién es el turno. */
const BAILAN = { guia: 2, camisita: 6, chiquitin: 8, peque: 12, peluche: 99 }, LUCEN = [G, K, Q, B, P], DESDE = 16;
/** Cuánto lleva del turno de `q`: 0, no le toca. */
const luce = (q, u) => { const a = (DESDE + 3 * LUCEN.indexOf(q)) * GOLPE; return entre(a, a + 0.5, a + 2.8 * GOLPE, a + 3.3 * GOLPE, u); };
/** Dónde queda después del golpe `n`: a un lado, al frente (en metros) y cuánto ha girado. */
function pisada(q, n) {
  const i = min(n, 33), t = i - DESDE - 3 * LUCEN.indexOf(q), da = (q === K || q === P) && t >= 0 ? (min(3, t + 1) / 3) * 2 * PI : 0;
  return t >= 0 && t < 3 ? [q === B ? 0.34 * (t - 1) : 0, q === B ? 0 : 0.42, da] : [i < BAILAN[q] ? 0 : [-1, 0, 1, 0][i % 4] * (q === B ? 0.24 : 0.44), 0, da];
}
/** Cuánto toca ya, y el compás. */
export const toca = (q, u) => entre(ENTRAN[q], ENTRAN[q] + 0.8, FIN - 0.4, FIN, u), pulso = (u, k = 1) => sin(u * PULSO * k);
/** El tambor del guía: dónde le cuelga, delante de la panza y por debajo de los puños. La baqueta va del puño al cuero; `k`, cuánto la levanta. */
const TAMBOR = [23, 41], BAQUETA = (k) => { const de = tres([18.4, 42.2, 24.5], [20, 45, 25], k), a = tres([6, 36.4, 39], [11, 49, 42], k); return puno(de, a.map((x, i) => x - de[i]), [-1, 0.2, 0.2], [0, -1, 0], [44, 30, 2]); };
/** La baqueta de la marimba. */
const PALO = (k) => pose([15, 44 + 9 * max(0, k), 38], [-0.25, -0.15 + 0.35 * max(0, k), 1], [0, -1, -0.1], [38, 34, 2]);
/** La maraca, tomada del mango: afuera del hombro, con el morro por encima del puño y lejos de la cara. */
const SE_ABRE = [0.42, 0.86, 0.3], MARACA = (k) => puno([35, 35 + 3.4 * k, 22 + 1.5 * k], [SE_ABRE[0] + 0.1 * k, SE_ABRE[1], SE_ABRE[2] - 0.2 * k], [-0.2, 0, 1], [-1, 0, 0], [46, 22, -2]);
/** El platillo va en la patita, detrás del disco y metida en la correa: de las dos abiertas a las dos juntas. */
const PLATILLO = (k) => ({ en: tres([10.2, 31, 37], [34, 33, 22], k), dedos: tres([0, 0.8, 0.6], [0.1, 0.75, 0.65], k), palma: tres([-1, 0, 0], [-0.75, 0, 0.66], k), polo: [44, 24, -2] });
/** El pandero: una patita lo agarra del aro, delante de la barriga y con el cuero hacia arriba y al frente; la otra le pega con la palma abierta. */
const CUERO = [0, 0.8, 0.6], PANDERO = [puno([16, 32, 31], [0, 0.6, -0.8], CUERO, [-1, 0, 0], [42, 20, 2]), (k) => pose([9.6 + 3 * k, 39.5 + 8 * k, 31 + 4 * k], [-0.6, -0.35 + 0.3 * k, 0.72], [0, -0.8, -0.6], [42, 32, 2], 0.08)];
const serenata = acto(CANTA, {
  sitio: (q) => en('serenata', q),
  // Se mueve solo mientras va en el aire: así ningún pie resbala. El más chico, a lo largo de su marimba.
  cambia(q, u) {
    const g = u / GOLPE, n = floor(g), v = tope((g - n) / 0.44), k = paso(0, 1, v), a = pisada(q, n - 1), b = pisada(q, n), [l, f, da] = a.map((x, i) => mezcla(x, b[i], k)), [x, z, ry] = en('serenata', q), e = q === B ? ry : 0, salta = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) / 4);
    return { anda: 0, x: x + l * cos(e) + f * sin(ry), z: z - l * sin(e) + f * cos(ry), ry: ry + da, y: PISO + 0.02 + min(0.2, 0.42 * salta) * sin(PI * v) };
  },
  queda: (q, u) => { const h = tocando(q, 0, 0); return { ...vivo(q, u), manos: h }; },
  hace(q, u) {
    const k = toca(q, u), i = CINCO.indexOf(q), tarde = entre(TARDE + 0.5, TARDE + 0.9, 42.6, 43.4, u), H = { cola: 1, mece: 0.9 * k * pulso(u, 0.5), gira: 0.18 * k * sin(u * 0.9 + i), cielo: 0.18 * entre(FIN - 0.4, FIN, FIN + 1.4, FIN + 2, u), baja: 0.12 * k * (0.5 + 0.5 * pulso(u)), manos: tocando(q, u, k) }, mio = luce(q, u);
    // Voltea a ver a quien le toca lucirse.
    const mira = (o, m) => { const [x, z, ry] = en('serenata', q), [a, b] = en('serenata', o); H.gira = mezcla(H.gira, tope(corto(atan2(a - x, b - z) - ry), -0.9, 0.9), m); };
    if (q === P) {
      // Con la pata lleva el compás, muy serio; mira a un lado y al otro, cuenta… y entra cuando ya todos acabaron.
      const c = entre(1.5, 2.2, FIN - 0.2, FIN + 0.4, u) * (1 - mio);
      Object.assign(H, { patas: [{ k: 0 }, { rx: -0.32 * max(0, pulso(u)) * c, k: c }], gira: 0.55 * c * sin(u * 0.55) , mece: 0.35 * c * pulso(u, 0.5), cielo: 0, prepara: entre(TARDE - 1, TARDE - 0.3, TARDE - 0.1, TARDE + 0.2, u), brinca: bota(TARDE, 1, u), ladea: 0.12 * entre(41, 41.6, 43.6, 44.4, u) });
      // Su turno: una vuelta entera con los platillos abiertos, muy orgulloso… y se le olvida tocarlos.
      H.cielo = 0.3 * mio;
    } else {
      if (q === G) H.patas = [1, -1].map((l) => ({ rx: 0.7 * max(0, l * pulso(u)), k: mio }));
      mira(P, tarde); H.mece += 0.5 * entre(41.4, 42, 45, 46, u) * sin(u * 9 + i); H.brinca = bota(TARDE + 0.12 + i * 0.04, 1, u) || (q === Q ? bota((DESDE + 6) * GOLPE + 0.6, 4, u) : 0);
    }
    for (const o of LUCEN) if (o !== q) mira(o, luce(o, u));
    return H;
  },
});
/** Las dos patitas con su instrumento; `k`, cuánto toca. Sin tocar también lo tienen en las manos. */
function tocando(q, u, k) {
  const n = pulso(u, 2), mio = luce(q, u), sube = (fase) => mezcla(abs(sin((u * PULSO) / 2 + fase)), abs(sin(u * PULSO * 1.5 + fase)), mio) ** 1.25; // en su turno, redobla
  // Una baqueta cae cuando la otra va arriba; el pandero suena en cada compás.
  if (q === G) return [BAQUETA(k * sube(0)), BAQUETA(k * sube(PI / 2))];
  if (q === K) return [MARACA(k * n * (1 + 0.6 * mio)), MARACA(-k * n * (1 + 0.6 * mio))];
  if (q === Q) return [PANDERO[0], PANDERO[1](mezcla(0.5, sube(0), k))];
  if (q === B) return [PALO(k * n), PALO(-k * n)];
  const c = 1 - paso(TARDE - 0.42, TARDE, u) * (1 - paso(TARDE + 0.16, TARDE + 0.9, u)) + 0.2 * mio; // ¡chas!
  return [PLATILLO(c), PLATILLO(c)];
}

// ── 5. Da la patita ── El de la camisita le enseña a Puppy; el guía y el chiquitín se pasan la pelota detrás, y el más chico mira hasta que ya no aguanta y lo abraza.
/** La pelota: cuánto dura una ida y vuelta, y de qué segundo a cuál va por el aire, de ida y de regreso. */
const PASE = 5.4, VA = [1.2, 2.4], VIENE = [3.8, 5], LECCION = 48.6;
/** Las tres pruebas: pone la barbilla, da las dos y, ¡ahora sí!, da una. Después, el abrazo. */
const BARBILLA = [4.4, 5.6, 8.2, 9.2], LAS_DOS = [12, 13, 15.6, 16.6], UNA = [19.4, 20.8, 25, 26], ABRAZO = [30.6, 32, 41, 42.4];
/** La palma que pide, abierta y hacia arriba; la misma, debajo de la barbilla; y la patita de Puppy, que se posa encima. El de la camisita usa la del lado de la cámara, y Puppy la de enfrente. */
const PIDE = pose([9, 27, 36], [-0.05, 0.06, 1], [0, 1, 0], [40, 14, 4], 0.04), EN_LA_PALMA = pose([2.5, 24, 41], [0, 0.1, 1], [0, 1, 0], [38, 10, 6], 0.12), SE_LA_DA = pose([12, 47.5, 38], [-0.08, -0.1, 1], [0, -1, 0.05], [38, 34, 4]);
/** El abrazo, de frente y con la cara volteada a la cámara: una patita por delante y la otra por la espalda. */
const POR_DELANTE = pose([4, 38, 35], [-0.35, 0.25, 0.9], [-0.75, 0, 0.65], [40, 26, 8], 0.1), POR_LA_ESPALDA = pose([32, 40, 30], [0.5, 0.1, 0.85], [-0.8, 0, 0.6], [44, 28, 0], 0.1);
/** Se dan la patita: las dos suben y bajan juntas. */
const sacudida = (p, n, u) => ({ ...p, en: [p.en[0], p.en[1] + n * sin((u - 21) * 7), p.en[2]] });
const abrazados = (u) => entre(...ABRAZO, u);
const patita = acto(LECCION, {
  sitio(q, u) {
    const [x, z, ry] = en('patita', q), [xp, zp] = en('patita', P);
    if (q === B) { const k = paso(28.6, 30.6, u) * (1 - paso(43, 45.6, u)); return [mezcla(x, xp + 1.26, k), mezcla(z, zp + 0.1, k), mezcla(ry, -1.3, k)]; }
    if (q === P) return [x, z, mezcla(ry, 1.1, paso(28, 29.8, u) * (1 - paso(43, 44.8, u)))];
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
      return { ...H, baja: 0.3 * pide, dobla: 0.1 * pide, gira: 0.42 * no * sin(u * 8), mece: H.mece + 0.5 * (no + rie) * sin(u * 8.6), cielo: 0.2 * feliz, brinca: bota(26.2, 4, u),
        manos: [capas([sacudida(PIDE, 3.4 * si, u), pide * (1 - a)], [EN_LA_PALMA, pide * a], [V.sube, feliz], [RIE, rie]), capas([PIDE, d], [V.reposa, 0.7 * max(0, pide - d)], [V.sube, feliz], [RIE, rie])] };
    }
    if (q === P) {
      const duda = entre(2.6, 3.4, 4.2, 4.8, u) + entre(10.4, 11.2, 12, 12.6, u) + entre(17.8, 18.6, 19.4, 20, u), feliz = entre(26, 26.6, 28, 28.6, u), cola = 0.4 * (a + d + si) * (1 - paso(0.1, 0.6, max(d, si))) + 0.5 * k;
      return { ...H, ladea: 0.24 * duda * (u > 10 && u < 13 ? -1 : 1), baja: 0.85 * a, dobla: 0.1 * a, prepara: 0.35 * a, gira: -0.7 * k, mece: H.mece * (1 - max(d, si)) + cola * sin(u * 1.8), cielo: 0.2 * si, brinca: bota(26.4, 3, u), duerme: 0.8 * k * paso(35, 36.5, u), escucha: [duda, 0],
        manos: [capas([SE_LA_DA, d], [ARRIBA(q), feliz], [POR_DELANTE, k]), capas([sacudida(SE_LA_DA, 4.7 * si, u), max(d, si)], [ARRIBA(q), feliz], [POR_LA_ESPALDA, k])] };
    }
    // El más chico: mira, brinca del gusto, corre y lo abraza. No lo suelta.
    const mira = 1 - paso(27.6, 28.4, u), gusto = entre(20.6, 21.2, 27.4, 28, u), cerca = paso(29.4, 30.6, u) * (1 - paso(42, 43, u));
    return { ...H, gira: -0.2 * mira + 0.8 * cerca, mece: H.mece + 0.5 * k * sin(u * 1.8), duerme: k * paso(32.6, 33.6, u), brinca: bota(26.2, 2, u), cielo: 0.1 * k,
      manos: [capas([V.junta, 0.8 * mira * (1 - gusto)], [aplaude(q, u), gusto * mira], [POR_LA_ESPALDA, k]), capas([V.junta, 0.8 * mira * (1 - gusto)], [aplaude(q, u), gusto * mira], [POR_DELANTE, k])] };
  },
});

// ── 6. El arrullo ── Puppy se cae del sueño: el chiquitín le presta su bufanda, el guía lo carga y todos callados. El más chico también se duerme, recostado en la pierna del guía.
const DUERME = 101, CARGA = [12.2, 14.2], BAJA = [86, 88], SE_SIENTA = [19.4, 20.6, 84, 85.2], PRESTA = [4.3, 9.3], DEVUELVE = [90.6, 95.6];
/** Cuánto lo lleva ya en brazos; y de quién es la bufanda: 0, del chiquitín; 1, la tiene puesta Puppy. */
const enBrazos = (u) => paso(...CARGA, u) * (1 - paso(...BAJA, u)), prestada = (u) => tope((u - PRESTA[0]) / (PRESTA[1] - PRESTA[0])) - tope((u - DEVUELVE[0]) / (DEVUELVE[1] - DEVUELVE[0]));
/** Los brazos del guía: lo toma de los costados (`k` = 0) y lo acuna (`k` = 1), con un brazo por debajo de la espalda y el otro por debajo de las piernas; las dos manos asoman por enfrente. */
const COSTADOS = pose([17, 25, 38], [-0.25, 0.1, 0.95], [-1, 0, -0.2], [42, 20, 2], 0.12, 1.3), DEBAJO = [pose([21, 15, 39], [-0.3, 0.5, 0.8], [-0.1, 0.8, -0.6], [44, 12, 6], 0.35, 1.75), pose([6, 18, 39], [-0.3, 0.5, 0.8], [-0.1, 0.8, -0.6], [46, 22, 14], 0.35, 1.75)];
const acuna = (i, k) => posa(COSTADOS, DEBAJO[i], k);
/**
 * El viaje de la bufanda, cada 0.08, en medidas del chiquitín: la mano (a cada lado, alto y al frente), el medio de la vuelta (alto y al frente), cuánto se abre a cada lado, y qué parte cuelga de cada mano.
 * La sueltan, la abren casi entera, más ancha que la cabeza con todo y orejas, y la suben por detrás; pasa por arriba, viaja, baja por detrás de la de Puppy y ahí se cierra.
 */
const VIAJE_B = [
  [17, 46, 29, 45, -19, 20, 0.17], [31, 49, 23, 51, -36, 38, 0.1], [40, 57, 8, 78, -46, 44, 0.05], [42, 59, 4, 110, -32, 44, 0.05], [41, 56, 13, 119, 2, 43, 0.06], [34, 51, 26, 114, 38, 42, 0.06],
  [29, 48, 31, 105, 72, 42, 0.05], [28, 47, 32, 91, 98, 43, 0.03], [26, 45, 33, 65, 106, 43, 0.03], [22, 42, 34, 43, 98, 32, 0.08], [15, 39, 36, 39, 88, 17, 0.17],
];
/** Ese renglón en `k`: pasa por todos sin frenar en ninguno. */
const viajeB = (k) => { const t = tope((k - 0.1) / 0.8) * 10, i = min(9, floor(t)), w = t - i, [a, b, c, d] = [-1, 0, 1, 2].map((n) => VIAJE_B[tope(i + n, 0, 10)]); return b.map((q, n) => q + (w * (c[n] - a[n] + w * (2 * a[n] - 5 * q + 4 * c[n] - d[n] + w * (3 * (q - c[n]) + d[n] - a[n])))) / 2); };
const PONE_BUFANDA = (k) => { const [x, y, z] = viajeB(k); return pose([x, y, z], [-0.35, 0.35, 0.85], [-0.9, 0, -0.35], [44, y - 18, 2]); };
const pecho = new T.Vector3(), ejeY = new T.Vector3(), rumbo = new T.Euler(0, 0, 0, 'YXZ'), giroG = new T.Quaternion();
/** En brazos del guía: acostado de lado a lado, con la cabeza en su brazo y la cara hacia donde el guía mira. Va pegado a su cuerpo, así que se mece con él. */
function enSuPecho(p, guia, k) {
  if (!guia || !k) return {};
  guia.obj.updateMatrixWorld(true);
  const ry = guia.obj.rotation.y, rz = -(PI / 2 - 0.26) * k, rx = -0.4 * k, l = L.peluche;
  guia.huesos[1].localToWorld(pecho.set(-6, 22, 34.5));
  ejeY.set(0, 1, 0).applyEuler(rumbo.set(rx, ry, rz));
  const c = paso(0, 1, k), y = [pecho.x - ejeY.x * 0.43 * l, pecho.y - ejeY.y * 0.43 * l, pecho.z - ejeY.z * 0.43 * l];
  for (let i = 0; i < 3; i++) p[i] += (y[i] - p[i]) * c;
  p[3] += corto(ry - p[3]) * c;
  return { rx, rz, enBrazos: c };
}
const SHH = pose([-1, 40, 38], [-0.12, 0.98, 0.1], [-0.98, -0.12, -0.15], [38, 22, 10], 0.12);
const arrullo = acto(DUERME, {
  sitio(q, u) {
    const [x, z, ry] = en('arrullo', q), [xg, zg] = en('arrullo', G);
    // El chiquitín se arrima a ponérsela, y luego les deja lugar; el más chico se va a recostar.
    if (q === Q) { const k = paso(1.2, 4, u) * (1 - paso(9.7, 12.6, u)) + paso(87.4, 90.2, u) * (1 - paso(96, 98.9, u)); return [mezcla(x, -34.5, k), mezcla(z, 105.36, k), mezcla(ry, -1.52, k)]; }
    if (q === P) return [x, z, mezcla(ry, 1.35, paso(2.2, 3.8, u) * (1 - paso(9.8, 11.4, u)) + paso(88.6, 90, u) * (1 - paso(96, 97.4, u)))];
    if (q === B) { const k = paso(16, 18.8, u) * (1 - paso(85.6, 88, u)); return [mezcla(x, xg + 1.64, k), mezcla(z, zg + 0.24, k), mezcla(ry, -0.22, k)]; }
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
      const s = 1 - paso(CARGA[0], CARGA[0] + 0.6, u), n = max(0, sin(u * 1.35)) ** 2 * s * paso(0, 1, u), despierta = entre(88, 88.7, 89.8, 90.6, u), recogidas = entre(CARGA[0] - 0.4, CARGA[0] + 0.5, 87.4, 88.4, u);
      return { ...H, cola: k ? 0.15 : 1, baja: 0.55 * n + 0.1 * k, duerme: min(1, max(n * 1.3, 0.35 * s, entre(CARGA[0], CARGA[0] + 1.6, 83, 84.6, u))) * (u > 88 ? 0 : 1), mece: H.mece * (1 - k) + 0.5 * n * sin(u * 0.7), ladea: 0.12 * n + 0.05 * k * sin(u * 0.7), brinca: bota(98.3, 2, u), sienta: 0.35 * k,
        manos: [capas([V.panza, recogidas], [ARRIBA(q), 0.9 * despierta]), capas([POR_EL_LADO, entre(0.7, 1.4, 4, 4.8, u) * (1 - entre(1.4, 2, 3.3, 4, u))], [pose([42.5, 74, 17], [-0.6, 0.7, 0.1], [-0.5, 0, -1], [50, 50, 4]), entre(1.4, 2, 3.3, 4, u)], [V.panza, recogidas], [ARRIBA(q), 0.9 * despierta])] };
    }
    if (q === G) {
      const carga = entre(CARGA[0] - 1, CARGA[0], CARGA[1] - 0.6, CARGA[1] + 0.8, u) + entre(BAJA[0] - 0.8, BAJA[0] + 0.6, BAJA[1], BAJA[1] + 1, u), m = entre(CARGA[0] - 1.2, CARGA[0] + 0.2, BAJA[1], BAJA[1] + 1.2, u), canta = k * (0.5 + 0.5 * sin(u * 0.33));
      return { ...H, baja: 0.55 * carga + 0.22 * k, prepara: 0.8 * carga, mece: H.mece * (1 - k) + 0.75 * k * sin(u * 0.9), gira: 0.12 * k, ladea: 0.05 * k * sin(u * 0.9), duerme: 0.55 * canta, dobla: 0.12 * carga, manos: [0, 1].map((j) => capas([acuna(j, paso(0.25, 0.9, k)), m])) };
    }
    if (q === Q) {
      // Ya sin bufanda, los acompaña con las patitas en la panza, meciéndose al mismo compás.
      const b = prestada(u), va = u < 50 ? entre(PRESTA[0] - 0.7, PRESTA[0], PRESTA[1], PRESTA[1] + 0.7, u) : entre(DEVUELVE[0] - 0.7, DEVUELVE[0], DEVUELVE[1], DEVUELVE[1] + 0.7, u), quieto = entre(11.4, 12.6, 86.6, 88, u), m = capas([PONE_BUFANDA(b), va], [V.panza, quieto]);
      return { ...H, mece: H.mece * (1 - quieto) + 0.6 * quieto * sin(u * 0.9), gira: 0.1 * k, ladea: 0.06 * quieto * sin(u * 0.9), duerme: 0.5 * quieto * (0.5 + 0.5 * sin(u * 0.33 + 1)), cielo: 0.15 * va, manos: [m, m], brinca: bota(98.4, 2, u) };
    }
    if (q === K) {
      // Vigila que nadie haga ruido: ¡shh!, a un lado y al otro, con los dedos hasta la barbilla: la boca se le ve.
      const c = calla(21) + calla(43) + calla(66), v = entre(30, 31, 39, 40, u) + entre(54, 55, 63, 64, u);
      return { ...H, gira: -0.75 * c + 0.1 * v, baja: 0.15 * c + 0.25 * v, prepara: 0.12 * c, manos: [capas([V.panza, 0.8 * k * (1 - v)], [V.junta, v]), capas([SHH, c], [V.junta, v])], brinca: bota(98.2, 2, u) };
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
const M = new T.Matrix4(), A = new T.Vector3(), E = new T.Vector3(), W = new T.Vector3(), O = new T.Quaternion(), O2 = new T.Quaternion(), DE_LADO = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0.35), R = new T.Euler(), NADA = new T.Matrix4().makeScale(0, 0, 0);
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
function gotas(o, i0, n, u, t0, de, { abre = 1.2, sube = 1.6, r = 0.07, dura = 0.9, seguido = 0, cae = 0.5, largo = 1.25 } = {}) {
  for (let i = 0; i < n; i++) {
    const w = u - t0 - (i / n) * seguido, v = w / dura, a = i * 2.4, s = 0.5 + 0.5 * sin(i * 7.7);
    if (v <= 0 || v >= 1) { o.setMatrixAt(i0 + i, NADA); continue; }
    const k = r * (0.6 + 0.7 * s) * (1 - v * 0.5);
    o.setMatrixAt(i0 + i, M.makeScale(k, k * largo, k).setPosition(de[0] + sin(a) * abre * (0.4 + 0.6 * s) * v, de[1] + sube * (0.6 + 0.6 * s) * 4 * v * (1 - v) * 0.6 - cae * v * v, de[2] + cos(a) * abre * (0.4 + 0.6 * s) * v));
  }
}
/** Un ancla en esa patita: lo que se le cuelga queda a plomo en la postura `toma`, en medidas de oso. */
const mano = (s, i, toma) => { const g = new T.Group(); s.da(i, g, toma); return g; };
/** Lo mismo, pero acostado en la mano: con los ejes de la patita (Y, hacia los dedos; Z, hacia la palma). */
const enMano = (s, i, toma) => { const g = mano(s, i, toma), l = i ? 1 : -1, { dedos: [x, y, z], palma: [a, b, c] } = toma, Y = new T.Vector3(x * l, y, z).normalize(), Z = new T.Vector3(a * l, b, c); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); g.quaternion.setFromRotationMatrix(M.makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z)); return g; };
/** Y a lo largo de lo que agarra: el eje `de` de la pieza va hacia `a`, dicho para la derecha. */
const aLoLargo = (s, i, toma, de, [x, y, z]) => { const g = mano(s, i, toma); g.quaternion.setFromUnitVectors(E.set(...de), A.set(i ? x : -x, y, z).normalize()); return g; };
const donde = (o) => { o.updateWorldMatrix(true, false); return o.matrixWorld; };
const ahi = (v, o) => v.setFromMatrixPosition(donde(o));
const subidas = (...l) => { for (const o of l) o.instanceMatrix.needsUpdate = true; }, mide = (o, k) => o.scale.setScalar(max(0.001, k));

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
    // En Navidad ya trae puesta una: la que presta es esa, del mismo color, y la de la ropa se guarda mientras tanto (si no, llevaba dos).
    const hace = (t) => [pieza((m) => C.bufanda(m, t)), copias(pieza(C.fleco), 2), pieza((m) => C.nudo(m, t))], dos = [hace(), hace(['#2f8f5b', '#fff1dc', '#2f8f5b', '#fff1dc'])], que = dos.flat(), V3 = () => new T.Vector3(), [hi, hd, medio, lado, alza, atras, baja, M0, W] = Array.from({ length: 9 }, V3), G4 = new T.Quaternion(), PARTES = 40, LARGO = new Float32Array(PARTES + 1);
    let suya, manos = null;
    que.forEach((o) => o.traverse((x) => { x.frustumCulled = false; }));
    /** Anudada al cuello de `s`: `e`, para qué lado empieza a dar la vuelta. */
    const anudada = (s, e, t, v) => {
      if (t < 0.17 || t > 0.83) { const n = t < 0.5 ? 0 : 1, c = 1 - (n ? 1 - t : t) / 0.17; v.set(e * (n ? 5.4 : -3.6) * (0.5 + 0.7 * c), 28 - (n ? 25 : 20) * c, 21.5 + 2.4 * sin(PI * min(1, c * 0.8)) - 1.2 * c); }
      else { const a = ((t - 0.17) / 0.66) * 2 * PI; v.set(sin(a) * 18.8 * e, 31 - 1.8 * cos(a) + 1, 1 + cos(a) * 18.4 + 2 * max(0, cos(a)) ** 8); }
      return s.huesos[1].localToWorld(v);
    };
    return { que, deja() { suya?.traverse((x) => x.layers.set(1)); }, mueve(u, { quien, hay }) {
      const b = u < 0 || u > DUERME ? 0 : prestada(u), de = quien(Q), a = quien(P), l = mezcla(L[Q], L[P], paso(0.3, 0.7, b)) / 100, suelta = paso(0, 0.13, b), ata = paso(0.87, 1, b), en1 = b < 0.5 ? de : a;
      let malla;
      suya = de.obj.children.find((x) => x.visible && x.userData.prenda === 'bufanda');
      if (suya) { hay = 1; suya.traverse((x) => x.layers.disableAll()); }
      const [o, puntas, nudo] = dos[suya ? 1 : 0]; for (const x of que) x.visible = false; o.visible = puntas.visible = true; o.traverse((x) => { if (x.isMesh) malla = x; });
      de.obj.updateMatrixWorld(true); a.obj.updateMatrixWorld(true);
      manos ??= [0, 1].map((i) => mano(de, i, PONE_BUFANDA(0.5)));
      ahi(hi, manos[0]); ahi(hd, manos[1]);
      de.huesos[1].getWorldQuaternion(G4); lado.set(1, 0, 0).applyQuaternion(G4); if (medio.subVectors(hd, hi).dot(lado) < 0) { medio.copy(hi); hi.copy(hd); hd.copy(medio); }
      // De mano a mano, por detrás y por encima de las cabezas: `cuelga`, lo que sobra en cada mano. Va repartida por lo largo, para que las franjas no se estiren en un solo lugar.
      medio.addVectors(hi, hd).multiplyScalar(0.5);
      const [, , , alto, frente, abre, cuelga] = viajeB(b);
      de.obj.localToWorld(M0.set(0, alto, frente)).sub(medio);
      baja.subVectors(hd, hi); const ancho = baja.length() / 2; baja.normalize();
      const vuelta1 = (w, v) => { const c = cos(PI * w), n = Math.abs(c); return v.copy(medio).addScaledVector(M0, sin(PI * w) ** 0.8).addScaledVector(baja, -Math.sign(c) * (n ** 0.7 * abre * L[Q] / 100 - n ** 20 * (abre * L[Q] / 100 - ancho))); };
      for (let i = 0; i <= PARTES; i++) { vuelta1(i / PARTES, W); LARGO[i] = i ? LARGO[i - 1] + W.distanceTo(atras) : 0; atras.copy(W); }
      const enManos = (t, v) => {
        if (t < cuelga || t > 1 - cuelga) { const n = t < 0.5 ? 0 : 1, c = 1 - (n ? 1 - t : t) / cuelga; v.copy(n ? hd : hi); v.y -= (n ? 148 : 118) * cuelga * l * c; return v; }
        const d = ((t - cuelga) / (1 - 2 * cuelga)) * LARGO[PARTES]; let i = 1; while (i < PARTES && LARGO[i] < d) i++;
        return vuelta1((i - 1 + tope((d - LARGO[i - 1]) / (LARGO[i] - LARGO[i - 1]))) / PARTES, v);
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
        ahi(A, puesto[i][0]).add(ahi(E, puesto[i][1])).multiplyScalar(0.5); A.y -= 0.12 * MIDE(q);
        A.lerp(E.set(x, PISO + C.BARCO.agua + 0.018 * sin(ola * 2.3), z), n); A.y += 0.5 * sin(PI * n);
        O.setFromEuler(R.set(0.05 * n * sin(ola * 1.9), atan2(z - b, a - x) + 0.12 * n * sin(ola * 0.7), n * (0.06 * sin(ola * 2.1) + 0.3 * choca * sin(u * 14)), 'YXZ'));
        // De sombrero, entre las orejas. Al quitárselo cae hacia el frente, por fuera de la cara; al ponérselo sube más alto que él y le cae encima.
        if (c > 0) { const al = L[q] * sin(PI * c), sube = w > SE_LO_PONE, f = quien(q).obj.rotation.y; A.lerp(h.localToWorld(E.set(0, C.BARCO.gorro - (HOCICO[q] ? 5 : 0), 0)), c); A.y += (sube ? 0.62 : 0.1) * al; A.x += sin(f) * (sube ? 0.3 : 0.4) * al; A.z += cos(f) * (sube ? 0.3 : 0.4) * al; O.slerp(h.getWorldQuaternion(O2).multiply(DE_LADO), c); }
        M.compose(A, O, E.setScalar(s));
        cascos.setMatrixAt(i, M); velas.setMatrixAt(i, M);
      });
      const [x, z] = en('flota', P), k = 0.62;
      gotas(agua, 0, 26, u, MOJA, [mezcla(FUENTE[0], x, k), PISO + 1, mezcla(FUENTE[1], z, k)], { abre: 1.3, sube: 2.1, r: 0.085, dura: 1.1 });
      subidas(cascos, velas, agua);
    } };
  },
  rayuela() {
    const suelo = C.rayuela(pieza);
    return { que: [suelo], mueve(_u, { hay }) { suelo.userData.pinta?.(hay); } };
  },
  tina() {
    const t = pieza(C.tina), gorro = pieza(C.espumita), toalla = pieza(C.toalla), cubeta = pieza(C.cubeta), cepillo = pieza(C.cepillo), aro = pieza(C.pompero), boca = new T.Group(), pompas = C.pompas(), agua = copias(pieza(C.gota), 63), HI = new T.Vector3(), HD = new T.Vector3(), ANTE = new T.Vector3();
    let puesto = null;
    let tela; toalla.traverse((o) => { if (o.isMesh) tela ??= o; }); tela.frustumCulled = false;
    return { que: [t, gorro, toalla, cubeta, cepillo, aro, pompas, agua], mueve(u, { quien, hay }) {
      t.position.set(TINA[0], PISO + 0.02, TINA[1]); mide(t, hay);
      puesto ??= (() => {
        const delCepillo = mano(quien(G), 0, FROTA(1)), delAro = aLoLargo(quien(B), 1, AL_SOPLO, [0, 1, 0], DEL_ARO), sobre = new T.Group(), Z = new T.Vector3(...frotando(0).eje).normalize(), Y = new T.Vector3(...CERDAS.sale); Z.x *= -1; Y.x *= -1;
        // El mango, a lo largo del puño; las cerdas, hacia la cabeza.
        Y.addScaledVector(Z, -Y.dot(Z)).normalize(); delCepillo.quaternion.setFromRotationMatrix(M.makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z)); cepillo.position.z = CERDAS.largo - 19; delCepillo.add(cepillo);
        boca.position.y = 15.4; aro.add(boca); delAro.add(aro); sobre.position.y = -49; sobre.add(gorro); quien(P).huesos[2].add(sobre);
        return { [K]: [0, 1].map((i) => mano(quien(K), i, CUBETA(0))), [Q]: [0, 1].map((i) => mano(quien(Q), i, TOALLA())) };
      })();
      // Un gorrito de espuma, desde que el guía frota hasta que se sacude.
      mide(gorro, hay * paso(5, 9, u) * (1 - paso(SACUDE + 0.4, SACUDE + 2, u)));
      for (const o of [cepillo, aro]) mide(o, hay);
      // La cubeta, entre las dos patitas de quien la lleva; se vuelca hacia la tina, y el agua sale por su orilla.
      const s = quien(K), v = vuelca(u), l = s.alto / 100;
      ahi(A, puesto[K][0]).add(ahi(E, puesto[K][1])).multiplyScalar(0.5);
      cubeta.position.copy(A); cubeta.rotation.set(VUELCA * v, s.obj.rotation.y, 0, 'YXZ'); mide(cubeta, l * hay); cubeta.updateMatrixWorld(true);
      cubeta.localToWorld(A.set(0, 12, 13));
      gotas(agua, 0, 36, u, 9, [A.x, A.y, A.z], { abre: 0.15, sube: 0.03, r: 0.1, dura: 0.42, seguido: 2, cae: 0.85, largo: 2.6 });
      // Lo que le queda adentro.
      const { lleno, vacio, r: [r0, r1] } = C.CUBETA, n = paso(8.9, 11, u) * (1 - paso(24, 27, u)), re = mezcla(r0, r1, n);
      agua.setMatrixAt(62, M.compose(cubeta.localToWorld(A.set(0, mezcla(lleno, vacio, n), 0)), cubeta.quaternion, E.set(re, 0.8, re).multiplyScalar(max(0.001, l * hay))));
      gotas(agua, 36, 26, u, SACUDE + 0.3, [TINA[0], PISO + 1.7, TINA[1]], { abre: 2.6, sube: 1.5, r: 0.075, dura: 1, seguido: 2.6 });
      // La toalla, colgada de los dos puños del chiquitín: el medio pasa por encima de la cabeza de Puppy y le cae por la espalda, y las puntas se quedan en sus manos.
      toalla.visible = hay > 0.01;
      const c = quien(Q), p = quien(P), ec = c.alto / 100, pc = c.obj.position, pp = p.obj.position, frente = atan2(pc.x - pp.x, pc.z - pp.z) - p.obj.rotation.y, va = envuelto(u), tira = 0.035 * sin(u * 7) * entre(SECA + 1.4, SECA + 2, 39.4, 40.2, u);
      p.obj.updateMatrixWorld(true); ahi(HI, puesto[Q][0]); ahi(HD, puesto[Q][1]); ANTE.set(sin(c.obj.rotation.y), 0, cos(c.obj.rotation.y));
      // Primero sube recogida, luego pasa por encima y al final cae alrededor: el hocico y las orejas de Puppy nunca la cruzan.
      const alza = paso(0, 0.36, va) * (1 - paso(0.56, 1, va)), pasa = paso(0.28, 0.66, va), vuela = paso(0.2, 0.5, va) * (1 - paso(0.56, 0.9, va)), arriba = pp.y + p.alto * 1.16;
      C.tiende(tela, (x, y, q) => {
        const d = abs(2 * x - 1), h = 1 - paso(0.82, 1, d) * (1 - va * paso(0.06, 0.4, y)), s = h * vuela, cae = (46 - 6 * va * h) * (1 - 0.6 * alza * h) * y * hay * ec;
        q.copy(HI).lerp(HD, mezcla(-0.03, 1.03, x)); q.y += (1.6 - 3 * (1 - d * d)) * ec; q.addScaledVector(ANTE, ec * (0.6 + 2.2 * y) * sin(x * 22) * (1 - va * h));
        if (va && h) {
          // Pegada al cuello, y de ahí para abajo en pliegues; por delante, una orilla cruza sobre la otra.
          const cruza = 0.5 - 0.85 * paso(0.1, 0.55, y), a = frente + cruza + (x + tira) * (2 * PI - 2 * cruza), r = mezcla(24, 28, paso(0, 0.2, y)) + 2.8 * cos(a) ** 2 + 2.4 * paso(0.7, 1, x) * y + 2.7 * paso(0.06, 0.5, y) * (1 + sin(x * 44)) ** 1.5 * 0.8;
          p.huesos[1].localToWorld(W.set(sin(a) * r, 35.5 - 6 * paso(0, 0.24, y), cos(a) * r * 0.96));
          q.lerp(W, pasa * h); q.y = mezcla(q.y, arriba, alza * h);
        }
        q.y -= cae * (1 - 0.85 * s); q.addScaledVector(ANTE, cae * 0.85 * s);
        if (va) q.copy(porFuera(p.huesos, W.copy(q), 1 + 0.1 * sin(PI * va)).lerp(q, paso(0.94, 1, d)));
      }, 0.05 * hay);
      const rb = quien(B).obj.rotation.y; boca.updateWorldMatrix(true, false); pompas.userData.mueve(u, boca.matrixWorld, hay, [0.34 * sin(rb), 0.34 * cos(rb)]);
      subidas(agua);
    } };
  },
  serenata() {
    const tambor = C.tambor(...TAMBOR), marimba = pieza(C.marimba), palos = copias(pieza(C.baqueta), 4), maracas = copias(pieza(C.maraca), 2, C.MARACAS), pandero = pieza(C.pandero), platillos = copias(pieza(C.platillo), 2), LOS_DOS = [0, 1];
    let puesto = null;
    return { que: [tambor, marimba, palos, maracas, pandero, platillos], mueve(_u, { quien, hay }) {
      puesto ??= (() => {
        quien(G).huesos[1].add(tambor); tambor.position.y = -12;
        const m = { palos: [...LOS_DOS.map((i) => aLoLargo(quien(G), i, BAQUETA(0), [0, 0, 1], [-12.4, -5.8, 14.5])), ...LOS_DOS.map((i) => mano(quien(B), i, PALO(0)))], maracas: LOS_DOS.map((i) => aLoLargo(quien(K), i, MARACA(0), [0, 1, 0], SE_ABRE)), platillos: LOS_DOS.map((i) => enMano(quien(P), i, PLATILLO(0))), pandero: mano(quien(Q), 0, PANDERO[0]) };
        // El origen del pandero es la orilla que agarra: de ahí, el aro va hacia el otro lado.
        m.pandero.quaternion.setFromRotationMatrix(M.makeBasis(A.set(0, -CUERO[2], CUERO[1]), E.set(1, 0, 0), new T.Vector3(...CUERO))); m.pandero.add(pandero); return m;
      })();
      mide(tambor, hay); mide(pandero, hay);
      const [x, z, ry] = en('serenata', B), l = L.peque / 100;
      marimba.position.set(x + sin(ry) * 1.02, PISO + 0.02, z + cos(ry) * 1.02); marimba.rotation.y = ry; mide(marimba, l * hay);
      for (const [o, k] of [[palos, 'palos'], [maracas, 'maracas'], [platillos, 'platillos']]) { puesto[k].forEach((g, i) => o.setMatrixAt(i, M.copy(donde(g)).scale(E.setScalar(max(0.001, hay))))); subidas(o); }
    } };
  },
});

// ── El pueblo, mientras tanto ──
export { guiones } from './plaza-vecinos.js';
