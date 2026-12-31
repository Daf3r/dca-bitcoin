// (830) El suelo de la playa de la tortuga: el lago entra en ensenadas, la arena baja más despacio y el bejuco se riega en manchones. Toma el lugar de ../suelo-suyo.js.
import { altoDe, dentroDe, FORMA } from './forma.js';
import { sinMatas } from './monte.js';
import { fbm, mezcla, paso, tope } from './util.js';

const NACIENTE_MAR = [...FORMA.suyo.COSTAS[1], [260, 200], [260, -90], [74, -90]];
/** Las ensenadas: [en qué x, medio ancho, cuánto entran]. */
const ENTRA = [[6, 9, 22], [40, 7, 17], [26, 6, -13], [54, 6, -15], [-9, 5.5, -11], [-25, 6, 0.9], [-39, 6.4, 20], [74, 9, -10]];
export const entra = (x) => ENTRA.reduce((s, [c, w, h]) => s + h * Math.exp(-(((x - c) / w) ** 2)), 0);
export const alLago = (h, q) => mezcla(mezcla(h, Math.min(h, -0.2), paso(-15, -0.5, q)), -4.6, paso(0.5, 11, q));
/** El arroyo no se pierde en la arena: da otra vuelta y sale al mar por la ensenada de este lado. */
export const sigueArroyo = [[38.3, 119.6], [38.6, 121.6], [40.4, 123.7], [42.6, 125.9], [43.1, 128.4], [42, 130.9], [41.3, 133.6], [41.4, 136.6]];
/** Por el naciente, detrás del palmar, la playa termina en su propia costa. Y en el claro donde la tele planta su letrero cuando el de siempre está ocupado (`letrero-tele.js: CLAROS.b`), la loma no le tapa la tabla de abajo, y la arena sube al pie de su último poste, para que no se salga de lo que enseña la tele: hasta `ALTO`, lo mismo que en los otros mapas, y también donde queda ese poste cuando el letrero se agranda en una ventana angosta (859). */
const ALTO = 1.02;
/** La duna del último poste, de donde está a donde queda si el letrero crece. */
const alPoste = (h, x, z) => { const k = tope(((x - 24.9) * 4.2 + (z - 130.5) * 2.25) / 22.7); return mezcla(h, Math.max(h, ALTO), paso(4.4, 0.8, Math.hypot(x - 24.9 - 4.2 * k, z - 130.5 - 2.25 * k))); };
export const alCosta = (h, x, z) => { if (x < 118) return z < 124.5 || z > 135 ? h : alPoste(mezcla(h, Math.min(h, ALTO), paso(12, 8.4, Math.abs(x - 14.2)) * paso(124.5, 127.2, z) * paso(135, 131.4, z)), x, z); const d = -dentroDe(NACIENTE_MAR, x + 1.5 * Math.sin(z * 0.31), z); return d > 0 ? Math.max(-4.6, mezcla(Math.min(h, 0.4), -0.6, tope(d / 3)) - d * 0.5) : Math.min(h, 0.4 - d * 0.3); };
export const hunde = (z) => 9 * paso(124, 138, z);

/** Un punto junto a la terraza donde se para «Tú» en los 100 mil (`arrecife.js: descanso`): `u`, a lo largo; `v`, hacia afuera. */
const alPie = (u, v) => [-21.29 + u * Math.cos(-0.325) + v * Math.sin(-0.325), 55.15 - u * Math.sin(-0.325) + v * Math.cos(-0.325)];
/** Los cantos de cada losa: el filo de arriba y el pie, con puntos seguidos para que la pared salga limpia. */
export function puntosDelMonte({ altura, libre, pone }) {
  // Al pie de la terraza de la aleta la arena cae de golpe a la playa: la malla la dobla justo delante del muro, y no en diagonal por dentro de él.
  for (const [r, cada] of [[-0.55, 0.7], [0.05, 0.62], [0.7, 0.9]]) for (let i = 0; i * cada <= 5.4 + 2 * r; i++) { const [x, z] = alPie(-2.65 - r + i * cada, 2.8 + r); if (libre(x, z, 0.4)) pone(x, z); }
  // Donde el suelo se corta debajo del carey y donde el arrecife se apoya en él: dos hileras juntas, arriba y al pie, y la pared baja a plomo por dentro.
  const { en, filo, COSTAS } = FORMA.suyo;
  // Las costas del poniente y del naciente, en hileras.
  for (const C of COSTAS) C.slice(1).forEach(([bx, bz], i) => { const [ax, az] = C[i], L = Math.hypot(bx - ax, bz - az), cala = az < -26 && ax > -112, n = Math.round(L / (cala ? 1 : 2)); for (let k = 0; k < n; k++) for (const d of cala ? [-7, -3.4, -1.6, -0.7, 0.1, 0.9, 1.9, 3.4, 6.6] : [-7, -3.4, -1.2, 0.8, 3.2, 6.6]) { const x = mezcla(ax, bx, k / n) + ((bz - az) / L) * d, z = mezcla(az, bz, k / n) - ((bx - ax) / L) * d; if (x > -149 && x < 164 && libre(x, z, cala ? 0.6 : 1.3)) pone(x, z); } });
  // Debajo de la aleta que descansa, el suelo se corta: sus hileras a cada lado, arriba, en el filo y al pie, para que la pared baje por dentro de ella. Con los puntos sueltos, un triángulo salía por el costado como una carpa (842).
  { const A = FORMA.suyo.ALETAS[0]; for (let i = 0; i < A.length - 1; i++) { const [ax, az, , ar] = A[i], [bx, bz, , br] = A[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 0.8); for (let k = 0; k < n; k++) for (const l of [-1, 1]) for (const d of [-0.5, 0, 0.62, 1.4, 2.4]) { const r = mezcla(ar, br, k / n) * 0.78 + d, x = mezcla(ax, bx, k / n) + ((bz - az) / L) * l * r, z = mezcla(az, bz, k / n) - ((bx - ax) / L) * l * r; if (ar > 2 && libre(x, z, 0.42)) pone(x, z); } } }
  for (let i = 0; i < 300; i++) { const a = i * 1.2; for (const d of [-0.006, 0.012]) { const [x, , z] = en(a, filo(a) + d); if (libre(x, z, 0.5)) pone(x, z); } }
  for (let i = 0; i < 170; i++) { const a = (i / 170) * 2 * Math.PI, c = Math.cos(a); for (const d of [0.988, 1.012]) { const x = 7 + c * d * (c < 0 ? 32 : 26), z = -9 + Math.sin(a) * d * 17.5; if (libre(x, z, 0.45)) pone(x, z); } }
  for (const l of FORMA.losas) for (let i = 0; i < l.p.length; i++) {
    const [ax, az] = l.p[i], [bx, bz] = l.p[(i + 1) % l.p.length], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 0.8));
    const giro = dentroDe(l.p, (ax + bx) / 2 + ((bz - az) / L) * 0.1, (az + bz) / 2 - ((bx - ax) / L) * 0.1) > 0 ? 1 : -1, nx = ((bz - az) / L) * giro, nz = (-(bx - ax) / L) * giro;
    for (let k = 0; k < n; k++) for (const d of [-(l.b ?? 0) - 0.04, -0.03, 0.9, 1.9, 3]) {
      const x = mezcla(ax, bx, k / n) + nx * d, z = mezcla(az, bz, k / n) + nz * d, y = altoDe(l, x, z);
      if (d > 0 && (k % 2 || y < 4)) continue;
      if (Math.abs(altura(x, z) - y) < 0.7 && libre(x, z, d > 0 ? 0.7 : 0.5)) pone(x, z);
    }
  }
}
export function puntosDeLaOrilla({ costa, libre, pone, x0, x1 }) {
  const cerca = (x, d) => x > -54 && x < 66 && Math.abs(d) < 5;
  for (const d of [-13, -9, -6, -4.6, -3.4, -2.2, -1, 0.2, 1.6, 3.8, 6.6]) for (let x = x0; x < x1; x += cerca(x, d) ? 0.9 : 2.2) { const z = costa(x) + d; if (z > 122 && libre(x, z, cerca(x, d) ? 0.7 : 1.5)) pone(x, z); }
}
/** Dónde corre el bejuco: 1, un manchón; 0, arena. Lo usan el suelo, para pintar la sombra de las guías, y las matas, para ponerse encima. */
export function sembrado(x, z, { camino, rio }) {
  if (z < 24 || z > 127 || sinMatas(x, z) || (x > 9 && x < 29 && z > 66 && z < 84)) return 0;
  return paso(0.565, 0.64, fbm(x * 0.085 + 31, z * 0.105 + 12, 3)) * paso(24, 34, z) * paso(0.2, 0.7, camino(x, z) - 1.8) * paso(1.6, 3.2, rio(x, z)) * (1 - paso(-13, -20, x) * paso(84, 88, z) * paso(125, 122, z)) * paso(127, 122.5, z);
}
export const mojado = (_x, _z, d) => Math.max(paso(4.2, 1.7, d.bajo), paso(1.75, 0.95, d.alto), paso(2.3, 0.5, d.laguna), paso(2.6, 1.2, d.arroyo));
/** Junto al mirador de la perla, el descanso ensancha las gradas hacia afuera: ahí se para, con el valle detrás. Al llegar se va haciendo a un lado en cinco metros: en tres, parecía un brinco. */
export const seAparta = (p, s, paradas) => {
  const d = s - paradas[2] - 4.5, u = tope(1 + (d < 0 ? d / 5 : -d / 3)), q = 1.5 * u * u * (3 - 2 * u);
  p.x += 0.16 * q; p.z += 0.99 * q;
  return p;
};
