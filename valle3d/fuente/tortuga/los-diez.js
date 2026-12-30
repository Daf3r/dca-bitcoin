// (831) La entrada del archivo aparte de la tortuga: los diez que solo viven aquí. El valle la llama cuando ya bajó, con `llegan` (osos.js): desde ahí `oso('cuidadora')` existe.
import * as T from 'three';
import { FIJO, SUELTO } from './costura-mar.js';
import { PORTE_GENTE, SUELTOS_GENTE, vistenGente } from './gente-arrecife.js';
import { vistenGente2 } from './gente-arrecife-2.js';
import { LLENA_GENTE, oficiosGente, PLOMO_GENTE } from './gestos-arrecife.js';
import { LLEGAN } from './gestos-mundo.js';
import { lluviaGente } from './lluvia-arrecife.js';
import { paso } from './util.js';

export * as COSAS from './cosas-arrecife.js';
export { anchos, guiones, invitan, prenden } from './guiones-arrecife.js';
export { MOMENTO_MUNDO, ratoMundo } from './horas-arrecife.js';
export { fino, TURNOS } from './pasos-arrecife.js';
export { deja, SUYAS } from './suyas-arrecife.js';

const { PI, max, sin } = Math, EJE = { x: new T.Vector3(1, 0, 0), z: new T.Vector3(0, 0, 1) }, Q = new T.Quaternion(), Q2 = new T.Quaternion(), M = new T.Matrix4(), N = new T.Matrix4(), W = new T.Vector3();
/** De los que llevan algo suelto (el hueso 8), quién lo guarda con lo de las manos. El machete va en su vaina y los hilos en su arco: esos se quedan. */
const LO_GUARDA = new Set(['cuidadora', 'nidera', 'coralero', 'caracolero', 'redera']);
/** Lo que se le suma al motor de siempre (gestos.js), por fuera: el porte de cada quien, lo que cuelga a plomo, lo que lleva en cada mano y lo que suelta en la arena. */
const mueve = (quien, primero) => (anima, _q, b) => {
  b[0].scale.set(...PORTE_GENTE[quien]);
  const [, cu, , , , , , , su] = b, lado = PLOMO_GENTE[quien], { mecida, arte } = b[0].userData, llena = LLENA_GENTE[quien];
  // Lo de cada mano: sigue a la patita como si fuera parte de ella y, al guardarlo, se encoge en el puño.
  const enMano = [0, 1].map((i) => { const h = b[18 + primero + i], a = arte.brazos[i]; h.matrixAutoUpdate = false; return { h, mano: b[11 + i], f: a.f, puno: new T.Vector3(0, 4.6, 4.8).applyQuaternion(a.giro) }; });
  // Cada quien entra en su oficio y lo deja en un segundo largo (la redera, además, se sienta), no de un cuadro al otro; si el reloj brinca (una foto, volver a la app), ya está como toca.
  const poco = (q, t, de = 'poco') => { const p = b[0].userData[de] ??= { t: -9, k: q }, dt = t - p.t; p.k = dt < 0 || dt > 0.4 ? q : p.k + Math.sign(q - p.k) * Math.min(Math.abs(q - p.k), dt / 1.15); p.t = t; return paso(0, 1, p.k); };
  const va = (t, o = {}) => {
    // `puesto`: cuánto está en su sitio, con lo suyo al lado; de camino, nada. La redera, además, se sienta en la arena. `tiene`: cuánto lleva en las manos, de 1 a 0.
    const tiene = b[0].userData.tiene ?? 1, puesto = poco((o.puesto ?? 0) * (quien === 'redera' ? tiene : 1), t);
    b[0].userData.puesto = puesto; b[0].userData.friega = o.friega && { ...o.friega, k: poco(1, t, 'pocoF') * tiene }; if (!o.friega && b[0].userData.pocoF) poco(0, t, 'pocoF');
    arte.brazos.forEach((a, i) => { a.llena = Boolean(llena[i]) && tiene > 0.5; });
    su.scale.setScalar(1);
    anima(t, quien === 'redera' && puesto ? { ...o, asienta: 0.97 * puesto } : o);
    mecida?.fin?.();
    if (tiene < 1 && LO_GUARDA.has(quien)) su.scale.multiplyScalar(max(1e-4, tiene));
    for (const { h, mano, f, puno } of enMano) {
      M.identity();
      for (let x = mano; x !== b[0]; x = x.parent) { x.updateMatrix(); M.premultiply(x.matrix); }
      const k = max(1e-4, tiene);
      h.matrix.copy(M).multiply(N.makeTranslation(...W.copy(puno).multiplyScalar(1 - k).toArray())).multiply(N.makeScale(k, k, k)).multiply(N.makeTranslation(-f.x, -f.y, -f.z));
      h.matrixWorldNeedsUpdate = true;
    }
    // Las patas de la redera, estiradas y bajas: van debajo de la red y no asoman entre los hilos.
    if (quien === 'redera' && puesto) for (const [p, pie] of [[b[5], b[13]], [b[6], b[14]]]) { p.position.y -= 4.4 * puesto; pie.rotation.x += 0.9 * puesto; pie.scale.setScalar(1 - 0.2 * puesto); }
    if (quien === 'redera') b[0].userData.cosa?.userData.riega(paso(0.3, 1, puesto), mecida?.alza);
    if (lado === undefined) return;
    const { anda = 0, zanco = 0 } = o, i = lado ? 1 : 0;
    Q.copy(cu.quaternion).multiply(b[3 + i].quaternion).multiply(b[9 + i].quaternion).multiply(b[11 + i].quaternion);
    su.quaternion.copy(Q.invert()).multiply(Q2.setFromAxisAngle(EJE.z, mecida.z + sin(t * 1.1) * 0.02 - sin(zanco * 2 * PI) * anda * 0.13)).multiply(Q2.setFromAxisAngle(EJE.x, mecida.x + sin(t * 0.9 + 1) * 0.02));
  };
  return Object.assign(va, { giroDe: anima.giroDe, giroVivo: anima.giroVivo, brazos: anima.brazos, llega: anima.llega });
};
export function visten(c) {
  LLEGAN.oficios = oficiosGente;
  const K = { ...c, FIJO, SUELTO };
  Object.assign(c.SUELTOS, SUELTOS_GENTE);
  Object.assign(c.PRENDAS, lluviaGente(K));
  for (const [q, viste] of Object.entries({ ...vistenGente(K), ...vistenGente2(K) })) c.VESTIR[q] = (m) => {
    // Dos huesos de más, uno por mano. La redera, que se sienta, ya usa el 18 para el regazo (huesos-de-mas.js): los suyos van después.
    const primero = q === 'redera' ? 1 : 0;
    m.piezas = [new T.Matrix4(), new T.Matrix4()];
    m.enMano = [50 + primero, 51 + primero];
    viste(m);
    m.mueve = mueve(q, primero);
  };
}
