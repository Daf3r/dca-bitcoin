// La misma loza en el quiosco, la fuente y los respaldos. Todo se cose a la malla del pueblo.
import * as T from 'three';
import { KIOSCO, LOZA } from './aldea.js';

// Los lados son parte del dibujo. El modo ligero tampoco redondea el rombo ni el hexágono.
let montura, placa;

/** La montura se hunde en el soporte. El esmalte y el sello miran hacia +z. */
function azulejo(m, i) {
  montura ??= new T.CylinderGeometry(0.171, 0.181, 0.062, LOZA.lados);
  placa ??= new T.CylinderGeometry(0.149, 0.15, 0.018, LOZA.lados);
  const o = { rx: Math.PI / 2, sx: 1.62, sinSombra: true };
  m.pon(montura, KIOSCO.borde, { ...o, z: -0.021 });
  m.pon(placa, LOZA.esmalte, { ...o, z: 0.013 });
  m.en({ z: 0.023, sx: 0.43, sy: 0.29, sz: 0.32 }, () => KIOSCO.sello(m, i));
}

/** Una vuelta de ocho piezas, otra de rombos más pequeños y dos filetes bajo el borde. */
export function cenefa(m) {
  for (let i = 0; i < 8; i++) {
    m.en({ ry: i * Math.PI / 4 }, () => m.en({ z: 2.44, y: 0.537 }, () => azulejo(m, i)));
    m.en({ ry: (i + 0.5) * Math.PI / 4 }, () => {
      m.caja(0.164, 0.164, 0.072, LOZA.canto, { z: 2.42, y: 0.537, rz: Math.PI / 4, sinSombra: true });
    });
  }
  m.torno([[2.54, 0.79], [2.58, 0.82], [2.58, 0.875], [2.56, 0.89]], LOZA.esmalte, { n: 40, sinSombra: true });
  m.torno([[1.26, 1.85], [1.335, 1.9], [1.35, 1.94], [1.309, 1.955]], LOZA.canto, { n: 28, sinSombra: true });
}

/** Las dos tablas de asiento dejan el mismo apoyo a 67 cm del suelo. La insignia va por detrás. */
export function banca(m) {
  const { hierro, tabla, esmalte } = LOZA;
  for (const z of [-0.16, 0.14]) m.bloque(2.3, 0.1, 0.26, tabla, { y: 0.62, z, r: 0.03 });
  m.caja(1.78, 0.08, 0.08, hierro, { y: 0.534, z: 0.194 });
  for (const x of [-0.9, 0.9]) {
    m.caja(0.134, 0.09, 0.685, hierro, { x, y: 0.535, z: -0.073 });
    for (const s of [-1, 1]) {
      const z = -0.02 + s * 0.2;
      m.caja(0.12, 0.45, 0.108, hierro, { x, y: 0.298, z, rx: -s * 0.22 });
      m.caja(0.16, 0.1, 0.148, hierro, { x, y: 0.05, z: z + s * 0.05 });
      m.caja(0.14, 0.044, 0.128, KIOSCO.borde, { x, y: 0.115, z: z + s * 0.04, rx: -s * 0.22 });
    }
  }
  m.en({ y: 1.11, z: -0.415, rx: -0.18 }, () => {
    for (const y of [-0.16, 0.16]) m.bloque(2.3, 0.24, 0.08, tabla, { y, r: 0.03 });
    for (const x of [-0.9, 0.9]) {
      m.bloque(0.105, 0.9, 0.1, hierro, { x, y: -0.16, z: -0.078, r: 0.024 });
      for (const y of [-0.16, 0.16]) m.cil(0.044, 0.037, 0.192, KIOSCO.borde, { x, y, z: -0.051, rx: Math.PI / 2, n: 8 });
    }
    m.en({ y: 0.16, z: -0.041, ry: Math.PI, s: 0.63 }, () => azulejo(m, 0));
    for (const s of [-1, 1]) m.caja(0.62, 0.038, 0.022, esmalte, { x: s * 0.501, y: 0.16, z: -0.044 });
  });
}
