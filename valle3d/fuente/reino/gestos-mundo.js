// (652) Los gestos del reino. Toma el lugar de ../gestos-mundo.js.
import { PARADAS } from './terreno.js';
import { paso } from './util.js';

const { sin, PI } = Math;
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
    const [g, u] = cada(t, 17, 3, 5, 0.9), [m] = cada(t, 17, 9.4, 4.6, 0.9), a = g * k, b = m * k;
    mueve(diestro, -a * 7, a * 9, a * 10);
    inclina(diestro, a * (0.5 + 0.07 * sin(u * 3)));
    mueve(zurdo, a * 3, a * 2, a * 3);
    return [a * 0.2 - b * 0.3, a * 0.16 - b * 0.55, b * 0.06];
  },
});
export const sueltosMundo = (mano) => ({ guarda: [mano, [33, 42, 18]], herrera: [mano, [32, 44, 18]], jardinera: [mano, [37, 25.4, 13]] });

/** Cada 13 segundos, como saluda siempre. */
const VUELTA = 13, pasa = (t, desde, dura) => { const u = (((t - desde) % VUELTA) + VUELTA) % VUELTA; return paso(0, 0.8, u) * (1 - paso(dura - 0.8, dura, u)); };
/** Los campamentos, en PARADAS: 0 es la plaza. Recién llegado se para unos pasos adelante (terreno.js: `enCamino`). */
const PUERTA = 1, ARBOL = 2, cerca = (s, i) => s > PARADAS[i] - 3.5 && s < PARADAS[i] + 5;
/** En la puerta saluda a quien la guarda; bajo el árbol, lo mira. */
export const enCampamento = (s, t) => (cerca(s, PUERTA) ? { gira: 0.5 * pasa(t, 3.2, 5) } : cerca(s, ARBOL) ? { saluda: 0, cielo: 1.3 * pasa(t, 4, 5), gira: -0.18 * pasa(t, 4, 5) } : null);
/** Quien guarda la puerta le contesta, un momento después. */
export const contesta = (quien, s, t) => (quien === 'guarda' && cerca(s, PUERTA) ? { saluda: pasa(t, 5, 3.6), gira: -0.4 * pasa(t, 4.4, 4.8) } : {});
