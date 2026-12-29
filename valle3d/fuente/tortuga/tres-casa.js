// (830) Lo que los hermanos tienen siempre en su repisa: la manta, la tablita, la trampilla y su oso, que aquí es de arena. La repisa misma es del arrecife (cumbre-de-coral.js). Toma el lugar de ../tres-casa.js.
import { almohada, manta, osoDeNieve, tablita, trampilla } from './tres-cosas.js';
import { PUESTOS, TABLADO } from './tres-lugares.js';

export { CON_ELLOS, cosasDeRato } from '../tres-casa.js';
/** En el pueblo salen por detrás de las casas: no hay puerta. */
export const PUERTAS = {};
export function casa(m) {
  const en = ([x, y, z, ry], f) => m.en({ x, y, z, ry }, f);
  en(PUESTOS.trampilla, () => trampilla(m, undefined, ['#ecd09b', '#f6e6c0']));
  en(PUESTOS.manta, () => manta(m, TABLADO, TABLADO.z - PUESTOS.manta[2]));
  en(PUESTOS.almohada, () => almohada(m));
  en(PUESTOS.tablita, () => tablita(m, undefined, '#5b86c9'));
  en(PUESTOS.osoDeNieve, () => osoDeNieve(m, ['#eed3a0', '#d9b57c']));
  return [];
}
