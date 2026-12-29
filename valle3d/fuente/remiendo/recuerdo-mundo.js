// (808) El recuerdo, a la manera del mundo remendado: es una costura. Para ir atrás se descose el camino de hoy; dos colchas se cierran sobre la pantalla (aire-viva.js: CUBRE) y, al abrirse, una aguja cose
// el camino hasta donde iba «Tú», puntada por puntada. La fecha va bordada en un paño que se tiende entre dos alfileres clavados en la ladera. Qué es cada cosa, en ../recuerdo-mundo.js.
import * as T from 'three';
import { deLejos } from './brasa.js';
import { mate } from './materiales.js';
import { plantado } from './plantado.js';
import { emblema, golpe } from './sello.js';
import { enLargo, largos } from './terreno.js';
import { Modelo, paso, tope } from './util.js';

const { cos, floor, max, min, PI, sin } = Math, MENTA = '#2fae82', ACERO = ['#7f93a8', '#f2f7fc'];
/** El hilo de hoy se jala: el camino se descose desde donde va hasta el pie. */
export const ATRAS = 'camino';
/** Medio ancho y alto del paño, y a cuánto queda cada alfiler. */
const W = 10, H = 7.03, PIN = 11.1;

/** El paño tendido. @param {string} titulo @param {string} fecha @param {any} v @param {any} de lo que presta tele-viva.js */
export function rotulo(titulo, fecha, _v, { escrito, clase = 'primera' }) {
  const mapa = new T.CanvasTexture(escrito(titulo, fecha)), claro = { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.02, .98, .91), .58);' }, NX = 26, NY = 8, g = new T.PlaneGeometry(2 * W, H, NX, NY), P = g.attributes.position, Q = P.array.slice();
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const tela = mate({ map: mapa, vertexColors: false, side: T.DoubleSide, transparent: true, alphaTest: 0.35 }, claro), todo = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*.10;' }), pano = new T.Mesh(g, tela), rollo = new T.Mesh(new T.CylinderGeometry(1, 1, 2 * W * 0.965, 14).rotateZ(PI / 2), mate({ color: '#efe2c6', vertexColors: false }, claro));
  /** La cuerda, de cabeza a cabeza: cuelga un poco. */
  const cuerda = (/** @type {number} */ x) => 4.3 - 0.75 * (1 - (x / PIN) ** 2);
  pano.frustumCulled = false;
  function arma(/** @type {number[]} */ [izq, , der]) {
    const m = new Modelo();
    for (const [s, baja, c, c2] of /** @type {[number, number, string, string][]} */ ([[-1, izq, '#c8372f', '#ff8f7a'], [1, der, '#2f6fb8', '#8fd0ff']])) {
      const x = s * PIN, largo = 4.4 + baja;
      // El alfiler: su caña de acero, la bola de vidrio con su brillo y el nudo del hilo.
      m.cil(0.27, 0.2, largo, ACERO, { x, y: 4.4 - largo / 2, z: 0, n: 12 }).cil(0.40, 0.40, 0.34, '#c9d5e2', { x, y: 4.5, n: 12 }).esfera(1.12, [c, c2], { x, y: 5.45, n: 20 }).esfera(0.24, '#ffffff', { x: x - 0.42, y: 5.95, z: 0.80, n: 8 });
      for (let i = 0; i < 4; i++) m.cil(0.34, 0.34, 0.15, i % 2 ? MENTA : '#5fd8ad', { x, y: 4.02 + i * 0.13, n: 10 });
      // Donde se clava, la tela se frunce: cuatro arrugas y su puntada en cruz.
      for (let i = 0; i < 7; i++) { const a = (i * PI) / 3.5; m.esfera(0.46, i % 2 ? '#7cc98a' : '#a8d98c', { x: x + cos(a) * 0.72, y: -baja + 0.62, z: sin(a) * 0.72, sy: 0.55, n: 8 }); }
    }
    m.tubo(Array.from({ length: 15 }, (_, i) => { const x = -PIN + (i * 2 * PIN) / 14; return [x, cuerda(x), 0]; }), 0.13, (/** @type {number} */ x) => (floor(x * 3) % 2 ? MENTA : '#63dcb1'), { tramos: 56, n: 7 });
    // Las pinzas de madera.
    for (const x of [-7.6, 0, 7.6]) for (const s of [-1, 1]) m.bloque(0.5, 1.5, 0.22, ['#b98048', '#e2b276'], { x: x + 0.02 * s, y: cuerda(x) - 0.28, z: 0.16 * s + 0.02, rx: s * 0.05, r: 0.05 }).cil(0.13, 0.13, 0.62, '#8d99a8', { x, y: cuerda(x) - 0.12, z: 0.14 * s, rz: PI / 2, n: 7 });
    const cuerpo = new T.Group();
    cuerpo.add(new T.Mesh(/** @type {any} */ (m.geometria()), todo));
    return cuerpo;
  }
  /** Lo que lo mueve el aire: de la cuerda para abajo, más. */
  const onda = (/** @type {number} */ x, /** @type {number} */ a, /** @type {number} */ t, /** @type {number} */ aire) => aire * a * (0.34 * sin(x * 0.42 - t * 1.5) + 0.16 * sin(x * 0.9 + t * 2.1 + a * 2));
  /** `suelto`, cuánto se ha desenrollado; lo mece un aire suave. */
  function tiende(/** @type {number} */ suelto, /** @type {number} */ t, /** @type {number} */ aire) {
    for (let i = 0; i < P.count; i++) {
      const x = Q[i * 3], a = 0.5 - Q[i * 3 + 1] / H, b = min(a, suelto), z = onda(x, a, t, aire);
      P.setXYZ(i, x * (1 - 0.004 * a), cuerda(x) - 0.12 - b * H, z + 0.02);
    }
    P.needsUpdate = true;
    g.computeVertexNormals();
    rollo.visible = suelto < 0.985;
    const r = 0.16 + 0.5 * Math.sqrt(max(0, 1 - suelto));
    rollo.scale.set(1, r, r);
    rollo.position.set(0, cuerda(6) - 0.12 - suelto * H, r * 0.7);
    rollo.rotation.x = -suelto * 14;
  }
  // Si fue una meta, en la punta del paño se cose su parche.
  const parche = new T.Group(), cae = golpe(0.6), PX = 9.35, PA = 0.93;
  if (clase !== 'primera') {
    const m = new Modelo();
    m.cil(1.62, 1.62, 0.16, '#fff3da', { rx: PI / 2, n: 32 }).cil(1.50, 1.50, 0.24, '#f0853a', { rx: PI / 2, n: 32 });
    for (let i = 0; i < 18; i++) { const a = (i * PI) / 9; m.bloque(0.30, 0.09, 0.09, '#fffaf0', { x: cos(a) * 1.28, y: sin(a) * 1.28, z: 0.13, rz: a + PI / 2, r: 0.04 }); }
    emblema(m, clase, { x: clase === 'campamento' ? -0.06 : 0, y: -0.02, z: 0.11, s: 0.98, tono: '#1f5c49', claro: '#fff6e2' });
    parche.add(new T.Mesh(/** @type {any} */ (m.geometria()), todo));
  }
  const G = plantado({
    medio: 0.33, alto: 0.44, P: PIN, arma,
    // Primero salen los alfileres con su cuerda; el paño se desenrolla y rebota. Al irse, se enrolla.
    asoma(va, fuera, t) {
      const u = tope(va / 0.62), b = 1 - u, suelto = (1 - b * b * b) * (1 - paso(0, 0.5, fuera));
      const aire = 0.60 + 1.5 * sin(PI * tope((va - 0.35) / 0.65)) * (va < 1 ? 1 : 0), s = cae(va, fuera, t), c = 1 - s;
      tiende(suelto, t, aire);
      parche.visible = s > 0;
      parche.position.set(PX, cuerda(PX) - 0.12 - PA * H, onda(PX, PA, t, aire) + 0.14 + 4 * c * c);
      parche.scale.setScalar(max(0.001, tope(s * 4) * (1 + 0.7 * c * c) * (1 + 0.12 * sin(PI * tope((s - 0.7) / 0.3)))));
      parche.rotation.z = 0.14 - 0.9 * c * c;
    },
  });
  G.add(pano, rollo, parche);
  tiende(0, 0, 0);
  return Object.assign(G, { destruye() { G.quita(); parche.traverse((/** @type {any} */ o) => o.geometry?.dispose()); for (const o of [g, mapa, tela, todo, rollo.geometry, rollo.material]) o.dispose(); G.removeFromParent(); } });
}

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
  const va = (/** @type {number} */ s, /** @type {any} */ sale, g = 1) => { const p = enLargo(tope(s, 0, L)).p; return sale.set(p.x, p.y + 0.35 * g + 1.55 * g * cos((s / OLA / g) * PI * 2), p.z); };
  return Object.assign(G, {
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0) {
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
      va(w, A, g);
      va(w + 0.5 * g, B, g);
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
