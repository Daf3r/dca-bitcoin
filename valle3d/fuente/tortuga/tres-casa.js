// (830) Lo que los hermanos tienen siempre en su repisa: la manta, la tablita, la trampilla y su oso, que aquí es de arena. La repisa misma es del arrecife (cumbre-de-coral.js). Toma el lugar de ../tres-casa.js.
import { U } from './materiales.js';
import { ANEMONA, laAnemona, nada, pececito } from './pozas.js';
import { almohada, manta, osoDeNieve, salpicadura, tablita, trampilla } from './tres-cosas.js';
import { PUESTOS, TABLADO } from './tres-lugares.js';
import { mezcla } from './util.js';
import { unCangrejo } from './vida-playa.js';

export { CON_ELLOS } from '../tres-casa.js';
/** (832) La poza de la marea: los tres peces que siempre dan vueltas, el que brinca y su salpicadura, la anémona que se encoge si la tocan y el cangrejo que sale a la orilla (ratos-marea.js: `cosasDeLaPoza`). */
export function cosasDeRato(suelta, agua) {
  const peces = [0, 1, 2].map(() => suelta(pececito)), flor = suelta(laAnemona), salta = salpicadura(0.42, agua), cangrejo = unCangrejo();
  salta.malla.geometry.addGroup(0, Infinity, 0); // cambia en cada cuadro: que nadie la junte con otras
  flor.position.set(...ANEMONA);
  return {
    piezas: [...peces, flor, salta.malla, cangrejo.malla],
    mueve(cosas) {
      const c = cosas?.poza, r = U.uReloj.value, v = c?.salta ?? 0;
      peces.forEach((o, i) => { const [x, y, z, ry] = nada(i, r), alza = i ? 0 : 3.6 * v * (1 - v); o.position.set(x, y + alza, z); o.rotation.set(0, ry + (alza ? 0 : 0.16 * Math.sin(r * 7 + i)), !i && v ? mezcla(0.95, -0.95, v) : 0); o.scale.setScalar(1 - 0.12 * i); });
      const e = c?.encoge ?? 0; flor.scale.set(1 - 0.42 * e, 1 - 0.5 * e, 1 - 0.42 * e);
      if (c?.salpica) { const [hace, n] = c.salpica, [x, y, z] = nada(0, r - hace); salta.malla.position.set(x, y - 0.02, z); salta.malla.scale.setScalar(n); }
      salta.mueve(c?.salpica ? c.salpica[0] / 0.8 : 0);
      cangrejo.pon(c?.cangrejo);
    },
  };
}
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
