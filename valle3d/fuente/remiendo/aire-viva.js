// (802) Lo del cielo del mundo remendado: las letras de fieltro, cosidas a mano en su trapo, y lo que dibujan las luces.
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#1f5c49', '#17463a'], filo: '#fff6e2', sombra: 'rgba(28, 22, 48, .6)', halo: 'rgba(28, 22, 48, .35)', chispa: [0.42, 1, 0.76], costura: true, tela: ['#fbf0da', '#2b8f6c', '#d8674e', '#4c7fb8'],
};
const corazon = Array.from({ length: 49 }, (_, i) => { const t = Math.PI + (i / 48) * Math.PI * 2, s = Math.sin(t); return [0.92 * s ** 3, 0.06 + (0.92 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16]; });
/** (804) Aquí las luces cosen un corazón remendado, con su parche. */
export const CIELO = {
  trazos: [corazon, [[0.10, 0.36], [0.62, 0.30], [0.56, -0.14], [0.06, -0.08], [0.10, 0.36]], [[-0.62, 0.26], [-0.42, 0.14]], [[-0.60, 0.04], [-0.36, -0.06]], [[-0.46, -0.16], [-0.24, -0.24]]],
  guino: null, sitio: [-0.44, 0.40, 0.42], letras: [0.36, 0.56], medio: 0.45, chispa: [0.5, 1, 0.8], puntada: true,
};
