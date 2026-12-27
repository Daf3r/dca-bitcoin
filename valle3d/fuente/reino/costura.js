// Con qué se cosen los diez del reino: los tonos del mapa (los de `reino/ropa-mundo.js`) y las piezas de tela, madera y metal que comparten.
import * as T from 'three';
import { mezcla, tope } from './util.js';

export const AZUL = '#35539f', AZULO = '#27408a', VINO = '#8a2f45', VINOO = '#6d2436', CREMA = '#f3e6c8', LILA = '#9a86d6', LILAO = '#7d69bd', ACERO = '#aab4c4', ORO = '#e2ad45', OROO = '#b9812a', HOJA = '#4f8a5a', PAJA = '#e8c67c', PAJAO = '#c79a4c', COBRE = '#c9793f', COBREO = '#9a5629', PIZARRA = '#4b6a9c', PIEDRA = '#d9cdb8', PIEDRAO = '#b3a48c', CUERO = '#7d4e30', CUEROO = '#5a3522', MADERA = '#8a5a34';
/** Los huesos que hacen falta por su número (osos.js). */
export const BRAZO_I = 3, BRAZO_D = 4, MANO_I = 11, MANO_D = 12;

/** Lo que solo sabe quien cose en `osos.js`: se guarda al llegar. */
export function costurero(c) {
  const { sabana, enRopa, anchoTorso, trazo, caraZ, PELO, FONDO, CABEZA } = c, { sin, PI } = Math;
  /** Un paño cosido alrededor del torso, de un ángulo a otro. */
  const pano = (m, a0, a1, arriba, abajo, mas, color, nu = 28, nv = 8) => m.pon(sabana(nu, nv, (u, v) => { const a = mezcla(a0, a1, u); return enRopa(a, mezcla(arriba(a), abajo(a), v), typeof mas === 'function' ? mas(a, v) : mas); }), color);
  /** Una tela con su revés y su orilla: `f(u, v, k)` da el punto, y `k`, cuánto se separa hacia fuera. */
  const tela = (m, f, color, forro, { nu = 30, nv = 8, filo = null, r = 0.8, lados = true, grueso = 1.1 } = {}) => {
    m.pon(sabana(nu, nv, (u, v) => f(u, v, 0)), color);
    m.sin(() => m.pon(sabana(nu, nv, (u, v) => f(1 - u, v, -grueso)), forro));
    if (!filo) return;
    m.tubo(Array.from({ length: nu + 1 }, (_, i) => f(i / nu, 1, -grueso / 2)), r, filo, { n: 5, tramos: nu + 6 });
    if (lados) for (const u of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => f(u, i / 8, -grueso / 2)), r, filo, { n: 5, tramos: 12 });
  };
  /** Un cinto pegado al cuerpo, con su hebilla. */
  const cinto = (m, y, alto, color, { mas = 1.8, hebilla = ORO } = {}) => {
    m.torno([[anchoTorso(y) + 1, y - alto / 2 - 0.3], [anchoTorso(y) + 1.7 + mas, y - alto / 2], [anchoTorso(y) + 1.7 + mas, y + alto / 2], [anchoTorso(y) + 1, y + alto / 2 + 0.3]], color, { sz: FONDO + 0.02, n: 34 });
    if (hebilla) { const p = enRopa(0, y, mas); m.bloque(alto + 2, alto + 1.4, 1.2, hebilla, { x: p[0], y: p[1], z: p[2], r: 0.6 }).bloque(alto - 0.8, alto - 1.2, 1.5, color, { x: p[0], y: p[1], z: p[2], r: 0.3 }); }
  };
  /** El ala de un sombrero. `alza(a, v)`: a, el ángulo (0 al frente); v, de la copa al filo. */
  const ala = (m, color, { r0, r1, alza = () => 0, grueso = 1.5, sz = 0.95, y = 0, n = 44 }) => {
    const g = new T.LatheGeometry([[r0, -grueso / 2], [(r0 + r1) / 2, -grueso / 2], [r1 - 1, -grueso / 2], [r1, 0], [r1 - 1, grueso / 2], [(r0 + r1) / 2, grueso / 2], [r0, grueso / 2]].map(([a, b]) => new T.Vector2(a, b)), n), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + alza(Math.atan2(x, z), tope((Math.hypot(x, z) - r0) / (r1 - r0)))); }
    g.computeVertexNormals();
    m.pon(g, color, { y, sz });
  };
  /** Las orejas, donde las deja el sombrero: `giro`, cuánto caen. Van en su hueso, como las de todos; y las cejas, que sin orejas de fábrica no salen. */
  function orejas(m, { x = 33, y = 80, z = -2, r = 9, giro = 1.05, cejas = '#a9826c' } = {}) {
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? 15 : 16;
      m.en({ x: x * l, y, z, rz: -giro * l, ry: 0.12 * l }, () => { m.esfera(r, PELO, { sz: 0.62, n: 18 }); m.sin(() => m.esfera(r * 0.66, '#f3b195', { z: r * 0.4, y: -0.6, sz: 0.42, n: 14 })); });
      m.orejas[l < 0 ? 0 : 1] = [x * 0.84 * l, y - 1, z];
      m.hueso = CABEZA;
      if (cejas) m.sin(() => trazo(m, [[6.6 * l, 82.6], [11 * l, 84.9], [15.6 * l, 82.9]], (t) => 0.7 + 0.75 * sin(PI * t), caraZ, 0.3, cejas));
    }
  }
  return { pano, tela, cinto, ala, orejas, enCabeza: (m, donde, f) => { m.hueso = CABEZA; m.en(donde, () => f(m)); } };
}
/** Una luz que de día casi no se nota y de noche se enciende: el material de los osos la prende con `uNoche` (por eso su rojo va corrido diez). */
export const luzDeNoche = (color, fuerza = 1) => { const c = new T.Color(color).multiplyScalar(fuerza); return (geo) => { const n = geo.attributes.position.count, l = new Float32Array(n * 3); for (let i = 0; i < n; i++) { l[i * 3] = c.r - 10; l[i * 3 + 1] = c.g; l[i * 3 + 2] = c.b; } return l; }; };
/** Una barra de pan, dorada, con sus cortes. Se acuesta a lo largo de y. */
export const barraDePan = (m, donde, largo = 30, r = 3) => m.en(donde, () => {
  m.tubo([[0, 0, 0], [0.5, largo / 2, 0], [0, largo, 0]], (t) => r * (0.62 + 0.38 * Math.sin(Math.PI * (0.12 + 0.76 * t))), '#d9984a', { n: 9, tramos: 10 });
  m.sin(() => { for (let i = 0; i < 4; i++) m.tubo([[-r * 0.62, largo * (0.2 + i * 0.19), r * 0.72], [0, largo * (0.24 + i * 0.19), r * 1.02], [r * 0.62, largo * (0.28 + i * 0.19), r * 0.72]], 0.55, '#f3d29a', { n: 4, tramos: 5 }); });
});
/** Un libro cerrado, acostado: tapas, lomo y hojas. */
export const libroCerrado = (m, w, h, d, color) => m.bloque(w, h, d, color, { r: h * 0.18 }).bloque(w - 1.6, h * 0.66, d + 0.3, '#fff4dc', { x: 1.1, r: 0.3 });

/** De los brazos con que nació un oso (osos.js: `brazo`) a una postura para `manos`: quien carga algo camina así, sin bracear. */
export const enPie = (o, i) => {
  const l = i ? 1 : -1, k = o.grueso ?? 1, V3 = (q) => new T.Vector3(...q), Z = V3(o.palma), Y = V3(o.dedos), F = V3(o.mano ?? o.agarra.p);
  if (o.agarra) {
    const a = V3(o.agarra.eje).normalize(), n = new T.Vector3();
    Y.addScaledVector(a, -Y.dot(a)).normalize(); n.crossVectors(a, Y);
    Z.copy(n.dot(Z) < 0 ? n.negate() : n); F.addScaledVector(Y, -4.6 * k).addScaledVector(Z, -4.8 * k);
  }
  const de = ({ x, y, z }) => [x * l, y, z];
  return { en: de(F), dedos: de(Y), palma: de(Z), polo: [o.codo[0] * l, o.codo[1], o.codo[2]] };
};
