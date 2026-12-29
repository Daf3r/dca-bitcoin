// El caracol de la muralla y su escudera, y la lista de quienes no son solo un oso.
import * as T from 'three';
import { AZUL, AZULO, luzDeNoche, ORO, OROO, PIZARRA } from './costura.js';
import { armado, sabana } from './criatura.js';
import { abejas, banderin, conHalcon, cubetas, malabares } from './cuelga.js';
import { LLEVA } from './gente-reino.js';
import { hazHalcon } from './halcon.js';
import { conRiendas, coseRiendas, llevaRiendas } from './riendas.js';
import { labra } from './mazo.js';
import { oso } from './osos.js';
import { mezcla, paso, tabla, tope } from './util.js';

const { PI, sin, cos, abs, max, min, hypot } = Math, V = 2 * PI, serie = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
// ── El caracol de la muralla ──
const CARA = '#d9cdf0', CARAO = '#b7a5dd', LOMO = '#c6b6e6', SILLAR = '#ecdfc4', SILLARO = '#cdbb98';
/** El lomo, de la cola a la cara: [z, y del eje, medio ancho, medio alto]. */
const EJE = [[-86, 1.5, 1.3, 1.3], [-76, 2.6, 3.8, 2.6], [-62, 5, 8, 5], [-42, 8.4, 14, 8.4], [-16, 10.4, 19.4, 10.6], [10, 11.4, 19.6, 11.4], [30, 13, 17.4, 12.4], [44, 17.4, 14.6, 12.6], [54, 25, 13, 12.2], [62, 33.6, 12.6, 11.4]];
/** La espiral: dónde va el centro del tubo y cuánto mide, según lo que lleva girado. */
const CONCHA = [0, 42.4, -15], VUELTAS = 2.35, espiral = (t) => { const a = t * VUELTAS * V, k = Math.exp(-0.118 * a), R = 23.5 * k; return { a: -0.62 + a, R, r: 16.4 * k, w: 17.6 * k ** 0.62 }; };
export const enConcha = (t, q, mas = 0) => { const { a, R, r, w } = espiral(t), d = R + (r + mas) * cos(q); return [CONCHA[0] + (w + mas) * sin(q), CONCHA[1] + sin(a) * d, CONCHA[2] + cos(a) * d]; };
/** Dónde va cada ventana: a `t` de la espiral, de un lado (`l`) o del otro, mirando hacia fuera. */
const enVentana = (t, l) => {
  const { a } = espiral(t), p = enConcha(t, 1.02 * l, 0.1), q = enConcha(t, 1.02 * l, 3), n = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), X = new T.Vector3().crossVectors(new T.Vector3(0, sin(a), cos(a)), n).normalize();
  return new T.Matrix4().makeBasis(X, new T.Vector3().crossVectors(n, X), n).setPosition(...p);
};
const caracol = (riendas) => (m) => {
  // El cuerpo: anillos perpendiculares al eje, planos por debajo. La orilla del pie, con su olita.
  const P = EJE.length - 1, eje = new T.CatmullRomCurve3(EJE.map(([z, y]) => new T.Vector3(0, y, z)), false, 'centripetal'), wa = tabla(EJE.map((e, i) => [i / P, e[2]])), ha = tabla(EJE.map((e, i) => [i / P, e[3]]));
  const en = (u, v) => { const c = eje.getPoint(u), tg = eje.getTangent(u), q = v * V, s = sin(q), co = cos(q), y = co * ha(u); const pie = 1 - paso(0.6, 0.8, u), x = co < 0 ? Math.sign(s) * abs(s) ** mezcla(1, 0.7, pie) : s; return [x * wa(u) * (1 + 0.07 * pie * paso(0.3, -0.5, co)), max(0.5, c.y + tg.z * y), c.z - tg.y * y]; };
  m.pon(sabana(44, 26, (u, v) => en(u, 1 - v)), (x, y, z) => (z > 34 || y > 8 ? CARA : LOMO));
  const g = m.partes.at(-1), h = g.attributes.hueso, p = g.attributes.position;
  /** Quién manda en cada tramo: la cola, el medio, el frente, el cuello y la cabeza. */
  const manda = (z, y) => (y > 22 && z > 40 ? 4 + 0.99 * paso(22, 33, y) : z < -50 ? 1 : z < -20 ? 1 + 0.99 * paso(-50, -20, z) : z < 14 ? 2 + 0.99 * paso(-14, 14, z) : 3 + 0.99 * paso(16, 42, z + max(0, y - 16) * 0.4));
  for (let i = 0; i < p.count; i++) h.setX(i, manda(p.getZ(i), p.getY(i)));
  // La orilla del pie, más oscura y con su olita: da la vuelta entera, también por debajo del pecho.
  const anchoZ = (z) => { let a = 0, b = 0.8; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (eje.getPoint(c).z < z) a = c; else b = c; } return wa(a) * 1.05; };
  const vuelta = (t) => { const q = t * V, z = mezcla(-86, 43, 0.5 + 0.5 * cos(q)), l = Math.sign(sin(q)) || 1, w = z > 24 ? anchoZ(24) * Math.sqrt(max(0, 1 - ((z - 24) / 19.4) ** 2)) : anchoZ(z); const o = tope(w / 11) * (1 - 0.45 * paso(20, 36, z)); return [l * (w + 1.5 * o + 1.7 * o * sin(q * 19)), 2.5 + 0.9 * o * sin(q * 19 + 1.2) + 0.5 * (1 - o), z]; };
  m.tubo(serie(152, vuelta).slice(0, -1), (t) => 2.5 - 1.3 * paso(0.36, 0.5, t) * (1 - paso(0.5, 0.64, t)), CARAO, { n: 7, tramos: 190, cerrado: true });
  const pisa = () => { const a = m.partes.at(-1).attributes; for (let i = 0; i < a.position.count; i++) a.hueso.setX(i, manda(a.position.getZ(i), 2)); };
  pisa();
  m.sin(() => m.pon(sabana(96, 2, (u, v) => { const [x, y, z] = vuelta(1 - u), k = mezcla(0.5, 1, v); return [x * k, mezcla(6.4, y + 1.2, v), (z + 21) * mezcla(0.86, 1, v) - 21]; }), CARAO)); pisa();
  m.esfera(3.5, CARA, { y: 2.6, z: -80, sz: 2.5, n: 12 }); pisa();
  // La cabeza: redonda, con su hociquito, la sonrisa y los rubores.
  const todo = m.m; m.m = todo.clone().multiply(new T.Matrix4().makeTranslation(0, -10, 6.4));
  m.hueso = 5;
  m.pon(new T.SphereGeometry(1, 26, 18), CARA, { y: 46, z: 58, sx: 15, sy: 12.6, sz: 13.6 });
  const zc = (x, y) => 58 + 13.6 * Math.sqrt(max(0, 1 - (x / 15) ** 2 - ((y - 46) / 12.6) ** 2));
  m.sin(() => {
    m.tubo([[-4.6, 43.8], [-2.4, 41.6], [0, 40.9], [2.4, 41.6], [4.6, 43.8]].map(([x, y]) => [x, y, zc(x, y) + 0.2]), 0.75, '#4a3350', { n: 6, tramos: 12 });
    for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 14, 8), '#f2a9b4', { x: 9 * l, y: 44.6, z: zc(9, 44.6) - 0.6, sx: 3, sy: 2.1, sz: 1.1, ry: 0.72 * l });
  });
  for (const l of [-1, 1]) m.tubo([[4.6 * l, 38.6, 67], [6.4 * l, 35.6, 71.4], [7.6 * l, 34.4, 74.4]], tabla([[0, 2], [0.7, 1.5], [1, 1.9]]), CARA, { n: 8, tramos: 6 });
  // Los ojos, en sus cuernitos: cada uno en su hueso.
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? 6 : 7;
    m.tubo([[6.6 * l, 51, 60], [9 * l, 60, 63], [11.6 * l, 68.6, 65]], tabla([[0, 3.8], [0.5, 2.7], [1, 3.1]]), CARA, { n: 10, tramos: 9 });
    m.esfera(6.4, CARA, { x: 12.4 * l, y: 72.6, z: 65.6, n: 18 });
    m.sin(() => m.en({ x: 12.4 * l, y: 72.6, z: 65.6, ry: 0.16 * l }, () => { m.pon(new T.SphereGeometry(1, 16, 12), '#24110f', { z: 4.4, sx: 3.7, sy: 4.6, sz: 2.4 }).esfera(1, '#ffffff', { x: -1.1, y: 1.8, z: 6.4, sx: 1.3, sy: 1.5, sz: 0.6, n: 8 }).esfera(1, '#ffe9dd', { x: 1.2, y: -1.8, z: 6.5, sx: 0.7, sy: 0.8, sz: 0.4, n: 6 }); }));
  }
  m.m = todo;
  // La concha: el tubo que se enrosca, de sillares, con su raya de pizarra.
  m.hueso = 8;
  m.pon(sabana(104, 18, (u, v) => enConcha(u, v * V)), (x, y, z) => { const r = hypot(y - CONCHA[1], z - CONCHA[2]); return r > 37 ? '#f4ead3' : SILLAR; });
  m.sin(() => {
    for (let i = 0; i < 34; i++) { const t = 0.012 + (i / 34) ** 1.18 * 0.93, { r } = espiral(t), tr = r > 5 ? 12 : 7; for (const l of [-1, 1]) m.tubo(serie(8, (k) => enConcha(t, l * mezcla(0.62, 2.5, k), 0.05)), 0.42, SILLARO, { n: 3, tramos: tr, tapas: false }); }
    for (const l of [-1, 1]) m.tubo(serie(72, (t) => enConcha(t * 0.97, l * 1.56, -0.1)), (t) => 1.9 * Math.exp(-1.3 * t), PIZARRA, { n: 5, tramos: 110 });
  });
  // El adarve: un camino de losas por el filo, con sus almenas a los dos lados.
  const T1 = 0.27, filo = (t, x, sube) => { const { a, R, r } = espiral(t), d = R + r + sube; return [x, CONCHA[1] + sin(a) * d, CONCHA[2] + cos(a) * d]; }, T0 = 0.074, sale = (t) => paso(T0, T0 + 0.014, t) * (1 - paso(T1 - 0.014, T1, t)), alza = (t) => mezcla(-3.2, 1.8, sale(t));
  m.pon(sabana(30, 1, (u, v) => filo(mezcla(T0, T1, u), mezcla(-8.6, 8.6, v), alza(mezcla(T0, T1, u)))), '#d6c6a6');
  for (const l of [-1, 1]) m.pon(sabana(30, 1, (u, v) => ((t) => filo(t, 8.6 * l, mezcla(alza(t), -3.4, v)))(mezcla(T0, T1, l > 0 ? u : 1 - u))), SILLAR);
  for (let i = 0; i < 9; i++) { const t = mezcla(T0 + 0.017, T1 - 0.017, i / 8), { a } = espiral(t); for (const l of [-1, 1]) { const p = filo(t, 6.7 * l, 4.4); m.en({ x: p[0], y: p[1], z: p[2], rx: -a, s: 4 }, () => m.bloque(0.95, 1.35, 1.4, SILLAR, { r: 0.2 }).bloque(1.1, 1.5, 0.36, '#fbf3df', { z: 0.72, r: 0.12 })); } }
  // Las ventanitas, que de noche se encienden.
  const luz = luzDeNoche('#ffc76a', 1.5);
  for (const t of [0.085, 0.165, 0.245, 0.325, 0.41, 0.5]) for (const l of [-1, 1]) {
    const k = espiral(t).r / 16.4, antes = m.m;
    m.m = antes.clone().multiply(enVentana(t, l));
    const arco = (w, y0, y1) => { const f = new T.Shape(); f.moveTo(-w, y0); f.lineTo(w, y0); f.lineTo(w, y1); f.absarc(0, y1, w, 0, PI, false); f.lineTo(-w, y0); return f; };
    m.en({ s: 0.42 + 0.58 * k }, () => { m.placa(arco(3.3, -4.2, 1.6), 0.7, '#fbf3df', { curva: 5, z: -0.2 }); m.sin(() => { const g2 = new T.ExtrudeGeometry(arco(2.2, -3.2, 1.6), { depth: 0.5, bevelEnabled: false, curveSegments: 5 }); m.pon(g2, luz(g2), { z: 0.25 }); }); });
    m.m = antes;
  }
  // La torrecita de lo alto, con su techo de pizarra.
  { const t = mezcla(T0 + 0.017, T1 - 0.017, 0.5625), p = filo(t, 0, -2.4); m.en({ x: p[0], y: p[1], z: p[2], rx: -0.16 }, () => {
    m.torno([[6.6, -3], [6.6, 12], [8, 13.4], [8, 15.4], [0, 15.4]], SILLAR, { n: 18 }).torno([[0, 14.8], [9.6, 14.6], [9, 16], [5.4, 23], [2, 31], [0, 34.6]], PIZARRA, { n: 18 }).esfera(1.7, ORO, { y: 35.4, n: 9 });
    for (const k of [0, PI]) { const f = new T.Shape(); f.moveTo(-1.9, 5.4); f.lineTo(1.9, 5.4); f.lineTo(1.9, 9.4); f.absarc(0, 9.4, 1.9, 0, PI, false); const g2 = new T.ExtrudeGeometry(f, { depth: 0.4, bevelEnabled: false, curveSegments: 5 }); m.sin(() => m.pon(g2, luz(g2), { ry: k + PI / 2, x: 6.4 * sin(k + PI / 2) })); }
  }); }
  // La silla: una manta azul con su filo, sobre la nuca.
  m.hueso = 3.45;
  const manta = (u, v, k = 0) => { const z = mezcla(12, 38, v), i = tope((z + 74) / 130), c = eje.getPoint(0.5 + (i - 0.62) * 1.15), a = mezcla(-1.75, 1.75, u); return [sin(a) * (19.8 + k), 13.4 + 3.2 * paso(24, 40, z) + cos(a) * (13.4 + k) + 0 * c.y, z - 0.16 * cos(a) * 10]; };
  m.pon(sabana(22, 6, (u, v) => manta(u, v)), AZUL);
  for (const v of [0, 1]) m.tubo(serie(18, (t) => manta(t, v, 0.1)), 0.9, ORO, { n: 5, tramos: 24 });
  for (const u of [0, 1]) m.tubo(serie(6, (t) => manta(u, t, 0.1)), 0.9, ORO, { n: 5, tramos: 9 });
  m.pon(new T.SphereGeometry(1, 22, 14), '#8a5230', { y: 26.6, z: 26, sx: 13.4, sy: 6.4, sz: 13.4 });
  for (const [z, y, s] of [[17.4, 32.4, 0.86], [38.4, 30.4, 0.8]]) m.tubo(serie(10, (t) => { const a = mezcla(-1.25, 1.25, t); return [sin(a) * 11 * s, y - 5 * (1 - cos(a)), z]; }), (t) => (2.4 + 0.6 * sin(PI * t)) * s, OROO, { n: 8, tramos: 14 });
  if (!riendas) return;
  // Las riendas: de la jáquima a la patita de quien monta.
  coseRiendas(m, HUESOS_C.length);
  m.hueso = 4.5;
  m.tubo(serie(20, (t) => { const a = t * V; return [sin(a) * 14.9, 33.4 + cos(a) * 12.6, 59 - cos(a) * 2.6]; }), 0.95, AZULO, { n: 5, tramos: 34 });
};
/** Las ventanas encendidas, de la boca de la concha a la torrecita: el vidrio y su resplandor. Van aparte para prenderlas una por una (`setDrawRange`). */
let VENTANAS = null;
const ventanas = () => {
  if (VENTANAS) return VENTANAS;
  const p = [], c = [], A = new T.Color('#ffe38f'), B = new T.Color('#ff9a1f'), V3 = new T.Vector3(), tri = (M, l) => { for (const [x, y, z, col, a] of l) { p.push(...V3.set(x, y, z).applyMatrix4(M)); c.push(col.r * 1.15, col.g * 1.15, col.b * 1.15, a); } };
  const una = (M, w, y0, y1, k) => {
    const o = [[-w, y0], [w, y0], ...serie(7, (t) => [w * cos(PI * t), y1 + w * sin(PI * t)])], cy = (y0 + y1) / 2, R = [w * 6, (y1 - y0) / 2 + w * 5.4];
    for (let i = 0; i < 14; i++) { const [a, b] = [i, i + 1].map((j) => (j / 14) * V), q = (e) => [R[0] * cos(e), cy + R[1] * sin(e), 2 * k, B, 0]; tri(M, [[0, cy, 2 * k, B, 0.95], q(a), q(b)]); }
    o.forEach((a, i) => { const b = o[(i + 1) % o.length]; tri(M, [[0, cy, 2.2 * k, A, 1], [...a, 2.2 * k, A, 1], [...b, 2.2 * k, A, 1]]); });
  };
  for (const t of [0.085, 0.165, 0.245, 0.325, 0.41, 0.5]) for (const l of [-1, 1]) una(enVentana(t, l).scale(new T.Vector3().setScalar(0.42 + 0.58 * espiral(t).r / 16.4)), 2.2, -3.2, 1.6, 1);
  VENTANAS = new T.BufferGeometry();
  VENTANAS.setAttribute('position', new T.Float32BufferAttribute(p, 3)); VENTANAS.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  VENTANAS.userData.una = p.length / 3 / 12;
  return VENTANAS;
};
const HUESOS_C = [[-1, 0, 0, 0], [0, 0, 6, -46], [0, 0, 8, -14], [0, 0, 10, 14], [3, 0, 17, 42], [4, 0, 29, 58], [5, -6.6, 42, 66.4], [5, 6.6, 42, 66.4], [2, 0, 14, -15]];
/** `anda`, de 0 a 1; `va`, los metros que lleva andados; `mira`, hacia dónde; `esconde`, cuánto se mete en la concha del susto; `encima`: lo que lleva en la silla. */
export function hazCaracol({ alto = 3.4, fase = 0, riendas = false } = {}) {
  const { obj, b, base } = armado(`caracol${riendas}`, caracol(riendas), riendas ? conRiendas(HUESOS_C) : HUESOS_C, alto), silla = new T.Group();
  silla.position.set(0, 21, 12);
  b[3].add(silla);
  // Las ventanas, cuando las enciende (`luces`: cuántas, de 0 a 1; `apaga`: cuánto se han ido).
  let luz = null;
  const prende = (k, va) => {
    if (!luz) { if (!k) return; luz = new T.Mesh(ventanas(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); luz.position.set(0, -14, 15); b[8].add(luz); }
    const n = Math.round(6 * k), o = luz.material;
    luz.visible = n > 0 && va < 1; o.opacity = 1 - va; luz.geometry.setDrawRange(0, n * 2 * luz.geometry.userData.una);
  };
  const anima = (t, { anda = 0, va = 0, mira = 0, sube = 0, esconde: e = 0, luces = 0, apaga = 0 } = {}) => {
    prende(luces, apaga);
    const f = t + fase * 5, w = va * 3.3, res = sin(f * 1.3), q = 1 - anda;
    // La ola del pie: cada tramo se encoge y se alarga un poco después del de atrás.
    for (const i of [1, 2, 3]) { const v = sin(w + 1.3 - i * 1.15); b[i].position.set(base[i].x, base[i].y + (0.7 * cos(w - i * 1.15)) * anda, base[i].z + v * (i === 1 ? 2.2 : 1.2) * anda + (i === 1 ? 9 * e : i === 3 ? -7 * e : 0)); b[i].scale.set(1 + 0.02 * v * anda, 1 - 0.035 * v * anda + 0.008 * res, 1); }
    b[8].rotation.set(0.022 * sin(w - 0.6) * anda + 0.006 * res, 0, 0.018 * sin(w * 0.5) * anda);
    b[8].position.y = base[8].y - 1.6 * e;
    b[4].rotation.set(0.06 * sin(w * 0.5) * anda - 0.1 * sube + 0.02 * res + 0.1 * e, mira * 0.35, 0);
    // Con la escudera encima recoge los ojos y la barbilla antes de rozar sus botas.
    b[4].position.set(0, base[4].y - 3 * e, base[4].z + (riendas ? 8 + 6.5 * sube - 2 * e : -9 * e));
    b[5].rotation.set(0.05 * sin(f * 0.7) * q - 0.18 * sube + 0.12 * e, mira * 0.5 + 0.12 * sin(f * 0.43) * q, 0.05 * sin(f * 0.6));
    b[5].position.set(0, base[5].y - 9.5 * e, base[5].z - 8 * e);
    // Los cuernitos otean cada uno por su lado; de vez en cuando uno se guarda y vuelve a salir.
    for (const [i, l] of [[6, -1], [7, 1]]) { const u = (((f * 0.8 + (l > 0 ? 3.1 : 0)) % 7) + 7) % 7, g = u < 1.4 ? sin((PI * u) / 1.4) ** 2 : 0, k = 1 - 0.3 * g * (1 - e) - 0.72 * e; b[i].rotation.set(0.12 * sin(f * 0.9 + l) + 0.1 * anda + 0.25 * sin(f * 0.31 + l * 2) * q, 0, -l * (0.06 + 0.12 * sin(f * 0.7 + l * 1.7))); b[i].scale.set(1, k, 1); }
  };
  anima(0);
  return { obj, anima, huesos: b, silla, concha: b[8], quien: 'caracol' };
}
/** Montada: las riendas en una patita y el cepillo, en alto, en la otra. */
export const RIENDAS = [{ en: [20, 37, 27], dedos: [-0.35, -0.05, 0.95], palma: [-0.8, 0, -0.3], polo: [34, 28, 6] }, { en: [34, 37, 21], dedos: [-0.9, 0.43, -0.18], palma: [0, -0.65, -0.77], polo: [47, 28, 0] }];
/** El cepillo, bien arriba: así saluda. */
const CEPILLO = { en: [38, 62, 14], dedos: [-0.85, 0.5, 0.2], palma: [0, 0.2, -1], polo: [50, 42, -2] };
/** La ronda: la escudera montada en su caracol. */
export function ronda({ alto = 3.4, fase = 0 } = {}) {
  const c = hazCaracol({ alto, fase, riendas: true }), e = oso('escudera', { alto: alto * 0.7, fase: fase + 0.3 });
  e.obj.scale.setScalar(0.7);
  c.silla.add(e.obj);
  const sujeta = llevaRiendas(c, e), tira = { ...RIENDAS[0], en: [...RIENDAS[0].en] };
  // Lo que se le pide a cualquiera (andar, voltear, saludar) lo reparten entre los dos: el caracol lleva los pasos y la escudera, la cara y la patita del cepillo.
  const anima = (t, o = {}) => {
    const { anda = 0, zanco = 0, gira = 0, saluda = 0, baja = 0, cielo = 0, duerme = 0, mece = 0 } = o, sal = saluda * (0.85 + 0.15 * sin(t * 5));
    // Al alzar la cabeza estira el cuello y la escudera recoge la mano. A caballo
    // los cuernos siguen al halcón de reojo para que las riendas no les crucen la cara.
    const alza = o.sube ?? 0;
    tira.en[0] = 20 - 5.5 * alza;
    tira.en[1] = 37 + 6 * alza;
    tira.en[2] = 27 - 2 * alza;
    c.anima(t, { ...o, anda: min(1, anda), va: o.va ?? zanco * 1.9, mira: (o.mirada ?? tope(gira * 0.9, -1, 1)) * 0.3 });
    e.obj.position.set(0, -5, 14);
    e.anima(t, { monta: 1, abierto: 0.75, manos: [tira, saluda ? [RIENDAS[1], CEPILLO, sal] : RIENDAS[1]], gira, baja, cielo, duerme, mece: mece * 0.6, ...(o.jinete ?? {}) });
    sujeta();
  };
  anima(0);
  return { ...e, obj: c.obj, anima, alto, caracol: c, jinete: e, quien: 'ronda' };
}
/** Con qué patita puede saludar cada quien; a quien no está, no le queda ninguna: saluda con la cabeza. */
const LIBRE = { reina: 1, pescalibros: -1, vidriera: 1, heraldo: -1 }, CARGA = { reina: [1, 0], pescalibros: [0, 1], aguadora: [1, 1], vidriera: [1, 0], cantero: [1, 1], colmenera: [1, 1], heraldo: [0, 1], juglar: [1, 1], halconera: [1, 1] };
/** Nadie suelta lo suyo: andando, la patita que carga no bracea; y al cruzarse con alguien saluda la otra. */
const carga = (o, quien) => {
  const mueve = o.anima, L = LLEVA[quien], C = CARGA[quien], libre = LIBRE[quien], quieto = !libre;
  o.anima = (t, h = {}, ...mas) => {
    let { saluda = 0, brazo, baja = 0, brinca = 0, manos } = h; const { anda = 0 } = h, k = min(1, max(anda * 2.5, saluda));
    if (saluda) { if (libre) brazo = libre; else { baja += 0.9 * saluda; saluda = 0; } }
    if (quieto) brinca = 0;
    if (k > 0 || manos) manos = [0, 1].map((i) => manos?.[i] ?? (C[i] ? { capas: [[L[i], k]] } : null));
    return mueve(t, { ...h, saluda, brazo, baja, brinca, manos }, ...mas);
  };
  o.anima(0);
  return o;
};
/** Lo que `oso()` no arma solo: los animales, y los diez, que llevan algo o que se mueve por su cuenta. */
const con = (quien, f = (o) => o) => (op) => carga(f(oso(quien, op), op), quien);
export const BICHOS = { caracol: hazCaracol, halcon: hazHalcon, ronda, reina: con('reina'), pescalibros: con('pescalibros'), vidriera: con('vidriera'), cantero: con('cantero', labra), aguadora: con('aguadora', cubetas), heraldo: con('heraldo', banderin), colmenera: con('colmenera', abejas), juglar: con('juglar', malabares), halconera: con('halconera', conHalcon) };
