// (904) Lo del cielo de las islas en la tele: las letras, como pintadas en una vela, y lo que dibujan las luces de cada semana. Toma el lugar de ../aire-viva.js.
/** `chispa`: el lila claro de los cristales que cuelgan de las islas. Es también la luz que sube por el camino en un recuerdo (recuerdo-mundo.js). */
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#fffdf6', '#ffe3c2'], filo: '#2f3f6b', sombra: 'rgba(26, 28, 66, .62)', halo: 'rgba(188, 160, 255, .5)', chispa: [0.74, 0.68, 1], costura: false,
};
const { PI, sin } = Math;
/** De un punto a otro con una curva: `panza`, cuánto se infla hacia afuera, como la vela con viento. */
const curva = ([ax, ay], [bx, by], panza, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = panza * sin(t * PI), l = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) * t + ((by - ay) / l) * k, ay + (by - ay) * t - ((bx - ax) / l) * k]; });
/** (804) Aquí las luces dibujan un barquito que navega: el casco, el palo, sus dos velas, el banderín y dos olas. */
export const CIELO = {
  trazos: [
    [...curva([-0.78, -0.34], [-0.44, -0.74], 0.05, 4), ...curva([-0.44, -0.74], [0.40, -0.74], 0.03, 5), ...curva([0.40, -0.74], [0.86, -0.28], 0.06, 5), [-0.78, -0.34]],
    [[0.02, -0.32], [0.02, 0.94]],
    [...curva([-0.06, 0.80], [-0.66, -0.20], -0.14, 11), ...curva([-0.66, -0.20], [-0.06, -0.20], 0.03, 5), [-0.06, 0.80]],
    [...curva([0.10, 0.66], [0.70, -0.18], 0.12, 9), ...curva([0.70, -0.18], [0.10, -0.20], -0.03, 5), [0.10, 0.66]],
    [[0.02, 0.94], [0.30, 0.86], [0.02, 0.78]],
    [...curva([-0.98, -0.88], [-0.66, -0.88], -0.07, 5), ...curva([-0.66, -0.88], [-0.34, -0.88], 0.07, 5)],
    [...curva([0.22, -0.92], [0.54, -0.92], -0.07, 5), ...curva([0.54, -0.92], [0.86, -0.92], 0.07, 5)],
  ],
  guino: null, sitio: [-0.38, 0.36, 0.48], letras: [0.44, 0.58], medio: 0.45, chispa: [0.78, 0.70, 1], puntada: false,
};
