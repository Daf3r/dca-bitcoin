// (834) Lo de la playa de atrás que desde la portada no se ve: el mar que rompe y la vida de la arena. Va en su archivo (playa-tortuga.js), se pide al salir de la portada y, de vuelta en ella, se guarda.
import * as T from 'three';

const PIEZA = 'playa-tortuga', vacia = new T.Group(), cerrada = () => false;
/** Dónde van las olas de este valle: lo hace `deAtras` y lo cuelga playa.js. */
export const OLAS = { al: vacia };
/** Si ahora se ve esa playa y no la llenó la gente: lo preguntan las que anidan (anidan.js). */
export const ATRAS = { libre: cerrada };
/**
 * @param {(m: any) => T.Object3D} vida lo que hay en la arena, con lo que trae el archivo
 * @param {{ hay: (n: string) => any, trae: (n: string) => Promise<any> }} de aparte.js, que lo pasa montar.js: pedirlo desde aquí cambia el orden en que cargan los módulos y el mapa no arranca
 * @returns {T.Group} lo que se quita el día que la playa se llena de gente (playa-gente.js). `userData.mira(si, pide)`: si hay quien pueda verlo (montar.js).
 */
export function deAtras(vida, { hay, trae }) {
  const G = new T.Group(), arena = new T.Group(), olas = OLAS.al = new T.Group();
  let esta = false, viene = false, se = true;
  const pon = (m) => { esta = true; olas.add(m.olas()); arena.add(vida(m)); for (const g of [olas, arena]) g.traverse((o) => { o.layers.set(1); }); };
  G.add(arena); ATRAS.libre = () => se && esta && G.visible;
  // Los dos enlaces públicos son de este montaje hasta que se apague.
  G.userData.suelta = () => { if (OLAS.al === olas) { OLAS.al = vacia; ATRAS.libre = cerrada; } };
  const ya = hay(PIEZA);
  if (ya) pon(ya);
  G.userData.mira = (si, pide) => {
    if (si !== se) arena.visible = olas.visible = se = si;
    if (!si) viene = false; // si no llegó, se intenta la próxima vez que se salga de la portada
    if (!si || esta || viene) return;
    viene = true;
    trae(PIEZA).then((m) => { if (OLAS.al !== olas) return; if (!esta) pon(m); pide?.(); }).catch(() => {});
  };
  return G;
}
