// (851) Los de la costa que visitan el claro: la garza, el pelícano y el punche del manglar. Toman el turno de la ardilla, el conejo y la rana, que son de monte (`arte-fauna.js: DE_COSTA`).
// Se arman como los demás: en centésimas de su alto, con el frente hacia +z y los pies en y = 0.
import { DE_ANIMAL, HACER, hoja } from '../animales.js';
import { CAPAS } from './texturas.js';
import { mezcla, mezclaColor, paso, ruido, tabla } from './util.js';

export * from '../animales.js';

const { bola, enBola, ojo, rubor, linea, parpadea, otea, aletea, recoge, pisada } = DE_ANIMAL;
const { PI, sin, cos, abs, max, min, atan2, acos, hypot } = Math;
/** De qué es: la cáscara y los picos llevan su grano; las plumas y los ojos, lo de siempre. */
const deCosta = (k) => (m) => { m.deCosta ??= m.deOso; m.deOso = (c, de) => (de ? [CAPAS[de], k] : m.deCosta(c)); };
/**
 * Las alas abiertas, en dos tramos y con sus plumas a la vista: una hilera detrás de cada tramo, las de la punta abiertas en abanico, y encima otra más corta. `colores`: el ala, las de encima, las de atrás y las de la punta.
 */
const alasDePlumas = (pieza, padre, [x, y, z], k, [ala, encima, atras, punta]) => [-1, 1].map((l) => {
  const pluma1 = (m, d, zz, largo, c, { gira = 0, y: h = 0, w = 1 } = {}) => m.sin(() => m.en({ x: (x + d * k) * l, y: y + h, z: z + zz * k, rx: -PI / 2, rz: -gira * l }, () => hoja(m, largo * k, [[0, 2 * k * w], [0.5, 3.7 * k * w], [0.84, 2.9 * k * w], [1, 0]], 1.1 * k, c, { n: 7, k: 6 })));
  const A = pieza(padre, [x * l, y, z], (m) => {
    m.en({ x: (x - 2) * l, y, z: z + 1, rz: -PI / 2 * l }, () => hoja(m, 34 * k, [[0, 7 * k], [0.3, 8.4 * k], [0.8, 7.8 * k], [1, 6.6 * k]], 2.6 * k, ala, { ry: PI / 2, n: 14 }));
    for (let i = 0; i < 6; i++) pluma1(m, 2.6 + i * 5.6, -3.4, 12.6 + 0.5 * i, i % 2 ? atras : mezclaColor(atras, ala, 0.4), { y: -0.5, gira: 0.04 * i });
    for (let i = 0; i < 5; i++) for (const h of [1.5, -1.5]) pluma1(m, 4.6 + i * 5.8, 1.6, 9.4, encima, { y: h * k, w: 0.92 });
  });
  const B = pieza(A, [(x + 30 * k) * l, y, z], (m) => {
    m.en({ x: (x + 29 * k) * l, y, z: z + 1.4 * k, rz: -PI / 2 * l }, () => hoja(m, 24 * k, [[0, 6.8 * k], [0.3, 6.4 * k], [0.75, 4.4 * k], [1, 0]], 2.2 * k, ala, { ry: PI / 2, n: 14 }));
    for (let i = 0; i < 6; i++) pluma1(m, 32 + i * 3.7, -2.4 + 0.5 * i, 13.4 + 0.9 * i, punta, { y: -0.4 - 0.12 * i, gira: 0.12 + 0.2 * i });
    for (let i = 0; i < 3; i++) for (const h of [1.3, -1.3]) pluma1(m, 32.4 + i * 5, 1.6, 8 - i, encima, { y: h * k, w: 0.86, gira: 0.1 + 0.12 * i });
  });
  return [A, B, l];
});
/** Cerca del suelo el ala baja menos, para que la punta no se meta en la arena. `suelo`, de 0 a 1. */
const noToca = (alas, suelo) => { for (const h of alas) for (const a of h.slice(0, 2)) if (a.rotation.z * h[2] < 0) a.rotation.z *= 1 - 0.72 * suelo; };
/** Una pluma ancha y con punta, para alas recogidas y colas. */
const pluma = [[0, 3], [0.14, 8], [0.45, 10.4], [0.8, 6.4], [1, 0]];

/**
 * La garza blanca. Cuello en tres tramos, para que alcance la arena; patas en dos. `pica`: baja el pico y lo clava; `reposa`: sobre una pata, con
 * el cuello recogido; `atisba`: estira el cuello y se queda viendo. `zanco`, `zancada`, `vuela`, `frena` y `bate`, como en los demás.
 */
function garza({ obj, pieza }) {
  const B = '#fffdf6', S = '#e4ecf0', S2 = '#b9c9d4', N = '#3d3a45', O = '#f5b13a';
  const patas = [-1, 1].map((l) => {
    const x = 5.6 * l;
    const alto = pieza(obj, [x, 41, -2], (m) => {
      m.tubo([[x, 43, -2], [x, 36, -2.4], [x, 30, -3]], (t) => mezcla(5.2, 1.9, t), B, { n: 12, tramos: 8 });
      m.tubo([[x, 31, -3], [x, 21.5, -4]], 1.35, N, { n: 8, tramos: 4 });
      bola(m, N, x, 21.5, -4, 1.9, 2, 1.9, { n: 10, k: 8 });
    });
    const bajo = pieza(alto, [x, 21.5, -4], (m) => {
      m.tubo([[x, 21.5, -4], [x, 10, -1.6], [x, 2, 0]], 1.2, N, { n: 8, tramos: 6 });
      for (const [a, k] of [[-0.42, 9.4], [0, 11], [0.42, 9.4], [PI, 6.4]]) m.tubo([[x, 1.6, 0], [x + sin(a) * k * 0.5, 1.5, cos(a) * k * 0.5], [x + sin(a) * k, 0.8, cos(a) * k]], (t) => mezcla(1.15, 0.55, t), N, { n: 7, tramos: 4 });
    });
    return [alto, bajo];
  });
  const cuerpo = pieza(obj, [0, 41, -2], (m) => {
    m.tubo([[0, 45, -27], [0, 44.6, -17], [0, 46, -4], [0, 50, 7], [0, 53, 11]], tabla([[0, 3.4], [0.22, 9.6], [0.55, 13], [0.84, 10.4], [1, 6.4]]), B, { n: 24, tramos: 24 });
    // La cola, corta, y las plumas largas del lomo, que caen como un velo.
    for (const g of [-0.2, 0, 0.2]) hoja(m, 15, [[0, 2.6], [0.5, 4.4], [0.85, 3.2], [1, 0]], 1.6, g ? S : B, { x: g * 8, y: 45, z: -25, rx: -(PI / 2 + 0.24), rz: g });
    for (const [x, y, k] of [[-4.6, 55, 28], [0, 57.6, 32], [4.6, 55, 28]]) m.sin(() => m.tubo([[x, y, 2], [x * 1.25, y - 0.6, -12], [x * 1.4, y - 8.4, -k + 2], [x * 1.4, y - 15, -k - 4]], (t) => mezcla(2.2, 0.25, t), S, { n: 7, tramos: 16 }));
  });
  const recogidas = [-1, 1].map((l) => pieza(cuerpo, [9 * l, 51, 6], (m) => {
    m.en({ x: 10.6 * l, y: 48.6, z: 7, rx: -1.76 }, () => hoja(m, 37, pluma, 3.6, B, { ry: 1.42 * l, n: 18 }));
    // Se leen las puntas: las cuatro largas, que asoman por detrás, y encima las de en medio y las del hombro, más cortas. Cada una con su orilla de sombra.
    for (const [y, z, k, w, d] of [[39.6, -10, 25, 2.7, 0], [42.2, -9.4, 27, 2.7, 0.15], [44.8, -8.6, 28, 2.6, 0.3], [47.2, -7.4, 27, 2.4, 0.45],
      [40.4, 0, 19, 3.1, 0.75], [43.8, 0.6, 20, 3.1, 0.95], [47.2, 1, 19, 2.9, 1.1], [42.4, 8, 15, 3.1, 1.5], [46.4, 8.4, 15, 3, 1.65]])
      m.sin(() => m.en({ x: (14.3 + d - abs(y - 44.4) * 0.17 - max(0, -z) * 0.1) * l, y, z, rx: -1.7 }, () => {
        hoja(m, k, [[0, 0.8], [0.25, w], [0.6, w * 0.86], [0.84, w * 0.44], [1, 0]], 0.7, '#a3b4c1', { ry: 1.44 * l, n: 11 });
        hoja(m, k * 0.955, [[0, 0.7], [0.25, w * 0.84], [0.6, w * 0.7], [0.84, w * 0.34], [1, 0]], 0.8, z < -5 ? S : B, { ry: 1.44 * l, n: 11, x: 0.34 * l, z: 0.42 });
      }));
  }));
  const abiertas = alasDePlumas(pieza, cuerpo, [8, 51, 1], 1.42, [B, S, '#f3f1ea', S2]);
  const L = [[0, 52, 8], [0, 65, 16.5], [0, 78, 11], [0, 87, 10]];
  const n1 = pieza(cuerpo, L[0], (m) => m.tubo([L[0], [0, 58, 14], L[1]], tabla([[0, 7.6], [0.4, 6.4], [1, 4.6]]), B, { n: 16, tramos: 14 }));
  const n2 = pieza(n1, L[1], (m) => m.tubo([L[1], [0, 72, 15.4], L[2]], (t) => mezcla(4.6, 4.2, t), B, { n: 14, tramos: 10 }));
  const n3 = pieza(n2, L[2], (m) => m.tubo([L[2], [0, 82.6, 9], L[3]], (t) => mezcla(4.2, 4.6, t), B, { n: 14, tramos: 8 }));
  // De la nuca al pico, una sola línea: se ensancha en la frente y se va afinando.
  const EJE = [[0, 86.4, 6], [0, 89.6, 9.6], [0, 90.6, 15], [0, 89.4, 22], [0, 88, 29]], GORDO = [[0, 4.6], [0.2, 7.2], [0.42, 8.4], [0.62, 7], [0.82, 4.9], [1, 3.8]];
  const cabeza = pieza(n3, L[3], (m) => {
    m.tubo(EJE, tabla(GORDO), B, { n: 26, tramos: 26 });
    // Las dos plumas de la nuca, acostadas hacia atrás y con la punta suelta.
    for (const [x, k] of [[-1.5, 0], [1.7, 3.4]]) m.tubo([[x, 94.6, 8.6], [x * 1.1, 91.8, 2.6], [x * 1.3, 84.6, -0.8], [x * 1.8, 76.6 - k, -5.6 - k * 0.5]], (t) => mezcla(1.5, 0.3, t), S2, { n: 7, tramos: 12 });
    deCosta(70)(m);
    m.tubo([[0, 88.2, 27], [0, 87.2, 35], [0, 85.8, 49.5]], (t) => mezcla(3.7, 0.5, t ** 0.85), O, { n: 12, tramos: 12, de: 'hueso' });
    for (const l of [-1, 1]) linea(m, [[3.4 * l, 87.4, 29], [2.4 * l, 86.8, 36], [0.9 * l, 86.1, 44]], 0.36, '#c57d22');
    for (const l of [-1, 1]) { m.sin(() => bola(m, '#a9c96a', 3.7 * l, 89.6, 25.8, 1.3, 1.5, 3.6, { ry: -0.24 * l, n: 10, k: 8 })); rubor(m, 7.2 * l, 86.4, 16.4, 1.3 * l, 2.4); }
  });
  const ojos = pieza(cabeza, [0, 92, 17], (m) => { for (const l of [-1, 1]) ojo(m, 7.3 * l, 92, 17.6, 3.5, 1 * l); });
  const TRAMOS = [cuerpo, n1, n2, n3, cabeza];
  return (t, f, { anda = 0, zanco = 0, zancada = 30, pica = 0, reposa = 0, atisba = 0, vuela = 0, frena = 0, bate, suelo = 0 } = {}) => {
    const w = zanco * 2 * PI, k = pica * (1 - anda), clava = k * paso(0.55, 0.62, (t * 0.42 + f) % 1) * (1 - paso(0.7, 0.82, (t * 0.42 + f) % 1)), q = (1 - k) * (1 - vuela);
    // Cada tramo suma lo suyo: cómo queda al picar, al reposar, al atisbar y en el aire. El último, la cabeza, que mira.
    const G = [0.10 * clava, 0, 0, 0, 0];
    for (const [p, v] of [[POSE.pica, k], [POSE.reposa, reposa * q], [POSE.atisba, atisba * q], [POSE.vuela, vuela]]) for (let i = 0; i < 5; i++) G[i] += p[i] * v;
    // Al andar echa la cabeza adelante y la deja quieta mientras el cuerpo la alcanza.
    const da = 0.11 * anda * sin(w * 2 + 0.6);
    G[1] += da; G[2] -= da * 1.7; G[4] += da * 0.7 + 0.03 * sin(t * 0.8 + f) * q; G[0] -= 0.5 * frena * vuela;
    G[1] += 0.18 * clava; G[3] -= 0.1 * clava;
    TRAMOS.forEach((h, i) => { h.rotation.x = G[i]; });
    cuerpo.rotation.z = 0.035 * anda * sin(w);
    n2.rotation.y = 0.3 * otea(t, f, 4.6) * q * (1 - 0.7 * anda); cabeza.rotation.y = 0.55 * otea(t, f, 4.6) * q * (1 - 0.7 * anda); cabeza.rotation.z = 0.1 * otea(t, f + 2, 7) * q;
    let baja = 0;
    patas.forEach(([a, b], i) => {
      const [g, alza] = pisada(zanco + i * 0.5, 40, zancada), sube = i ? reposa * (1 - anda) : 0, va = vuela * (1 - frena);
      a.rotation.x = g * anda + 0.62 * alza * anda + 0.86 * sube + 1.42 * va;
      b.rotation.x = -1.24 * alza * anda - 2.3 * sube + 0.1 * va;
      baja = max(baja, (1 - cos(g * anda)) * 40 * (1 - alza));
    });
    cuerpo.position.y = 41 - baja * 0.6 + 0.5 * sin(t * 1.5 + f) * (1 - vuela);
    recoge(recogidas, vuela);
    const golpe = aletea(abiertas, t, f, { vuela, frena, bate, ritmo: 8 }); noToca(abiertas, suelo);
    cuerpo.position.y += 2.2 * vuela * golpe;
    ojos.scale.y = 1; parpadea(ojos, t, f); ojos.scale.y *= 1 - 0.55 * reposa * q;
  };
}
/** Cuánto gira cada tramo (cuerpo, cuello 1, 2 y 3, cabeza) en cada postura. Las sacó `garza.mjs` buscando dónde queda el pico. */
const POSE = { pica: [0.46, 1.1, -0.2, 0.24, -0.4], reposa: [-0.06, -0.6, 1.0, -0.7, 0.36], atisba: [-0.08, 0.1, 0.2, 0.2, -0.4], vuela: [0.5, -1.4, 1.3, 0.6, -0.95] };

/** El pelícano pardo. `bolsa`: abre el pico, se le llena la bolsa y traga; `seca`: abre las alas y las deja al sol; `sacude`: se sacude el agua. Anda de lado a lado. */
function pelicano({ obj, pieza }) {
  const C = '#a68d7b', A = '#8b7769', A2 = '#c7b29d', P = '#4c4450', B = '#fff6e2', Y = '#ffdf93', O = '#eda24e', R = '#e2703a', T0 = '#5b5058';
  const pies = [-1, 1].map((l) => pieza(obj, [9 * l, 21, -2], (m) => {
    m.tubo([[9 * l, 23, -2], [9 * l, 11, -1], [9 * l, 2.6, 0]], (t) => mezcla(3.6, 2.2, t), T0, { n: 10, tramos: 6 });
    // Tres dedos y la tela que los une.
    for (const a of [-0.5, 0, 0.5]) m.tubo([[9 * l, 2, 0], [9 * l + sin(a) * 13, 1.1, cos(a) * 13]], (t) => mezcla(1.7, 1, t), T0, { n: 7, tramos: 3 });
    m.en({ x: 9 * l, y: 1.2, z: 0.4, rx: PI / 2 }, () => hoja(m, 11.6, [[0, 1.4], [0.5, 4], [0.92, 6.4], [1, 6]], 0.7, '#6d6068', { n: 5 }));
  }));
  const cuerpo = pieza(obj, [0, 21, -2], (m) => {
    m.tubo([[0, 30, -31], [0, 31, -18], [0, 33.6, -3], [0, 39, 9], [0, 44, 14]], tabla([[0, 4.6], [0.24, 14.6], [0.54, 19.4], [0.82, 15.6], [1, 9.6]]), (_x, y, z) => mezclaColor(mezclaColor('#86705f', C, paso(17, 33, y)), B, paso(6, 17, z * 0.62 + (y - 36) * 0.55)), { n: 30, tramos: 34 });
    m.sin(() => bola(m, B, 0, 44, 13.6, 10.1, 10.1, 10.1));
    for (const g of [-0.42, -0.14, 0.14, 0.42]) hoja(m, 17, [[0, 3.4], [0.5, 5], [0.85, 3.6], [1, 0]], 2, abs(g) > 0.2 ? P : A, { x: g * 11, y: 31, z: -27, rx: -(PI / 2 - 0.1), rz: g });
  });
  const recogidas = [-1, 1].map((l) => pieza(cuerpo, [15 * l, 39, 9], (m) => {
    m.en({ x: 16.4 * l, y: 36.6, z: 11, rx: -1.7 }, () => hoja(m, 44, pluma.map(([u, v]) => [u, v * 1.16]), 5, A, { ry: 1.42 * l, n: 20 }));
    // Las plumas de encima, con su orilla clara, y las puntas oscuras.
    for (const [y, z, k, c] of [[41, 5, 17, A2], [36, 3, 18, A2], [40, -8, 17, A2], [34.6, -9, 18, A2], [36.6, -20, 16, P], [31.6, -18, 15, P]]) m.sin(() => m.en({ x: (20.9 - abs(y - 37.5) * 0.24 - max(0, -z) * 0.05) * l, y, z, rx: -1.66 }, () => hoja(m, k * 0.7, [[0, 1.6], [0.45, 3.3], [0.8, 2.6], [1, 0]], 1.5, c, { ry: 1.4 * l, n: 8, k: 6 })));
  }));
  const abiertas = alasDePlumas(pieza, cuerpo, [13, 40, 2], 1.5, [A, '#b39c88', '#6f5e55', P]);
  const L = [[0, 44, 11], [0, 61, 17], [0, 77, 9.6]];
  const n1 = pieza(cuerpo, L[0], (m) => m.tubo([[0, 41, 8], [0, 50, 15.4], L[1]], tabla([[0, 12.4], [0.5, 9.6], [1, 7.4]]), B, { n: 18, tramos: 12 }));
  const n2 = pieza(n1, L[1], (m) => m.tubo([L[1], [0, 69.6, 14.6], L[2]], (t) => mezcla(7.4, 7, t), B, { n: 18, tramos: 12 }));
  const cara = enBola(0, 83, 12, 11.4, 10.6, 11.6);
  const cabeza = pieza(n2, L[2], (m) => {
    bola(m, (_x, y) => (y > 0.36 ? Y : B), 0, 83, 12, 11.4, 10.6, 11.6, { n: 28, k: 20 });
    m.tubo([[0, 91, 5], [0, 90, -1], [0, 84.6, -5.4]], (t) => mezcla(2.8, 0.5, t), Y, { n: 8, tramos: 8 });
    // El pico de arriba: largo, plano y con su garfio.
    m.en({ y: 82.4, z: 20.4, rx: PI / 2 + 0.3 }, () => { hoja(m, 45, [[0, 5.4], [0.3, 4.2], [0.8, 3.7], [0.95, 2.6], [1, 0]], 3.2, (_x, y) => (y > 33 ? R : O), { n: 18 }); });
    m.tubo([[0, 70.4, 62], [0, 68.4, 64.4], [0, 66, 63.6]], (t) => mezcla(1.9, 0.8, t), R, { n: 8, tramos: 6 });
    for (const l of [-1, 1]) { m.sin(() => bola(m, '#ffcf9e', 6.4 * l, 83.4, cara(6.4, 83.4) - 1, 4.8, 4.6, 1.5, { ry: 0.6 * l, n: 14, k: 10 })); rubor(m, 9.4 * l, 78.4, cara(9.4, 78.4) + 0.2, 1 * l, 2.8); }
  });
  const abajo = pieza(cabeza, [0, 79.4, 19], (m) => m.en({ y: 79.8, z: 19.6, rx: PI / 2 + 0.33 }, () => hoja(m, 42, [[0, 4.4], [0.3, 3.4], [0.85, 2.6], [1, 0]], 1.7, O, { n: 14 })));
  const saco = pieza(abajo, [0, 77.6, 21], (m) => m.tubo([[0, 77.4, 17.6], [0, 73.6, 28], [0, 69.8, 40], [0, 67.4, 52]], tabla([[0, 2.6], [0.3, 4.4], [0.7, 3], [1, 0.8]]), (_x, y) => (ruido(y * 0.9, _x * 0.9) > 0.56 ? '#f2b06c' : '#ea9450'), { n: 16, tramos: 18 }));
  const ojos = pieza(cabeza, [0, 85.4, 20], (m) => { for (const l of [-1, 1]) ojo(m, 7 * l, 85.2, cara(7, 85.2) + 0.5, 3.1, 0.66 * l); });
  return (t, f, { anda = 0, zanco = 0, zancada = 22, bolsa = 0, seca = 0, sacude = 0, vuela = 0, frena = 0, bate, salto = 0, suelo = 0 } = {}) => {
    const w = zanco * 2 * PI, u = (t * 0.2 + f) % 1, abre = bolsa * paso(0.06, 0.2, u) * (1 - paso(0.5, 0.6, u)), traga = bolsa * paso(0.5, 0.62, u) * (1 - paso(0.8, 0.96, u)), tiembla = sacude * sin(t * 24), alas = max(vuela, seca), aire = salto ? sin(PI * salto) : 0;
    cuerpo.rotation.set(0.42 * vuela - 0.8 * frena * vuela - 0.1 * seca - 0.08 * traga, 0.05 * tiembla, 0.13 * anda * sin(w) + 0.03 * tiembla);
    n1.rotation.set(-0.62 * vuela + 0.16 * abre - 0.12 * traga - 0.1 * seca, 0.12 * tiembla, -0.09 * anda * sin(w));
    n2.rotation.set(0.7 * vuela + 0.1 * abre - 0.2 * traga, 0.25 * otea(t, f, 5) * (1 - vuela) * (1 - bolsa) * (1 - sacude), 0);
    cabeza.rotation.set(-0.3 * vuela + 0.22 * abre - 0.75 * traga + 0.12 * anda * sin(w * 2) + 0.04 * sin(t * 0.9 + f), 0.45 * otea(t, f, 5) * (1 - vuela) * (1 - bolsa) * (1 - sacude) + 0.3 * tiembla, 0);
    abajo.rotation.x = 0.46 * abre + 0.05 * traga;
    const llena = max(abre, 0.8 * traga * (1 - paso(0.66, 0.9, u))); saco.scale.set(1 + 0.8 * llena, 1 + 0.95 * llena, 1);
    let baja = 0;
    pies.forEach((h, i) => { const [g, alza] = pisada(zanco + i * 0.5, 20, zancada), va = vuela * (1 - frena); h.rotation.x = g * anda + 1.25 * va + 0.5 * aire; h.scale.y = (1 - 0.34 * alza * anda) * (1 - 0.35 * va); baja = max(baja, (1 - cos(g * anda)) * 20 * (1 - alza)); });
    cuerpo.position.y = 21 - baja * 0.5 + 1.1 * anda * abs(sin(w)) + 0.4 * sin(t * 1.5 + f) * (1 - vuela);
    cuerpo.position.x = 1.6 * anda * sin(w);
    recoge(recogidas, alas);
    // Al sol, abiertas y quietas; en el aire bate despacio y planea.
    const golpe = aletea(abiertas, t, f, { vuela: alas, frena: frena * vuela, bate: seca > vuela ? 0.06 : bate, ritmo: 7.4 }); noToca(abiertas, suelo);
    if (seca > vuela) for (const [a, b, l] of abiertas) { a.rotation.x = -1.02 * seca; a.rotation.z = l * (0.02 + 0.05 * sin(t * 0.7 + f)); b.rotation.z = -0.3 * l; }
    cuerpo.position.y += 2.4 * vuela * golpe;
    parpadea(ojos, t, f);
  };
}

/** Del hombro al suelo en dos tramos: cuánto sube el de arriba y cuánto dobla el de abajo para que la punta quede a `d` de lado y `h` más abajo. */
function pata(d, h, a, b) {
  const r = min(a + b - 0.01, max(abs(a - b) + 0.01, hypot(d, h))), baja = atan2(h, d), A = acos((a * a + r * r - b * b) / (2 * a * r)), B = acos((a * a + b * b - r * r) / (2 * a * b));
  return [A - baja, B - PI];
}
/**
 * El punche: cangrejo del manglar. Camina de lado sin voltearse: siempre da la cara hacia quien mira, y las patas pisan hacia donde va (`rumbo`, contado desde su cara).
 * `saluda`: alza la pinza grande; `come`: se lleva arena a la boca con la chica; `esconde`: se agacha y recoge los ojos.
 */
function punche({ obj, pieza }) {
  const M = '#6d63c4', M2 = '#9d8fe6', O = '#f0713f', O2 = '#ff9a5e', B = '#ffe6cf', MO = '#4d4596', X = 17, Y = 19, F = 23, G = 31;
  /** El casco: lila al frente y morado atrás, con motas; abajo, anaranjado como las patas. */
  const casco = (x, y, z) => { const r = ruido(x * 15 + 3, z * 15 + y * 9); return y < -0.1 ? O2 : r > 0.72 ? MO : r < 0.22 ? '#c3b8f5' : mezclaColor(M, M2, paso(-0.75, 0.7, z + 0.35 * (ruido(x * 3 + 7, z * 3) - 0.5))); };
  const cuerpo = pieza(obj, [0, Y, 0], (m) => {
    deCosta(120)(m);
    bola(m, B, 0, 18.4, 1, 27, 10, 18.6, { n: 26, k: 14 });
    bola(m, casco, 0, 23.4, -0.6, 32, 14.4, 22.6, { n: 40, k: 26, de: 'escama' });
    // La orilla del casco, con sus puntas, y la boca con su risa.
    for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.86 + i * 0.27; bola(m, MO, 31 * sin(a) * l, 22, 21.6 * cos(a), 2.6, 2.2, 2.6, { n: 10, k: 8 }); }
    linea(m, [[-5.4, 19.6, 19.4], [0, 17.4, 20.4], [5.4, 19.6, 19.4]], 0.7);
    for (const l of [-1, 1]) rubor(m, 14.6 * l, 21, 18.2, 0.62 * l, 3.4);
  });
  const patas = [-1, 1].flatMap((l) => [0, 1, 2, 3].map((i) => {
    const z = 9 - i * 6.6, x = X * l;
    const alto = pieza(cuerpo, [x, Y, z], (m) => { m.tubo([[x, Y, z], [x + F * 0.5 * l, Y + 0.8, z], [x + F * l, Y, z]], (t) => mezcla(3.6, 2.8, t), O, { n: 10, tramos: 6 }); m.sin(() => bola(m, '#e0592c', x + F * l, Y, z, 3.3, 3.3, 3.3, { n: 10, k: 8 })); });
    const bajo = pieza(alto, [x + F * l, Y, z], (m) => { m.tubo([[x + F * l, Y, z], [x + (F + 13) * l, Y + 1.2, z], [x + (F + G) * l, Y, z]], tabla([[0, 2.8], [0.4, 2.6], [0.8, 1.5], [1, 0.5]]), O, { n: 9, tramos: 9 }); m.sin(() => bola(m, '#c44b28', x + (F + G - 3.8) * l, Y, z, 4.4, 1.3, 1.3, { n: 8, k: 6 })); });
    // Dónde pisa en reposo: en abanico, las de delante hacia delante y las de atrás hacia atrás, y las de en medio más lejos.
    return { l, i, alto, bajo, x, z, px: [40, 51, 55, 48][i] * l, pz: z + (1.35 - i) * 11 };
  }));
  const brazos = [-1, 1].map((l) => {
    const k = l > 0 ? 1.34 : 0.94, x = 19 * l;
    const brazo = pieza(cuerpo, [x, 20, 15], (m) => m.tubo([[x, 20, 14], [x + 9 * l, 20, 21], [x + 11 * l, 21, 27]], (t) => mezcla(4, 3.6, t), O, { n: 10, tramos: 8 }));
    const c = [x + 11 * l, 21, 28], mano = pieza(brazo, c, (m) => {
      deCosta(90)(m);
      m.en({ x: c[0], y: c[1], z: c[2], s: k, rz: -0.12 * l }, () => { bola(m, (_x, y) => (ruido(y * 5, _x * 5) > 0.66 ? O : O2), 0, 6, 0.6, 7.4, 8.6, 5.6, { n: 20, k: 14, de: 'escama' }); m.tubo([[4 * l, 11, 0.6], [6.6 * l, 18, 0.6], [2 * l, 24.4, 0.6]], (t) => mezcla(3.5, 0.9, t), [O2, B], { n: 10, tramos: 10 }); });
    });
    const dedo = pieza(mano, [c[0] - 3.6 * l * k, c[1] + 10 * k, c[2]], (m) => m.en({ x: c[0], y: c[1], z: c[2], s: k, rz: -0.12 * l }, () => m.tubo([[-4 * l, 10.6, 0.6], [-6 * l, 17, 0.6], [-1.6 * l, 22.6, 0.6]], (t) => mezcla(3, 0.8, t), [O2, B], { n: 10, tramos: 10 })));
    return { l, brazo, mano, dedo };
  });
  const tallos = [-1, 1].map((l) => pieza(cuerpo, [7.6 * l, 30, 13], (m) => { m.tubo([[7.6 * l, 28, 12], [8.6 * l, 37, 15], [9 * l, 43, 16]], (t) => mezcla(2.7, 2.4, t), M2, { n: 9, tramos: 8 }); bola(m, '#ffffff', 9 * l, 47, 16.4, 7.4, 7.8, 7, { n: 20, k: 14 }); }));
  const ojos = tallos.map((h, i) => { const l = i ? 1 : -1; return pieza(h, [9 * l, 47, 20], (m) => ojo(m, 8.4 * l, 47, 22.2, 4.5, 0.12 * l)); });
  return (t, f, { anda = 0, zanco = 0, zancada = 34, rumbo = PI / 2, saluda = 0, come = 0, esconde = 0, gira = 0 } = {}) => {
    const q = 1 - esconde, alto = Y - 9 * esconde + 1.4 * anda * abs(sin(zanco * 4 * PI)) + 0.5 * sin(t * 1.6 + f) * (1 - anda), dx = sin(rumbo), dz = cos(rumbo), ola = saluda * sin(t * 5.2), pesca = come * (0.5 + 0.5 * sin(t * 4.4));
    obj.rotation.y = gira;
    cuerpo.position.y = alto;
    cuerpo.rotation.z = 0.05 * saluda + 0.04 * anda * sin(zanco * 2 * PI);
    const Z = sin(cuerpo.rotation.z);
    for (const p of patas) {
      // El pie se planta y el cuerpo le pasa por encima; van de dos en dos, cruzadas.
      const v = zanco + (p.i % 2 ? 0.5 : 0) + (p.l > 0 ? 0.5 : 0) + p.i * 0.04, [g, alza] = pisada(v, 1, 1), s = (-sin(g) * 4) * zancada / 4 * anda, X1 = p.px + dx * s - p.x, Z1 = p.pz + dz * s - p.z, d = hypot(X1, Z1);
      const suelo = alto + p.x * Z - 6.5 * alza * anda, [a, b] = pata(d, suelo, F, G);
      p.alto.rotation.set(0, atan2(-Z1 * p.l, X1 * p.l), p.l * a - cuerpo.rotation.z, 'YZX');
      p.bajo.rotation.z = p.l * b;
    }
    for (const { l, brazo, mano, dedo } of brazos) {
      const grande = l > 0;
      brazo.rotation.set(-(grande ? 0.7 * saluda : -0.42 * come) + 0.05 * sin(t * 1.3 + l), l * (grande ? 0.28 * saluda : 0) - l * (grande ? 0 : 0.42 * come), l * (grande ? 0.42 * saluda + 0.2 * ola : 0));
      mano.rotation.set(grande ? 0.35 * saluda : (-0.1 - 0.55 * pesca) * come, 0, l * (grande ? -0.3 * saluda + 0.3 * ola : 0.75 * come));
      dedo.rotation.z = -l * (0.12 + 0.12 * sin(t * 1.1 + l * 2) + 0.3 * (grande ? saluda * (0.5 + 0.5 * sin(t * 10.4)) : pesca));
    }
    tallos.forEach((h, i) => { const l = i ? 1 : -1; h.rotation.set(0.5 * esconde + 0.06 * sin(t * 1.7 + i), 0, -l * (0.08 + 0.05 * sin(t * 1.2 + i * 2) + 0.95 * esconde) + 0.12 * otea(t, f, 4) * q); parpadea(ojos[i], t, f); ojos[i].position.x = (i ? 1 : -1) * 1.4 + 1.6 * otea(t, f, 4) * q; });
  };
}
Object.assign(HACER, { garza, pelicano, punche });
