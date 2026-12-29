// Una tira de cuero por cada lado de la jáquima. Se doblan por separado aunque
// la escudera las lleve con la misma patita, también cuando se asusta el caracol.
import * as T from 'three';
import { AZULO } from './costura.js';

const V = (x, y, z) => new T.Vector3(x, y, z), N = 6;
// De cada costado, un cuarto de radián hacia la frente. La correa nace en la superficie del collar.
const X = 16.25 * Math.cos(0.25), Y = 33.4 + 12.6 * Math.sin(0.25), Z = 59 - 2.6 * Math.sin(0.25);
const LADOS = [-1, 1].map((l) => {
  const puntos = [[14.9 * l, 33.4, 59], [17.3 * l, 41, 55], [13.8 * l, 47, 54], [-1.25 + l * 0.4, 51.7 + l * 0.4, 59.5 + l]];
  const centro = new T.CatmullRomCurve3(puntos.map((p) => V(...p))).getSpacedPoints(N);
  return { l, puntos, centro };
});
const rumbo = (v, a, i) => v.subVectors(a[Math.min(N, i + 1)], a[Math.max(0, i - 1)]).normalize();

/** La piel y su línea son las mismas del caracol. Cada dos aros, una articulación. */
export const conRiendas = (huesos) => huesos.concat(LADOS.flatMap(({ centro }) => centro.map((p) => [0, ...p])));
export function coseRiendas(m, primero) {
  for (const { puntos } of LADOS) {
    m.hueso = primero;
    m.tubo(puntos, 0.8, AZULO, { n: 5, tramos: N * 2 });
    // Las dos tapas se hacen antes que el tubo. La del final acompaña al puño.
    m.partes.at(-2).attributes.hueso.array.fill(primero + N);
    const h = m.partes.at(-1).attributes.hueso;
    for (let i = 0; i < h.count; i++) h.setX(i, primero + Math.floor(i / 6) / 2);
    primero += N + 1;
  }
}

/** En medidas del caracol. Una punta sigue los dos huesos de la jáquima, la
 * otra el puño cerrado. El arco intermedio deja libres las botas y los ojos. */
export function llevaRiendas(caracol, escudera) {
  const b = caracol.huesos, local = new T.Matrix4(), p = V(), w = V();
  const mano = escudera.da(0, new T.Group(), { dedos: [0, 1, 0], palma: [0, 0, 1] });
  const lados = LADOS.map(({ l, centro }, i) => {
    const desde = b.length - (2 - i) * (N + 1), h = b.slice(desde, desde + N + 1);
    const curva = new T.CatmullRomCurve3([V(), V(), V(), V()]);
    curva.arcLengthDivisions = 32;
    return { l, h, curva, a: h.map((q) => q.position), antes: centro.map((_, k) => rumbo(V(), centro, k)) };
  });
  return () => {
    b[5].updateWorldMatrix(true, false);
    mano.updateWorldMatrix(true, false);
    local.copy(caracol.obj.matrixWorld).invert();
    for (const { l, h, curva, a, antes } of lados) {
      const [salida, costado, alto, fin] = curva.points;
      salida.set(l * X, Y - 17, Z - 42).applyMatrix4(b[4].matrixWorld)
        .lerp(p.set(l * X, Y - 29, Z - 58).applyMatrix4(b[5].matrixWorld), 128 / 255).applyMatrix4(local);
      fin.set(l * 0.65, l * 1.4, 0).applyMatrix4(mano.matrixWorld).applyMatrix4(local);
      costado.copy(salida).add(w.set(l * 3, 7.6, 3));
      alto.set(l * 13.8, fin.y - 4.7, fin.z - 5);
      curva.updateArcLengths();
      for (let i = 0; i <= N; i++) curva.getPointAt(i / N, a[i]);
      for (let i = 0; i <= N; i++) h[i].quaternion.setFromUnitVectors(antes[i], rumbo(p, a, i));
    }
  };
}
