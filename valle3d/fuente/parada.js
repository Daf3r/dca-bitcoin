// La próxima parada: una carpa con su farol sobre una tarima de madera, junto al sendero y un poco más arriba que «Tú». Cambia de sitio con cada
// parada nueva, así que busca sola dónde cabe: ni el camino, ni el río, ni un refugio, ni un árbol, ni tapando a nadie desde la portada.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { altura, camino, largos, lejosDelCamino, lejosDelRio, lejosDeRellanos } from './terreno.js';
import { Modelo } from './util.js';

const R = 2.75, GAJOS = 12, GIRO = (Math.PI * 2) / GAJOS;
const VERDE = '#1c8c7c', CREMA = '#fff0cd', NAR = '#ff9a3a', ORO = '#ffce5a', MAD = '#a8683a', MADO = '#7a4526', MADC = '#d39a5b';

/**
 * El mejor hueco a los lados del camino, desde los metros `desde`, para una carpa de tamaño `s`. `estorba(x, y, z)` dice cuánto molesta ahí,
 * visto en la pantalla.
 * @returns {{ c: number, x: number, y: number, z: number } | null}
 */
export function sitioParada(desde, s, troncos, estorba) {
  const radio = R * s;
  let mejor = null;
  for (let i = 1; i < camino.length - 1; i++) {
    const ds = largos[i] - desde;
    if (ds < 0 || ds > 52) continue;
    const { p, w } = camino[i], n = Math.hypot(w.x, w.z) || 1;
    for (const l of [-1, 1]) for (const lejos of [radio + 1.35, radio + 2.1, radio + 3]) {
      const x = p.x + (w.x / n) * lejos * l, z = p.z + (w.z / n) * lejos * l;
      if (lejosDelCamino(x, z) < radio + 1.15 || lejosDelRio(x, z) < radio + 0.6 || lejosDeRellanos(x, z) < radio * 0.8) continue;
      const alto = [altura(x, z)];
      for (let k = 0; k < 8; k++) alto.push(altura(x + Math.cos(k * 0.785) * radio * 0.9, z + Math.sin(k * 0.785) * radio * 0.9));
      const arriba = Math.max(...alto), bajo = Math.min(...alto);
      let c = ds * 0.3 + (arriba - bajo) * 1.5 + Math.max(0, arriba - bajo - 3) * 3 + (lejos - radio - 1.35) * 0.8 + Math.abs(arriba - p.y) * 0.5;
      for (const [a, , b, t] of troncos) if ((a - x) ** 2 + (b - z) ** 2 < (radio + t * 0.9) ** 2) c += 7;
      if (mejor && c > mejor.c) continue;
      c += estorba(x, arriba, z);
      if (!mejor || c < mejor.c) mejor = { c, x, y: arriba + 0.12, z };
    }
  }
  return mejor;
}

/** La carpa, armada en su sitio. `s`: más grande en vertical, que se mira desde más lejos. La `tuya`, donde acampas esa noche, es naranja y sin estrella: la
 * estrella es de la meta que viene. */
export function carpa({ x, y, z, firme }, s = 1, tuya = false) {
  const G = new T.Group(), m = new Modelo(), lona = new Modelo(), luz = new Modelo();
  const todos = (f) => { for (const q of [m, lona, luz]) q.m = new T.Matrix4().makeTranslation(x, y, z).scale(new T.Vector3(s, s, s)); f(); };
  todos(() => {
    // La tarima: tablas sobre dos largueros, con sus patas hasta la ladera.
    for (let k = -4; k <= 4; k++) {
      if (firme) break;
      const a = k * 0.6, largo = 2 * Math.sqrt(R * R - a * a) + 0.12;
      m.bloque(0.56, 0.17, largo, k % 2 ? MADC : '#c68a4c', { x: a, y: 0.02, r: 0.05 });
    }
    if (!firme) m.torno([[R - 0.1, -0.12], [R + 0.08, -0.12], [R + 0.08, -0.34], [R - 0.1, -0.34]], MAD, { n: 28 });
    for (let k = 0; k < (firme ? 0 : 6); k++) {
      const a = k * 1.047 + 0.52, px = Math.sin(a) * (R - 0.35), pz = Math.cos(a) * (R - 0.35), pie = (altura(x + px * s, z + pz * s) - y) / s - 0.5;
      if (pie < -0.6) m.cil(0.17, 0.15, -pie - 0.1, MADO, { x: px, y: pie / 2 - 0.05, z: pz, n: 7 });
    }
    // La lona, por gajos: pared, falda ondeada y techo.
    const abre = [GAJOS - 1, 0];
    for (let g = 0; g < GAJOS; g++) {
      const de = g * GIRO, medio = de + GIRO / 2, color = g % 2 ? (tuya ? '#e8702c' : VERDE) : CREMA;
      if (!abre.includes(g)) lona.pon(new T.CylinderGeometry(1.72, 1.84, 1.5, 2, 1, true, de, GIRO), color, { y: 0.86 });
      const perfil = [[1.98, 1.52], [1.62, 1.86], [1.12, 2.3], [0.62, 2.86], [0.24, 3.42], [0.07, 3.72]].map(([a, b]) => new T.Vector2(a, b));
      lona.pon(new T.LatheGeometry(perfil, 3, de, GIRO), color);
      lona.pon(new T.CircleGeometry(0.5, 10, Math.PI, Math.PI), g % 2 ? CREMA : tuya ? '#b9432a' : NAR, { x: Math.sin(medio) * 1.95, y: 1.56, z: Math.cos(medio) * 1.95, ry: medio, sy: 0.72 });
    }
    m.torno([[1.94, 1.46], [2.03, 1.5], [2.03, 1.6], [1.94, 1.62]], '#ffb457', { n: 28 });
    // Las cortinas, recogidas a los lados, y la luz de dentro.
    luz.pon(new T.CylinderGeometry(1.5, 1.5, 1.42, 10, 1, true, -GIRO, GIRO * 2), '#8a5a35', { y: 0.82 });
    for (const l of [-1, 1]) m.tubo([[l * 0.44, 1.52, 1.76], [l * 0.7, 1.05, 1.68], [l * 0.84, 0.75, 1.62], [l * 0.82, 0.12, 1.66]], (t) => 0.2 - Math.sin(t * 3.14) * 0.07, tuya ? '#e8702c' : VERDE, { n: 7, tramos: 10 });
    for (const l of [-1, 1]) m.esfera(0.1, ORO, { x: l * 0.83, y: 0.78, z: 1.78, n: 8 });
    // La estrella de la punta.
    const E = new T.Shape();
    for (let k = 0; k < 10; k++) { const a = k * 0.6283, q = k % 2 ? 0.24 : 0.56; E[k ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); }
    if (tuya) m.esfera(0.16, ORO, { y: 3.78, n: 10 });
    else { m.cil(0.05, 0.05, 0.5, '#8a5a34', { y: 3.86, n: 6 }); luz.placa(E, 0.12, '#ffc94a', { y: 4.5, z: -0.06, bisel: 0.05 }); }
    // Delante: el farol en su poste, el tapete, un tronco para sentarse y la caja con provisiones.
    m.bloque(1.0, 0.04, 0.7, '#d9583a', { y: 0.12, z: 2.2, r: 0.02 }).bloque(1.0, 0.045, 0.14, CREMA, { y: 0.122, z: 2.2, r: 0.02 });
    m.cil(0.09, 0.07, 2.2, MADO, { x: 1.95, y: 1.15, z: 1.55, n: 7 }).tubo([[1.95, 2.2, 1.55], [1.8, 2.34, 1.65], [1.5, 2.3, 1.8]], 0.055, MADO, { n: 5, tramos: 6 });
    m.cil(0.2, 0.12, 0.14, '#3a2a2a', { x: 1.5, y: 2.12, z: 1.8, n: 8 }).cil(0.2, 0.2, 0.06, '#3a2a2a', { x: 1.5, y: 1.68, z: 1.8, n: 8 });
    luz.cil(0.15, 0.15, 0.38, '#ffd27a', { x: 1.5, y: 1.88, z: 1.8, n: 8 });
    m.cil(0.27, 0.27, 0.95, MAD, { x: -1.72, y: 0.36, z: 1.62, rz: 1.571, ry: 0.5, n: 10 });
    m.bloque(0.62, 0.5, 0.5, '#c98a4a', { x: 2.05, y: 0.36, z: 0.55, ry: 0.3, r: 0.06 }).esfera(0.16, '#e5533a', { x: 1.98, y: 0.68, z: 0.55, n: 8 }).esfera(0.15, '#f2a53a', { x: 2.18, y: 0.66, z: 0.62, n: 8 });
  });
  const tela = new T.Mesh(lona.geometria(), mate({ side: T.DoubleSide }, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .66, .34)*uFaroles*.62;' }));
  const obra = new T.Mesh(m.geometria(), mate()), vidrio = new T.Mesh(luz.geometria(), brillo({ vertexColors: true, side: T.DoubleSide }));
  for (const q of [tela, obra]) q.castShadow = q.receiveShadow = true;
  G.add(obra, tela, vidrio, halos([[x + 1.5 * s, y + 1.9 * s, z + 1.9 * s, 2.6 * s], [x, y + 0.9 * s, z + 1.9 * s, 3.2 * s]], '#ffb04a', 0.6));
  G.traverse((o) => { if (o !== obra && o !== tela) o.layers.set(1); });
  return G;
}
