// (904) Lo que se escapa cuesta abajo, en las islas: un barril. Baja rodando de la cubierta al muelle; al llegar da un brinco y cae parado, tiembla dos veces… y se le levanta la tapa: adentro venía
// una gaviota, que la lleva de sombrero, mira a los dos lados y saluda con el ala. Toma el lugar de ../rueda-viva.js, con las mismas manos.
import * as T from 'three';
import { arma } from './enseres.js';
import { AZUL, BRONCE, CORAL, CREMA, HIERRO, LATON, MIEL, NOGAL, ROBLE, SOL } from './paleta.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { abs, cos, exp, max, PI, sin, sqrt } = Math, R = 1.68, H = 1.95, BOCA = 1.36, DUELAS = 16;
/** Lo ancho del barril a la altura `y`, de -1 a 1 de punta a punta. */
const ancho = (y) => mezcla(R, BOCA, y * y);
/** El barril parado, con el eje en Y y sin tapa: por fuera sus duelas y sus aros; por dentro, la madera clara. */
function casco() {
  const m = new Modelo(), N = 10;
  m.es('tabla', () => {
    for (let i = 0; i < DUELAS; i++) {
      const P = [], I = [], a = (i / DUELAS) * 2 * PI, b = ((i + 1) / DUELAS) * 2 * PI, junta = 0.018;
      for (let k = 0; k <= N; k++) { const y = (k / N) * 2 - 1, r = ancho(y); for (const [w, q] of [[a + junta, 0.985], [(a + b) / 2, 1.012], [b - junta, 0.985]]) P.push(sin(w) * r * q, y * H, cos(w) * r * q); }
      for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const o = k * 3 + j; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      m.pon(g, [NOGAL, MIEL, '#b87a4f', '#d19a68'][(i * 7) % 4]);
    }
    // Lo de atrás de las juntas, el fondo y lo de adentro.
    m.torno([-1, -0.5, 0, 0.5, 1].map((y) => [ancho(y) * 0.968, y * H]), '#4a2f20', { n: 32 });
    const dentro = new T.CylinderGeometry(BOCA * 0.9, BOCA * 0.94, H * 1.2, 28, 1, true); dentro.index.array.reverse(); dentro.computeVertexNormals();
    m.pon(dentro, ['#5a3a27', '#a8764e'], { y: H * 0.4 }).cil(BOCA * 0.95, BOCA * 0.95, 0.08, '#4a2f20', { y: -H * 0.18, n: 28 }).cil(BOCA * 0.93, BOCA * 0.93, 0.1, [NOGAL, MIEL], { y: -H * 0.95, n: 28 });
    m.pon(new T.RingGeometry(BOCA * 0.89, BOCA * 1.0, 32, 1).rotateX(-PI / 2), MIEL, { y: H }).pon(new T.RingGeometry(BOCA * 0.92, BOCA * 1.0, 32, 1).rotateX(PI / 2), ROBLE, { y: -H });
  });
  for (const y of [-0.88, -0.5, 0.5, 0.88]) {
    const q = abs(y) > 0.7 ? 0.075 : 0.065;
    m.torno([[ancho(y - q) + 0.012, (y - q) * H], [ancho(y - q) + 0.05, (y - q) * H], [ancho(y + q) + 0.05, (y + q) * H], [ancho(y + q) + 0.012, (y + q) * H]], abs(y) > 0.7 ? HIERRO : AZUL, { n: 32, de: 'metal' });
    for (const a of [0.4, 0.4 + PI]) m.esfera(0.07, LATON, { x: sin(a) * (ancho(y) + 0.05), y: y * H, z: cos(a) * (ancho(y) + 0.05), s: 1, n: 7 });
  }
  // La franja del barco y el tapón: por ellos se ve que rueda.
  m.torno([-0.24, -0.08, 0.08, 0.24].map((y) => [ancho(y) + 0.02, y * H]), CREMA, { n: 32, de: 'pintura' });
  m.torno([-0.09, 0.09].map((y) => [ancho(y) + 0.028, y * H]), CORAL, { n: 32, de: 'pintura' });
  m.cil(0.2, 0.24, 0.16, BRONCE, { y: 0, z: R + 0.05, rx: PI / 2, n: 14 }).cil(0.1, 0.12, 0.2, ROBLE, { y: 0, z: R + 0.1, rx: PI / 2, n: 10 });
  return arma(m);
}
/** La tapa: cinco tablas, un travesaño y su agarre. El origen, abajo y al centro. */
function tapa() {
  const m = new Modelo(), r = BOCA * 0.93;
  m.es('tabla', () => { for (let i = -2; i <= 2; i++) { const x = i * r * 0.37, l = 2 * sqrt(max(0.05, (r * 0.985) ** 2 - (abs(x) + r * 0.12) ** 2)); m.bloque(r * 0.36, 0.13, l, i % 2 ? [NOGAL, MIEL] : ['#b87a4f', '#d9a673'], { x, y: 0.07, r: 0.03 }); } });
  m.cil(r, r, 0.09, ROBLE, { y: 0.045, n: 28 }).bloque(r * 1.7, 0.09, 0.26, NOGAL, { y: 0.17, r: 0.03 }).esfera(0.13, LATON, { y: 0.27, n: 10 });
  return arma(m);
}
/** La gaviota, de la panza para arriba: mira hacia +Z. Las alas van aparte, con el hombro en el origen. */
function gaviota() {
  const m = new Modelo(), B = ['#dfe7ee', '#fffdf8'], G = new T.Group(), alas = [];
  m.torno([[0, -1.1], [0.62, -1.0], [0.86, -0.5], [0.84, 0.0], [0.64, 0.5], [0.5, 0.86], [0, 0.95]], B, { n: 26 });
  m.esfera(0.7, ['#eef2f5', '#fffdf8'], { y: 1.24, n: 24 });
  for (const x of [-1, 1]) m.esfera(0.105, '#26303d', { x: 0.27 * x, y: 1.34, z: 0.61, n: 12 }).esfera(0.035, '#ffffff', { x: 0.27 * x + 0.03, y: 1.385, z: 0.705, n: 6 }).esfera(0.12, '#f7b3a8', { x: 0.44 * x, y: 1.12, z: 0.52, sz: 0.35, ry: 0.7 * x, n: 10 });
  // El pico, con su curva y la manchita coral de abajo.
  m.tubo([[0, 1.22, 0.6], [0, 1.2, 0.92], [0, 1.1, 1.14]], (t) => 0.15 - 0.1 * t, SOL, { n: 10, tramos: 8 }).tubo([[0, 1.12, 0.6], [0, 1.08, 0.86]], (t) => 0.1 - 0.05 * t, '#e9a83c', { n: 8, tramos: 5 }).esfera(0.05, CORAL, { x: 0, y: 1.07, z: 0.94, n: 8 });
  G.add(arma(m));
  for (const l of [-1, 1]) {
    const w = new Modelo();
    // Tres hileras de plumas: las de afuera, más largas y con la punta oscura.
    for (let i = 0; i < 5; i++) w.esfera(0.5, i < 3 ? '#b9c7d6' : '#a9b9ca', { x: l * (0.42 + i * 0.2), y: -0.1 - i * 0.07, z: -0.05 - i * 0.035, sx: 1, sy: 0.24, sz: 0.42 - i * 0.03, rz: -l * (0.1 + i * 0.05), n: 14 });
    for (let i = 0; i < 3; i++) w.esfera(0.3, '#3c4a5e', { x: l * (1.42 - i * 0.12), y: -0.4 + i * 0.02, z: -0.2 - i * 0.12, sx: 1, sy: 0.18, sz: 0.34, rz: -l * 0.36, n: 10 });
    const g = arma(w); g.rotation.order = 'ZYX'; g.position.set(0.64 * l, 0.42, -0.05); G.add(g); alas.push(g);
  }
  return Object.assign(G, { alas });
}
export function rueda() {
  const G = new T.Group(), barril = new T.Group(), cuerpo = casco(), alto = tapa(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  const giro = new T.Quaternion(), vuelta = new T.Quaternion(), acuesta = new T.Quaternion().setFromAxisAngle(Z, -PI / 2), para = new T.Quaternion(), de = new T.Quaternion();
  barril.add(cuerpo); G.add(barril, alto);
  /** @type {any} */
  let g = null, llego = false, ang = 0, hacia = 0;
  /** El barril acostado de través, rodado `ang`, bajando hacia `rumbo`. */
  const echado = (rumbo) => giro.setFromAxisAngle(Y, rumbo).multiply(vuelta.setFromAxisAngle(X, ang)).multiply(acuesta);
  /** La tapa puesta en su sitio, `sube` metros más arriba. */
  const tapado = (sube = 0) => { alto.position.set(0, (H - 0.12) * barril.scale.y + sube, 0).applyQuaternion(barril.quaternion).add(barril.position); alto.quaternion.copy(barril.quaternion); };
  return {
    piso: 0.24, grupo: G, polvo: '#ecd9b4', salta: 0.8, texto: 'barril',
    radio: () => R + 0.05,
    alista() { g ??= gaviota(); g.visible = false; if (!g.parent) G.add(g); return [barril, alto, g]; },
    rueda(/** @type {T.Vector3} */ p, /** @type {number} */ rumbo, /** @type {number} */ d) { barril.visible = alto.visible = true; llego = false; ang += d / R; hacia = rumbo; barril.position.copy(p); barril.quaternion.copy(echado(rumbo)); tapado(); },
    remata(/** @type {number} */ w, /** @type {T.Vector3} */ p, /** @type {number} */ y, /** @type {number} */ mira) {
      if (!llego) { llego = true; de.copy(echado(hacia)); }
      para.setFromAxisAngle(Y, mira);
      // Se mece donde quedó, toma impulso, brinca dándose la vuelta y cae parado, con un rebote chiquito.
      const mece = 0.14 * sin(w * 7) * (1 - paso(0, 0.8, w)), k = tope((w - 0.85) / 0.85), e = k * k * (3 - 2 * k), baja = paso(0.55, 0.82, w) * (1 - paso(0.85, 0.95, w)), rebota = w > 1.7 ? 0.16 * exp(-5 * (w - 1.7)) * abs(sin(9 * (w - 1.7))) : 0;
      const q = w - 1.7, aplasta = q > 0 ? 0.13 * exp(-6 * q) * cos(15 * q) : 0.1 * baja, tiembla = sin(w * 30) * 0.05 * (paso(2.35, 2.45, w) * (1 - paso(2.65, 2.75, w)) + paso(2.95, 3.05, w) * (1 - paso(3.35, 3.45, w)));
      barril.visible = alto.visible = true;
      barril.quaternion.copy(de).slerp(para, e);
      if (k <= 0) barril.quaternion.premultiply(vuelta.setFromAxisAngle(X.set(cos(hacia), 0, -sin(hacia)), mece)); X.set(1, 0, 0);
      barril.rotateZ(tiembla);
      barril.position.set(p.x, y + mezcla(R + 0.05, H, e) + 1.5 * 4 * k * (1 - k) + rebota - 0.12 * baja, p.z);
      barril.scale.set(1 + aplasta * 0.5 * e, 1 - aplasta * e, 1 + aplasta * 0.5 * e);
      const u = w - 3.55, sale = u > 0 ? tope(paso(0, 0.5, u) + (u > 0.5 ? 0.06 * exp(-5 * (u - 0.5)) * sin(10 * (u - 0.5)) : 0), 0, 1.1) : 0.09 * abs(sin((w - 2.35) * 9)) * (tiembla !== 0 ? 1 : 0);
      g.visible = u > 0;
      if (u <= 0) { tapado(sale); return; }
      // Sube con la tapa de sombrero, mira a un lado y al otro, y saluda con el ala derecha.
      const busca = 0.5 * sin((u - 0.75) * 3.3) * paso(0.7, 1, u) * (1 - paso(2.35, 2.75, u)), hola = paso(2.5, 2.85, u) * (1 - paso(4.6, 5.1, u)), S = 1.06;
      g.scale.setScalar(S);
      g.position.set(p.x, y + H * 2 + mezcla(-2.3, 0.02, sale) + 0.05 * abs(sin(u * 6)) * hola, p.z);
      g.rotation.set(0, mira + busca, 0.06 * sin(u * 6) * hola);
      const [izq, der] = g.alas, abre = 0.5 * exp(-3 * max(0, u - 0.35)) * abs(sin(u * 15)) * paso(0.3, 0.45, u);
      izq.rotation.z = 1.2 - abre; der.rotation.z = -1.2 + abre;
      // La que saluda es la de su derecha, que se ve a la izquierda.
      izq.rotation.z = mezcla(izq.rotation.z, -0.95 + 0.34 * sin(u * 9), hola); izq.rotation.x = -1.15 * hola; // de frente, para que se le vea la pluma
      izq.visible = der.visible = sale > 0.75;
      alto.position.set(0, 1.74, -0.02).applyQuaternion(g.quaternion).multiplyScalar(S).add(g.position);
      alto.quaternion.copy(g.quaternion); alto.rotateZ(0.1 + 0.05 * sin(u * 5) * hola); alto.rotateX(-0.08);
    },
    quita() { barril.visible = alto.visible = false; llego = false; ang = 0; if (g) g.visible = false; },
  };
}
