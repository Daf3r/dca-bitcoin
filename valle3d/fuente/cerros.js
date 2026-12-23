// 488 · La sierra de los años (Historia): un cerro por año, con la roca, la nieve y los pinos del valle. Son tres clases, según lo que se sumó:
// una loma, un cerro y un pico nevado. No entra en la app: `node cerros.mjs <carpeta>`.
import * as T from 'three';
import { roca as piedra } from './camino.js';
import { mate } from './materiales.js';
import { materialSuelo } from './suelo.js';
import { fbm, mezcla, paso, ruido, semilla, tabla } from './util.js';
import { pino, redondo } from './vegetacion.js';

/**
 * Cada forma: medio ancho, fondo, el perfil de la cumbre a la falda (0 a 1), cuánto se abren las crestas y desde dónde hay roca y nieve.
 * `picos`: cumbres de más, `[x, z, alto, ancho]`.
 */
export const FORMAS = {
  'loma-a': { alto: 7.5, an: 25, fondo: 15, falda: [[0, 1], [0.25, 0.93], [0.5, 0.66], [0.75, 0.27], [1, 0]], cresta: 0.05, roca: 99, nieve: 99, picos: [[-13, -1, 5.2, 12], [12.5, 1, 4.4, 12]], pinos: 34, copas: 13, semi: 3 },
  'loma-b': { alto: 8.5, an: 25, fondo: 15, falda: [[0, 1], [0.3, 0.9], [0.55, 0.6], [0.8, 0.2], [1, 0]], cresta: 0.06, roca: 99, nieve: 99, picos: [[11, -2, 6.4, 13], [-14, 1, 3.8, 11]], pinos: 40, copas: 9, semi: 8 },
  'cerro-a': { alto: 22, an: 24, fondo: 17, falda: [[0, 1], [0.12, 0.86], [0.35, 0.55], [0.62, 0.24], [0.85, 0.05], [1, 0]], cresta: 0.2, roca: 13, nieve: 99, picos: [[-10.5, -3, 14.5, 14], [11.5, 0, 10, 13]], pinos: 120, copas: 9, semi: 12 },
  'cerro-b': { alto: 21, an: 25, fondo: 17, falda: [[0, 1], [0.15, 0.88], [0.38, 0.54], [0.64, 0.22], [0.86, 0.04], [1, 0]], cresta: 0.22, roca: 12, nieve: 99, picos: [[10.5, -4, 15, 15], [-12, 0, 9, 13]], pinos: 120, copas: 10, semi: 21 },
  'pico-a': { alto: 38, an: 29, fondo: 19, falda: [[0, 1], [0.09, 0.85], [0.3, 0.53], [0.56, 0.25], [0.8, 0.07], [1, 0]], cresta: 0.24, roca: 13, nieve: 27.5, picos: [[-12.5, -4, 22, 16], [13, -2, 18, 16]], pinos: 230, copas: 12, semi: 33 },
  'pico-b': { alto: 38, an: 29, fondo: 19, falda: [[0, 1], [0.1, 0.84], [0.32, 0.5], [0.58, 0.24], [0.8, 0.07], [1, 0]], cresta: 0.25, roca: 13, nieve: 27.5, picos: [[12, -5, 24, 17], [-14, -1, 15, 15]], pinos: 230, copas: 11, semi: 57 },
};

const V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), M = new T.Matrix4(), ARRIBA = new T.Vector3(0, 1, 0);
/** La altura de una forma en cada punto. Fuera de su falda, bajo cero. */
export function alturaDe(f) {
  const falda = tabla(f.falda);
  const uno = (x, z, alto, an, fondo, s) => {
    const a = Math.atan2(z / fondo, x / an), d = Math.hypot(x / an, z / fondo);
    // Las crestas bajan en abanico: donde la hay, el cerro llega más lejos.
    const c = Math.abs(ruido(a * 2.6 + s, 3.1) - 0.5) * 2, fina = Math.abs(ruido(a * 6.3 + s * 2, 8.7) - 0.5) * 2, k = d * (1 + f.cresta * ((c - 0.42) * 1.5 + (fina - 0.45) * 0.6) * paso(0.02, 0.35, d));
    return k >= 1.6 ? -2.4 : k >= 1 ? -(k - 1) * 4 : alto * Math.max(0, falda(k));
  };
  return (x, z) => {
    let h = uno(x, z, f.alto, f.an, f.fondo, f.semi);
    f.picos.forEach(([px, pz, alto, an], i) => { const o = uno(x - px, z - pz, alto, an, an * 0.8, f.semi + 9 * (i + 1)), k = 1.6, q = Math.min(1, Math.max(0, 0.5 + (o - h) / (2 * k))); h = mezcla(h, o, q) + k * q * (1 - q) * (h > 0.4 && o > 0.4 ? 1 : 0); });
    if (h > 0) h += (fbm(x * 0.34 + f.semi, z * 0.34, 3) - 0.5) * Math.min(1.5, h * 0.24) * (1 - 0.7 * paso(f.alto * 0.86, f.alto, h));
    return h;
  };
}
/** Las vueltas del sendero, de la falda a la cumbre: `[x, altura]`, vistas de frente. Más alto, más vueltas. */
function vueltas(f) {
  const n = Math.max(2, Math.round(f.alto / 4.6)), l = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = mezcla(0.25, f.alto * 0.95, t ** 1.06), lado = (i + f.semi) % 2 ? 1 : -1;
    l.push([i === n ? 0 : lado * f.an * 0.3 * (1 - t) ** 0.85 * (0.86 + 0.28 * ruido(i * 3.7, f.semi)), y]);
  }
  return l;
}
/** El sendero ya apoyado en el cerro: puntos en el espacio, con las curvas redondas. */
function sendero(f, h) {
  const curva = new T.CatmullRomCurve3(vueltas(f).map(([x, y]) => new T.Vector3(x, y, 0)), false, 'catmullrom', 0.32), P = [];
  for (const q of curva.getSpacedPoints(f.alto > 12 ? 420 : 150)) {
    // De frente hacia atrás, hasta tocar la ladera.
    let z = f.fondo * 1.3;
    while (z > -2 && h(q.x, z) < q.y) z -= 0.08;
    P.push(new T.Vector3(q.x, h(q.x, z), z));
  }
  // La ladera tiene aristas: el camino las suaviza.
  for (let k = 0; k < 5; k++) for (let i = 1; i < P.length - 1; i++) P[i].z = (P[i - 1].z + P[i].z * 2 + P[i + 1].z) / 4;
  return P;
}
/** Una cinta a lo largo del sendero, de cara a quien mira. */
function cinta(P, ancho, fuera, material) {
  const pos = [], idx = [], d = new T.Vector3();
  P.forEach((p, i) => {
    d.subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    const a = ancho * mezcla(1, 0.62, i / P.length), nx = -d.y, ny = d.x;
    for (const s of [-1, 1]) pos.push(p.x + s * nx * a, p.y + s * ny * a, p.z + fuera - s * ny * a * 0.35);
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new T.Mesh(g, material);
}

const siembra = (g, puntos, geo, color) => {
  const im = new T.InstancedMesh(geo, mate(), puntos.length), c = new T.Color();
  puntos.forEach(([x, y, z, k, i], n) => { im.setMatrixAt(n, M.compose(V.set(x, y, z), Q.setFromAxisAngle(ARRIBA, i * 2.4), S.setScalar(k))); im.setColorAt(n, color(c, i)); });
  im.castShadow = im.receiveShadow = true;
  g.add(im);
};
/** Una forma entera, con la base en y = 0. */
export function cerro(nombre) {
  const f = FORMAS[nombre], h = alturaDe(f), g = new T.Group(), NX = 300, NZ = 190, an = f.an * 1.72, fo = f.fondo * 1.6, pos = [], zona = [], idx = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = mezcla(-an, an, i / NX), z = mezcla(-fo, fo, j / NZ), y = Math.max(h(x, z), -0.42);
    pos.push(x, y, z);
    zona.push(0, 0, 0, 0);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
    // Solo lo que asoma del prado: el borde de abajo queda con su forma.
    if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]) > -0.34) idx.push(a, c, b, b, c, d);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('zona', new T.Float32BufferAttribute(zona, 4));
  geo.setAttribute('sendero', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const suelo = new T.Mesh(geo, materialSuelo({ cen: { x: 0, y: f.alto, z: 0 }, nieve: f.nieve, roca: f.roca, k: 1.15 }));
  suelo.castShadow = suelo.receiveShadow = true;
  g.add(suelo);
  const via = sendero(f, h), alSendero = (x, y, z) => Math.min(...via.map((p) => Math.hypot(p.x - x, (p.y - y) * 1.4, (p.z - z) * 0.5)));
  g.add(cinta(via, 0.68, 0.5, new T.MeshLambertMaterial({ color: '#3d5266', side: T.DoubleSide })), cinta(via, 0.38, 0.62, new T.MeshBasicMaterial({ color: '#ffb347', side: T.DoubleSide })));
  const az = semilla(f.semi * 7 + 1), P = [], C = [], R = [], lejos = (l, x, z, r) => l.every(([a, , b]) => Math.hypot(a - x, b - z) > r);
  for (let n = 0; n < 9000 && P.length < f.pinos; n++) {
    const x = (az() * 2 - 1) * f.an * 1.05, z = (az() * 2 - 1) * f.fondo * 1.05, y = h(x, z), cuesta = Math.hypot(h(x + 0.5, z) - y, h(x, z + 0.5) - y) * 2;
    if (y < 0.12 || y > Math.min(f.roca + 3, f.alto * 0.86) || cuesta > 2.3 || (z > 0 && alSendero(x, y, z) < 1.5) || fbm(x * 0.13 + 4, z * 0.13 + f.semi) < 0.44 || !lejos(P, x, z, 0.85)) continue;
    P.push([x, y - 0.12, z, mezcla(0.62, 1.05, az()) * mezcla(1, 0.72, y / 20), n]);
  }
  for (let n = 0; n < 4000 && C.length < f.copas; n++) {
    const x = (az() * 2 - 1) * f.an * 0.98, z = (az() * 0.9 + 0.1) * f.fondo * 1.02, y = h(x, z);
    if (y < 0.08 || y > 4.4 || alSendero(x, y, z) < 1.7 || !lejos(P, x, z, 1.05) || !lejos(C, x, z, 1.9)) continue;
    C.push([x, y - 0.1, z, mezcla(0.7, 1.02, az()), n]);
  }
  for (let n = 0; n < 2000 && R.length < 14; n++) {
    const x = (az() * 2 - 1) * f.an, z = az() * f.fondo * 1.05, y = h(x, z);
    if (y > 0.05 && y < f.alto * 0.5 && alSendero(x, y, z) > 1.3 && lejos(P, x, z, 0.8) && lejos(C, x, z, 1.2)) R.push([x, y, z, mezcla(0.3, 0.75, az()), n]);
  }
  const VERDES = ['#ffffff', '#dff0d8', '#c9e6d2', '#eaf5dc'], HOJAS = ['#5f9a4a', '#79a844', '#4f8f56', '#c9963c'];
  siembra(g, P, pino(9), (c, i) => c.set(VERDES[i % 4]));
  siembra(g, C, redondo(5), (c, i) => c.set(HOJAS[i % 7 === 0 ? 3 : i % 3]));
  siembra(g, R, piedra(2), (c, i) => c.set(i % 2 ? '#7f93a0' : '#6b8291'));
  return { obj: g, alto: f.alto, an: f.an };
}
/** El llano donde se paran: el prado, y al fondo una sierra que se pierde en la bruma. */
export function llano(ancho) {
  const g = new T.Group(), M2 = [];
  const capa = (z, alto, semi, op) => {
    const NX = 420, pos = [], zona = [], idx = [];
    for (let i = 0; i <= NX; i++) {
      const x = mezcla(-ancho, ancho, i / NX), y = alto * (0.35 + 0.65 * fbm(x * op + semi, semi, 4));
      for (const [dy, dz] of [[-6, 6], [y * 0.55, 2.4], [y, 0]]) { pos.push(x, dy, z + dz); zona.push(0, 0, 0, 0); }
      if (i) { const a = (i - 1) * 3; for (const k of [0, 1]) idx.push(a + k, a + 3 + k, a + 1 + k, a + 1 + k, a + 3 + k, a + 4 + k); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('zona', new T.Float32BufferAttribute(zona, 4)); geo.setAttribute('sendero', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, materialSuelo({ cen: { x: 0, y: 60, z }, nieve: 99, roca: 99 }));
    g.add(m); M2.push(m);
  };
  capa(-205, 15, 4.2, 0.045);
  capa(-120, 8, 9.1, 0.07);
  // El prado, con lomas muy suaves.
  const NX = 360, NZ = 240, pos = [], zona = [], idx = [], alto = (x, z) => (fbm(x * 0.05 + 2, z * 0.07 + 5, 3) - 0.5) * 1.2 + 0.3;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = mezcla(-ancho, ancho, i / NX), z = mezcla(-206, 200, j / NZ); pos.push(x, alto(x, z), z); zona.push(0, 0, 0, 0); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('zona', new T.Float32BufferAttribute(zona, 4)); geo.setAttribute('sendero', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
  geo.setIndex(idx); geo.computeVertexNormals();
  const p = new T.Mesh(geo, materialSuelo({ cen: { x: 0, y: 60, z: 0 }, nieve: 99, roca: 99 }));
  p.receiveShadow = true;
  g.add(p);
  const az = semilla(91), P = [], C = [];
  for (let n = 0; n < 420; n++) { const x = (az() * 2 - 1) * ancho, z = -46 + az() * 16; if (fbm(x * 0.06 + 3, 2) > 0.43) P.push([x, alto(x, z) - 0.1, z, mezcla(0.8, 1.35, az()), n]); }
  for (let n = 0; n < 46; n++) { const x = (az() * 2 - 1) * ancho, z = -30 + az() * 9; C.push([x, alto(x, z) - 0.1, z, mezcla(0.7, 1.1, az()), n]); }
  siembra(g, P, pino(8), (c, i) => c.set(i % 3 ? '#ffffff' : '#d3ead6'));
  siembra(g, C, redondo(9), (c, i) => c.set(['#5f9a4a', '#79a844', '#4f8f56', '#c9963c'][i % 9 === 0 ? 3 : i % 3]));
  return g;
}
