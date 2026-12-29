// (831) La entrada del archivo aparte de la tortuga: los diez que solo viven aquí. El valle la llama cuando ya bajó, con `llegan` (osos.js): desde ahí `oso('cuidadora')` existe.
import * as T from 'three';
import { FIJO, MANO_D, MANO_I, SUELTO } from './costura-mar.js';
import { PORTE_GENTE, SENTADOS_GENTE, SUELTOS_GENTE, vistenGente } from './gente-arrecife.js';
import { vistenGente2 } from './gente-arrecife-2.js';
import { LLENA_GENTE, oficiosGente, PLOMO_GENTE } from './gestos-arrecife.js';
import { LLEGAN } from './gestos-mundo.js';

const { PI, sin } = Math, EJE = { x: new T.Vector3(1, 0, 0), z: new T.Vector3(0, 0, 1) }, Q = new T.Quaternion(), Q2 = new T.Quaternion();
/** Lo que se le suma al motor de siempre (gestos.js), por fuera: el porte de cada quien, lo que cuelga a plomo y lo que suelta en la arena. */
const mueve = (quien, libre) => (anima, _q, b) => {
  b[0].scale.set(...PORTE_GENTE[quien]);
  const [, cu, , , , pi, pd, , su] = b, lado = libre ? undefined : PLOMO_GENTE[quien], mecida = b[0].userData.mecida;
  const va = (t, o = {}) => {
    anima(t, o);
    // Sentada en la arena, no en una orilla: las patas no cuelgan.
    if (quien === 'redera' && !libre) { pi.rotation.set(0.1, 0, 0); pd.rotation.set(0.1, 0, 0); }
    mecida?.fin?.();
    if (lado === undefined) return;
    const { anda = 0, zanco = 0 } = o, i = lado ? 1 : 0;
    Q.copy(cu.quaternion).multiply(b[3 + i].quaternion).multiply(b[9 + i].quaternion).multiply(b[11 + i].quaternion);
    su.quaternion.copy(Q.invert()).multiply(Q2.setFromAxisAngle(EJE.z, mecida.z + sin(t * 1.1) * 0.02 - sin(zanco * 2 * PI) * anda * 0.13)).multiply(Q2.setFromAxisAngle(EJE.x, mecida.x + sin(t * 0.9 + 1) * 0.02));
  };
  return Object.assign(va, { giroDe: anima.giroDe, giroVivo: anima.giroVivo, brazos: anima.brazos, llega: anima.llega });
};
/** Cada quien, con lo suyo; y con `-libre`, sin nada en las manos y de pie, para la misa y las fiestas. */
export function visten(c) {
  LLEGAN.oficios = oficiosGente;
  const K = { ...c, FIJO, SUELTO, MANO_I, MANO_D };
  Object.assign(c.SUELTOS, SUELTOS_GENTE);
  for (const q of SENTADOS_GENTE) c.SENTADOS.add(q);
  for (const [q, viste] of Object.entries({ ...vistenGente(K), ...vistenGente2(K) })) for (const libre of [false, true]) c.VESTIR[libre ? `${q}-libre` : q] = (m) => {
    m.libre = libre;
    viste(m);
    m.mueve = mueve(q, libre);
    if (!libre) LLENA_GENTE[q].forEach((si, i) => { m.brazos[i].llena = Boolean(si); });
  };
}
export const guiones = () => ({}), invitan = {}, anchos = {}, prenden = [], MOMENTO_MUNDO = {}, ratoMundo = () => '';
