// (841) Cuándo llega la cría: su archivo se baja con el valle ya pintado y entra ya nadando, cuando la tarjeta gráfica la tiene lista. Si no baja, se intenta otra vez al rato.
import * as T from 'three';
import { DEJAN } from './cascada.js';
import { TORTUGAS } from './nombres.js';

const PIEZA = 'cria-tortuga', V = new T.Vector3();
/** @param {{ hay: (n: string) => any, trae: (n: string) => Promise<any>, compila: (l: any[]) => Promise<any>, vive: () => boolean, pide: () => void }} de */
export function criaQueLlega({ hay, trae, compila, vive, pide }) {
  const G = new T.Group(); let ella = null, viene = false;
  const pon = (m, deUna) => { ella = m.cria(); if (!deUna) { ella.visible = false; compila(ella.children).then(() => { ella.visible = true; pide(); }); } G.add(ella, m.asomados()); };
  const ya = hay(PIEZA);
  if (ya) pon(ya, true);
  return {
    grupo: G,
    mueve(s, doce) { if (!ella) return; ella.userData.mueve(s, doce); const q = ella.userData.donde(doce); DEJAN.ver = ella.visible && q.x > 0 && (q.mira > 0 || q.hunde > 0); },
    /** El dedo en (x, y): si cae en ella, contesta. `cerca(p, r)`: si ese punto del valle queda a menos de `r` metros del dedo. */
    toca(cerca, s) { if (!ella?.visible || !(cerca(ella.userData.cabeza(V), 3.6) || cerca(ella.userData.lomo(V), 4.8))) return null; ella.userData.toca(s); return TORTUGAS.cria; },
    cabeza: (nombre) => (ella?.visible && nombre === TORTUGAS.cria ? ella.userData.cabeza(V) : null),
    baja(veces = 4) { if (ella || viene) return; viene = true; trae(PIEZA).then((m) => { if (vive() && !ella) pon(m, false); }).catch(() => { if (veces) setTimeout(() => this.baja(veces - 1), 12000); }).finally(() => { viene = false; }); },
  };
}
