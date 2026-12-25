// El buzón rojo del cartero (514). Está en su retrato y, en la orilla, junto al letrero de la próxima parada (519).
import * as T from 'three';
import { Modelo } from './util.js';

const { PI } = Math;
/** `v`: 1, con carta: la banderita arriba y el sobre asomado. Mide unos 97 de alto: como un oso de 100. */
export function formaBuzon(v = 1) {
  const m = new Modelo(), l = new T.Shape(), ROJO = '#d8432f', ROJO2 = '#a92f22';
  m.bloque(9, 62, 9, '#a4683e', { y: 31, r: 1.6 }).bloque(30, 5, 26, '#c98f5c', { y: 62, r: 1.6 }).tubo([[0, 38, 0], [7, 50, 0], [13, 60, 0]], 2, '#7d4a2b', { n: 8, tramos: 6 });
  // La caja: un túnel con su tapa abierta hacia el frente.
  l.moveTo(-17, 0); l.lineTo(17, 0); l.lineTo(17, 17); l.absarc(0, 17, 17, 0, PI, false); l.lineTo(-17, 0);
  m.placa(l, 46, ROJO, { y: 65, z: -26, bisel: 1.4 }).placa(l, 1.2, '#3a1512', { y: 65, z: 21.4, bisel: 0.2, sx: 0.88, sy: 0.9 });
  m.en({ y: 65, z: 23, rx: 1.32 }, () => m.placa(l, 1.6, ROJO2, { bisel: 0.8 }).cil(2, 2, 3, '#ffc24a', { y: 27, z: 3, rx: PI / 2, n: 16 }));
  m.en({ x: 19.4, y: 78, z: 2, rx: v ? 0 : 1.57 }, () => m.cil(1.3, 1.3, 26, '#d9922c', { y: 11, n: 10 }).bloque(1.8, 9, 13, '#ffc24a', { y: 20, z: 6, r: 0.8 }).esfera(2.6, '#d9922c', { n: 14 }));
  if (v) m.en({ x: -1, y: 76, z: 22, rx: -0.24, rz: 0.12, ry: 0.1 }, () => {
    m.bloque(26, 17, 1.6, '#fff6e2', { r: 0.6 });
    m.tubo([[-12.4, 8, 1.1], [0, -1.6, 1.4], [12.4, 8, 1.1]], 0.55, '#d3bd95', { n: 6, tramos: 12 }).cil(3, 3, 1.4, '#c9452f', { y: -1, z: 1.5, rx: PI / 2, n: 22 });
  });
  return m.geometria();
}
