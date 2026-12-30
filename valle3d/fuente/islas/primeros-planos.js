// El modo foto puede mirar los oficios que siguen de guardia. Dos
// ángulos por puesto para que quepan la herramienta y la cara en movimiento.
import * as T from 'three';

const TOMAS = {
  lucho: [[[66.4,45.42,3.29],[59.2,43.6,-6.51],31], [[66.4,45.42,3.29],[59.2,43.6,-6.51],38.3]],
  jiro: [[[42.5213,54.15,-7.0884],[36.8077,49.4467,-9.7774],39.14], [[42.5213,54.15,-7.0884],[36.8077,49.4467,-9.7774],51.89]],
  marina: [[[42.6,47.94,-13.2],[36.4609,46.4861,-13.6567],35.28], [[42.6,47.94,-13.2],[36.4609,46.4861,-13.6567],51.89]],
  santi: [[[50.41,45.42,0.3],[49.4828,43.5747,-3.4249],42.87], [[50.635,46.002,1.413],[49.4539,43.5724,-3.4174],60.48]],
  runa: [[[45.4,45.65,-5.48],[45.38,45.0611,-9.0916],51.29], [[45.361,46.0985,-3.1465],[45.3403,45.0446,-9.0884],50.57]],
  tobi: [[[40.81,45.34,12.65],[35.9103,41.7238,5.5348],33.6], [[40.81,45.34,12.65],[35.9103,41.7238,5.5348],46.96]],
  zeno: [[[14.97,45.08,-14.25],[15.3461,41.8912,-18.132],55.35], [[14.671,47.199,-11.7735],[15.3986,41.8746,-18.1106],53.8]],
  bruno: [[[14.84,50.71,-4.87],[13.7695,44.4963,-7.9048],30.59], [[15.032,52.645,-4.111],[13.7739,44.5054,-7.9213],55.82]],
  ulises: [[[27.9449,56.73,-5.6609],[30.2339,55.5602,-12.6584],30.24], [[29.0741,57.93,-5.4106],[30.2649,55.6114,-12.6812],63.75]],
  ferran: [[[19.74,18.64,35.22],[16.475,12.0785,28.2681],33.94], [[19.74,18.64,35.22],[16.475,12.0785,28.2681],50.47]],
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
