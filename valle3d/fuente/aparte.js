// (665) Lo que un mapa trae después de pintar, en su propio archivo (mundos.mjs: `APARTE`): se baja cuando hace falta y no pesa en la portada. Va sin librería: el valle le presta
// la suya y lo que ya tiene (`PRESTA`, que se escribe sola al compilar), y así no hay dos copias de nada. Si no llega, se queda lo de siempre y la próxima vez se intenta de nuevo.
// En las herramientas y en las pruebas, mundos.mjs pone en lugar de este archivo uno que ya lo trae todo.
import { COMO, PRESTA } from './presta.js';

const van = {}, ya = {}, intento = {};
/** «presta» comparte esta consulta con los juegos. Tiene que existir
 * incluso durante el ciclo entre ambos módulos al arrancar. */
export function hay(nombre) { return ya[nombre] ?? null; }
/** Lo baja una sola vez, con la misma versión que el valle. */
export function trae(nombre) {
  if (van[nombre]) return van[nombre];
  const url = new URL(`./valle-3d-${COMO[nombre] ?? nombre}.js`, import.meta.url);
  url.search = new URL(import.meta.url).search;
  // El navegador recuerda un import fallido por su URL. Solo se cambia al volver a pedir ese mismo archivo.
  if (intento[nombre]) url.searchParams.set('reintento', intento[nombre]);
  return van[nombre] = import(url.href)
    .then((m) => (ya[nombre] = m.default((q) => PRESTA[q]())))
    .catch((e) => { intento[nombre] = (intento[nombre] ?? 0) + 1; delete van[nombre]; throw e; });
}
