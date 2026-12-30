// (841, 843) Las tres tortugas, para quien las toca: cuál contesta y dónde va su nombre. Y cuándo llega la cría: su archivo se baja con el valle ya pintado y entra ya nadando, cuando la tarjeta gráfica la tiene lista. Si no baja, se intenta otra vez al rato.
import * as T from 'three';
import { BRUMA, tocaABruma } from './bruma.js';
import { CABEZA, caraViva, enLaCabeza, tocaLaCara } from './cara-viva.js';
import { fechaDeHoy } from './cria-rutas.js';
import { TORTUGAS } from './nombres.js';
import { enciendeElMar } from './noches.js';

const PIEZA = 'cria-tortuga', V = new T.Vector3();
/** @param {{ hay: (n: string) => any, trae: (n: string) => Promise<any>, compila: (l: any[]) => Promise<any>, vive: () => boolean, pide: () => void }} de */
export function criaQueLlega({ hay, trae, compila, vive, pide }) {
  const G = new T.Group(); let ella = null, anidan = null, nacen = null, arriban = null, viene = false, deUna1 = false;
  const pon = (m, deUna) => { ella = m.cria(); if (!deUna) { ella.visible = false; compila(ella.children).then(() => { ella.visible = true; pide(); }); } anidan = m.anidan({ compila, pide }); nacen = m.bajanCrias({ compila, pide }); arriban = m.arribada({ compila, pide }); deUna1 = deUna; G.add(ella, m.asomados(), anidan.grupo, nacen.grupo, arriban.grupo); };
  const ya = hay(PIEZA);
  if (ya) pon(ya, true);
  return {
    grupo: G,
    // De mediodía en adelante la app cuenta los segundos hacia la medianoche que viene, en negativo (dia-3d.js: desdeLasDoce); aquí todo va de 0 a 86 400.
    mueve(s, de, tu) { const doce = ((de % 86400) + 86400) % 86400; caraViva(doce, tu); enciendeElMar(); if (!ella) return; ella.userData.mueve(s, doce); anidan.mueve(s, doce, fechaDeHoy, deUna1); nacen.mueve(s, doce, fechaDeHoy, deUna1); arriban.mueve(s, doce, fechaDeHoy, deUna1); },
    /** El dedo en (x, y): si cae en una, contesta. `cerca(p, r)`: si ese punto del valle queda a menos de `r` metros del dedo. */
    toca(cerca, s) {
      if (cerca(V.fromArray(enLaCabeza(CABEZA)), 7)) { tocaLaCara(); return TORTUGAS.mama; }
      if (ella?.visible && (cerca(ella.userData.cabeza(V), 3.6) || cerca(ella.userData.lomo(V), 4.8))) { ella.userData.toca(s); return TORTUGAS.cria; }
      { const n = anidan?.toca(cerca, s) ?? arriban?.toca(cerca, s); if (n) return n; }
      if (cerca(V.fromArray(BRUMA), 36)) { tocaABruma(s); return TORTUGAS.lejana; }
      return null;
    },
    cabeza: (nombre) => (nombre === TORTUGAS.mama ? V.fromArray(enLaCabeza([8, 21.5, 44])) : nombre === TORTUGAS.lejana ? V.set(BRUMA[0], 44, BRUMA[2]) : ella?.visible && nombre === TORTUGAS.cria ? ella.userData.cabeza(V) : anidan?.cabeza(nombre, V) ?? arriban?.cabeza(nombre, V) ?? null),
    baja(veces = 4) { if (ella || viene) return; viene = true; trae(PIEZA).then((m) => { if (vive() && !ella) pon(m, false); }).catch(() => { if (veces) setTimeout(() => this.baja(veces - 1), 12000); }).finally(() => { viene = false; }); },
  };
}
