// (802) Lo del cielo del reino: las letras de oro y lo que dibujan las luces.
/** Oro bruñido, con el filo morado. */
export const LETRAS = {
  fuente: 'Fraunces', peso: 700, relleno: ['#fff7da', '#ffcf6a'], filo: '#3b1d5c', sombra: 'rgba(36, 14, 66, .66)', halo: 'rgba(206, 150, 255, .5)', chispa: [1, 0.84, 0.46], costura: false,
};
const arco = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const w = a + ((b - a) * i) / n; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; }), PI2 = Math.PI * 2;
const estrella = (x, y, r) => Array.from({ length: 11 }, (_, i) => { const w = Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.42 : r; return [x + k * Math.cos(w), y + k * Math.sin(w)]; });
/** (804) Aquí las luces dibujan un sombrero de mago, con su estrella. */
export const CIELO = {
  trazos: [arco(0, -0.62, 0.95, 0.24, 2.72, 6.70, 26), [[-0.52, -0.52], [-0.40, -0.12], [-0.24, 0.28], [-0.02, 0.56], [0.22, 0.66], [0.40, 0.56], [0.30, 0.48], [0.20, 0.34], [0.30, 0.0], [0.42, -0.28], [0.52, -0.52]], arco(0, -0.42, 0.48, 0.13, 3.36, 6.06, 12), estrella(-0.62, 0.62, 0.26), estrella(0.72, 0.16, 0.17)],
  guino: null, sitio: [-0.40, 0.42, 0.42], letras: [0.40, 0.62], medio: 0.45, chispa: [1, 0.62, 0.20], puntada: false,
};
