// (665) Lo que un mapa trae después de pintar, en su propio archivo (mundos.mjs: `APARTE`): se baja cuando hace falta y no pesa en la portada. Va sin librería: el valle le presta
// la suya y lo que ya tiene (`PRESTA`, que se escribe sola al compilar), y así no hay dos copias de nada. Si no llega, se queda lo de siempre y la próxima vez se intenta de nuevo.
// En las herramientas y en las pruebas, mundos.mjs pone en lugar de este archivo uno que ya lo trae todo.
import { COMO, PRESTA } from './presta.js';

const van = {}, ya = {};
/** Lo que ya llegó, o nada. */
export const hay = (nombre) => ya[nombre] ?? null;
/** Lo baja una sola vez, con la misma versión que el valle. */
export const trae = (nombre) => (van[nombre] ??= import(`${new URL(`./valle-3d-${COMO[nombre] ?? nombre}.js`, import.meta.url).href}${new URL(import.meta.url).search}`)
  .then((m) => (ya[nombre] = m.default((q) => PRESTA[q]))).catch((e) => { delete van[nombre]; throw e; }));
