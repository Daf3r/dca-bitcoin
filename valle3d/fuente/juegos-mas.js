// (767) Más juegos del prado: la carrera, las escondidas, el avioncito y las bandejas. Todos empiezan y acaban en la misma ronda (juegos-base.js: `FILA`), así que uno puede seguir a otro sin que nadie se vaya. Cada uno es un libreto: por dónde va
// cada quien, y una lista de lo que hacen su cuerpo y sus manos. No se dibuja nada.
import { actua, ALCANZA, APLAUDE, CINCO, corto, enVuelta, FILA, juego, L, METRO, pasos, TAPA, respira, tramo, VUELTA } from './juegos-base.js';
import { TOMA as V } from './gestos.js';
import { entre } from './tres-lugares.js';
import { mezcla, paso } from './util.js';

const { cos, PI, sin } = Math, D = PI / 2;

// ── La carrera ── De una punta del prado a la otra. El más chico y Puppy salen adelante, y los grandes les van pisando los talones: siempre gana él.
const YA = 10, LLEGA = 19.6;
const corren = (i) => [[V.sube, YA - 2.4, YA - 0.2, i % 2 ? 0 : 0.7, 1], ['prepara', YA - 1.6, YA + 0.3, 0.7], [ALCANZA, YA - 1.4, YA + 0.5, 0.5]], festeja = (i) => [['brinca', LLEGA + 0.6 + 0.2 * i, 3], [APLAUDE, LLEGA + 0.4, LLEGA + 6, 1], ['baila', LLEGA + 0.4, LLEGA + 6]];
export const carrera = juego(40, {
  peluche: { anda: [[4.2, 6.4, [-4, 107.9]], [YA, LLEGA - 0.3, [4, 108.1], [12.6, 107.2]], [28.2, 38.4, [8.6, 107.8], [0, 107.4], [-5, 105.38]]], mira: [[6.2, D], [LLEGA + 0.3, 0.7]], hace: [...corren(1), [V.sube, LLEGA + 0.4, LLEGA + 6], ['brinca', LLEGA + 0.8, 5], ['gira', LLEGA + 1, LLEGA + 5, -0.4]] },
  peque: { anda: [[0.6, 3, [-0.9, 105.6]], [YA, LLEGA - 0.6, [5, 105], [15.2, 104.8]], [30.6, 39.2, [9, 106.2], [2, 106], [-1.29, 103.13]]], mira: [[3.2, D], [LLEGA, 0]], hace: [...corren(2), [V.sube, 13, 28], ['brinca', LLEGA + 0.1, 7], ['cielo', LLEGA, LLEGA + 7, 0.25], ['baila', LLEGA, 28]] },
  camisita: { anda: [[0.3, 3.4, [-5.8, 102.5]], [YA + 0.4, LLEGA + 0.4, [2, 102.5], [12.4, 102.6]], [24.4, 34, [4, 102.7], [-3.49, 103.82]]], mira: [[4, D], [LLEGA + 0.6, 0.8]], hace: [...corren(3), ...festeja(1)] },
  guia: { anda: [[4, 9.4, [-1.2, 103], [-4.2, 105.1], [-7.4, 105.3]], [YA + 0.5, LLEGA + 0.5, [2, 105.1], [10.6, 105]], [29, 36.8, [6.4, 105.6], [3, 104.8], [1.29, 102.74]]], mira: [[9, D], [LLEGA + 0.7, D * 0.9], [LLEGA + 5, 0.4]], hace: [...corren(4), [V.panza, LLEGA + 1, LLEGA + 3.6], ['baja', LLEGA + 1, LLEGA + 3.6, 0.25], [APLAUDE, LLEGA + 3.8, LLEGA + 8]] },
  chiquitin: { anda: [[0.4, 6.4, [2.4, 106.6], [-1.6, 108], [-8.8, 107.6]], [YA + 0.3, LLEGA + 0.6, [2, 107.6], [8.6, 107.6]], [26.8, 33.4, [8, 106.4], [4.06, 102.6]]], mira: [[6.8, D], [LLEGA + 0.8, 1.2]], hace: [...corren(5), ...festeja(2)] },
});

// ── Las escondidas ── Cuenta el de la camisita. El guía cree que parece un árbol, el chiquitín se hace bolita, el más chico se tapa los ojos en medio de todo —si él no ve, nadie lo ve— y Puppy se le esconde al que busca en la espalda.
const ARBOL = (u, i) => ({ ...V.sube, en: [38, 74 + 1.6 * sin(u * 1.3 + i * 2), 4] }), APUNTA = { en: [24, 50, 40], dedos: [0.1, 0.12, 1], palma: [0, -1, 0], polo: [42, 34, 6] };
const rien = (a, b) => [[V.panza, a, b], ['baja', a, b, 0.16], ['baila', a, b, 0.7]];
export const escondidas = juego(56, {
  camisita: { anda: [[11.6, 15.6, [0, 103.6], [2.6, 104.2]], [17, 20.4, [8.2, 103.9]], [28, 33.4, [4, 104.6], [-2.6, 105.6]], [51, 53.6, [-3.49, 103.82]]], mira: [[12, 0.5], [20.4, 1.85], [24.6, 0.5], [33.4, 1.2], [42.6, -1.9], [46.6, 0]],
    hace: [[TAPA, 0.4, 9.6], ['baja', 0.4, 9.6, 0.28], ['prepara', 0.4, 9.4, 0.25], [V.asombra, 9.8, 15.4, 1, 1], ['gira', 9.8, 11.4, -0.6], ['gira', 15.6, 17, 0.5], [V.asombra, 15.8, 19.6, 1, 1], [APUNTA, 20.8, 23.4, 1, 1], ['brinca', 21.4, 1], [APUNTA, 25.2, 27.8, 1, 1], [APUNTA, 34, 37.2, 1, 1], ['brinca', 34.4, 2], [V.abre, 39.4, 42, 0.9], ['gira', 39.4, 40.8, 0.6], ['gira', 40.8, 42.2, -0.6], [V.asombra, 43.6, 46], ['brinca', 44, 2], ...rien(46, 50.6)] },
  guia: { anda: [[1.2, 5.6, [6, 103.4], [12, 103]], [30.4, 36, [7, 104.6], [3.2, 104], [1.29, 102.74]]], mira: [[5, -0.1], [22.6, -1], [26, -0.7], [35.8, -0.9], [47, -0.26]], hace: [[ARBOL, 5.2, 22.4], ['mece', 5.6, 22, 0.4], ['cielo', 5.6, 22, 0.2], ...rien(22.4, 25.6), [APLAUDE, 26, 28.4], ...rien(36, 40.4), [APLAUDE, 44, 49]] },
  chiquitin: { anda: [[0.3, 4.6, [7, 105.2], [10.4, 107.4]], [33, 37.2, [7.6, 105.6], [4.06, 102.6]]], mira: [[4.6, 0], [26, 0.4], [31, 0], [37, -0.9], [47, -0.28]], hace: [[TAPA, 5, 26], ['prepara', 5, 26, 0.95], ['baja', 5, 26, 0.6], ['brinca', 26.4, 2], [V.sube, 26, 28.4], ...rien(28.6, 31), ...rien(36.6, 40.6), [APLAUDE, 44, 49]] },
  peque: { anda: [[0.7, 3, [1.4, 105.2]], [3.6, 6, [2.8, 107.6], [0.6, 107.4]], [51.4, 54.6, [-1.29, 103.13]]], mira: [[3, 1], [6, -0.1], [38.4, -1.2], [44, -1.4], [50, -0.24]], hace: [['gira', 3, 3.8, 0.6], [TAPA, 6, 38], ['baja', 6, 38, 0.2], ['baila', 16, 21, 0.4], ['gira', 28, 30, 0.5], [V.asombra, 38, 40.4], ['brinca', 38.4, 1], ['cielo', 38, 41, 0.2], [V.sube, 44, 48], ['brinca', 44.4, 4]] },
  peluche: { anda: [[1.4, 5.4, [-6.2, 104], [-5.6, 102.2], [-4.5, 101.7]], [12.6, 16.4, [-1.6, 101.8], [0.5, 103]], [17.8, 21.4, [4, 102.2], [6.4, 102.3]], [29.4, 34.6, [4.6, 102.2], [0.8, 101.9], [-2.4, 102.6], [-5, 104]], [51.2, 53, [-5, 105.38]]], mira: [[5, 0.2], [16, 0.9], [21, 0.8], [34, 1]], hace: [[V.boca, 7, 10.6, 1, 1], ['gira', 6.4, 10, 0.4], ['prepara', 13, 16.6, 0.3], [V.boca, 22, 26, 1, 1], ['ladea', 22, 27, 0.2], ['baila', 36, 40, 0.8], ['brinca', 40, 3], [V.sube, 43.6, 49], ['brinca', 43.8, 6]] },
});

// ── Todos en fila por el óvalo ── el avioncito y las bandejas: dan vueltas en el orden de la ronda.
/** `vueltas`: [desde qué segundo, hasta cuál]; `corre(q, u)`, cuánto se adelanta; `lado(q, u)`, cuánto se abre hacia afuera. */
const enFila = (T, vueltas, corre, lado, mira = () => null) => Object.fromEntries(CINCO.map((q) => [q, pasos((u) => {
  const s = METRO[q] + vueltas.reduce((n, [a, b]) => n + tramo(0, VUELTA, a, b, u), 0) + corre(q, u), [x, z] = enVuelta(s, lado(q, u)), m = mira(q, u, x, z);
  return m ?? [x, z, FILA[q][2]];
}, T, L[q])]));

// ── El avioncito ── El guía levanta al más chico con las dos manos y lo lleva volando por delante, con los brazos abiertos; después va de la mano del de la camisita.
/** Cuándo lo levanta y cuándo lo baja, lo que tarda, y dónde queda parado para eso, de espaldas a él: [x, z, hacia dónde mira]. */
const SUBE = { sube: 3.6, baja: 36.4, tarda: 1.5, de: [-0.56, 102.8, -D] };
const AV = { va: [6.4, 34.6], mano: [41.6, 67], T: 73 }, juntos = (u) => tramo(0, 1, 39.4, 41.4, u) - tramo(0, 1, 67.2, 69.4, u), sostiene = (u, n = 0) => entre(SUBE.sube - n, SUBE.sube + SUBE.tarda - n, SUBE.baja + n, SUBE.baja + SUBE.tarda + n, u);
// Antes de ponerse a la par se abren. Al soltar la mano, vuelven primero a la fila y luego al óvalo.
const abren = (u) => tramo(0, 1, 39.4, 40.6, u) - tramo(0, 1, 68.1, 69.4, u);
/** A cuánto del guía va, y lo que lo inclina para volar. */
const DELANTE = 1.85;
/** Lo que sube y baja al volar, en medidas del guía. */
const OLA = (u) => 2.6 * sin(u * 1.1);
export const hombros = {
  T: AV.T,
  seDanLaMano: (u) => entre(AV.mano[0] - 0.55, AV.mano[0], AV.mano[1], AV.mano[1] + 0.5, u),
  va: enFila(AV.T, [AV.va, AV.mano], (q, u) => (q === 'peque' ? (METRO.camisita - METRO.peque) * juntos(u) : q === 'peluche' ? 0.8 * juntos(u) : 0), (q, u) => (q === 'peque' ? 1.58 * abren(u) : q === 'camisita' ? -0.52 * abren(u) : 0.3 * sin(METRO[q] + u * 0.5) * paso(8, 11, u) * (1 - paso(31, 34, u))), (q, u, x, z) => {
    // Por dentro del arbusto del Reino. Describir el mismo arco conserva la distancia de los dos.
    if ((q === 'peque' || q === 'camisita') && u > 49 && u < 60) return [x - 1.15 * entre(49, 53, 56, 60, u), z, FILA[q][2]];
    if (q !== 'peque' || u > 39.4) return q === 'guia' && ((u > 0.8 && u < 5.4) || (u > 34.4 && u < 38.6)) ? [...FILA.guia.slice(0, 2), -D] : null;
    const k = tramo(0, 1, 0.8, 2.4, u) - tramo(0, 1, 38.2, 39.4, u);
    return [mezcla(x, SUBE.de[0], k), mezcla(z, SUBE.de[1], k), u > 0.6 && u < 38.4 ? -D : FILA.peque[2]];
  }),
  /** Al que va volando, cuánto lo lleva el guía (`vuela`) y cuánto se mece (`ola`): los-juegos.js lo pone en sus manos. */
  cambia(q, u, d) {
    // Al arrancar y al parar siguen mirando en la dirección de la marcha hasta soltar las manos.
    const k = (q === 'peque' || q === 'camisita') && entre(40.3, 41.3, 67.2, 68.55, u);
    if (k) {
      const t = Math.min(AV.mano[1], Math.max(AV.mano[0], u)), a = hombros.va.peque.en(t), b = hombros.va.camisita.en(t);
      return { ry: d.ry + k * corto(Math.atan2(a.z - b.z, b.x - a.x) - d.ry) };
    }
    const vuela = q === 'peque' ? sostiene(u) : 0, G = vuela && hombros.va.guia.en(u);
    return vuela ? { ...d, x: mezcla(SUBE.de[0], G.x + DELANTE * sin(G.ry), vuela), z: mezcla(SUBE.de[1], G.z + DELANTE * cos(G.ry), vuela), ry: G.ry, anda: 0, vuela, ola: OLA(u) } : null;
  },
  hace(q, u, resto) {
    if (u < 0 || u >= AV.T) return respira(q, u, AV.T, resto);
    const [a, b] = AV.va, [c, d] = AV.mano, vuela = [[V.alas, a - 1.4, b + 0.6], ['ladea', a, b, 0.22 * sin(u * 1.1 + METRO[q])]], salta = ['brinca', c + 8, 2];
    if (q === 'peque') return actua(u, [[V.alas, SUBE.sube + 0.3, SUBE.baja + 1.3], ['cielo', SUBE.sube + 0.4, SUBE.baja + 1.2, 4.2], ['ladea', a, b, 0.12 * sin(u * 0.9)], ['prepara', SUBE.sube - 0.9, SUBE.sube + 0.3, 0.6], [V.sube, 38, 39.8], ['brinca', 38.1, 1], [DE_LA_MANO.peque, c - 1, d + 0.6, 1, 1], ['cielo', c, d, 0.16], ['gira', c + 2, d - 2, -0.35 * sin(u * 0.6) ** 2], ['baila', c, d, 0.5], [V.sube, d + 2.4, AV.T - 1]]);
    if (q === 'guia') return actua(u, [[LO_LLEVA(mezcla(-9, OLA(u), sostiene(u))), SUBE.sube - 0.9, SUBE.baja + SUBE.tarda + 0.6], ['prepara', SUBE.sube - 0.9, SUBE.sube + 0.9, 0.8], ['prepara', SUBE.baja + 0.4, SUBE.baja + 2.2, 0.8], ['baja', SUBE.sube - 0.8, SUBE.baja + 2, 0.22], ['mece', a, b, 0.4 * sin(u * 1.1)], [V.panza, 39.2, 41.4], [APLAUDE, c + 4, c + 9], [APLAUDE, d - 8, d - 3], ['baila', c, d, 0.4]]);
    if (q === 'camisita') return actua(u, [...vuela, [DE_LA_MANO.camisita, c - 1, d + 0.6, 1, 0], ['gira', c + 2, d - 2, 0.3 * sin(u * 0.6 + 1) ** 2], ['mece', c, d, 0.3 * sin(u * 2.4)], [V.sube, d + 2.4, AV.T - 1]]);
    return actua(u, [...vuela, [APLAUDE, 36.8, 39.6], [V.sube, c + 7.6, c + 10], salta, ['brinca', d - 6, 2], [V.sube, d - 6.4, d - 4], ['baila', c, d, 0.6]]);
  },
};
/** Las manos del guía, a los lados del que lleva volando; para tomarlo, más abajo. */
const LO_LLEVA = (y) => ({ en: [13, 28 + y, 46], dedos: [-0.25, 0.05, 1], palma: [-0.45, 0.9, 0], polo: [42, 24, 4] });
/** De la mano: el grande la baja y el chico la sube, hasta la misma altura. */
const DE_LA_MANO = { camisita: { en: [29, 39, 4], dedos: [0, -1, 0], palma: [1, 0, 0], polo: [33, 32, -10] }, peque: { en: [29, 44, 6], dedos: [0, 1, 0], palma: [1, 0, 0], polo: [33, 28, -8] } };

// ── Las bandejas ── Puppy le enseña al más chico a llevar la bandeja sin que se le caiga: una vuelta en las manos y otra en la cabeza. Los demás los siguen y lo imitan.
const BA = { va: [5, 34], alto: [40, 66], T: 72 }, TUMBO = [13, 24.5];
/** Cuánto lleva la bandeja en las manos y cuánto en la cabeza, y cuánto se le ladea. */
export const bandeja = {
  T: BA.T,
  va: enFila(BA.T, [BA.va, BA.alto], () => 0, () => 0),
  /** `en`: 0 en el pasto, 1 en las patitas, 2 en la cabeza; `ladea`: cuánto se le va de lado. */
  lleva(q, u) {
    const i = q === 'peque' ? 0.8 : 0, tiembla = q === 'peque' ? 1 : 0.15, [a, b] = BA.va, [c, d] = BA.alto;
    return { en: paso(1.4 + i, 2.4 + i, u) + paso(37 + i, 38.4 + i, u) - paso(d + 1, d + 2, u) - paso(69 + i * 0.5, 70 + i * 0.5, u), ladea: tiembla * (0.1 * sin(u * 3.1) * paso(a, a + 1, u) * (1 - paso(b, b + 1, u)) + TUMBO.reduce((s, t, k) => s + (k ? -0.42 : 0.42) * sin((u - t) * 5) * Math.exp(-((u - t - 1) ** 2)), 0) + 0.12 * sin(u * 2.3) * paso(c, c + 1, u) * (1 - paso(d, d + 1, u))) };
  },
  hace(q, u, resto) {
    if (u < 0 || u >= BA.T) return respira(q, u, BA.T, resto);
    const [a, b] = BA.va, [c, d] = BA.alto, chico = q === 'peque', suya = chico || q === 'peluche', { en, ladea } = bandeja.lleva(q, u), k = Math.min(1, en) * (1 - Math.max(0, en - 1)), i = chico ? 0.8 : 0;
    const H = actua(u, suya ? [['prepara', 1 + i, 2.6 + i, 0.9], ['baja', 1 + i, 2.6 + i, 0.6], ['prepara', 68.6 + i, 70.4 + i, 0.8], ['baja', 68.6 + i, 70.4 + i, 0.6], [V.sube, 37 + i, 38.8 + i], [V.sube, d + 0.8, d + 2.2], [V.alas, c - 1, d + 1], ['mece', c, d, (chico ? 0.5 : 0.2) * sin(u * 2.3)], ...(chico ? [...TUMBO.flatMap((t) => [['prepara', t, t + 2.4, 0.5], ['mece', t, t + 2.6, 0.9 * sin((u - t) * 5)]]), ['brinca', b + 0.9, 2], ['cielo', b + 0.6, b + 2.6, 0.2]] : [...TUMBO.map((t) => ['gira', t + 0.2, t + 3, 0.9]), ['gira', 27, 30, 0.8], ['brinca', d + 3.4, 2]])]
      : [[COMO, a - 1, b], [V.alas, c - 1, d + 1], ['mece', c, d, 0.4 * sin(u * 2.3 + METRO[q])], ['cielo', a, b, 0.06], [APLAUDE, b + 0.6, b + 3.6], ['baila', b + 0.6, b + 3.6], [APLAUDE, d + 2, d + 5]]);
    if (suya && k > 0.01) H.manos = [0, 1].map((m) => ({ capas: [...(H.manos[m]?.capas ?? []).map(([p, w]) => [p, w * (1 - k)]), [{ ...COMO, en: [COMO.en[0], COMO.en[1] + (m ? -9 : 9) * ladea, COMO.en[2]] }, k]] }));
    return H;
  },
};
/** Las dos patitas con la palma hacia arriba, al frente. */
export const COMO = { en: [17, 46, 34], dedos: [-0.1, 0.05, 1], palma: [0, 1, 0], polo: [40, 28, 6] };
