// La escuela de la playa: un rancho abierto. En medio, la portada de cal con la puerta donde se miden los niños; a los lados se ve la clase, con su pizarra y sus mesitas,
// y por toda la barda corre una ola pintada. Lo que va escrito (el letrero, las rayitas y el mural) lo sigue poniendo la app en el mismo sitio.
import * as T from 'three';
import { MAR, flotador, tronco } from './piezas-mar.js';
import { altura } from './terreno.js';
import { abanico, los2, techoDePalma } from './casas.js';
import { conchita, maceta } from './plaza-mar.js';
import { hecho, semilla } from './util.js';

const { PI, sin } = Math, TABLA = '#f3dcae';
/** Una ola pintada, en relieve: el agua, su cresta que se enrosca y la espuma. De x0 a x1, con `n` olas; asienta en y y mide `h`. */
export const ola = hecho('salitre', function ola(m, x0, x1, y, z, h, n, { C = [MAR.poza2, MAR.poza, MAR.cal], fondo = 0.05 } = {}) {
  const w = (x1 - x0) / n; for (let i = 0; i < n; i++) m.en({ x: x0 + i * w, y, z }, () => {
    const s = new T.Shape(); s.moveTo(0, 0).lineTo(0, h * 0.34).bezierCurveTo(w * 0.3, h * 0.36, w * 0.38, h * 1.06, w * 0.72, h).bezierCurveTo(w * 0.98, h * 0.94, w * 0.98, h * 0.5, w * 0.8, h * 0.52).bezierCurveTo(w * 0.7, h * 0.54, w * 0.74, h * 0.7, w * 0.8, h * 0.7).bezierCurveTo(w * 0.66, h * 0.76, w * 0.6, h * 0.36, w, h * 0.34).lineTo(w, 0).lineTo(0, 0);
    m.placa(s, fondo, i % 2 ? C[1] : C[0], { curva: 4 });
    m.tubo([[w * 0.06, h * 0.36, fondo], [w * 0.36, h * 0.68, fondo], [w * 0.62, h * 0.99, fondo], [w * 0.86, h * 0.9, fondo], [w * 0.92, h * 0.68, fondo], [w * 0.8, h * 0.54, fondo]], (t) => h * (0.05 + 0.03 * sin(t * PI)), C[2], { n: 4, tramos: 8, tapas: false });
  });
});
/** @returns {number[][]} las dos hojas de la puerta: desde qué pieza, cuántas y su bisagra. */
export function escuela(m, v, hal, { ESCUELA, PISO_E, FRENTE, MARCO, PARED, BASE, MURAL, deEscuela }) {
  const hojas = [], az = semilla(570), W = 7.4, D = 4.4, H = 3.55, [X, Z, ry] = ESCUELA;
  los2(m, v, { x: X, y: PISO_E, z: Z, ry }, () => {
    // El piso, la barda de atrás y los dos medios muros de adelante, con la ola.
    m.bloque(W + 0.7, 2.4, D + 0.7, '#e2b9a0', { de: 'estrella', y: -1.24, r: 0.1 }).bloque(W + 0.4, 0.14, D + 0.4, MAR.cal, { y: -0.02, r: 0.05 });
    m.bloque(W, 2.7, 0.24, MAR.cal, { y: 1.35, z: -D / 2 + 0.12, r: 0.05 });
    for (const s of [-1, 1]) { m.bloque(0.22, 1.05, D, MAR.cal, { x: s * (W / 2 - 0.11), y: 0.52, r: 0.06 }).bloque(1.9, 1.05, 0.24, MAR.cal, { x: s * (W / 2 - 0.95), y: 0.52, z: D / 2 - 0.12, r: 0.06 }); ola(m, s < 0 ? -W / 2 + 0.05 : 1.86, s < 0 ? -1.86 : W / 2 - 0.05, 0.02, D / 2, 0.86, 3); }
    for (const s of [-1, 1]) m.en({ ry: (s * PI) / 2 }, () => ola(m, -D / 2 + 0.1, D / 2 - 0.1, 0.02, W / 2, 0.86, 3));
    // La espalda, que se ve desde la montaña y desde el globo: la ola que sigue, dos ojos de buey y las tablas de surf puestas a secar.
    m.en({ z: -D / 2, ry: PI }, () => {
      ola(m, -W / 2 + 0.1, W / 2 - 0.1, 0.02, 0, 0.86, 6);
      for (const x of [-2.5, 2.5]) { m.cil(0.5, 0.5, 0.1, MAR.tronco2, { x, y: 1.86, z: 0.02, rx: PI / 2, n: 20 }).cil(0.37, 0.37, 0.12, '#3f6f72', { x, y: 1.86, z: 0.02, rx: PI / 2, n: 18 }).caja(0.76, 0.06, 0.06, MAR.tronco3, { x, y: 1.86, z: 0.07 }).caja(0.06, 0.76, 0.06, MAR.tronco3, { x, y: 1.86, z: 0.07 }); }
      for (const [x, c, d] of [[-0.9, MAR.coral, MAR.cal], [0, MAR.miel, MAR.carey], [0.9, MAR.poza, MAR.cal]]) m.en({ x, y: 1.16, z: 0.34, rx: -0.13, rz: x * 0.04 }, () => m.esfera(1, c, { sx: 0.31, sy: 1.18, sz: 0.06, n: 14, m: 10 }).esfera(1, d, { z: 0.012, sx: 0.07, sy: 1.1, sz: 0.06, n: 8, m: 8 }));
    });
    // Los horcones y el techo de palma, a cuatro aguas.
    for (const [i, [a, b]] of [[-1, 1], [1, 1], [-1, -1], [1, -1]].entries()) tronco(m, [[a * (W / 2 - 0.1), 0, b * (D / 2 - 0.1)], [a * (W / 2 - 0.08), 1.8, b * (D / 2 - 0.08)], [a * (W / 2 - 0.1), H, b * (D / 2 - 0.1)]], 0.16, { sem: i + 2, n: 7, nudos: 1 });
    m.en({ y: H - 0.02, z: -0.22 }, () => techoDePalma(m, W, D, 2.0, { a: 0.52, fleco: 0.2, capas: 4, sem: 57, hoja: 0.44 }));
    // La clase: la pizarra con su barco de tiza, cuatro mesitas con sus banquitos y dos flotadores encendidos.
    m.bloque(3.0, 1.35, 0.1, MAR.tronco2, { x: -2.35, y: 1.75, z: -D / 2 + 0.28, r: 0.04 }).bloque(2.76, 1.12, 0.1, '#2f5a50', { x: -2.35, y: 1.75, z: -D / 2 + 0.3, r: 0.02 }); m.tubo([[-3.1, 1.5, -1.83], [-2.8, 1.36, -1.83], [-2.3, 1.36, -1.83], [-2.05, 1.5, -1.83], [-3.1, 1.5, -1.83]], 0.022, MAR.cal, { n: 4 }).tubo([[-2.55, 1.5, -1.83], [-2.55, 2.1, -1.83], [-2.1, 1.62, -1.83], [-2.55, 1.6, -1.83]], 0.022, MAR.cal, { n: 4 });
    m.bloque(2.6, 0.1, 0.4, MAR.tronco3, { x: 2.3, y: 1.55, z: -D / 2 + 0.42, r: 0.03 }); for (let i = 0; i < 9; i++) { const h = 0.34 + az() * 0.2; m.bloque(0.13, h, 0.24, [MAR.coral, MAR.miel, MAR.poza, MAR.carey, MAR.rosa2][i % 5], { x: 1.3 + i * 0.16, y: 1.6 + h / 2, z: -D / 2 + 0.42, r: 0.02 }); } m.en({ x: 3.1, y: 1.6, z: -D / 2 + 0.44 }, () => abanico(m, 0.42));
    for (const s of [-1, 1]) for (const z of [-0.75, 0.75]) m.bloque(1.35, 0.1, 0.6, MAR.tronco3, { x: s * 2.65, y: 0.95, z, r: 0.03 }).cil(0.1, 0.16, 0.9, MAR.tronco2, { x: s * 2.65, y: 0.46, z, n: 7 }).cil(0.22, 0.2, 0.5, MAR.coral, { x: s * 2.65 - 0.3, y: 0.25, z: z + 0.6, n: 9 }).cil(0.22, 0.2, 0.5, MAR.poza, { x: s * 2.65 + 0.32, y: 0.25, z: z + 0.6, n: 9 });
    for (const s of [-1, 1]) { flotador(m, v, s * 2.65, 2.62, 0.4, 0.24, '#ffe6ac'); m.cil(0.02, 0.02, 2.0, MAR.soga2, { x: s * 2.65, y: 3.8, z: 0.4, n: 5 }); }
    // La portada: sube hasta el vano de la campana, con un abanico por remate.
    const f = new T.Shape(), A = 1.86, hueco = new T.Path(); f.moveTo(-A, -0.6).lineTo(A, -0.6).lineTo(A, 4.55).quadraticCurveTo(A * 0.98, 4.95, A * 0.72, 5.02).quadraticCurveTo(A * 0.6, 6.15, 0, 6.35).quadraticCurveTo(-A * 0.6, 6.15, -A * 0.72, 5.02).quadraticCurveTo(-A * 0.98, 4.95, -A, 4.55).closePath();
    hueco.moveTo(-0.56, 4.8).lineTo(0.56, 4.8).lineTo(0.56, 5.3).absarc(0, 5.3, 0.56, 0, PI, false).closePath(); f.holes.push(hueco);
    m.placa(f, FRENTE - D / 2 + 0.37, '#fff6e4', { z: D / 2 - 0.4, bisel: 0.03, curva: 9 }); m.tubo(f.getPoints(9).filter((p) => p.y > 4.4).map((p) => [p.x, p.y + 0.02, FRENTE - 0.12]), 0.13, MAR.coral, { n: 7, tramos: 34 });
    m.bloque(A * 2 + 0.2, 0.17, 0.62, MAR.coral, { y: 4.62, z: FRENTE - 0.28, r: 0.05 }); for (const s of [-1, 1]) ola(m, s < 0 ? -A : 1.28, s < 0 ? -1.28 : A, -0.16, FRENTE, 0.72, 1);
    m.bloque(1.3, 0.11, 0.13, MAR.tronco2, { y: 5.76, z: FRENTE - 0.3, r: 0.03 }).torno([[0, 0.02], [0.4, 0], [0.43, 0.08], [0.31, 0.27], [0.26, 0.52], [0.17, 0.66], [0, 0.7]], '#f0b440', { y: 5.0, z: FRENTE - 0.3, n: 18 }).esfera(0.09, '#8a5a1c', { y: 4.98, z: FRENTE - 0.3, n: 8 });
    m.en({ y: 6.3, z: FRENTE - 0.3 }, () => abanico(m, 0.72, [MAR.coral, MAR.cal]));
    // El letrero: una tabla del mar con su filo de soga; las letras van en el lienzo.
    m.bloque(3.1, 0.66, 0.1, MAR.carey, { y: 4.08, z: FRENTE + 0.12, r: 0.05 }).bloque(3.3, 0.86, 0.07, MAR.tronco3, { y: 4.08, z: FRENTE + 0.07, r: 0.05 }); for (const s of [-1, 1]) m.en({ x: s * 1.95, y: 3.86, z: FRENTE + 0.16 }, () => abanico(m, 0.42, [MAR.coral, MAR.cal]));
    // La puerta: dos hojas y el marco ancho de madera clara, que es donde se miden.
    // Detrás de las hojas se ve la clase: el fondo en penumbra, el piso, una mesita con su cuaderno y un flotador encendido.
    m.caja(1.6, 3.32, 0.04, ['#6b4a36', '#a87c58'], { y: 1.66, z: FRENTE - 0.04 }).caja(1.56, 0.34, 0.03, '#d8b48c', { y: 0.18, z: FRENTE - 0.01 }).bloque(1.0, 0.09, 0.05, MAR.tronco3, { y: 0.92, z: FRENTE + 0.01, r: 0.02 }).caja(0.08, 0.72, 0.03, MAR.tronco2, { x: -0.36, y: 0.54, z: FRENTE }).caja(0.08, 0.72, 0.03, MAR.tronco2, { x: 0.36, y: 0.54, z: FRENTE }).caja(0.34, 0.05, 0.03, MAR.coral, { x: 0.12, y: 0.99, z: FRENTE + 0.01 }).caja(1.1, 0.7, 0.02, '#2f5a50', { y: 1.95, z: FRENTE - 0.01 }); v.cil(0.17, 0.17, 0.02, '#ffe6ac', { y: 2.86, z: FRENTE, rx: PI / 2, n: 12 });
    for (const s of [-1, 1]) {
      hojas.push([m.partes.length, 4, ...deEscuela(s * 0.77, FRENTE + 0.05)]);
      m.bloque(0.76, 3.2, 0.09, MAR.poza2, { x: s * 0.39, y: 1.62, z: FRENTE + 0.05, r: 0.02 }); for (const [y, h] of [[0.72, 1.05], [2.2, 1.5]]) m.bloque(0.52, h, 0.05, MAR.poza, { x: s * 0.39, y, z: FRENTE + 0.1, r: 0.02 }); m.esfera(0.06, MAR.miel, { x: s * 0.1, y: 1.5, z: FRENTE + 0.16, n: 8 });
      m.bloque(0.5, 3.5, 0.2, TABLA, { x: s * MARCO, y: 1.72, z: FRENTE + 0.06, r: 0.03 }); maceta(m, s * 2.4, -0.32, FRENTE + 0.55, 0.95, semilla(s < 0 ? 5 : 23));
    }
    m.bloque(2.68, 0.32, 0.24, TABLA, { y: 3.42, z: FRENTE + 0.07, r: 0.03 });
    m.cil(1.75, 1.85, 0.5, '#f3dcc0', { de: 'estrella', y: -0.25, z: FRENTE + 0.4, sz: 0.62, n: 22 }).cil(2.15, 2.25, 0.5, '#e6c9a6', { de: 'estrella', y: -0.42, z: FRENTE + 0.5, sz: 0.68, n: 22 });
    // El farol de la entrada, un flotador chico en su gancho de rama.
    m.tubo([[1.66, 2.95, FRENTE + 0.02], [1.66, 3.14, FRENTE + 0.26], [1.66, 2.86, FRENTE + 0.44]], 0.04, MAR.tronco2, { n: 5, tramos: 5 }); flotador(m, v, 1.66, 2.56, FRENTE + 0.44, 0.22, '#fff3d0');
  });
  const [hx, hz] = deEscuela(1.66, FRENTE + 0.44); hal.push([hx, PISO_E + 2.56, hz, 2.6]); for (const s of [-1, 1]) { const [a, b] = deEscuela(s * 2.65, 0.6); hal.push([a, PISO_E + 2.6, b, 2.4]); }
  // La cerca: tablas de surf chiquitas, una por color, con su soga; y las piedras que bajan al sendero.
  const C = [MAR.coral, MAR.miel, MAR.poza, MAR.rosa2, MAR.carey, '#8cc7a0', MAR.cal];
  for (const [a, b, n] of [[-5.1, -1.95, 8], [1.95, 4.1, 6]]) for (let i = 0; i < n; i++) { const [x, z] = deEscuela(a + ((b - a) * i) / (n - 1), 6.75), y = altura(x, z), c = C[(i + (a > 0 ? 3 : 0)) % 7]; m.esfera(1, c, { x, y: y + 0.32, z, sx: 0.17, sy: 0.72, sz: 0.06, n: 8, m: 6 }).esfera(1, c === MAR.cal ? MAR.coral : MAR.cal, { x, y: y + 0.32, z: z + 0.012, sx: 0.045, sy: 0.66, sz: 0.06, n: 5, m: 4 }); if (i < n - 1) { const [x2, z2] = deEscuela(a + ((b - a) * (i + 1)) / (n - 1), 6.75); m.tubo([[x, y + 0.46, z - 0.06], [(x + x2) / 2, (y + altura(x2, z2)) / 2 + 0.4, (z + z2) / 2 - 0.06], [x2, altura(x2, z2) + 0.46, z2 - 0.06]], 0.028, MAR.soga2, { n: 4, tramos: 4, tapas: false }); } }
  for (let i = 0; i < 6; i++) { const [x, z] = deEscuela(sin(i * 1.4) * 0.25, 5.62 + i * 0.93); m.esfera(1, i % 2 ? '#f0d6b8' : '#e2b9a0', { de: 'estrella', x, y: altura(x, z) + 0.02, z, ry: (az() - 0.5) * 0.3, sx: 0.68, sy: 0.13, sz: 0.4, n: 10, m: 5 }); }
  // La pared del mural: cal, la ola al pie y una hilera de conchas encima.
  const [px, pz, pg] = PARED, { an, al } = MURAL;
  m.en({ x: px, y: BASE, z: pz, ry: pg }, () => {
    m.bloque(an + 0.7, 2.2, 0.5, '#e2b9a0', { de: 'estrella', y: -1.95, r: 0.08 }).bloque(an + 0.44, al + 0.72, 0.36, '#fffaf0', { y: 0.15 + (al + 0.72) / 2, r: 0.04 }).bloque(an + 0.48, 1.3, 0.42, MAR.cal2, { y: -0.18, r: 0.05 }); ola(m, -an / 2 - 0.2, an / 2 + 0.2, -0.3, 0.21, 0.82, 6);
    for (const s of [-1, 1]) tronco(m, [[s * (an / 2 + 0.34), -1, 0], [s * (an / 2 + 0.36), al * 0.5, 0.02], [s * (an / 2 + 0.33), al + 1.05, 0]], 0.2, { n: 8, nudos: 1, sem: s + 3 });
    // Por detrás, la ola y cuatro flores grandes, pintadas a mano.
    m.en({ z: -0.18, ry: PI }, () => { ola(m, -an / 2 - 0.2, an / 2 + 0.2, 0.32, 0.03, 0.82, 6); for (const [i, c] of [MAR.coral, MAR.miel, MAR.poza, MAR.rosa2].entries()) { const x = (i - 1.5) * 1.42, y = 1.95 + (i % 2) * 0.16; m.esfera(0.34, c, { x, y, z: 0, sz: 0.16, n: 14 }); for (let k = 0; k < 5; k++) { const g = (k / 5) * 2 * PI + i; m.esfera(0.2, c, { x: x + sin(g) * 0.36, y: y + sin(g + PI / 2) * 0.36, z: 0, sz: 0.16, n: 9 }); } m.esfera(0.13, MAR.cal, { x, y, z: 0.05, sz: 0.3, n: 9 }); } });
    const n = 11, w = (an + 0.9) / n; for (let i = 0; i < n; i++) m.en({ x: -(an + 0.9) / 2 + (i + 0.5) * w, y: al + 0.72, z: 0.02 }, () => m.pon(...conchita(i % 2 ? MAR.coral : MAR.rosa2), { s: w * 0.62 }));
    [MAR.coral, MAR.poza, MAR.miel].forEach((c, i) => m.en({ x: -an / 2 + 0.7 + i * 0.42, y: altura(px - an / 2 + 0.7 + i * 0.42, pz + 0.7) - BASE - 0.02, z: 0.62 + (i % 2) * 0.16 }, () => m.cil(0.18, 0.14, 0.26, MAR.palma2, { y: 0.13, n: 10 }).cil(0.15, 0.15, 0.02, c, { y: 0.26, n: 10 })));
  });
  return hojas;
}
