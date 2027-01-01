// La carpa, los saludos y el acompañante de la orilla nacen con el paseo.
// La portada puede cambiar las preferencias incluso antes de tener red.
import { hay } from './aparte.js';

export function gente(ori, ...args) {
  const piezas = hay('orilla-islas');
  if (piezas) return piezas.gente(ori, ...args);
  const espera = new Map();
  const visita = {
    get base() { return ori.tu.en; },
    hace: '', dentro: false, abajo: false, carpa: null, tres: [], osos: [],
    mueve: () => -1, destruye: () => espera.clear(),
  };
  for (const k of ['ponCompanero', 'abriga', 'prepara', 'saludan', 'llego']) {
    visita[k] = (...a) => { espera.set(k, a); };
  }
  ori.recibe = ({ gente }) => {
    Object.defineProperties(visita, Object.getOwnPropertyDescriptors(gente(ori, ...args)));
    for (const [k, a] of espera) visita[k](...a);
    espera.clear();
  };
  return visita;
}
