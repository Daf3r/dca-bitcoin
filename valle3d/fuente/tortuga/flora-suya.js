// (830) Lo sembrado de la montaña tortuga: lo que crece en la arena. Los pinos son palmeras; los árboles redondos, uvas de playa; las matas, bejuco que corre por el suelo; los juncos, mangles con sus zancos;
// y entre el zacate de duna hay conchas en vez de flores. Toma el lugar de ../flora-suya.js: dónde cae cada cosa lo sigue diciendo vegetacion.js. Las formas están en costa.js y matas-mar.js.
import './aparte.js'; // (876) primero: el tren lo pide mientras se arman los lugares de los tres, y si no, se dan la vuelta sin haber empezado
import * as T from 'three';
import { ARBOLES } from './arboles-suyos.js';
import { conchaTirada, GRADAS, magueyGordo, mangle, mataDeLirios, monteDeUva, peinado, piedraCerebro, piedraDeCoral, pilotes, rinonina, DONDE_SUBEN, uvaBaja, zacate } from './costa.js';
import { lanchasDelHuerto } from './lanchas.js';
import { alBorde } from './maqueta-corte.js';
import { cocoChico } from './matas-mar.js';
import { altura, costa, lejosDelCamino, lejosDelRio, rioBajo } from './terreno.js';
import { PLANO, RATOS } from './tres-lugares.js';
import { sembrado } from './suelo-suyo.js';
import { mezcla, Modelo, semilla } from './util.js';

const { sin, cos, min, max, hypot, PI, abs } = Math;
/** Por dónde va el tronco de una palmera, de 0 abajo a 1 en la copa. */
const tronco = (u) => [0.5 * u * u, 3.7 * u, 0.16 * u], ESTA = new T.Matrix4();
/** En Navidad, las luces de una palmera: una tira enrollada al tronco y una estrella en el cogollo. Sin ellas, las que el borde de la maqueta deja fuera: quedarían en el aire. */
function prende(p, colores) {
  p.esta(ESTA);
  if (alBorde(p.x, p.z) < 0.95 * ESTA.getMaxScaleOnAxis() + 0.4) return null;
  ESTA.elements[13] = p.y;
  const v = new T.Vector3(), en = (u, a, r) => { const [x, y, z] = tronco(u); v.set(x + cos(a) * r, y, z + sin(a) * r).applyMatrix4(ESTA); return [v.x, v.y, v.z]; };
  const l = Array.from({ length: 15 }, (_, i) => { const u = mezcla(0.08, 0.93, i / 14); return [...en(u, i * 2.05, 0.21 - 0.06 * u), 0.05 + p.s * 0.045, i % 2 ? colores[i % 5] : '#ffe2a0', 5]; });
  return [...l, [...en(1.05, 0, 0), 0.1 + p.s * 0.07, '#ffe9a8', 6]];
}
/** Una palmera suelta: el tronco cimbrado, con sus anillos, y nueve palmas en arco. `n`, cuántas; de lejos bastan menos. */
function palmera(n = 9) {
  const m = new Modelo(), az = semilla(77), eje = tronco, N = min(9, max(6, n)), K = n < 8 ? 4 : 5, fibra = [];
  m.tubo(Array.from({ length: 7 }, (_, i) => (i ? eje(i / 6) : [0, -0.4, 0])), (t) => 0.15 - 0.06 * t + 0.06 * (1 - t) ** 6, (_x, _y, _z, i) => (Math.floor(i / 4) % 2 ? '#937453' : '#b0926f'), { n: 3, tramos: 7, tapas: false });
  const [cx, cy, cz] = eje(1), pos = [], col = [], V = new T.Vector3(), c = new T.Color(), A = new T.Color('#2f8a4e'), B = new T.Color('#9ad05c');
  for (let i = 0; i < 2; i++) m.pon(new T.OctahedronGeometry(0.14, 0), '#8a5a2c', { x: cx + cos(i * 2.1) * 0.14, y: cy - 0.12, z: cz + sin(i * 2.1) * 0.14 });
  for (let h = 0; h < N; h++) {
    const a = (h / N) * 2 * PI + (az() - 0.5) * 0.3, L = 1.75 + az() * 0.35, sube = h % 2 ? 0.55 : 1.05, ca = cos(a), sa = sin(a);
    const rib = (u) => V.set(cx + ca * L * u * (1 - 0.12 * u), cy - 0.05 + sube * u - 1.8 * u * u, cz + sa * L * u * (1 - 0.12 * u));
    for (let k = 0; k < K; k++) for (const l of [-1, 1]) {
      const u0 = k / K, u1 = min(1, u0 + 1.5 / K), um = (u0 + u1) / 2, w = 0.62 * sin(PI * mezcla(0.16, 0.93, um)) ** 0.75;
      const p = rib(u0).toArray(), q = rib(u1).toArray(), r = rib(min(1.06, um + 0.12)).toArray();
      r[0] += -sa * l * w; r[2] += ca * l * w; r[1] -= 0.42 * w;
      pos.push(...(l > 0 ? [...p, ...r, ...q] : [...p, ...q, ...r]));
      // Por dónde queda cada esquina: metros a lo largo de la penca y, del nervio (1) a la punta (2), a lo ancho. Con eso se pintan sus hojillas (arboleda.js).
      const P = [u0 * L, 1], R = [min(1.06, um + 0.12) * L, 2], Q = [u1 * L, 1]; fibra.push(...(l > 0 ? [...P, ...R, ...Q] : [...P, ...Q, ...R]));
      for (const v of l > 0 ? [0, 1, 0] : [0, 0, 1]) { c.copy(A).lerp(B, 0.2 + 0.35 * um + 0.4 * v); c.toArray(col, col.length); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // Todas las hojas miran hacia arriba: la luz entra pareja en la copa.
  const no = g.attributes.normal.array;
  for (let i = 0; i < no.length; i += 3) if (no[i + 1] < 0) { no[i] *= -1; no[i + 1] *= -1; no[i + 2] *= -1; }
  m.pon(g, new Float32Array(col));
  const todo = m.geometria(), f = new Float32Array(todo.attributes.position.count * 2);
  f.set(fibra, f.length - fibra.length); // la copa es lo último que se puso
  return todo.setAttribute('fibra', new T.BufferAttribute(f, 2));
}

const VERDES = ['#7fa860', '#8fb56a', '#6f9f66', '#9dbb68', '#78a672'], CONCHAS = ['#fff3e0', '#f0705a', '#f9b7a6', '#ffd9a0', '#e88f86', '#bfe6dc'], PAJA = ['#b9b878', '#a8b06a', '#c6bf82', '#9fae6c'], CLARO = new T.Color();
/** Lo que se deja libre: las salinas y su paso, la poza y el tronco de mar de los hermanos, el claro donde juegan los hermanos, la tortuga de arena y cuatro rincones donde lo sembrado se metía en una pared o quedaba en el aire. */
const LIBRE = [[-1.6, 105, 3], [2.2, 105.1, 3.3], [6.2, 105.1, 3.3], [10.2, 105.2, 2.8], [19, 109.2, 4.5], [19, 100.6, 5.2], [-9, 105.2, 5.4], [-17.2, 92.4, 1.4], [-13.7, 92.2, 4.4], [33.8, 87.5, 0.9], [34.7, 83.8, 0.9], [48.85, 18.6, 1], [50.55, 54.6, 1], [20.4, 98.9, 4.4], [-45.6, 117.6, 2.6], [-41.6, 117.8, 3.4], [-37.4, 117.8, 2.6], [6.4, 99.5, 1.1], [8.2, 100.8, 1.4]];
/** Por donde andan los hermanos en el pueblo, tramo por tramo: ahí no crece nada que tengan que atravesar. */
let veredas = null;
const enVereda = (x, z, r) => {
  veredas ??= [
    ...PLANO.CAMINOS.map(([a, b, ...via]) => [PLANO.CRUCES[a], ...via, PLANO.CRUCES[b]]),
    ...Object.values(RATOS).filter((o) => o.talla === 'abajo').flatMap(({ estan, entra = [], sale = {} }) => Object.entries(estan).flatMap(([q, p]) => [[...(Array.isArray(entra) ? entra : entra[q] ?? []), p], [p, ...(sale[q] ?? [])]])),
    // Los días del circo se va a la laguna por delante de la carpa; y en el muelle, donde esperan Puppy y el más chico.
    [[4.4, 108], [8, 111], [13, 114.8], [25, 114.8], PLANO.CRUCES.carpa, [41, 103]], [[33.1, 101.2], [32, 104], [35.6, 101.3]], [[33.1, 101.2], [31.3, 101.4], [29.8, 104]],
  ].flatMap((l) => l.map((p, i) => [l[max(0, i - 1)], p]));
  return veredas.some(([[ax, az], [bx, bz]]) => { const ux = bx - ax, uz = bz - az, k = min(1, max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); return hypot(x - ax - ux * k, z - az - uz * k) < 1.15 + r; });
};
/** ¿Saldría el zacate por dentro del muro de una poza del arroyo, o del tronco que trajo el mar (pozas.js)? */
const estorbaAlZacate = (x, z) => (Math.abs(x + 52.4) < 4 && Math.abs(z - 117.4) < 0.9) || GRADAS.some(([t, a, b]) => { const { p } = rioBajo[Math.floor(t * (rioBajo.length - 1))]; return Math.hypot(x - p.x, z - p.z) < Math.max(a, b) * 1.3 + 0.7; });
/** El bejuco de la orilla de acá, la que se ve desde el lago: en qué x, a cuántos metros del agua y de qué talla. */
const ORILLA = [[17.4, 10.5, 1.1], [19.8, 11.4, 1.25], [21.9, 10.6, 0.9], [-4.6, 9.4, 1.2], [-6.9, 10.6, 1], [31.6, 8.6, 1.15], [33.4, 9.6, 0.9], [39, 8.4, 1.1], [47.4, 10, 1.2], [49.4, 11.2, 1], [56, 9.6, 1.2], [8.6, 8, 0.9]];

/** Los del claro, donde llegan el colibrí, la abeja y la mariposa: [x, z, alto, color, giro]. */
const LIRIOS = [[0, 0, 1.62, 0, 0.3], [0.62, 0.2, 1.24, 0, -0.35], [-0.42, 0.34, 1.02, 0, 0.1], [0.3, -0.42, 1.36, 0, 0.5]];
/** A cuántos metros queda un punto de la vereda del osezno con los barquitos (`RUTA` en ../barquitos.js). */
const CON_BARQUITOS = [[25.55, 94.8], [23.4, 92.8], [23.9, 90.3], [26.5, 87.8], [28.45, 85.5]], deLosBarquitos = (x, z) => min(...CON_BARQUITOS.slice(1).map(([c, d], i) => { const [a, b] = CON_BARQUITOS[i], k = min(1, max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - k * (c - a), z - b - k * (d - b)); }));
export const SUYA = {
  plantas: { pino: palmera, redondo: uvaBaja, florido: peinado, mata: rinonina, surco: cocoChico, maguey: magueyGordo, junco: () => mangle(), flor: conchaTirada, hierba: zacate, piedra: (k) => piedraDeCoral(k + 1) },
  // `ladera`: lo que corre por el suelo se acuesta con él. En la capa 1, lo que no se nota en el espejo del agua.
  siembra: { pino: { capa: 1 }, redondo: { capa: 1, ladera: 0.7 }, florido: { recto: true }, mata: { capa: 1, ladera: 1, sombra: false }, surco: { ladeo: 0.3 }, maguey: { capa: 1 }, flor: { ladera: 1 }, piedra: { ladeo: 0.5, capa: 1 } },
  /** El tramo de luces de Navidad que no se cuelga del camino: el que se metería en la roca y el de la última vuelta, que quedaría suelto. */
  tapada: (a, b) => a[1] > 48 || [0.25, 0.5, 0.75].some((t) => altura(mezcla(a[0], b[0], t), mezcla(a[2], b[2], t)) > mezcla(a[1], b[1], t) - 0.35),
  verdes: VERDES, otono: ['#b99a58', '#a9a35c', '#c08f5a'],
  prende,
  /** Las palmas ya traen su verde: solo cambia lo claro. */
  tonoPino: (az) => CLARO.setScalar(0.84 + az() * 0.18).getStyle(),
  surcos: 0.42,
  // Lo del claro de enfrente (prado.js y visitas.js): los tres pilotes donde se paran los pájaros, los lirios de playa, la piedra cerebro y el monte de uva con su caracola vacía.
  palo: pilotes, mataAlta: mataDeLirios, monte: monteDeUva, losa: ['#d2a890', '#f3dcc4'],
  /** El huerto de la abuela se siembra en dos lanchas viejas, con su cerca de palitos y soga. */
  huerto: {
    tierra: ['#d8b083', '#cfa678', '#e0bb90'],
    cerca(m, pon, { W, D, FILAS, y0, aqui }) {
      lanchasDelHuerto(m, pon, { W, D, FILAS, y0 });
      const soga = (a, b, h) => { const [x, z] = aqui(...a), [x2, z2] = aqui(...b); m.tubo(Array.from({ length: 7 }, (_, i) => { const X = mezcla(x, x2, i / 6), Z = mezcla(z, z2, i / 6); return [X, altura(X, Z) + h, Z]; }), 0.032, '#c4a56b', { n: 5, tramos: 8 }); };
      for (const h of [0.36, 0.72]) for (const [a, b] of [[[-W / 2, -D / 2], [W / 2, -D / 2]], [[-W / 2, -D / 2], [-W / 2, D / 2]], [[W / 2, -D / 2], [W / 2, FILAS.paso - 0.8]], [[W / 2, FILAS.paso + 0.8], [W / 2, D / 2]]]) soga(a, b, h);
    },
  },
  claro(m, { tocon: [tx, tz], alto, flor: [fx, fz] }) {
    piedraCerebro(m, tx, tz, alto);
    m.en({ x: fx, z: fz }, () => mataDeLirios(m, LIRIOS));
  },
  piedras: ['#e0c0a8', '#cfa992', '#ecd6bc'], cantos: ['#e2b9a0', '#cfa992', '#ecd6bc'], frente: '#d2ab96',
  /** El bejuco va en manchones, unos seguidos de otros, donde el suelo ya lleva la sombra de sus guías. */
  matas({ az, altura, libre, pendiente, cabe, matas }) {
    for (const [x, d, k] of ORILLA) { const z = costa(x) - d; matas.push([x, altura(x, z) + 0.03, z, k * 1.15, VERDES[Math.round(x + 9) % 5]]); }
    for (let i = 0; i < 4900; i++) {
      const x = mezcla(-75, 95, az()), z = mezcla(26, 126, az()), y = altura(x, z);
      if (y < 0.3 || y > 20 || (x < -13 && z > 86 && z < 121) || !libre(x, z, 0.3) || pendiente(x, z) > 0.9) continue;
      if (sembrado(x, z, { camino: lejosDelCamino, rio: lejosDelRio }) < 0.5 || !cabe(x, z, 0.95)) continue;
      matas.push([x, y - 0.02, z, 0.85 + az() * 0.45, VERDES[i % 5]]);
    }
  },
  /** Al pie: zacate en matojos sueltos y conchas tiradas, pocas. */
  alPie({ x, y, z, g, prim, az, hierbas, flores }) {
    if (az() < 0.045 + prim * 0.05 && lejosDelRio(x, z) > 1.6) flores.push([x, y + 0.01, z, 0.9 + az() * 1.1, CONCHAS[Math.floor(az() * 6)]]);
    if (g < 0.66 || az() < 0.35) return;
    const h = [x, y - 0.03, z, 0.8 + az() * 0.7, PAJA[Math.floor(az() * 4)]];
    if (!estorbaAlZacate(x, z)) hierbas.push(h);
  },
  /** La orilla de la laguna: piedras de coral y, donde iban los juncos, un mangle cada tanto. Ninguno donde el osezno espera los barquitos de papel, por donde los sube, ni donde los tres hermanos miran la poza (857). */
  orilla({ i, x, z, az, altura, agua, piedras, juncos, van }) {
    if (!i) for (const [a, b, s, c] of [[20.2, 91.6, 1.7, 0], [17.1, 91.9, 1.35, 1], [46.6, 89.4, 1.6, 2], [54.2, 93.2, 1.5, 0]]) juncos.push([a, altura(a, b) + 0.1, b, s, VERDES[c]]);
    if (az() < 0.4) piedras[i % 3].push([x + az(), altura(x, z) - 0.05, z, 0.28 + az() * 0.45, i % 2 ? '#e2b9a0' : '#ecd6bc']);
    if (((x < 27 && z < 98) || (x > 43 && z < 100)) && az() < 0.42 && van.push(0) % 3 === 1) {
      const j = [x + (az() - 0.5) * 0.8, max(altura(x, z), agua - 0.3) + 0.1, z + (az() - 0.5) * 0.9, 0.95 + az() * 0.55, VERDES[i % 3]];
      if (hypot(j[0] - 48.6, j[2] - 96) < 2) { j[0] -= 0.5; j[2] += 1.8; j[1] = max(altura(j[0], j[2]), agua - 0.3) + 0.1; } // (857) el del pie del muelle, hacia el agua: por ahí vuelve el pescador y le barría el sombrero
      if (deLosBarquitos(j[0], j[2]) > 1.3 * j[3] + 1) juncos.push(j);
    }
  },
  /** Nada alto delante de las casas de la derecha ni en el paso de la playa a la montaña. */
  estorba: (x, z, r, alto) => (r >= 0 && enVereda(x, z, r)) || deLosBarquitos(x, z) < 1.1 + max(0, r) || DONDE_SUBEN.some(([a, b, k]) => hypot(x - a, z - b) < k + max(0, r)) || LIBRE.some(([a, b, k]) => hypot(x - a, z - b) < k + (r < 0 ? 0.4 : 1.25 * r)) || hypot((x + 33.4) / 1.25, z - 118.8) < 2.3 + max(0, r) || (alto > 2 && ((x > -27 && x < -12 && z > 58 && z < 86) || (x > -1 && x < 14 && z > 83 && z < 104 && abs((x - 13.5) * 0.86 - (z - 102) * 0.51) < 4.4))),
};
Object.assign(ARBOLES, { pino: SUYA.plantas.pino, redondo: SUYA.plantas.redondo, florido: SUYA.plantas.florido });
