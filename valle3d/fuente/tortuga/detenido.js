// (834) «Tú», detenido en una parada de la tortuga (../en-su-parada.js). Aquí no guarda el palo en la mano: lo clava en la arena, al lado del sendero, y si hace falta deja también la mochila
// (lo-que-deja.js). Llega con los lugares de la orilla (orilla-tortuga.js); hasta entonces camina como siempre. Toma el lugar de ../detenido.js.
import { PLAYA } from './orilla-lugares.js';

/** @param {any} o @returns {any} */
export const detenido = (o) => {
  let suyo = null;
  const el = () => suyo ??= PLAYA.detenido?.(o) ?? null;
  return {
    deja: () => el()?.deja(), suelta: (q) => el()?.suelta(q), arregla: (dt) => el()?.arregla(dt),
    ropa: (x) => el()?.ropa(x) ?? '-suelta', mueve: (...a) => el()?.mueve(...a) ?? null,
    get libre() { return el()?.libre ?? false; }, get ocupado() { return el()?.ocupado ?? false; },
  };
};
