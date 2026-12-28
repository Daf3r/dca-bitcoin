// (767) El juego propio de este mapa. Aquí, saltar la cuerda: el guía y el chiquitín la mueven, y saltan primero el más chico, después con Puppy y al final con el de la camisita, más aprisa.
// Cada mapa tiene el suyo: en el reino, las espadas de madera; en el remendado, brincar de retazo en retazo.
import * as T from 'three';
import { ALCANZA, agacha, APLAUDE, juego, tramo } from './juegos-base.js';
import { pieza } from './juegos-cosas.js';
import { TOMA as V } from './gestos.js';
import { entre, pisoAbajo } from './tres-lugares.js';
import { paso, tope } from './util.js';

const { PI, cos, hypot, max, min, sin } = Math, T1 = 66;
/** Las tres tandas: [cuándo empieza a girar, cuándo se queda quieta, cuántas vueltas]. Parada, la cuerda queda en el pasto, detrás de los talones. */
const TANDAS = [[10.4, 19.4, 8], [22.8, 33.8, 10], [37.4, 48.8, 12]], QUIETA = 0.06;
/** Cuántas vueltas lleva; en cada número entero pasa por debajo. */
const vueltas = (u) => TANDAS.reduce((n, [a, b, k]) => n + tramo(0, k, a, b, u), QUIETA);
/** A qué segundo pasa por debajo de sus patas, en cada tanda. */
const PASA = TANDAS.map(([a, b, k], i) => { const antes = TANDAS.slice(0, i).reduce((n, t) => n + t[2], QUIETA); return Array.from({ length: k }, (_, j) => { let x = a, y = b; const quiere = Math.floor(antes) + j + 1; while (y - x > 0.002) { const m = (x + y) / 2; if (vueltas(m) < quiere) x = m; else y = m; } return x; }); });
/** Quién salta desde qué tanda. */
const DESDE = { peque: 0, peluche: 1, camisita: 2 }, BRINCO = 0.62, ARRIBA = 0.235;
/** En qué va su brinco, de 0 a 1: en lo más alto cuando pasa la cuerda. */
const salta = (q, u) => { if (!(q in DESDE)) return 0; for (let i = DESDE[q]; i < 3; i++) for (const t of PASA[i]) if (u > t - ARRIBA && u < t - ARRIBA + BRINCO) return (u - t + ARRIBA) / BRINCO; return 0; };
/** La mano que mueve la cuerda da vueltas con ella. */
const GIRA = (u) => { const f = PI + 2 * PI * vueltas(u); return { en: [27 + 6 * sin(f), 46 + 10 * cos(f), 32], dedos: [-0.1, 0.1, 1], palma: [-1, 0.1, 0], polo: [42, 30, 0] }; };
const QUIETO = GIRA(0), MECE = [[2.2, 63.4]], saltando = (i) => TANDAS.slice(i).map(([a, b]) => [V.abre, a, b + 0.4, 0.55]), festeja = [[V.sube, 49, 53], ['brinca', 49.4, 5]];
const mueve = (cual) => [[ALCANZA, 0.8, 2.2, 0.9, cual], ...agacha(1.8), ...MECE.map(([a, b]) => [GIRA, a - 0.4, b + 0.2, 1, cual]), ...TANDAS.map(([a, b]) => ['mece', a, b, 0.25]), ...TANDAS.map(([a, b]) => ['baja', a, b, 0.1]), ['baila', 49.4, 53], ...agacha(63.6)];
const cuerda = juego(T1, {
  guia: { anda: [[2.6, 6, [1.6, 104.7], [-0.9, 105.2]], [60.4, 62.8, [1.4, 104.6], [1.29, 102.74]]], mira: [[5.4, 1.15], [62.4, -0.26]], hace: mueve(1) },
  chiquitin: { anda: [[2.6, 6.6, [7, 103.8], [9.5, 105.2]], [57.4, 61.2, [7, 104], [4.06, 102.6]]], mira: [[6, -1.15], [60.8, -0.28]], hace: mueve(0) },
  peque: { anda: [[6.2, 9, [0.6, 103.2], [4.3, 105.2]], [20, 21.2, [5.3, 105.2]], [34.2, 35.2, [6.3, 105.2]], [55.6, 60, [4, 103.4], [0.6, 102.8], [-1.29, 103.13]]], mira: [[8.6, 0], [59.6, -0.24]], hace: [...saltando(0), ['cielo', 10.4, 48.8, 0.1], [V.sube, 19.8, 22], ...festeja] },
  peluche: { anda: [[14.6, 18.6, [-4, 107.4], [0.4, 107.9], [2.6, 107.7]], [20, 21.4, [3.3, 105.2]], [34.2, 35, [2.4, 105.2]], [52.8, 58.4, [1.4, 107.6], [-3, 107.6], [-5, 105.38]]], mira: [[18.4, 2.6], [21, 0], [58, 0.02]], hace: [['baila', 10.6, 14.4], [APLAUDE, 10.6, 14.4], [V.sube, 18.8, 20], ...saltando(1), ...festeja] },
  camisita: { anda: [[27.4, 31.8, [-2.6, 102], [1.4, 102], [3.8, 102.5]], [34.6, 36, [4.35, 105.2]], [53, 57.6, [2.4, 102.8], [-1.2, 102.2], [-3.49, 103.82]]], mira: [[31.6, 0.1], [36, 0], [57.4, -0.21]], hace: [[APLAUDE, 10.6, 19.6], ['baila', 10.6, 19.6], [APLAUDE, 22.8, 27], [APLAUDE, 32, 34.2], ...saltando(2), ...festeja] },
});
const H0 = cuerda.hace;
export const PROPIO = { cuerda: { ...cuerda,
  hace(q, u, resto) { const H = H0(q, u, resto), b = salta(q, u); if (b) { H.brinca = b; H.prepara = 0; } return H; },
  /** Los más bajitos brincan más alto, que si no la pisan. */
  cambia(q, u, d) { const b = salta(q, u); return b ? { y: pisoAbajo(d.x, d.z) + (q === 'camisita' ? 0.1 : 0.2) * sin(PI * tope(b / 0.76)) ** 2 } : null; },
} };

const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3(), M = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
/** La cuerda, de dos colores y con sus mangos. En el pasto queda ondulada, entre los dos que la mueven. */
function hazCuerda() {
  const TRAMOS = 72, G = 0.055, m = (o) => o.tubo([[0, 0, 0], [0.5, 0, 0], [1, 0, 0]], G, (x) => (x < 0.02 || x > 0.98 ? '#c98d4b' : Math.floor(x * 36) % 2 ? '#e0483e' : '#fff1dc'), { n: 7, tramos: TRAMOS, tapas: false }), o = pieza(m), g = o.children[0].geometry, p = g.attributes.position, n = g.attributes.normal, de = p.array.slice(), dn = n.array.slice();
  o.traverse((x) => { x.frustumCulled = false; });
  /** Por dónde va, de una punta (0) a la otra (1): cuelga, gira, y nunca pasa por debajo del pasto. */
  const punto = (t, f, k, hay, r) => {
    const b = sin(PI * t) ** 0.6, onda = 0.42 * (1 - tope((hypot(B.x - A.x, B.z - A.z) - 3) / 5)) * sin(PI * t) * sin(PI * 5 * t), s = 0.5 + (t - 0.5) * hay;
    r.lerpVectors(A, B, s);
    r.y += b * (cos(f) > 0 ? 1.5 : 1.75) * cos(f) * k; r.z += b * 1.5 * sin(f) * k + onda;
    r.y = max(r.y, pisoAbajo(r.x, r.z) + 0.05);
    return r;
  };
  return { que: [o], sombra: [], mueve(u, { palma, hay }) {
    const k = entre(1.5, 2.5, 63.2, 64.2, u), f = PI + 2 * PI * vueltas(tope(u, 0, T1)), y = (x, z) => pisoAbajo(x, z) + 0.05;
    palma('guia', 1, QUIETO).getWorldPosition(A).lerp(C.set(1.3, y(1.3, 104.1), 104.1), 1 - k);
    palma('chiquitin', 0, QUIETO).getWorldPosition(B).lerp(C.set(4.3, y(4.3, 104), 104), 1 - k);
    for (let i = 0; i < de.length; i += 3 * 8) {
      const t = de[i], a = punto(max(0, t - 0.01), f, k, hay, N).clone(), b = punto(min(1, t + 0.01), f, k, hay, M);
      b.sub(a).normalize(); N.crossVectors(b, Y).normalize(); const X = M.clone().crossVectors(N, b); punto(t, f, k, hay, C);
      for (let j = i; j < i + 24 && j < de.length; j += 3) { const a1 = de[j + 1] * hay, b1 = de[j + 2] * hay; p.setXYZ(j / 3, C.x + X.x * a1 + N.x * b1, C.y + X.y * a1 + N.y * b1, C.z + X.z * a1 + N.z * b1); n.setXYZ(j / 3, X.x * dn[j + 1] + N.x * dn[j + 2], X.y * dn[j + 1] + N.y * dn[j + 2], X.z * dn[j + 1] + N.z * dn[j + 2]); }
    }
    p.needsUpdate = n.needsUpdate = true;
  } };
}
export const SUYAS = { cuerda: hazCuerda };
