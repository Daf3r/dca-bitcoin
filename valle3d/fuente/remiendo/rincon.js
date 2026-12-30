// (862) El rincón del recodo: en vez de los árboles, las matas, el zacate y las piedras de siempre, los de lana y fieltro (ovillo.js), cada uno donde estaba el que reemplaza.
// El prado está en prado-cosido.js; la calle, en sendero.js; la ola y el suelo de la ciudad, en tela.js.
import * as T from 'three';
import { asiento } from './asiento.js';
import { verdeVivo } from './hierbas-vivas.js';
import { PROPIOS } from './lumbres.js';
import { ESCUELA } from '../escuela.js';
import { alfiletero, arbolDeOvillos, arbolGrande, florDeBoton, hebras, piedraDeFieltro, PIEZAS, pinoTejido } from './ovillo.js';
import { PICOTEAN } from './milpa-plano.js';
import { PISADO } from './prado-cosido.js';
import { retira } from './retira.js';
import { Modelo, semilla } from './util.js';

/** Las losas y la cerca de lápices de la escuela (escuela.js): ahí no nace nada. Lo que caía ahí gasta su azar igual, para que lo demás no se mueva. */
const enLaEscuela = (x, z) => { const [a, b, g] = ESCUELA, c = Math.cos(g), s = Math.sin(g), u = Math.abs((x - a) * c - (z - b) * s), v = (x - a) * s + (z - b) * c; return v < 11 && (u < 1.3 || (u < 5.5 && Math.abs(v - 6.75) < 0.6)); };
/** (879) Donde comen los tres pericos: ni alfiletero ni piedra, o comían metidos en uno. */
const dondeComen = (x, z) => PICOTEAN.some((l) => l.some(([a, b]) => Math.hypot(x - a, z - b) < 1.2));
const mio = (x, z) => x > -24 && x < 34 && z > 57 && z < 104;

export function rincon({ piso, veg }) {
  const m = new Modelo(), az = semilla(862), en = (x, z) => { const y = piso(x, z); return Number.isFinite(y) ? y : 0; }, { mapa, marca } = asiento(PISADO), vistos = new Set();
  let k = 0;
  retira(veg, (o, x, z, { elements: e }) => {
    if (!o.visible || !mio(x, z)) return false; // los pétalos del suelo salen solo en su mes
    const { max, min } = o.geometry.boundingBox, alto = max.y, hierba = o.userData.raizCorta, s = Math.hypot(e[0], e[1], e[2]), id = `${x.toFixed(1)},${z.toFixed(1)}`;
    if (!vistos.has(id)) {
      vistos.add(id); k++;
      const y = en(x, z), n = o.instanceMatrix.count, q = enLaEscuela(x, z) ? new Modelo() : m;
      if (alto > 2.6) { (n < 2 ? arbolGrande : alto > 3.4 ? pinoTejido : arbolDeOvillos)(m, x, y, z, s * 0.98, az, k); marca(x, z, 0.9 * s, 0.7); marca(x, z, 2.1 * s, 0.4); }
      else if (hierba) { m.raso = true; /* (876) el zacate no hace sombra en ningún mapa, y este era el que más pesaba en las fiestas */ if (max.x - min.x > 0 && k % 5 === 0) florDeBoton(q, x, y, z, 0.8 + s * 0.4, az, k); else hebras(q, x, y, z, s * 1.05, az, k); m.raso = false; }
      else if (dondeComen(x, z)) (o.geometry.attributes.color && alto < 0.8 ? piedraDeFieltro : alfiletero)(new Modelo(), x, y, z, s, az, k);
      else if (o.geometry.attributes.color && alto < 0.8) { piedraDeFieltro(m, x, y, z, s * 0.95, az); marca(x, z, 0.95 * s, 0.7); }
      else { alfiletero(m, x, y, z, s * 1.05, az, k); marca(x, z, 0.95 * s, 0.7); }
    }
    return true;
  });
  const florece = veg.userData.florece, flor = new T.Color();
  veg.userData.florece = (cual) => { florece(cual); flor.set(cual === 'fuego' ? '#ff6a34' : '#ff93c4'); PROPIOS.uFlor.value.set(flor.r, flor.g, flor.b, cual ? 1 : 0); };
  PROPIOS.uAsiento.value = mapa;
  const o = new T.Mesh(m.geometria(), verdeVivo(PIEZAS));
  o.geometry.addEventListener('dispose', () => mapa.dispose());
  o.name = 'El rincón del recodo';
  o.castShadow = o.receiveShadow = true;
  o.layers.set(1); // lo pequeño no se repite en el espejo del agua
  o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius += 0.6;
  return o;
}
