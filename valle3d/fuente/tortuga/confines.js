// (830) Lo que se ve lejísimos desde la montaña tortuga: la montaña que ya se subió, en su isla, con su camino entero. Toma el lugar de ../confines.js.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { F, HORIZONTE, OJO, rayo } from './encuadre.js';
import { mate } from './materiales.js';
import { LA_DE_ANTES, PICO } from './monte.js';
import { materialSuelo } from './suelo.js';
import { mezcla, Modelo, ruido, tope } from './util.js';

/** (852) En las postales de lugares.js, detrás de la otra orilla queda el mar abierto, con tres islotes bajos: aquí no hay sierra nevada. */
export function fondoDeFranja(rp) {
  const islote = (x, c, ancho, alto) => Math.max(0, 1 - ((x - c) / ancho) ** 2) * alto;
  const isla = (h) => (x) => Math.min(2.9, -2.2 + Math.max(...h.map(([c, w, a]) => islote(x, c, w, a))) + (rp(x, 7, 0.3, 81) - 0.5) * 0.9);
  return { media: isla([[33, 8, 3.5], [57.5, 5, 3.3], [90, 9, 3.7]]), alta: { cresta: isla([[21, 11, 2.3], [70, 13, 2.6]]), abajo: '#7fb0b4', arriba: '#8fbcc0', barranco: 0.4 } };
}
/** Y la otra orilla es un palmar: el tronco que se cae un poco y nueve pencas arqueadas. Eran bolas de hojas, y juntas parecían un bosque de pradera. */
export function copaLejana() {
  const m = new Modelo(), P = [], K = [], c = new T.Color(), [cx, cy] = [0.16, 0.86];
  m.tubo([[0, -0.1, 0], [0.02, 0.28, 0], [0.08, 0.6, 0], [cx, cy, 0]], (t) => 0.062 - 0.022 * t, '#c09a70', { n: 5, tramos: 5, tapas: false });
  for (let h = 0; h < 11; h++) {
    const a = h * 0.571 + 0.3 * (h % 2), alza = [0.3, 0.1, 0.2][h % 3], en = (u, l) => [cx + Math.cos(a) * u * 0.74 - Math.sin(a) * l, cy + alza * Math.sin(u * 2.6) - 0.42 * u * u - Math.abs(l) * 0.5, Math.sin(a) * u * 0.74 + Math.cos(a) * l], w = (u) => 0.17 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) ** 0.7;
    for (let k = 0; k < 4; k++) for (const l of [-1, 1]) { const [u, v] = [k / 4, (k + 1) / 4], A = en(u, 0), B = en(v, 0), C = en(v, l * w(v)), D = en(u, l * w(u)); for (const [q, z] of [[A, 0], [l < 0 ? C : B, 1], [l < 0 ? B : C, 1], [A, 0], [l < 0 ? D : C, 1], [l < 0 ? C : D, 1]]) { P.push(...q); c.set(z ? '#b4d873' : '#74b45e').toArray(K, K.length); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(K));
  return m.geometria();
}
/** (854) Y el suelo de esas postales es de playa: arena con sus manchas, roca de coral, el sendero más mojado y las dunas con zacate arriba. Sin el velero del jardín de cristal, que salía cortado en la orilla de la foto. */
export const FRANJA = { tierra: [['#ecd6a0', '#f4e4b9', '#f9eecb', '#dcc489'], ['#d9b096', '#b07d6c'], ['#d9b27a', '#b98e58']], loma: ['#f3e2b6', '#c3c083'], bosque: ['#ffffff', '#e6efd6', '#cfe0c6'], nido: 6.3, hierba: 240 };
/** Chica y lejos: la cumbre queda por debajo del renglón de «valen», y de noche su camino encendido no cruza ninguna cifra. */
export const confines = () => [laDeAntes({ px: 372, d: 1040, k: 0.185 })];
/** `px`: dónde cae en el lienzo de la portada; `d`: a cuántos metros; `k`: cuánto mide. */
function laDeAntes({ px, d, k }) {
  const C = LA_DE_ANTES.camino(), G = new T.Group(), cen = rayo(px, HORIZONTE, d), Q = (((872 - 150) * d) / F) * k / 57, BAJA = -1.5;
  const giro = Math.atan2(OJO.x - cen.x, OJO.z - cen.z) - Math.atan2(OJO.x - PICO.x, OJO.z - PICO.z), co = Math.cos(giro), se = Math.sin(giro);
  const enSuSitio = (o) => { o.scale.setScalar(Q); o.rotation.y = giro; o.position.set(cen.x - Q * PICO.x * co, BAJA, cen.z + Q * PICO.x * se); return o; };
  // El terreno, en cuadros de un metro. Aquí el camino no va cavado: visto desde abajo, el borde de la repisa lo tapaba a trechos y se veía roto.
  const NX = 190, NZ = 118, X0 = PICO.x - NX / 2, Z0 = 38 - NZ / 2, alto = new Float32Array((NX + 1) * (NZ + 1));
  const g = new T.PlaneGeometry(NX, NZ, NX, NZ).rotateX(-Math.PI / 2), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = X0 + (i % (NX + 1)), z = Z0 + Math.floor(i / (NX + 1)); alto[i] = LA_DE_ANTES.alto(x, z) + (ruido(x * 0.9, z * 0.9) - 0.5) * 0.3; a.setXYZ(i, x, alto[i], z); }
  g.computeVertexNormals();
  { const x = g.index.array, l = []; for (let i = 0; i < x.length; i += 3) if (Math.max(a.getY(x[i]), a.getY(x[i + 1]), a.getY(x[i + 2])) * Q + BAJA > -1.2) l.push(x[i], x[i + 1], x[i + 2]); g.setIndex(l); }
  g.setAttribute('zona', new T.BufferAttribute(new Float32Array(a.count * 4), 4)); g.setAttribute('sendero', new T.BufferAttribute(new Float32Array(a.count), 1));
  G.add(enSuSitio(new T.Mesh(g, materialSuelo({ cen: new T.Vector3(cen.x, PICO.y * Q, cen.z), nieve: 38.2 * Q, roca: 19.5 * Q, k: 0.9 / Q }))));
  /** Lo alto de esa misma malla en un punto: el camino y el arroyo se tienden encima de ella, no de la fórmula. */
  const encima = (x, z) => { const u = Math.min(NX - 1e-3, Math.max(0, x - X0)), v = Math.min(NZ - 1e-3, Math.max(0, z - Z0)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, n = NX + 1, b = alto[(j + 1) * n + i], c = alto[j * n + i + 1]; return p + q <= 1 ? mezcla(alto[j * n + i], c, p) + (b - alto[j * n + i]) * q : alto[(j + 1) * n + i + 1] + (b - alto[(j + 1) * n + i + 1]) * (1 - p) + (c - alto[(j + 1) * n + i + 1]) * (1 - q); };
  /** Una cinta tendida sobre la ladera: `P`, sus puntos [x, z]; `ancho(t)`, su medio ancho. Cada punto va por encima de lo más alto que tiene cerca, y así no la corta ninguna arista. `peralte`: cuánto se inclina hacia quien mira; al pie el camino va casi acostado y, visto desde la plaza, una loma cualquiera lo partía. */
  const cinta = (P, ancho, colores, alza = () => 0.34, peralte = 0) => {
    const K = new T.CatmullRomCurve3(P.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = Math.round(K.getLength() / 0.55), pos = [], ix = [], col = [], ca = new T.Color(colores[0]), cb = new T.Color(colores[1]), f = new T.Color();
    for (let i = 0; i <= n; i++) { const t = i / n, p = K.getPointAt(t), d = K.getTangentAt(t), w = ancho(t), sube = alza(t); f.copy(ca).lerp(cb, t); for (let j = -2; j <= 2; j++) { const x = p.x - d.z * w * (j / 2), z = p.z + d.x * w * (j / 2); pos.push(x, Math.max(encima(x, z), encima(x + 0.3, z), encima(x - 0.3, z), encima(x, z + 0.3), encima(x, z - 0.3)) + sube + (p.z - z + w) * peralte, z); f.toArray(col, col.length); if (i < n && j < 2) { const k = i * 5 + j + 2; ix.push(k, k + 1, k + 5, k + 1, k + 6, k + 5); } } }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(ix); q.computeVertexNormals(); return [q, new Float32Array(col)];
  };
  // Lo suyo, para reconocerla: el observatorio en su terraza, la bandera de la meta, la torre, la cabaña, el camino y el hilo de agua. En `v`, lo que se prende de noche.
  const m = new Modelo(), v = new Modelo();
  v.pon(...cinta(C.map((q) => [q.p.x, q.p.z]), (t) => mezcla(1.2, 0.72, tope(t * 1.4)), ['#f0c988', '#fbe6bd'], (t) => mezcla(2.9, 0.34, tope(t * 2.4)), 0.42));
  m.cil(3.6, 3.6, 0.8, '#c3cdd2', { x: 21.6, y: 50.2, z: 5.7, n: 18 }).cil(2.2, 2.1, 2, '#f7ead0', { x: 22.4, y: 51.5, z: 5.2, n: 16 }).cil(2.3, 2.3, 0.35, '#e0a92e', { x: 22.4, y: 52.5, z: 5.2, n: 16 }).esfera(2.1, '#1c4a78', { x: 22.4, y: 52.6, z: 5.2, n: 16 }).cil(0.36, 0.42, 2.6, '#c89a3c', { x: 23.9, y: 54.4, z: 6, rz: -0.8, n: 8 });
  m.cil(0.13, 0.13, 8.4, '#7a4a2a', { x: 18.9, y: 54.4, z: 6.5, n: 6 }).bloque(4.6, 2.7, 0.16, '#f5b21c', { x: 21.2, y: 57.3, z: 6.5, r: 0.03 });
  const yt = encima(5.1, 24);
  m.cil(2.6, 2.3, 1.6, '#a5b2b8', { x: 5.1, y: yt + 0.3, z: 24, n: 14 }).bloque(2.6, 2.4, 2.6, '#a8683a', { x: 5.1, y: yt + 4.3, z: 24, r: 0.1 }).pon(new T.ConeGeometry(2.7, 1.9, 8, 1), '#2f8a5c', { x: 5.1, y: yt + 6.5, z: 24 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.cil(0.18, 0.18, 2.6, '#7a4a2a', { x: 5.1 + x, y: yt + 2, z: 24 + z, n: 5 });
  const yc = Math.max(encima(-7.6, 45.9), encima(-7.6, 48.5), encima(-10, 46)) + 0.6;
  m.bloque(5.4, 3, 3.4, '#a8683a', { x: -7.6, y: yc + 0.9, z: 45.9, r: 0.1 }).pon(new T.ConeGeometry(4, 2.2, 4, 1), '#e05a32', { x: -7.6, y: yc + 3.4, z: 45.9, ry: Math.PI / 4, sz: 0.8 });
  for (const [x, y, z, w, h] of [[22.4, 51.5, 7.4, 0.8, 1.1], [4.4, yt + 4.4, 25.4, 0.8, 1], [5.9, yt + 4.4, 25.4, 0.8, 1], [-9, yc + 1.2, 47.7, 1, 1], [-6.2, yc + 1.2, 47.7, 1, 1]]) v.bloque(w, h, 0.2, '#ffdf9e', { x, y, z });
  m.pon(...cinta([[21.8, 15.4], [21.2, 18.6], [20.6, 23.5], [21, 29.4], [20.4, 34.6], [22.2, 38.6], [24, 43.4], [24.4, 47.6], [26, 55], [27.4, 62], [30, 71], [33.5, 80], [37, 92]], (t) => mezcla(0.62, 0.4, tope(t * 2)), ['#d4f0fa', '#a9dcf0'], () => 0.3));
  G.add(enSuSitio(new T.Mesh(m.geometria(0), mate({ side: T.DoubleSide }))), enSuSitio(new T.Mesh(v.geometria(0), brillo({ vertexColors: true, noche: '#ffb648', side: T.DoubleSide }))));
  const W = (x, y, z) => { const X = (x - PICO.x) * Q, Z = z * Q; return [cen.x + X * co + Z * se, y * Q + BAJA, cen.z - X * se + Z * co]; };
  G.add(halos([[...W(22.4, 53, 8), 11 * Q], [...W(5.1, yt + 4.4, 26), 8 * Q], [...W(-7.6, 12, 49), 8 * Q]], '#ffb85c', 0.42));
  return G;
}
