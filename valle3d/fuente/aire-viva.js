// (802) Las letras que salen en el cielo cuando se encienden los faroles de cada semana (tele-ideas.js), y lo que ellos dibujan. Cada mapa trae las suyas (reino/, remiendo/).
/** Las letras: crema, con el resplandor de quien las escribe. `chispa`: el color de las luciérnagas, y el de la luz que sube por el camino en un recuerdo (brasa.js). */
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#fffaf0', '#ffe9bf'], filo: '#5b2f22', sombra: 'rgba(52, 24, 38, .62)', halo: 'rgba(255, 188, 92, .55)', chispa: [1, 0.86, 0.42], costura: false,
};
const arco = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const w = a + ((b - a) * i) / n; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; }), PI2 = Math.PI * 2;
/** (804) Lo que dibujan las luces de los faroles: `trazos`, de -1 a 1; `sitio`, su centro y su medio alto en la pantalla; `letras` y `medio`, dónde va lo que se lee. Aquí, un osito que guiña. */
export const CIELO = {
  trazos: [arco(0, -0.12, 0.76, 0.70, 0.98, 2.16, 9), arco(-0.60, 0.56, 0.30, 0.30, -0.05, 3.90, 14), arco(0, -0.12, 0.76, 0.70, 2.52, 6.90, 34), arco(0.60, 0.56, 0.30, 0.30, -0.76, 3.19, 14), arco(0, -0.34, 0.33, 0.24, 0, PI2, 18), [[-0.10, -0.24], [0.10, -0.24], [0, -0.36], [-0.10, -0.24]], arco(-0.31, 0.10, 0.075, 0.10, 0, PI2, 8), arco(0.31, 0.10, 0.075, 0.10, 0, PI2, 8)],
  /** El ojo que guiña (centro y tamaño), y los trazos que van sin línea. */
  guino: [0.31, 0.10, 0.10], solas: [6, 7], sitio: [-0.36, 0.36, 0.50], letras: [0.46, 0.58], medio: 0.45, chispa: [1, 0.60, 0.15], puntada: false,
};
