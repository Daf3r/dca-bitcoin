// Los ositos. Cada uno es una sola pieza con huesos: se modela en las medidas del dibujo de la app (100 de alto, los pies en 0)
// y se lleva a escala al ponerlo en su sitio. Todos son blancos; lo que cambia es la ropa.
import * as T from 'three';
import { mate, U } from './materiales.js';
import { AGARRE, gestos } from './gestos.js';
import { mezcla, Modelo, paso, tabla, tope } from './util.js';

const PELO = '#fffaf2', HOCICO = '#fff1e3', NARIZ = '#2a1512', RUBOR = '#f7a68e', OREJA = '#ee9f88', CEJA = '#b98a66', ALMOHADA = '#f0a58c', BLANCO = '#ffffff';
const NAVY = '#1c4d70', NARANJA = '#ff8f2e', ROJO = '#d8432f', ORO = '#ffce5a', CUERO = '#7a4526';
/**
 * Huesos: 0 fijo, 1 cuerpo, 2 cabeza, 3 y 4 brazos (izquierda y derecha de quien mira), 5 y 6 patas, 7 ojos, 8 lo que lleva y se mece,
 * 9 y 10 antebrazos, 11 y 12 manos, 13 y 14 pies, 15 y 16 orejas. Un vértice entre el brazo y el antebrazo lleva los dos: la parte
 * decimal de `hueso` es cuánto obedece al siguiente (`HIJO`), y así el codo se dobla sin quebrarse.
 */
const [FIJO, CUERPO, CABEZA, BRAZO_I, BRAZO_D, PATA_I, PATA_D, OJOS, SUELTO, MANO_I, MANO_D, PIE_I, PIE_D, OREJA_I, OREJA_D] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16];
const HIJO = { [BRAZO_I]: 9, [BRAZO_D]: 10 };

const elipse = (cx, cy, cz, rx, ry, rz) => (x, y) => cz + rz * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2));
const mofle = (y) => 0.05 * Math.exp(-((((y - 71) / 26.5 + 0.38) / 0.3) ** 2));
const caraZ = (x, y) => 27 * Math.sqrt(Math.max(0, 1 - (x / (30 * (1 + mofle(y) * Math.min(1, Math.abs(x) / 30)))) ** 2 - ((y - 71) / 26.5) ** 2)), hocicoZ = elipse(0, 60, 19, 15.5, 11, 14);
const TORSO = [[0, 10.5], [13, 11.5], [20, 16], [23.2, 25], [22, 34], [17.5, 43], [12.5, 49], [0, 54]];
const anchoTorso = tabla([[10.5, 6], [16, 20], [25, 23.2], [34, 22], [43, 17.5], [49, 12.5], [54, 4]]);
const FONDO = 0.88;
const torsoZ = (mas = 0) => (x, y) => FONDO * Math.sqrt(Math.max(0, (anchoTorso(y) + mas) ** 2 - x * x));

/** Un parche pegado a una superficie: entre dos curvas, de x0 a x1. Sirve para bocas, mejillas, bolsillos y bordados. */
function tela(m, xs, arriba, abajo, sup, dz, color, ny = 4) {
  const p = [], ix = [], n = xs.length;
  for (const x of xs) for (let j = 0; j <= ny; j++) {
    const y = mezcla(abajo(x), arriba(x), j / ny);
    p.push(x, y, sup(x, y) + dz);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < ny; j++) {
    const a = i * (ny + 1) + j, b = a + ny + 1;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, color);
}
const reparte = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => mezcla(a, b, 0.5 - 0.5 * Math.cos((Math.PI * i) / n)));
const ovalo = (m, cx, cy, rx, ry, sup, dz, color) => {
  const h = (x) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  tela(m, reparte(cx - rx, cx + rx), (x) => cy + h(x), (x) => cy - h(x), sup, dz, color);
};
const linea = (puntos) => (x) => {
  let i = 0;
  while (i < puntos.length - 2 && x > puntos[i + 1][0]) i++;
  const [a, b] = [puntos[i], puntos[i + 1]];
  return mezcla(a[1], b[1], tope((x - a[0]) / (b[0] - a[0])));
};
/** La montañita de la app, bordada. */
function montanita(m, x, y, k, sup, dz, color, nieve) {
  const t = (l) => l.map(([a, b]) => [x + a * k, y + b * k]), c = t([[-9, -6], [-2, 7], [2, 1], [4.5, 4.5], [10, -6]]);
  tela(m, c.map((q) => q[0]), linea(c), () => y - 6 * k, sup, dz, color, 3);
  if (nieve) {
    const s = t([[-4.5, 2.3], [-2, 7], [0.5, 3.3]]), b = t([[-4.5, 2.3], [-2.7, 3], [-1.2, 1.7], [0.5, 3.3]]);
    tela(m, t([[-4.5, 0], [-2.7, 0], [-2, 0], [-1.2, 0], [0.5, 0]]).map((q) => q[0]), linea(s), linea(b), sup, dz + 0.2, nieve, 2);
  }
}
/** Trazo pegado a una superficie. */
const trazo = (m, l, r, sup, dz, color, o = {}) => m.tubo(l.map(([x, y]) => [x, y, sup(x, y) + dz]), r, color, { n: 6, tramos: l.length * 3, ...o });

function cabeza(m, o) {
  m.hueso = CABEZA;
  // La forma: redonda, con los mofletes un poco más anchos que la frente.
  const g = new T.SphereGeometry(1, 32, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), moflete = 1 + mofle(71 + y * 26.5) * Math.abs(p.getX(i));
    p.setXYZ(i, p.getX(i) * 30 * moflete, 71 + y * 26.5, p.getZ(i) * 27);
  }
  g.computeVertexNormals();
  m.pon(g, PELO);
  for (const l of [-1, 1]) {
    // Mechones de la mejilla.
    if (!o.capucha) for (const [x, y, a, k] of [[26.4, 62.6, 2.15, 1], [23.6, 56, 2.45, 1.02], [19, 50.8, 2.75, 0.85]]) m.torno([[0, -5], [5.4, -1], [5, 2.4], [3, 5.6], [1, 7.6], [0, 8.2]], PELO, { x: x * l, y, z: 2, rz: -a * l, s: k, sz: 1.9 * k, n: 14 });
    const [ox, oy, oz, or, giro] = { arriba: [21, 91, -1, 9.8, 0.35], lado: [30.5, 85.5, -2, 9, 0.75], ala: [24.5, 95, -2, 8.6, 0.4] }[o.orejas ?? 'arriba'];
    m.hueso = l < 0 ? OREJA_I : OREJA_D;
    m.en({ x: ox * l, y: oy, z: oz, rz: -giro * l, ry: 0.12 * l }, () => {
      m.esfera(or, o.capucha ?? PELO, { sz: o.capucha ? 0.74 : 0.62, s: o.capucha ? 1.1 : 1, n: 18 });
      if (!o.capucha) m.sin(() => m.esfera(or * 0.66, OREJA, { z: or * 0.4, y: -0.6, sz: 0.42, n: 14 }));
    });
    m.hueso = CABEZA;
    (m.orejas ??= [])[l < 0 ? 0 : 1] = [ox * 0.82 * l, oy - 5, oz];
    m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR));
    if (o.cejas !== false) m.sin(() => trazo(m, [[6.6 * l, 82.6], [11 * l, 84.9], [15.6 * l, 82.9]], (t) => 0.7 + 0.75 * Math.sin(Math.PI * t), caraZ, 0.3, o.cejas ?? CEJA));
  }
  m.pon(new T.SphereGeometry(1, 22, 14), HOCICO, { y: 60, z: 19, sx: 15.5, sy: 11, sz: 14 });
  m.sin(() => {
    m.pon(new T.SphereGeometry(1, 18, 12), NARIZ, { y: 67.2, z: 30.6, sx: 6.6, sy: 4.7, sz: 4.3 }).pon(new T.SphereGeometry(1, 10, 8), '#a58a86', { x: -1.9, y: 69.7, z: 33.6, sx: 2.1, sy: 1, sz: 0.8, rx: -0.5 });
    const L = NARIZ;
    if (!o.bigote) trazo(m, [[0, 63.4], [0, 60.2]], 0.75, hocicoZ, 0.1, L);
    if (o.boca === 'abierta' || o.boca === 'diente') {
      const w = 6.2, y0 = 59.8, sube = (x) => y0 + 1.5 * (x / w) ** 2, baja = (x) => y0 - 6.8 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + 1.5 * (x / w) ** 2;
      tela(m, reparte(-w, w), sube, baja, hocicoZ, 0.25, '#7c1f22', 5);
      const lw = 3.9;
      tela(m, reparte(-lw, lw, 8), (x) => y0 - 3.6 - 0.35 * x * x * 0.2, (x) => Math.max(baja(x) + 0.5, y0 - 6.2), hocicoZ, 0.45, '#f08a80', 3);
      trazo(m, reparte(-w - 1.4, w + 1.4, 6).map((x) => [x, sube(x)]), 0.72, hocicoZ, 0.2, L);
      if (o.boca === 'diente') tela(m, [-2.2, 0, 2.2], (x) => sube(x) - 0.5, () => y0 - 3.1, hocicoZ, 0.6, '#ffffff', 2);
    } else if (!o.bigote) for (const l of [-1, 1]) trazo(m, [[0, 60.2], [2.1 * l, 57.9], [4.8 * l, 57.6], [6.9 * l, 60]], 0.75, hocicoZ, 0.1, L);
  });
  // Ojos grandes y vivos, en su propio hueso para parpadear.
  for (const l of [-1, 1]) {
    const x = 11.2 * l, y = 73.2, z = caraZ(x, y);
    if (o.ojos === 'felices') {
      m.sin(() => trazo(m, [[x - 4, y - 1.4], [x - 2.2, y + 1.6], [x + 0.1, y + 2.4], [x + 2.4, y + 1.6], [x + 4, y - 1.4]], 0.95, caraZ, 0.4, NARIZ));
      continue;
    }
    m.hueso = OJOS;
    m.sin(() => {
      m.en({ x, y, z: z - 0.3, ry: 0.4 * l, rx: -0.06 }, () => {
        m.pon(new T.SphereGeometry(1, 18, 14), '#24110f', { sx: 4.25, sy: 5.3, sz: 1.9 });
        m.pon(new T.SphereGeometry(1, 10, 8), BLANCO, { x: -1.3, y: 1.9, z: 1.55, sx: 1.55, sy: 1.8, sz: 0.7 }).pon(new T.SphereGeometry(1, 8, 6), '#ffe9dd', { x: 1.4, y: -2.2, z: 1.5, sx: 0.75, sy: 0.85, sz: 0.5 });
      });
      if (o.pestanas) for (const [a, b] of [[3.2, 3.6], [4.3, 1.6]]) m.tubo([[x + a * l, y + b, caraZ(x + a * l, y + b) + 0.4], [x + (a + 1.6) * l, y + b + 0.8, caraZ(x + a * l, y + b) + 0.9], [x + (a + 2.7) * l, y + b + 2.3, caraZ(x + a * l, y + b) + 0.8]], (t) => 0.75 - 0.5 * t, NARIZ, { n: 5, tramos: 5 });
    });
    m.hueso = CABEZA;
  }
  if (o.copete) for (const [x, a, h] of o.copete === 'rizo' ? [[-1.5, -0.75, 9], [1.6, 0.62, 8]] : [[-3, -0.55, 6.5], [0.4, -0.05, 8.5], [3.6, 0.5, 6.2]]) m.torno([[0, -2], [2.5, 0], [2.2, 2.6], [1.1, h * 0.7], [0, h]], PELO, { x, y: 96.6, z: 3, rz: -a, rx: 0.12, n: 10 });
}

const v3 = (a) => new T.Vector3(...a);
/**
 * Una patita: palma, tres dedos y el pulgar, con sus almohadillas. `F` es la muñeca, `Y` hacia dónde van los dedos y `Z` hacia dónde
 * mira la palma; `cierra` va de 0 (abierta) a 1 (el puño alrededor de lo que agarra).
 */
function mano(m, l, F, Y, Z, cierra, gr) {
  const antes = m.m, base = new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z).setPosition(F), k = -l;
  m.m = antes.clone().multiply(base);
  m.hueso = l < 0 ? MANO_I : MANO_D;
  m.esfera(1, PELO, { y: 2.9 * gr, sx: 6.9 * gr, sy: 6.5 * gr, sz: 5.2 * gr, n: 16 });
  const yemas = [];
  const dedo = (a, dx, a1, a2, L1, L2, r) => {
    const b = [a[0] + dx * Math.cos(a1) * L1, a[1] + Math.cos(a1) * L1, a[2] + Math.sin(a1) * L1], c = [b[0] + dx * Math.cos(a2) * L2 * 0.6, b[1] + Math.cos(a2) * L2, b[2] + Math.sin(a2) * L2];
    m.tubo([a, b, c].map((q) => q.map((v) => v * gr)), (u) => r * gr * (1 + 0.1 * Math.sin(Math.PI * u)), PELO, { n: 9, tramos: 5 });
    yemas.push([c, a2]);
  };
  for (const x of [-4.3, 0, 4.3]) dedo([x, 6.4 - Math.abs(x) * 0.28, 0.2], x * 0.05 * (1 - cierra), 0.12 + cierra * 1.15, 0.25 + cierra * 2.25, 3.1 + cierra * 1.3, 2.2 + cierra * 0.7, 2.75);
  m.tubo([[k * 4.6, 0.8, 1], [k * (8.2 - cierra * 1.6), 3 + cierra * 1.6, 2.2 + cierra * 2.2], [k * (9.6 - cierra * 5.6), 5.6 + cierra * 0.6, 3 + cierra * 4]].map((q) => q.map((v) => v * gr)), 2.6 * gr, PELO, { n: 9, tramos: 5 });
  if (cierra < 0.6) m.sin(() => {
    m.esfera(1, ALMOHADA, { y: 2.2 * gr, z: 4.35 * gr, sx: 4 * gr, sy: 3 * gr, sz: 1.3 * gr, n: 14 });
    for (const [c, a] of yemas) m.esfera(1, ALMOHADA, { x: c[0] * gr, y: (c[1] - 0.2 - Math.sin(a) * 2.1) * gr, z: (c[2] + Math.cos(a) * 2.1) * gr, sx: 1.7 * gr, sy: 1.8 * gr, sz: 0.95 * gr, rx: a, n: 10 });
  });
  m.m = antes;
}
/**
 * Un brazo: pelo, manga hasta donde llegue, puño y patita. La postura de reposo sale de `codo` y de una de estas dos: `mano` (la muñeca,
 * con `dedos` y `palma` si hacen falta) o `agarra: { p, eje }`, el punto y la dirección del palo que rodea con el puño.
 */
function brazo(m, l, o = {}) {
  const h = v3([16.5 * l, 43.5, 1]), c = v3(o.codo ?? [25.5 * l, 34, 3.5]), largo = o.largo ?? 0.8, gr = o.grueso ?? 1, cierra = o.cierra ?? (o.agarra ? 1 : 0.22);
  let F = v3(o.mano ?? [24.5 * l, 22.5, 9]), Y, Z = v3(o.palma ?? [-0.95 * l, 0, 0.3]);
  if (o.agarra) {
    const p = v3(o.agarra.p), a = v3(o.agarra.eje).normalize(), d = o.dedos ? v3(o.dedos) : p.clone().sub(c);
    Y = d.addScaledVector(a, -d.dot(a)).normalize();
    const n = new T.Vector3().crossVectors(a, Y);
    Z = n.dot(Z) < 0 ? n.negate() : n;
    F = p.addScaledVector(Y, -4.6 * gr).addScaledVector(Z, -4.8 * gr);
  } else {
    Y = (o.dedos ? v3(o.dedos) : F.clone().sub(c)).normalize();
    Z.addScaledVector(Y, -Z.dot(Y)).normalize();
  }
  const cur = new T.CatmullRomCurve3([h, c, F]), en = (u) => cur.getPointAt(u).toArray(), n0 = m.partes.length;
  m.hueso = l < 0 ? BRAZO_I : BRAZO_D;
  const t0 = o.manga ? largo - 0.12 : 0, piel = (u) => (7.5 - 1.9 * u) * gr;
  m.tubo([en(t0), en(mezcla(t0, 1, 0.33)), en(mezcla(t0, 1, 0.66)), en(1)], (u) => piel(mezcla(t0, 1, u)) - (o.manga ? 0.4 : 0), PELO, { n: 12, tramos: o.manga ? 5 : 12 });
  if (o.manga) {
    const ray = o.rayas, K = ray ? 22 : 16, N = 14, boca = (u) => (u > 0.999 ? -2.2 : u > 1 - 1.5 / K ? 0.9 : 1.1); // la boca de la manga se cierra sobre el pelo
    m.tubo([h.toArray(), en(largo * 0.33), en(largo * 0.66), en(largo)], (u) => (piel(u * largo) + boca(u)) * gr, ray ? (_x, _y, _z, i) => ray[Math.floor((Math.floor(i / (N + 1)) / (K + 1)) * ray.length * (o.vueltas ?? 3)) % ray.length] : o.manga, { n: N, tramos: K, tapas: false }).esfera((piel(0) + 1.1) * gr, ray ? ray[0] : o.manga, { x: h.x, y: h.y, z: h.z, n: 14 });
    if (o.puno) {
      const a = en(largo - 0.13), b = en(Math.min(1, largo + 0.04)), R = piel(largo - 0.05) + 2.3;
      m.tubo([a, en(largo - 0.045), b], (u) => R - 3.6 * Math.abs(u * 2 - 1) ** 7, o.puno, { n: 16, tramos: 8, tapas: false });
    }
  }
  // Reparto entre brazo y antebrazo, según a qué altura del brazo queda cada vértice.
  const inv = m.m.clone().invert(), q = new T.Vector3(), mues = Array.from({ length: 33 }, (_, i) => cur.getPointAt(i / 32)), te = h.distanceTo(c) / (h.distanceTo(c) + c.distanceTo(F)), B = m.hueso;
  for (const g of m.partes.slice(n0)) {
    const w = g.attributes.hueso, pos = g.attributes.position;
    for (let i = 0; i < w.count; i++) {
      q.fromBufferAttribute(pos, i).applyMatrix4(inv);
      let mejor = 1e9, u = 0;
      mues.forEach((s, j) => { const d = s.distanceToSquared(q); if (d < mejor) { mejor = d; u = j / 32; } });
      const e = paso(te - 0.21, te + 0.21, u);
      w.setX(i, e >= 0.995 ? HIJO[B] : B + e);
    }
  }
  mano(m, l, F, Y, Z, cierra, gr);
  const giro = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z));
  (m.brazos ??= [])[l < 0 ? 0 : 1] = { h, c, f: F, giro, fija: o.fija };
}
const DEDOS = [[-5.4, 3.4], [0, 5.6], [5.4, 3.4]];
const almohadillas = (m, k = 1) => {
  m.esfera(1, ALMOHADA, { y: -2.6 * k, z: 4.7 * k, sx: 5.2 * k, sy: 4 * k, sz: 1.5 * k, n: 14 });
  for (const [x, y] of DEDOS) m.esfera(1, ALMOHADA, { x: x * 1.1 * k, y: (y * 1.3 + 1.2) * k, z: 4.2 * k, sx: 2.1 * k, sy: 2.2 * k, sz: 1.3 * k, n: 10 });
};
function patas(m, o) {
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? PATA_I : PATA_D;
    if (o.sentado) {
      // Sentado: las piernas hacia delante y las plantas a la vista.
      m.tubo([[11 * l, 13, 4], [16.5 * l, 10, 12], [19 * l, 9, 18]], (t) => 9 - 0.6 * t, o.pantalon ?? PELO, { n: 12, tramos: 8 });
      m.hueso = l < 0 ? PIE_I : PIE_D;
      m.en({ x: 19.6 * l, y: 9.6, z: 22, rz: -0.22 * l, ry: 0.2 * l, rx: -0.12 }, () => {
        if (!o.bota) {
          m.esfera(1, PELO, { sx: 9.6, sy: 9.6, sz: 5.2, n: 18 });
          for (const [x, y] of DEDOS) m.esfera(1, PELO, { x: x * 1.12, y: y * 1.34 + 1.4, z: 0.8, sx: 3.5, sy: 3.7, sz: 4.2, n: 12 });
          m.sin(() => almohadillas(m, 1));
        } else {
          m.pon(new T.SphereGeometry(1, 18, 12), o.bota, { y: 0.8, z: -1, sx: 9.6, sy: 11, sz: 6.4 }).pon(new T.CylinderGeometry(1, 1, 1, 22), '#4d2a17', { z: 4, rx: Math.PI / 2, sx: 9, sy: 3, sz: 10.4 });
          m.sin(() => {
            m.pon(new T.CylinderGeometry(1, 1, 1, 22), '#d9ae74', { z: 5.2, rx: Math.PI / 2, sx: 7.4, sy: 1.6, sz: 8.8 });
            for (const y of [-4.6, -1.2, 2.2, 5.2]) m.bloque(9.6 - Math.abs(y) * 0.5, 1.35, 1, '#8a5a34', { y, z: 6.1, r: 0.4 });
          });
        }
      });
      continue;
    }
    const x = 9.6 * l;
    m.hueso = l < 0 ? PATA_I : PATA_D;
    m.cil(7.4, 8.2, 15, o.pantalon ?? PELO, { x, y: 13, n: 16 });
    m.hueso = l < 0 ? PIE_I : PIE_D;
    if (o.bota) {
      const H = o.canaMas ?? 5;
      m.cil(7.6, 8.2, 5 + H, o.bota, { x, y: 5.5 + H / 2, n: 16 }).pon(new T.SphereGeometry(1, 18, 12, 0, 6.2832, 0, 1.75), o.bota, { x: x + 0.6 * l, y: 1.8, z: 4.2, sx: 8.7, sy: 7.4, sz: 11.4 }).pon(new T.CylinderGeometry(1, 1, 1, 22), o.suela ?? '#3b2015', { x: x + 0.6 * l, y: 1.1, z: 4.2, sx: 9, sy: 2.2, sz: 11.8 });
      if (o.calcetin) m.cil(8.7, 8.9, 2.6, o.calcetin, { x, y: 9 + H, n: 16 });
    } else {
      m.esfera(1, PELO, { x: x + 0.6 * l, y: 4.4, z: 3.4, sx: 8.4, sy: 5.6, sz: 10.4, n: 16 });
      for (const d of [-1, 0, 1]) m.esfera(1, PELO, { x: x + (0.6 + d * 5) * l, y: 3.5, z: 12.4 - Math.abs(d) * 1.7, sx: 3.1, sy: 3.1, sz: 3.6, n: 11 });
    }
  }
}
/** Una malla abierta: `en(u, v)` da el punto, con u y v de 0 a 1. */
function sabana(nu, nv, en) {
  const p = [], ix = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...en(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, s = q + nv + 1; ix.push(q, q + 1, s, s, q + 1, s + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** El manto de María y de José: una sola tela que cubre la cabeza (con las orejas debajo, `capucha`), baja por los hombros y cae atrás. */
function manto(m, color, filo) {
  // La tela por fuera y por dentro, con su canto: así no se ve hueca de lado.
  const cofia = (u, z, k = 1) => { const A = mezcla(3.14, 2.42, tope((z + 20) / 34)), a = mezcla(-A, A, u), f = Math.sqrt(Math.max(0, 1 - (z / 31.5) ** 2)) * k; return [(36 + 1.6 * tope(Math.abs(a) - 1.3)) * f * Math.sin(a), 71 + 30.2 * f * Math.cos(a) - 2 * tope(Math.abs(a) - 1.5), z]; };
  const orilla = (u) => 13 + 5 * Math.abs(u * 2 - 1) ** 2;
  m.hueso = CABEZA;
  m.pon(sabana(48, 16, (u, v) => cofia(u, mezcla(-31.499, orilla(u), v ** 1.6))), color);
  // La orilla se dobla hacia dentro y queda pegada a la carita.
  m.tubo(Array.from({ length: 27 }, (_, i) => { const q = cofia(i / 26, orilla(i / 26) + 0.6, 0.955); return q; }), 1.7, filo, { n: 8, tramos: 70 });
  m.hueso = CUERPO;
  const an = (u) => mezcla(-2.2, 2.2, u) + Math.PI, capa = (u, v, k = 0) => {
    const a = an(u), r = mezcla(18.5, 30.5, v ** 0.6) + v * 1.5 * Math.sin(u * 40) + k;
    return [Math.sin(a) * r, mezcla(53, 11, v), Math.cos(a) * r * 0.9 - 1];
  };
  m.pon(sabana(44, 10, (u, v) => capa(u, v)), color);
  // El cuello une la capucha con la capa, cruzado por delante.
  m.torno([[20, 39.4], [24.4, 40.4], [26, 44.5], [24.6, 49.5], [20, 53], [13, 54]], color, { sz: 0.94, n: 40 }).torno([[24.2, 39.8], [25.6, 40.4], [25.4, 42], [24, 42]], filo, { sz: 0.94, n: 40 });
  for (const u of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => capa(u, i / 8)), 1.5, filo, { n: 7, tramos: 18 });
  m.tubo(Array.from({ length: 45 }, (_, i) => capa(i / 44, 1)), 1.4, filo, { n: 7, tramos: 90 });
}
const falda = (m, color, o = {}) => {
  const y0 = o.y ?? 7, r = o.r ?? 29, c = o.capas;
  m.torno([[0, y0 + 1.5], [r - 1, y0], [r, y0 + 1.4], [r - 2.4, y0 + 8], [Math.max(r - 6, 25), y0 + 17], [23.4, 33], [21, 36]], color, { sz: 0.9, n: 36 });
  for (const [y, alto, tinte] of c ?? []) {
    const en = tabla([[y0, r], [y0 + 8, r - 2.4], [y0 + 17, Math.max(r - 6, 25)], [33, 23.4]]);
    m.torno([[en(y) + 0.1, y], [en(y) + 0.75, y + alto * 0.5], [en(y + alto) + 0.1, y + alto]], tinte, { sz: 0.9, n: 36 });
  }
};
/** Camisa o chaqueta sobre el torso, de `y0` hasta el cuello. */
function prenda(m, color, y0 = 15, o = {}) {
  const l = [[0, y0 + 1], [anchoTorso(y0) + 1.2, y0 - 0.4], [anchoTorso(y0) + 2.1, y0 + 1]];
  for (const y of [20, 25, 30, 35, 40, 44, 48]) if (y > y0 + 2) l.push([anchoTorso(y) + 1.7, y]);
  l.push([10.5, 51.5], [0, 53]);
  m.torno(l, color, { sz: FONDO + 0.02, n: 34 });
  if (o.borde) m.torno([[anchoTorso(y0) + 1.4, y0 - 0.8], [anchoTorso(y0) + 3, y0 + 0.4], [anchoTorso(y0 + 3) + 2.7, y0 + 3], [anchoTorso(y0 + 3.4) + 1.4, y0 + 3.4]], o.borde, { sz: FONDO + 0.02, n: 30 });
}
const enTorso = (mas) => (x, y) => (FONDO + 0.02) * Math.sqrt(Math.max(0, (anchoTorso(y) + 1.7 + (mas ?? 0)) ** 2 - x * x));
const boton = (m, x, y, r, c, mas) => m.esfera(1, c, { x, y, z: enTorso(mas)(x, y) + 0.2, sx: r, sy: r, sz: r * 0.5, n: 10 });
function bufanda(m, color = ROJO) {
  m.torno([[13, 45.5], [18, 47], [18.6, 49], [16, 51.4], [12, 52.5]], color, { sz: 0.95, n: 26 });
}
/** Un ala de sombrero cuya caída cambia con el ángulo. `a` = 0 mira al frente. */
function ala(m, color, { r0, r1, alza = () => 0, grueso = 1.5, sz = 0.95, y = 0, n = 44 }) {
  const g = new T.LatheGeometry([[r0, -grueso / 2], [(r0 + r1) / 2, -grueso / 2], [r1 - 1, -grueso / 2], [r1, 0], [r1 - 1, grueso / 2], [(r0 + r1) / 2, grueso / 2], [r0, grueso / 2]].map(([a, b]) => new T.Vector2(a, b)), n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
    p.setY(i, p.getY(i) + alza(Math.atan2(x, z), tope((r - r0) / (r1 - r0))));
  }
  g.computeVertexNormals();
  m.pon(g, color, { y, sz });
}
/** La visera de una gorra: solo por delante, más larga al centro. */
function visera(m, color, y, r, largo, sz = 0.92, canto) {
  const N = 26, M = 5, pos = [], ix = [];
  for (const cara of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const u = (i / N) * 2 - 1, a = u * 1.28, v = j / M, R = r - 1 + v * (largo * Math.cos(u * 1.5) ** 0.55 + 1);
    pos.push(Math.sin(a) * R, y - v * v * 3.4 - Math.abs(u) ** 3 * 0.6 + cara * (0.95 - 0.55 * v), Math.cos(a) * R * sz);
  }
  const K = (N + 1) * (M + 1);
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = c * K + i * (M + 1) + j, b = a + M + 1;
    ix.push(...(c ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1]));
  }
  for (let i = 0; i < N; i++) {
    const a = i * (M + 1) + M, b = a + M + 1;
    ix.push(a, a + K, b, b, a + K, b + K);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, color);
  if (canto) m.tubo(Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1, a = u * 1.28, R = r + largo * Math.cos(u * 1.5) ** 0.55; return [Math.sin(a) * R, y - 3.4 - Math.abs(u) ** 3 * 0.6, Math.cos(a) * R * sz]; }), 0.8, canto, { n: 6, tramos: 30 });
}
const gorra = (m, { copa, banda, vis, y = 82.5, alto = 27, filo }) => {
  m.hueso = CABEZA;
  m.en({ y, z: -0.6, rx: -0.07 }, () => {
    const k = alto / 27;
    m.torno([[26, -1], [28.2, 0], [28.4, 6], [28.2, 11 * k], [27.3, 15 * k], [25.6, 18.4 * k], [23, 21.4 * k], [19.4, 23.9 * k], [15, 25.6 * k], [10, 26.6 * k], [5, 27 * k], [0, 27.1 * k]], copa, { sz: 0.92, n: 34 });
    m.torno([[28, -0.8], [29.3, 0], [29.4, 5], [28.2, 5.8]], banda, { sz: 0.92, n: 34 });
    if (filo) m.torno([[29, 5], [29.8, 5.6], [29, 6.4]], filo, { sz: 0.92, n: 34 });
    visera(m, vis, 0.6, 28.6, 12.5, 0.92);
    m.esfera(2.4, banda, { y: 27 * k, sy: 0.7, n: 12 });
  });
};

const libro = (m, x, y, z, ry) => m.en({ x, y, z, ry, rx: -0.35 }, () => {
  for (const l of [-1, 1]) m.bloque(12, 15.5, 1.3, ROJO, { x: 5.9 * l, rz: 0.03 * l, ry: -0.3 * l, r: 0.5 }).bloque(10.8, 14, 1.5, '#fff8e6', { x: 5.6 * l, z: 1, ry: -0.3 * l, r: 0.5 });
});

/** Cada vecino: qué se pone y qué lleva. */
const VESTIR = {
  guia(m) {
    base(m, { sentado: true, bota: '#6f3f24', pantalon: '#b98b54', copete: true, brazos: [-1, 1].map((l) => ({ manga: NAVY, puno: NARANJA, codo: [26 * l, 33, 5], mano: [22 * l, 23.5, 14], dedos: [-0.35 * l, -0.42, 0.84], palma: [0, -1, -0.3], cierra: 0.34 })) }, () => {
      m.esfera(1, '#b98b54', { y: 16, z: 1, sx: 24, sy: 10, sz: 20, n: 22 });
      prenda(m, NAVY, 19, { borde: NARANJA });
      trazo(m, [[-9, 50], [0, 43], [9, 35], [17, 25]], 3.1, enTorso(), -0.4, ROJO, { n: 8 });
      m.sin(() => montanita(m, -8.5, 32, 0.78, enTorso(), 0.45, NARANJA, '#ffe9c8'));
      m.torno([[12, 47.5], [16.8, 48.5], [16.6, 50.6], [12, 52]], '#153a56', { sz: 0.95, n: 24 });
    });
  },
  camisita(m) {
    base(m, { sentado: true, boca: 'abierta', brazos: [-1, 1].map((l) => ({ manga: '#79c4e8', puno: BLANCO, largo: 0.72, codo: [26 * l, 33, 5], mano: [20 * l, 24, 15], dedos: [-0.6 * l, -0.3, 0.7], palma: [0, -0.9, -0.4], cierra: 0.3 })) }, () => {
      prenda(m, '#79c4e8', 21, { borde: '#5fb0d8' });
      m.sin(() => {
        tela(m, [-7, -3.5, 0, 3.5, 7], () => 35.5, (x) => 25 + 0.03 * x * x, enTorso(), 0.45, BLANCO);
        montanita(m, 0, 30, 0.5, enTorso(), 0.8, NARANJA);
        boton(m, 0, 44.6, 1.3, '#2f7fae');
        boton(m, 0, 39.8, 1.3, '#2f7fae');
      });
      for (const l of [-1, 1]) m.torno([[0, -1.3], [4.4, -0.6], [4.4, 0.6], [0, 1.3]], BLANCO, { x: 5 * l, y: 49.4, z: 13.6, rx: 1.15, rz: 0.5 * l, sz: 0.62, n: 12 });
    });
  },
  chiquitin(m) {
    base(m, { sentado: true, boca: 'diente', copete: 'rizo', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ codo: [25.5 * l, 33, 5], mano: [18 * l, 25, 15.5], dedos: [-0.72 * l, -0.2, 0.62], palma: [0, -0.8, -0.5], cierra: 0.3 })) }, () => m.sin(() => {
      ovalo(m, 0, 29, 12.5, 12.5, torsoZ(), 0.4, '#fff0e2');
      ovalo(m, 0, 24.5, 1.3, 1.5, torsoZ(), 0.7, '#e9bfa6');
    }));
  },
  tu(m) {
    m.hueso = FIJO;
    m.cil(24.5, 25.5, 6.4, NARANJA, { y: -4.2, z: 2, n: 56 }).torno([[23.2, -1], [26.4, -1.4], [26.6, 0.2], [25.6, 1], [23.4, 0.8]], BLANCO, { z: 2, n: 56 }).cil(23.6, 23.6, 1.4, NARANJA, { y: -0.5, z: 2, n: 56 });
    base(m, { orejas: 'lado', cejas: false, pantalon: '#28375a', bota: '#8a4a24', calcetin: ROJO, canaMas: 6, brazos: [{ manga: NAVY, puno: '#e9eef2' }, { manga: NAVY, puno: '#e9eef2', codo: [26.5, 34, 6], agarra: { p: [28.2, 32.6, 18.6], eje: [13.1, 64, 8] }, fija: true }] }, () => {
      prenda(m, NAVY, 16.5);
      m.torno([[24.4, 21], [25.9, 21.6], [25.6, 25.4], [24, 26]], CUERO, { sz: FONDO + 0.02, n: 30 });
      m.bloque(7.6, 7, 2, ORO, { y: 23.5, z: enTorso()(0, 23.5) + 1.2, r: 0.8 });
      bufanda(m);
      m.sin(() => tela(m, [-10, -6, 0, 6, 10], () => 48, linea([[-10, 47], [0, 31], [10, 47]]), enTorso(), 0.9, ROJO));
      m.esfera(2.3, ORO, { y: 46.6, z: 17.6, n: 12 });
      for (const l of [-1, 1]) trazo(m, [[12.5 * l, 47], [15.5 * l, 38], [17 * l, 29]], 1.7, enTorso(), 0, '#c4622a');
      // La mochila, por detrás, con su saco enrollado.
      m.bloque(44, 40, 18, '#e8812f', { x: -11, y: 32, z: -25, r: 5 }).bloque(30, 16, 5, '#f4964a', { x: -10, y: 25, z: -35.5, r: 2 }).cil(6.4, 6.4, 46, '#8fae5a', { x: -11, y: 56, z: -24, rz: Math.PI / 2, n: 16 });
      for (const x of [-24, 2]) m.torno([[6.5, -1.3], [7.3, 0], [6.5, 1.3]], CUERO, { x, y: 56, z: -24, rz: Math.PI / 2, n: 16 });
      for (const [y, z] of [[44, -25], [38, -20.6], [38, -29.4]]) m.cil(3.3, 3.3, 1.2, '#4fb0dd', { x: -33, y, z, rz: Math.PI / 2, n: 6 });
    });
    gorra(m, { copa: '#1f5a86', banda: ROJO, vis: '#174769' });
    m.en({ y: 97, z: 24.5, rx: -0.36 }, () => m.bloque(9, 9, 1.6, NARANJA, { rz: Math.PI / 4, r: 0.6 }).bloque(5, 5, 2, '#ffd9a0', { rz: Math.PI / 4, r: 0.4 }));
    m.hueso = FIJO;
    m.tubo([[21.5, 0, 14.5], [28, 32, 18.5], [34.6, 64, 22.5]], 1.8, '#8a5230', { n: 10, tramos: 6 }).esfera(4.6, '#6f3f20', { x: 35.2, y: 67, z: 22.9, sy: 1.12, n: 14 }).tubo([[33.6, 57, 24], [36.6, 56, 25], [38, 51, 24.6], [37.4, 46, 24]], (t) => 1.3 - 0.5 * t, NARANJA, { n: 6, tramos: 8 });
  },
  panadera(m) {
    base(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', pantalon: '#28375a', bota: '#7a3b26', brazos: [-1, 1].map((l) => ({ manga: '#178489', largo: 0.45, codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
      prenda(m, '#178489', 15);
      tela(m, reparte(-17, 17, 10), (x) => (Math.abs(x) < 10 ? 46 : 38), () => 14, enTorso(), 1, '#fff6e6');
      m.hueso = SUELTO; // la canasta se mueve con las dos manos
      m.torno([[12, 23], [18, 24], [21, 33], [21.8, 34], [20, 34.4], [0, 32]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 5) + Math.floor(y / 3.2)) % 2 ? '#c98a45' : '#a86a2f'), { y: -8, z: 23, sz: 0.62, n: 40 });
      for (const [x, a] of [[-10, 0.3], [-3, 0.08], [4, -0.1], [11, -0.32]]) m.esfera(1, ['#c97b35', '#f0b566'], { x, y: 31, z: 22, sx: 3.9, sy: 12.5, sz: 3.9, rz: a, n: 14 });
      m.hueso = CUERPO;
    });
    m.hueso = CABEZA;
    m.en({ y: 82, z: -0.5, rx: -0.06 }, () => {
      m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        m.esfera(13.5, '#fffdf8', { x: Math.sin(a) * 19, y: 19.5, z: Math.cos(a) * 17, sy: 0.92, n: 16 });
      }
      m.esfera(1, '#fffdf8', { y: 22, sx: 24, sy: 14, sz: 21, n: 20 });
    });
  },
  abuela(m) {
    base(m, { pestanas: true, cejas: false, bota: '#5a2a35', brazos: [{ manga: '#8f2f4b', codo: [-25, 32, 8], mano: [-14, 33, 20.5], dedos: [0.94, 0.3, 0.12], palma: [0.1, 0, -1], cierra: 0.3 }, { manga: '#8f2f4b', codo: [27, 34, 6], agarra: { p: [36, 33.6, 20], eje: [1, 0.08, 0] }, dedos: [0, -0.25, 1], palma: [0, -1, 0], fija: true }] }, () => {
      prenda(m, '#b04263', 24);
      falda(m, '#2d3163', { r: 27, capas: [[9, 1.8, '#e06a86'], [14, 1.5, ORO], [21, 1.3, ORO]] });
      tela(m, reparte(-19, 19, 12), () => 47, linea([[-19, 40], [0, 24], [19, 40]]), enTorso(), 1.6, '#c74f6e');
      m.torno([[13, 44], [20.5, 43.5], [20.8, 46.5], [16, 51], [12, 52]], '#9e3655', { sz: 0.95, n: 26 });
    });
    m.hueso = CABEZA;
    for (const l of [-1, 1]) m.esfera(1, '#b9b2c2', { x: 13.5 * l, y: 87.5, z: 0.5, sx: 18.5, sy: 12.6, sz: 26, rz: -0.42 * l, n: 22 }).esfera(1, '#a8a0b3', { x: 28.6 * l, y: 72, z: 2, sx: 4.6, sy: 13, sz: 10.5, rz: 0.14 * l, n: 14 });
    m.esfera(9.5, '#c4bdcd', { y: 103, z: -3, sy: 0.9, n: 18 }).torno([[8.8, -1.4], [10.4, 0], [8.8, 1.4]], '#9c94a8', { y: 98.5, z: -3, n: 20 });
    m.cil(0.8, 0.8, 30, ROJO, { x: 0, y: 103.5, z: -2, rz: 1.1, n: 6 }).esfera(2.4, ORO, { x: -14, y: 110.4, z: -2, n: 10 });
    lentes(m, '#8a4a2a', 6.2);
    m.hueso = FIJO;
    m.tubo([[30.5, 1, 20], [30.5, 16, 20], [30.5, 29, 20], [32.4, 33.4, 20], [38.6, 33.8, 20], [41.2, 30.4, 20]], 1.7, '#7a4322', { n: 8, tramos: 24 });
  },
  pescador(m) {
    const R = { rayas: ['#f4f1e6', '#2f6f9a'], vueltas: 3, manga: '#f4f1e6' };
    base(m, { orejas: 'ala', cejas: '#a9a2b4', pantalon: '#e9ad33', bota: '#2f7a5c', suela: '#1f5540', canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-27, 33, 4], mano: [-20.5, 25, 13.5], dedos: [0.75, -0.55, 0.36], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...R, codo: [27, 34, 6], agarra: { p: [23.8, 28.8, 20.6], eje: [4, 11, 10] }, dedos: [-0.35, -0.5, 0.6] }] }, () => {
      prenda(m, '#f4f1e6', 30);
      prenda(m, '#efb63c', 13);
      m.esfera(1, '#efb63c', { y: 15, sx: 21, sy: 7, sz: 18, n: 20 });
      m.sin(() => tela(m, reparte(-8, 8, 6), () => 28, (x) => 18 + 0.03 * x * x, enTorso(), 0.7, '#d99a26'));
    });
    m.hueso = CABEZA;
    // La barba, en mechones, y el bigote encima.
    for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
    bigote(m, '#e2dce6', 0.9);
    sombrero(m, { ala: '#e3b355', copa: '#edc56e', cinta: '#3f8a63', r1: 43, alto: 19, alza: (a, v) => -v * v * 2.2 + Math.sin(a * 3) * 0.8 * v });
  },
  globero(m) {
    base(m, { orejas: 'ala', bigote: true, pantalon: '#1c7280', bota: '#7a3b26', brazos: [{ manga: '#fff6e6', puno: ROJO }, { manga: '#fff6e6', puno: ROJO, codo: [28, 38, 5], agarra: { p: [33, 52, 14], eje: [0.15, 1, 0.05] }, dedos: [0.2, 0.5, 1] }] }, () => {
      prenda(m, '#fff6e6', 15);
      for (const l of [-1, 1]) tela(m, reparte(5 * l < 0 ? -20.5 : 5, 5 * l < 0 ? -5 : 20.5, 8), (x) => 49 - Math.abs(x) * 0.36, () => 16, enTorso(), 1, '#e0503a', 7);
      m.en({ ry: Math.PI }, () => tela(m, reparte(-21.5, 21.5, 16), (x) => 49 - Math.abs(x) * 0.36, () => 16, enTorso(), 1, '#e0503a', 7)); // la espalda del chaleco
      for (const y of [22, 29, 36]) boton(m, 0, y, 1.3, ORO, 0.3);
      m.esfera(1, '#1d2b45', { x: -4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 }).esfera(1, '#1d2b45', { x: 4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 });
    });
    bigote(m, '#7a4526', 1);
    m.hueso = CABEZA;
    m.en({ y: 85.5, z: -1, rx: -0.08 }, () => {
      ala(m, '#efc968', { r0: 14, r1: 39, sz: 0.93, grueso: 2.4 });
      m.torno([[20.8, 0], [21.6, 1], [21.6, 15.5], [20.4, 16.8], [0, 17.2]], '#f3d57f', { sz: 0.93, n: 34 }).torno([[21.7, 1.4], [22.6, 2], [22.6, 8.4], [21.7, 9]], '#177a80', { sz: 0.93, n: 34 });
    });
    m.hueso = SUELTO;
    const GL = [[27, 125, 0, '#2f8fd0', 1.04], [52, 129, -4, '#f2a32c', 1.04], [40, 108, 15, '#f58aa2', 1.08], [66, 107, 6, '#1f9f86', 1], [54, 92, 19, '#e4442f', 0.96]];
    for (const [x, y, z, c, k] of GL) {
      m.torno([[0, -17], [2.2, -15.6], [5.4, -12.6], [8.6, -8.4], [11.2, -3.4], [12.6, 1.4], [12.8, 5], [12, 8.6], [10.2, 11.6], [7.4, 14], [3.9, 15.5], [0, 16]], c, { x, y, z, s: k, n: 30 }).cil(2.6, 0.7, 2.6, c, { x, y: y - 17.6 * k, z, n: 10 });
      m.sin(() => {
        m.esfera(1, '#ffffff', { x: x - 6.4 * k, y: y + 7 * k, z: z + 8.2 * k, sx: 1.6, sy: 3.4, sz: 1, rz: -0.5, n: 10 });
        m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 18, 0.55), mezcla(14, z, 0.5)], [x, y - 18 * k, z]], 0.42, '#5a3320', { n: 5, tramos: 10 });
      });
    }
  },
  maestra(m) {
    base(m, { pestanas: true, bota: '#7a2f36', copete: true, brazos: [-1, 1].map((l) => ({ manga: '#f2a32c', puno: '#fff1d8', codo: [27 * l, 31, 7], mano: [15.5 * l, 22.5, 19.5], dedos: [-0.42 * l, 0.88, 0.2], palma: [0, 0.1, 1], cierra: 0.2 })) }, () => {
      prenda(m, '#f2a32c', 26);
      falda(m, '#f2a32c', { r: 30, capas: [[9, 2, ROJO], [12.4, 1.6, '#fff1d8'], [29.5, 2.4, ROJO]] });
      m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], '#fff1d8', { sz: 0.95, n: 26 });
      m.sin(() => [-9, -3, 3, 9].forEach((x, i) => m.esfera(1.7, ['#2f8fd0', ROJO][i % 2], { x, y: 46, z: enTorso()(x, 46) + 1.4, n: 8 })));
      m.hueso = SUELTO; // lo guarda cuando toca otra cosa
      libro(m, 0, 33, 26.5, 0);
    });
    lentes(m, '#6b3a24', 7);
    m.hueso = CABEZA;
    m.en({ x: -19, y: 92, z: 13, rz: 0.35, ry: -0.5, rx: -0.4 }, () => {
      for (let i = 0; i < 6; i++) m.esfera(1, '#f0574a', { x: Math.cos(i * 1.047) * 6, y: Math.sin(i * 1.047) * 6, sx: 4.4, sy: 4.4, sz: 2, n: 12 });
      m.esfera(3.1, ORO, { z: 1.8, sz: 0.7, n: 12 }).esfera(1, '#2f8a5a', { x: 9.5, y: -6, z: -0.8, sx: 6, sy: 2.7, sz: 1, rz: -0.5, n: 10 });
    });
  },
  musico(m) {
    base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: '#232b52', bota: '#2a1a22', brazos: [{ manga: '#2a3263', puno: ORO, codo: [-29, 32, 12], mano: [-11, 31, 31.5], dedos: [0.86, -0.5, -0.06], palma: [0, -0.1, -1], cierra: 0.4 }, { manga: '#2a3263', puno: ORO, codo: [29, 32, 6], agarra: { p: [28.5, 37, 25.4], eje: [0.932, 0.362, 0.02] }, dedos: [0, 0, 1], palma: [-0.3, 1, 0] }] }, () => {
      prenda(m, '#fff6e6', 17);
      for (const l of [-1, 1]) tela(m, reparte(l < 0 ? -21.5 : 6, l < 0 ? -6 : 21.5, 8), (x) => 49 - Math.abs(x) * 0.36, () => 20, enTorso(), 1, '#2a3263', 6);
      m.en({ ry: Math.PI }, () => tela(m, reparte(-22.5, 22.5, 16), (x) => 49 - Math.abs(x) * 0.36, () => 20, enTorso(), 1, '#2a3263', 6));
      m.torno([[21.6, 15.5], [24.8, 16], [25.6, 20.4], [24, 21]], '#c4392e', { sz: FONDO + 0.02, n: 30 });
      bufanda(m);
      // La guitarra, delante del cuerpo.
      m.en({ x: -4, y: 24.5, z: 24, rz: -1.2, rx: -0.12 }, () => {
        const f = new T.Shape();
        f.moveTo(0, -17).bezierCurveTo(13, -17, 16, -5, 9.5, 1).bezierCurveTo(7, 4, 13, 9, 9, 14).bezierCurveTo(5, 18.5, -5, 18.5, -9, 14).bezierCurveTo(-13, 9, -7, 4, -9.5, 1).bezierCurveTo(-16, -5, -13, -17, 0, -17);
        m.placa(f, 4.5, '#d9822f', { z: -2.5, bisel: 0.9, curva: 10 });
        m.sin(() => m.cil(4, 4, 0.6, '#3a1c14', { y: 5, z: 3.1, rx: Math.PI / 2, n: 18 }).bloque(10, 1.8, 1, '#6b3a20', { y: -9, z: 3.2, r: 0.3 }));
        m.bloque(4, 34, 2.4, '#6b3a20', { y: 31, z: 1.8, r: 0.6 }).bloque(7, 9.5, 2.2, '#4a2415', { y: 51, z: 1.4, r: 0.8 });
        m.sin(() => [-1, 0, 1].forEach((x) => m.cil(0.28, 0.28, 56, '#fff1cf', { x: x * 1.1, y: 19, z: 3.6, n: 4 })));
        for (const l of [-1, 1]) for (const y of [48.5, 51.5, 54.3]) m.esfera(1.3, ORO, { x: 4.7 * l, y, z: 1.4, n: 8 });
      });
    });
    bigote(m, '#4a2618', 1.1);
    sombrero(m, { ala: '#6a2440', copa: '#7d2c4c', cinta: ORO, r1: 52, alto: 27, punta: 0.72, alza: (a, v) => v * v * (3 + 9 * Math.sin(a) ** 2) });
    m.hueso = CABEZA;
    m.sin(() => {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * 6.283;
        m.esfera(0.95, ORO, { x: Math.sin(a) * 50, y: 85.8 + 3 + 9 * Math.sin(a) ** 2, z: -1 + Math.cos(a) * 47, n: 6 });
      }
      m.en({ y: 105, z: 17.6, rx: -0.2 }, () => m.torno([[0, -0.7], [4, 0], [0, 0.7]], ORO, { rx: Math.PI / 2, n: 4 }));
    });
  },
  osezna(m) {
    base(m, { pestanas: true, bota: '#b03a5a', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: '#f389ab', largo: 0.4, codo: [26 * l, 33, 2], mano: [27.5 * l, 21.5, 6.5], dedos: [0.35 * l, -0.8, 0.45], palma: [-0.6 * l, -0.4, 0.2], cierra: 0.3 })) }, () => {
      prenda(m, '#f389ab', 26);
      falda(m, '#f389ab', { r: 28, capas: [[8.4, 1.8, '#fff1f4'], [31, 2, '#fff1f4']] });
      m.sin(() => [[-10, 19], [0, 17], [10, 19], [-5, 25], [5, 25]].forEach(([x, y]) => m.esfera(1.3, '#fff1f4', { x, y, z: 0.9 * Math.sqrt(Math.max(0, (30 - (y - 7) * 0.42) ** 2 - x * x)), n: 8 })));
    });
    m.hueso = CABEZA;
    m.en({ x: -13, y: 97, z: 8, rz: 0.32, rx: -0.2, s: 1.15 }, () => {
      for (const l of [-1, 1]) m.esfera(1, '#f0608c', { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, '#d8436f', { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 });
      m.esfera(3.4, ORO, { z: 2.4, n: 12 });
    });
  },
  osezno(m) {
    const R = { rayas: ['#fff6e6', '#e0503a'], vueltas: 3, manga: '#fff6e6', largo: 0.62 };
    base(m, { boca: 'diente', copete: true, pantalon: '#178489', bota: '#e0503a', suela: '#fff1d8', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [31, 43, 19], eje: [0, 1, 0] } }] }, () => {
      prenda(m, (_x, y) => (Math.floor(y / 4) % 2 ? '#e0503a' : '#fff6e6'), 28);
      prenda(m, '#178489', 12);
      for (const l of [-1, 1]) trazo(m, [[8 * l, 36], [10 * l, 43], [10.5 * l, 49]], 2.1, enTorso(), 0.6, '#178489');
      tela(m, reparte(-10, 10, 8), () => 39, () => 26, enTorso(), 1, '#178489');
      m.sin(() => [-8, 8].forEach((x) => boton(m, x, 37, 1.6, ORO, 1)));
    });
    // El rehilete: el palo en la mano y las aspas que giran.
    m.hueso = MANO_D;
    m.cil(1.05, 1.05, 40, '#fff1d8', { x: 31, y: 54, z: 19, n: 7 });
    m.hueso = SUELTO;
    for (let i = 0; i < 8; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * Math.PI) / 4 }, () => m.pon(new T.ConeGeometry(3.6, 13, 4, 1), [ROJO, ORO, '#2f8fd0', '#f7f1e3'][i % 4], { y: 7.4, sz: 0.36 }));
    m.esfera(2.2, ORO, { x: 31, y: 74, z: 22.4, n: 10 });
  },
  /** La osezna, vestida de María para la posada: su traje completo, no algo puesto encima del vestido. */
  maria(m) {
    const T1 = '#f6b6c4', M1 = '#5f9be6';
    base(m, { capucha: M1, pestanas: true, bota: '#b98a5a', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: T1, puno: '#fff4e6', largo: 0.82, codo: [26 * l, 33, 5], mano: [24 * l, 23, 12], cierra: 0.3 })) }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 27.5, y: 6, capas: [[7.2, 1.8, '#fff4e6']] });
      m.torno([[23.4, 29.6], [24.9, 30.2], [24.9, 32.4], [23.2, 33]], M1, { sz: 0.92, n: 34 }).tubo([[4, 31, 22.4], [5.4, 24, 24.6], [4.6, 17, 26]], (t) => 1.7 - 0.5 * t, M1, { n: 7, tramos: 8 });
      manto(m, M1, '#fff8ec');
    });
  },
  /** El osezno, de José: túnica, manto con su cordón y el bastón. */
  jose(m) {
    const T1 = '#a9743f', M1 = '#ecd9b4', C1 = '#7a4a28';
    base(m, { capucha: M1, boca: 'diente', bota: '#8a5a34', cejas: '#d2ab8c', brazos: [{ manga: T1, puno: M1, largo: 0.82, codo: [-26, 33, 5], mano: [-24, 23, 12] }, { manga: T1, puno: M1, largo: 0.82, codo: [28, 33, 6], agarra: { p: [35, 38, 17], eje: [0.03, 1, 0] }, fija: true }] }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 27.5, y: 6, capas: [[7.2, 2, M1]] });
      m.torno([[23.4, 29.8], [24.7, 30.3], [24.7, 32], [23.2, 32.6]], C1, { sz: 0.92, n: 34 }).tubo([[-5, 31, 22.2], [-6.6, 24, 24.4], [-5.6, 17.5, 25.8]], 1.1, C1, { n: 6, tramos: 8 });
      manto(m, M1, T1);
    });
    // El cordón que sujeta el manto a la frente.
    m.hueso = CABEZA;
    m.tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832; return [Math.sin(a) * 30.6, 88.5 - 1.2 * Math.cos(a), Math.cos(a) * 23.9 - 3]; }), 1.8, C1, { n: 8, tramos: 70 });
    m.hueso = MANO_D;
    m.tubo([[34.2, 1, 17], [35, 38, 17], [35.8, 70, 16.6], [37, 86, 16]], (t) => 1.5 + 0.5 * t, '#7d4d2a', { n: 8, tramos: 14 }).esfera(3, '#8f5a32', { x: 37.2, y: 87, z: 16, sy: 0.9, n: 10 });
  },
  cartero(m) {
    base(m, { orejas: 'lado', cejas: false, pantalon: '#27406f', bota: '#33221f', brazos: [{ manga: '#3f78c4', puno: ORO }, { manga: '#3f78c4', puno: ORO, codo: [28, 32, 8], mano: [25, 28, 21], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], cierra: 0.12 }] }, () => {
      prenda(m, '#3f78c4', 15);
      m.torno([[24, 18.5], [25.6, 19], [25.6, 22.4], [24, 23]], '#26355a', { sz: FONDO + 0.02, n: 30 });
      m.sin(() => [30, 36, 42].forEach((y) => boton(m, 0, y, 1.5, ORO)));
      trazo(m, [[-11, 48], [0, 38], [10, 29], [17, 21]], 1.9, enTorso(), 0.2, CUERO);
      m.bloque(8, 18, 20, '#a5622f', { x: 27.5, y: 15, z: 1, r: 2 }).bloque(8.8, 9, 21, '#8a4e24', { x: 27.6, y: 20.5, z: 1, r: 2 });
      m.torno([[13, 45], [18.2, 46], [17.6, 49], [12, 52]], '#2d5fa6', { sz: 0.95, n: 24 });
    });
    gorra(m, { copa: '#4a8ad4', banda: '#26406f', vis: '#1f3058', filo: ORO, alto: 24 });
    m.en({ y: 95.5, z: 25.6, rx: -0.3 }, () => m.bloque(11, 7.6, 1.4, '#ffe9b0', { r: 0.6 }).sin(() => m.tubo([[-4.6, 2.9, 1], [0, -0.6, 1], [4.6, 2.9, 1]], 0.5, '#b5742a', { n: 5, tramos: 8 })));
    m.hueso = SUELTO;
    m.en({ x: 22.5, y: 37.4, z: 27.4, rx: -0.2, ry: -0.2, rz: -0.12 }, () => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, ROJO, { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 })));
  },
  /** El de la barra de abajo: asomado al borde, con su farol. Sale solo en su retrato (retratos.mjs), no en el valle. */
  farolero(m) {
    base(m, { boca: 'abierta', copete: true, bota: '#6f3f24', brazos: [{ codo: [-30, 36, 12], mano: [-22, 41.5, 23.5], dedos: [-0.08, -0.72, 0.68], palma: [0, -0.65, -0.75], cierra: 0.4 }, { codo: [30, 42, 8], agarra: { p: [40, 60, 19], eje: [0.95, 0, -0.3] }, dedos: [0.1, 0.1, 1], palma: [0, -1, 0.1] }] }, () => {
      bufanda(m);
      m.sin(() => tela(m, [-10, -6, 0, 6, 10], () => 48, linea([[-10, 47], [0, 33], [10, 47]]), torsoZ(), 1.6, ROJO));
    });
    m.hueso = SUELTO;
    const H = '#3a2a2a', x = 40, z = 19;
    m.tubo([[x - 5.4, 54.6, z], [x - 4, 59, z], [x, 61, z], [x + 4, 59, z], [x + 5.4, 54.6, z]], 1, H, { n: 7, tramos: 14 });
    m.torno([[0, 57.4], [2.2, 57], [3, 55.4], [8.6, 52.6], [8.8, 51.4], [0, 51.4]], H, { x, z, n: 20 }).cil(5.9, 5.9, 12, ['#ffb648', '#fff0b8'], { x, y: 45.4, z, n: 20 }).torno([[0, 40], [8.6, 40], [8.8, 38.6], [7.6, 37.6], [0, 37.6]], H, { x, z, n: 20 });
    for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.5708; m.cil(0.75, 0.75, 12, H, { x: x + Math.sin(a) * 6.7, y: 45.4, z: z + Math.cos(a) * 6.7, n: 6 }); }
  },
};
function lentes(m, color, r) {
  m.hueso = CABEZA;
  m.sin(() => {
    for (const l of [-1, 1]) {
      m.pon(new T.TorusGeometry(r, 0.85, 8, 26), color, { x: 11 * l, y: 72.4, z: 28.6, ry: 0.24 * l });
      m.tubo([[(11 + r) * l, 73, 27.2], [26 * l, 75, 18], [29.5 * l, 76.5, 4]], 0.75, color, { n: 6, tramos: 8 });
    }
    m.tubo([[-11 + r, 73, 29.6], [0, 74.6, 31], [11 - r, 73, 29.6]], 0.8, color, { n: 6, tramos: 6 });
  });
}
function bigote(m, color, k) {
  m.hueso = CABEZA;
  for (const l of [-1, 1]) m.tubo([[0.6 * l, 62.2, 33.4], [6 * k * l, 60.4, 32.6], [12 * k * l, 58.6, 28.6], [17.4 * k * l, 60.6, 24], [19.6 * k * l, 65, 22.4]], (t) => 0.7 + 3.3 * k * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.8, color, { n: 10, tramos: 18 });
}
/** Sombrero de ala ancha: la copa abraza la cabeza y las orejas asoman por el ala, a los lados. */
function sombrero(m, { ala: a, copa, cinta, r1, alto, alza, punta = 0.8 }) {
  m.hueso = CABEZA;
  m.en({ y: 85.8, z: -1, rx: -0.07 }, () => {
    ala(m, a, { r0: 13, r1, alza, sz: 0.94, grueso: 2.2 });
    m.torno([[21.4, -0.4], [22, 1], [mezcla(22, 22 * punta, 0.35), alto * 0.5], [22 * punta, alto * 0.86], [22 * punta - 3.5, alto], [5, alto * 0.965], [0, alto * 0.95]], copa, { sz: 0.94, n: 32 });
    m.torno([[22, 0.4], [22.9, 1.2], [mezcla(22, 22 * punta, 0.22) + 0.9, 7], [mezcla(22, 22 * punta, 0.24), 7.6]], cinta, { sz: 0.94, n: 32 });
  });
}
function base(m, o, ropa) {
  m.sentado = Boolean(o.sentado);
  const alza = (f) => (o.sentado ? m.en({ y: -9 }, f) : f());
  patas(m, o);
  alza(() => {
    m.hueso = CUERPO;
    m.torno(TORSO, PELO, { sz: FONDO, n: 30 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });
    m.esfera(5.6, PELO, { y: 18, z: -21, n: 12 });
    if (o.pantalon && !o.sentado) m.torno([[0, 7.5], [9, 7.6], [17, 9.4], [21.6, 13.5], [23.2, 18], [22, 22], [0, 23]], o.pantalon, { sz: FONDO + 0.02, n: 30 });
    ropa?.();
    const [a, b] = o.brazos ?? [{}, {}];
    brazo(m, -1, a);
    brazo(m, 1, b);
    cabeza(m, o);
  });
  m.hueso = CUERPO;
}
// Un trozo «sin contorno»: ojos, bocas y bordados, que ya son línea.
Modelo.prototype.sin = function (f) {
  const h = this.hueso, n = this.partes.length;
  f(this);
  for (const p of this.partes.slice(n)) p.attributes.hueso.array.fill(100 + (p.attributes.hueso.array[0] % 100));
  this.hueso = h;
  return this;
};

const materialOso = () => mate({}, {
  // Una luz de borde los separa del fondo y el blanco no se apaga nunca del todo.
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*mix(vec3(.50,.47,.46), vec3(.30,.34,.50), uNoche));
    outgoingLight += diffuseColor.rgb*mix(vec3(.34,.27,.2), vec3(.34,.44,.7), uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));`,
});
export const grosor = { value: 0.0009 };
const materialContorno = () => {
  const m = new T.MeshBasicMaterial({ color: '#5b382e', side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGrosor: grosor, uNoche: U.uNoche });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGrosor;')
      .replace('#include <project_vertex>', 'float lejos = length((modelViewMatrix*vec4(transformed, 1.)).xyz); transformed += normalize(objectNormal)*min(lejos*uGrosor/length(modelMatrix[0].xyz), 2.6);\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;').replace('#include <opaque_fragment>', 'outgoingLight *= mix(1., .42, uNoche);\n#include <opaque_fragment>');
  };
  return m;
};
let PIEL, LINEA;
/** Lo que se ponen encima según la época; va en el mismo esqueleto. `dy` baja la prenda en los que están sentados. */
const PRENDAS = {
  /** Del pescador: se la quita cuando va a una fiesta. */
  cana(m) {
    m.hueso = MANO_D;
    m.tubo([[21, 21, 14], [25, 32, 24], [33, 62, 52], [38, 80, 74]], (t) => 1.5 - 0.8 * t, '#8a5230', { n: 7, tramos: 22 }).cil(3.4, 3.4, 3, '#4a5560', { x: 24, y: 29.5, z: 25.5, rz: Math.PI / 2, n: 14 });
    m.hueso = SUELTO;
    m.sin(() => m.tubo([[38, 80, 74], [38.4, 30, 77], [38.6, -26, 78]], 0.34, '#fff8ea', { n: 4, tramos: 8 }));
    m.esfera(2.7, ROJO, { x: 38.6, y: -27.5, z: 78, n: 12 }).esfera(2.72, BLANCO, { x: 38.6, y: -28.6, z: 78, sy: 0.7, n: 12 });
  },
  gorro(m, dy) {
    m.hueso = CABEZA;
    m.en({ y: 88.5 + dy, z: -1, rx: -0.12, rz: -0.1 }, () => {
      m.torno([[20.5, 0], [21.5, 3], [20, 9], [15.6, 16], [10.5, 22], [6.4, 26], [0, 28]], '#d9382f', { sz: 0.92, n: 30 });
      m.tubo([[1, 23, 0], [7, 28.5, 0.5], [15, 28, 1.5], [21.5, 21.5, 2.5], [24.5, 13.5, 3]], (t) => 7.6 - 4.4 * t, '#d9382f', { n: 12, tramos: 12 });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; m.esfera(5, '#fffaf0', { x: Math.sin(a) * 21.4, y: 1.4 + Math.sin(i * 2.4) * 0.5, z: Math.cos(a) * 19.8, sy: 0.92, n: 11 }); }
      m.esfera(6, '#fffaf0', { x: 25.4, y: 10.5, z: 3.2, n: 14 });
    });
  },
  bufanda(m, dy, [a, b] = ['#d9382f', '#fff1dc']) {
    m.hueso = CUERPO;
    const raya = (x, _y, z) => (Math.floor((Math.atan2(x, z) / 6.2832 + 0.5) * 14) % 2 ? a : b);
    m.torno([[14, 44.6], [20, 45.4], [22.4, 48.4], [21, 51.6], [15.5, 53.6]], raya, { y: dy, sz: 0.97, n: 56 });
    // Las dos puntas, cruzadas a un lado.
    for (const [x, y, rz, k] of [[9.5, 40, 0.14, 1], [15, 41.5, 0.42, 0.86]]) m.en({ x, y: y + dy, z: 20.4 - (k < 1 ? 2.6 : 0), rz, rx: -0.12, s: k }, () => {
      for (let i = 0; i < 4; i++) m.bloque(8.4, 4.2, 2.6, i % 2 ? b : a, { y: 5 - i * 4, r: 0.9 });
      for (const f of [-3, -1, 1, 3]) m.caja(0.9, 3, 0.9, i2(f, a, b), { x: f, y: -10.4 });
    });
  },
};
const i2 = (f, a, b) => (f % 4 === 1 || f % 4 === -3 ? a : b);
/** Cuántos cortes lleva lo redondo: los justos en el valle; el estudio de retratos pide más. */
export const calidad = { detalle: 0.74 };
const moldes = new Map();
function molde(quien, prenda, ...tonos) {
  const clave = [quien, prenda, ...tonos].join();
  if (moldes.has(clave)) return moldes.get(clave);
  const m = new Modelo();
  m.detalle = calidad.detalle;
  if (prenda) PRENDAS[prenda](m, SENTADOS.has(quien) ? -9 : 0, tonos.length ? tonos : undefined);
  else VESTIR[quien](m);
  const g = m.geometria(), h = g.attributes.hueso, n = h.count, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = h.getX(i) % 100, a = Math.floor(v + 1e-4), r = Math.max(0, v - a);
    si[i * 4] = a;
    si[i * 4 + 1] = HIJO[a] ?? a;
    sw[i * 4 + 1] = Math.round(r * 255);
    sw[i * 4] = 255 - sw[i * 4 + 1];
  }
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true));
  const ix = g.index.array, fuera = [];
  for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) fuera.push(ix[i], ix[i + 1], ix[i + 2]);
  g.deleteAttribute('hueso');
  const c = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
  c.setIndex(fuera);
  moldes.set(clave, [g, c, { brazos: m.brazos, orejas: m.orejas, sentado: m.sentado }]);
  return moldes.get(clave);
}
const SENTADOS = new Set(['guia', 'camisita', 'chiquitin']);
/** Lo suelto: de qué hueso cuelga y por dónde se mece. */
const SUELTOS = { globero: [MANO_D, [33, 52, 14]], osezno: [MANO_D, [31, 74, 21]], pescador: [MANO_D, [38, 80, 74]], panadera: [CUERPO, [0, 20, 22]], cartero: [MANO_D, [22.5, 37.4, 27.4]], farolero: [MANO_D, [40, 60, 19]] };

/** Un oso listo para vivir: `obj` va a la escena y `anima(t, …)` lo mueve (gestos.js). `fase` evita que todos hagan lo mismo a la vez. */
export function oso(quien, { alto = 3.3, fase = 0, cabeza: giro = 0 } = {}) {
  PIEL ??= materialOso();
  LINEA ??= materialContorno();
  const [g, c, art] = molde(quien), dy = art.sentado ? -9 : 0, baja = (p) => [p[0], p[1] + dy, p[2]], [ai, ad] = art.brazos, [deQuien, porDonde] = SUELTOS[quien] ?? [CUERPO, [0, 12, 0]];
  const pata = (l) => (art.sentado ? [11 * l, 13, 4] : [9.6 * l, 19, 0]), pie = (l) => (art.sentado ? [19 * l, 9, 17] : [9.6 * l, 6, 0]);
  const puntos = [
    [0, 0, 0], [0, 12 + dy, 0], [0, 49 + dy, 0], baja(ai.h.toArray()), baja(ad.h.toArray()), pata(-1), pata(1), [0, 73.2 + dy, 24], baja(porDonde),
    baja(ai.c.toArray()), baja(ad.c.toArray()), baja(ai.f.toArray()), baja(ad.f.toArray()), pie(-1), pie(1), baja(art.orejas[0]), baja(art.orejas[1]),
  ], padre = [-1, 0, 1, 1, 1, 0, 0, 2, deQuien, 3, 4, 9, 10, 5, 6, 2, 2];
  const b = puntos.map(() => new T.Bone());
  b.forEach((h, i) => {
    const p = padre[i] < 0 ? [0, 0, 0] : puntos[padre[i]];
    h.position.set(...puntos[i].map((v, k) => v - p[k]));
    if (padre[i] >= 0) b[padre[i]].add(h);
  });
  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL), linea = new T.SkinnedMesh(c, LINEA);
  obj.add(b[0], cuerpo, linea);
  obj.updateMatrixWorld(true);
  const esq = new T.Skeleton(b);
  cuerpo.bind(esq, new T.Matrix4());
  linea.bind(esq, new T.Matrix4());
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  cuerpo.frustumCulled = linea.frustumCulled = false;
  linea.layers.set(1);
  obj.scale.setScalar(alto / 100);
  const anima = gestos(quien, b, puntos, art, { fase, giro, dy });
  anima(0);
  /** Le pone una prenda de temporada y la devuelve, para enseñarla o guardarla. */
  const viste = (prenda, ...tonos) => {
    const [pg, pc] = molde(quien, prenda, ...tonos), P = new T.Group(), a = new T.SkinnedMesh(pg, PIEL), l = new T.SkinnedMesh(pc, LINEA);
    P.add(a, l);
    a.bind(esq, new T.Matrix4());
    l.bind(esq, new T.Matrix4());
    a.castShadow = a.receiveShadow = true;
    a.frustumCulled = l.frustumCulled = false;
    P.traverse((h) => h.layers.set(1));
    obj.add(P);
    return P;
  };
  const cana = quien === 'pescador' ? viste('cana') : null;
  /** Guarda (o saca) lo que lleva siempre: el libro, la carta, los globos, la canasta, la caña. */
  const guarda = (si) => {
    b[SUELTO].scale.setScalar(si ? 1e-4 : 1);
    if (cana) cana.visible = !si;
  };
  /**
   * Le pone algo en una patita (`lado`: 0 izquierda, 1 derecha), hecho en las medidas del oso y derecho en la postura `toma`: con ese
   * gesto queda a plomo y se mueve con la mano. Devuelve el objeto.
   */
  const da = (lado, cosa, toma) => {
    const a = art.brazos[lado], g = new T.Group();
    g.position.set(...AGARRE).applyQuaternion(a.giro);
    g.quaternion.copy(anima.giroDe(lado, toma)).invert();
    g.add(cosa);
    b[lado ? MANO_D : MANO_I].add(g);
    return g;
  };
  return { obj, anima, viste, guarda, da, quien, alto };
}
export const QUIENES = Object.keys(VESTIR);
