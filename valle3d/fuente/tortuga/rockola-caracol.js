// La rockola de caracola: el mismo mueble y las mismas luces, dentro de una concha. El arco de luces, la vitrina, las teclas y la ranura no se mueven; cambia el cuerpo,
// que es de cal rosada con un abanico por copete, dos caracoles a los pies y una bocina de concha.
import { MAR, caracol } from './piezas-mar.js';
import { abanico, conLuz } from './casas.js';

export const COLOR = { MADERA: '#f2b09c', OSCURA: MAR.carey2, ORO: MAR.cal, CREMA: '#fff6e4', TEAL: MAR.poza };
/** `W`, `D`: el ancho y el fondo del mueble; `Z`, por dónde va el frente. */
export function deConcha(m, { W, D, Z }) {
  // El copete: un abanico grande detrás del arco; asoma por los hombros y por arriba.
  m.en({ y: 1.5, z: -0.12 }, () => abanico(m, 1.5, [MAR.coral, MAR.cal], { ancho: 1.02, rayos: 11, n: 3, filas: 7, hondo: 0.1 }));
  m.en({ y: 1.5, z: 0.06, ry: Math.PI }, () => abanico(m, 1.48, [MAR.coral, MAR.cal], { ancho: 1.02, rayos: 11, n: 3, filas: 4, hondo: 0.06 }));
  for (const s of [-1, 1]) m.en({ x: s * (W / 2 + 0.02), y: 0.02, z: 0.22, ry: s > 0 ? 0.5 : 2.6 }, () => caracol(m, { R: 0.3, H: 0.62, C: [MAR.cal, MAR.rosa2, MAR.coral], n: 7, porVuelta: 11, boca: false, fin: 0.12 }));
  m.en({ y: 0.34, z: Z + 0.02, rx: 0.12 }, () => abanico(m, 0.78, [MAR.rosa2, MAR.cal], { ancho: 1.05, hondo: 0.1 })); // la bocina
  m.en({ y: 2.6, z: 0.4 }, () => caracol(m, { R: 0.2, H: 0.44, C: [MAR.miel, MAR.cal, MAR.coral], n: 7, porVuelta: 11, boca: false, fin: 0.12 })); void D;
}
export const PIEZAS = { copete: () => conLuz((m) => deConcha(m, { W: 1.7, D: 0.74, Z: 0.42 })) };
