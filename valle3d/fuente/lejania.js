// Lo lejano: volcanes, lomas con bosque al otro lado del lago y la montaña nevada de detrás.
import * as T from 'three';
import { LEJOS } from './geometria.js';
import { F, HORIZONTE, OJO, rayo } from './encuadre.js';
import { confines, VOLCAN, sinPinos } from './confines.js';
import { EPOCA } from './epoca.js';
import { mate, RUIDO } from './materiales.js';
import { lejosDelLago } from './lejos-del-lago.js';
import { OTRA_DETRAS } from './mundo.js';
import { materialSuelo } from './suelo.js';
import { fbm, mezcla, paso, ruido, semilla, tabla, tinta } from './util.js';

/** Una sierra: por cada columna del lienzo, un perfil de altura; hacia delante baja en laderas con barrancos. */
export function sierra({ cresta, d, fondo, px0 = -900, px1 = 2820, salto = 14, filas = 9, abajo, arriba, barranco = 0, ancho = 0.02, luz, frecuencia, vuelo }) {
  const cols = Math.round((px1 - px0) / salto), pos = [], colr = [], ix = [], a = tinta(abajo), b = tinta(arriba), c = new T.Color();
  // La misma cota sirve para toda una columna. El pliegue da volumen por delante, sin alterar el perfil ni los apoyos de los extremos.
  const borde = luz && tinta(luz), cotas = [], relieve = [];
  for (let i = 0; i <= cols; i++) {
    const px = px0 + i * salto;
    cotas.push(rayo(px, cresta(px), d).y);
    if (borde) {
      const lomo = ruido(px * frecuencia, d * 0.12);
      relieve.push(vuelo * (barranco ? 1 - 4 * Math.abs(lomo - 0.5) : 0.38 + 0.62 * lomo));
    }
  }
  for (let j = 0; j <= filas; j++) {
    const u = j / filas, perfil = 4 * u * (1 - u), dd = d - fondo * (1 - u), alto = u ** 1.35;
    for (let i = 0; i <= cols; i++) {
      const px = px0 + i * salto, H = cotas[i], pliegue = relieve[i] ?? 0;
      const x = ((px - 960) / F) * d + (ruido(i * 0.7, j) - 0.5) * salto * 0.3;
      const r = barranco ? (0.5 - Math.abs(2 * ruido(px * ancho + u * 0.6, u * 1.3) - 1)) * barranco * perfil : 0;
      const y = mezcla(-3, H, alto) + r * H * 0.4 + (barranco && j !== filas ? (ruido(px * 0.05, j * 1.7) - 0.5) * barranco * 5 : 0);
      pos.push(x, y, OJO.z - dd + fondo * pliegue * perfil);
      c.copy(a).lerp(b, u * 0.8 + ruido(px * 0.03, u * 5) * 0.3);
      if (borde) {
        c.multiplyScalar(1 + (barranco ? pliegue : pliegue - 0.12) * 1.55 * perfil);
        c.lerp(borde, paso(0.82, 1, u) * (barranco ? 0.26 + pliegue : 0.6));
        // En las crestas más claras, conserva el tono dentro del intervalo de color de la malla.
        c.multiplyScalar(1 / Math.max(1, c.r, c.g, c.b));
      }
      c.toArray(colr, colr.length);
      if (i < cols && j < filas) {
        const k = j * (cols + 1) + i;
        ix.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
export function lejania() {
  const G = new T.Group(), TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), step(.01, uNoche));', m = mate({}, { color: TINTE }), volcan = tabla(LEJOS.filter((_, i) => i % 2 === 0));
  const cr = (px) => (px < -20 ? mezcla(294, 330, paso(-20, -260, px)) + (fbm(px * 0.012, 2) - 0.5) * 40 * paso(-20, -200, px) : px > 1950 ? 334 - 46 * paso(1950, 2250, px) * paso(2600, 2350, px) + (fbm(px * 0.012, 5) - 0.5) * 24 : volcan(px));
  G.add(new T.Mesh(sierra({ cresta: cr, d: 1250, fondo: 260, filas: 12, ...VOLCAN, barranco: 0.9, ancho: 0.03, salto: 12 }), m));
  const b = (base, amp, k, s) => (px) => base - (fbm(px * k + s, s, 3) - 0.5) * amp;
  G.add(new T.Mesh(sierra({ cresta: b(372, 46, 0.006, 3), d: 1000, fondo: 130, filas: 6, abajo: '#4f8a72', arriba: '#6aa286', barranco: 0.5 }), m));
  G.add(new T.Mesh(sierra({ cresta: b(399, 40, 0.0075, 11), d: 830, fondo: 110, filas: 6, abajo: '#3d7a5c', arriba: '#5b9a70', barranco: 0.4 }), m));
  // La orilla con bosque: alta a los lados y casi al ras del agua junto a la montaña.
  const lado = (px) => mezcla(438, 482, paso(150, 760, px)) - 52 * paso(1400, 1560, px) + 14 * paso(1650, 1960, px) - 10 * paso(2100, 2400, px) - (fbm(px * 0.011 + 2, 6, 3) - 0.5) * 22 - 8 * paso(-100, -500, px);
  const orilla = sierra({ cresta: lado, d: 690, fondo: 62, filas: 6, abajo: '#5c9a55', arriba: '#3f7f52', barranco: 0.25 });
  // (530) En la época seca, los potreros entre los pinos también se doran.
  G.add(new T.Mesh(orilla, mate({}, { cabeza: `${RUIDO}\n${EPOCA}`, color: `if (uSeca > .004) diffuseColor.rgb = secado(diffuseColor.rgb, clamp(ruido(vMundo.xz*vec2(.030, .06) + 3.), 0., 1.), .72);\n${TINTE}` })));
  // Sus pinos: conos de pocas caras; a esa distancia basta la silueta.
  const cono = new T.ConeGeometry(1, 3.2, 5, 1).translate(0, 1.5, 0), az = semilla(31), n = 760, im = new T.InstancedMesh(cono, mate({ vertexColors: false, color: '#2f6f55' }), n), M = new T.Matrix4(), c = new T.Color();
  for (let i = 0; i < n; i++) {
    const px = az() < 0.55 ? mezcla(-700, 730, az()) : mezcla(1500, 2650, az()), u = 0.25 + 0.75 * az() ** 0.5, d = 690 - 62 * (1 - u), H = rayo(px, lado(px), 690).y, y = mezcla(-3, H, u ** 1.35), s = 1.5 + az() * 1.7;
    M.compose(new T.Vector3(((px - 960) / F) * 690, y - 0.4, OJO.z - d), new T.Quaternion(), new T.Vector3(s, s * (1 + az() * 0.5), s));
    im.setMatrixAt(i, y < -0.6 || sinPinos(px) ? M.makeScale(0, 0, 0) : M);
    im.setColorAt(i, c.set('#ffffff').multiplyScalar(0.75 + az() * 0.6));
  }
  im.frustumCulled = false;
  G.add(im);
  if (OTRA_DETRAS) G.add(segunda());
  for (const o of confines()) G.add(o);
  G.add(lejosDelLago());
  return G;
}
/** La montaña nevada de detrás, a la derecha. */
function segunda() {
  const d = 345, c = rayo(1391, 306, d), der = tabla([[0, c.y], [9, c.y - 10], [15, c.y - 14], [22, c.y - 24], [31, 5], [44, -4]]), iz = tabla([[0, c.y], [8, c.y - 11], [18, c.y - 20], [34, 3], [46, -4]]);
  const g = new T.PlaneGeometry(120, 100, 84, 60).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (ruido(i, 3) - 0.5) * 0.7, z = p.getZ(i) + (ruido(i, 7) - 0.5) * 0.7, r = Math.hypot(x, z * 0.95), t = r ? (z * z) / (r * r) : 0;
    let h = mezcla(x > 0 ? der(r) : iz(r), der(r) - 2 * t, t);
    const q = x / (6 + (c.y - h) * 0.7);
    h += (1 - Math.abs(2 * ruido(q * 5 + 40, h * 0.05) - 1) - 0.5) * 6 * paso(c.y, c.y - 9, h) * paso(-2, 8, h);
    p.setXYZ(i, c.x + x, h, c.z + z);
  }
  g.computeVertexNormals();
  g.setAttribute('zona', new T.BufferAttribute(new Float32Array(p.count * 4), 4));
  return new T.Mesh(g, materialSuelo({ cen: c, nieve: 23, roca: 5, k: 0.92 }));
}
void HORIZONTE;
