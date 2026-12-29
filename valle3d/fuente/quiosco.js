// Medidas de la plaza junto al quiosco. El reino comparte su arquitectura con el valle
// y tiene su propia entrada, más ancha para que pase el heraldo con el banderín.
import * as T from 'three';
import { rampaDelQuiosco } from './rampa-quiosco.js';
import { altura } from './terreno.js';

// La osezna adulta avisa de la tormenta desde aquí. Al brincar
// roza los 5,13 m. La cara inferior del techo queda a 5,25 m y el farol
// se cuelga por delante, fuera de su alcance.
export const BANCA = -41.6, ALERO = 1.23, FAROL = -0.66, TARIMA = 0.88;
// El primer foco sale del capitel, justo por debajo de las tejas.
export const gancho = (lado, y = 0) => [-44.2 + lado * (2.15 * Math.cos(Math.PI / 8) + 0.15), y + 3.52 + ALERO, 96.6 + 2.15 * Math.sin(Math.PI / 8)];
// Se turnan en el fondo y dejan libre el paso del gato junto a la banca.
export const PUESTOS = { osezna: [-44.59, 95.73, 0.08], osezno: [-44.59, 95.73, 0.08] };
// Se asoma por el vano oblicuo antes de salvar el respaldo de la banca.
export const gatoDelQuiosco = (piso, [x, , z, ry]) => ({
  en: [x, piso + TARIMA, z, ry],
  baja: [[-43.45, piso + TARIMA, 97.22], [-41.8, piso, 100.12]],
  saltos: [.1, .88],
});
// El gato sale hacia la banca. Quien viene del callejón entra por detrás,
// entre los postes 6 y 7, y mantiene el eje hasta terminar la pendiente.
const X = -44.2, Z = 96.6, rampa = rampaDelQuiosco(TARIMA, 1.8, altura);
export const TRASERA = { tramo: 6, huella: rampa.huella, maceta: [-46.68, 94.56, 0.44] }, asienta = rampa.asienta;
export const poste = (i) => (i * Math.PI) / 4 + (i === 6 ? -0.5 : i === 7 ? 0.5 : 0);
export const medioArco = (i) => (poste(i + 1) - poste(i)) / 2;

export function alAbrigo(piso) {
  const paso = X - 0.04, vano = {
    // El paso junto a la ceiba queda estrecho para la falda al girar.
    // Desde la plaza se rodea el tronco antes de buscar el pasamanos.
    via: [
      [X, Z - 1.34], [paso, rampa.borde], [paso, rampa.pie], [paso, rampa.pie - 0.57],
      [X - 0.4, rampa.pie - 1.56], [X - 0.28, 89.35], [-43.68, 88.26], [-42.1, 87.8], [-40.65, 87.56],
      [-39.25, 87.85], [-37.45, 89.24], [-37.58, 91.75], [-37.66, 92.76], [-38.32, 94.9], [-38.57, 95.98], [-38.6, 97.3],
    ],
    radio: Z - rampa.pie, altura: (z) => rampa.altura(z, piso),
  };
  return { y: piso + TARIMA, sube: [-38.42, 98.66], vano };
}

export function tarima(m, r, piso) {
  // Las ocho caras se conservan a cualquier nivel de detalle. Así la rampa
  // encuentra siempre el mismo canto. El escalón de delante sigue en su sitio.
  m.pon(new T.CylinderGeometry(r + 0.2, r + 0.25, 0.75, 8), '#e8cfa0', { y: 0.37 });
  m.pon(new T.CylinderGeometry(r + 0.36, r + 0.36, 0.16, 8), '#fff1d6', { y: 0.8 });
  m.cil(0.62, 0.62, 0.5, '#e8cfa0', { y: 0.2, z: r + 0.2, n: 4, ry: 0.785 });
  rampa.pon(m, piso);
  rampa.pasamanos(m, piso);
}
