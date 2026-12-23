// Las piezas sueltas de los gráficos: la cabina que cuelga de «Sats por dólar» y los vagones de «Pulso de la red». Solo para fotos
// (`retratos.mjs`); no entra en la app.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { cabina } from './teleferico.js';
import { Modelo } from './util.js';

const FIERRO = '#2b3f4c', CREMA = '#fff4de', GIRO = -0.27;
/** Una luz que solo se enciende de noche (retrato.js: `pieza`). */
const farolito = (G, x, y, z) => { const l = new T.PointLight('#ffc46a', 0, 0, 1.2); l.position.set(x, y, z); G.userData.luz = l; return l; };
/** La cabina con dos ositos asomados. Cuelga de un rodillo redondo: así agarra el cable con cualquier pendiente. */
export function cabinaDeCable() {
  const G = new T.Group(), g = cabina('#dd4a34', '#9d2f24', [
    [-0.53, 0.12, 2.02, 0.2, ['#d9382f', CREMA]], [0.6, 0.2, 1.84, 0.3, ['#2f8f5b', CREMA]],
  ]);
  // El carro de dos ruedas del valle va derecho por el cable: aquí se corta y en su lugar va el rodillo.
  const corte = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  G.userData.corta = (y) => { corte[0].constant = y; };
  g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.clippingPlanes = corte; } });
  g.rotation.y = GIRO;
  const m = new Modelo(), Y = -0.62;
  m.tubo([[0, Y, 0], [0, -1.06, 0], [0, -1.62, 0]], 0.1, FIERRO, { n: 12, tramos: 4 }).cil(0.32, 0.32, 0.2, FIERRO, { y: Y, rx: Math.PI / 2, n: 36 }).cil(0.25, 0.25, 0.26, '#f0b94e', { y: Y, rx: Math.PI / 2, n: 36 }).cil(0.1, 0.1, 0.34, CREMA, { y: Y, rx: Math.PI / 2, n: 24 });
  // De noche, su farolito alumbra las caras.
  const luz = farolito(G, 0.2, -1.95, 2.1);
  G.add(g, new T.Mesh(m.geometria(), mate()), luz);
  return { obj: G, corte: -1.3, y: Y };
}

const FIJO = '#2a2f3a', ROJO = '#e0452f', ORO = '#ffce5a', AZUL = '#1d5f6e', AZULON = '#17303d';
function ruedas(m, xs, r) {
  for (const x of xs) for (const l of [-1, 1]) m.cil(r, r, 0.14, FIJO, { x, y: r, z: 0.56 * l, rx: Math.PI / 2, n: 30 }).cil(r * 0.64, r * 0.64, 0.06, ROJO, { x, y: r, z: 0.64 * l, rx: Math.PI / 2, n: 26 }).cil(r * 0.22, r * 0.22, 0.08, ORO, { x, y: r, z: 0.67 * l, rx: Math.PI / 2, n: 14 });
}
/** Lo que pinta el sol y, aparte, lo que de noche se enciende. */
const armar = (m, v, luz) => {
  const G = new T.Group(), a = new T.Mesh(m.geometria(), mate());
  if (luz) G.add(farolito(G, ...luz));
  a.castShadow = a.receiveShadow = true;
  G.add(a);
  if (v) G.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
  return { obj: G };
};
/** La locomotora del valle vista de cerca, con la cabina abierta para que se asome el maquinista. Va hacia -x. */
export function locomotora() {
  const m = new Modelo(), v = new Modelo();
  m.en({ ry: Math.PI }, () => v.en({ ry: Math.PI }, () => {
    ruedas(m, [-1.55, -0.55], 0.46);
    ruedas(m, [0.5, 1.2], 0.31);
    for (const l of [-1, 1]) m.bloque(1.1, 0.09, 0.07, ORO, { x: -1.05, y: 0.4, z: 0.74 * l, r: 0.03 });
    m.bloque(4.5, 0.26, 1.2, AZULON, { x: -0.1, y: 0.72, r: 0.06 });
    m.cil(0.66, 0.66, 2.3, AZUL, { x: 0.62, y: 1.5, rz: Math.PI / 2, n: 40 }).cil(0.73, 0.73, 0.22, AZULON, { x: 1.8, y: 1.5, rz: Math.PI / 2, n: 40 }).cil(0.56, 0.46, 0.12, ORO, { x: 1.95, y: 1.5, rz: -Math.PI / 2, n: 32 });
    for (const x of [-0.1, 0.55, 1.2]) m.cil(0.69, 0.69, 0.09, ORO, { x, y: 1.5, rz: Math.PI / 2, n: 40 });
    m.torno([[0.21, 0], [0.18, 0.5], [0.25, 0.62], [0.38, 0.82], [0.38, 0.93], [0.28, 0.93], [0.23, 0.7]], AZULON, { x: 1.36, y: 2.05, n: 28 });
    m.torno([[0.3, 0], [0.28, 0.22], [0.14, 0.38], [0, 0.42]], ORO, { x: 0.5, y: 2.1, n: 24 });
    // La cabina: abajo cerrada; arriba, cuatro postes y el techo.
    const X = -1.45, W = 1.75, D = 1.44;
    m.bloque(W, 0.98, D, ROJO, { x: X, y: 1.28, r: 0.08 }).bloque(W + 0.08, 0.12, D + 0.1, ORO, { x: X, y: 1.76, r: 0.04 }).bloque(W + 0.03, 0.1, D + 0.03, ORO, { x: X, y: 0.92, r: 0.03 });
    for (const a of [-1, 1]) for (const l of [-1, 1]) m.bloque(0.15, 1.3, 0.15, ROJO, { x: X + a * (W / 2 - 0.09), y: 2.4, z: l * (D / 2 - 0.09), r: 0.04 });
    m.bloque(W + 0.02, 0.16, D + 0.02, ROJO, { x: X, y: 3.02, r: 0.05 }).bloque(W + 0.5, 0.15, D + 0.42, AZULON, { x: X, y: 3.16, r: 0.07 }).bloque(W + 0.16, 0.12, D + 0.1, AZUL, { x: X, y: 3.27, r: 0.05 });
    m.pon(new T.CylinderGeometry(0.1, 0.66, 0.7, 4, 1).rotateY(Math.PI / 4).rotateZ(-0.5), ROJO, { x: 2.1, y: 0.44, sz: 1.05, sy: 0.7 });
    m.cil(0.22, 0.22, 0.22, ORO, { x: 1.98, y: 2.26, rz: Math.PI / 2, n: 24 }).bloque(0.5, 0.14, 0.24, FIJO, { x: -2.5, y: 0.7, r: 0.04 });
    v.cil(0.165, 0.165, 0.05, '#fff6d8', { x: 2.1, y: 2.26, rz: Math.PI / 2, n: 22 });
  }));
  return armar(m, v, [0.9, 2.5, 2.4]);
}
/** Un vagón que lleva un bloque: piedra labrada, o bronce el último. La placa va clara, para que la altura se lea también de noche. */
export function vagonDeBloque(bronce) {
  const m = new Modelo(), v = new Modelo(), [C, L, S] = bronce ? ['#dc9638', '#f7c36a', '#a8641f'] : ['#cfd8d6', '#eef2ec', '#9fb0b2'];
  bastidor(m);
  m.bloque(4.3, 0.12, 1.36, '#8a5a35', { y: 0.86, r: 0.03 });
  m.bloque(4.16, 1.62, 1.2, [S, C], { y: 1.75, r: 0.14 }).bloque(4.22, 0.16, 1.26, L, { y: 2.48, r: 0.07 }).bloque(4.22, 0.16, 1.26, L, { y: 1.02, r: 0.07 });
  for (const x of [-2.03, 2.03]) m.bloque(0.16, 1.6, 1.26, L, { x, y: 1.75, r: 0.07 });
  m.bloque(3.86, 1.16, 0.06, S, { y: 1.75, z: 0.6, r: 0.03 });
  v.bloque(3.72, 1.02, 0.06, bronce ? '#ffe3a4' : '#fbf6e6', { y: 1.75, z: 0.625, r: 0.03 });
  return armar(m, v, bronce && [0, 2.6, 2.6]);
}
function bastidor(m) {
  ruedas(m, [-1.6, -0.95, 0.95, 1.6], 0.31);
  m.bloque(4.4, 0.24, 1.2, FIJO, { y: 0.7, r: 0.05 }).bloque(4.42, 0.07, 1.24, ORO, { y: 0.76, r: 0.03 });
  for (const l of [-1, 1]) m.bloque(0.42, 0.13, 0.22, FIJO, { x: 2.32 * l, y: 0.66, r: 0.04 });
}
/** El vagón de los que esperan: rejas de hierro para ver cuánta carga lleva. `lleno`: con los lingotes hasta arriba. */
export function tolva(lleno) {
  const m = new Modelo(), H = 1.7, y0 = 0.9;
  bastidor(m);
  m.bloque(4.3, 0.12, 1.36, AZULON, { y: 0.86, r: 0.03 });
  m.caja(4.06, H, 0.06, '#1c4350', { y: y0 + H / 2, z: -0.55 });
  for (const x of [-2.03, 2.03]) m.caja(0.06, H, 1.14, '#23515e', { x, y: y0 + H / 2 });
  if (lleno) {
    const filas = 6, h = H / filas;
    for (let f = 0; f < filas; f++) for (let i = 0; i < 6; i++) for (const z of [-0.26, 0.26]) {
      const x = -1.68 + i * 0.672 + (f % 2 ? 0.05 : -0.05);
      m.pon(new T.CylinderGeometry(0.62, 0.82, h - 0.02, 4, 1).rotateY(Math.PI / 4), f % 2 ? '#f2b13c' : '#ffc452', { x, y: y0 + h * (f + 0.5), z, sx: 0.56, sz: 0.44 });
    }
  }
  for (const y of [y0 + 0.05, y0 + H + 0.02]) m.bloque(4.36, 0.16, 0.14, AZUL, { y, z: 0.6, r: 0.04 }).bloque(4.36, 0.16, 0.14, AZUL, { y, z: -0.6, r: 0.04 });
  for (const x of [-2.1, 2.1]) m.bloque(0.14, 0.16, 1.3, AZUL, { x, y: y0 + H + 0.02, r: 0.04 });
  for (const x of [-2.1, -0.7, 0.7, 2.1]) m.bloque(0.13, H + 0.1, 0.13, AZUL, { x, y: y0 + H / 2, z: 0.62, r: 0.03 });
  for (const x of [-1.4, 0, 1.4]) m.bloque(0.05, H, 0.05, '#3f8391', { x, y: y0 + H / 2, z: 0.6, r: 0.01 });
  m.bloque(4.4, 0.06, 0.18, ORO, { y: y0 + H + 0.12, z: 0.6, r: 0.02 });
  return armar(m, null, lleno && [0, 2.4, 2.6]);
}
/** Un copo de humo: bolas que se montan. */
export function vapor() {
  const m = new Modelo();
  for (const [x, y, r] of [[-0.5, 0, 0.5], [0.05, 0.16, 0.66], [0.66, 0.02, 0.52], [1.1, -0.06, 0.34], [-0.9, -0.1, 0.3]]) m.pon(new T.IcosahedronGeometry(r, 4), '#ffffff', { x, y });
  const o = armar(m);
  o.obj.traverse((q) => { q.castShadow = q.receiveShadow = false; });
  return o;
}
