// (783) A la derecha del telar, entre las capitas y el lugar de la carpa.
// u y v cuentan surcos, como en milpa.js. Acercamos los surcos al coserlos
// sin cambiar el tamaño de los tallos, de las mazorcas ni de las hojas.
export { enMilpa as reservaAnterior } from '../milpa-plano.js';

export const MILPA = { x: 19.58, z: 91.71, ry: 0, an: 9.6, al: 5 };
const costado = u => .64 * u + .18 * Math.tanh(4 * u);
export const aqui = (u, v) => [MILPA.x + costado(u), MILPA.z + .815 * v];
export const enMilpa = (x, z, r = 0) => Math.abs(x - MILPA.x) < costado(MILPA.an / 2) + r && Math.abs(z - MILPA.z) < .815 * MILPA.al / 2 + r;

// La persona que cosecha y el canasto quedan delante del botón, sin pisar
// el paso de los hermanos a la loma. Las tres aves comen al otro extremo.
export const FAENA = { espanta: [18.22, 88.74], peon: [15.96, 96], canasto: [18.42, 95.86] };
export const PICOTEAN = [
  [[21.9, 96.3], [20.43, 96.05], [23.2, 95.97]],
  [[21.45, 96.78], [19.92, 97.08], [23.47, 96.78]],
  [[21.07, 96.12], [19.75, 96.26], [22.54, 96.6]],
  [[21.88, 95.71], [20.46, 96.75], [23.38, 96.09]],
];

// A cada raíz sorteada le corresponde un sitio al margen. Dejar entre las
// hojas el espacio que ocupan al abrirse y entre las puntas y la lona el que
// necesitan las cuerdas de la carpa. La primera pareja es el pie original y
// la segunda su nuevo sitio. La ladera cae tres centímetros más bajo la
// primera flor, que necesita ese tanto más de raíz para tocar la tierra.
export const BROTES = {
  hierbas: [
    [15.452, 93.576, 12.45, 89.86], [16.759, 92.999, 13.6, 89.98], [16.889, 92.516, 13.25, 85.3],
    [17.182, 93.27, 13.25, 89.07], [17.533, 93.705, 14.4, 88.84], [17.713, 94.134, 14.06, 84.96],
    [17.991, 96.031, 14.86, 84.39], [18.308, 92.279, 14.98, 88.04], [18.514, 93.511, 17.51, 84.05],
    [18.728, 92.931, 16.13, 84.05], [19.462, 95.074, 27.17, 91.46], [19.534, 91.328, 16.81, 83.14],
    [20.048, 92.231, 15.78, 87.93], [20.148, 94.469, 30.96, 88.15], [20.944, 90.633, 22.68, 88.04],
    [21.058, 96.019, 27.28, 90.55], [21.628, 89.521, 17.85, 82.68], [21.639, 92.881, 24.18, 98.07],
    [22.474, 92.074, 25.56, 86.33], [22.476, 94.217, 30.96, 86.44], [22.682, 93.055, 23.6, 87.81],
    [22.688, 91.484, 29.24, 87.7], [22.765, 96.098, 27.28, 89.75], [22.955, 94.777, 24.29, 92.94],
    [22.996, 94.259, 30.5, 85.42], [23.149, 94.398, 29.81, 86.44], [23.322, 88.913, 24.52, 87.24],
    [23.408, 93.714, 13.14, 91.12], [23.834, 91.435, 28.55, 83.94], [23.85, 90.039, 28.89, 85.42],
    [23.859, 91.01, 29.81, 84.39],
  ],
  flores: [
    [17.189, 92.616, 16.59, 87.81, .045],
    [21.358, 96.119, 27.4, 92.14], [21.928, 89.621, 24.41, 91.35],
    [23.065, 96.198, 24.18, 95.56], [23.449, 94.498, 24.29, 97.27],
  ],
};

/** El mismo sembrado sale del sorteo. Las matas bordean los retazos, los
 * juncos siguen la orilla y las briznas que había dentro salen al margen.
 * Recalculamos la altura de cada raíz antes de ajustar la malla de suelo. */
export function alBorde({ matas, juncos, hierbas, flores }, altura) {
  const mueve = (p, x, z, raiz) => p.splice(0, 3, x, altura(x, z) - raiz, z);
  const lleva = (grupo, x, z, a, b, raiz) => {
    const pie = grupo.find(([u, , w]) => Math.hypot(u - x, w - z) < .014);
    if (pie) mueve(pie, a, b, raiz);
  };
  for (const [x, z, a, b] of [
    [14.75, 91.33, 14.57, 91.74], [16.56, 90.9, 14.96, 90.12],
    [17.6, 93.79, 25.84, 87.66], [18.54, 94.32, 27.62, 86.83], [20.56, 94.77, 24.54, 88.41],
  ]) lleva(matas, x, z, a, b, .1);
  for (const [x, z, a, b] of [
    [22.8, 93.76, 24.76, 94.83], [24.06, 92.69, 25.4, 92.83], [23.62, 92.29, 24.62, 93.69],
  ]) lleva(juncos, x, z, a, b, .05);
  for (const [x, z, a, b] of BROTES.hierbas) lleva(hierbas, x, z, a, b, .03);
  for (const [x, z, a, b, raiz = .015] of BROTES.flores) lleva(flores, x, z, a, b, raiz);
}
