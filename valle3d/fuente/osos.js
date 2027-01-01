// Los ositos. Cada uno es una sola pieza con huesos: se modela en las medidas del dibujo de la app (100 de alto, los pies en 0)
// y se lleva a escala al ponerlo en su sitio. Todos son blancos; lo que cambia es la ropa.
import * as T from 'three';
import { ROPAS } from '../../app/static/ositos-familia.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mate, NIEBLA, U } from './materiales.js';
import { AGARRE, gestos } from './gestos.js';
import { delRegazo, huesoDelRegazo, huesosDeMas, reparteDeMas } from './huesos-de-mas.js';
import { SE_SIENTAN } from './mundo.js';
import { vistenAeronauta } from './ropa-aeronauta.js';
import { vistenForasteros } from './ropa-forasteros.js';
import { vistenCuento } from './ropa-cuento.js';
import { sueltosMundo } from './gestos-mundo.js';
import { TELAS, vistenMundo } from './ropa-mundo.js';
import { vistenPatria } from './ropa-patria.js';
import { mochila } from './tu-comun.js';
import { deCamino, encimaTu, vistenTu } from './tu-mapa.js';
import { vistenVecinos } from './ropa-vecinos.js';
import { tela as deAqui, tintura, traduce } from './tinta.js';
import { mezcla, mezclaColor, Modelo, paso, tabla, tope } from './util.js';
import { CAPAS } from './texturas.js';

const PELO = '#fffaf2', HOCICO = '#fff1e3', NARIZ = '#2a1512', RUBOR = '#f7a68e', OREJA = '#ee9f88', CEJA = '#b98a66', ALMOHADA = '#f0a58c', BLANCO = '#ffffff';
const NAVY = '#1c4d70', NARANJA = '#ff8f2e', ROJO = '#d8432f', ORO = '#ffce5a', CUERO = '#7a4526';
/**
 * Huesos: 0 fijo, 1 cuerpo, 2 cabeza, 3 y 4 brazos (izquierda y derecha de quien mira), 5 y 6 patas, 7 ojos, 8 lo que lleva y se mece,
 * 9 y 10 antebrazos, 11 y 12 manos, 13 y 14 pies, 15 y 16 orejas, 17 la falda, de la cintura al ruedo. Un vértice entre el brazo y el antebrazo lleva los dos: la parte
 * decimal de `hueso` es cuánto obedece al siguiente (`HIJO`), y así el codo se dobla sin quebrarse.
 */
const [FIJO, CUERPO, CABEZA, BRAZO_I, BRAZO_D, PATA_I, PATA_D, OJOS, SUELTO, MANO_I, MANO_D, PIE_I, PIE_D, OREJA_I, OREJA_D, FALDA] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17], CINTURA = 33;
const HIJO = { [CUERPO]: FALDA, [BRAZO_I]: 9, [BRAZO_D]: 10 };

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
  const g = o.careta ? new T.SphereGeometry(1, 20, 12) : o.tapada ? new T.SphereGeometry(1, 26, 16) : new T.SphereGeometry(1, 32, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), moflete = 1 + mofle(71 + y * 26.5) * Math.abs(p.getX(i));
    p.setXYZ(i, p.getX(i) * 30 * moflete, 71 + y * 26.5, p.getZ(i) * 27);
  }
  g.computeVertexNormals();
  if (o.careta || o.tapada) m.sin(() => m.pon(g, PELO)); else m.pon(g, PELO);
  for (const l of [-1, 1]) {
    // Mechones de la mejilla.
    if (!o.capucha && !o.careta && !o.sinMechones) for (const [x, y, a, k, z] of [[24.4, 63.4, 2.1, 1.02, 3], [21.2, 57.6, 2.42, 1.06, 0.5], [16.6, 52.6, 2.72, 0.92, -2]]) m.torno([[0, -5], [4.6, -1], [4.6, 2.2], [3.4, 5.6], [1.5, 8.4], [0, 9.6]], PELO, { x: x * l, y, z, rx: 0.42, rz: -a * l, s: k, sz: 1.3 * k, n: 14 });
    if (o.orejas === 'no') { (m.orejas ??= [])[l < 0 ? 0 : 1] = [20 * l, 88, 0]; m.hueso = CABEZA; if (!o.careta) m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR)); continue; }
    const [ox, oy, oz, or, giro] = { arriba: [21, 91, -1, 9.8, 0.35], lado: [30.5, 85.5, -2, 9, 0.75], ala: [24.5, 95, -2, 8.6, 0.4], capucha: [25.4, 97.4, -3, 9.4, 0.5], melena: [25, 95.5, -1, 9.2, 0.5], casco: [25, 97, -2, 8.8, 0.46] }[o.orejas ?? 'arriba'];
    m.hueso = l < 0 ? OREJA_I : OREJA_D;
    m.en({ x: ox * l, y: oy, z: oz, rz: -giro * l, ry: 0.12 * l }, () => {
      m.esfera(or, o.capucha ?? PELO, { sz: o.capucha ? 0.74 : 0.62, s: o.capucha ? 1.1 : 1, n: 18 });
      if (!o.capucha) m.sin(() => ovalo(m, 0, -0.6, or * 0.64, or * 0.64, (x, y) => 0.62 * Math.sqrt(Math.max(0, or * or - x * x - y * y)), 0.55, OREJA)); // pegado a la oreja: metido en ella, su orilla salía en picos
    });
    m.hueso = CABEZA;
    (m.orejas ??= [])[l < 0 ? 0 : 1] = [ox * 0.82 * l, oy - 5, oz];
    if (!o.careta) m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR));
    if (o.cejas !== false) m.sin(() => trazo(m, [[6.6 * l, 82.6], [11 * l, 84.9], [15.6 * l, 82.9]], (t) => 0.7 + 0.75 * Math.sin(Math.PI * t), caraZ, 0.3, o.cejas ?? CEJA));
  }
  if (!o.careta) m.pon(new T.SphereGeometry(1, 22, 14), HOCICO, { y: 60, z: 19, sx: 15.5, sy: 11, sz: 14 });
  if (!o.careta) m.sin(() => {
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
    if (o.ojos === 'no') continue;
    if (o.ojos === 'felices') {
      m.sin(() => trazo(m, [[x - 4, y - 1.4], [x - 2.2, y + 1.6], [x + 0.1, y + 2.4], [x + 2.4, y + 1.6], [x + 4, y - 1.4]], 0.95, caraZ, 0.4, NARIZ));
      continue;
    }
    m.hueso = OJOS;
    // Dormido, el hueso da media vuelta: las pupilas quedan dentro de la cabeza y salen estos dos párpados, que hasta entonces esperan ahí.
    m.sin(() => m.tubo([[-4.3, 0.5], [-2.4, -1.5], [0, -2.2], [2.4, -1.5], [4.3, 0.5]].map(([u, v]) => [x + u, y - v, 2 * OJO_Z - caraZ(x + u, y + v) - 0.45]), 0.92, '#24110f', { n: 6, tramos: 10 }));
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
function mano(m, l, F, Y, Z, cierra, gr, abanico = 0.05, palmas = cierra < 0.6) {
  const antes = m.m, base = new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z).setPosition(F), k = -l;
  m.m = antes.clone().multiply(base);
  m.hueso = l < 0 ? MANO_I : MANO_D;
  if (m.hierro) { m.hierro(m, l, gr, cierra); m.m = antes; return; }
  const PIEL_M = m.guante ?? PELO;
  m.esfera(1, PIEL_M, { y: 2.9 * gr, sx: 7.1 * gr, sy: 6.6 * gr, sz: 5.9 * gr, n: 18 });
  const yemas = [];
  const dedo = (a, dx, a1, a2, L1, L2, r) => {
    const b = [a[0] + dx * Math.cos(a1) * L1, a[1] + Math.cos(a1) * L1, a[2] + Math.sin(a1) * L1], c = [b[0] + dx * Math.cos(a2) * L2 * 0.6, b[1] + Math.cos(a2) * L2, b[2] + Math.sin(a2) * L2];
    m.tubo([a, b, c].map((q) => q.map((v) => v * gr)), (u) => r * gr * (1 + 0.1 * Math.sin(Math.PI * u)), PIEL_M, { n: 9, tramos: 5 });
    yemas.push([c, a2]);
  };
  for (const x of [-4.3, 0, 4.3]) dedo([x, 6.4 - Math.abs(x) * 0.28, 0.2], x * abanico * (1 - cierra), 0.12 + cierra * 1.15, 0.25 + cierra * 2.25, 3.1 + cierra * 1.3, 2.2 + cierra * 0.7, 2.75);
  m.tubo([[k * 4.6, 0.8, 1], [k * (8.2 - cierra * 1.6), 3 + cierra * 1.6, 2.2 + cierra * 2.2], [k * (9.6 - cierra * 5.6), 5.6 + cierra * 0.6, 3 + cierra * 4]].map((q) => q.map((v) => v * gr)), 2.6 * gr, PIEL_M, { n: 9, tramos: 5 });
  m.palma?.(gr, cierra);
  // (817) Con el puño cerrado, las almohadillas se guardan: así esa patita puede abrirse después.
  const w = Math.max(0.02, 1 - paso(0.6, 0.85, cierra)), q = gr * w;
  if (palmas && !m.guante) m.sin(() => {
    m.esfera(1, ALMOHADA, { y: 1.9 * gr, z: 4.95 * q, sx: 4 * q, sy: 3 * q, sz: 1.5 * q, n: 14 }); // (817) a 4.35 quedaba por debajo de la piel y solo asomaban pedacitos
    for (const [c, a] of yemas) m.esfera(1, ALMOHADA, { x: c[0] * gr, y: (c[1] - 0.2 - Math.sin(a) * 2.1 * w) * gr, z: (c[2] + Math.cos(a) * 2.1 * w) * gr, sx: 1.7 * q, sy: 1.8 * q, sz: 0.95 * q, rx: a, n: 10 });
  });
  m.m = antes;
}
const mueveDedos = (q, k) => {
  q.k = k;
  q.en.forEach((v, j) => { for (let x = 0; x < q.de[j].length; x++) v.array[q.i + x] = q.de[j][x] + (q.a[j][x] - q.de[j][x]) * k; v.clearUpdateRanges(); v.addUpdateRange(q.i, q.de[j].length); v.needsUpdate = true; });
};
/** (817) Una patita (`i`: 0 izquierda, 1 derecha) con los dedos como se pidan: en qué puntos de la malla empieza y cómo van con cada cierre. Nulo si no casan. */
function dedosDe(g, { brazos }, i) {
  const { f, giro, cierra = 0.42, gr = 1, palmas = true } = brazos[i], eje = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(giro), { position: p, normal: n, skinIndex: h } = g.attributes;
  const hecha = (c, abanico) => { const m = new Modelo(); m.detalle = g.userData.detalle; mano(m, i ? 1 : -1, f, eje(0, 1, 0), eje(0, 0, 1), c, gr, abanico, palmas); const a = m.geometria().attributes; return [a.position.array, a.normal.array]; };
  const de = hecha(cierra);
  let j = 0;
  while (j < p.count && h.getX(j) !== (i ? MANO_D : MANO_I)) j++;
  return [0, de[0].length - 3].every((k) => Math.abs(p.array[j * 3 + k] - de[0][k]) < 0.01) ? { g, i: j * 3, de, hecha, suyo: cierra, en: [p, n], k: 0 } : null;
}
/** (681) La patita izquierda con los dedos estirados y separados, para quien saluda de cerca. */
const deParEnPar = (g, art) => { const q = dedosDe(g, art, 0); return q && { ...q, a: q.hecha(-0.06, 0.12) }; };
/**
 * Un brazo: pelo, manga hasta donde llegue, puño y patita. La postura de reposo sale de `codo` y de una de estas dos: `mano` (la muñeca,
 * con `dedos` y `palma` si hacen falta) o `agarra: { p, eje }`, el punto y la dirección del palo que rodea con el puño.
 */
function brazo(m, l, o = {}) {
  const h = v3([16.5 * l, 43.5, 1]), c = v3(o.codo ?? [25.5 * l, 34, 3.5]), largo = o.largo ?? 0.8, gr = o.grueso ?? 1, cierra = o.cierra ?? (o.agarra ? 1 : 0.42);
  let F = v3(o.mano ?? [25.2 * l, 23.2, 9]), Y, Z = v3(o.palma ?? [-0.42 * l, -0.1, -0.9]);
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
  const cur = new T.CatmullRomCurve3([h, c, F]), en = (u) => cur.getPointAt(u).toArray(), n0 = m.partes.length, anillos = new Map(); // de cuántos vértices es cada vuelta de un tubo
  m.hueso = l < 0 ? BRAZO_I : BRAZO_D;
  const t0 = o.manga ? largo - 0.12 : 0, piel = (u) => (7.5 - 1.9 * u) * gr;
  m.tubo([en(t0), en(mezcla(t0, 1, 0.33)), en(mezcla(t0, 1, 0.66)), en(1)], (u) => piel(mezcla(t0, 1, u)) - (o.manga ? 0.4 : 0), o.guante ?? PELO, { n: 12, tramos: o.manga ? 5 : 12 });
  anillos.set(m.partes.at(-1), 13);
  if (o.elastico) m.partes.length = n0;
  const firmes = new Map();
  // Una manga corta va entera con el brazo: si siguiera al codo, se arrugaría al doblarlo.
  const n1 = m.partes.length;
  if (o.manga) {
    // En el brazo elástico el codo viaja a lo largo de la manga.
    // Con menos anillos el borde salta al pasar de una curva a la otra.
    const ray = o.rayas, K = ray ? 22 : 16, KE = o.elastico ? 80 : K, N = 14, boca = (u) => (u > 0.999 ? -2.2 : u > 1 - 1.5 / K ? 0.9 : 1.1); // la boca de la manga se cierra sobre el pelo
    m.tubo([h.toArray(), en(largo * 0.33), en(largo * 0.66), en(largo)], (u) => (piel(u * largo) + boca(u)) * gr, ray ? (_x, _y, _z, i) => ray[Math.floor((Math.floor(i / (N + 1)) / (K + 1)) * ray.length * (o.vueltas ?? 3)) % ray.length] : o.manga, { n: N, tramos: KE, tapas: false });
    anillos.set(m.partes.at(-1), N + 1);
    m.esfera((piel(0) + 1.1) * gr, ray ? ray[0] : o.manga, { x: h.x, y: h.y, z: h.z, n: 14 });
    if (o.elastico) firmes.set(m.partes.at(-1), m.hueso);
    if (o.puno) {
      const a = en(largo - 0.13), b = en(Math.min(1, largo + 0.04)), R = piel(largo - 0.05) + 2.3;
      m.tubo([a, en(largo - 0.045), b], (u) => R - 3.6 * Math.abs(u * 2 - 1) ** 7, o.puno, { n: 16, tramos: 8, tapas: false });
      anillos.set(m.partes.at(-1), 17);
      if (o.elastico) firmes.set(m.partes.at(-1), l < 0 ? MANO_I : MANO_D);
    }
  }
  o.placas?.((u, perfil, color, de = 'brazo', extra) => { const r = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), cur.getTangentAt(Math.min(1, u))), 'YXZ'), p = en(Math.min(1, u)), n = m.partes.length; m.en({ x: p[0], y: p[1], z: p[2], rx: r.x, ry: r.y, rz: r.z }, () => { m.torno(perfil.map(([a, b]) => [a > 0 ? piel(u) + a - 6 : 0, b]), color, { n: 14 }); extra?.(m, piel(u)); }); for (const g of m.partes.slice(n)) { const v = g.attributes.hueso.array[0], suyo = de === 'mano' ? (l < 0 ? MANO_I : MANO_D) : de === 'codo' ? HIJO[m.hueso] : m.hueso; firmes.set(g, !m.conserva ? suyo : v % 100 >= 50 ? v : suyo + (v >= 100 ? 100 : 0)); } }, l);
  const corta = o.manga && largo < 0.5 ? m.partes.slice(n1) : [];
  // Reparto entre brazo y antebrazo, según a qué altura del brazo queda. Va anillo por anillo: vértice por vértice, lo de adentro del codo
  // cae más cerca del hombro que de su muñeca, y al levantar la patita la manga se estiraba en un pico. (546)
  const inv = m.m.clone().invert(), q = new T.Vector3(), eje = new T.Vector3(), mues = Array.from({ length: 65 }, (_, i) => cur.getPointAt(i / 64)), te = h.distanceTo(c) / (h.distanceTo(c) + c.distanceTo(F)), B = m.hueso;
  for (const g of m.partes.slice(n0)) {
    if (corta.includes(g)) continue;
    if (firmes.has(g)) { const w = g.attributes.hueso; for (let i = 0; i < w.count; i++) w.setX(i, firmes.get(g)); continue; }
    const w = g.attributes.hueso, pos = g.attributes.position, n = anillos.get(g) ?? w.count;
    for (let a = 0; a < w.count; a += n) {
      eje.set(0, 0, 0);
      for (let i = a; i < a + n; i++) eje.add(q.fromBufferAttribute(pos, i));
      eje.divideScalar(n).applyMatrix4(inv);
      let mejor = 1e9, u = 0;
      mues.forEach((s, j) => { const d = s.distanceToSquared(eje); if (d < mejor) { mejor = d; u = j / 64; } });
      const e = paso(te - 0.21, te + 0.21, u);
      for (let i = a; i < a + n; i++) w.setX(i, o.elastico ? (l < 0 ? 20 : 30) + 9.98 * u : e >= 0.995 ? HIJO[B] : B + e);
      // Al estirarse, lo que la normal tenga a lo largo del brazo crece con él y el contorno se perdía: se deja solo la que mira hacia fuera.
      if (o.elastico) { const N3 = g.attributes.normal, tg = cur.getTangentAt(u).transformDirection(m.m); for (let i = a; i < a + n; i++) { q.fromBufferAttribute(N3, i); q.addScaledVector(tg, -q.dot(tg)).normalize(); N3.setXYZ(i, q.x, q.y, q.z); } }
    }
  }
  m.guante = o.guante; m.palma = o.enPalma; m.hierro = o.hierro;
  mano(m, l, F, Y, Z, cierra, gr, undefined, o.palmas);
  m.guante = m.palma = null;
  const giro = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z));
  (m.brazos ??= [])[l < 0 ? 0 : 1] = { h, c, f: F, giro, fija: o.fija, elastico: o.elastico, cierra, gr, palmas: !o.guante && (o.palmas ?? cierra < 0.6) };
  if (o.elastico) m.demas = true;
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
/** La capucha: `a` da la vuelta a la cabeza (0 arriba) y z va de la nuca a la cara, donde se ciñe. */
const enCofia = (a, z, k = 1) => { const f = Math.sqrt(Math.max(0, 1 - (z / 31.5) ** 2)) * k * mezcla(1, 0.91, tope((z - 1) / 13)); return [(36 + 1.6 * tope(Math.abs(a) - 1.3)) * f * Math.sin(a), 71 + 30.2 * f * Math.cos(a) - 2 * tope(Math.abs(a) - 1.5), z]; };
const cofia = (u, z, k) => { const A = mezcla(3.17, 2.42, tope((z + 14) / 28)); return enCofia(mezcla(-A, A, u), z, k); };
/** El manto de María y de José: una sola tela que cubre la cabeza (con las orejas debajo, `capucha`), baja por los hombros y cae atrás. */
function manto(m, color, filo) {
  // La tela por fuera y por dentro, con su canto: así no se ve hueca de lado.
  const orilla = (u) => 13 + 7 * Math.exp(-(((u - 0.5) / 0.17) ** 2)) + 5 * Math.abs(u * 2 - 1) ** 2;
  m.hueso = CABEZA;
  m.pon(sabana(48, 16, (u, v) => cofia(u, mezcla(-31.5, orilla(u), v ** 1.6))), color);
  // La orilla se dobla hacia dentro y queda pegada a la carita.
  m.tubo(Array.from({ length: 27 }, (_, i) => cofia(i / 26, orilla(i / 26) + 0.4, 0.975)), 1.8, filo, { n: 8, tramos: 70 });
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
  m.falda = y0;
  m.vuelo = r;
  m.torno([[0, y0 + 1.5], [r - 1, y0], [r, y0 + 1.4], [r - 2.4, y0 + 8], [Math.max(r - 6, 25), y0 + 17], [23.4, 33], [21, 36]], color, { sz: 0.9, n: 36 });
  for (const [y, alto, tinte] of c ?? []) {
    const en = tabla([[y0, r], [y0 + 8, r - 2.4], [y0 + 17, Math.max(r - 6, 25)], [33, 23.4]]);
    m.torno([[en(y) + 0.1, y], [en(y) + 0.75, y + alto * 0.5], [en(y + alto) + 0.1, y + alto]], tinte, { sz: 0.9, n: 36 });
  }
};
/** Camisa o chaqueta sobre el torso, de `y0` hasta el cuello. */
/** Una rosa: cinco pétalos abiertos, tres que se cierran y dos hojas. */
function rosa(m, color, s = 1) {
  m.en({ s }, () => {
    for (let i = 0; i < 5; i++) m.esfera(1, color, { x: Math.cos(i * 1.257) * 3.8, y: Math.sin(i * 1.257) * 3.8, sx: 3.8, sy: 3.8, sz: 1.7, n: 12 });
    for (let i = 0; i < 3; i++) m.esfera(1, '#f0708c', { x: Math.cos(i * 2.094 + 0.5) * 1.5, y: Math.sin(i * 2.094 + 0.5) * 1.5, z: 1.5, sx: 2.3, sy: 2.3, sz: 1.5, n: 10 });
    m.esfera(1.2, '#a32c49', { z: 2.7, n: 8 });
    for (const l of [-1, 1]) m.esfera(1, '#2f8a5a', { x: 5.6 * l, y: -4.2, z: -0.7, sx: 4.6, sy: 2.1, sz: 0.9, rz: -0.6 * l, n: 10 });
  });
}
function prenda(m, color, y0 = 15, o = {}) {
  const l = [[0, y0 + 1], [anchoTorso(y0) + 1.2, y0 - 0.4], [anchoTorso(y0) + 2.1, y0 + 1]];
  for (const y of [20, 25, 30, 35, 40, 44, 48]) if (y > y0 + 2) l.push([anchoTorso(y) + 1.7, y]);
  l.push([10.5, 51.5], [0, 53]);
  m.torno(l, color, { sz: FONDO + 0.02, n: 34 });
  if (o.borde) m.torno([[anchoTorso(y0) + 1.4, y0 - 0.8], [anchoTorso(y0) + 3, y0 + 0.4], [anchoTorso(y0 + 3) + 2.7, y0 + 3], [anchoTorso(y0 + 3.4) + 1.4, y0 + 3.4]], o.borde, { sz: FONDO + 0.02, n: 30 });
}
const enTorso = (mas) => (x, y) => (FONDO + 0.02) * Math.sqrt(Math.max(0, (anchoTorso(y) + 1.7 + (mas ?? 0)) ** 2 - x * x));
/** Un punto de la ropa: el ángulo (0 al frente, crece hacia su izquierda) y la altura. */
const enRopa = (a, y, mas = 0) => { const R = anchoTorso(y) + 1.7 + mas; return [Math.sin(a) * R, y, Math.cos(a) * R * (FONDO + 0.02)]; };
/** Un paño cosido alrededor del torso, de un ángulo a otro: chalecos, petos y delantales que siguen por los lados y la espalda. */
const pano = (m, a0, a1, arriba, abajo, mas, color, nu = 28, nv = 8) => m.pon(sabana(nu, nv, (u, v) => { const a = mezcla(a0, a1, u); return enRopa(a, mezcla(arriba(a), abajo(a), v), mas); }), color);
/** Una correa o cinta que rodea el torso: puntos [ángulo, altura]. */
const correa = (m, puntos, r, color, mas = 0.2) => m.tubo(new T.CatmullRomCurve3(puntos.map(([a, y]) => new T.Vector3(a, y * 0.05, 0)), false, 'centripetal').getPoints(36).map((q) => enRopa(q.x, q.y / 0.05, mas)), r, color, { n: 7, tramos: 60 });
/** Un chaleco o una chaqueta abierta por delante: una sola pieza que da la vuelta, con su orilla. */
function saco(m, color, { abre, y0, escote, filo }) {
  const sube = (a) => mezcla(escote, 50.6, paso(abre, abre + 0.75, a > Math.PI ? 6.2832 - a : a) ** 0.8);
  pano(m, abre, 6.2832 - abre, sube, () => y0, 1, color, 64, 9);
  const orilla = (s) => [...Array.from({ length: 8 }, (_, i) => enRopa(s * abre, mezcla(y0, escote, i / 7), 1)), ...Array.from({ length: 9 }, (_, i) => { const a = abre + ((i + 1) / 9) * 0.75; return enRopa(s * a, sube(a), 1); })];
  for (const s of [-1, 1]) m.tubo(orilla(s), 0.85, filo, { n: 6, tramos: 40 });
  m.tubo(Array.from({ length: 41 }, (_, i) => enRopa(mezcla(abre, 6.2832 - abre, i / 40), y0, 1)), 0.85, filo, { n: 6, tramos: 80 });
}
/** Un pantalón con peto: sube hasta la cintura, el peto delante con sus botones y los tirantes cruzados en la espalda. */
function peto(m, color, { y0 = 12, y1 = 28, alto = 40, w = 0.62, hebilla = ORO } = {}) {
  const l = [[0, y0], [anchoTorso(y0) + 1.6, y0 + 0.4]];
  for (const y of [16, 20, 24, y1 - 1]) l.push([anchoTorso(y) + 2.5, y]);
  l.push([anchoTorso(y1) + 2.9, y1], [anchoTorso(y1) + 1.2, y1 + 0.9]);
  m.torno(l, color, { sz: FONDO + 0.02, n: 36 });
  pano(m, -w, w, (a) => alto - 2.4 * tope((Math.abs(a) - w * 0.72) / (w * 0.28)) ** 2, () => y1 - 2, 1.1, color, 18, 6);
  m.tubo([...Array.from({ length: 9 }, (_, i) => enRopa(-w, mezcla(y1, alto - 2.6, i / 8), 1.1)), ...Array.from({ length: 9 }, (_, i) => enRopa(mezcla(-w * 0.8, w * 0.8, i / 8), alto - 0.1, 1.1)), ...Array.from({ length: 9 }, (_, i) => enRopa(w, mezcla(alto - 2.6, y1, i / 8), 1.1))], 0.75, color, { n: 6, tramos: 60 });
  for (const s of [-1, 1]) {
    correa(m, [[s * (w - 0.13), alto - 2], [s * (w + 0.02), 46], [s * 1.2, 50.6], [s * 2.1, 49], [s * 2.7, 43], [s * 3.2, 35.5], [s * 3.62, y1]], 1.7, color, 0.5);
    m.sin(() => { const q = enRopa(s * (w - 0.13), alto - 3.2, 1.6); m.esfera(1, hebilla, { x: q[0], y: q[1], z: q[2], sx: 1.8, sy: 1.8, sz: 1, n: 10 }); });
  }
}
/** La mezclilla del overol del guía. */
const MEZCLILLA = '#2b3a72';
/** El overol del guía: derecho a media panza, con dos tirantes que pasan por los hombros y se cruzan atrás, su parche y una florecita donde nace un tirante. */
function overol(m, color, tirante, { y0 = 12, y1 = 33.5 } = {}) {
  const l = [[0, y0], [anchoTorso(y0) + 1.6, y0 + 0.4]], D = 0.62;
  for (const y of [16, 20, 24, 28, y1 - 1]) l.push([anchoTorso(y) + 2.5, y]);
  l.push([anchoTorso(y1) + 2.8, y1], [anchoTorso(y1) + 1, y1 + 0.9]);
  m.torno(l, color, { sz: FONDO + 0.02, n: 40 });
  for (const s of [-1, 1]) correa(m, [[s * D, y1 - 2], [s * D, y1 + 4], [s * (D + 0.06), 44], [s * 1.02, 50], [s * 1.9, 49.6], [s * 2.62, 44], [s * 3.1, 38], [s * 3.55, y1 - 1.5]], 1.9, tirante, 0.35);
  m.sin(() => {
    // El pespunte de arriba, el parche con su montaña y los dos botones.
    m.tubo(Array.from({ length: 49 }, (_, i) => enRopa((i / 48) * 6.2832, y1 - 2.6, 1)), 0.32, '#5d6fae', { n: 5, tramos: 90 });
    ovalo(m, 1.6, 26.2, 7.6, 3.7, enTorso(), 1.15, NARANJA);
    montanita(m, 1.6, 26, 0.34, enTorso(), 1.6, '#fff3dc', '#fff3dc');
    const q = enRopa(D, y1 - 1.9, 1.7); m.esfera(1, ORO, { x: q[0], y: q[1], z: q[2], sx: 1.7, sy: 1.7, sz: 1, n: 10 });
  });
  const f = enRopa(-D, y1 - 0.6, 2.4); m.en({ x: f[0], y: f[1], z: f[2], ry: -D, rx: -0.08 }, () => flor(m, 4.3, '#fffaf0', '#f4c63d'));
}
/** El camisón del de la camisita: una camisa larga y suelta, sin botones, con la orilla del cuello y la de abajo, y una montañita cerca del ruedo. Sentado, le cae sobre las piernas. */
function camison(m, color, orilla, sentado) {
  const y0 = sentado ? 10.4 : 9.4, r = sentado ? 26.2 : 25.8, sz = FONDO + 0.02, R = [[r, y0 + 1.2], [r - 0.2, y0 + 5], [r - 0.5, y0 + 9], [25.4, 23], [25.1, 27], [anchoTorso(31) + 2.1, 31]];
  if (!sentado) { m.falda = y0 - 1; m.vuelo = r; }
  for (const y of [35, 40, 44, 48]) R.push([anchoTorso(y) + 1.7, y]);
  m.torno([[0, y0 + 1.4], [r - 1.4, y0], ...R, [10.5, 51.5], [0, 53]], color, { sz, n: 40 });
  m.torno([[13, 47.4], [17.2, 48.4], [17, 50.4], [12, 51.6]], orilla, { sz: 0.95, n: 26 });
  m.torno([[r - 0.4, y0 - 0.5], [r + 0.9, y0 + 0.5], [r + 0.7, y0 + 2.6], [r - 0.3, y0 + 3.2]], orilla, { sz, n: 40 });
  const en = tabla(R.map(([a, y]) => [y, a]));
  m.sin(() => montanita(m, 4.6, y0 + (sentado ? 9.6 : 8), 0.46, (x, y) => sz * Math.sqrt(Math.max(0, (en(y) + 0.15) ** 2 - x * x)), 0.4, '#3f86b8', '#e8f5fa'));
}
/** La orilla de abajo de cada pierna, sobre el pie descalzo. */
function valencianas(m, sentado, color, r) {
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? PATA_I : PATA_D;
    if (sentado) m.pon(new T.TorusGeometry(8.5, r, 8, 26), color, { x: 18.7 * l, y: 9.1, z: 17.2, ry: 0.28 * l, rx: 0.08 }); else m.torno([[8.1, 6.2], [9.1, 6.6], [9, 8.6], [7.8, 9]], color, { x: 9.6 * l, n: 22 });
  }
  m.hueso = CUERPO;
}
const boton = (m, x, y, r, c, mas) => m.esfera(1, c, { x, y, z: enTorso(mas)(x, y) + 0.2, sx: r, sy: r, sz: r * 0.5, n: 10 });
/** Una camisa de rayas parejas: cada raya es su propia vuelta de tela, con el borde limpio. */
function rayada(m, [a, b], ancho) {
  prenda(m, a, 24);
  for (let y = 26; y < 49; y += ancho * 2) m.torno([[anchoTorso(y) + 1.6, y], [anchoTorso(y + ancho / 2) + 2.2, y + ancho / 2], [anchoTorso(y + ancho) + 1.6, y + ancho]], b, { sz: FONDO + 0.02, n: 34 });
}
function bufanda(m, color = ROJO) {
  m.de = 'punto';
  m.torno([[13, 45.5], [18, 47], [18.6, 49], [16, 51.4], [12, 52.5]], color, { sz: 0.95, n: 26 });
  m.de = null;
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

/** El cinturón del guía, con su hebilla. */
const cinturon = (m, mas = 0) => m.torno([[24.4 + mas, 21], [25.9 + mas, 21.6], [25.6 + mas, 25.4], [24 + mas, 26]], CUERO, { sz: FONDO + 0.02, n: 30 }).bloque(7.6, 7, 2, ORO, { y: 23.5, z: enTorso()(0, 23.5) + 1.2 + mas * 0.9, r: 0.8 });
/** El pañuelo de caminante: la vuelta al cuello, el pico delante y su nudo. */
function panuelo(m, color, nudo = ORO) {
  bufanda(m, color);
  m.sin(() => tela(m, [-10, -6, 0, 6, 10], () => 48, linea([[-10, 47], [0, 33], [10, 47]]), enTorso(), 1.5, color));
  m.esfera(2.3, nudo, { y: 46.6, z: 17.8, n: 12 });
}
/** Una florecita de cinco pétalos que mira hacia +z. */
const flor = (m, r, petalo, centro) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.esfera(1, petalo, { x: Math.sin(a) * r, y: Math.cos(a) * r, sx: r * 0.72, sy: r * 0.72, sz: r * 0.34, n: 12 }); } m.esfera(r * 0.52, centro, { z: r * 0.22, sz: 0.7, n: 12 }); };
/** El traje de quien maneja la locomotora. */
const DEL_TREN = {
  tela: NAVY, puno: '#e9eef2',
  ropa(m) { prenda(m, NAVY, 16.5); cinturon(m); panuelo(m, ROJO); },
  gorro(m) {
    gorra(m, { copa: '#1f5a86', banda: ROJO, vis: '#174769' });
    m.en({ y: 97, z: 24.5, rx: -0.36 }, () => m.bloque(9, 9, 1.6, NARANJA, { rz: Math.PI / 4, r: 0.6 }).bloque(5, 5, 2, '#ffd9a0', { rz: Math.PI / 4, r: 0.4 }));
  },
};

/** (653) Las piezas del traje que otro mapa puede cambiar de forma (ropa-mundo.js): el gorro, lo que va sobre la camisa y el cuello. Lo que solo cambia de color va en tintes.js. */
const PIEZAS = {
  panadera: {},
  abuela: { bota: '#5a2a35', baston: [1.7, '#7a4322'] },
  carpintero: { gorro: (m) => gorra(m, { copa: '#d8552f', banda: '#a83c22', vis: '#a83c22', alto: 23 }) },
  globero: {
    gorro(m) {
      m.hueso = CABEZA;
      m.en({ y: 85.5, z: -1, rx: -0.08 }, () => {
        ala(m, '#efc968', { r0: 14, r1: 39, sz: 0.93, grueso: 2.4 });
        m.torno([[20.8, 0], [21.6, 1], [21.6, 15.5], [20.4, 16.8], [0, 17.2]], '#f3d57f', { sz: 0.93, n: 34 }).torno([[21.7, 1.4], [22.6, 2], [22.6, 8.4], [21.7, 9]], '#177a80', { sz: 0.93, n: 34 });
      });
    },
  },
  musico: {
    mangas: ['#2a3263', '#2a3263'],
    pecho: (m) => saco(m, '#2a3263', { abre: 0.3, y0: 19, escote: 27, filo: ORO }),
    cuello: (m) => bufanda(m),
    gorro(m) {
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
  },
  cartero: {
    pecho: (m) => m.sin(() => [30, 36, 42].forEach((y) => boton(m, 0, y, 1.5, ORO))),
    gorro(m) {
      gorra(m, { copa: '#4a8ad4', banda: '#26406f', vis: '#1f3058', filo: ORO, alto: 24 });
      m.en({ y: 95.5, z: 25.6, rx: -0.3 }, () => m.bloque(11, 7.6, 1.4, '#ffe9b0', { r: 0.6 }).sin(() => m.tubo([[-4.6, 2.9, 1], [0, -0.6, 1], [4.6, 2.9, 1]], 0.5, '#b5742a', { n: 5, tramos: 8 })));
    },
  },
};
/** Cada vecino: qué se pone y qué lleva. */
const VESTIR = {
  // (670) Los mismos tres, de pie: la misma ropa y la misma cara. El chiquitín de pie es `andariego`.
  guiaPie(m) { this.guia(m, false); },
  camisitaPie(m) { this.camisita(m, false); },
  guia(m, sentado = true) {
    base(m, { sentado, pantalon: MEZCLILLA, copete: true, brazos: [-1, 1].map((l) => (!sentado ? {} : { codo: [26 * l, 33, 5], mano: [22 * l, 23.5, 14], dedos: [-0.35 * l, -0.42, 0.84], palma: [0, -1, -0.3], cierra: 0.34 })) }, () => {
      if (sentado) m.esfera(1, MEZCLILLA, { y: 16, z: 1, sx: 24, sy: 10, sz: 20, n: 22 });
      overol(m, MEZCLILLA, ROJO);
    });
    valencianas(m, sentado, MEZCLILLA, 1.1);
  },
  camisita(m, sentado = true) {
    const tela1 = '#9ed0e2', orilla = '#62b4dc';
    base(m, { sentado, boca: 'abierta', cola: false, brazos: [-1, 1].map((l) => (!sentado ? { manga: tela1, puno: orilla, largo: 0.52 } : { manga: tela1, puno: orilla, largo: 0.52, codo: [26 * l, 33, 5], mano: [20 * l, 24, 15], dedos: [-0.6 * l, -0.3, 0.7], palma: [0, -0.9, -0.4], cierra: 0.3 })) }, () => camison(m, tela1, orilla, sentado));
  },
  chiquitin(m, sentado = true) {
    base(m, { sentado, boca: 'diente', copete: 'rizo', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => (sentado ? { codo: [25.5 * l, 33, 5], mano: [18 * l, 25, 15.5], dedos: [-0.72 * l, -0.2, 0.62], palma: [0, -0.8, -0.5], cierra: 0.3 } : {})) }, () => m.sin(() => {
      ovalo(m, 0, 29, 12.5, 12.5, torsoZ(), 0.4, '#fff0e2');
      ovalo(m, 0, 24.5, 1.3, 1.5, torsoZ(), 0.7, '#e9bfa6');
    }));
  },
  /** (561) El mismo chiquitín, de pie: para cuando tiene que caminar. */
  andariego(m) { this.chiquitin(m, false); },
  /** Quien maneja la locomotora de «Pulso de la red» y el tren del valle. */
  maquinista(m) {
    const { tela, puno, ropa, gorro } = DEL_TREN;
    m.hueso = FIJO;
    base(m, { orejas: 'lado', cejas: false, pantalon: '#28375a', bota: '#8a4a24', calcetin: ROJO, canaMas: 6, brazos: [{ manga: tela, puno }, { manga: tela, puno, codo: [26.5, 34, 6], agarra: { p: [28.2, 32.6, 18.6], eje: [13.1, 64, 8] }, fija: true }] }, () => {
      ropa(m);
      for (const l of [-1, 1]) correa(m, [[1.18 * l, 28], [0.9 * l, 34], [0.8 * l, 42], [0.98 * l, 48.6], [1.6 * l, 50.8], [2.3 * l, 48.6], [2.6 * l, 44]], 1.8, '#c4622a', 0.9);
      mochila(m);
    });
    gorro(m);
  },
  panadera(m) {
    base(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', pantalon: '#28375a', bota: '#7a3b26', brazos: [-1, 1].map((l) => ({ manga: '#178489', largo: 0.45, codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
      prenda(m, '#178489', 15);
      const D = '#fff6e6';
      pano(m, -1.3, 1.3, (a) => mezcla(45.5, 29.6, paso(0.5, 0.74, Math.abs(a))), (a) => 13.4 + 5 * tope((Math.abs(a) - 0.8) / 0.5) ** 2, 1, D, 40, 9);
      correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.5, '#e9dcc4', 1);
      for (const l of [-1, 1]) correa(m, [[0.5 * l, 44.6], [0.62 * l, 47.6], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, '#e9dcc4', 0.8).esfera(1, '#e9dcc4', { x: 6.2 * l, y: 30.4, z: -24.4, sx: 5.6, sy: 3.7, sz: 1.9, rz: 0.32 * l, n: 14 }).tubo([[1.2 * l, 29, -24.4], [4 * l, 22.6, -24.8], [6.6 * l, 16.6, -23.8]], (q) => 1.5 + 0.7 * q, '#e9dcc4', { n: 7, tramos: 8 });
      m.esfera(2.3, '#d9c9ab', { y: 29.4, z: -24.8, sz: 0.8, n: 12 });
      PIEZAS.panadera.cuello?.(m);
      m.hueso = SUELTO; // la canasta se mueve con las dos manos
      m.torno([[12, 23], [18, 24], [21, 33], [21.8, 34], [20, 34.4], [0, 32]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 5) + Math.floor(y / 3.2)) % 2 ? '#c98a45' : '#b87a3a'), { y: -8, z: 23, sz: 0.62, n: 40, de: 'mimbre' });
      for (const [x, a] of [[-10, 0.3], [-3, 0.08], [4, -0.1], [11, -0.32]]) m.esfera(1, ['#c97b35', '#f0b566'], { x, y: 31, z: 22, sx: 3.9, sy: 12.5, sz: 3.9, rz: a, n: 14, de: 'corteza' });
      m.hueso = CUERPO;
    });
    m.hueso = CABEZA;
    m.en({ y: 82, z: -0.5, rx: -0.06 }, () => {
      m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 });
      PIEZAS.panadera.cinta?.(m);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        m.esfera(13.5, '#fffdf8', { x: Math.sin(a) * 19, y: 19.5, z: Math.cos(a) * 17, sy: 0.92, n: 16 });
      }
      m.esfera(1, '#fffdf8', { y: 22, sx: 24, sy: 14, sz: 21, n: 20 });
    });
  },
  abuela(m) {
    base(m, { cola: false, pestanas: true, cejas: false, bota: PIEZAS.abuela.bota, brazos: [{ manga: '#8f2f4b', codo: [-25, 32, 8], mano: [-14, 33, 20.5], dedos: [0.94, 0.3, 0.12], palma: [0.1, 0, -1], cierra: 0.3 }, { manga: '#8f2f4b', codo: [27, 34, 6], agarra: { p: [36, 33.6, 20], eje: [1, 0.08, 0] }, dedos: [0, -0.25, 1], palma: [0, -1, 0], fija: true }] }, () => {
      prenda(m, '#b04263', 24);
      falda(m, '#2d3163', { r: 27, capas: [[9, 1.8, '#e06a86'], [14, 1.5, ORO], [21, 1.3, ORO]] });
      tela(m, reparte(-19, 19, 12), () => 47, linea([[-19, 40], [0, 24], [19, 40]]), enTorso(), 1.6, '#c74f6e');
      m.torno([[13, 44], [20.5, 43.5], [20.8, 46.5], [16, 51], [12, 52]], '#9e3655', { sz: 0.95, n: 26 });
    });
    m.hueso = CABEZA;
    // El pelo cubre toda la cabeza, con la raya al medio y las ondas peinadas hacia el moño.
    const cana = (u, z, k = 1) => { const a = mezcla(-3.15, 3.15, u), f = Math.sqrt(Math.max(0, 1 - (z / 29.6) ** 2)), o = (1.1 * Math.sin(Math.abs(a) * 11 + z * 0.1) + 2.4 * tope(Math.abs(a) / 0.24) * tope(1.9 - Math.abs(a))) * f; return [(31.6 + o) * f * k * Math.sin(a) * (1 + 0.04 * tope(Math.abs(a) - 1.2)), 71 + (27.9 + o) * f * k * Math.cos(a), z - 0.6]; };
    const borde = (u) => { const a = Math.abs(mezcla(-3.15, 3.15, u)); return a < 1.75 ? mezcla(15.5, 7, paso(0, 1.75, a)) : mezcla(7, -13, paso(1.75, 2.75, a)); };
    m.pon(sabana(84, 16, (u, v) => cana(u, mezcla(-29.6, borde(u), v ** 1.4))), '#bdb6c7');
    for (const l of [-1, 1]) {
      // El fleco, partido al medio: dos ondas que bajan a las sienes y se esconden tras la oreja.
      m.tubo([[1.6 * l, 96.5, 12.5], [9 * l, 93.6, 17], [18 * l, 87, 17.4], [25.6 * l, 78, 13.4], [29.4 * l, 69, 8], [29.4 * l, 61.5, 3]], tabla([[0, 3.6], [0.25, 7.4], [0.55, 7.8], [0.8, 5.4], [1, 2.4]]), '#cbc4d4', { n: 14, tramos: 26 });
      m.tubo([[1.2 * l, 98, 6], [11 * l, 96.5, 9], [21 * l, 89.6, 8.6], [28.6 * l, 79, 5]], tabla([[0, 3], [0.35, 6], [0.7, 6], [1, 3]]), '#c4bccd', { n: 12, tramos: 20 });
    }
    m.torno([[0, -7], [8.6, -5.6], [10.8, 0.4], [9, 6.2], [4.6, 9.2], [0, 9.8]], '#cbc4d4', { y: 104, z: -5, n: 24 }).torno([[9.4, -1.7], [11.2, 0], [9.4, 1.7]], '#a59db1', { y: 99.6, z: -5, n: 24 });
    m.sin(() => m.tubo(Array.from({ length: 22 }, (_, i) => { const q = i / 21, a = q * 9; return [Math.sin(a) * 9.2 * (1 - q), 107 + 6 * q, -5 + Math.cos(a) * 9.2 * (1 - q)]; }), 0.55, '#a59db1', { n: 5, tramos: 50 }));
    m.cil(0.8, 0.8, 27, ROJO, { x: 0.6, y: 105.4, z: -4, rz: 1.15, n: 6 }).esfera(2.4, ORO, { x: -11.8, y: 111, z: -4, n: 10 });
    lentes(m, '#8a4a2a', 6.2);
  },
  pescador(m) {
    const R = { rayas: ['#f4f1e6', '#2f6f9a'], vueltas: 3, manga: '#f4f1e6' };
    base(m, { orejas: 'ala', cejas: '#a9a2b4', pantalon: '#e9ad33', bota: '#2f7a5c', suela: '#1f5540', canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-27, 33, 4], mano: [-20.5, 25, 13.5], dedos: [0.75, -0.55, 0.36], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...R, codo: [27, 34, 6], agarra: { p: [23.8, 28.8, 20.6], eje: [4, 11, 10] }, dedos: [-0.35, -0.5, 0.6] }] }, () => {
      rayada(m, ['#f4f1e6', '#2f6f9a'], 4);
      peto(m, '#efb63c', { alto: 41, hebilla: '#4a5560' });
      m.sin(() => tela(m, reparte(-8, 8, 6), () => 27, (x) => 17.5 + 0.03 * x * x, enTorso(), 1.2, '#d99a26'));
    });
    m.hueso = CABEZA;
    // La barba, en mechones, y el bigote encima.
    for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
    bigote(m, '#e2dce6', 0.9);
    sombrero(m, { ala: '#e3b355', copa: '#edc56e', cinta: '#3f8a63', de: 'paja', r1: 43, alto: 19, alza: (a, v) => -v * v * 2.2 + Math.sin(a * 3) * 0.8 * v });
  },
  globero(m) {
    base(m, { orejas: 'ala', bigote: true, pantalon: '#1c7280', bota: '#7a3b26', brazos: [{ manga: '#fff6e6', puno: ROJO }, { manga: '#fff6e6', puno: ROJO, codo: [28, 38, 5], agarra: { p: [33, 52, 14], eje: [0.15, 1, 0.05] }, dedos: [0.2, 0.5, 1], palmas: true }] }, () => {
      prenda(m, '#fff6e6', 15);
      saco(m, '#e0503a', { abre: 0.24, y0: 15.4, escote: 33, filo: '#b93a28' });
      for (const y of [22, 29, 36]) boton(m, 0, y, 1.3, ORO, 0.3);
      m.esfera(1, '#1d2b45', { x: -4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 }).esfera(1, '#1d2b45', { x: 4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 });
    });
    bigote(m, '#7a4526', 1);
    PIEZAS.globero.gorro(m);
    m.hueso = SUELTO;
    const GL = [[27, 125, 0, '#2f8fd0', 1.04], [52, 129, -4, '#f2a32c', 1.04], [40, 108, 15, '#f58aa2', 1.08], [66, 107, 6, '#1f9f86', 1], [54, 92, 19, '#e4442f', 0.96]];
    for (const [x, y, z, base, k] of GL) {
      // (878) De gajos, más oscuros junto al nudo, donde el hule está menos estirado: eran bolas de un solo color.
      const c = m.tinte?.(base) ?? base, G = [mezclaColor(c, '#5a1230', 0.13), c, mezclaColor(c, '#ffffff', 0.24)], gajos = (X, Y, Z) => mezclaColor(G[Math.floor((Math.atan2(Z, X) / Math.PI + 1) * 5 + 0.01) % 2 ? 2 : 1], G[0], sua(4, -15, Y));
      m.torno([[0, -17], [2.2, -15.6], [5.4, -12.6], [8.6, -8.4], [11.2, -3.4], [12.6, 1.4], [12.8, 5], [12, 8.6], [10.2, 11.6], [7.4, 14], [3.9, 15.5], [0, 16]], gajos, { x, y, z, s: k, n: 30 }).cil(2.6, 0.7, 2.6, c, { x, y: y - 17.6 * k, z, n: 10 });
      m.sin(() => {
        m.esfera(1, '#ffffff', { x: x - 6.4 * k, y: y + 7 * k, z: z + 8.2 * k, sx: 1.6, sy: 3.4, sz: 1, rz: -0.5, n: 10 });
        m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 18, 0.55), mezcla(14, z, 0.5)], [x, y - 18 * k, z]], 0.42, '#5a3320', { n: 5, tramos: 10 });
      });
    }
  },
  maestra(m) {
    base(m, { cola: false, pestanas: true, bota: '#7a2f36', copete: true, brazos: [-1, 1].map((l) => ({ manga: '#f2a32c', puno: '#fff1d8', codo: [27 * l, 31, 7], mano: [15.5 * l, 22.5, 19.5], dedos: [-0.42 * l, 0.88, 0.2], palma: [0, 0.1, 1], cierra: 0.2 })) }, () => {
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
    base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: '#232b52', bota: '#2a1a22', brazos: [{ manga: PIEZAS.musico.mangas[0], puno: ORO, codo: [-29, 32, 12], mano: [-11, 31, 31.5], dedos: [0.86, -0.5, -0.06], palma: [0, -0.1, -1], cierra: 0.4 }, { manga: PIEZAS.musico.mangas[1], puno: ORO, codo: [29, 32, 6], agarra: { p: [28.5, 37, 25.4], eje: [0.932, 0.362, 0.02] }, dedos: [0, 0, 1], palma: [-0.3, 1, 0] }] }, () => {
      prenda(m, '#fff6e6', 17);
      PIEZAS.musico.pecho(m);
      m.torno([[21.6, 15.5], [24.8, 16], [25.6, 20.4], [24, 21]], '#c4392e', { sz: FONDO + 0.02, n: 30 });
      PIEZAS.musico.cuello(m);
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
    PIEZAS.musico.gorro(m);
  },
  osezna(m) {
    base(m, { cola: false, pestanas: true, bota: '#b03a5a', ...(SE_SIENTAN.includes('osezna') && { suela: '#ffe9e4' }), cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: '#f389ab', largo: 0.4, codo: [26 * l, 33, 2], mano: [27.6 * l, 22, 7], dedos: [0.3 * l, -0.9, 0.3], palma: [-0.35 * l, -0.2, -0.9], cierra: 0.42 })) }, () => {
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
    base(m, { boca: 'diente', copete: true, pantalon: '#178489', bota: '#e0503a', suela: '#fff1d8', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [31, 43, 19], eje: [0, 1, 0] }, palmas: true }] }, () => {
      rayada(m, ['#fff6e6', '#e0503a'], 4);
      peto(m, '#178489');
      m.sin(() => tela(m, reparte(-6, 6, 6), () => 36, (x) => 29.5 + 0.03 * x * x, enTorso(), 1.5, '#12696e'));
    });
    // Las aspas del rehilete, que giran; el palito es una prenda (`palo`), para poder guardarlo entero.
    m.hueso = SUELTO;
    for (let i = 0; i < 8; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * Math.PI) / 4 }, () => m.pon(new T.ConeGeometry(3.6, 13, 4, 1), [ROJO, ORO, '#2f8fd0', '#f7f1e3'][i % 4], { y: 7.4, sz: 0.36 }));
    m.esfera(2.2, ORO, { x: 31, y: 74, z: 22.4, n: 10 });
  },
  /** La osezna, vestida de María para la posada: su traje completo, no algo puesto encima del vestido. */
  maria(m) {
    const T1 = '#f6b6c4', M1 = '#5f9be6';
    base(m, { cola: false, capucha: M1, pestanas: true, bota: '#b98a5a', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: T1, puno: '#fff4e6', largo: 0.82, codo: [26 * l, 33, 5], mano: [24 * l, 23, 12], cierra: 0.3 })) }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 27.5, y: 6, capas: [[7.2, 1.8, '#fff4e6']] });
      m.torno([[23.4, 29.6], [24.9, 30.2], [24.9, 32.4], [23.2, 33]], M1, { sz: 0.92, n: 34 }).tubo([[4, 31, 22.4], [5.4, 24, 24.6], [4.6, 17, 26]], (t) => 1.7 - 0.5 * t, M1, { n: 7, tramos: 8 });
      manto(m, M1, '#fff8ec');
    });
  },
  /** La novia: vestido marfil con encaje rosa, velo desde la corona de flores hasta la falda. */
  novia(m) {
    const T1 = '#fff0f3', F = '#f7b3c8';
    base(m, { cola: false, pestanas: true, bota: '#f1c3cf', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: T1, puno: F, largo: 0.5, codo: [27 * l, 32, 6], mano: [18 * l, 24, 19] })) }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 32, y: 5, capas: [[7.4, 2.6, '#ffffff'], [10.6, 1.4, F], [18, 1.6, '#ffffff'], [30, 2.4, F]] });
      m.torno([[13, 44.5], [19.6, 45], [19.2, 48], [12, 52]], '#ffffff', { sz: 0.95, n: 26 });
      m.sin(() => [-10, -5, 0, 5, 10].forEach((x) => m.esfera(1.5, F, { x, y: 45.8, z: enTorso()(x, 45.8) + 1.5, n: 8 })));
    });
    m.hueso = CABEZA;
    const velo = (u, v) => {
      const a = mezcla(-1, 1, u) * mezcla(0.62, 1.2, paso(0, 0.4, v)), f = tope(v / 0.42) * 1.5708, w = tope((v - 0.42) / 0.58), o = 1.4 * Math.sin(u * 26) * w;
      return [Math.sin(a) * mezcla(35, 36 + 3 * w, tope(v / 0.42)), mezcla(71, 14, w) + 31.4 * Math.cos(a) * Math.cos(f), 1 - (34.5 + o) * Math.sin(f) * mezcla(1, Math.cos(a * 0.55), 0.7) + 3 * w];
    };
    // La tela por sus dos caras, sin contorno: con una sola, por detrás se veía el café del contorno.
    m.sin(() => m.pon(sabana(44, 26, velo), '#ffffff').pon(sabana(44, 26, (u, v) => velo(1 - u, v)), '#ffffff'));
    m.tubo(Array.from({ length: 41 }, (_, i) => velo(i / 40, 1)), 1.1, F, { n: 6, tramos: 80 });
    for (const u of [0, 1]) m.tubo(Array.from({ length: 20 }, (_, i) => velo(u, i / 19)), 1, F, { n: 6, tramos: 50 });
    for (let i = 0; i < 9; i++) {
      const a = mezcla(-0.66, 0.66, i / 8), [x, y, z] = enCofia(a, 5, 1.02), c = ['#ffffff', F, '#fff4de'][i % 3];
      m.en({ x, y, z: z + 1, rz: -a, rx: -0.75 }, () => { for (let k = 0; k < 5; k++) m.esfera(1, c, { x: Math.cos(k * 1.257) * 3, y: Math.sin(k * 1.257) * 3, sx: 2.6, sy: 2.6, sz: 1.4, n: 9 }); m.esfera(1.6, ORO, { z: 1.2, n: 8 }); });
    }
  },
  /** El novio: chaqueta azul de noche, camisa clara, corbatín y su flor en la solapa. */
  novio(m) {
    const T1 = '#2e3d66';
    base(m, { copete: true, pantalon: '#26304f', bota: '#2a1a22', brazos: [-1, 1].map((l) => ({ manga: T1, puno: '#fff6e6', codo: [28 * l, 32, 6], mano: [24 * l, 23, 13] })) }, () => {
      prenda(m, '#fffaf0', 15);
      saco(m, T1, { abre: 0.3, y0: 14, escote: 29, filo: '#46588c' });
      for (const y of [21, 28, 35]) boton(m, 0, y, 1.2, '#2e3d66', 0.2);
      for (const l of [-1, 1]) m.esfera(1, '#c4392e', { x: 5 * l, y: 47, z: 17.4, sx: 5, sy: 3.4, sz: 2, rz: 0.2 * l, n: 12 });
      m.esfera(2, '#9e2b22', { x: 0, y: 47, z: 18.6, n: 10 });
      m.sin(() => { const [x, y, z] = enRopa(0.72, 40, 2.4); for (let k = 0; k < 5; k++) m.esfera(1, '#ffffff', { x: x + Math.cos(k * 1.257) * 2.2, y: y + Math.sin(k * 1.257) * 2.2, z, sx: 1.9, sy: 1.9, sz: 1.2, n: 8 }); m.esfera(1.3, ORO, { x, y, z: z + 1, n: 8 }); });
    });
  },
  /** La que cumple aniversario: vestido rojo de fiesta con encaje, collar de perlas y una rosa junto a la oreja. */
  dama(m) {
    const T1 = '#c33a5a', F = '#fff0e4';
    base(m, { cola: false, pestanas: true, bota: '#a32c49', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: T1, puno: F, largo: 0.42, codo: [27 * l, 32, 6], mano: [18 * l, 24, 19] })) }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 32, y: 5, capas: [[7.2, 2.4, F], [17.6, 1.3, '#dd6680'], [29.6, 2.2, ORO]] });
      m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], F, { sz: 0.95, n: 26 });
      m.sin(() => { for (let i = -5; i <= 5; i++) { const x = i * 2.5, y = 42.6 + 0.07 * x * x; m.esfera(1.35, '#fffaf2', { x, y, z: enTorso()(x, y) + 1.6, n: 9 }); } });
    });
    m.hueso = CABEZA;
    m.en({ x: -20, y: 92, z: 13, rz: 0.35, ry: -0.5, rx: -0.4 }, () => rosa(m, '#d8345a', 1.25));
  },
  /** El que cumple aniversario: saco gris, camisa blanca, corbata del color del vestido de ella y la misma rosa en la solapa. */
  galan(m) {
    const T1 = '#59606f';
    base(m, { pantalon: '#474d5a', bota: '#3a2620', brazos: [-1, 1].map((l) => ({ manga: T1, puno: '#fffaf0', codo: [28 * l, 32, 6], mano: [24 * l, 23, 13] })) }, () => {
      prenda(m, '#fffaf0', 15);
      saco(m, T1, { abre: 0.34, y0: 14, escote: 27, filo: '#7a8293' });
      m.sin(() => {
        const z = (y) => enTorso()(0, y) + 1.7;
        m.esfera(1, '#b22f4e', { y: 46.4, z: z(46.4) + 0.5, sx: 3.1, sy: 2.7, sz: 1.7, n: 12 });
        m.tubo([[0, 45, z(45)], [0, 38, z(38) + 0.3], [0, 30.5, z(30.5) + 0.4], [0, 27.4, z(27.4) + 0.2]], (t) => (t < 0.8 ? 1.7 + 1.6 * t : 2.98 - 11 * (t - 0.8)), '#c33a5a', { n: 10, tramos: 20 });
        const [x, y, zz] = enRopa(0.72, 40, 2.4);
        m.en({ x, y, z: zz, ry: 0.5 }, () => rosa(m, '#d8345a', 0.5));
      });
    });
  },
  /** El osezno, de José: túnica, manto con su cordón y el bastón. */
  jose(m) {
    const T1 = '#a9743f', M1 = '#ecd9b4', C1 = '#7a4a28';
    base(m, { cola: false, capucha: M1, boca: 'diente', bota: '#8a5a34', cejas: '#d2ab8c', brazos: [{ manga: T1, puno: M1, largo: 0.82, codo: [-26, 33, 5], mano: [-24, 23, 12] }, { manga: T1, puno: M1, largo: 0.82, codo: [28, 33, 6], agarra: { p: [35, 38, 17], eje: [0.03, 1, 0] }, fija: true }] }, () => {
      prenda(m, T1, 26);
      falda(m, T1, { r: 27.5, y: 6, capas: [[7.2, 2, M1]] });
      m.torno([[23.4, 29.8], [24.7, 30.3], [24.7, 32], [23.2, 32.6]], C1, { sz: 0.92, n: 34 }).tubo([[-5, 31, 22.2], [-6.6, 24, 24.4], [-5.6, 17.5, 25.8]], 1.1, C1, { n: 6, tramos: 8 });
      manto(m, M1, '#cfae78');
    });
    // El cordón que sujeta el manto a la frente.
    m.hueso = CABEZA;
    m.tubo(Array.from({ length: 49 }, (_, i) => {
      // Un aro casi a nivel, pegado a la tela: en cada dirección se busca dónde está la capucha a esa altura.
      const b = (i / 48) * 6.2832;
      let R = 0;
      for (let paso = 16; paso > 0.02; paso /= 2) {
        const q = R + paso, z = q * Math.cos(b), [, alto] = enCofia(0, z), [ancho] = enCofia(Math.PI / 2, z), y = 93.6 + 0.08 * z;
        if (Math.abs(z) < 31 && ((q * Math.sin(b)) / ancho) ** 2 + ((y - 71) / (alto - 71)) ** 2 < 1) R = q;
      }
      return [Math.sin(b) * (R + 0.5), 93.6 + 0.08 * R * Math.cos(b), Math.cos(b) * (R + 0.5)];
    }), 1.9, C1, { n: 8, tramos: 100 });
    m.hueso = MANO_D;
    m.tubo([[34.2, 1, 17], [35, 38, 17], [35.8, 70, 16.6], [37, 86, 16]], (t) => 1.5 + 0.5 * t, '#7d4d2a', { n: 8, tramos: 14 }).esfera(3, '#8f5a32', { x: 37.2, y: 87, z: 16, sy: 0.9, n: 10 });
  },
  cartero(m) {
    base(m, { orejas: 'lado', cejas: false, pantalon: '#27406f', bota: '#33221f', brazos: [{ manga: '#3f78c4', puno: ORO }, { manga: '#3f78c4', puno: ORO, codo: [28, 32, 8], mano: [25, 28, 21], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], cierra: 0.12 }] }, () => {
      prenda(m, '#3f78c4', 15);
      m.torno([[24, 18.5], [25.6, 19], [25.6, 22.4], [24, 23]], '#26355a', { sz: FONDO + 0.02, n: 30 });
      PIEZAS.cartero.pecho(m);
      correa(m, [[-1.1, 50.2], [-0.65, 47.4], [0, 38], [0.45, 30], [0.95, 23], [1.5, 20.5], [2.1, 24], [2.9, 33.5], [3.6, 43], [4.4, 49.6], [5.18, 50.2]], 1.8, CUERO);
      m.bloque(8, 18, 20, '#a5622f', { x: 27.5, y: 15, z: 1, r: 2 }).bloque(8.8, 9, 21, '#8a4e24', { x: 27.6, y: 20.5, z: 1, r: 2 });
      m.torno([[13, 45], [18.2, 46], [17.6, 49], [12, 52]], '#2d5fa6', { sz: 0.95, n: 24 });
    });
    PIEZAS.cartero.gorro(m);
    m.hueso = SUELTO;
    m.en({ x: 22.5, y: 37.4, z: 27.4, rx: -0.2, ry: -0.2, rz: -0.12 }, () => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, ROJO, { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 })));
  },
  /** El del Observatorio, con su suéter de noche. Sale solo en los retratos, no en el valle. */
  astronomo(m) {
    const NOCHE = '#2f3f86', B = { manga: NOCHE, puno: ORO };
    base(m, { orejas: 'lado', copete: true, boca: 'abierta', pantalon: '#6b4a34', bota: '#33293f', cejas: '#d2ab8c', brazos: [B, B] }, () => {
      prenda(m, NOCHE, 17, { borde: ORO });
      m.torno([[13, 45], [18.4, 46.4], [18.8, 49.4], [16, 52.6], [12, 53]], '#f0812e', { sz: 0.95, n: 28 });
      m.sin(() => {
        for (const [x, y, r] of [[0, 33, 6.4], [-11.4, 40, 2.4], [11, 26, 2.8], [-9.4, 24.4, 1.9], [9.6, 40.6, 1.8]]) {
          const c = Array.from({ length: 11 }, (_, i) => { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; return [x + Math.sin(a) * q, y + Math.cos(a) * q]; });
          const f = new T.Shape(c.map(([p, q]) => new T.Vector2(p, q))), g = new T.ShapeGeometry(f), p = g.attributes.position;
          for (let i = 0; i < p.count; i++) p.setZ(i, enTorso()(p.getX(i), p.getY(i)) + 0.7);
          g.computeVertexNormals();
          m.pon(g, '#ffe08a');
        }
      });
    });
  },
  /** El tallador de las medallas: camisa remangada, delantal de cuero con su lápiz y boina. Sale solo en los retratos, no en el valle. */
  tallador(m) {
    const TELA = '#e9dcc0', D = '#a8623a', H = '#7d4426', B = { manga: TELA, puno: '#2b7f86' }, baja = (a) => 13.5 + 5 * tope((Math.abs(a) - 0.8) / 0.6) ** 2;
    base(m, { orejas: 'lado', cejas: '#d2ab8c', pantalon: '#33506b', bota: '#6b4028', brazos: [B, B] }, () => {
      prenda(m, TELA, 15);
      m.torno([[12, 46.4], [17.4, 47.4], [17.2, 50], [12.6, 52.4]], '#2b7f86', { sz: 0.95, n: 28 });
      pano(m, -1.4, 1.4, (a) => mezcla(43, 29.4, paso(0.44, 0.74, Math.abs(a))), baja, 1.7, D, 40, 9);
      m.tubo(Array.from({ length: 25 }, (_, i) => { const a = mezcla(-1.4, 1.4, i / 24); return enRopa(a, baja(a), 1.6); }), 0.85, H, { n: 7, tramos: 60 });
      correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.4, H, 1.6);
      for (const l of [-1, 1]) correa(m, [[0.44 * l, 42.4], [0.6 * l, 47.4], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, H, 0.8);
      // El bolsillo del pecho, con el lápiz asomado.
      m.sin(() => { const Q = (x, y) => enTorso(2)(x, y); tela(m, [-6, -3, 0, 3, 6], () => 39.6, () => 32.4, Q, 0.5, '#bd744a'); tela(m, [-6, -3, 0, 3, 6], () => 39.8, () => 38.4, Q, 0.9, H, 2); });
      m.cil(0.85, 0.85, 8, ORO, { x: 3, y: 41, z: enTorso(2)(3, 40) + 0.7, rx: -0.2, n: 6 }).cil(0.95, 0.95, 1.6, '#f08a7c', { x: 3, y: 45.4, z: enTorso(2)(3, 40) - 0.2, rx: -0.2, n: 8 });
    });
    m.hueso = CABEZA;
    // La banda sube por dentro de la copa: así, al ladearla, no queda una rendija por detrás.
    m.en({ y: 84.5, z: -1, rx: -0.1, rz: -0.14 }, () => {
      m.torno([[26.4, -1.6], [28.4, -0.6], [28.6, 2.6], [27.4, 3.6], [27.2, 6], [26.4, 8.4]], '#1f6168', { sz: 0.92, n: 36 });
      m.en({ x: 2.2, y: 3.4 }, () => m.torno([[26, -0.6], [29.6, 2], [30.8, 5.4], [29.6, 9], [25, 12], [17, 14.2], [8, 15.2], [0, 15.4]], '#2b7f86', { sz: 0.92, n: 38 }).cil(1.2, 1.5, 3.4, '#1f6168', { y: 16.4, n: 10 }));
    });
  },
  /** El de la barra de abajo: asomado al borde, con su farol. Sale solo en su retrato (retratos.mjs), no en el valle. */
  farolero(m) {
    base(m, { boca: 'abierta', copete: true, bota: '#6f3f24', brazos: [{ codo: [-26.5, 33, 3] }, { codo: [30, 42, 8], agarra: { p: [40, 60, 19], eje: [0.95, 0, -0.3] }, dedos: [0.1, 0.1, 1], palma: [0, -1, 0.1] }] }, () => {
      bufanda(m);
      m.sin(() => tela(m, [-10, -6, 0, 6, 10], () => 48, linea([[-10, 47], [0, 33], [10, 47]]), torsoZ(), 1.6, ROJO));
    });
    m.hueso = SUELTO;
    const H = '#3a2a2a', x = 40, z = 19;
    // El asa pasa por dentro del puño y se ve entera por debajo: el farol cuelga de ella.
    m.tubo([[x - 7.4, 42.4, z], [x - 7, 50, z], [x - 4.6, 57.6, z], [x, 60, z], [x + 4.6, 57.6, z], [x + 7, 50, z], [x + 7.4, 42.4, z]], 0.95, H, { n: 7, tramos: 22 });
    m.en({ y: -9.4 }, () => {
      m.torno([[0, 58.6], [1.9, 58], [2.5, 56], [8.6, 52.6], [8.8, 51.4], [0, 51.4]], H, { x, z, n: 20 }).cil(5.9, 5.9, 12, ['#ffb648', '#fff0b8'], { x, y: 45.4, z, n: 20 }).torno([[0, 40], [8.6, 40], [8.8, 38.6], [7.6, 37.6], [0, 37.6]], H, { x, z, n: 20 });
      for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.5708; m.cil(0.75, 0.75, 12, H, { x: x + Math.sin(a) * 6.7, y: 45.4, z: z + Math.cos(a) * 6.7, n: 6 }); }
    });
  },
};
function lentes(m, color, r) {
  m.hueso = CABEZA;
  m.sin(() => {
    for (const l of [-1, 1]) {
      m.pon(new T.TorusGeometry(r, 0.85, 8, 26), color, { x: 11 * l, y: 72.4, z: 28.6, ry: 0.24 * l });
      m.tubo([[(11 + r) * l, 73, 27.2], [24 * l, 75, 18.5], [29.6 * l, 77.6, 7], [29 * l, 82, -1]], 0.75, color, { n: 6, tramos: 8 });
    }
    m.tubo([[-11 + r, 73, 29.6], [0, 74.6, 31], [11 - r, 73, 29.6]], 0.8, color, { n: 6, tramos: 6 });
  });
}
function bigote(m, color, k) {
  m.hueso = CABEZA;
  for (const l of [-1, 1]) m.tubo([[0.6 * l, 62.2, 33.4], [6 * k * l, 60.4, 32.6], [12 * k * l, 58.6, 28.6], [17.4 * k * l, 60.6, 24], [19.6 * k * l, 65, 22.4]], (t) => 0.7 + 3.3 * k * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.8, color, { n: 10, tramos: 18 });
}
/** Sombrero de ala ancha: la copa abraza la cabeza y las orejas asoman por el ala, a los lados. */
function sombrero(m, { ala: a, copa, cinta, r1, alto, alza, punta = 0.8, de = null }) {
  m.hueso = CABEZA;
  m.de = de;
  m.en({ y: 85.8, z: -1, rx: -0.07 }, () => {
    ala(m, a, { r0: 13, r1, alza, sz: 0.94, grueso: 2.2 });
    m.torno([[24.4, -0.4], [24.8, 1], [mezcla(23.4, 22 * punta, 0.35), alto * 0.5], [22 * punta, alto * 0.86], [22 * punta - 3.5, alto], [5, alto * 0.965], [0, alto * 0.95]], copa, { sz: 0.94, n: 32 });
    m.torno([[24.6, 0.4], [25.7, 1.2], [mezcla(23.9, 22 * punta, 0.22) + 1, 7], [mezcla(23.9, 22 * punta, 0.24), 7.6]], cinta, { sz: 0.94, n: 32, de: 'algodon' });
  });
  m.de = null;
}
function base(m, o, ropa) {
  m.sentado = Boolean(o.sentado);
  m.pisada = o.patas ? null : o.bota ? 'bota' : 'pata';
  const alza = (f) => (o.sentado ? m.en({ y: -9 }, f) : f());
  if (o.patas) o.patas(m); else patas(m, o);
  alza(() => {
    m.hueso = CUERPO;
    if (o.traje) m.sin(() => m.torno(TORSO, o.traje === true ? PELO : o.traje, { sz: FONDO, n: 14 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 10 })); else m.torno(TORSO, PELO, { sz: FONDO, n: 30 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });
    if (o.cola !== false) m.esfera(5.6, PELO, { y: 18, z: -21, n: 12 });
    if (o.pantalon && !o.sentado) m.torno([[0, 7.5], [9, 7.6], [17, 9.4], [21.6, 13.5], [23.2, 18], [22, 22], [0, 23]], o.pantalon, { sz: FONDO + 0.02, n: 30 });
    ropa?.();
    const [a, b] = o.brazos ?? [{}, {}];
    brazo(m, -1, a);
    brazo(m, 1, b);
    cabeza(m, o);
  });
  m.hueso = CUERPO;
}
/** Por dónde gira el hueso de los ojos, dentro de la cabeza. */
const OJO_Z = 20;
// Un trozo «sin contorno»: ojos, bocas y bordados, que ya son línea.
Modelo.prototype.sin = function (f) {
  const h = this.hueso, n = this.partes.length, a = this.bordado;
  this.bordado = true;
  f(this);
  this.bordado = a;
  for (const p of this.partes.slice(n)) p.attributes.hueso.array.fill(100 + (p.attributes.hueso.array[0] % 100));
  this.hueso = h;
  return this;
};


const PIEL_OSO = new Set(['#4a9dc8', '#fffaf2', '#fff1e3', '#f7a68e', '#ee9f88', '#f0a58c', '#fff0e2', '#b98a66', '#9bd0ea', '#b0dbf0', '#fbdccb', '#d2ab8c', '#e9bfa6']), LISO = new Set(['#2a1512', '#ffffff', '#120f12']);
const PALMA = new Set(['#efc968', '#f3d57f', '#e8c67c']); // los sombreros de palma que no lo dicen con `de`
const HS = { h: 0, s: 0, l: 0 }, CC = new T.Color();
/** De qué es cada pieza de un oso: [material, cuánto se le nota]. 255 es la piel: lisa, solo luz. */
export const deQueEs = (c, de, enCara, hueso) => {
  if (de) return [CAPAS[de], { mimbre: 235, corteza: 200, paja: 190 }[de] ?? 130];
  if (!c) return enCara ? [0, 0] : [255, 0]; // de varios colores: solo la luz
  if (hueso === 2 && PALMA.has(c)) return [CAPAS.paja, 190];
  if (LISO.has(c) || (enCara && !PIEL_OSO.has(c))) return [0, 0];
  if (PIEL_OSO.has(c)) return [255, 0];
  if (TELAS[c]) return [CAPAS[TELAS[c][0]], TELAS[c][1]];
  const { h, s, l } = CC.set(c).getHSL(HS, T.SRGBColorSpace), g = h * 360;
  if (l < 0.13) return [0, 0];
  if (hueso === 2 && ((s < 0.3 && l > 0.5 && l < 0.86) || (g > 8 && g < 38 && l < 0.42))) return [255, 0]; // la barba, el moño y el bigote
  if (c === '#9ed0e2' || c === '#62b4dc') return [CAPAS.algodon, 55]; // el camisón, casi liso
  if (g > 34 && g < 56 && s > 0.6 && l < 0.72) return [255, 0]; // hebillas, botones y lo dorado
  return c === '#2b3a72' ? [CAPAS.mezclilla, 150] : g > 10 && g < 38 && l < 0.42 ? [CAPAS.cuero, 130] : [CAPAS.algodon, 120];
};
/** Un animal: todo piel, menos los ojos y lo negro. */
export const pelaje = (c) => [c && LISO.has(c) ? 0 : 255, 0];
const sua = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** La sombra de los pliegues, fija en la malla: bajo la barbilla, en la axila, entre las piernas y donde nace cada oreja. */
function pliegues(g, sentado) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, H = g.attributes.hueso.array, Q = g.attributes.piel.array, dy = sentado ? -9 : 0;
  for (let i = 0; i < H.length; i++) {
    const h = Math.floor(H[i] % 100), x = P[i * 3], y = P[i * 3 + 1] - dy, z = P[i * 3 + 2], nx = N[i * 3] * Math.sign(x), ny = N[i * 3 + 1], ax = Math.abs(x); let o = 1;
    if (h === 1 || h === 17) { o *= 1 - 0.62 * sua(35, 50, y) * sua(-4, 8, z + 8); o *= 1 - 0.55 * sua(13, 22, ax) * sua(16, 30, y) * sua(51, 42, y); o *= 1 - 0.4 * Math.max(0, -ny); }
    else if (h === 2) o *= 1 - 0.5 * Math.max(0, -ny) ** 0.8 * sua(66, 47, y);
    else if (h === 15 || h === 16) o *= 1 - 0.35 * sua(0.2, -0.8, ny);
    else if (h === 3 || h === 4 || (h > 8 && h < 13)) o *= 1 - 0.6 * Math.max(0, -nx) * sua(12, 28, y);
    else if (h === 5 || h === 6 || h === 13 || h === 14) { o *= 1 - 0.4 * sua(5, 15, y); o *= 1 - 0.4 * Math.max(0, -nx); o *= 1 - 0.55 * sua(5, -0.5, y); }
    Q[i * 4 + 3] = 255 * o;
  }
}
/** (870) La piel de los osos es lisa y su ropa, de tela. Ningún color sale quemado ni con brillo de barniz: la luz se reparte por la forma. */
const materialOso = (op = {}, cabeza = '', brillo = '') => mate(op, {
  liso: true, // (869) el grano del paisaje no les toca: la tela de la ropa va aquí, pegada al oso aunque se doble
  cabezaV: 'attribute vec4 piel; attribute float talla; varying vec4 vOso; varying vec3 vBind;', vertice: 'vOso = vec4(piel.x*255., piel.yzw); vBind = position*(talla > 0. ? talla : 1.);', // `talla`: una-pieza.js
  color: `
  float hondo = vOso.w; int capaO = int(vOso.x + .5);
  if (capaO > 0 && capaO < 200) {
    vec3 m = MODO[capaO]; if (float(capaO) < CAPA_MIMBRE) m.x *= .085; /* (878) los materiales del paisaje, a la talla de un oso */ vec3 dx = dFdx(vBind), dy = dFdy(vBind), nb = abs(normalize(cross(dx, dy))), Px = dFdx(vViewPosition), Py = dFdy(vViewPosition);
    float R2 = max(dot(vBind.xz, vBind.xz), 30.), vueltas = max(1., floor(170.*m.x + .5))/6.28318, arriba = smoothstep(.62, .9, nb.y);
    float lod = .5*log2(max(max(dot(dx, dx), dot(dy, dy)), 1e-9)*m.x*m.x) + LADO_GRANO - .2, fuerza = vOso.y*(1. - .8*smoothstep(1.5, 4., lod));
    vec2 u = vec2(atan(vBind.x, vBind.z)*vueltas, vBind.y*m.x), ux = vec2((vBind.z*dx.x - vBind.x*dx.z)/R2*vueltas, dx.y*m.x), uy = vec2((vBind.z*dy.x - vBind.x*dy.z)/R2*vueltas, dy.y*m.x);
    if (vOso.z > .002) { // en una manga o en un palo, a lo largo de él
      bool palo = float(capaO) == CAPA_MADERA; float g = (vOso.z*255. - 1.)/254., n = palo ? 1. : max(1., floor(54.*m.x + .5)), l = palo ? vBind.y : length(vBind - vec3(sign(vBind.x)*16.5, 43.5, 1.));
      u = vec2(g*n, l*m.x); ux = vec2(dFdx(g)*n, dFdx(l)*m.x); uy = vec2(dFdy(g)*n, dFdy(l)*m.x); arriba = 0.;
    }
    vec4 a = textureLod(uGrano, vec3(u, float(capaO)), lod) - .5; vec2 hs = vec2(dot(a.yz, ux), dot(a.yz, uy));
    if (arriba > .01) { vec4 b = textureLod(uGrano, vec3(vBind.xz*m.x, float(capaO)), lod) - .5; a = mix(a, b, arriba); hs = mix(hs, vec2(dot(b.yz, dx.xz*m.x), dot(b.yz, dy.xz*m.x)), arriba); }
    diffuseColor.rgb *= 1. + a.x*m.y*fuerza*1.15;
    // El relieve, con el oso doblado como esté: la pendiente se pasa a la pantalla y de ahí a la normal.
    float esc = sqrt(dot(Px, Px)/max(dot(dx, dx), 1e-9)); vec3 r1 = cross(Py, normal), r2 = cross(normal, Px); float det = dot(Px, r1);
    normal = normalize(abs(det)*normal + sign(det)*(hs.x*r1 + hs.y*r2)*esc*m.z*fuerza*150.*(gl_FrontFacing ? 1. : -1.));
  }`,
  brillo: `float mira = max(dot(normal, normalize(vViewPosition)), 0.);
    if (capaO == 0) {
      float borde = pow(1. - mira, 2.6);
      outgoingLight = max(outgoingLight, diffuseColor.rgb*mix(vec3(.50,.47,.46), vec3(.30,.34,.50), uNoche));
      outgoingLight += diffuseColor.rgb*mix(vec3(.34,.27,.2), vec3(.34,.44,.7), uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));
    } else {
      // Clara arriba y del lado del sol, tibia hacia abajo de día y azulada de noche, y más honda donde una parte toca a otra (hondo). Lo que el sol o un farol dan de verdad se suma
      // encima y se acerca al blanco sin llegar a quemarse.
      vec3 nW = normalize((vec4(normal, 0.)*viewMatrix).xyz), luzO = outgoingLight/max(diffuseColor.rgb, vec3(.03)), tono = uLuz/max(dot(uLuz, vec3(.2126, .7152, .0722)), .05); float dia = 1. - uNoche;
      float forma = smoothstep(-.66, .92, dot(nW, normalize(uLuzDe*.62 + vec3(0., .36, .2)))), sol = smoothstep(.30, .98, dot(nW, uLuzDe))*dia;
      vec3 cae = mix(mix(vec3(.55,.42,.355), vec3(.965,.945,.92), forma), mix(vec3(.12,.15,.31), vec3(.52,.59,.84), forma), uNoche);
      cae *= mix(mix(vec3(.46,.315,.255), vec3(.30,.36,.60), uNoche), vec3(1.), hondo)*mix(vec3(1.), tono, .9*uNoche*dia*(.4 + .6*forma)); // al amanecer y al atardecer, del color de la luz
      float da = 1. - exp(-max(dot(luzO, vec3(.33)) - .62, 0.)*1.6);
      cae += (tono - .52)*.19*sol*da*hondo; // el sol, tibio, solo donde de verdad le da
      outgoingLight = diffuseColor.rgb*(cae + max(1.03 - cae, 0.)*(1. - exp(-max(luzO - mix(.70, .30, uNoche), 0.)*.9))*mix(.6, 1., hondo)*mix(mix(.52, 1., uNoche), 1., forma));
    }
    if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight = mix(vec3(vColor.r + 10., vColor.gb)*.07, vec3(vColor.r + 10., vColor.gb)*1.25, uNoche);${brillo}`, cabeza: `varying vec4 vOso; varying vec3 vBind; uniform vec3 uLuzDe, uLuz;\n${cabeza}`,
});
/**
 * (670) La piel de quien lleva a otro en hombros: donde se tocan queda un poco de sombra, clara y sin borde: más oscura parecía un hueco en la nuca. Los dos son blancos y la cabeza de uno tapa el contorno del otro: sin esto parecían un solo muñeco.
 * `toca.value`, el cuerpo de arriba en cinco piezas redondas: de dónde a dónde va cada una, y su radio; `pega.value`, cuánto se marca.
 */
export const pielTocada = (toca, pega) => materialOso({ uniforms: { uToca: toca, uPega: pega } }, 'uniform vec4 uToca[10];\nuniform float uPega;', `
    if (uPega > 0.) {
      float roza = 9.;
      for (int i = 0; i < 5; i++) { vec4 a = uToca[i*2], b = uToca[i*2 + 1]; vec3 v = b.xyz - a.xyz; float h = clamp(dot(vMundo - a.xyz, v)/max(dot(v, v), 1e-4), 0., 1.); roza = min(roza, distance(vMundo, a.xyz + v*h) - mix(a.w, b.w, h)); }
      outgoingLight *= mix(vec3(1.), mix(vec3(.76,.71,.68), vec3(1.), smoothstep(-.05, .32, roza))*mix(vec3(.84,.81,.79), vec3(1.), smoothstep(0., 1.3, roza)), uPega);
    }`);
export const grosor = { value: 0.0009 };
const materialContorno = (uniforms = {}, cabeza = '', brillo = '') => {
  const m = new T.MeshBasicMaterial({ color: '#5b382e', side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { ...U, uGrosor: grosor, ...uniforms });
    // El tope va con el largo de la normal, que es el tamaño de su hueso: lo guardado (`suelta`) mide casi cero, y su contorno seguía saliendo como un puntito negro. Sirve igual suelto que junto (una-pieza.js). (817)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGrosor;\nvarying float vDeFrente;\nvarying vec3 vMundo;')
      .replace('#include <project_vertex>', '#ifndef USE_SKINNING\nvec3 objectNormal = normal;\n#endif\nfloat lejos = length((modelViewMatrix*vec4(transformed, 1.)).xyz); transformed += normalize(objectNormal)*min(lejos*uGrosor/length(modelMatrix[0].xyz), 2.6*length(objectNormal));\n#include <project_vertex>\nvDeFrente = dot(normalize(normalMatrix*objectNormal), normalize(-mvPosition.xyz));\nvMundo = (modelMatrix*vec4(transformed, 1.)).xyz;');
    // En el pliegue de un codo la piel se da la vuelta y su revés parecería contorno: una línea nunca mira de frente.
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vDeFrente;\nvarying vec3 vMundo;\n${NIEBLA}\n${cabeza}`).replace('#include <opaque_fragment>', `if (vDeFrente > .2) discard;\noutgoingLight *= mix(1., .42, uNoche);\n${brillo}\n#include <opaque_fragment>\ngl_FragColor.rgb = conNiebla(gl_FragColor.rgb, vMundo);`);
  };
  if (brillo) m.customProgramCacheKey = () => brillo;
  return m;
};
let PIEL, LINEA, TIBIA;
/** La piel y el contorno, los mismos para todo lo que vive en el valle. */
/** (876) La piel de quien va dentro del tren: de noche la entibia la lámpara de su ventana. */
export const pielEntibiada = () => (TIBIA ??= materialOso({}, '', 'outgoingLight = mix(outgoingLight, outgoingLight*vec3(1.62,1.16,.70) + vec3(.045,.022,.0), uNoche*.85);'));
/**
 * (817) La piel y el contorno de quien entra por una puerta: lo que va llegando al umbral toma el color de la luz de adentro. Sin esto la hoja de luz, que es plana, lo cortaba, y al final quedaban dos bolitas.
 * `en.value`, [x, z, seno y coseno de hacia dónde mira la puerta]; `luz.value`, los colores de esa hoja, abajo y arriba, con la altura del piso y cuánto está abierta; `dia`, por cuánto se multiplican apagada, y `azar`, a qué hora prende cada lado (camino.js: `brillo`).
 * `cuarto`: adentro no hay una hoja de luz sino el cuarto, con sus cosas. Ahí se va haciendo sombra y se pierde en ella.
 */
export const pielDePuerta = ({ en, luz, dia, azar, cuarto = false }) => {
  const u = { uPuerta: en, uLuzP: luz, uDiaP: { value: dia }, uAzarP: { value: azar }, uLuzV: U.uLuz, uFarolV: U.uFarol }, dice = 'uniform vec4 uPuerta, uLuzP[2]; uniform vec3 uDiaP, uLuzV; uniform vec2 uAzarP; uniform float uFarolV[6];', funde = `
    { vec2 rP = vMundo.xz - uPuerta.xy; float aP = dot(rP, uPuerta.zw), uP = rP.x*uPuerta.w - rP.y*uPuerta.z, kP = uLuzP[1].w*(1. - smoothstep(.22, .8, aP))*(1. - smoothstep(.7, .95, abs(uP)));
      ${cuarto ? `if (kP > 0. && fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(.16, .5, aP) + 1. - uLuzP[1].w) discard;
      outgoingLight *= mix(vec3(1.), vec3(.74, .47, .32), kP);` : `vec3 cP = mix(uLuzP[0].rgb, uLuzP[1].rgb, clamp((vMundo.y - uLuzP[0].w)/1.83, 0., 1.)); float zP = mix(uAzarP.x, uAzarP.y, clamp(uP/.93 + .5, 0., 1.)), eP = smoothstep(zP*.5, zP*.5 + .35, uFaroles)*uFarolV[1];
      cP *= mix(uDiaP*mix(vec3(1.), uLuzV, .35)*mix(vec3(1.), vec3(.24, .28, .42), uNoche), vec3(1.485, 1.122, .682), eP); outgoingLight = mix(outgoingLight, cP, kP);`} }`;
  return [materialOso({ uniforms: u }, dice, funde), materialContorno(u, dice, funde)];
};
export const pielYLinea = () => [PIEL ??= materialOso(), LINEA ??= materialContorno()];
/** (511) El bolsillo de la mochila donde va el gato, abierto por arriba y con su hebilla. */
export function bolsillo(m) {
  m.bloque(23, 31, 21, '#e8812f', { y: 29, r: 6 }).bloque(24.6, 5, 22.6, '#f4964a', { y: 43.4, r: 2.4 }).bloque(18.4, 1, 16.6, '#6b3413', { y: 45.7, r: 0.4 });
  m.bloque(1.6, 13, 13, '#f4964a', { x: -11.6, y: 25, r: 0.7 }).bloque(1.4, 11, 2.6, CUERO, { x: -12.4, y: 34, r: 0.5 }).bloque(1.6, 3.2, 3.8, ORO, { x: -12.8, y: 29.6, r: 0.6 });
}
/** Lo que se ponen encima según la época; va en el mismo esqueleto. `dy` baja la prenda en los que están sentados. */
export const PRENDAS = {
  /** Del pescador: se la quita cuando va a una fiesta. */
  cana(m) {
    m.hueso = MANO_D;
    m.tubo([[21, 21, 14], [25, 32, 24], [33, 62, 52], [38, 80, 74]], (t) => 1.5 - 0.8 * t, '#8a5230', { n: 7, tramos: 22 }).cil(3.4, 3.4, 3, '#4a5560', { x: 24, y: 29.5, z: 25.5, rz: Math.PI / 2, n: 14 });
    m.hueso = SUELTO;
    m.sin(() => m.tubo([[38, 80, 74], [38.4, 30, 77], [38.6, -26, 78]], 0.34, '#fff8ea', { n: 4, tramos: 8 }));
    m.esfera(2.7, ROJO, { x: 38.6, y: -27.5, z: 78, n: 12 }).esfera(2.72, BLANCO, { x: 38.6, y: -28.6, z: 78, sy: 0.7, n: 12 });
  },
  /** El bastón de la abuela: apoyado en el suelo; se guarda cuando necesita la mano. */
  baston(m) {
    m.hueso = FIJO;
    m.tubo([[30.5, 1, 20], [30.5, 16, 20], [30.5, 29, 20], [32.4, 33.4, 20], [38.6, 33.8, 20], [41.2, 30.4, 20]], ...PIEZAS.abuela.baston, { n: 8, tramos: 24 });
  },
  /** El palito del rehilete del osezno. */
  palo(m) {
    m.hueso = MANO_D;
    m.cil(1.05, 1.05, 40, '#fff1d8', { x: 31, y: 54, z: 19, n: 7 });
  },
  /** (511) Donde va el gato: cosido al costado de la mochila de «Tú». */
  alforja(m) {
    m.hueso = CUERPO;
    m.en({ x: -30, z: -25.5 }, () => bolsillo(m));
  },
  gorro(m, dy) {
    m.hueso = CABEZA;
    m.en({ y: 88.5 + dy, z: -1, rx: -0.12, rz: -0.1 }, () => {
      m.torno([[20.5, 0], [21.6, 3], [21, 8], [18.6, 13.4], [14.4, 18.4], [9, 21.6], [0, 23]], '#d9382f', { sz: 0.92, n: 32 });
      m.tubo([[1, 12, 0], [5, 18.6, 0], [12, 21.6, 0.8], [19, 18.4, 3], [23.6, 11.8, 6.4], [25.6, 5, 9.4]], tabla([[0, 12], [0.3, 10.6], [0.55, 7.6], [0.8, 5], [1, 3.6]]), '#d9382f', { n: 14, tramos: 18 });
      // El borde, de peluche: una sola vuelta con ondas suaves.
      m.tubo(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 6.2832; return [Math.sin(a) * 21.6, 1.4, Math.cos(a) * 20]; }), (q) => 4.7 + 0.42 * Math.sin(q * 6.2832 * 15), '#fffaf0', { n: 10, tramos: 120 });
      m.esfera(6, '#fffaf0', { x: 26.4, y: 0.4, z: 11, n: 16 });
    });
  },
  /** El gorrito de cumpleaños: un cono a rayas con su pompón, sentado un poco de lado. */
  bonete(m, dy, [a, b] = ['#f0a216', '#1f7f86']) {
    m.hueso = CABEZA;
    // Centrado sobre el copete, que cabe entero dentro: más a un lado, una punta asoma por el cono.
    m.en({ y: 91.4 + dy, x: 1.4, z: -0.4, rx: -0.02, rz: -0.09 }, () => {
      m.torno([[13.6, 0], [13.9, 1.2], [10.4, 12.4], [4.9, 24.6], [0, 33]], (x, y, z) => (Math.floor((Math.atan2(x, z) / 6.2832 + y * 0.022 + 1) * 8) % 2 ? a : b), { n: 64 });
      m.tubo(Array.from({ length: 37 }, (_, i) => { const t = (i / 36) * 6.2832; return [Math.sin(t) * 13.8, 0.8, Math.cos(t) * 13.8]; }), (q) => 2.2 + 0.4 * Math.sin(q * 6.2832 * 12), '#fffaf0', { n: 8, tramos: 96 });
      m.esfera(4.6, '#e8573c', { y: 33.4, n: 16 });
    });
  },
  /** La misma, en verde: para quien ya viste de rojo o de rosa. */
  bufandaVerde: (m, dy) => PRENDAS.bufanda(m, dy, ['#2f8f5b', '#fff1dc']),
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
/** (574) La tela de cada vecino: el primer tono es el principal y los demás, sus sombras y sus filos. Con otra ropa cambian todos juntos. */
const TELA = {
  panadera: ['#178489'], abuela: ['#b04263', '#8f2f4b', '#c74f6e', '#9e3655', '#e06a86'], maestra: ['#f2a32c'], osezna: ['#f389ab', '#f0608c', '#d8436f', '#b03a5a'], osezno: ['#178489', '#12696e'],
  cartero: ['#3f78c4', '#4a8ad4', '#2d5fa6', '#27406f', '#26406f', '#26355a', '#1f3058'], musico: ['#2a3263', '#232b52'], globero: ['#e0503a', '#b93a28'], pescador: ['#efb63c', '#e9ad33', '#d99a26'],
};
/** De un tono al otro guardando la luz de cada sombra; lo que no es su tela, con los tonos de este mapa. (656) Lo que escogió la familia no se vuelve a teñir: en el reino, el azul del
 * cartero es también el tono de siempre de su camisa, y salía vino. @param {string} quien @param {string} ropa */
function tinte(quien, ropa) {
  const hsl = (c) => new T.Color(c).getHSL({ h: 0, s: 0, l: 0 }, T.SRGBColorSpace), a = hsl(TELA[quien][0]), b = hsl(ROPAS[ropa][1]), M = new Map();
  for (const c of TELA[quien]) {
    const q = hsl(c);
    M.set(c, `#${new T.Color().setHSL(b.h, tope((b.s * q.s) / a.s), tope(b.l + (q.l - a.l) * 0.8, 0.1, 0.9), T.SRGBColorSpace).getHexString(T.SRGBColorSpace)}`);
  }
  return traduce((c) => M.get(c) ?? deAqui(quien, c));
}
const moldes = new Map();
/** `quien` puede llevar otra ropa: `maestra~lila`. `prenda`: una sola, aparte; o una lista `con`, cosida al oso en la misma malla. */
function molde(quien, prenda, ...tonos) {
  const con = Array.isArray(prenda) ? prenda : null, clave = [quien, con ? `+${con.join('+')}` : prenda, ...tonos].join();
  if (moldes.has(clave)) return moldes.get(clave);
  const m = new Modelo();
  m.deOso = deQueEs;
  m.detalle = calidad.detalle;
  const baja = SENTADOS.has(quien.split('~')[0]) ? -9 : 0;
  if (prenda && !con) PRENDAS[prenda](m, baja, tonos.length ? tonos : undefined);
  else {
    const [q, ropa] = quien.split('~');
    m.tinte = ropa ? tinte(q, ropa) : tintura(q); // (574) la que eligió la familia, o (653) la de siempre con los tonos de este mapa
    const suya = deCamino(q);
    if (suya) suya(m); else VESTIR[q](m);
    m.tinte = null;
  }
  for (const k of con ?? []) PRENDAS[k](m, baja);
  const g = m.geometria(17), h = g.attributes.hueso, n = h.count, alto = g.attributes.position;
  pliegues(g, m.sentado);
  g.userData.detalle = m.detalle;
  // (641) De la cintura para abajo, la tela y lo que lleva encima (un delantal, el manto) obedecen cada vez más a la falda. Un abrigo corto (el del
  // faro, el del teleférico) no: es tieso y de él cuelgan la mochila y lo demás; con él solo se acorta el paso (peso.js).
  const { falda, vuelo } = prenda && !con ? molde(quien)[0].userData : m;
  Object.assign(g.userData, { falda, vuelo });
  if (g.userData.falda < 9) for (let i = 0; i < h.count; i++) if (h.getX(i) % 100 === CUERPO && alto.getY(i) < CINTURA) h.setX(i, h.getX(i) + 0.98 * tope((CINTURA - alto.getY(i)) / (CINTURA - g.userData.falda - 2)));
  const regazo = !m.demas && m.vuelo && SE_SIENTAN.includes(quien.split('~')[0]) ? [m.falda, m.vuelo] : null;
  const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = h.getX(i) % 100;
    if (v >= 50) { si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso (guardianes)
    if (v >= 20) { reparteDeMas(v, si, sw, i * 4); continue; }
    const a = Math.floor(v + 1e-4), r = Math.max(0, v - a);
    si[i * 4] = a;
    si[i * 4 + 1] = HIJO[a] ?? a;
    sw[i * 4 + 1] = Math.round(r * 255);
    sw[i * 4] = 255 - sw[i * 4 + 1];
    if (regazo && a === CUERPO && r) { const q = Math.round(delRegazo(alto, i, regazo, r) * 255); si[i * 4 + 2] = 18; sw[i * 4 + 2] = q; sw[i * 4 + 1] -= q; }
  }
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true));
  const ix = g.index.array, fuera = [];
  for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) fuera.push(ix[i], ix[i + 1], ix[i + 2]);
  g.deleteAttribute('hueso');
  const c = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
  c.setIndex(fuera);
  moldes.set(clave, [g, c, { brazos: m.brazos, orejas: m.orejas, sentado: m.sentado, pisada: m.pisada, demas: m.demas, regazo, piezas: m.piezas, mueve: m.mueve, holgura: m.holgura, con }]);
  return moldes.get(clave);
}
/** (517) Lo que ocupa un oso haga lo que haga, en sus medidas: con esto, a quien queda fuera del cuadro no se lo dibuja. */
const CABE = new T.Sphere(new T.Vector3(0, 55, 0), 125);
Object.assign(VESTIR, vistenForasteros({ base, prenda, falda, tela, saco, sombrero, bigote, boton, enRopa, enTorso, anchoTorso, FONDO, CABEZA })); // (543)
Object.assign(VESTIR, vistenAeronauta({ base, prenda, bufanda, boton, correa, enTorso, anchoTorso, FONDO, CABEZA })); // (562)
const COSE = { base, prenda, falda, sombrero, gorra, lentes, bigote, panuelo, correa, boton, flor, sabana, enRopa, enTorso, enCofia, anchoTorso, FONDO, CUERPO, CABEZA, PIE_I, PIE_D };
Object.assign(VESTIR, vistenPatria(COSE), vistenCuento({ ...COSE, PELO })); // (581, 584)
Object.assign(VESTIR, vistenVecinos({ ...COSE, PELO, pano, tela, saco, SUELTO, MANO_D, ala, rayada, peto, OREJA, HOCICO, NARIZ, RUBOR, ROJO, ORO, reparte, PIEZAS })); // (633)
Object.assign(VESTIR, vistenMundo({ ...COSE, PELO, ORO, SUELTO, pano, ala, FALDA, visera, saco, tela, rayada, peto, reparte, linea, PATA_I, PATA_D, ROJO, TELA, VESTIR }, PIEZAS)); // (650)
const SENTADOS = new Set(['guia', 'camisita', 'chiquitin']);
Object.assign(VESTIR, vistenTu({ ...COSE, PELO, ORO, tela, linea, pano, ala, visera })); // «Tú», con lo de este mapa
Object.assign(PRENDAS, encimaTu);
/** Lo suelto: de qué hueso cuelga y por dónde se mece. */
const SUELTOS = { globero: [MANO_D, [33, 52, 14]], osezno: [MANO_D, [31, 74, 21]], pescador: [MANO_D, [38, 80, 74]], panadera: [CUERPO, [0, 20, 22]], cartero: [MANO_D, [22.5, 37.4, 27.4]], farolero: [MANO_D, [40, 60, 19]], ...sueltosMundo(MANO_D) };

/** (807) Todos los osos que se han hecho. La cámara de la tele busca aquí a quién mirar (actos.js): quien se añada mañana entra solo. @type {WeakRef<any>[]} */
export const HECHOS = [];
/**
 * Un oso listo para vivir: `obj` va a la escena y `anima(t, …)` lo mueve (gestos.js). `fase` evita que todos hagan lo mismo a la vez. `con`: las prendas
 * que no se va a quitar (517): cosidas a él, no cuestan un dibujo más. Si se da, lo que lleva siempre en la mano va también cosido, o no va.
 */
export function oso(cual, { alto = 3.3, fase = 0, cabeza: giro = 0, con = null } = {}) {
  PIEL ??= materialOso();
  LINEA ??= materialContorno();
  const [quien] = cual.split('~'), [g, c, art] = con?.length ? molde(cual, con) : molde(cual), dy = art.sentado ? -9 : 0, baja = (p) => [p[0], p[1] + dy, p[2]], [ai, ad] = art.brazos, [deQuien, porDonde] = SUELTOS[quien] ?? [CUERPO, [0, 12, 0]];
  const pata = (l) => (art.sentado ? [11 * l, 13, 4] : [9.6 * l, 19, 0]), pie = (l) => (art.sentado ? [19 * l, 9, 17] : [9.6 * l, 6, 0]);
  const puntos = [
    [0, 0, 0], [0, 12 + dy, 0], [0, 49 + dy, 0], baja(ai.h.toArray()), baja(ad.h.toArray()), pata(-1), pata(1), [0, 73.2 + dy, OJO_Z], baja(porDonde),
    baja(ai.c.toArray()), baja(ad.c.toArray()), baja(ai.f.toArray()), baja(ad.f.toArray()), pie(-1), pie(1), baja(art.orejas[0]), baja(art.orejas[1]), [0, CINTURA + dy, 0],
  ], padre = [-1, 0, 1, 1, 1, 0, 0, 2, deQuien, 3, 4, 9, 10, 5, 6, 2, 2, 1];
  const b = puntos.map(() => new T.Bone());
  b.forEach((h, i) => {
    const p = padre[i] < 0 ? [0, 0, 0] : puntos[padre[i]];
    h.position.set(...puntos[i].map((v, k) => v - p[k]));
    if (padre[i] >= 0) b[padre[i]].add(h);
  });
  if (art.demas) huesosDeMas(b, art, dy);
  else if (art.regazo) huesoDelRegazo(b);
  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }
  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL), linea = new T.SkinnedMesh(c, LINEA);
  obj.add(b[0], cuerpo, linea);
  obj.updateMatrixWorld(true);
  const esq = new T.Skeleton(b);
  cuerpo.bind(esq, new T.Matrix4());
  linea.bind(esq, new T.Matrix4());
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  cuerpo.boundingSphere = linea.boundingSphere = CABE;
  if (art.holgura) [cuerpo.userData.holgura, linea.userData.holgura] = art.holgura; // detalle.js
  linea.layers.set(1);
  obj.scale.setScalar(alto / 100);
  b[FALDA].userData.tela = g.userData.vuelo;
  const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;
  anima(0);
  /** Le pone una prenda de temporada y la devuelve, para enseñarla o guardarla. */
  const viste = (prenda, ...tonos) => {
    const [pg, pc] = molde(quien, prenda, ...tonos), P = new T.Group(), a = new T.SkinnedMesh(pg, PIEL), l = new T.SkinnedMesh(pc, LINEA);
    P.add(a, l);
    a.bind(esq, new T.Matrix4());
    l.bind(esq, new T.Matrix4());
    a.castShadow = a.receiveShadow = true;
    a.boundingSphere = l.boundingSphere = CABE;
    P.traverse((h) => h.layers.set(1));
    P.userData.prenda = prenda;
    l.userData.fina = true;
    obj.add(P);
    return P;
  };
  const suya = { pescador: 'cana', osezno: 'palo', abuela: 'baston' }[quien], cana = suya && !con ? viste(suya) : null;
  /** Guarda (o saca) lo que lleva siempre: el libro, la carta, los globos, la canasta, la caña. `suelta` lo hace poco a poco: 1, en la mano; 0, guardado. */
  const suelta = (k) => {
    b[SUELTO].scale.setScalar(Math.max(1e-4, k));
    if (cana) cana.visible = k > 0.5;
  };
  const guarda = (si) => suelta(si ? 0 : 1);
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
  /** Se cambia de ropa sin dejar lo que hace: el mismo esqueleto con otra piel. */
  let palma = null;
  /** (681) Abre la patita que saluda, de 0, como va siempre, a 1. Mueve sus puntos en la malla: solo para uno, y de cerca. */
  const abre = (k) => {
    if (palma?.g !== cuerpo.geometry) { if (palma?.k) mueveDedos(palma, 0); palma = k ? deParEnPar(cuerpo.geometry, art) : null; }
    if (palma && palma.k !== k) mueveDedos(palma, k);
  };
  /** (817) Cuánto cierra cada patita: `pide` = [izquierda, derecha], de 0 (la palma estirada) a 1 (el puño en un palo); sin nada, como va siempre. Cambia poco a poco y solo mueve los puntos de esa mano.
   * (941) Se arma una mano por cada sexto de cierre y entre dos se mezcla; lo armado, y que una forma ligera no tiene dedos que mover, se recuerda por forma. */
  const SEXTOS = 6, sabidas = [new WeakMap(), new WeakMap()], puestos = [null, null], dedos = (pide, t) => puestos.forEach((q, i) => {
    const en = (n) => (q.hechas[n] ??= q.hecha(n / SEXTOS));
    const pon = (v) => { const k = Math.round(v * 24) / 24; if (q.va !== k) { const n = Math.min(SEXTOS - 1, Math.floor(k * SEXTOS)), x = k * SEXTOS - n; mueveDedos(Math.abs(k - q.suyo) < 1 / 48 ? { ...q, a: q.de } : { ...q, de: en(n), a: x ? en(n + 1) : en(n) }, x); q.va = k; } };
    if (q && q.g !== cuerpo.geometry) { pon(q.suyo); q = puestos[i] = null; }
    if (!q) {
      if (pide?.[i] === undefined) return;
      q = sabidas[i].get(cuerpo.geometry);
      if (q === undefined) sabidas[i].set(cuerpo.geometry, q = dedosDe(cuerpo.geometry, art, i) ?? false);
      if (!q) return;
      q.hechas ??= {}; puestos[i] = Object.assign(q, { c: q.suyo, t: -99, va: q.suyo });
    }
    const meta = pide?.[i] ?? q.suyo, dt = t - q.t;
    q.c = dt >= 0 && dt < 0.2 ? q.c + Math.max(-6 * dt, Math.min(6 * dt, meta - q.c)) : meta;
    q.t = t;
    if (!i && palma?.k) { q.va = NaN; return; } // saluda con la palma abierta: esa manda
    if (pide?.[i] === undefined && q.c === q.suyo) { q.va = NaN; mueveDedos({ ...q, a: q.de }, 1); puestos[i] = null; return; }
    pon(q.c);
  });
  const cambia = (otro) => { [cuerpo.geometry, linea.geometry] = molde(otro); b[FALDA].userData.tela = cuerpo.geometry.userData.vuelo; };
  const s = { obj, anima, viste, guarda, suelta, da, cambia, abre, dedos, quien, alto, suelto: b[SUELTO], huesos: b };
  HECHOS.push(new WeakRef(s));
  return s;
}
/** Los que llegan después, en su propio archivo (aparte.js), se cosen con lo mismo. */
export const llegan = (visten) => visten({ ...COSE, PELO, NARIZ, PATA_I, PATA_D, mofle, caraZ, hocicoZ, ovalo, linea, montanita, trazo, v3, pano, ala, rayada, VESTIR, SENTADOS, PRENDAS, SUELTOS });
export const QUIENES = Object.keys(VESTIR);
/** Un oso quieto, de una pieza, para verse de lejos: la piel y su contorno, en sus medidas de siempre. */
export function estatua(quien, ...prendas) {
  const l = [molde(quien), ...prendas.map((p) => molde(quien, ...p))], junta = (i) => mergeGeometries(l.map((x) => { const c = x[i].clone(); for (const k of ['skinIndex', 'skinWeight']) c.deleteAttribute(k); return c; }));
  return [junta(0), junta(1)];
}
/** (876) Lo que cosa `f` lleva menos puntos que los demás: `cuanto`, su detalle; `suyos`, dónde quedan sus moldes, aparte de los de la plaza. */
export function conMenos(cuanto, suyos, f) {
  const detalle = calidad.detalle, antes = new Map(moldes), pasa = (de) => { moldes.clear(); for (const [k, m] of de) moldes.set(k, m); };
  calidad.detalle = cuanto;
  pasa(suyos);
  const r = f();
  for (const [k, m] of moldes) suyos.set(k, m);
  calidad.detalle = detalle;
  pasa(antes);
  return r;
}
/** (651) La misma, con menos puntos: a más de cien metros no hacen falta los de quien saluda en la plaza. Solo la usa cuece.mjs. */
export const estatuaLigera = (quien, cuanto = 0.26) => conMenos(cuanto, new Map(), () => estatua(quien));
