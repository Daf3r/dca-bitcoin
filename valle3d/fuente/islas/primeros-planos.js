// El modo foto puede mirar los oficios que siguen de guardia. Dos
// ángulos por puesto para que quepan la herramienta y la cara en movimiento.
import * as T from 'three';

const TOMAS = {
  lucho: [[[66.4,45.42,3.29],[59.2,43.6,-6.51],31], [[66.4,45.42,3.29],[59.2,43.6,-6.51],38.3]],
  jiro: [[[44.8,49.6,-6.55],[36.8,48.57,-10.7],45.5], [[44.8,49.6,-6.55],[36.9323,48.7875,-11.2946],81.6]],
  marina: [[[42.6,47.94,-13.2],[36.4609,46.4861,-13.6567],35.28], [[42.6,47.94,-13.2],[36.4609,46.4861,-13.6567],51.89]],
  santi: [[[50.41,45.42,0.3],[49.4828,43.5747,-3.4249],42.87], [[50.635,46.002,1.413],[49.4539,43.5724,-3.4174],60.48]],
  runa: [[[49.272,46.18,-7.1055],[45.5317,45.0915,-9.2086],39.74], [[49.272,46.18,-7.1055],[45.5317,45.0915,-9.2086],73.94]],
  tobi: [[[40.81,45.34,12.65],[35.9103,41.7238,5.5348],33.6], [[40.81,45.34,12.65],[35.9103,41.7238,5.5348],46.96]],
  zeno: [[[15.529,43.9,-13.8019],[15.4088,41.8281,-18.0676],58.56], [[15.296,44.7,-12.901],[15.3635,41.8235,-18.0759],88.47]],
  bruno: [[[14.84,50.71,-4.87],[13.7695,44.4963,-7.9048],30.59], [[15.032,52.645,-4.111],[13.7739,44.5054,-7.9213],55.82]],
  ulises: [[[27.9449,56.73,-5.6609],[30.2339,55.5602,-12.6584],30.24], [[29.0741,57.93,-5.4106],[30.2649,55.6114,-12.6812],63.75]],
  ferran: [[[24.0592,14.75,31.3379],[16.7519,12.3201,28.3928],33.43], [[24.0592,14.75,31.3379],[16.7519,12.3201,28.3928],48.67]],
};

export function enSuPuesto(s) {
  return s.obj.visible && s.k > .98 && s.actual === s.puesto &&
    Math.hypot(s.puesto.x - s.obj.position.x, s.puesto.z - s.obj.position.z) < 1.8;
}

// El marco de una foto suele quedar más arriba o más a la izquierda
// que el centro del lienzo. La misma corrección sirve al verla y al guardar.
export function encuadraPuesto(ellos, id, [x, y, w, h], an, al) {
  if (!(w > 0 && h > 0) || !ellos.some(s => s.quien === id && enSuPuesto(s))) return null;
  const aspecto = w / h, dePie = aspecto < .95;
  const [p, o, grados] = TOMAS[id][+dePie];
  const margen = Math.max(1, (dePie ? 390 / 844 : 1.23) / aspecto);
  const fov = 360 / Math.PI * Math.atan(Math.tan(grados * Math.PI / 360) * al / h * margen);
  return {
    p: new T.Vector3(...p), o: new T.Vector3(...o), fov, aire: 0, cerca: .12, pisa: 0,
    dx: (an - w) / 2 - x, dy: (al - h) / 2 - y,
  };
}
