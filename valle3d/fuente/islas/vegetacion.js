// Una sola siembra de frutales. Conservan el material de las copas del
// valle, su respuesta a la estación y el registro de troncos de la cámara.
import { vegetacion as bosque, redondo, siembra } from '../vegetacion.js';
import { deHojas } from './arboleda.js';
import { altura } from './terreno.js';
import { frutales } from './alameda.js';

export * from '../vegetacion.js';

export function vegetacion(franjas) {
  const g=bosque(franjas), arboles=frutales(altura);
  const grupo=siembra(redondo(3),deHojas(.34),arboles);
  grupo.name='Frutales de la laguna';
  grupo.frustumCulled=true;
  g.add(grupo);
  g.userData.troncos.push(...arboles);
  return g;
}
