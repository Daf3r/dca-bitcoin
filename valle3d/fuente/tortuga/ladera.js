// (830) Lo que se levanta en la montaña tortuga: el arrecife, los campamentos y el camino de losas. Toma el lugar de ../ladera.js.
import * as T from 'three';
import { arrecife, CAMPO, llegada } from './arrecife.js';
import { banderas, brillo } from './camino.js';
import { mate } from './materiales.js';
import { empedrado } from './empedrado.js';
import { halosDeCampo } from './movible.js';
import { rellanos } from './terreno.js';
import { MECE } from './tramos.js';
import { Modelo } from './util.js';

export { rio } from './cascada.js';
export { caras } from '../ladera.js';

/** Las losas del camino: arena clara y coral, con conchas en el borde, y a los lados, matas de playa hasta donde empieza ella. */
const LOSAS = { cama: '#e9cf9c', arena: true, losa: ['#fff0d6', '#f3dcb8', '#fff8e8', '#e8cba0'], grada: ['#f4dcb6', '#dcb585', '#e9cca0', '#d3aa7c'], muro: ['#f7b9a0', '#f0a58e', '#ffd0b8', '#e6957f'], canto: { tonos: ['#fff4e4', '#ffd3bd', '#f7e6cc', '#f0b9a6'], cubre: 0.45, alto: 0.22 }, fin: 3, concha: ['#fff4e4', '#f6b9a2', '#ffd9b8', '#f3e0f0'], mata: ['#57a84c', '#86c25a', '#3f8f45'], hastaMata: 12 };
export function refugios() {
  const m = new Modelo(), v = new Modelo(), ha = [], b = [];
  llegada(m, v, ha, b, rellanos.cumbre); arrecife(m, v, ha); empedrado(LOSAS, m);
  const malla = new T.Mesh(m.geometria(), mate({}, MECE)), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  malla.castShadow = malla.receiveShadow = malla.userData.refleja = true;
  return { malla, vidrio, halos: ha, banderas: banderas(b) };
}
/** Lo que se abre o se enciende al llegar «Tú» a cada campamento (movible.js, llegadas.js). El camino se enciende en sus propias losas. */
export function caminoEncendido() { const G = new T.Group(); G.add(CAMPO.a.malla(), halosDeCampo(CAMPO.h)); return G; }
