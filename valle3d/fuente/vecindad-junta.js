// (634) Los vecinos de la calle nueva, dibujados de una vez. Cada oso son tres dibujos (la piel, el contorno y la sombra): once vecinos eran treinta y
// tres, y con el teléfono acostado el valle se pasaba de su tope. Aquí sus formas se juntan en una sola pieza, con los huesos de todos: tres dibujos
// en total, y cada quien se sigue moviendo por su cuenta con sus propios huesos (gestos.js no se entera).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sombraLigera } from './util.js';

/** Quien no está se encoge hasta no verse. No a cero: el contorno necesita saber hacia dónde mira cada cara. */
const NADA = 1e-4;

/** @param {T.Object3D} G dónde van @param {number} K cuánto mide una unidad del oso, en metros */
export function juntos(G, K) {
  const C = new T.Vector3(), caja = new T.Box3();
  let piezas = [];
  const quita = () => {
    for (const p of piezas) { p.removeFromParent(); p.geometry.dispose(); }
    piezas[0]?.skeleton.dispose();
    piezas = [];
  };
  return {
    /** Vuelve a juntarlos, con los que hayan llegado. */
    arma(todos) {
      quita();
      if (!todos.length) return;
      const huesos = [], dan = [], van = [], linea = [];
      let mat = null, n = 0;
      for (const s of todos) {
        s.talla ??= s.obj.scale.clone();
        s.partes ??= s.obj.children.filter((o) => /** @type {any} */ (o).isSkinnedMesh);
        mat ??= s.partes.map((p) => p.material);
        for (const p of s.partes) p.removeFromParent();
        const g = s.partes[0].geometry.clone(), si = g.attributes.skinIndex.array; // cada quien, con sus huesos en la lista de todos
        for (let k = 0; k < si.length; k++) si[k] += huesos.length;
        van.push(g);
        for (const k of s.partes[1].geometry.index.array) linea.push(k + n);
        n += g.attributes.position.count;
        huesos.push(...s.partes[0].skeleton.bones);
        dan.push(...s.partes[0].skeleton.boneInverses);
      }
      const esq = new T.Skeleton(huesos, dan), piel = sombraLigera(mergeGeometries(van), van), borde = new T.BufferGeometry();
      for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) borde.setAttribute(k, piel.attributes[k]); // los mismos puntos: en la gráfica no ocupan dos veces
      borde.setIndex(linea);
      piezas = [piel, borde].map((g, i) => {
        const o = new T.SkinnedMesh(g, mat[i]);
        o.bind(esq, new T.Matrix4());
        o.scale.setScalar(K); // el grueso del contorno va en las medidas del oso
        o.boundingSphere = new T.Sphere();
        o.castShadow = o.receiveShadow = !i;
        G.add(o);
        return o;
      });
    },
    /** Esconde a quien no está y se coloca donde el más cercano a la cámara, que es quien dice con cuánto detalle se dibujan (detalle.js). */
    pon(todos, ojo) {
      if (!piezas.length) return;
      let cerca = null, d0 = Infinity;
      caja.makeEmpty();
      for (const { obj, talla } of todos) {
        if (!obj.visible) { obj.scale.setScalar(NADA); continue; }
        obj.scale.copy(talla);
        caja.expandByPoint(obj.position);
        const d = ojo ? obj.position.distanceToSquared(ojo) : 0;
        if (d < d0) [cerca, d0] = [obj, d];
      }
      for (const p of piezas) {
        p.visible = Boolean(cerca);
        if (!cerca) continue;
        p.position.copy(cerca.position);
        caja.getCenter(C).sub(p.position);
        p.boundingSphere.set(C.divideScalar(K), (caja.max.distanceTo(caja.min) / 2 + 4.5) / K);
      }
    },
  };
}
