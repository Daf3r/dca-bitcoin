// Ellos cambian de ropa, de edad o de oficio y se les puede escoger uno
// por uno. Sus mallas siguen separadas. Solo los índices son de la escena,
// para que una tele lejana no cambie el primer plano de la portada.
import * as T from 'three';
import { OSITOS } from '../../../app/static/ositos-familia.js';
import { deCerca, deViaje, indicesLejanos } from './perfiles-de-oso.js';

const PLAZA = Object.keys(OSITOS);

export function vistenPlaza({ VESTIR }) {
  for (const q of PLAZA) VESTIR[q] = deViaje(VESTIR[q]);
}

function dibujo(malla, lejos, sombra) {
  const original = malla.geometry, g = new T.BufferGeometry();
  // La piel y la línea conservan sus mismos puntos, colores y articulaciones.
  Object.assign(g.attributes, original.attributes);
  Object.assign(g.userData, original.userData);
  const indice = original.index.clone().setUsage(T.DynamicDrawUsage);
  g.setIndex(indice);
  malla.userData.entera = true;
  malla.geometry = g;
  return {
    g,
    cambia(cerca) {
      const caras = cerca ? original.index.array : lejos;
      indice.array.set(caras);
      indice.count = caras.length;
      indice.clearUpdateRanges();
      indice.addUpdateRange(0, caras.length);
      indice.needsUpdate = true;
      g.userData.grandes = cerca ? original.userData.grandes : sombra;
    },
  };
}

function deUno(s) {
  const partes = s.obj.children.filter(o => o.isSkinnedMesh);
  let prendas, cerca;
  return ojo => {
    // También al recuperar una ropa de la familia que ya estuvo antes.
    if (partes[0].geometry !== prendas?.[0].g) {
      if (prendas) for (const p of prendas) p.g.dispose();
      const { piel, borde, grandes } = indicesLejanos(s);
      prendas = [dibujo(partes[0], piel, grandes), dibujo(partes[1], borde)];
      cerca = true;
    }
    if (!s.obj.visible || deCerca(s, ojo, cerca) === cerca) return;
    cerca = !cerca;
    for (const p of prendas) p.cambia(cerca);
  };
}

export function miraPlaza(v) {
  const mira = v.todos.filter(s => PLAZA.includes(s.quien)).map(deUno);
  const anima = v.anima;
  v.anima = (t, donde, quieto, ojo) => {
    anima(t, donde, quieto, ojo);
    for (const elige of mira) elige(ojo);
  };
}
