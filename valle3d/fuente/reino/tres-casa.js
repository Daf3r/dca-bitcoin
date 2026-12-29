// (680) Lo que los tres hermanos tienen en el reino: la manta, el arcón del té y la tablita del balcón, la trampilla con su basa de piedra, las dos gradas a la calle, las hojas de la puerta de la torre (el arco es de
// la torre: capital.js), y lo que usan en la calle del castillo: la escoba, la corona de papel, y el barril y el banquito donde las dejan.
import * as T from 'three';
import { paseo } from './camina.js';
import { TOMA as V } from './gestos.js';
import { almohada, manta, tablado, tablita, trampilla } from './tres-cosas.js';
import { carteroArriba, ESCALERA, guardia, pisoAbajo, PUESTOS, TABLADO, TALLA_GUARDIA } from './tres-lugares.js';
import { PORTAL } from './taller.js';
import { semilla } from './util.js';

const { PI, abs, atan2, cos, min, sin } = Math, PIEDRA = ['#efe2c6', '#e6d6b4', '#f4ead3'], ORO = '#e8b64a';
export const PUERTAS = { torre: { sitio: PUESTOS.torre, arco: PORTAL.arco, tintes: ['#8a5230', '#7a4526', ORO] } };
/** Dónde queda cada cosa cuando nadie la usa, [x, z]; y, del barril, de qué lado se recuesta la escoba. */
const BARRIL = { pozo: [-7.6, 6.2, 1], castillo: [40.7, -7.1, -1] }, BANQUITO = [37.6, -7];

/** Un barril de duelas con dos aros. */
function barril(m) {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.en({ ry: a }, () => m.bloque(0.29, 1.24, 0.1, i % 2 ? '#b97d43' : '#a86f3a', { y: 0.62, z: 0.5, r: 0.03 })); }
  m.cil(0.5, 0.5, 0.06, '#8a5230', { y: 1.14, n: 18 }).cil(0.5, 0.5, 0.06, '#7a4526', { y: 0.05, n: 18 });
  for (const y of [0.3, 0.94]) m.pon(new T.TorusGeometry(0.56, 0.035, 6, 26), '#5a6470', { y, rx: PI / 2 });
}
const banquito = (m) => { m.cil(0.46, 0.42, 0.12, '#c98d4b', { y: 0.72, n: 18 }).torno([[0, 0.78], [0.4, 0.78], [0.44, 0.82], [0.4, 0.86], [0, 0.88]], '#2c4796', { n: 20 }); for (const a of [0.4, 2.5, 4.6]) m.tubo([[cos(a) * 0.26, 0.7, sin(a) * 0.26], [cos(a) * 0.4, 0, sin(a) * 0.4]], 0.055, '#8a5230', { n: 6, tramos: 1 }); };
/** El arcón donde guardan el té y los cuentos. */
function arcon(m) {
  // La roca queda más baja detrás del balcón. Las dos losas a nivel sostienen el arcón y el libro.
  m.bloque(2.96, 0.4, 1.62, PIEDRA[1], { y: -0.2, r: 0.06 }).bloque(1.14, 0.62, 1.8, PIEDRA[0], { x: -2.05, y: -0.31, z: 0.95, r: 0.05 });
  m.bloque(2.7, 0.66, 1.25, '#a8673c', { y: 0.33, r: 0.05 }).bloque(2.82, 0.2, 1.36, '#8a5230', { y: 0.74, r: 0.06 });
  for (const x of [-0.95, 0.95]) m.bloque(0.16, 0.7, 1.31, ORO, { x, y: 0.34, r: 0.02 }).bloque(0.16, 0.22, 1.42, ORO, { x, y: 0.74, r: 0.02 });
  m.bloque(0.34, 0.34, 0.1, ORO, { y: 0.56, z: 0.66, r: 0.03 }).esfera(0.05, '#5b3323', { y: 0.54, z: 0.72, n: 8 });
}
/** Una escoba, en medidas de oso, contada desde donde se agarra. */
function escoba(m) {
  const az = semilla(5);
  m.cil(1.5, 1.7, 118, '#b97d43', { y: 26, n: 9 }).torno([[0, 82], [3.2, 82.4], [6, 86], [8.6, 98], [9.2, 104], [6, 105], [0, 104]], '#d9b25a', { sz: 0.62, n: 18 });
  for (const y of [86, 90]) m.pon(new T.TorusGeometry(6.4, 1, 6, 20), '#c2352f', { y, rx: PI / 2, sy: 0.62 });
  for (let i = 0; i < 16; i++) m.tubo([[(i / 15 - 0.5) * 16, 100, 0], [(i / 15 - 0.5) * 19 + az() * 2, 107 + az() * 4, az() * 3 - 1.5]], 0.7, '#e2c06a', { n: 5, tramos: 1 });
}
/** Una corona de papel, de las que se hacen en la escuela: picos recortados y círculos pintados. En medidas de oso, para la cabeza. */
function corona(m) {
  const N = 48, R = 21, alto = (i) => 7 + 8.5 * (1 - abs((((i / N) * 8) % 1) - 0.5) * 2), P = [], I = [];
  for (const l of [0, 1]) for (let i = 0; i <= N; i++) for (const v of [0, 1]) { const a = (i / N) * 2 * PI, h = v * alto(i), r = R + h * 0.12 - l * 0.5; P.push(sin(a) * r, h, cos(a) * r * 0.95); }
  for (let l = 0; l < 2; l++) for (let i = 0; i < N; i++) { const b = (l * (N + 1) + i) * 2; I.push(...(l ? [b, b + 1, b + 2, b + 1, b + 3, b + 2] : [b, b + 2, b + 1, b + 1, b + 2, b + 3])); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  m.pon(g, '#ffc53a');
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI; m.en({ ry: a }, () => m.cil(2.1, 2.1, 0.7, ['#e0493c', '#3f7fd0', '#3fae6a', '#fff4de'][i % 4], { y: 6, z: R * 0.98 + 1.4, rx: PI / 2 - 0.12, n: 14 })); }
}

/** Lo que no se mueve (../tres-casa.js: `casa`). La luz de esta puerta es la de los faroles de la torre. */
export function casa(m) {
  const en = ([x, y, z, ry], f) => m.en({ x, y, z, ry }, f), [px, py, pz] = PUESTOS.trampilla;
  // La basa de la trampilla: una roseta de piedra, que del lado del barranco sobresale de la peña.
  m.cil(3.35, 3.1, 0.34, PIEDRA[2], { x: px, y: py - 0.17, z: pz, n: 12 }).cil(3, 1.7, 2.6, PIEDRA[1], { x: px, y: py - 1.6, z: pz, n: 12 });
  en(PUESTOS.trampilla, () => trampilla(m));
  en(PUESTOS.manta, () => manta(m, TABLADO, TABLADO.z - PUESTOS.manta[2]));
  en(PUESTOS.almohada, () => almohada(m));
  en([TABLADO.x, PUESTOS.manta[1] + 0.01 - TABLADO.baja, TABLADO.z, 0], () => tablado(m, TABLADO));
  en(PUESTOS.tablita, () => tablita(m, [[-0.7, -0.62], [0.1, -0.1], [0.5, 0.3]], '#cbb68c'));
  en(PUESTOS.arcon, () => arcon(m));
  // Las gradas: una losa por escalón, atravesada en el camino.
  const { c, L, piso, plano, huella, n } = ESCALERA;
  for (let i = 0; i <= n; i++) { const a = i ? plano[0] + (i - 1) * huella + huella * 0.72 : 0.35, b = i < n ? plano[0] + i * huella + huella * 0.86 : L + 0.1, d = (a + b) / 2, p = c.getPointAt(min(1, d / L)), t = c.getTangentAt(min(1, d / L)); m.bloque(3.3, 1.3, b - a, PIEDRA[i % 3], { x: p.x, y: piso(min(L, i ? b - 0.02 : 0)) - 0.65 - 0.015, z: p.z, ry: atan2(t.x, t.z), r: 0.05 }); }
  for (const [x, z] of Object.values(BARRIL)) m.en({ x, y: pisoAbajo(x, z), z, ry: x }, () => barril(m));
  m.en({ x: BANQUITO[0], y: pisoAbajo(...BANQUITO), z: BANQUITO[1] }, () => banquito(m));
  return [];
}
/** El guardia de la ronda, siempre en su puesto, y el cartero, que a la hora de las cartas sube a la calle del castillo. */
export const CON_ELLOS = [
  { quien: 'guarda', alto: TALLA_GUARDIA, hace: (de, t) => guardia(de('ronda'), t) },
  { quien: 'cartero', alto: TALLA_GUARDIA, hace: (de) => carteroArriba(de('cartas'), paseo) },
];
/** La escoba y la corona: de donde se guardan a la patita, y de ahí al hombro o a la cabeza. */
export function cosasDeRato(suelta) {
  const [enPozo, enCastillo] = ['pozo', 'castillo'].map(() => suelta(escoba)), papel = suelta(corona), L = 0.024, P = new T.Vector3(), Q = new T.Quaternion(), E = new T.Vector3(), enMano = new Map(), E1 = new T.Euler();
  const pone = (o, x, y, z, rx, ry, rz) => { o.position.set(x, y, z); o.quaternion.setFromEuler(E1.set(rx, ry, rz, 'YXZ')); o.scale.setScalar(L); };
  /** De donde está hacia donde lo lleva `ancla`, un poco más con `k`. */
  const hacia = (o, ancla, k) => { ancla.updateWorldMatrix(true, false); ancla.matrixWorld.decompose(P, Q, E); o.position.lerp(P, k); o.quaternion.slerp(Q, k); o.scale.lerp(E, k); };
  const ancla = (clave, hace) => { if (!enMano.has(clave)) enMano.set(clave, hace()); return enMano.get(clave); };
  return {
    piezas: [enPozo, enCastillo, papel],
    mueve(cosas, quien) {
      const { escoba: e, corona: c } = cosas ?? {};
      for (const [cual, o] of [['pozo', enPozo], ['castillo', enCastillo]]) {
        const [x, z, l] = BARRIL[cual], y = pisoAbajo(x, z);
        // Recostada en el barril, con el mango hacia afuera.
        pone(o, x + l * 0.66, y + 0.86, z + 0.3, 0.08, 0, l * 0.3);
        if (e?.de === cual && e.k > 0) hacia(o, ancla('escoba', () => quien('chiquitin').da(1, new T.Object3D(), V.vara)), e.k);
      }
      pone(papel, BANQUITO[0], pisoAbajo(...BANQUITO) + 0.89, BANQUITO[1], 0, 0.3, 0);
      if (c?.mano > 0) {
        const s = quien('camisita');
        // La agarra del borde y siempre derecha: le da media vuelta por delante y se la pone.
        const k = s.alto / 100, ry = s.obj.rotation.y, w = PI * c.vuelta;
        ancla('patita', () => s.da(1, new T.Object3D(), V.vara)).getWorldPosition(P);
        P.add(E.set(cos(w) * 18, -5 + 14 * c.vuelta, sin(w) * 18).multiplyScalar(k).applyEuler(E1.set(0, ry, 0)));
        papel.position.lerp(P, c.mano); papel.quaternion.slerp(Q.setFromEuler(E1.set(0, ry - w, 0)), c.mano); papel.scale.setScalar(k);
        if (c.puesta > 0) hacia(papel, ancla('cabeza', () => { const a = new T.Object3D(); a.position.set(0, 37, -1); a.rotation.set(-0.08, 0, 0.06); s.huesos[2].add(a); return a; }), c.puesta);
        papel.position.y += 15 * k * sin(PI * c.puesta); // por encima de la frente, no por delante de los ojos
      }
    },
  };
}
