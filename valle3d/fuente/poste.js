// (520) El letrero del prado: un poste de madera con dos flechas hacia el lago y un farolito arriba. Es la puerta de la orilla: el nombre de la parada
// y lo que falta van al lado, con la letra de la app (#m-parada). También es una pieza de `piezas.webp`, para la portada dibujada.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { Modelo } from './util.js';

const MADO = '#6b3f27', VIDRIO = '#ffd98a', FIERRO = '#2f4450';
/** Mide 100 de alto y unos 62 de ancho, con el pie en el origen. */
export function formaPoste() {
  const m = new Modelo(), luz = new Modelo();
  const flecha = (y, x0, x1, alto, color, rz, ry, dibuja) => m.en({ y, z: 5, rz, ry }, () => {
    const f = new T.Shape(), a = alto / 2;
    f.moveTo(x0, -a); f.lineTo(x1 - a * 0.95, -a); f.lineTo(x1, 0); f.lineTo(x1 - a * 0.95, a); f.lineTo(x0, a); f.lineTo(x0 + 3.4, 0);
    m.placa(f, 4.4, color, { z: -1.5, bisel: 0.9 });
    // Las vetas y los clavos.
    for (const [q, d] of [[-0.22, 2], [0.24, 9]]) m.bloque((x1 - x0) * 0.42, 0.55, 0.5, MADO, { x: x0 + 13 + d, y: a * 2 * q, z: 3.9, r: 0.2 });
    for (const q of [-0.26, 0.26]) m.esfera(1.15, '#ffcf7d', { x: -1, y: alto * q, z: 4, n: 10, sz: 0.6 });
    dibuja();
  });
  m.cil(4.6, 5.6, 78, MADO, { y: 39, n: 14 }).torno([[0, 0], [6.4, 0], [5.4, 2.6], [0, 3.4]], '#8a5535', { y: 77, n: 14 });
  // Arriba, la montaña y hacia dónde: el paseo. Abajo, el camino de puntos.
  flecha(61, -22, 40, 21, '#d9752f', 0.05, -0.12, () => {
    for (const [x, s, c] of [[11, 1, '#fff3d8'], [20.5, 0.68, '#ffe0b0']]) {
      const f = new T.Shape();
      f.moveTo(-8 * s, -5.6 * s); f.lineTo(-1.4 * s, 6 * s); f.lineTo(1.6 * s, 2 * s); f.lineTo(3 * s, 3.8 * s); f.lineTo(8 * s, -5.6 * s);
      m.placa(f, 1.1, c, { x, z: 2.9 + s * 0.5, y: s < 1 ? -1.8 : 0, bisel: 0.25 });
    }
  });
  flecha(37, -17, 33, 17, '#9c5b34', -0.07, 0.16, () => { for (let k = 0; k < 4; k++) m.esfera(1.9, k === 3 ? '#ffb347' : '#ffe9c4', { x: 5 + k * 6, y: Math.sin(k * 1.4) * 1.3, z: 3.9, n: 12, sz: 0.5 }); });
  // El farolito, y las piedras del pie.
  m.torno([[0, 79.4], [6, 79.4], [6.4, 81], [0, 81.6]], FIERRO, { n: 8 }).torno([[6.2, 92], [6.9, 92.6], [2.4, 98], [1.4, 100], [0, 100.4]], FIERRO, { n: 8 });
  luz.torno([[0, 81.4], [4.7, 81.4], [5.2, 92.2], [0, 92.2]], VIDRIO, { n: 8 });
  for (let k = 0; k < 4; k++) { const a = (k + 0.5) * 1.571; m.cil(0.6, 0.6, 11, FIERRO, { x: Math.cos(a) * 5.1, z: Math.sin(a) * 5.1, y: 86.8, n: 6 }); }
  for (const [x, z, s, c] of [[-8, 5, 6.4, '#a7a49a'], [6.6, 7, 5, '#8e9096'], [8.6, -2, 4, '#b7b2a4']]) m.esfera(s, c, { x, y: s * 0.42, z, sy: 0.74, n: 9 });
  for (const [x, z, r] of [[-12.6, 9, 0.3], [-3, 11.6, -0.1], [12, 6, -0.35]]) for (const q of [-0.3, 0, 0.32]) m.cil(0, 1.1, 11 - Math.abs(q) * 9, '#6fa04f', { x: x + q * 9, y: 4.6, z, rz: -q - r * 0.3, n: 5 });
  return { obra: m, luz };
}
/** Plantado en el valle. `s`: cuántos metros mide cada unidad. */
export function poste({ x, y, z }, s, giro) {
  const G = new T.Group(), { obra, luz } = formaPoste(), a = new T.Mesh(obra.geometria(), mate()), b = new T.Mesh(luz.geometria(), brillo({ vertexColors: true }));
  a.castShadow = a.receiveShadow = true;
  b.layers.set(1);
  for (const q of [a, b]) { q.position.set(x, y, z); q.rotation.y = giro; q.scale.setScalar(s); }
  G.add(a, b, halos([[x, y + 87 * s, z + 6 * s, 44 * s]], '#ffb04a', 0.55));
  return G;
}
