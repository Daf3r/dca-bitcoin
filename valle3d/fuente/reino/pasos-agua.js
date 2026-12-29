// Cuatro apoyos alternos para dar media vuelta con el balancín. En el giro corto basta uno por pie.
import * as T from 'three';
import { mezcla, paso, tope } from './util.js';

const { PI, sin, cos, sqrt, max, abs } = Math;
const EJE = new T.Vector3(0, 1, 0), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
const pie = new T.Vector3(), cadera = new T.Vector3(), base = new T.Matrix4(), q = new T.Quaternion(), giroPie = new T.Quaternion();

// La pata que queda al lado del giro se adelanta primero. El siguiente apoyo la rebasa.
function huella(fase, primero, largo) {
  const inicio = primero ? 0 : 1, t = fase - inicio, u = tope(t < 2 ? t : t - 2);
  const a = largo ? (primero ? 0.36 : 0.61) : 1;
  const k = mezcla(u * u * (3 - 2 * u), u ** 3 * (10 - 15 * u + 6 * u * u), 0.23);
  return [t < 2 ? a * k : mezcla(a, 1, k), sin(PI * u) ** 2];
}

export function giraConAgua(o, { desde, giro, u, k }) {
  if (k <= 0 || abs(giro) < 1e-4) return;
  const b = o.huesos, largo = abs(giro) > 1.2, n = largo ? 4 : 2;
  // El cuerpo se inclina con inercia. Los dos apoyos se fijan en el suelo de la plaza.
  const angulo = o.obj.rotation.y + b[0].rotation.y;
  const actual = Math.atan2(sin(angulo - desde), cos(angulo - desde));
  const fase = u <= 0 ? 0 : u >= 1 ? n : n * mezcla(u, tope(actual / giro), 0.13);
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, [gana, levanta] = huella(fase, giro * l > 0, largo);
    const abre = largo ? sin(PI * gana) : 0, a = giro * gana - actual;
    const punta = a + l * 0.32 * abre, r = l * (9.6 + 1.45 * abre);
    // La suela descalza baja 7,2 unidades desde el tobillo. La pierna siempre mide trece.
    pie.set(r * cos(a), 7.2 + 1.92 * levanta, -r * sin(a));
    const d = (pie.x - 9.6 * l) ** 2 + pie.z ** 2;
    cadera.set(l * 9.6, pie.y + sqrt(max(0, 13 * 13 - d)), 0);
    Y.subVectors(cadera, pie).normalize();
    X.set(cos(punta * 0.4), 0, -sin(punta * 0.4));
    Z.crossVectors(X, Y).normalize();
    X.crossVectors(Y, Z);
    q.setFromRotationMatrix(base.makeBasis(X, Y, Z));
    const pierna = b[5 + i];
    pierna.position.lerp(cadera, k);
    pierna.quaternion.slerp(q, k);
    b[13 + i].quaternion.slerp(q.invert().multiply(giroPie.setFromAxisAngle(EJE, punta)), k);
  }
}

/** La aguadora anda descalza. El apoyo cambia del talón al dedo que toca primero al inclinar el pie.
 * Se proyectan las cuatro elipsoides de patas() en osos.js sobre la vertical. */
export function planta(o) {
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, pierna = o.huesos[5 + i], tobillo = o.huesos[13 + i];
    const y = pierna.position.y + pie.copy(tobillo.position).applyQuaternion(pierna.quaternion).y;
    Y.set(0, 1, 0).applyQuaternion(q.multiplyQuaternions(pierna.quaternion, tobillo.quaternion).invert());
    const a = l * Y.x, b = Y.y, c = Y.z;
    const talon = 0.6 * a - 1.6 * b + 3.4 * c - Math.hypot(8.4 * a, 5.6 * b, 10.4 * c);
    const dedos = 0.6 * a - 2.5 * b + 12.4 * c - max(0, 5 * abs(a) + 1.7 * c) - Math.hypot(3.1 * a, 3.1 * b, 3.6 * c);
    pierna.position.y += max(0, -y - Math.min(talon, dedos));
  }
}
