// (830) Lo que se levanta en la montaña tortuga: el arrecife, los campamentos y el camino de losas. Toma el lugar de ../ladera.js.
import * as T from 'three';
import { ARENA_FINA } from './arena-fina.js';
import { arrecife, CAMPO, llegada, porDetras } from './arrecife.js';
import { banderas, brillo } from './camino.js';
import { mate } from './materiales.js';
import { empedrado } from './empedrado.js';
import { halosDeCampo } from './movible.js';
import { rellanos } from './terreno.js';
import { mece } from './tramos.js';
import { Modelo } from './util.js';

export { rio } from './cascada.js';
/** (854) La cara de Marea, con un poco de aire: ningún letrero se le pone encima. Con el teléfono acostado, el de «Tú» le caía en un ojo a media montaña. */
export const caras = () => [-3.8, 0, 3.8].flatMap((x) => [-3.8, 0, 3.8].map((y) => [8 + x, 15.6 + y, 46]));

/** Las losas del camino: arena clara y coral, con conchas en el borde, y a los lados, matas de playa hasta donde empieza ella. */
const LOSAS = { cama: '#e9cf9c', arena: true, losa: ['#fff0d6', '#f3dcb8', '#fff8e8', '#e8cba0'], grada: ['#f4dcb6', '#dcb585', '#e9cca0', '#d3aa7c'], muro: ['#f7b9a0', '#f0a58e', '#ffd0b8', '#e6957f'], canto: { tonos: ['#fff4e4', '#ffd3bd', '#f7e6cc', '#f0b9a6'], cubre: 0.45, alto: 0.22 }, fin: 3, concha: ['#fff4e4', '#f6b9a2', '#ffd9b8', '#f3e0f0'], mata: ['#57a84c', '#86c25a', '#3f8f45'], hastaMata: 12 };
/** De noche el coral guarda algo de luz, y las puntas y los pólipos, un poco más: el muro lo alumbran los faroles y lo que crece en él no puede quedarse a oscuras. */
/**
 * (844) Lo que se pisa, de cerca: el camino de arena, con su grano, sus pisadas y sus conchitas; las gradas, picadas por el salitre; y el murito, de bloques de coral con sus poros. Va encima de la luz, que si no lo
 * ya andado quedaba de un solo naranja. De día la arena se enciende menos, para que siga siendo arena.
 */
const MECE = mece({
  deDia: '*(esArena ? mix(.62, 1., uNoche) : 1.)', cabeza: ARENA_FINA,
  fin: `
    if (vHueso < -1.005) { bool murito = vHueso > -999.; vec2 pq = murito && nm.y < .6 ? vec2(-vHueso, vMundo.y) : vMundo.xz; float fino = max(.012, length(fwidth(pq))*.7);
      if (esArena) diffuseColor.rgb = arena(diffuseColor.rgb, pq*1.35, fino*1.35, 0.);
      else { float cer = smoothstep(.12, .025, fino), g = grano2(pq*1.5), g2 = grano2(pq*1.5 + vec2(.05, .07)), po = smoothstep(.70, .80, ruido(pq*7.3 + 9.)); diffuseColor.rgb *= 1. + (.16*(g - .5) + .8*(g - g2) - .24*po)*cer; }
    }`,
});
const DE_NOCHE = { ...MECE, brillo: `${MECE.brillo} if (vHueso > -.5 && vHueso < 1.5) outgoingLight += diffuseColor.rgb*(vec3(.17,.13,.19) + vec3(.16,.20,.26)*smoothstep(.45, .9, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))))*uNoche;` };
/** Si desde ahí no se ve nada de la pared de atrás: `x` y `z`, dónde está la cámara. */
const tapada = ({ position: { x, z } }) => z > 0 && x > -8 - 0.44 * (z + 16) && x < 15 + 0.62 * (z + 18);
export function refugios() {
  const m = new Modelo(), v = new Modelo(), ha = [], b = [];
  m.chica = 1.2; // desde el pueblo, la sombra de una ramita de coral no se distingue
  llegada(m, v, ha, b, rellanos.cumbre); arrecife(m, v, ha); empedrado(LOSAS, m);
  const malla = new T.Mesh(m.geometria(), mate({}, DE_NOCHE)), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  malla.castShadow = malla.receiveShadow = malla.userData.refleja = true;
  // (842) Lo que crece por detrás se dibuja solo cuando se mira desde atrás: por delante lo tapa la montaña entera.
  const n = new Modelo(), w = new Modelo(); n.chica = m.chica; porDetras(n, w);
  for (const o of [new T.Mesh(n.geometria(), malla.material), new T.Mesh(w.geometria(), vidrio.material)]) { o.receiveShadow = true; o.castShadow = o.material === malla.material; o.layers.set(1); o.onBeforeRender = (_r, _e, c, g) => g.setDrawRange(0, tapada(c) ? 0 : Infinity); o.onBeforeShadow = (_r, _o, c, _s, g) => g.setDrawRange(0, tapada(c) ? 0 : (g.userData.grandes ?? Infinity)); (o.castShadow ? malla : vidrio).add(o); }
  return { malla, vidrio, halos: ha, banderas: banderas(b) };
}
/** Lo que se abre o se enciende al llegar «Tú» a cada campamento (movible.js, llegadas.js). El camino se enciende en sus propias losas. */
export function caminoEncendido() { const G = new T.Group(); G.add(CAMPO.a.malla(), halosDeCampo(CAMPO.h)); return G; }
