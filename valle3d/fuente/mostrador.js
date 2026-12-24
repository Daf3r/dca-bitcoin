// El mostrador de la panadería (513): la caja registradora que marca cada compra. No entra en la app: es la foto `foto-caja.webp`, que saca
// `retratos.mjs` con `caja.json`. Se mide como un oso de 100: el cero, en el piso; la ranura del papel queda en medio, para que el comprobante salga de ahí.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { bolsillo } from './osos.js';
import { Modelo } from './util.js';

const MAD = '#a4683e', MAD2 = '#7d4a2b', MAD3 = '#c98f5c', VERDE = '#1c7f78', VERDE2 = '#135f5c', ORO = '#ffc24a', ORO2 = '#d9922c', CREMA = '#fbeccb', TINTA = '#1b2733';
const { PI } = Math;

/** `v`: 0, esperando; 1, la tecla a fondo, la manivela abajo y la moneda arriba. */
function caja(v = 0) {
  const m = new Modelo(), l = new Modelo();
  // El mostrador: la tabla, su canto y las duelas de enfrente.
  m.bloque(232, 7, 62, MAD3, { y: 33, z: 46, r: 3 }).bloque(228, 3, 58, MAD, { y: 28.4, z: 45, r: 1 });
  for (let k = -7; k <= 7; k++) m.bloque(14.2, 40, 5, k % 2 ? MAD : '#97603a', { x: k * 15, y: 8, z: 68, r: 1.4 });
  // La base, con el cajón y la ranura dorada por donde sale el papel.
  m.bloque(92, 17, 50, MAD2, { y: 45, z: 46, r: 3 }).bloque(84, 11, 3, MAD, { y: 45, z: 71, r: 1.4 });
  m.bloque(74, 6.4, 3.4, ORO, { y: 45, z: 73, r: 1.6 }).bloque(67, 2.6, 1, TINTA, { y: 44.6, z: 74.6, r: 0.4 });
  // El cuerpo, con su frente inclinado, de perfil.
  const lado = new T.Shape();
  [[-22, 0], [21, 0], [21, 6], [6, 30], [6, 40], [-22, 40]].forEach(([z, y], i) => lado[i ? 'lineTo' : 'moveTo'](z, y));
  const cuerpo = new T.ExtrudeGeometry(lado, { depth: 78, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 4 });
  cuerpo.rotateY(-PI / 2);
  m.pon(cuerpo, VERDE, { x: 39, y: 54, z: 44 });
  for (const s of [-1, 1]) m.tubo([[s * 41.4, 55, 66], [s * 41.4, 60, 66], [s * 41.4, 85, 51], [s * 41.4, 95, 51]], 1.3, ORO2, { n: 8, tramos: 22 });
  // Las teclas, en tres filas que siguen la pendiente.
  for (let f = 0; f < 3; f++) for (let c = 0; c < 6; c++) {
    const u = 0.2 + f * 0.3, hunde = v && f === 1 && c === 5 ? 2.6 : 0, x = -30 + c * 12;
    m.en({ x, y: 60 + 24 * u, z: 66 - 15 * u, rx: 0.56 }, () => {
      m.cil(1.4, 1.4, 6, ORO2, { y: 1.5 - hunde, rx: PI / 2 - 0.56 - 0.35, n: 10 });
      m.cil(4.5, 4.5, 2.6, c === 5 ? '#ff8f2e' : f === 0 ? '#f4d9a4' : CREMA, { z: 4.6 - hunde, y: 1.6, rx: PI / 2, n: 24 }).torno([[4.5, -1.4], [5.1, -1], [5.1, 1], [4.5, 1.4]], ORO, { z: 4.6 - hunde, y: 1.6, rx: PI / 2, n: 24 });
    });
  }
  // La ventanita de arriba y, sobre ella, la moneda que sube al marcar.
  m.bloque(84, 20, 26, VERDE2, { y: 104, z: 36, r: 5 }).bloque(74, 13, 2, ORO, { y: 104, z: 49.4, r: 3 });
  l.bloque(70, 9.6, 1.4, v ? '#ffe9a8' : '#ffd98a', { y: 104, z: 50.6, r: 2 });
  for (let k = -2; k <= 2; k++) m.esfera(1.7, TINTA, { x: k * 11, y: 104, z: 51.4, sz: 0.4, n: 14 });
  m.bloque(26, 4, 12, ORO2, { y: 115, z: 36, r: 1.6 });
  m.en({ y: v ? 131 : 121, z: 36 }, () => {
    m.cil(1.6, 1.6, 14, ORO2, { y: -10, n: 10 });
    m.cil(11, 11, 4, '#f7931a', { rx: PI / 2, n: 44 }).torno([[10.4, -2.6], [12.4, -2], [12.4, 2], [10.4, 2.6]], ORO, { rx: PI / 2, n: 44 });
    // La ₿, de trazos.
    const b = (l2) => m.tubo(l2, 1.05, CREMA, { n: 8, tramos: 18 });
    b([[-3.4, 5.4, 2.8], [-3.4, -5.4, 2.8]]);
    b([[-3.6, 5.2, 2.8], [1.4, 5.2, 2.8], [3.6, 3.6, 2.8], [3, 1, 2.8], [0.6, 0.2, 2.8], [-3.4, 0.2, 2.8]]);
    b([[-3.4, 0.2, 2.8], [2, 0.1, 2.8], [4.4, -2, 2.8], [3.6, -4.6, 2.8], [1, -5.2, 2.8], [-3.6, -5.2, 2.8]]);
    for (const x of [-1.8, 1.2]) for (const y of [6.4, -6.4]) m.cil(0.8, 0.8, 2.6, CREMA, { x, y, z: 2.6, n: 8 });
  });
  // La manivela, del lado de la panadera.
  m.cil(5, 5, 6, ORO, { x: 45, y: 78, z: 30, rz: PI / 2, n: 24 });
  m.en({ x: 49, y: 78, z: 30, rx: v ? 1.9 : 0.35 }, () => { m.tubo([[0, 0, 0], [1, 10, 0], [2, 20, 0]], 1.8, ORO2, { n: 10, tramos: 10 }).cil(3.4, 3.8, 13, '#c9452f', { x: 7, y: 20.6, rz: PI / 2, n: 20 }); });
  // Lo del mostrador: el pan del día y la campanita.
  m.en({ x: -84, y: 37, z: 52 }, () => {
    m.torno([[0, 0], [15, 0], [18.5, 4], [19.5, 9], [18, 9.4], [16, 5], [0, 4]], MAD3, { n: 34 });
    for (const [x, z, r] of [[-7, 3, 0.4], [6, 5, -0.5], [0, -5, 0]]) m.en({ x, y: 9.4, z, ry: r }, () => { m.esfera(8, '#d98a3d', { sx: 1, sy: 0.72, sz: 0.8, n: 26 }); for (const k of [-1, 0, 1]) m.tubo([[k * 4 - 1.5, 5.2, -3], [k * 4, 5.9 - Math.abs(k) * 0.7, 0], [k * 4 + 1.5, 5, 3]], 0.8, '#f3c681', { n: 7, tramos: 8 }); });
  });
  const g = new T.Group(), o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  g.add(o, new T.Mesh(l.geometria(), brillo({ vertexColors: true })));
  return g;
}
/** (514) El buzón del cartero: `v`: 1, con carta: la banderita arriba y el sobre asomado. */
function buzon(v = 1) {
  const m = new Modelo(), l = new T.Shape(), ROJO = '#d8432f', ROJO2 = '#a92f22';
  m.bloque(9, 62, 9, MAD, { y: 31, r: 1.6 }).bloque(30, 5, 26, MAD3, { y: 62, r: 1.6 }).tubo([[0, 38, 0], [7, 50, 0], [13, 60, 0]], 2, MAD2, { n: 8, tramos: 6 });
  // La caja: un túnel con su tapa abierta hacia el frente.
  l.moveTo(-17, 0); l.lineTo(17, 0); l.lineTo(17, 17); l.absarc(0, 17, 17, 0, PI, false); l.lineTo(-17, 0);
  m.placa(l, 46, ROJO, { y: 65, z: -26, bisel: 1.4 }).placa(l, 1.2, '#3a1512', { y: 65, z: 21.4, bisel: 0.2, sx: 0.88, sy: 0.9 });
  m.en({ y: 65, z: 23, rx: 1.32 }, () => m.placa(l, 1.6, ROJO2, { bisel: 0.8 }).cil(2, 2, 3, ORO, { y: 27, z: 3, rx: PI / 2, n: 16 }));
  m.en({ x: 19.4, y: 78, z: 2, rx: v ? 0 : 1.57 }, () => m.cil(1.3, 1.3, 26, ORO2, { y: 11, n: 10 }).bloque(1.8, 9, 13, ORO, { y: 20, z: 6, r: 0.8 }).esfera(2.6, ORO2, { n: 14 }));
  if (v) m.en({ x: -1, y: 76, z: 22, rx: -0.24, rz: 0.12, ry: 0.1 }, () => {
    m.bloque(26, 17, 1.6, '#fff6e2', { r: 0.6 });
    m.tubo([[-12.4, 8, 1.1], [0, -1.6, 1.4], [12.4, 8, 1.1]], 0.55, '#d3bd95', { n: 6, tramos: 12 }).cil(3, 3, 1.4, '#c9452f', { y: -1, z: 1.5, rx: PI / 2, n: 22 });
  });
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** (511) El bolsillo del gato, para su retrato en Equipo. */
function alforja() {
  const m = new Modelo();
  bolsillo(m);
  return new T.Mesh(m.geometria(), mate());
}
export const MOSTRADOR = { caja, buzon, alforja };
