// (862) El rincón del recodo: en vez de los árboles, las matas, el zacate y las piedras de siempre, los de lana y fieltro (ovillo.js), cada uno donde estaba el que reemplaza.
// El prado está en prado-cosido.js; la calle, en sendero.js; la ola y el suelo de la ciudad, en tela.js.
import * as T from 'three';
import { asiento } from './asiento.js';
import { verdeVivo } from './hierbas-vivas.js';
import { PROPIOS } from './lumbres.js';
import { alfiletero, arbolDeOvillos, arbolGrande, florDeBoton, hebras, piedraDeFieltro, PIEZAS, pinoTejido } from './ovillo.js';
import { PISADO } from './prado-cosido.js';
import { Modelo, semilla } from './util.js';

const mio = (x, z) => x > -24 && x < 34 && z > 57 && z < 104;

export function rincon({ piso, veg }) {
  const m = new Modelo(), az = semilla(862), M = new T.Matrix4(), en = (x, z) => { const y = piso(x, z); return Number.isFinite(y) ? y : 0; }, { mapa, marca } = asiento(PISADO), vistos = new Set();
  let k = 0;
  veg.traverse((o) => {
    if (!o.isInstancedMesh || !o.visible) return; // los pétalos del suelo salen solo en su mes
    o.geometry.computeBoundingBox();
    const { max, min } = o.geometry.boundingBox, alto = max.y, hierba = o.userData.raizCorta;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M); const e = M.elements, x = e[12], z = e[14], s = Math.hypot(e[0], e[1], e[2]);
      if (!mio(x, z) || s < 0.01) continue;
      M.elements.fill(0, 0, 11); o.setMatrixAt(i, M);
      const id = `${x.toFixed(1)},${z.toFixed(1)}`; if (vistos.has(id)) continue; vistos.add(id); k++;
      const y = en(x, z);
      if (alto > 2.6) { (o.count < 2 ? arbolGrande : alto > 3.4 ? pinoTejido : arbolDeOvillos)(m, x, y, z, s * 0.98, az, k); marca(x, z, 0.9 * s, 0.7); marca(x, z, 2.1 * s, 0.4); }
      else if (hierba) { if (max.x - min.x > 0 && k % 5 === 0) florDeBoton(m, x, y, z, 0.8 + s * 0.4, az, k); else hebras(m, x, y, z, s * 1.05, az, k); }
      else if (o.geometry.attributes.color && alto < 0.8) { piedraDeFieltro(m, x, y, z, s * 0.95, az); marca(x, z, 0.95 * s, 0.7); }
      else { alfiletero(m, x, y, z, s * 1.05, az, k); marca(x, z, 0.95 * s, 0.7); }
    }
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
