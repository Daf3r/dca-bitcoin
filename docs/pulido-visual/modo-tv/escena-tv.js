// Lo que se suma al valle para los bocetos de la tele. Se compila con valle-tv.mjs, dentro de valle3d/fuente (de ahí las rutas).
import * as T from 'three';
import { montar as monta } from './montar.js';
import { letrero } from './letrero-tv.js';

export async function montar(lienzo, op) {
  const antes = op.alArmar;
  let armado;
  op.alArmar = (a) => { armado = a; antes?.(a); };
  const v = await monta(lienzo, op);
  // El letrero de la versión B se planta al pedirlo; `pinta` va con el reloj de la escena.
  let puesto;
  const planta = () => { if (!puesto) { puesto = letrero(armado); const b = armado.e.onBeforeRender; armado.e.onBeforeRender = (...q) => { b?.(...q); puesto.pinta(performance.now() / 1000); }; } return puesto; };
  Object.assign(window, { __valle: v, __armado: armado, __T: T });
  Object.defineProperty(window, '__letrero', { configurable: true, get: planta });
  return v;
}
