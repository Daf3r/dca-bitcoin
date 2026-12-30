// (868) El árbol de la plaza del reino: un roble muy viejo, de tronco ancho y nudoso, con musgo por donde le da la sombra, setas, y una puertecita al pie con su ventana encendida. La copa es redonda y honda, con brazos que se tuercen.
import { DEL_TECOLOTE, inclina, PUNTA, tronco } from '../arbol-plaza.js';
import { copa } from './arboleda.js';
import { arco } from './pueblo.js';
import { mezclaColor, paso, semilla } from './util.js';

const { cos, max, sin } = Math, OSCURA = '#54402f', CLARA = '#94795a', MUSGO = '#5d8537';
/** Las matas de la copa: [a la derecha, de alto, hacia la plaza, radio]. */
const COPA = [
  [-4.3, 7.3, 0.5, 1.65], [-3.0, 6.8, 2.0, 1.4], [-1.0, 7.1, 2.8, 1.7], [1.1, 6.75, 3.0, 1.35], [2.9, 7.2, 2.0, 1.65], [4.4, 7.0, 0.3, 1.6], [3.0, 7.4, -1.8, 1.7], [0.4, 7.3, -2.7, 1.7], [-2.4, 7.5, -2.1, 1.7],
  [-2.5, 8.7, 0.4, 1.75], [-0.6, 8.9, 1.7, 1.6], [1.5, 8.6, 1.3, 1.65], [2.6, 8.7, -0.5, 1.5], [0.2, 9.2, -0.9, 1.75], [0.5, 9.9, 0.5, 1.4], [-1.2, 9.7, 0.1, 1.3],
];
export function arbolDeLaPlaza(m, hojas, luz, X, Z) {
  const y = 0.35, az = semilla(868), en = ([a, b, c, ...l]) => [X + a, y + b, Z + c, ...l], tonos = ['#234f2b', '#527f38', '#9dbb52'];
  // La corteza: surcos hondos, y el musgo que sube desde las raíces.
  tronco(m, X, Z, { raiz: (a) => max(0, cos(a * 5 + 0.7)) ** 1.4 * 1.5, grueso: 1.12, sube: 2.6, tono: (t, a) => mezclaColor(mezclaColor(OSCURA, CLARA, 0.5 + 0.5 * cos(a * 9 + t * 5 + sin(t * 9))), MUSGO, max(0, 0.9 - t * 1.7) * paso(-0.2, 0.7, sin(a * 2 + 1.1 + t * 3))) });
  for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 13]) {
    const [a, b, c] = COPA[k], g = (k % 2 ? -1 : 1) * 0.55;
    m.tubo([[X - inclina(X, 3.5) + a * 0.05, y + 3.5, Z + c * 0.05], [X + a * 0.26 - c * g * 0.12, y + 4.7, Z + c * 0.3 + a * g * 0.12], [X + a * 0.6 + c * g * 0.16, y + b * 0.76, Z + c * 0.6], [X + a * 0.95, y + b * 0.98, Z + c * 0.95]], (t) => 0.6 - 0.46 * t, (_x, h) => mezclaColor(CLARA, OSCURA, 0.3 + 0.3 * sin(h * 4)), { n: 7, tramos: 12, tapas: false });
  }
  m.tubo(DEL_TECOLOTE(X, Z, y), (t) => 0.42 - 0.31 * t, CLARA, { n: 8, tramos: 14 });
  copa(hojas, COPA.map(en), az, { n: 17, talla: 0.42, ancho: 0.44, chato: 0.8, abajo: -0.55, fino: 1, sombra: true, tonos });
  copa(hojas, PUNTA.map(en), az, { n: 30, talla: 0.3, ancho: 0.44, tonos });
  // La puertecita, en el hueco entre dos raíces, con su ventana redonda; y las setas.
  m.pegado(() => m.en({ x: X - inclina(X, 0) + 0.4, y: y + 0.06, z: Z + 1.17, ry: 0.32, rx: -0.07 }, () => {
    for (const [w, h, z, c] of [[1.02, 1.5, -0.12, '#b3a78f'], [0.8, 1.37, -0.05, '#5d331d'], [0.7, 1.3, 0, '#8f2f3f']]) m.placa(arco(w, h), 0.13, c, { z, bisel: 0.015 });
    for (const h of [0.3, 0.72]) m.caja(0.6, 0.05, 0.02, '#e3b24a', { x: -0.04, y: h, z: 0.155 });
    m.esfera(0.05, '#ffd05e', { x: 0.24, y: 0.52, z: 0.18, n: 7 }).torno([[0.12, 0], [0.19, 0], [0.19, 0.05], [0.12, 0.05]], '#e3b24a', { y: 1.0, z: 0.14, rx: 1.57, n: 12 });
  }));
  luz.en({ x: X - inclina(X, 0) + 0.4, y: y + 0.06, z: Z + 1.17, ry: 0.32, rx: -0.07 }, () => luz.cil(0.14, 0.14, 0.03, '#ffe2a0', { y: 1.0, z: 0.15, rx: 1.57, n: 10 }));
  for (const [a, c, s] of [[1.62, 0.7, 1], [1.9, 0.95, 0.7], [-1.0, 1.35, 1.1], [-0.72, 1.6, 0.75], [-1.35, 1.55, 0.6]]) m.en({ x: X - inclina(X, 0) + a, y: y - 0.05, z: Z + c, s }, () => m.cil(0.05, 0.07, 0.24, '#f3e6cc', { y: 0.12, n: 6 }).torno([[0, 0.36], [0.12, 0.33], [0.19, 0.24], [0.2, 0.19], [0, 0.22]], (_x, h) => (h > 0.22 ? '#c8402f' : '#f3e6cc'), { n: 9 }));
}
