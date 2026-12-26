// (665) La orilla del mundo remendado: la de siempre (../orilla.js), con sus lugares en otro archivo (orilla-remiendo.js). Se baja en cuanto alguien la prepara, que es con el valle ya pintado o al ir
// a ella. Mientras no llega, la cámara espera, igual que espera a que la orilla esté hecha. Si falla tres veces seguidas no se deja esperando a nadie: se ve el prado, con su sendero y sus letreros,
// y los lugares entran la próxima vez que no se la esté mirando. Toma el lugar de ../orilla.js.
import { hay, trae } from './aparte.js';
import { orilla as laDeSiempre } from '../orilla.js';
import { ARBOLES, LUGARES } from './orilla-lugares.js';

export { X0, Z0 } from '../orilla.js';
const PIEZAS = 'orilla-remiendo', FALLOS = 3, ESPERA = 1500; // cuántas veces, y cuánto se espera después de la primera, en milisegundos; cada vez, el doble
const llena = (m) => { Object.assign(LUGARES, m.LUGARES); Object.assign(ARBOLES, m.ARBOLES); };

export function orilla(op) {
  const ya = hay(PIEZAS);
  if (ya) llena(ya);
  const o = laDeSiempre(op);
  if (ya) return o;
  const { pon, prepara, llego, destruye } = o, { get: alcanzado } = Object.getOwnPropertyDescriptor(o, 'alcanzado');
  let m = null, listos = false, sinEllos = false, vienen = false, fallos = 0, hasta = 0, puesto = null, llegada = null;
  /** Llegaron: la lista se hace otra vez, ya con sus lugares. */
  const entran = () => {
    if (!m || listos || (sinEllos && o.grupo.visible)) return;
    llena(m); listos = true;
    if (puesto) { const [d, nav] = puesto; pon(d, !nav); pon(d, nav); llego(llegada); } // con otra Navidad y con la suya: así nada de lo que hubiera se queda
  };
  const baja = () => {
    if (m) { entran(); return; }
    if (vienen || performance.now() < hasta) return;
    vienen = true;
    trae(PIEZAS).then((q) => { m = q; if (puesto) entran(); }).catch(() => { hasta = performance.now() + ESPERA * 2 ** Math.min(fallos++, 5); }).finally(() => { vienen = false; });
  };
  return Object.defineProperties(Object.assign(o, {
    pon(...a) { puesto = a; pon(...a); if (m) entran(); },
    llego(q) { llegada = q; llego(q); },
    prepara(ms) { if (!listos) { baja(); sinEllos ||= !listos && fallos >= FALLOS; } return (listos || sinEllos) && prepara(ms); },
    destruye() { puesto = null; destruye(); },
  }), { alcanzado: { get: () => (listos || sinEllos ? alcanzado() : null) } }); // antes no se sabe dónde se acampa: cada lugar dice su sitio
}
