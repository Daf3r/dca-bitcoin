// (848) Lo que llevan los diez en las fechas del pueblo: la botella con su mensaje, el corazón de vidrio, las cocadas, el mecate del nudo, el salabre y los cocos que suenan. En medidas de oso (100 = su
// altura), con la patita derecha en el origen, como en enseres.js.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { conchita } from './plaza-mar.js';
import { manta, MAR, red } from './piezas-mar.js';
import { mezcla, Modelo } from './util.js';

const { PI, abs, cos, floor, hypot, max, sin, sqrt } = Math, ARO = PI * 2;
/** Entre las dos patitas de quien las lleva como una caja (gestos.js: `V.caja`): el centro cae a 15.5 de la derecha. */
const EN_MEDIO = -15.5;
const enLaMano = (f) => { const m = new Modelo(), v = new Modelo(); f(m, v); return enCapa(arma(m, v)); };
/** El vidrio con lo que trae adentro: opaco, con el papel que se le ve al trasluz. */
const VIDRIO = ['#2f9f93', '#6fd6c6', '#b9f1e4'];

/** La botella que trajo la marea, acostada: su corcho, el papel enrollado con cinta y un poco de arena. */
export const botella = () => enLaMano((m) => m.en({ x: EN_MEDIO, y: 1.5, z: 3, rz: PI / 2 - 0.16 }, () => {
  const F = [[0, -17], [5.6, -17], [7, -15.4], [7.1, -11.6], [7.1, -11.3], [7.1, -4], [7.1, -3.7], [7.1, -1], [7.1, -0.7], [7.05, 5], [7, 5.3], [6, 8.2], [3.4, 11.4], [2.7, 13], [2.7, 17.6], [3.4, 17.8], [3.4, 19.4], [2.4, 19.6]], N = 72;
  // Por el frente se ve el papel: una ventana clara con su cinta. El resto, vidrio de mar.
  m.pon(...manta(F.length - 1, N, (i, j) => { const [r, y] = F[i], g = (j / N) * ARO, papel = y > -11.5 && y < 5.2 && abs(Math.atan2(sin(g), cos(g))) < 1.05; return [sin(g) * r, y, cos(g) * r, papel ? (y > -3.8 && y < -0.8 ? MAR.coral2 : '#fff0cf') : y > 17.7 || cos(g * 3 + y * 0.2) > 0.86 ? VIDRIO[2] : VIDRIO[y < -13 ? 0 : 1]]; }, true));
  m.es('palo', () => m.cil(2.5, 2.2, 5, '#c99a63', { y: 21, n: 12 }));
  m.es('soga', () => m.pon(new T.TorusGeometry(3.4, 0.7, 5, 18), MAR.soga, { y: 12.6, rx: PI / 2 }).pon(new T.TorusGeometry(3.2, 0.7, 5, 18), MAR.soga2, { y: 14, rx: PI / 2 }));
  m.pon(...conchita(MAR.rosa), { y: 12.4, z: 4.2, s: 3.4 });
}));

/** Un corazón de vidrio de mar, redondeado por las olas. Se enseña de frente. */
export const corazon = (c = '#e8475c', luz = '#ff9aa4') => enLaMano((m) => m.en({ y: 11, z: 5, s: 1.05 }, () => {
  const borde = (a) => { const s = sin(a); return [10.4 * s * s * s, 8.4 * cos(a) - 3.2 * cos(2 * a) - 1.3 * cos(3 * a) - 0.5 * cos(4 * a)]; };
  for (const s of [1, -1]) m.pon(...manta(8, 48, (i, j) => { const k = sin((i / 8) * PI / 2), [x, y] = borde((j / 48) * ARO), h = 4.4 * sqrt(max(0, 1 - k * k)); return [x * k, y * k + 0.8, s * h, i < 2 ? luz : i < 6 ? c : '#d23a52']; }, s < 0));
}));

/** La batea de cocadas: ocho montoncitos de coco rallado, blancos y rosados, en su hoja. */
export const cocadas = () => enLaMano((m) => m.en({ x: EN_MEDIO, y: 0.6, z: 5 }, () => {
  m.es('madera', () => m.torno([[0, -1.4], [13, -1.4], [15.6, 0.4], [16.6, 3.2], [15.6, 3.4], [14, 1], [0, 0.6]], ['#a9713e', '#c98f58'], { sz: 0.74, n: 26 }));
  m.es('hoja', () => m.pon(...manta(2, 14, (i, j) => { const u = j / 14, l = i - 1, w = 12 * sin(PI * (0.06 + 0.9 * u)) ** 0.6; return [(u - 0.5) * 29, 1.3 + 1.3 * abs(l) + 0.3 * sin(u * 12), l * w * 0.76, i === 1 ? '#7fbf6a' : j % 2 ? '#4a9a52' : '#5aa85a']; })));
  for (let i = 0; i < 8; i++) { const a = (i / 7) * ARO, r = i < 7 ? 1 : 0, C = i % 2 ? ['#fff6e4', '#f1dcb8'] : ['#ffd0cf', '#f29d9c']; m.pon(new T.IcosahedronGeometry(3.5, 1), (x, y, z) => C[sin(x * 5 + z * 3) * cos(y * 6 + i) > 0.1 ? 1 : 0], { x: sin(a) * 9.4 * r, y: 4 + (r ? 0 : 1.4), z: cos(a) * 6 * r, sy: 0.8, ry: i }); }
}));

/** El mecate, de una patita a la otra, con el nudo a medio cerrar en el centro y las dos puntas colgando. `chico`: el de quien aprende, sin nudo todavía. */
export const mecate = (chico = false) => enLaMano((m) => m.es('soga', () => {
  const X = EN_MEDIO, C = [MAR.soga, '#b98a4e'], pinta = (_x, _y, _z, i) => C[floor(i / 7) % 2], op = { n: 7, tramos: 34 }, G = 1.35;
  if (chico) { m.tubo([[-32, -15, 3], [-31.4, -6, 3.4], [-31, 0, 4], [-24, -6.5, 6], [X, -9, 7], [-7, -6.5, 6], [0, 0, 4], [0.6, -7, 3.4], [1.2, -14, 3]], G, pinta, op); return; }
  // Medio ballestrinque: dos vueltas que se cruzan y se ve por dónde entra la punta.
  m.tubo([[1.4, -17, 3], [0.8, -7, 3.6], [0, 0, 4], [-7, -1.6, 6], [X + 3.4, -3.4, 7.6], [X - 3.6, -1.2, 9.4], [X - 5, 4.4, 8.2], [X + 0.4, 7, 6.6], [X + 5.2, 3.2, 5.6], [X + 2.2, -2.8, 5]], G, pinta, op);
  m.tubo([[-32.4, -18, 3], [-31.8, -8, 3.6], [-31, 0, 4], [-24, -1.6, 6], [X - 3.4, -3.8, 5.6], [X + 4, -1.8, 9.6], [X + 5.6, 4.6, 8.8], [X, 8.4, 8], [X - 6, 3.6, 6.4], [X - 2, -3, 9]], G, pinta, op);
}));

/** El salabre: un aro con su red al final de un palo largo. Baja inclinado, como la escoba, y con él se juntan los papelillos del suelo. */
export const salabre = () => enLaMano((m) => m.en({ rx: -0.2, rz: -0.34 }, () => {
  m.es('palo', () => m.cil(1.5, 1.6, 49, '#c98d4b', { y: -13.5, n: 8 }));
  m.es('soga', () => { for (const y of [6, 3.4]) m.pon(new T.TorusGeometry(1.9, 0.6, 5, 12), MAR.coral, { y, rx: PI / 2 }); });
  m.en({ y: -43, rx: 0.62, z: 2 }, () => {
    m.es('metal', () => m.pon(new T.TorusGeometry(9.2, 0.85, 6, 26), '#c9d6d8', { rx: PI / 2, sx: 1.12 }));
    red(m, (u, v) => { const a = u * ARO, r = 9 * (1 - 0.72 * v * v); return [sin(a) * r * 1.12, -9.5 * v * (1 - 0.25 * v), cos(a) * r]; }, 12, 5, { r: 0.34, c: '#fff6e0', filo: null });
    // Los papelillos que ya juntó.
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 5.4 * sqrt((i % 6) / 6); m.pon(new T.BoxGeometry(2.8, 0.4, 1.8), ['#ff7a2a', '#17a89c', '#ffc22e', '#ef4f8c', '#8a5bd0'][i % 5], { x: sin(a) * r, y: -5.6 + (i % 3) * 0.9, z: cos(a) * r, rx: a, rz: a * 1.7, ry: a }); }
  });
}));

/** Medio coco en cada patita, con la boca hacia el otro: al juntarlos suenan. `lado`: 1 la derecha, -1 la izquierda. */
export const medioCoco = (lado = 1) => enLaMano((m) => m.en({ x: -4.4 * lado, y: 5, z: 5, rz: (PI / 2) * lado, s: 1.35 }, () => {
  m.es('corteza', () => m.torno([[0, -6], [1.7, -5.85], [3.3, -5.35], [4.8, -4.4], [5.9, -2.9], [6.5, -1], [6.7, 1]], (x, y, z) => (sin(Math.atan2(x, z) * 9) > 0.35 ? '#8f6038' : y < -5 ? '#4f3019' : '#744829'), { n: 32 }));
  m.torno([[6.7, 1], [5.6, 1.1], [5, -0.6], [3.4, -2.8], [0, -3.6]], '#fff6e4', { n: 32 });
}));

/** El mangle recién nacido: el tallito con sus hojas y las raíces que lo paran, en su bolsa de tierra. */
export const mangle = () => enLaMano((m) => m.en({ x: EN_MEDIO, y: -3, z: 4 }, () => {
  m.es('corteza', () => { m.torno([[0, -7], [6, -7], [7.6, -4], [7.2, 1.4], [5.6, 2.6], [0, 3]], ['#5b3a25', '#7a5236'], { n: 18 }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; m.tubo([[0, 11, 0], [sin(a) * 3.4, 8.6, cos(a) * 3.4], [sin(a) * 5.2, 2, cos(a) * 5.2]], 0.75, '#8a5a3a', { n: 5, tramos: 6 }); } m.tubo([[0, 2, 0], [0.6, 14, 0.4], [0, 27, 0]], (t) => 1.3 - 0.5 * t, '#7a5236', { n: 6, tramos: 8 }); });
  m.es('hoja', () => { for (let i = 0; i < 13; i++) { const y = 13 + i * 1.25, a = i * 2.4, L = 12 - i * 0.35; for (const s of [false, true]) m.en({ y, ry: a, rx: 0.3 - i * 0.1 }, () => m.pon(...manta(2, 7, (k, j) => { const u = j / 7, l = k - 1, w = 4.3 * sin(PI * mezcla(0.04, 0.96, u)) ** 0.7; return [l * w, 1.1 * abs(l) + 2.2 * sin(u * 2.6) - (s ? 0.12 : 0), u * L, k === 1 ? '#b4e57e' : i % 2 ? '#3f9a4c' : '#5cb85c']; }, s))); } });
}));

/** El farol de botella: vidrio verde con su candela, colgado de una vara con soga. */
export const farolDeBotella = (c = '#5fd6c0', lado = 1) => {
  const m = new Modelo(), v = new Modelo(), g = -0.5 * lado, x = sin(0.5) * 33 * lado, y = cos(0.5) * 33 - 3;
  m.en({ rz: g }, () => m.es('palo', () => m.cil(1.15, 1.3, 46, '#b98147', { y: 9, n: 7 })));
  m.es('soga', () => m.tubo([[x, y + 1.4, 0], [x, y + 2.6, 2.4], [x, y, 4.5]], 0.6, MAR.soga, { n: 5, tramos: 6 }).pon(new T.TorusGeometry(3, 0.7, 5, 14), MAR.soga2, { x, y: y - 3.4, z: 4.5, rx: PI / 2 }));
  const F = [[2.5, -1], [2.6, -4.6], [3.4, -6.2], [4.6, -7.6], [6, -9.6], [6.6, -11], ...Array.from({ length: 12 }, (_, i) => [6.85, -11.8 - i * 0.7]), [6.6, -20.6], [5.8, -21.6], [0, -21.8]];
  v.en({ x, y, z: 4.5 }, () => v.torno(F, (px, py, pz) => { const a = abs(px) / 6.8, k = hypot(a * 2.6, (py + 16) / (py > -16 ? 4.2 : 2.6)); return py > -5 ? '#2f9f93' : k < 0.6 ? '#fff6d0' : k < 1 ? '#ffd98a' : py < -20 ? '#3aa893' : c; }, { n: 44 }));
  m.es('palo', () => m.cil(3.6, 3.2, 1.6, '#6b4226', { x, y: y - 22.2, z: 4.5, n: 14 }));
  return enCapa(arma(m, v));
};

/** El moño de la tabla que se estrena: dos lazos y sus puntas. En las medidas de la tabla (suyas-arrecife.js). */
export const mono = (c = '#e0384a', c2 = '#ff7a86') => enLaMano((m) => m.es('tela', () => {
  for (const s of [-1, 1]) {
    m.pon(...manta(20, 6, (i, j) => { const a = (i / 20) * ARO, u = j / 6; return [s * (2 + 11 * sin(a / 2) * (0.6 + 0.4 * u)), 7 * sin(a) * (0.7 + 0.3 * sin(PI * u)) + 1.4, (u - 0.5) * 6 + 2.6 * sin(a / 2), i > 7 && i < 14 ? c2 : c]; }, s > 0)).pon(...manta(20, 6, (i, j) => { const a = (i / 20) * ARO, u = j / 6; return [s * (2 + 10.6 * sin(a / 2) * (0.6 + 0.4 * u)), 6.6 * sin(a) * (0.7 + 0.3 * sin(PI * u)) + 1.4, (u - 0.5) * 6 + 2.6 * sin(a / 2), c]; }, s < 0));
    m.en({ x: s * 3, y: -1, z: 1.6, rz: s * 0.36 }, () => m.bloque(4.6, 15, 0.8, s > 0 ? c : c2, { y: -7, r: 0.3 }));
  }
  m.esfera(3.4, c2, { z: 2.4, y: 1.2, sy: 1.1, n: 12 });
}));
