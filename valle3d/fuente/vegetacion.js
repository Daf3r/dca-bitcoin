// Bosque, matas, juncos, flores y piedras: cada especie es una geometría repetida con instancias.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { roca } from './camino.js';
import { aLienzo, enPlano, F, OJO } from './encuadre.js';
import { maguey } from './flora.js';
import { SUYA } from './flora-suya.js';
import { mate } from './materiales.js';
import { sinMatas } from './monte.js';
import { cultivo, EN_SURCO, VERDES_DEL_SURCO } from './cultivo.js';
import { ALMENDRO, ARBOLES_LIBRERIA, SEPARA_RAICES, enCampo } from './mundo.js';
import { follaje, hoja, hojasMate, PUERTAS } from './pueblo.js';
import { enEscuela, enLosas } from './escuela.js';
import { estorba } from './teleferico.js';
import { AGUA, aLaguna, altura, camino, enPueblo, lejosDelCamino, lejosDelRio, lejosDeRellanos, pendiente, playa, rellanos, rioAlto, rioBajo } from './terreno.js';
import { enEstacion } from './anden.js';
import { tela } from './tinta.js';
import { enVia, VIA } from './tren.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla } from './util.js';
import { enCirco } from './circo.js';
import { despejador } from './despeje.js';
import { enHuerto } from './huerto.js';
import { enSolar } from './obra.js';
import { alBorde, reservaAnterior } from './milpa-plano.js';
import { enClaro } from './visitas.js';

/** Un pino de cuatro faldas con las puntas caídas. */
export function pino(n = 9) {
  if (SUYA) return SUYA.plantas.pino(n);
  const m = new Modelo();
  m.cil(0.16, 0.1, 0.9, '#6b4630', { y: 0.35, n: 6 });
  for (let i = 0; i < 4; i++) {
    const t = i / 3, r = mezcla(1.0, 0.42, t), h = mezcla(1.25, 1.0, t), y = 0.55 + i * 0.72, g = new T.ConeGeometry(r, h, n, 1, true).translate(0, h / 2, 0), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0.01) {
      const j = (k % (n + 1)) % n, s = j % 2 ? 0.86 : 1.08; // el último es el primero: si no, quedaba una rendija de arriba abajo (621)
      p.setXYZ(k, p.getX(k) * s, j % 2 ? 0.12 : -0.05, p.getZ(k) * s);
    }
    g.computeVertexNormals();
    m.pon(g, ['#3a7a55', '#7fb98a'], { y, ry: i * 0.7 });
    m.pon(new T.CircleGeometry(r * 0.93, n).rotateX(Math.PI / 2), '#1f4a38', { y: y + 0.06, ry: i * 0.7 });
  }
  return m.geometria();
}
export function redondo(semi) {
  if (SUYA) return SUYA.plantas.redondo(semi);
  const m = new Modelo(), az = semilla(semi);
  m.tubo([[0, -0.1, 0], [0.04, 0.7, 0], [0, 1.4, 0.03]], (t) => 0.17 - 0.06 * t, '#7a5438', { n: 7, tramos: 5 });
  follaje(m, 0, 2.05, 0, 0.98, ['#9aa79a', '#ffffff'], semi);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + az();
    follaje(m, Math.cos(a) * 0.62, 1.72 + az() * 0.5, Math.sin(a) * 0.55, 0.52 + az() * 0.18, ['#9aa79a', '#f2f2ee'], i + semi, true);
  }
  return m.geometria();
}
/** El maquilishuat (y en abril el árbol de fuego): tronco de varias ramas y copa ancha, casi toda flor. */
function florido() {
  if (SUYA) return SUYA.plantas.florido();
  const m = new Modelo(), az = semilla(12);
  m.tubo([[0, -0.2, 0], [0.06, 0.7, 0], [0.02, 1.35, 0]], (t) => 0.21 - 0.07 * t, '#8a6a58', { n: 9, tramos: 7 });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3, r = 0.86 + az() * 0.2, y = 2.3 + az() * 0.36;
    m.tubo([[0.02, 1.1 + i * 0.05, 0], [Math.cos(a) * r * 0.45, 1.72, Math.sin(a) * r * 0.45], [Math.cos(a) * r, y, Math.sin(a) * r]], (t) => 0.1 - 0.06 * t, '#8a6a58', { n: 6, tramos: 6 });
    follaje(m, Math.cos(a) * r, y, Math.sin(a) * r, 0.6 + az() * 0.14, ['#c9b6c4', '#ffffff'], i);
    follaje(m, Math.cos(a + 0.5) * r * 0.62, y + 0.42, Math.sin(a + 0.5) * r * 0.62, 0.5 + az() * 0.1, ['#d8c8d2', '#ffffff'], i + 2);
  }
  follaje(m, 0, 2.95, 0, 0.66, ['#d8c8d2', '#ffffff'], 1);
  return m.geometria();
}
/** (631) Dos sembrados de la misma forma y el mismo material, en uno: cada quien sigue en su sitio, y son la mitad de dibujos. */
function junta(a, b) {
  const im = new T.InstancedMesh(a.geometry, a.material, a.count + b.count);
  [a, b].forEach((q, k) => { for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, M); im.setMatrixAt(i + k * a.count, M); q.getColorAt(i, C); im.setColorAt(i + k * a.count, C); } });
  im.castShadow = a.castShadow;
  im.receiveShadow = true;
  im.frustumCulled = false;
  im.layers.mask = a.layers.mask;
  b.geometry.dispose();
  return im;
}
/** Los pétalos caídos al pie: hojitas planas, más juntas cerca del tronco. */
function petalos(n, radio) {
  const g = new T.CircleGeometry(0.13, 5).rotateX(-Math.PI / 2).scale(1, 1, 0.62), im = new T.InstancedMesh(g, mate({ vertexColors: false }), n), az = semilla(77);
  for (let i = 0; i < n; i++) {
    const a = az() * 6.283, r = radio * Math.sqrt(az()) * (0.35 + 0.65 * az()), x = FLOR[0] + Math.cos(a) * r, z = FLOR[1] + Math.sin(a) * r;
    im.setMatrixAt(i, M.compose(V.set(x, altura(x, z) + 0.09, z), Q.setFromEuler(E.set((az() - 0.5) * 0.3, az() * 6.283, (az() - 0.5) * 0.3)), S.setScalar(0.8 + az() * 0.7)));
  }
  im.receiveShadow = true;
  im.visible = false;
  return im;
}
/** Dónde crece el maquilishuat: detrás de la última casa, entre la plaza y el sendero. */
export const FLOR = ALMENDRO.en;
/** Los colores de cada floración. */
const FLORES = { maquilishuat: ['#ff93c4', '#ffb0d6', '#ff7fb6'], fuego: ['#ff5a30', '#ff7a35', '#f0452a'] };
export function mata(sola) {
  if (SUYA) return SUYA.plantas.mata();
  const m = new Modelo();
  follaje(m, 0, 0.3, 0, 0.62, ['#93a493', '#ffffff'], 1, true);
  follaje(m, 0.5, 0.2, 0.12, 0.44, ['#93a493', '#f4f4f0'], 2, true);
  if (sola) return m.geometria();
  follaje(m, -0.46, 0.18, 0.2, 0.42, ['#93a493', '#f4f4f0'], 3, true);
  return m.geometria();
}
/** Una brizna: tres triángulos por cara, con la punta doblada. */
function brizna(ancho, alto, dobla) {
  const p = [-ancho, 0, 0, ancho, 0, 0, -ancho * 0.72, alto * 0.55, dobla * 0.3, ancho * 0.72, alto * 0.55, dobla * 0.3, 0, alto, dobla], f = [0, 1, 2, 2, 1, 3, 2, 3, 4], q = [], n = [];
  for (const [l, z] of [[f, 1], [[...f].reverse(), -1]]) for (const i of l) {
    q.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    n.push(p[i * 3] * 0.8, 0.75, 0.5 * z);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(q, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return g;
}
function hierba() {
  if (SUYA) return SUYA.plantas.hierba(brizna);
  const m = new Modelo(), az = semilla(4);
  for (let i = 0; i < 8; i++) m.pon(brizna(0.05, 0.42 + az() * 0.34, 0.12 + az() * 0.2), ['#7fae50', i % 2 ? '#a9d06c' : '#c4e58a'], { ry: (i / 8) * 6.283, rx: 0.1 + az() * 0.3, x: (az() - 0.5) * 0.26, z: (az() - 0.5) * 0.26 });
  return m.geometria();
}
function flor() {
  if (SUYA) return SUYA.plantas.flor();
  const m = new Modelo();
  m.cil(0.02, 0.02, 0.42, '#4f8f45', { y: 0.2, n: 4 });
  m.pon(brizna(0.05, 0.3, 0.14), '#5aa04f', { ry: 1 }).pon(brizna(0.05, 0.26, 0.14), '#4f9447', { ry: 4 });
  for (let i = 0; i < 5; i++) m.pon(new T.OctahedronGeometry(0.095, 0), '#ffffff', { x: Math.cos(i * 1.257) * 0.09, y: 0.44, z: Math.sin(i * 1.257) * 0.09, sy: 0.45 });
  m.esfera(0.062, '#ffd86b', { y: 0.47, n: 6, m: 4 });
  return m.geometria();
}
function junco() {
  if (SUYA) return SUYA.plantas.junco();
  const m = new Modelo(), az = semilla(24);
  for (let i = 0; i < 6; i++) {
    const x = (az() - 0.5) * 0.7, z = (az() - 0.5) * 0.5, h = 1.3 + az() * 0.8, k = (az() - 0.5) * 0.3;
    m.tubo([[x, 0, z], [x + k * 0.4, h * 0.6, z], [x + k, h, z]], 0.028, '#7fae58', { n: 4, tramos: 4, tapas: false });
    m.pon(new T.CapsuleGeometry(0.075, 0.3, 3, 7), '#8a5230', { x: x + k, y: h, z });
    m.pon(hoja(), '#6fa84f', { x, z, ry: az() * 6, rx: 0.12, sx: 0.32, sy: 0.9, sz: 0.4 });
  }
  return m.geometria();
}

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), QL = new T.Quaternion(), NL = new T.Vector3(), ARRIBA = new T.Vector3(0, 1, 0);
/** `lista`: [x, y, z, escala, color, alto]. `ladera`: cuánto se acuesta con el suelo, de 0 a 1; `recto`: sin girar. */
export function siembra(geo, mat, lista, { sombra = true, capa = 0, ladeo = 0.05, gira = 6.283, ladera = 0, recto = false } = {}) {
  // Con los vértices iguales juntos, la gráfica calcula cada uno una vez: una mata de pasto, 80 en vez de 144. (490)
  const az = semilla(lista.length + 3), im = new T.InstancedMesh(mergeVertices(geo), mat, lista.length);
  lista.forEach(([x, y, z, s, c, alto = 1], i) => {
    E.set((az() - 0.5) * ladeo, recto ? 0 : az() * gira, (az() - 0.5) * ladeo);
    Q.setFromEuler(E);
    if (ladera) Q.premultiply(QL.setFromUnitVectors(ARRIBA, NL.set(altura(x - 0.7, z) - altura(x + 0.7, z), 1.4 / ladera, altura(x, z - 0.7) - altura(x, z + 0.7)).normalize()));
    im.setMatrixAt(i, M.compose(V.set(x, y, z), Q, S.set(s, s * alto, s)));
    im.setColorAt(i, C.set(c || '#ffffff'));
  });
  im.castShadow = sombra;
  im.receiveShadow = true;
  im.frustumCulled = false;
  if (capa) im.layers.set(capa);
  return im;
}

/**
 * Reparte un sembrado en franjas de lado a lado, cada una con su propia caja: lo que cae fuera de la pantalla no se dibuja. En un teléfono de
 * pie queda fuera medio valle. Se pinta igual que entero (`setColorAt` sigue contando como en la lista).
 */
function enFranjas(im, n) {
  if (n < 2 || im.count < n * 6) return im;
  const G = new T.Group(), orden = Array.from({ length: im.count }, (_, i) => { im.getMatrixAt(i, M); return [i, M.elements[12]]; }).sort((a, b) => a[1] - b[1]), sitio = [];
  for (let k = 0; k < n; k++) {
    const l = orden.slice(Math.floor((k * im.count) / n), Math.floor(((k + 1) * im.count) / n)), f = new T.InstancedMesh(im.geometry, im.material, l.length);
    l.forEach(([i], j) => {
      im.getMatrixAt(i, M);
      f.setMatrixAt(j, M);
      im.getColorAt(i, C);
      f.setColorAt(j, C);
      sitio[i] = [f, j];
    });
    f.castShadow = im.castShadow;
    f.receiveShadow = true;
    f.layers.mask = im.layers.mask;
    f.computeBoundingSphere();
    f.boundingSphere.radius += 0.6; // el viento las mece
    G.add(f);
  }
  G.setColorAt = (i, c) => { sitio[i][0].setColorAt(sitio[i][1], c); sitio[i][0].instanceColor.needsUpdate = true; };
  im.dispose();
  return G;
}

/** Las matas y las piedras que quedaban en el camino de los hermanos. */
const DE_PASO = [[-2.15, 98.85], [0.79, 97.96], [-0.91, 95.89], [-1.34, 97.83], [7.4, 96.62], [-34.42, 74.21], [8.22, 73.94], [22.78, 104.71], [27.23, 104.84], [31.65, 100.95], [32.66, 101.1], [32.88, 101.26], [34.13, 101.82], [35.87, 102.22], [38.18, 102.36], [38.51, 102.25], [38.78, 102.04], [48.58, 96.23], [53.59, 94.1], [54.83, 93.64]];
/** `franjas`: en cuántas se parte cada sembrado (1, entero). */
export function vegetacion(franjas = 1) {
  const G = new T.Group(), az = semilla(55), pinos = [], cerca = [], arboles = [[], []], matas = [], cafe = [], hierbas = [], flores = [], piedras = [[], [], []], ocupado = [];
  const cabe = (x, z, r) => {
    for (const [a, b, c] of ocupado) if ((a - x) ** 2 + (b - z) ** 2 < (r + c) ** 2) return false;
    ocupado.push([x, z, r]);
    return true;
  };
  const { verdes: VERDES, otono: OTONO, piedras: GRIS, cantos: CANTOS } = SUYA ?? { verdes: ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c'], otono: ['#ffb53d', '#f5a02e', '#ffc85c'], piedras: ['#93a5ad', '#7d929e', '#a3aca6'], cantos: ['#a9b4b2', '#93a3a8', '#bfc3b6'] };
  ocupado.push(...ALMENDRO.libre);
  // Nada tapa el camino, el río ni los refugios vistos desde la portada.
  const vistos = [...camino.filter((_, i) => i % 2 === 0).map((n) => [n.p, 17]), ...rioAlto.filter((_, i) => i % 3 === 0).map((n) => [n.p, 6]), ...rioBajo.filter((_, i) => i % 3 === 0).map((n) => [n.p, 6]), ...Array.from({ length: 60 }, (_, i) => { const p = enVia(i / 59); return [new T.Vector3(p.x, p.y - 1.5, p.z), 14]; }), ...[-1, 2, 4].map((k) => [new T.Vector3(-39.5, VIA + k, 22.6), 26]), ...Object.values(rellanos).flatMap((p) => [[p, 26], [new T.Vector3(p.x, p.y + 3, p.z), 26]])].map(([p, m]) => [...aLienzo(p), OJO.z - p.z, m]);
  const tapa = (x, y, z, ancho, alto) => {
    const d = OJO.z - z, [px, abajo] = aLienzo(V.set(x, y, z)), arriba = abajo - (alto / d) * F, w = (ancho / d) * F;
    return vistos.some(([a, b, e, m]) => e > d + 0.5 && Math.abs(a - px) < w + m * 0.6 && b > arriba - m * 0.7 && b < abajo);
  };
  const libre = (x, z, r) => !sinMatas(x, z) && lejosDelCamino(x, z) > 2.6 + r && lejosDelRio(x, z) > 1.4 + r && lejosDeRellanos(x, z) > 0.8 + r && aLaguna(x, z) > 2.6 + r;
  // La ladera: pinos en grupos, más chicos y sueltos al llegar a la roca; árboles redondos abajo.
  for (let i = 0; i < 5200; i++) {
    const x = mezcla(-46, 92, az()), z = mezcla(-8, 112, az()), y = altura(x, z);
    if (y < 0.35 || y > 30 || enPueblo(x, z) > 0.02 || z > 109) continue;
    const g = fbm(x * 0.06 + 2, z * 0.07 + 5, 3), alto = paso(17, 27, y), inc = pendiente(x, z);
    if (inc > mezcla(1.0, 1.35, alto) || g < mezcla(0.45, 0.55, alto)) continue;
    if (z > 84 && x > 6 && x < 62) continue; // la pradera de la laguna queda despejada
    const s = mezcla(1.12, 0.62, alto) * (0.72 + az() * 0.62);
    if (!libre(x, z, s * 0.8) || tapa(x, y, z, s * 0.9, s * 4.4) || !cabe(x, z, s * mezcla(0.95, 1.2, az()))) continue;
    if (y < 14 && az() < 0.24) arboles[i % 2].push([x, y - 0.05, z, s * 0.98, az() < 0.3 ? OTONO[i % 3] : VERDES[i % 5]]);
    else pinos.push([x, y - 0.12, z, s, SUYA?.tonoPino(az) ?? C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle(), 0.95 + az() * 0.4]);
  }
  // El bosque espeso de la derecha y el de detrás del pueblo.
  for (let i = 0; i < 2600; i++) {
    const izq = i % 4 === 0, x = izq ? mezcla(-118, -28, az()) : mezcla(56, 150, az()), z = izq ? mezcla(36, 72, az()) : mezcla(14, 122, az()), y = altura(x, z);
    if (y < 0.5 || (izq && (z < 58 && x < -41 && x > -92 ? az() < 0.985 : az() < 0.72)) || (!izq && fbm(x * 0.05, z * 0.06, 2) < mezcla(0.62, 0.34, paso(58, 74, x)))) continue;
    if (izq && z > 60 && [-60.5, -52.6, -44.8, -36.9, -29.4, -22.6, -69].some((a) => Math.abs(a - x) < 4.4)) continue;
    const s = 1.25 + az() * 1.0;
    if (!libre(x, z, 1) || tapa(x, y, z, s * 0.9, s * 4.6) || !cabe(x, z, s * 0.78)) continue;
    if (az() < 0.3) arboles[i % 2].push([x, y - 0.05, z, s * 0.92, az() < 0.42 ? OTONO[i % 3] : VERDES[i % 5]]);
    else cerca.push([x, y - 0.12, z, s, SUYA?.tonoPino(az) ?? C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22).getStyle(), 1.05 + az() * 0.45]);
  }
  // Árboles puestos a mano en el pueblo.
  for (const [x, z, s, c] of [[-63.6, 78, 1.5, 0], [-56.6, 80, 1.25, 1], [-48.4, 78.5, 1.35, 2], [-33.2, 79.2, 1.2, 4], [-26, 80, 1.3, 1], [-18.6, 84, 1.25, 3], [-17.2, 92.4, 1.05, 0], [-65, 93.4, 1.3, 2], [-40.8, 70, 1.4, 1], [-25.6, 63, 1.5, 0], [-17.6, 74, 1.4, 4], [-56.8, 62.5, 1.35, 3], [-48.8, 60.8, 1.25, 0]])
    arboles[c % 2].push([x, altura(x, z) - 0.05, z, s, c === 3 ? OTONO[0] : VERDES[c]]);
  // Los cafetos, en surcos.
  for (let z = 40.5; z < 57; z += 2.17) for (let x = -112; x < -38; x += 1.55) {
    const a = x + (az() - 0.5) * 0.4, b = z + ruido(x * 0.12, 3) * 1.2;
    if (az() < (SUYA?.surcos ?? 0.94)) cafe.push([a, altura(a, b) - 0.12, b, 0.9 + az() * 0.3, VERDES_DEL_SURCO[Math.floor(az() * 3)]]);
  }
  // Matas sueltas por la ladera y al pie de los árboles.
  SUYA?.matas({ az, altura, libre, pendiente, cabe, matas });
  for (let i = 0; i < (SUYA ? 0 : 1500); i++) {
    const x = mezcla(-75, 95, az()), z = mezcla(20, 116, az()), y = altura(x, z);
    if (y < 0.3 || y > 20 || (enPueblo(x, z) > 0.02 && z > 86) || !libre(x, z, 0.3) || pendiente(x, z) > 0.9) continue;
    const g = fbm(x * 0.11 + 40, z * 0.11, 2);
    if (g < 0.56 || tapa(x, y, z, 0.6, 0.9) || !cabe(x, z, 0.5)) continue;
    matas.push([x, y - 0.1, z, 0.55 + az() * 0.6, az() < 0.12 ? '#e9b24a' : VERDES[i % 5]]);
  }
  // Pasto y flores donde se ven: junto a la laguna, el arranque del camino y el primer plano.
  const FL = ['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61'].map((c) => tela('flores', c));
  for (let i = 0; i < 5200; i++) {
    const x = mezcla(-90, 92, az()), z = 74 + 49 * az() ** 0.72, y = altura(x, z);
    if (y < 0.05 || y > 9 || lejosDelCamino(x, z) < 1.4 || lejosDelRio(x, z) < 1.2 || aLaguna(x, z) < 1.5) continue;
    if (x < -16.5 && z > 86 && z < 117) continue;
    const g = fbm(x * 0.16 + 9, z * 0.16, 2), prim = paso(108, 116, z);
    if (SUYA) { SUYA.alPie({ x, y, z, g, prim, az, hierbas, flores }); continue; }
    if (g + prim * 0.16 < 0.54) continue;
    hierbas.push([x, y - 0.03, z, 0.62 + az() * 0.75, ['#6fa64c', '#7fb354', '#639a48', '#93bf5e'][i % 4]]);
    if (az() < 0.09 + prim * 0.13) flores.push([x + 0.3, y, z + 0.1, 0.85 + az() * 0.8, FL[Math.floor(az() * 6)]]);
  }
  // Piedras.
  for (let i = 0; i < 900; i++) {
    const x = mezcla(-60, 95, az()), z = mezcla(8, 121, az()), y = altura(x, z);
    if (y < 0.1 || y > 44 || (enPueblo(x, z) > 0.02 && z > 58) || !libre(x, z, 0.2) || az() > 0.2 + paso(12, 24, y) * 0.35) continue;
    const t = 0.25 + az() ** 2 * 1.0;
    piedras[i % 3].push([x, y - 0.08 - Math.min(0.9, pendiente(x, z) * 0.42) * t, z, t, y > 40 ? '#e8f0f8' : GRIS[i % 3]]);
  }
  // Cantos a los dos lados del río: le dan cauce.
  for (const [cinta, w, cada] of [[rioAlto, 0.98, 2], [rioBajo, 1.22, 2]]) cinta.forEach((n, i) => {
    if (i % cada || i < 2 || i > cinta.length - 5) return;
    for (const l of [-1, 1]) {
      if (az() < 0.24) continue;
      const a = w + az() * 0.34, x = n.p.x + n.w.x * a * l, z = n.p.z + n.w.z * a * l;
      if (n.p.y > 41 || lejosDeRellanos(x, z) < 0.5) continue;
      piedras[Math.floor(az() * 3)].push([x, altura(x, z) - 0.06, z, 0.17 + az() * 0.24, CANTOS[Math.floor(az() * 3)]]);
    }
  });
  // La orilla de la laguna.
  const juncos = [], P = playa, van = [];
  for (let i = 0; i < P.length; i++) {
    const [x, z] = P[i];
    if (lejosDelRio(x, z) < 1.6) continue;
    if (SUYA) { SUYA.orilla({ i, x, z, az, altura, agua: AGUA, piedras, juncos, van }); continue; }
    if (az() < 0.40) piedras[i % 3].push([x + az(), altura(x, z) - 0.05, z, 0.28 + az() * 0.45, '#a9aea2']);
    if (((x < 27 && z < 98) || (x > 43 && z < 100)) && az() < 0.42) juncos.push([x + (az() - 0.5) * 1.3, Math.max(altura(x, z), AGUA - 0.2) - 0.05, z + (az() - 0.5) * 0.9, 0.7 + az() * 0.3, '#ffffff']);
  }
  // Primer plano: magueyes, piedras grandes y matas que enmarcan sin tapar.
  const mag = [], pr = [[40, 856, 2.1], [8, 838, 1.7], [708, 846, 1.45], [676, 862, 1.2], [1838, 848, 2.0], [1900, 862, 2.3], [1788, 866, 1.5], [1238, 868, 1.0], [980, 872, 0.9], [330, 874, 1.0], [-120, 850, 2.2], [2010, 850, 2.4]];
  for (const [px, py, s] of pr) {
    const p = enPlano(px, py, 0.3);
    mag.push([p.x, altura(p.x, p.z) - 0.1, p.z, s, '#ffffff']);
  }
  for (const [px, py, s] of [[1868, 858, 2.3], [1932, 846, 2.8], [1805, 872, 1.3], [1130, 868, 0.8], [900, 870, 0.9], [560, 868, 0.7], [86, 870, 1.0], [2030, 862, 3]]) {
    const p = enPlano(px, py, 0.3);
    piedras[Math.round(px) % 3].push([p.x, altura(p.x, p.z) - 0.25, p.z, s, SUYA?.frente ?? '#8d8fa6']);
  }
  // Nada alto bajo el cable del teleférico ni delante de sus estaciones, y nada en los claros donde se paran los animales.
  const quita = (l, r, alto) => { for (let i = l.length - 1; i >= 0; i--) { const [x, y, z, s] = l[i]; if (SUYA?.estorba(x, z, r * s, alto) || enClaro(x, z, r * s) || reservaAnterior(x, z, r * s) || enEscuela(x, z, r * s, alto > 2) || enLosas(x, z) || enCampo(x, z, r * s) || enSolar(x, z, r * s) || enHuerto(x, z, r * s) || enCirco(x, z, r * s) || enEstacion(x, z, r * s) || estorba(x, y, z, r * s, alto * s)) l.splice(i, 1); } };
  for (const l of [pinos, cerca, ...arboles]) quita(l, 1, 4.6);
  for (const l of [matas, ...piedras, mag]) quita(l, 0.7, 1);
  // (766) Ni una mata donde juegan los hermanos (juegos.js) ni por donde caminan: las atravesaban. Si cambia un camino, `tests/los_cinco_juntos.mjs` dice cuáles. Se quedan en la lista, sin tamaño: si se sacan, todas las demás giran.
  for (const p of [matas, ...piedras].flat()) { const [x, , z, s] = p; if (((x - 4.6) / (13.4 + s)) ** 2 + ((z - 105.2) / (3 + s)) ** 2 < 1 || DE_PASO.some(([a, b]) => Math.hypot(x - a, z - b) < 0.02)) p[3] = 0; }
  // Ni delante de la puerta de una casa.
  for (const l of [matas, ...piedras]) for (let i = l.length - 1; i >= 0; i--) if (PUERTAS.some(([x, , z]) => Math.hypot(l[i][0] - x, l[i][2] - z) < 1.7 + 0.7 * l[i][3])) l.splice(i, 1);
  for (const l of [hierbas, flores]) quita(l, -0.9, 0.3);
  cafe.splice(0, cafe.length, ...cafe.filter(([x, , z, s]) => !enEstacion(x, z, 0.7 * s)));
  // (773) Ya terminó el sorteo. Se trasladan en la misma lista para conservar el giro de todos, los colores y las luces.
  // El claro delante de la librería se deja para el árbol de Navidad y para quienes suben a la biblioteca.
  if (ARBOLES_LIBRERIA) {
    const traslada = (l, a, b, [x, z], raiz) => {
      const pie = l.find(([u, v, w]) => Math.hypot(a - u, b - w) < 0.01);
      if (pie) pie.splice(0, 3, x, altura(x, z) - raiz, z);
    };
    traslada(pinos, -16.349, 90.637, ARBOLES_LIBRERIA[0], 0.12);
    traslada(arboles[0], -17.2, 92.4, ARBOLES_LIBRERIA[1], 0.05);
  }
  for (const [a, b, dx, dz, raiz] of SEPARA_RAICES) {
    for (const l of [hierbas, flores, ...arboles]) {
      const pie = l.find(([x, , z]) => Math.abs(x - a) + Math.abs(z - b) < 0.002);
      if (pie) {
        pie[0] += dx / 100;
        pie[2] += dz / 100;
        // (783) Si cambia de ladera, el pie conserva la profundidad a la nueva altura.
        if (raiz !== undefined) pie[1] = altura(pie[0], pie[2]) - raiz;
        break;
      }
    }
  }
  alBorde?.({ matas, juncos, hierbas, flores }, altura);
  // (530) En la época seca el pasto se dora entero, las matas a medias y los árboles redondos un poco; los pinos y el cafetal siguen verdes.
  const como = SUYA?.siembra ?? {}, pi = mate(), ho = hojasMate(SUYA ? { seco: 0.62 } : undefined), nor = hojasMate(), pasto = hojasMate({ seco: 1 }), monte = hojasMate({ seco: 0.62 }), copa = hojasMate({ seco: 0.34 }), copas = arboles.map((l, i) => enFranjas(siembra(redondo(i * 2 + 1), copa, l, como.redondo), franjas)), arbol = siembra(florido(), ho, [[FLOR[0], altura(...FLOR) - 0.05, FLOR[1], 2.35, VERDES[1]]], como.florido), suelo = petalos(240, 5.2);
  const menudo = [enFranjas(siembra(mata(), monte, matas, como.mata), franjas), enFranjas(siembra(SUYA?.plantas.surco() ?? cultivo(() => mata(true)), ho, cafe, como.surco ?? EN_SURCO), franjas), siembra(SUYA?.plantas.maguey() ?? maguey(), nor, mag, como.maguey)], magueyes = menudo.at(-1), suyo = enPlano(708, 846, 0.3), alFrente = [40, 8, -120].map((px, i) => enPlano(px, [856, 838, 850][i], 0.3)), cuales = [[suyo], alFrente].map((l) => mag.flatMap(([x, , z], i) => (l.some((q) => Math.hypot(x - q.x, z - q.z) < 0.5) ? [i] : []))), enteros = mag.map((_, i) => { const m = new T.Matrix4(); magueyes.getMatrixAt(i, m); return m; }), chico = new T.Matrix4();
  /** (683, 711) En la tele no se ven, del todo o en parte (de 0 a 1), el maguey que queda justo detrás de quien cuelga la carta, que le asomaba por encima de la gorra, ni los del frente de la plaza, si
   * por ahí vienen los Reyes. */
  G.userData.sinMagueyes = (...cuanto) => { cuales.forEach((l, j) => { for (const i of l) magueyes.setMatrixAt(i, chico.copy(enteros[i]).scale(V.setScalar(1 - cuanto[j]))); }); magueyes.instanceMatrix.needsUpdate = true; };
  const agua = siembra(junco(), nor, juncos, { capa: 0 });
  agua.userData.flota = suelo.userData.flota = true; // los juncos siguen el agua y los pétalos se dibujan sobre el piso
  const bosque = junta(siembra(pino(9), ho, pinos, como.pino), siembra(pino(9), ho, cerca, como.pino));
  G.add(...menudo, enFranjas(bosque, franjas), ...copas, agua, ...piedras.map((l, i) => siembra(SUYA?.plantas.piedra(i) ?? roca(i * 2), pi, l, como.piedra ?? { ladeo: 0.6 })));
  const h = enFranjas(siembra(hierba(), pasto, hierbas, { sombra: false, capa: 1 }), franjas), f = siembra(flor(), nor, flores, { sombra: false, capa: 1, ...como.flor });
  // El pasto y las flores tienen el tallo corto. Basta con enterrar 12 mm de raíz.
  for (const planta of [h, f]) planta.traverse(o => { o.userData.raizCorta = true; });
  G.add(h, f, arbol, suelo);
  let florea = '';
  /** Febrero en rosa y abril en rojo: el maquilishuat de la plaza y casi la mitad de los árboles redondos del valle. */
  G.userData.florece = (cual = '') => {
    if (cual === florea) return;
    florea = cual;
    const tonos = FLORES[cual];
    copas.forEach((im, k) => { arboles[k].forEach((l, i) => im.setColorAt(i, C.set(tonos && (i * 7 + k) % 5 < 2 ? tonos[i % 3] : l[4]))); if (im.instanceColor) im.instanceColor.needsUpdate = true; });
    arbol.setColorAt(0, C.set(tonos ? tonos[0] : VERDES[1]));
    arbol.instanceColor.needsUpdate = true;
    suelo.visible = Boolean(tonos);
    if (tonos) suelo.material.color.set(tonos[1]);
  };
  G.userData.despeja = despejador(G); // (631)
  G.userData.menudo = menudo;
  G.userData.troncos = [...pinos, ...cerca, ...arboles.flat()];
  G.userData.bajos = [...matas, ...piedras.flat(), ...mag];
  G.userData.pinos = [...pinos, ...cerca].map(([x, y, z, s], i) => ({ x, y, z, s, ...(SUYA?.prende && { esta: (M) => bosque.getMatrixAt(i, M) }) }));
  G.userData.cuenta = { pinos: pinos.length + cerca.length, arboles: arboles.flat().length, matas: matas.length + cafe.length, hierbas: hierbas.length, flores: flores.length, piedras: piedras.flat().length };
  return G;
}
