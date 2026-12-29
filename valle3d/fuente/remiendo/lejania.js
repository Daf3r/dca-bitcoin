// (661) Lo lejano del mundo remendado: donde había lomas y bosque, bancos de nube, unos detrás de otros; y el cielo roto, por donde viene el otro mundo. Toma el lugar de ../lejania.js.
import * as T from 'three';
import { sierra } from '../lejania.js';
import { mate } from './materiales.js';
import { lejosDelLago } from './lejos-del-lago.js';
import { otroMundo, pedazosPorLlegar } from './otro-mundo.js';
import { mezcla, paso, ruido } from './util.js';

/** Una fila de lomos redondos, de 0 a 1: así termina por arriba un banco de nubes. */
const bolas = (px, s) => { let h = 0; for (const [w, a] of [[150, 1], [83, 0.6], [41, 0.28]]) { const u = px / w + s * 1.7, f = u - Math.floor(u) - 0.5; h += a * (0.55 + 0.45 * ruido(Math.floor(u) * 3.3, s)) * Math.sqrt(Math.max(0, 1 - 4 * f * f)); } return h / 1.88; };
const banco = (base, alto, s) => (px) => base + 10 - bolas(px, s) * alto * 0.9;
/** El de delante se abre junto al rey y sube a los lados. */
const lado = (px) => mezcla(438, 482, paso(150, 760, px)) - 52 * paso(1400, 1560, px) + 14 * paso(1650, 1960, px) - 10 * paso(2100, 2400, px) - bolas(px, 21) * 22 + 12 - 8 * paso(-100, -500, px);
export function lejania() {
  const G = new T.Group();
  // Una orilla de algodón cálido sobre la sombra malva de cada banco.
  const nube = { frecuencia: 0.009, vuelo: 0.2, luz: '#ffeed3' };
  // Sin mar debajo se les vería el pie: abajo se deshacen en la bruma.
  const de = (sube) => mate({ transparent: true }, { color: `diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), smoothstep(0., .15, uNoche)); diffuseColor.a *= smoothstep(-1., ${sube}., vMundo.y - max(cameraPosition.y - 26., 0.)*1.1);` }), lejos = de(26);
  G.add(
    new T.Mesh(sierra({ ...nube, cresta: (px) => 352 - bolas(px * 0.8, 5) * 60, d: 1250, fondo: 260, filas: 12, abajo: '#9eb3d2', arriba: '#fff0d8', ancho: 0.03, salto: 12 }), lejos),
    new T.Mesh(sierra({ ...nube, cresta: banco(372, 46, 3), d: 1000, fondo: 130, filas: 6, abajo: '#acbfd7', arriba: '#fff6e8' }), lejos),
    new T.Mesh(sierra({ ...nube, cresta: banco(399, 40, 11), d: 830, fondo: 110, filas: 6, abajo: '#a9c9d8', arriba: '#fffaf2' }), lejos),
    new T.Mesh(sierra({ ...nube, cresta: lado, d: 690, fondo: 62, filas: 6, abajo: '#b6dddf', arriba: '#ffffff' }), de(9)),
  );
  for (const o of G.children) o.renderOrder = -3;
  const roto = new T.Group().add(otroMundo(), pedazosPorLlegar());
  roto.traverse((o) => { o.frustumCulled = false; });
  return G.add(roto, lejosDelLago());
}
