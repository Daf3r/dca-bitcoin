// (831) Lo que tres de los diez no se llevan cuando caminan: el carretón de la coquera, la tabla del surfito y la red que la redera se riega sobre las patas al sentarse. En medidas de oso (100 de alto, los
// pies del dueño en 0): quien lo saca lo pone en el mismo sitio, con el mismo giro y la misma talla que su dueño (guiones-arrecife.js, retrato.js).
import * as T from 'three';
import { GT } from './costura-mar.js';
import { arma } from './enseres.js';
import { VAINA } from './gente-arrecife.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { PI, abs, cos, floor, max, sin } = Math;
function sabana(nu, nv, en) {
  const p = [], ix = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...en(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, s = q + nv + 1; ix.push(q, q + 1, s, s, q + 1, s + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
const PULPA = [GT.coco, '#5f9c2c', '#86bf3e'];
/** Un coco: pulpa verde; `abierto`, con la tapa cortada y el agua a la vista. */
export function coco(m, r, i = 0, abierto = false) {
  const abajo = [[0, -1.06], [0.3, -1.02], [0.58, -0.88], [0.84, -0.54], [0.97, -0.2], [1, 0.08], [0.95, 0.38], [0.82, 0.64]];
  m.torno([...abajo, ...(abierto ? [[0.56, 0.86]] : [[0.62, 0.86], [0.38, 1.03], [0, 1.12]])].map(([a, b]) => [a * r, b * r]), PULPA[i % 3], { n: 14 });
  if (abierto) m.torno([[r * 0.6, r * 0.78], [r * 0.62, r * 0.94], [r * 0.4, r * 0.96], [r * 0.36, r * 0.8], [0, r * 0.78]], (x, _y, z) => (Math.hypot(x, z) < r * 0.38 ? '#bfe6e2' : '#fff6e2'), { n: 14 });
  else m.torno([[r * 0.32, 0], [r * 0.36, r * 0.1], [0, r * 0.2]], GT.canasta2, { y: r * 0.96, n: 8 });
}
/** El machete, parado en su vaina. Cuelga del hueso que tenga el modelo. */
export const machete = (m) => m.en({ x: VAINA[0], y: VAINA[1], z: VAINA[2] }, () => m.caja(1.1, 21, 5.6, '#a9bcc6', { y: -13, z: 6.4 }).tubo([[0, -1.6, 6.4], [0, 4, 6.4], [0, 7.6, 7.6]], 1.9, '#3c2a22', { n: 7, tramos: 5 }).cil(2.3, 2.3, 1.4, GT.laton, { y: -1.6, z: 6.4, n: 8 }));

/** El carretón de cocos, a la derecha de ella (la izquierda de quien mira): cajón de tablas en dos ruedas, la hielera, los cocos y una sombrilla de gajos. El machete, en su vaina, en la orilla del cajón. */
const CARRO = [-61, 8], ABRE = [15, 46.4, 3], RABRE = 8.6;
function carreton() {
  const m = new Modelo(), [X, Z] = CARRO;
  m.en({ x: X, z: Z }, () => {
    m.bloque(48, 15, 32, '#2f9fb0', { y: 26, r: 0.8 }).bloque(52, 3, 36, GT.madera3, { y: 34.6, r: 1.2 });
    for (const s of [-1, 1]) { for (const y of [22.4, 28.4]) m.caja(46, 0.8, 0.6, '#1d7886', { y, z: 16.1 * s }); for (const x of [-15, 0, 15]) m.esfera(1, GT.cal, { x, y: 25.4, z: 16.2 * s, sx: 4.4, sy: 4.4, sz: 0.7, n: 12 }).esfera(1, GT.coco, { x, y: 25.4, z: 16.7 * s, sx: 3, sy: 3, sz: 0.6, n: 10 }); }
    // Las ruedas, con su eje de lado a lado, y las patas que lo dejan quieto.
    m.cil(1.3, 1.3, 40, GT.madera2, { x: -8, y: 12.8, rx: PI / 2, n: 7 });
    for (const s of [-1, 1]) { m.pon(new T.TorusGeometry(10.8, 2, 6, 22), '#4a3a34', { x: -8, y: 12.8, z: 19 * s }); m.cil(3, 3, 4, GT.sol, { x: -8, y: 12.8, z: 19 * s, rx: PI / 2, n: 10 }); for (let i = 0; i < 4; i++) m.cil(0.9, 0.9, 20, GT.sol, { x: -8, y: 12.8, z: 19 * s, rz: (i * PI) / 4 + 0.3, n: 5 }); m.cil(1.8, 1.5, 20, GT.madera2, { x: 20, y: 9.8, z: 11 * s, n: 7 }); }
    for (const s of [-1, 1]) m.tubo([[22, 32, 11 * s], [29, 35.6, 9 * s], [30, 36.4, 7 * s]], 1.5, GT.madera2, { n: 6, tramos: 5 });
    m.tubo([[30, 36.6, -9], [30, 36.6, 9]], 1.8, GT.madera3, { n: 7, tramos: 2 });
    m.bloque(17, 13, 15, GT.rojo, { x: -15, y: 42.4, z: -7, r: 2 }).bloque(18.6, 4, 16.6, GT.cal, { x: -15, y: 50, z: -7, r: 1.4 });
    for (const [i, [x, y, z]] of [[-16, 45, 8.6], [-1, 45, 9.4], [2, 45, -6.4], [-8, 57, 1.6]].entries()) m.en({ x, y, z, rx: 0.5 * sin(i * 2.1), rz: 0.6 * cos(i * 1.7) }, () => coco(m, 9.2, i));
    m.caja(15, 2, 17, GT.madera, { x: 16, y: 37, z: 4 });
    m.tubo([[-20, 34, -13], [-18, 80, -12], [-13, 128, -6]], 1.7, GT.madera3, { n: 7, tramos: 8 });
    m.en({ x: -12, y: 118, z: -4, rx: 0.08, rz: 0.06 }, () => {
      // Los gajos van cada uno en su paño: así un color termina donde empieza el otro.
      const N = 8, en = (a, v, k = 0) => { const r = 43 * v * (1 - 0.06 * abs(sin(a * 4)) * v); return [sin(a) * r, 13 - 21 * v ** 1.8 + k, cos(a) * r]; };
      for (let i = 0; i < N; i++) m.pon(sabana(3, 5, (u, v) => en(((i + u) / N) * PI * 2, v)), i % 2 ? GT.rosa : GT.sol).pon(sabana(3, 3, (u, v) => en(((i + 1 - u) / N) * PI * 2, v, -1)), i % 2 ? GT.rosa2 : GT.sol2);
      m.esfera(2.8, GT.cal, { y: 14.6, n: 9 }).tubo(Array.from({ length: 33 }, (_, i) => en((i / 32) * PI * 2, 1)), 1.1, GT.cal, { n: 5, tramos: 48, tapas: false });
    });
  });
  m.en({ x: VAINA[0], y: VAINA[1], z: VAINA[2] }, () => m.caja(2.6, 25, 7.4, GT.cuero, { y: -14.4, z: 6.4 }).caja(3.2, 2.4, 8.2, GT.cuero2, { y: -2.8, z: 6.4 }));
  const G = arma(m), suelto = (f, x = 0, y = 0, z = 0) => { const s = new Modelo(); f(s); const o = arma(s); o.position.set(x, y, z); G.add(o); return o; };
  const hoja = suelto(machete), x = X + ABRE[0], y = ABRE[1], z = Z + ABRE[2], entero = suelto((s) => coco(s, RABRE, 1), x, y, z), partido = suelto((s) => coco(s, RABRE, 1, true), x, y, z);
  const tapa = suelto((s) => { s.torno([[0, 0.2], [0.5, 0], [0.62, 0.04], [0.5, 0.22], [0.34, 0.3], [0, 0.38]].map(([a, b]) => [a * RABRE, b * RABRE]), (_x, py) => (py < 0.03 * RABRE ? '#fff6e2' : PULPA[1]), { n: 14 }); s.torno([[RABRE * 0.3, 0], [RABRE * 0.33, RABRE * 0.1], [0, RABRE * 0.18]], GT.canasta2, { y: RABRE * 0.3, n: 8 }); }, x, y, z);
  /** El coco que abre: `w`, el segundo del gesto. Con dos golpes la tapa cede un poco; con el tercero salta y cae en la tabla. Al guardar el machete se lo lleva quien lo pidió y sale otro. */
  G.userData.abre = (w, k = 1) => {
    const roto = k > 0.5 && w > 2.32 && w < 7.6, sal = roto ? tope((w - 3.6) / 0.55) : 0, se = roto ? 1 - paso(6.9, 7.5, w) : 1, nace = k > 0.5 && w >= 7.6 ? paso(7.6, 8.3, w) : 1, cede = roto ? 0.05 * paso(2.32, 2.42, w) + 0.07 * paso(2.97, 3.07, w) : 0;
    entero.visible = !roto; entero.scale.setScalar(max(0.001, nace)); entero.position.y = y - RABRE * 1.02 * (1 - nace);
    partido.visible = tapa.visible = roto; partido.scale.setScalar(max(0.001, se)); partido.position.y = y - RABRE * 1.02 * (1 - se); tapa.scale.setScalar(max(0.001, se));
    tapa.position.set(x + 1 * sal, y + RABRE * 0.82 + 7 * sin(PI * sal) - 12.6 * sal * sal, z + 11.6 * sal);
    tapa.rotation.set(cede + sal * PI * 0.94, 0, 0);
  };
  G.userData.abre(0, 0);
  /** Mientras ella lo tiene, el del carretón no se ve. */
  G.userData.presta = (si) => { hoja.visible = !si; };
  return G;
}

/** La tabla, parada en la arena junto a él: crema con su nariz turquesa, una franja coral que cruza, el alma de madera y las tres quillas por detrás. Mide 128 × 34. */
export const TABLA = [54, 0, 7];
export function tabla_(m, x, y, z, o = {}) {
  m.en({ x, y, z, ...o }, () => {
    const H = 128, w = (v) => 17 * sin(PI * tope(0.035 + 0.9 * v)) ** 0.56 * (1 - 0.1 * v), en = (u, v, s) => [(u * 2 - 1) * w(v), H * v, s * 2.4 * (1 - 0.72 * (u * 2 - 1) ** 4) * sin(PI * tope(0.06 + v * 0.9)) ** 0.5 + 9 * max(0, v - 0.7) ** 2 * 2.2], bandas = [[0, 0.16, '#f3e2bd'], [0.16, 0.2, GT.turq], [0.2, 0.34, GT.melon], [0.34, 0.38, GT.sol], [0.38, 0.76, '#f3e2bd'], [0.76, 0.8, GT.melon], [0.8, 1, GT.turq]];
    for (const [a, b, c] of bandas) { const n = max(1, Math.round((b - a) * 24)); m.pon(sabana(6, n, (u, v) => en(1 - u, mezcla(a, b, v), 1)), c).pon(sabana(6, n, (u, v) => en(u, mezcla(a, b, v), -1)), c); }
    m.tubo([...Array.from({ length: 15 }, (_, i) => en(0, i / 14, 0)), ...Array.from({ length: 15 }, (_, i) => en(1, 1 - i / 14, 0))], 1.5, GT.cal, { n: 6, tramos: 60 });
    m.sin(() => m.tubo([[0, 4, 2.6], [0, 60, 2.9], [0, 96, 3.6]], 0.5, GT.madera2, { n: 4, tramos: 8 }));
    for (const [q, h] of [[0, 9], [-9, 14], [9, 14]]) m.en({ x: q, y: h + 4, z: -2.4 }, () => { const f = new T.Shape(); f.moveTo(0, -4); f.lineTo(0, 5); f.quadraticCurveTo(6, 4, 8, 8); f.quadraticCurveTo(8, -1, 0, -4); m.placa(f, 1.2, GT.turq2, { ry: PI / 2, x: -0.6, bisel: 0.2, curva: 4 }); });
  });
}
function tabla() {
  const m = new Modelo(), az = semilla(5);
  tabla_(m, TABLA[0], TABLA[1] - 5, TABLA[2], { rx: -0.035 });
  // El montoncito de arena donde está clavada.
  m.torno([[19, -0.6], [16, 1], [11, 3.2], [5, 5], [0, 5.4]], '#e3c08a', { x: TABLA[0], z: TABLA[2], sz: 0.66, n: 18 });
  for (let i = 0; i < 6; i++) { const a = az() * PI * 2; m.esfera(1.5 + az(), '#d6ae75', { x: TABLA[0] + sin(a) * 15, y: 0.8, z: TABLA[2] + cos(a) * 10, sy: 0.6, n: 6 }); }
  return arma(m);
}

/** Cuánto baja el cuerpo al sentarse (huesos-de-mas.js: SIENTA). */
const BAJA = 8.6;
/** La red que le cubre las patas y se riega: el paño, sus hilos y, por la orilla, la soga con boyas. Por los lados baja hasta la arena. */
function red() {
  const m = new Modelo(), az = semilla(7), cae = (u, v, k = 0) => {
    const a = mezcla(-1.56, 1.58, u), r = mezcla(12, 58 + 5 * sin(u * 13), v), lado = paso(0, 0.17, u) * paso(1, 0.83, u);
    const lomo = mezcla(31.4, 9.8, paso(0.12, 0.92, v)) + 4.6 * Math.exp(-(((v - 0.42) / 0.2) ** 2)) * (0.5 + 0.5 * cos(a * 4.4)) + 1.6 * sin(u * 22 + v * 5) * sin(PI * v);
    return [sin(a) * r * 1.02 + 2, mezcla(9.6, lomo, lado) - BAJA + k, 11 + cos(a) * r * 0.82];
  };
  m.pon(sabana(38, 10, (u, v) => cae(u, v)), (_x, _y, _z, i) => (floor(i / 11) % 5 < 2 ? '#247f66' : GT.malla));
  for (const s of [1, -1]) for (let i = -8; i <= 24; i += 2) { const p = []; for (let k = 0; k <= 8; k++) { const u = (i + s * k) / 16; if (u >= -0.001 && u <= 1.001) p.push(cae(u, 0.04 + (k / 8) * 0.94, 0.8)); } if (p.length > 1) m.tubo(p, 0.6, GT.malla3, { n: 3, tramos: (p.length - 1) * 2, tapas: false }); }
  m.tubo([...Array.from({ length: 33 }, (_, i) => cae(i / 32, 1, 0.8))], 1.3, GT.soga, { n: 5, tramos: 44 });
  for (let i = 0; i < 9; i++) { const p = cae((i + 0.5) / 9, 1, 2.4); m.torno([[0, -3.6], [1.6, -3.4], [2.9, -2.2], [3.4, 0], [2.9, 2.2], [1.6, 3.4], [0, 3.6]], i % 3 === 1 ? GT.sol : GT.naranja, { x: p[0], y: p[1], z: p[2], rz: PI / 2, ry: az() * 3, n: 12 }); }
  const G = new T.Group(), tela = arma(m);
  tela.position.set(0, 0, 16);
  tela.children[0].position.z = -16;
  G.add(tela);
  /** Cuánto se ha regado, de 0 (nada: va caminando) a 1; `alza`, lo que la levanta al sacudirla. */
  G.userData.riega = (k, alza = 0) => { G.visible = k > 0.01; const q = max(0.02, k); tela.scale.set(q, q * (1 + 0.32 * alza), q); };
  G.userData.riega(0);
  return G;
}
export const SUYAS = { coquera: carreton, surfito: tabla, redera: red };
/** Le deja a su dueño lo suyo a la mano, para que sus gestos lo muevan. */
export const deja = (oso, cosa) => { oso.huesos[0].userData.cosa = cosa; return cosa; };
