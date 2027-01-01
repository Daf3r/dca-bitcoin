// Coordenadas que comparten el juego de los cinco y el sembrado del prado.
export const LUGAR = {
  peluche: [-4.88, 105.7, .37], camisita: [-1.72, 104.91, .23], peque: [1.52, 104.71, .15],
  guia: [5.06, 104.3, -.14], chiquitin: [8.68, 104.86, -.36],
};
export const cajonDe = ([x, z, r]) => [x + .46 + 1.25 * Math.sin(r), z + 1.25 * Math.cos(r)];
