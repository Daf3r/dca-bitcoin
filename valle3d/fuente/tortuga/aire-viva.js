// (836) Lo del cielo de la tortuga en la tele: las letras, claras como espuma, y lo que dibujan las luces de cada semana. Toma el lugar de ../aire-viva.js.
/** `chispa`: el verde agua de lo que brilla en el mar de noche. Es también el color de la estela que sube por el camino en un recuerdo (recuerdo-mundo.js). */
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#fbfffb', '#bff3e6'], filo: '#123a5c', sombra: 'rgba(10, 34, 66, .64)', halo: 'rgba(96, 240, 218, .5)', chispa: [0.42, 1, 0.88], costura: false,
};
const { PI, sin, cos } = Math, GIRO = -0.42, C = cos(GIRO), S = sin(GIRO);
/** Todo ladeado, como quien nada hacia arriba y a la derecha. */
const gira = (/** @type {number[][]} */ l) => l.map(([x, y]) => [x * C - y * S, x * S + y * C]);
const arco = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ n) => gira(Array.from({ length: n + 1 }, (_, i) => { const w = a + ((b - a) * i) / n; return [x + rx * cos(w), y + ry * sin(w)]; }));
/** Las de un lado y las del otro: iguales, al espejo. */
const dos = (/** @type {number[][]} */ l) => [gira(l), gira(l.map(([x, y]) => [-x, y]))];
/** (804) Aquí las luces dibujan una tortuga que nada, con sus placas. */
export const CIELO = {
  trazos: [
    arco(0, -0.08, 0.45, 0.56, 0, PI * 2, 30), arco(0, 0.64, 0.17, 0.20, -0.95, PI + 0.95, 13),
    ...dos([[0.34, 0.30], [0.58, 0.44], [0.82, 0.34], [0.97, 0.06], [0.98, -0.16], [0.82, 0.02], [0.62, 0.14], [0.44, 0.12]]), ...dos([[0.30, -0.50], [0.48, -0.60], [0.60, -0.80], [0.46, -0.80], [0.30, -0.70], [0.18, -0.60]]),
    gira([[-0.17, 0.10], [0, 0.20], [0.17, 0.10], [0.17, -0.24], [0, -0.34], [-0.17, -0.24], [-0.17, 0.10]]),
  ],
  guino: null, sitio: [-0.38, 0.38, 0.46], letras: [0.44, 0.60], medio: 0.45, chispa: [0.36, 1, 0.86], puntada: false,
};
