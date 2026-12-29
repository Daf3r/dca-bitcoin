// (809) En el mundo remendado, lo que sube por el camino en un recuerdo es una aguja que lo va cosiendo. Toma el lugar de ../recuerdo-mundo.js.
import * as T from 'three';
import { deLejos } from './brasa.js';
import { mate } from './materiales.js';
import { enLargo, largos } from './terreno.js';
import { Modelo, tope } from './util.js';

const { cos, floor, max, min, PI, sin } = Math, ACERO = ['#7f93a8', '#f2f7fc'];
/** Lo que sube por el camino: una aguja que entra y sale del suelo, y detrás de ella las puntadas de hilo menta, que se quedan. */
export function sube() {
  const G = new T.Group(), L = largos.at(-1), CADA = 2.05, N = floor(L / CADA), HEBRA = 14, OLA = 7.2, m = new Modelo(), a = new Modelo(), h = new Modelo(), O = new T.Object3D(), A = new T.Vector3(), B = new T.Vector3(), Y = new T.Vector3(0, 1, 0), q = new T.Vector3();
  // La puntada: un arco de hilo torcido, con las puntas metidas en el suelo.
  m.tubo([[0, -0.22, -0.74], [0, 0.10, -0.52], [0, 0.20, 0], [0, 0.10, 0.52], [0, -0.22, 0.74]], 0.24, (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => (floor(z * 6 + x * 3 + y * 3) % 2 ? '#2fb487' : '#7df0c4'), { tramos: 16, n: 8, tapas: false });
  // La aguja, a lo largo de z, con la punta adelante; su ojo es un óvalo hueco.
  a.cil(0.17, 0.02, 3.2, ACERO, { z: 1.0, rx: PI / 2, n: 12 }).pon(new T.TorusGeometry(0.3, 0.105, 8, 20), '#dfe8f1', { z: -1.12, ry: PI / 2, sx: 1.9, sy: 0.8 }).esfera(0.17, '#ffffff', { z: -0.6, n: 8 });
  h.cil(0.085, 0.085, 1, '#4fd9a8', { n: 6, abierto: true });
  const luz = { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .42);' }, hilo = mate({}, luz), metal = mate({}, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .30) + .10;' }), puntadas = new T.InstancedMesh(/** @type {any} */ (m.geometria(0)), hilo, N), aguja = new T.Mesh(/** @type {any} */ (a.geometria(0)), metal), hebra = new T.InstancedMesh(/** @type {any} */ (h.geometria(0)), hilo, HEBRA);
  /** @type {any[]} */
  const donde = [];
  for (let i = 0; i < N; i++) {
    const s = (i + 0.5) * CADA, p = enLargo(s - 0.7).p, r = enLargo(min(L, s + 0.7)).p;
    O.position.lerpVectors(p, r, 0.5).setY((p.y + r.y) / 2 + 0.10);
    O.up.copy(Y);
    O.lookAt(q.copy(O.position).add(r).sub(p));
    O.scale.setScalar(1);
    O.updateMatrix();
    puntadas.setMatrixAt(i, O.matrix);
    donde.push([O.position.clone(), O.quaternion.clone()]);
  }
  for (const o of [puntadas, aguja, hebra]) { o.frustumCulled = false; G.add(o); }
  G.visible = false;
  let crece = -1, gordo = 1;
  const mide = deLejos(puntadas);
  /** De lejos las puntadas también se hacen de hilo más grueso. */
  const engorda = (/** @type {number} */ k) => { gordo = k; donde.forEach(([p, w], j) => { O.position.copy(p); O.quaternion.copy(w); O.scale.set(k, k, min(k, 1.35)); O.updateMatrix(); puntadas.setMatrixAt(j, O.matrix); }); };
  /** Por dónde va la aguja en el metro `s`: entra y sale como un delfín. */
  const va = (/** @type {number} */ s, /** @type {any} */ sale, g = 1, alto = 0) => { const p = enLargo(tope(s, 0, L)).p, k = tope(1 - alto / 3); return sale.set(p.x, p.y + 0.35 * g + 1.55 * g * cos((s / OLA / g) * PI * 2) * k + alto, p.z); };
  return Object.assign(G, {
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0, sobre = (/** @type {number} */ _m) => 0) {
      G.visible = brilla > 0.002 || queda > 0.002;
      if (!G.visible) return;
      const g = mide(enLargo(tope(s, 0, L)).p), fino = tope(1 + (g - 1) * 0.75, 1, 2.2);
      if (Math.abs(fino - gordo) > 0.06) engorda(fino);
      // Las que ya están, y la última, que se aprieta al quedar.
      const n = queda > 0.002 ? tope((s - 1.4) / CADA, 0, N) : 0, i = min(N - 1, floor(n));
      if (crece >= 0 && crece !== i) { O.position.copy(donde[crece][0]); O.quaternion.copy(donde[crece][1]); O.scale.set(gordo, gordo, min(gordo, 1.35)); O.updateMatrix(); puntadas.setMatrixAt(crece, O.matrix); }
      const k = n - i, e = n < N ? 1 - (1 - k) ** 3 : 1;
      O.position.copy(donde[i][0]).y += 0.5 * (1 - e);
      O.quaternion.copy(donde[i][1]);
      O.scale.set(gordo * (1 + 0.5 * (1 - e)), gordo, max(0.02, e) * min(gordo, 1.35));
      O.updateMatrix();
      puntadas.setMatrixAt(i, O.matrix);
      puntadas.instanceMatrix.needsUpdate = true;
      crece = i;
      puntadas.count = n > 0 ? i + 1 : 0;
      puntadas.visible = n > 0;
      aguja.visible = hebra.visible = brilla > 0.002;
      if (!aguja.visible) return;
      // La aguja va adelante, siguiendo su ola; la hebra, de la última puntada a su ojo, con su panza.
      const w = s + 1.9 * g;
      va(w, A, g, sobre(w));
      va(w + 0.5 * g, B, g, sobre(w + 0.5 * g));
      aguja.position.copy(A);
      aguja.lookAt(B);
      aguja.scale.setScalar(max(0.001, 1.25 * g * min(1, brilla * 1.6)));
      const ojo = q.set(0, 0, -1.5).applyMatrix4(aguja.matrix.compose(aguja.position, aguja.quaternion, aguja.scale)), de = donde[i][0], panza = (0.9 + 0.35 * sin(t * 6)) * g, x = new T.Vector3(), y = new T.Vector3(), en = (/** @type {number} */ u, /** @type {any} */ o) => { o.lerpVectors(de, ojo, u).y += panza * sin(PI * u); return o; };
      for (let j = 0; j < HEBRA; j++) {
        en(j / HEBRA, x);
        en((j + 1) / HEBRA, y);
        O.position.lerpVectors(x, y, 0.5);
        const l = x.distanceTo(y);
        O.quaternion.setFromUnitVectors(Y, y.sub(x).divideScalar(l || 1));
        O.scale.set(g, l * 1.06, g);
        O.updateMatrix();
        hebra.setMatrixAt(j, O.matrix);
      }
      hebra.instanceMatrix.needsUpdate = true;
    },
    destruye() { G.removeFromParent(); for (const o of [puntadas, aguja, hebra]) o.geometry.dispose(); puntadas.dispose(); hebra.dispose(); hilo.dispose(); metal.dispose(); },
  });
}
