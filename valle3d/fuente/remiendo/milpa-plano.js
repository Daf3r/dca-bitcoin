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
    [17.6, 93.79, 25.84, 87.66], [18.54, 94.32, 22.92, 87.24], [20.56, 94.77, 24.54, 88.41],
  ]) lleva(matas, x, z, a, b, .1);
  for (const [x, z, a, b] of [
    [22.8, 93.76, 24.76, 94.83], [24.06, 92.69, 25.4, 92.83], [23.62, 92.29, 24.62, 93.69],
  ]) lleva(juncos, x, z, a, b, .05);
  const coloca = (lista, raiz) => {
    for (const p of lista) {
      const [x, , z] = p;
      if (x < 15.36 || x > 24 || z < 88.45 || z > 96.58) continue;
      // Por delante salen las cuerdas que amarran la carpa. Dejar la mata
      // hacia las capitas o a la orilla, donde tampoco pasa el sembrador.
      const t = x + Math.sin(x * 6.3 + z * 7.1) * .35;
      if (z >= MILPA.z && x > 19) mueve(p, 24.01 + (z - MILPA.z) * .116, 91.42 + (t - 19) * .62, raiz);
      else {
        // La capa del espantapájaros cae por detrás de la costura.
        const borde = t > 16.36 && t < 20.1 ? 87.12 : 87.97;
        mueve(p, 15.55 + (t - 15.36) * .95, borde + (z - MILPA.z) * .09, raiz);
      }
    }
  };
  coloca(hierbas, .03);
  coloca(flores, .015);
}
