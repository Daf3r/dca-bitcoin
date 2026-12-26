// (652) Los gestos del reino. Toma el lugar de ../gestos-mundo.js.
import { PARADAS } from './terreno.js';
import { paso } from './util.js';

const { sin, PI } = Math;
/** Cuánto inclina la regadera, de 0 a 1: el agua sale con esto (gente.js). */
export const riega = (t) => { const u = (((t - 3) % 17) + 17) % 17; return paso(1, 2, u) * (1 - paso(5, 6, u)); };
/** Quien guarda la puerta alza el farol y recorre el camino con la mirada; quien hierra sopesa el martillo; quien ordena los libros se asoma a la pila, y quien cuida
 * el árbol riega y luego lo mira. */
export const oficiosMundo = ({ cada, mueve, inclina, zurdo, diestro, su, casa }) => ({
  guarda(t, k) {
    const [g, u] = cada(t, 15, 3, 5, 0.9), a = g * k;
    mueve(diestro, 0, a * 4, a * 2);
    return [-a * 0.04, a * 0.42 * sin((u - 0.5) * 1.5), 0];
  },
  herrera(t, k) {
    const [g, u] = cada(t, 12, 2, 3.2, 0.5), a = g * k * sin(u * PI) ** 2;
    mueve(diestro, 0, a * 8, a * 2);
    inclina(diestro, -a * 0.42);
    return [g * k * 0.12, g * k * 0.12, 0];
  },
  bibliotecaria(t, k) {
    const [g, u] = cada(t, 14, 6, 4, 0.8), y = g * k * (1.3 + 0.4 * sin(u * 2.4));
    su.position.set(casa.x, casa.y + y, casa.z);
    for (const a of [zurdo, diestro]) mueve(a, 0, y, 0);
    return [g * k * 0.24, 0, g * k * 0.1 * sin(u * 1.6)];
  },
  jardinera(t, k) {
    // La acerca a la maceta y, ya encima, la inclina; al acabar la endereza antes de bajarla, y levanta la vista al árbol.
    const [g, u] = cada(t, 17, 3, 7, 1.2), [m] = cada(t, 17, 11.6, 4.2, 0.9), a = g * k, b = m * k, v = riega(t) * k;
    mueve(diestro, -a * 3, a * 8, a * 15);
    inclina(diestro, v * (0.72 + 0.03 * sin(u * 2.6)));
    mueve(zurdo, a * 3, a * 2, a * 3);
    return [a * 0.16 + v * 0.08 - b * 0.3, a * 0.34 - b * 0.8, a * 0.05 + b * 0.06];
  },
});
export const sueltosMundo = (mano) => ({ guarda: [mano, [33, 42, 18]], herrera: [mano, [32, 44, 18]], jardinera: [mano, [36, 36.4, 14]] });

/** Cada 13 segundos, como saluda siempre. */
const VUELTA = 13, pasa = (t, desde, dura) => { const u = (((t - desde) % VUELTA) + VUELTA) % VUELTA; return paso(0, 0.8, u) * (1 - paso(dura - 0.8, dura, u)); };
/** Los campamentos, en PARADAS: 0 es la plaza. Recién llegado se para unos pasos adelante (terreno.js: `enCamino`). */
const PUERTA = 1, ARBOL = 2, cerca = (s, i) => s > PARADAS[i] - 3.5 && s < PARADAS[i] + 5;
/** En la puerta saluda a quien la guarda; bajo el árbol, lo mira. */
export const enCampamento = (s, t) => (cerca(s, PUERTA) ? { gira: 0.5 * pasa(t, 3.2, 5) } : cerca(s, ARBOL) ? { saluda: 0, cielo: 1.3 * pasa(t, 4, 5), gira: -0.18 * pasa(t, 4, 5) } : null);
/** Quien guarda la puerta le contesta, un momento después. */
export const contesta = (quien, s, t) => (quien === 'guarda' && cerca(s, PUERTA) ? { saluda: pasa(t, 5, 3.6), gira: -0.4 * pasa(t, 4.4, 4.8) } : {});
