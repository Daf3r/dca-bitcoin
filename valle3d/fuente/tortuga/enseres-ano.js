// (837) Lo que sale a la plaza en el año, con lo de la playa: el arco de la boda, el pastel, la piñata, la Cruz de Mayo, la alfombra de arena, las flores y las velitas. Lo demás es lo de siempre. Este archivo
// toma el lugar de ../enseres-ano.js. Las piezas llegan en su archivo (fiestas-plaza.js); aquí queda lo que se mueve: las llamas que se apagan y de dónde cuelga la piñata.
import * as T from 'three';
import { conPiezas, luego } from './fiesta-que-llega.js';

export * from '../enseres-ano.js';
export const arco = () => luego('arco'), cruzDeMayo = () => luego('cruzDeMayo'), alfombra = () => luego('alfombra'), flores = (l) => luego('flores', l), velitas = (l) => luego('velitas', l);
export function pastel() {
  const G = new T.Group(), llamas = new T.Group();
  G.add(llamas);
  G.userData.llamas = llamas;
  conPiezas((m) => { const [mesa, luz] = m.pastel(); G.add(mesa); llamas.add(luz); });
  return G;
}
export function pinata() {
  const G = new T.Group(), cuelga = new T.Group(), concha = new T.Group();
  cuelga.position.y = 6.6;
  cuelga.add(concha);
  G.add(cuelga);
  G.userData.cuelga = cuelga;
  // Dónde pega el garrote: la borla de abajo del abanico, del lado de quien le da.
  cuelga.userData.blanco = new T.Vector3(-0.55, -1.78, 0.02);
  conPiezas((m) => { const [marco, papel] = m.pinata(); G.add(marco); concha.add(papel); });
  return G;
}
