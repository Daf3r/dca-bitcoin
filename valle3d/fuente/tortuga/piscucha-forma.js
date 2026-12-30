// (847) Las piscuchas de la tortuga son mantarrayas de papel. Toma el lugar de ../piscucha-forma.js: los colores, la cola y cómo vuelan son los de siempre.
import { manta } from './piezas-mar.js';
import { mezcla } from './util.js';

const { abs, cos, PI, sin } = Math;
/** El papel de china: su fibra, los dobleces de cuando venía plegado y la orilla, donde va doble y pegado. */
export const GRANO = {
  de: ' varying vec2 vQ;',
  v: ' vQ = position.xy;',
  f: ' vec2 q = vQ*vec2(3.1, 2.3) + .15*sin(vQ.yx*9.); l *= .955 + .05*sin(q.x*31. + 3.*sin(q.y*7.))*sin(q.y*27. + 2.*sin(q.x*11.)) + .05*step(.5, fract(q.x*.5)) + .035*step(.5, fract(q.y*.42)); l *= 1. - .16*(1. - smoothstep(.0, .035, abs(fract(q.x) - .5)))*.5;',
};
/** La orilla de adelante y la de atrás de un ala: `u`, del lomo (0) a la punta (1). La punta mira un poco hacia atrás. */
const delante = (u) => 0.86 + 0.12 * sin(u * PI * 0.9) - 0.98 * u ** 2.3, detras = (u) => -0.95 + 0.86 * sin((u * PI) / 2) ** 0.8 - 0.06 * u;
/** Una mantarraya de papel, con sus varitas y sus dos tirantes. La cola nace en (0, -1.35, 0). `C`: varita, un papel y el otro. */
export function rombo(m, [MAD, A, B]) {
  const N = 8, ANCHO = 1.55, alto = (y) => 0.1 + 1.3 * y, en = (u, v) => [ANCHO * u, alto(mezcla(detras(abs(u)), delante(abs(u)), v)), 0.03 + 0.24 * (1 - abs(u)) * sin(PI * (0.12 + 0.8 * v)) + 0.05 * sin(abs(u) * PI)];
  // Las dos alas: la orilla y la franja del lomo, de un color; lo demás, del otro.
  const orilla = (i, j) => i === 0 || i >= 5 || j >= N - 1;
  for (const l of [-1, 1]) for (let j = 0; j < N; j++) for (let i = 0; i < 6; i++) {
    const c = orilla(i, j) ? B : A;
    m.pon(...manta(1, 1, (b, a) => [...en((l * (j + a)) / N, (i + b) / 6), c], l < 0));
  }
  // Las motas del lomo, recortadas y pegadas por las dos caras: tres en cada ala, más chicas hacia la punta.
  for (const l of [-1, 1]) for (const [u, v, r] of [[0.24, 0.52, 0.15], [0.47, 0.5, 0.115], [0.66, 0.53, 0.08]]) for (const d of [-0.014, 0.014]) {
    const en2 = (a, k) => { const p = en(l * (u + (sin(a) * r * k) / ANCHO), v + (cos(a) * r * k) / 1.3 / (delante(u) - detras(u))); return [p[0], p[1], p[2] + d]; };
    m.pon(...manta(1, 12, (i, j) => [...en2((j / 12) * PI * 2, i), B], l * d < 0));
  }
  // Los dos cuernitos de adelante, doblados hacia el frente, y los ojos.
  for (const l of [-1, 1]) m.pon(...manta(3, 2, (i, j) => { const t = i / 3, k = j - 1; return [l * (0.36 - 0.1 * t * t) + k * (0.14 - 0.07 * t), alto(0.92) + 0.44 * t, 0.1 + 0.16 * t * t, B]; }));
  for (const l of [-1, 1]) m.esfera(0.085, MAD, { x: 0.5 * l, y: alto(0.72), z: 0.2, sz: 0.5, n: 8 });
  const hilo = (r, ...p) => m.tubo(p, r, MAD, { n: 5, tramos: 10, tapas: false }), sube = (p, d) => [p[0], p[1], p[2] + d];
  hilo(0.028, sube(en(0, 1), 0.02), sube(en(0, 0.5), 0.02), sube(en(0, 0), 0.02), [0, -1.36, 0.02]);
  hilo(0.022, ...[-0.98, -0.5, 0, 0.5, 0.98].map((u) => sube(en(u, 0.72), 0.02)));
  for (const y of [0.95, -0.7]) m.tubo([[0, y, 0.2], [0, 0.2, 0.7]], 0.009, MAD, { n: 3, tramos: 1, tapas: false });
}
