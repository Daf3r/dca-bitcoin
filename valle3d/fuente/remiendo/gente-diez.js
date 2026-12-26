import * as T from 'three';
import { mezcla, Modelo, paso, tabla, tope } from './util.js';

/** Recibe con qué se cose (osos.js: llegan). */
export function visten({ CUERPO, CABEZA, PATA_I, PATA_D, PIE_I, PIE_D, FONDO, PELO, NARIZ, VESTIR, SENTADOS, base, prenda, falda, correa, sabana, enRopa, enTorso, anchoTorso, mofle, caraZ, hocicoZ, ovalo, linea, montanita, trazo, v3 }) {
// ── La gente del mundo remendado. Este texto entra en osos.js: los mismos osos blancos, con traje propio y un oficio en el pueblo. Sin nombres ni emblemas
// de nadie: en el pecho va la montañita de la app, o nada. ──
/** Un metal pintado: cada punto toma el tono de lo que reflejaría (cielo arriba, el horizonte oscuro, el suelo). Va en el color de la malla: no cuesta un material más. */
class Metal { constructor(...t) { this.t = t.map((c) => new T.Color(c)); } }
/** Una luz propia: el color pasa de uno, así que se ve encendida también de noche. */
class Luz { constructor(c, k = 3) { this.c = new T.Color(c).multiplyScalar(k); } }
/** Una luz que de día casi no se nota y de noche se enciende (la prende `uNoche`, en el material de los osos: por eso su rojo va corrido diez). */
class LuzN { constructor(c, k = 1) { this.c = new T.Color(c).multiplyScalar(k); this.c.r -= 10; } }
const metal = (...t) => new Metal(...t), luz = (c, k) => new Luz(c, k), luzN = (c, k) => new LuzN(c, k);
const PON_R = Modelo.prototype.pon, MIRA_R = new T.Vector3(-0.32, 0.84, 0.44).normalize(), NM_R = new T.Matrix3(), NV_R = new T.Vector3(), CO_R = new T.Color();
Modelo.prototype.pon = function (geo, color, donde = {}) {
  if (color instanceof Metal || color instanceof Luz || color instanceof LuzN) {
    const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
    if (!(color instanceof Metal)) for (let i = 0; i < n.count; i++) color.c.toArray(c, i * 3);
    else {
      const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = donde, [som, med, cla, bri] = color.t;
      NM_R.getNormalMatrix(this.m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz))));
      const L = [[-1, med], [-0.42, som], [0.06, med], [0.5, cla], [0.8, bri], [1, cla]];
      for (let i = 0; i < n.count; i++) {
        const e = NV_R.fromBufferAttribute(n, i).applyMatrix3(NM_R).normalize().dot(MIRA_R);
        let k = 0;
        while (k < L.length - 2 && e > L[k + 1][0]) k++;
        CO_R.copy(L[k][1]).lerp(L[k + 1][1], paso(L[k][0], L[k + 1][0], e)).toArray(c, i * 3);
      }
    }
    color = c;
  }
  return PON_R.call(this, geo, color, donde);
};
// El de los brazos, más parejo: se mueven, y un tono pintado que mira al suelo se vería negro al levantar la patita.
const HIERRO_B = metal('#5a636c', '#737d86', '#8f99a2', '#d3dade');
const HIERRO = metal('#343b43', '#5f6871', '#87919a', '#cfd7dc'), HIERRO_O = metal('#20252b', '#3c444c', '#59636c', '#98a2ab'), ORO_M = metal('#8f5a14', '#d79a29', '#f6c64f', '#fff3b8');
const CAPA = 40;
Modelo.metal = metal; Modelo.luz = luz;

/**
 * Una careta: la forma de la cabeza del oso, con su hocico, un poco más grande. `g`, cuánto se separa; `bulto(p, az, el)`, lo que sale de más; `queda(x, y, z)`,
 * menor que cero donde hay careta (así se le abren los ojos, la boca o la cara entera, con el borde limpio).
 */
function careta({ g = 2.6, hocico = g, bulto = () => 0, liso = 3.4 } = {}) {
  const O = new T.Vector3(0, 68, 4), rayo = (d, cx, cy, cz, rx, ry, rz) => {
    const ax = d.x / rx, ay = d.y / ry, az = d.z / rz, ox = (O.x - cx) / rx, oy = (O.y - cy) / ry, oz = (O.z - cz) / rz, a = ax * ax + ay * ay + az * az, b = ax * ox + ay * oy + az * oz, c = ox * ox + oy * oy + oz * oz - 1, q = b * b - a * c;
    return q <= 0 ? 0 : (-b + Math.sqrt(q)) / a;
  };
  const D = new T.Vector3(), radio = (d) => {
    const y = 68 + d.y * 29, k = 1 + mofle(y) * Math.min(1, Math.abs(d.x) * 1.1), A = rayo(d, 0, 71, 0, 30 * k + g, 26.5 + g, 27 + g), B = hocico === null ? 0 : rayo(d, 0, 60, 19, 15.5 + hocico, 11 + hocico, 14 + hocico);
    const h = Math.max(liso - Math.abs(A - B), 0) / liso;
    return (B > 0 ? Math.max(A, B) + h * h * liso * 0.25 : A) + bulto(d, y);
  };
  /** Un punto por su ángulo: `az` da la vuelta (0 al frente) y `el` sube. */
  const en = (az, el, mas = 0) => { D.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); const r = radio(D) + mas; return [O.x + D.x * r, O.y + D.y * r, O.z + D.z * r]; };
  /** El punto de la careta que se ve de frente en (x, y). */
  const sobre = (x, y, mas = 0) => {
    let a = 0, b = 52;
    for (let i = 0; i < 24; i++) { const z = (a + b) / 2; D.set(x, y - O.y, z); const l = D.length(); D.divideScalar(l); if (l < radio(D)) a = z; else b = z; }
    D.set(x, y - O.y, a); const l = D.length(); D.multiplyScalar((l + mas) / l);
    return [D.x, D.y + O.y, D.z + O.z];
  };
  const malla = (m, color, { az = [-1.35, 1.35], el = [-1.05, 1.2], nu = 46, nv = 40, queda = () => -1, mas = 0, corre = (a, e) => e } = {}) => {
    const N = nv + 1, u = [], f = [], P = [], usa = [], ix = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = mezcla(...az, i / nu), q = [a, corre(a, mezcla(...el, j / nv))], p = en(...q, mas); u.push(q); P.push(p); f.push(queda(...p)); }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const k = i * N + j;
      if (f[k] <= 0) { usa[k] = 1; continue; }
      let mejor = null;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const a = i + di, b = j + dj, h = a * N + b;
        if (a < 0 || b < 0 || a > nu || b > nv || f[h] > 0) continue;
        let s0 = 0, s1 = 1;
        for (let n = 0; n < 12; n++) { const s = (s0 + s1) / 2; if (queda(...en(mezcla(u[h][0], u[k][0], s), mezcla(u[h][1], u[k][1], s), mas)) <= 0) s0 = s; else s1 = s; }
        const d = 1 - s0 + (di && dj ? 0.35 : 0);
        if (!mejor || d < mejor[0]) mejor = [d, mezcla(u[h][0], u[k][0], s0), mezcla(u[h][1], u[k][1], s0)];
      }
      if (mejor) { u[k] = [mejor[1], mejor[2]]; P[k] = en(...u[k], mas); usa[k] = 1; }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * N + j, b = a + N, t = [[a, b, a + 1], [b, b + 1, a + 1]];
      for (const l of t) if (l.every((k) => usa[k]) && l.some((k) => f[k] <= 0)) ix.push(...l);
    }
    // La luz sale de la forma y no de sus triángulos: así un ceño en diagonal no se ve a escalones.
    const g2 = new T.BufferGeometry(), dos = new Map(), pos = [], nor = [], e = 0.03, A = new T.Vector3(), B = new T.Vector3();
    const orden = ix.map((k) => { if (!dos.has(k)) { dos.set(k, dos.size); pos.push(...P[k]); const [a, b] = u[k]; A.fromArray(en(a + e, b)).sub(B.fromArray(en(a - e, b))); const C = new T.Vector3().fromArray(en(a, b + e)).sub(B.fromArray(en(a, b - e))); nor.push(...A.cross(C).normalize().toArray()); } return dos.get(k); });
    g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g2.setIndex(orden);
    m.pon(g2, color);
  };
  /** El filo de un hueco que se ve de frente: se camina alrededor de (cx, cy) buscando dónde empieza. */
  const filo = (hueco, cx, cy, n = 34, max = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.2832; let s0 = 0, s1 = max; for (let k = 0; k < 18; k++) { const s = (s0 + s1) / 2; if (hueco(cx + Math.cos(a) * s, cy + Math.sin(a) * s) < 0) s0 = s; else s1 = s; } return [cx + Math.cos(a) * s0, cy + Math.sin(a) * s0]; });
  /** La pared de un hueco: del filo de la careta a la cara, para que no se vea una rendija. */
  const pared = (m, l, hondo, color) => m.pon(sabana(l.length - 1, 1, (a, b) => { const [x, y] = l[Math.round(a * (l.length - 1))]; return sobre(x, y, b ? 0.1 : -hondo); }), color);
  const linea = (m, l, r, color, mas = 0.2, o = {}) => m.tubo(l.map(([x, y]) => sobre(x, y, mas)), r, color, { n: 5, tramos: Math.max(4, (l.length - 1) * 3), ...o });
  return { en, sobre, malla, filo, pared, linea };
}
/** Un remache. */
const remache = (m, p, r = 1.15, color = HIERRO) => m.esfera(r, color, { x: p[0], y: p[1], z: p[2], n: 4, m: 3 });
/** Una vuelta gruesa pegada al cuerpo, a la altura `y`: cinturones y fajas. */
const faja = (m, y0, y1, mas, color, mas0 = 0.9) => m.torno([[anchoTorso(y0) + 1.7 + mas0, y0 - 0.2], [anchoTorso(y0) + 1.7 + mas, y0 + 0.6], [anchoTorso((y0 + y1) / 2) + 1.7 + mas, (y0 + y1) / 2], [anchoTorso(y1) + 1.7 + mas, y1 - 0.6], [anchoTorso(y1) + 1.7 + mas0, y1 + 0.2]], color, { sz: FONDO + 0.02, n: 36 });
/**
 * Una capa que cae de los hombros por detrás, con su forro, sus pliegues y su orilla. `s` va de lado a lado (-1 a 1) y `v` de arriba abajo; los brazos quedan delante.
 * Lleva sus propios huesos (`CAPA`), y por eso se mece.
 */
function capaR(m, color, forro, { W0 = 22, W1 = 42, y0 = 51, y1 = 4, z0 = -13.5, z1 = -29, borde = 0.55, pliegues = 5, onda = 1.9, filo = null, pico = 0, quieta = false, abre = 0.75, cae = 2.4, nu = 32, nv = 8 } = {}) {
  const f = (s, v, k = 0) => {
    const W = mezcla(W0, W1, v ** abre), a = Math.abs(s), fon = mezcla(z0, z1, paso(-0.5, 0.75, v) * 1.18 - 0.18 * (1 - v)), ori = mezcla(0, z1 * borde, v ** 0.6), plie = onda * v * Math.cos(s * Math.PI * pliegues) * (1 - 0.35 * a);
    return [s * W * (1 - 0.06 * v * a * a), mezcla(y0 - cae * a * a, y1 + pico * a * a, v), mezcla(fon, ori, a ** 2.6) + plie + k];
  };
  const antes = m.hueso, cose = (n0) => { if (!quieta) for (const g of m.partes.slice(n0)) { const h = g.attributes.hueso, p = g.attributes.position; for (let i = 0; i < p.count; i++) h.setX(i, (h.getX(i) >= 100 ? 100 : 0) + CAPA + 9.98 * tope((y0 - p.getY(i)) / (y0 - y1))); } };
  const n0 = m.partes.length;
  m.hueso = CUERPO;
  m.pon(sabana(nu, nv, (u, v) => f(1 - u * 2, v)), color); m.sin(() => m.pon(sabana(nu, nv - 2, (u, v) => f(u * 2 - 1, v, 0.9)), forro));
  const c = filo ?? color;
  for (const s of [-1, 1]) m.tubo(Array.from({ length: 11 }, (_, i) => f(s, i / 10, 0.45)), 0.95, c, { n: 5, tramos: 12 });
  m.tubo(Array.from({ length: 33 }, (_, i) => f((i / 32) * 2 - 1, 1, 0.45)), 0.95, c, { n: 5, tramos: 34 });
  cose(n0);
  if (!quieta) m.demas = true;
  m.hueso = antes;
}
/** Botas de armadura: la caña con sus vueltas y la puntera. */
function grebas(m, color, oscuro, { H = 6 } = {}) {
  for (const l of [-1, 1]) {
    const x = 9.6 * l;
    m.hueso = l < 0 ? PIE_I : PIE_D;
    for (const [y, r] of [[7.4, 8.9], [11.2, 8.6]]) m.torno([[r - 1.2, -1.5], [r + 0.5, -0.9], [r + 0.5, 0.9], [r - 1.2, 1.5]], color, { x, y, n: 12 });
    m.torno([[6.6, -2], [9.4, -1.6], [10.2, 0.6], [9.8, 1.9], [7.8, 2.2]], color, { x, y: 7 + H + 2, n: 12 });
    void oscuro;
  }
}

// ── El rey de la máscara ──
const VR = '#225431', VRC = '#2d683e', VRO = '#143821', CINTO = '#7a4a28';
/** La máscara de hierro: ceño, ojos hundidos, hocico con su rejilla y remaches. */
function mascaraR(m) {
  m.hueso = CABEZA;
  const ceno = (x) => 75.4 + 0.4 * (Math.abs(x) - 4.6), ojo = (x, y) => { const u = Math.abs(x) - 11.8, w = y - 73.4; return Math.max((Math.sqrt((u / 7.3) ** 2 + (w / 6.6) ** 2) - 1) * 6.6, (y - ceno(x)) * 0.93); };
  const boca = (x, y) => { const c = 55.6 - 0.018 * x * x; return Math.max(Math.abs(x) - 9.4, Math.abs(y - c) - 3.5) - 0.5; };
  const K = careta({ g: 3.4, hocico: 2.5, bulto: (d, y) => { const x = Math.abs(d.x) * 30; return 2.6 * Math.exp(-(((y - (ceno(x) + 2.8)) / 3.8) ** 2)) * (1 - paso(17, 25, x)) * (d.z > 0 ? 1 : 0) + 1.1 * Math.exp(-((x / 3.4) ** 2)) * paso(62, 70, y) * (1 - paso(80, 90, y)); } });
  const hueco = (x, y) => Math.min(ojo(x, y), boca(x, y));
  K.malla(m, HIERRO, { queda: (x, y, z) => (z < 6 ? -1 : -hueco(x, y)), nu: 42, nv: 30, el: [-0.98, 0.9], az: [-1.42, 1.42], corre: (a, e) => e + 0.4 * Math.min(Math.abs(Math.sin(a)), 0.7) * Math.exp(-(((e - 0.22) / 0.42) ** 2)) * (1 - paso(0.6, 0.9, e)) });
  m.sin(() => K.malla(m, HIERRO, { nu: 24, nv: 4, el: [0.9, 1.5], az: [-1.42, 1.42] }));
  for (const l of [-1, 1]) { const f = K.filo((x, y) => ojo(x, y), 11.8 * l, 72.6); K.pared(m, f, 4.6, '#20252c'); m.sin(() => m.tubo(f.map(([x, y]) => K.sobre(x, y, 0.1)), 0.75, '#2a3038', { n: 5, tramos: 28 })); }
  // La sombra del hueco, y sobre ella el pelo que se le ve alrededor del ojo.
  m.sin(() => { for (const l of [-1, 1]) { ovalo(m, 11.8 * l, 73, 7.8, 7.6, caraZ, 0.35, '#3a4049'); ovalo(m, 11.4 * l, 73.2, 6.2, 7, caraZ, 0.5, luzN('#12e562', 0.95)); } });
  // La rejilla: el fondo oscuro y sus barras.
  const fb = K.filo((x, y) => boca(x, y), 0, 55, 44, 20);
  K.pared(m, fb, 3, '#1b2027');
  m.sin(() => m.pon(sabana(16, 3, (u, v) => { const x = mezcla(9.8, -9.8, u); return K.sobre(x, 55.6 - 0.018 * x * x + mezcla(-3.9, 3.9, v), -2.4); }), '#14181d'));
  for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) K.linea(m, [-3.4, 0, 3.4].map((q) => [x, 55.6 - 0.018 * x * x + q]), 0.95, HIERRO, -0.5, { tramos: 4 });
  m.tubo(fb.map(([x, y]) => K.sobre(x, y, 0.1)), 0.85, HIERRO_O, { n: 5, tramos: 34 });
  // La nariz, de hierro oscuro, y las líneas que bajan de ella.
  const n = K.sobre(0, 66.4);
  m.pon(new T.SphereGeometry(1, 18, 12), HIERRO_O, { x: 0, y: 66.6, z: n[2] - 0.4, sx: 6.2, sy: 4.3, sz: 3.6 });
  m.sin(() => {
    for (const l of [-1, 1]) {
      K.linea(m, [[7 * l, 67.4], [11.6 * l, 63.6], [14 * l, 58], [13.2 * l, 51.6]], 0.55, '#343b45', 0.05);
      K.linea(m, [[19.4 * l, 72], [22 * l, 66], [21.4 * l, 58], [18 * l, 50]], 0.5, '#343b45', 0.05);
      K.linea(m, [[5.6 * l, 79.2], [6 * l, 84], [5 * l, 90]], 0.45, '#343b45', 0.05);
    }
  });
  // La orilla de abajo: un canto que cierra la máscara por debajo de la quijada y le da la vuelta.
  m.tubo(Array.from({ length: 25 }, (_, i) => { const a = mezcla(-1.5, 1.5, i / 24); return K.en(a, -0.98 + 0.2 * paso(0.9, 1.5, Math.abs(a)), -0.5); }), 1.7, HIERRO_O, { n: 6, tramos: 30 });
  m.sin(() => m.pon(sabana(20, 2, (u, v) => { const p = K.en(mezcla(1.45, -1.45, u), -0.96, -0.6); return [p[0] * (1 - 0.6 * v), p[1] + 1.4 * v, mezcla(p[2], 2, 0.75 * v)]; }), '#20252b'));
  for (const l of [-1, 1]) for (const [x, y] of [[10.4, 86.2], [17.6, 84.6], [23.4, 78.4], [25, 70.4], [24.4, 62.4], [16.4, 62.6], [17.6, 54.6]]) remache(m, K.sobre(x * l, y, 0.1), 1.1);
  remache(m, K.sobre(0, 48.4, 0.2), 1.2);
}
/** La capucha, con las orejas por fuera y la punta suave arriba. */
function capuchaR(m, color, dentro, filo) {
  const orilla = (u) => 9 + 9.5 * Math.exp(-(((u - 0.5) / 0.2) ** 2)), f = (u, z, k = 1) => {
    const A = mezcla(3.17, 2.5, tope((z + 14) / 30)), a = mezcla(-A, A, u), r = Math.sqrt(Math.max(0, 1 - (Math.min(z, 0) / 35) ** 2)) * mezcla(1, 0.93, tope(z / 20)) * k, b = Math.abs(a), pico = 5.4 * Math.exp(-((a / 0.27) ** 2)) * tope((z + 26) / 26), pli = 0.55 * Math.sin(b * 9 + z * 0.12) * tope((b - 0.9) / 0.5);
    return [(35.6 + pli + 1.8 * tope(b - 1.5)) * r * Math.sin(a), 71 + (31.4 + pico + pli) * r * Math.cos(a) - 3 * tope(b - 1.5), z - 1.4];
  };
  m.hueso = CABEZA;
  m.pon(sabana(38, 11, (u, v) => f(u, mezcla(-35, orilla(u), v ** 1.5))), color).sin(() => m.pon(sabana(28, 4, (u, v) => f(1 - u, mezcla(-28, orilla(1 - u) - 0.2, v), 0.965)), dentro));
  m.tubo(Array.from({ length: 33 }, (_, i) => f(i / 32, orilla(i / 32) + 0.3, 0.985)), 1.9, filo, { n: 6, tramos: 38 });
  // Por donde salen las orejas: el ojal, cosido.
  for (const l of [-1, 1]) m.en({ x: 21.6 * l, y: 90.6, z: -3, rz: -0.5 * l, ry: 0.12 * l }, () => m.torno([[7.4, -1.6], [9.6, -0.4], [9.2, 1.4], [7.6, 1.8]], filo, { sz: 0.8, n: 13 }));
}
/** El disco de oro que sujeta la capa. */
const disco = (m, a, y, r, R) => { m.en({ x: Math.sin(a) * R, y, z: Math.cos(a) * R * 0.95, ry: a, rx: -0.06 }, () => { m.torno([[0, 1.6], [r * 0.34, 1.7], [r * 0.42, 1], [r * 0.7, 0.9], [r * 0.78, 1.7], [r, 1.2], [r, -0.6], [0, -0.6]].reverse(), ORO_M, { rx: Math.PI / 2, n: 14 }); m.sin(() => { for (let i = 0; i < 8; i++) m.esfera(0.62, ORO_M, { x: Math.sin(i * 0.7854) * r * 0.56, y: Math.cos(i * 0.7854) * r * 0.56, z: 1.2, n: 4, m: 3 }); }); }); };
/** Las mangas del rey: el paño de la capa sobre el hombro, la codera, el antebrazo liso y el puño acampanado. */
const mangaR = (metalA = HIERRO_B, oscuro = HIERRO_O) => ({ manga: oscuro, largo: 0.96, guante: metalA, placas: (p) => {
  // El hombro va con el brazo: así la capa lo cubre también cuando lo levanta.
  p(0.1, [[0, -10.4], [4.6, -9.6], [8.2, -6.4], [9.6, -2]].reverse(), VR, 'brazo', (m, r) => {
    const f = tabla([[0, 9.4], [0.3, 10.9], [0.7, 12.1], [1, 13]]), en = (u, v, k = 0) => { const a = u * 6.2832, q = r + f(v) - 6 + 0.75 * v * Math.sin(a * 7) + k; return [Math.sin(a) * q, mezcla(-2.4, 9.4, v), Math.cos(a) * q]; };
    m.pon(sabana(26, 4, (u, v) => en(1 - u, v)), VR); m.sin(() => m.pon(sabana(18, 2, (u, v) => en(u, v, -0.9)), VRO));
    m.tubo(Array.from({ length: 27 }, (_, i) => en(i / 26, 1, -0.3)), 0.85, VRC, { n: 5, tramos: 28 });
  });
  p(0.55, [[6.6, -3.4], [8.4, -2.6], [9.6, 0], [8.4, 2.6], [6.6, 3.4]], metalA, 'codo');
  p(0.73, [[6.6, -5], [8.2, -4.6], [7.7, 2], [7.4, 6]], metalA, 'codo');
  p(0.97, [[6.6, 3.4], [7.9, 2.6], [8.1, 0.4], [9, -2.6], [11, -6.6], [13.2, -9.6], [13.4, -10.6], [12, -10.4], [8, -4]].reverse(), metalA, 'mano', (m, r) => { m.torno([[8.2, -0.9], [9.1, 0], [8.2, 0.9]].map(([a, b]) => [r + a - 6, b]), HIERRO_O, { y: 0.8, n: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.5, q = r + 5.6; m.sin(() => m.esfera(0.8, HIERRO, { x: Math.sin(a) * q, y: -7.4, z: Math.cos(a) * q, n: 4, m: 3 })); } });
} });
/** Una mano de armadura: el lomo de dos placas y cada dedo con sus tres, que se doblan como los de verdad. */
function manoHierro(m, l, gr, cierra, color = HIERRO_B, junta = '#2b3038') {
  m.esfera(1, junta, { y: 2.6 * gr, z: 0.4 * gr, sx: 6.3 * gr, sy: 6 * gr, sz: 4.5 * gr, n: 7, m: 6 });
  // La palma, de acero claro: es lo que se ve cuando saluda.
  if (cierra < 0.6) m.esfera(1, '#b9c4cc', { y: 2.7 * gr, z: 2.7 * gr, sx: 5.5 * gr, sy: 5.2 * gr, sz: 2.9 * gr, n: 9, m: 6 });
  // El lomo: media vuelta de lámina, y encima otra más corta en los nudillos.
  for (const [y0, y1, a, b, r] of [[-2.6, 3.4, 7, 7.7, 0], [2.6, 7.6, 7.9, 7, 0.5]]) m.pon(sabana(8, 2, (u, v) => { const t = mezcla(1.75, -1.75, u) + Math.PI, q = mezcla(a, b, v) * gr; return [Math.sin(t) * q, mezcla(y0, y1, v) * gr, Math.cos(t) * q * 0.66 - r * gr + 0.4]; }), color);
  const placa = (a, b, r, n = 7) => { const A = v3(a), B = v3(b), L = A.distanceTo(B), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()), 'YXZ'); m.en({ x: a[0], y: a[1], z: a[2], rx: e.x, ry: e.y, rz: e.z }, () => m.torno([[0, -r * 0.5], [r * 0.86, -r * 0.42], [r * 1.12, 0.2], [r * 0.94, L * 0.62], [r * 0.7, L + r * 0.36], [0, L + r * 0.5]], color, { n })); };
  const dedo = (p, dx, gira, largos, r, v = [0, 1, 0]) => { let a = 0, q = p; void v; for (const [i, L] of largos.entries()) { a += gira[i]; const s = [q[0] + dx * Math.cos(a) * L, q[1] + Math.cos(a) * L, q[2] + Math.sin(a) * L]; placa(q.map((k) => k * gr), s.map((k) => k * gr), r * gr * (1 - 0.1 * i), i ? 5 : 6); q = s; } };
  const c = cierra;
  for (const x of [-4.5, 0, 4.5]) dedo([x, 6.2 - Math.abs(x) * 0.26, -0.7], x * 0.06 * (1 - c), [0.1 + c * 0.95, 0.12 + c * 1, 0.1 + c * 0.95], [3.3 + c * 0.8, 2.9 + c * 0.5, 2.1], 2.45);
  const k = -l, P = [[k * 5, 0.6, 0.6], [k * (8.6 - c * 1.8), 3 + c * 1.4, 2 + c * 2.2], [k * (10 - c * 5.4), 6.4 - c * 0.2, 2.8 + c * 4]].map((q) => q.map((v) => v * gr));
  placa(P[0], P[1], 2.6 * gr, 6); placa(P[1], P[2], 2.3 * gr, 6);
}
/** Sentado en su trono: los muslos hacia delante, la rodillera, la canilla y la bota, todo de hierro. Las suelas quedan en y = -18. */
function sienteR(m) {
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? PATA_I : PATA_D;
    m.tubo([[10.5 * l, 12, 4], [12.6 * l, 12.6, 14], [13.4 * l, 12, 22]], (t) => 9.4 - 0.8 * t, HIERRO_O, { n: 9, tramos: 5 });
    m.hueso = l < 0 ? PIE_I : PIE_D; // de la rodilla para abajo va con el pie: así baja las piernas al sentarse (gestos.js)
    m.tubo([[13.4 * l, 12, 22], [13.6 * l, 4, 25], [13.8 * l, -8, 25.6]], (t) => 7.6 + 0.6 * t, HIERRO, { n: 10, tramos: 5 });
    m.en({ x: 13.4 * l, y: 12.6, z: 24, rx: 0.75 }, () => m.torno([[0, 7.4], [4, 6.8], [7.6, 4], [9.2, 0], [8.8, -1.6], [6.6, -2]].reverse(), HIERRO, { n: 12 }));
    for (const [y, r] of [[1.4, 8.4], [-4, 8.8]]) m.torno([[r - 1.4, -1.6], [r + 0.4, -1], [r + 0.4, 0.8], [r - 1.4, 1.6]], HIERRO, { x: 13.7 * l, y, z: 25.4, n: 12 });
    m.pon(new T.SphereGeometry(1, 16, 9), HIERRO, { x: 14.2 * l, y: -11.6, z: 30, sx: 9.6, sy: 6.6, sz: 13 }).pon(new T.CylinderGeometry(1, 1, 1, 16), '#2b3038', { x: 14.2 * l, y: -16.2, z: 30, sx: 9.9, sy: 3.4, sz: 13.2 });
    m.torno([[8, -1.4], [9.5, -0.8], [9.5, 0.8], [8, 1.4]], HIERRO, { x: 14.2 * l, y: -9.6, z: 30.6, rx: 0.5, sz: 1.2, n: 12 });
  }
}
Object.assign(VESTIR, {
  /** El rey: gruñón y de la familia. De pie. */
  rey(m, trono = false) {
    base(m, { sentado: trono, patas: trono ? sienteR : null, careta: true, capucha: undefined, orejas: 'capucha', cejas: false, cola: false, sinMechones: true, pantalon: HIERRO_O, bota: HIERRO, suela: '#2b3038', canaMas: 6, traje: true, brazos: [{ ...mangaR(), hierro: manoHierro, codo: [-28, 33, 4], mano: [-26, 22.6, 13], cierra: 0.3 }, { ...mangaR(), hierro: manoHierro, codo: [28, 33, 4], mano: [26, 22.6, 13], cierra: 0.66 }] }, () => {
      prenda(m, VR, 15);
      falda(m, VR, { y: 10.4, r: 26.6 });
      m.torno([[26.3, 10], [27.5, 10.6], [27.2, 13], [25.8, 13.6]], VRO, { sz: 0.9, n: 22 });
      m.tubo([[0, 11, 24.4], [0, 16, 23.8], [0, 21, 22.8]], 0.9, VRO, { n: 6, tramos: 10 });
      faja(m, 21, 26.6, 1.5, CINTO);
      { const p = enRopa(0, 23.8, 2.2); m.bloque(8.4, 7.6, 1.8, ORO_M, { x: p[0], y: p[1], z: p[2], r: 0.8 }).bloque(4.6, 3.8, 2, CINTO, { x: p[0], y: p[1], z: p[2] + 0.2, r: 0.4 }); }
      for (const a of [-1.05, 1.05]) { const p = enRopa(a, 21.6, 2.6); m.en({ x: p[0], y: p[1], z: p[2], ry: a }, () => m.bloque(7.4, 8.4, 4.4, '#8a5630', { r: 1.2 }).bloque(7.8, 3.4, 4.8, '#6b3f22', { y: 2.7, r: 1 }).esfera(0.8, ORO_M, { y: 1.6, z: 2.6, n: 8 })); }
      // La capa: sale de los hombros, cae por fuera de los brazos hasta los tobillos y se abre abajo. De frente se le ven las dos orillas.
      capaR(m, VR, VRO, trono ? { filo: VRC, y1: 5, W0: 27, W1: 33, z0: -14, z1: -21, borde: -0.1, onda: 1, quieta: true } : { filo: VRC, W0: 29, W1: 50, abre: 0.6, y0: 53, cae: 5, y1: 3.4, pico: -1.4, z0: -14, z1: -31, borde: 0.34, onda: 2.2, pliegues: 6, nu: 40 });
      // El cuello, cruzado sobre los hombros, sus dos discos y la cadena que los une.
      m.torno([[19, 39.6], [24.6, 40.2], [27.2, 43.6], [26.4, 47.2], [22, 49.6], [13, 50.6]], VRC, { sz: 0.95, n: 26 }).torno([[24.4, 39.4], [26, 40], [25.8, 41.8], [24.2, 42]], VRO, { sz: 0.95, n: 26 });
      for (const l of [-1, 1]) disco(m, 0.66 * l, 41.6, 6.6, 27.4);
      const N = 9, caida = (t) => { const a = mezcla(-0.46, 0.46, t), q = 28.4 + 0.5 * Math.sin(Math.PI * t); return [Math.sin(a) * q, 40.6 - 5.6 * Math.sin(Math.PI * t) ** 0.8, Math.cos(a) * q * 0.95]; };
      for (let i = 0; i < N; i++) { const p = caida((i + 0.5) / N), q = caida((i + 0.6) / N); m.en({ x: p[0], y: p[1], z: p[2], ry: Math.atan2(p[0], p[2]) * 1.05, rz: Math.atan2(q[1] - p[1], q[0] - p[0]) }, () => m.tubo(Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.0472) * 2.5, Math.sin(k * 1.0472) * (i % 2 ? 0.7 : 1.7), i % 2 ? 0.5 * Math.sin(k * 1.0472) : 0]), 0.62, ORO_M, { n: 4, tramos: 8, cerrado: true })); }
    });
    if (!trono) grebas(m, HIERRO, HIERRO_O);
    m.en({ y: trono ? -9 : 0 }, () => { mascaraR(m); capuchaR(m, VR, '#143620', VRC); });
  },
  'rey-trono': (m) => VESTIR.rey(m, true),
});

/** Una costura ligera pegada al cuerpo: `l` son [ángulo, altura]. */
const rayaR = (m, l, r, color, mas = 0.1, tramos = l.length * 2) => m.tubo(l.map(([a, y]) => enRopa(a, y, mas)), r, color, { n: 4, tramos, tapas: false });
/**
 * El pelo que cae por la nuca hasta los hombros, en mechones de distinto largo; debajo va una lámina corta, para que no quede hueco. `mechones`: [ángulo, dónde acaba, grueso,
 * cuánto se abre la punta], y cada uno sale a los dos lados.
 */
function nucaR(m, color, oscuro, mechones, { a0 = 1.2, y0 = 76, y1 = 55 } = {}) {
  const S = 6.2832, en = (a, y, k) => { const h = tope((y - 71) / 26.5, -1, 1), q = Math.max(Math.sqrt(1 - Math.min(0.999, h * h)), 0.92); return [Math.sin(a) * (30.4 * q + k), y, Math.cos(a) * (27.4 * q + k)]; };
  m.sin(() => { m.pon(sabana(26, 3, (u, v) => en(mezcla(a0, S - a0, u), mezcla(y0, y1, v), 1.4)), oscuro); m.pon(sabana(20, 2, (u, v) => en(mezcla(a0, S - a0, 1 - u), mezcla(66, y1, v), -1)), oscuro); });
  for (const [a, y2, g, sale, c = color] of mechones) for (const l of Math.abs(a - Math.PI) < 0.01 ? [1] : [-1, 1]) {
    const y3 = mezcla(y0, y2, 0.62);
    m.tubo([en(a * l, y0 + 3, -0.6), en(a * l, mezcla(y0, y2, 0.3), g * 0.42), en((a + 0.03) * l, y3, g * 0.5), en((a + 0.05) * l, y2, sale)], tabla([[0, g * 0.5], [0.3, g], [0.66, g * 0.82], [1, 0.25]]), c, { n: 6, tramos: 7 });
  }
}

// ── El inventor que se estira ──
const AZ_I = '#2a62b5', AZ_IO = '#1f4a8c', NEGRO_I = '#232d47', CAST = '#5d3c26', CAST_O = '#472c1a', SIEN = '#e6e8ec';
/** El pelo: una sola copa peinada hacia un lado, con la raya, y las sienes blancas a los dos costados. */
function peloI(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.2, hocico: null, bulto: (d, y) => { const a = Math.atan2(d.x, d.z), e = Math.asin(tope(d.y, -1, 1)); return 2.6 * paso(0.35, 1.1, e) + 0.55 * Math.sin(a * 13 + e * 3) * paso(0.2, 0.8, e) + 0.34 * Math.sin(a * 13 + e * 3) * paso(1.9, 2.5, Math.abs(a)) * (1 - paso(0.2, 0.8, e)) + 1.3 * Math.exp(-(((Math.abs(a) - 1.35) / 0.4) ** 2) - ((e - 0.1) / 0.4) ** 2) + 0.5 * paso(78, 82, y); } });
  // La línea del pelo: despejada al frente, con sus entradas; baja en patilla corta delante de la oreja, rodea la mejilla y llega a la nuca en puntas.
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.62 ? 91.4 - 3.4 * Math.exp(-(((a + 0.06) / 0.3) ** 2)) - 1.4 * paso(0.4, 0.62, b) : b < 0.86 ? mezcla(90, 66.4, paso(0.62, 0.86, b) ** 1.2) : mezcla(66.4, 53.4, paso(1.2, 2.2, b)) + 2.6 * Math.abs(Math.sin(a * 5.2)) * paso(1.2, 1.8, b); return l - y; };
  K.malla(m, CAST, { az: [-Math.PI, Math.PI], el: [-0.6, 1.5], nu: 60, nv: 20, queda: nace });
  // El copete, en mechones que van de la raya hacia el otro lado y se levantan al frente.
  const mecha = (l, r, c) => m.tubo(l, tabla(r), c, { n: 10, tramos: 16 });
  for (const [p, r, c] of [
    [[[-11, 91.8, 18.4], [-4, 99.4, 19], [7, 102.4, 16.4], [18, 97.6, 10.6], [25, 89.4, 4]], [[0, 2.6], [0.3, 6.6], [0.7, 6], [1, 1]], CAST],
    [[[-11, 95.4, 11], [-3, 102.4, 9.6], [8, 102.6, 5], [18, 96.4, -1], [24, 88, -7]], [[0, 2], [0.35, 5], [0.7, 4.6], [1, 0.8]], CAST],
    [[[-10.4, 92, 18], [-16, 94, 13.6], [-21.6, 90, 8.6], [-25.6, 83.4, 3]], [[0, 2.4], [0.4, 5], [0.8, 4], [1, 0.8]], CAST],
    [[[-8.6, 90.6, 21], [0, 96.4, 22.4], [10, 96.6, 19.6], [19.4, 90.4, 14.6]], [[0, 1.6], [0.35, 4.8], [0.75, 4], [1, 0.6]], CAST],
  ]) mecha(p, r, c);
  // Las sienes: blancas, cortas y pegadas a la cabeza; nacen en la patilla y se meten enseguida, afinándose, en el castaño.
  canasR(m, K, SIEN);
  // La nuca: mechones cortos que bajan pegados al cuello, cada uno de su largo.
  for (const [a, e1, g] of [[3.05, -0.8, 5], [2.62, -0.68, 4.8], [-2.66, -0.76, 4.9], [2.2, -0.62, 4.4], [-2.24, -0.58, 4.4]]) m.tubo(Array.from({ length: 6 }, (_, i) => { const t = i / 5; return K.en(a - 0.05 * t * Math.sign(a), mezcla(0.12, e1, t), 1.5 * Math.sin(Math.PI * (0.1 + 0.8 * t)) - 0.6); }), tabla([[0, 0.4], [0.35, g * 0.8], [0.6, g], [1, 0.2]]), CAST, { n: 7, tramos: 8 });
}
Object.assign(VESTIR, {
  /** El inventor: su traje azul y los brazos que llegan a todo. */
  inventor(m) {
    const B = { manga: AZ_I, largo: 0.97, puno: NEGRO_I, guante: NEGRO_I, elastico: true };
    base(m, { orejas: 'arriba', cejas: CAST_O, pantalon: AZ_I, bota: NEGRO_I, suela: '#0e1422', canaMas: 5, sinMechones: true, brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_I, 10.4);
      // El cuello alto y la franja de los hombros, oscuros.
      m.torno([[14, 44.6], [19.2, 45.4], [18.8, 48.4], [16, 51.6], [12, 53]], NEGRO_I, { sz: 0.95, n: 32 });
      faja(m, 19.6, 23.4, 0.7, NEGRO_I, 0.3);
      m.sin(() => { for (const l of [-1, 1]) correa(m, [[0.98 * l, 23.6], [0.94 * l, 32], [0.8 * l, 41], [0.7 * l, 46]], 0.42, AZ_IO, 0.1); });
      // La montañita, en su círculo.
      m.sin(() => { ovalo(m, 0, 34.4, 8.6, 8.2, enTorso(), 0.5, NEGRO_I); ovalo(m, 0, 34.4, 7.5, 7.1, enTorso(), 0.7, '#fbfaf4'); montanita(m, -0.3, 34, 0.58, enTorso(), 0.95, AZ_I); });
    });
    peloI(m);
  },
});

// ── El del visor ──
const AZ_V = '#22346e', AZ_VO = '#141f45', AM_V = '#f4b62c', AM_VO = '#c4851a', ORO_V = metal('#9a6516', '#e0a32c', '#ffd259', '#fff6c4');
/** Un parche con cualquier forma, pegado a una careta: `borde(t)` da su orilla alrededor de (cx, cy), y `mas` cuánto se levanta. */
const parcheR = (m, K, cx, cy, borde, mas, color, n = 28, anillos = 4) => m.pon(sabana(n, anillos, (u, v) => { const [x, y] = borde(u * 6.2832); return K.sobre(cx + x * v, cy + y * v, mas); }), color);
/** Una capucha ceñida con la cara abierta. `hueco(x, y)`, menor que cero en la cara. */
function cenida(m, K, color, orilla, hueco, [cx, cy], { el = [-1.05, 1.5], nu = 64, nv = 28, r = 1.1 } = {}) {
  K.malla(m, color, { az: [-Math.PI, Math.PI], el, nu, nv, queda: (x, y, z) => (z < 4 ? -1 : -hueco(x, y)) });
  if (orilla) { const f = K.filo(hueco, cx, cy, 40, 34); m.tubo(f.map(([x, y]) => K.sobre(x, y, 0)), r, orilla, { n: 6, tramos: 44 }); K.pared(m, f, 2.2, orilla); }
}
/** El ojal por donde sale cada oreja. */
const ojales = (m, color, q = [21.4, 88.6, -2.4, 0.42], r = 8) => { for (const l of [-1, 1]) m.en({ x: q[0] * l, y: q[1], z: q[2], rz: -q[3] * l, ry: 0.12 * l }, () => m.torno([[r - 1.2, -1.6], [r + 0.9, -0.4], [r + 0.6, 1.2], [r - 1, 1.6]], color, { sz: 0.78, n: 22 })); };
/** Una pieza redonda pegada al torso, mirando hacia fuera: hebillas, discos y broches. */
const enPecho = (m, a, y, mas, f) => { const p = enRopa(a, y, mas); m.en({ x: p[0], y: p[1], z: p[2], ry: a, rx: -0.16 * tope((y - 27) / 14, -1, 1) }, f); };
const redondel = (m, r, color, alto = 1.2, n = 20) => m.torno([[0, alto], [r * 0.72, alto], [r * 0.9, alto * 0.8], [r, alto * 0.2], [r, -0.8], [0, -0.8]].reverse(), color, { rx: Math.PI / 2, n });
function visorV(m, prende = true) {
  m.hueso = CABEZA;
  const K = careta({ g: 1.9, hocico: null }), cara = (x, y) => (Math.sqrt((x / 21.4) ** 2 + ((y - 58.5) / 15.4) ** 2) - 1) * 15;
  const copa = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a); return y - (b < 1.2 ? 80 : mezcla(80, 91.5, paso(1.2, 1.9, b))); };
  K.malla(m, AZ_V, { az: [-Math.PI, Math.PI], el: [-1.05, 1.2], nu: 58, nv: 24, queda: (x, y, z) => Math.max(copa(x, y, z), z < 4 ? -1 : -cara(x, y)) });
  { const f = K.filo(cara, 0, 57, 34, 34); m.tubo(f.map(([x, y]) => K.sobre(x, y, 0)), 1.1, AZ_VO, { n: 5, tramos: 36 }); K.pared(m, f, 2.2, AZ_VO); }
  // Arriba va abierta: el pelo castaño, echado hacia delante y a un lado, por encima del visor.
  const P = careta({ g: 1.2, hocico: null, bulto: (d) => 1.6 * paso(0.4, 1, Math.asin(tope(d.y, -1, 1))) });
  P.malla(m, CAST, { az: [-Math.PI, Math.PI], el: [0.28, 1.5], nu: 36, nv: 9 });
  m.tubo(Array.from({ length: 25 }, (_, i) => { const a = mezcla(1.25, 5.03, i / 24), y = Math.min(mezcla(80, 91.5, paso(1.2, 1.9, Math.min(a, 6.2832 - a))), 91.5); let e0 = 0, e1 = 1.3; for (let k = 0; k < 14; k++) { const e = (e0 + e1) / 2; if (K.en(a, e)[1] < y) e0 = e; else e1 = e; } return K.en(a, e0, 0); }), 1.2, AZ_VO, { n: 5, tramos: 26 });
  for (const [f, t0, t1, alto, g, tu, q] of [[-0.5, 0.62, 2, 3, 5, 0.2, CAST], [-0.2, 0.56, 2.1, 4.6, 5.6, 0.12, CAST], [0.12, 0.54, 2.1, 5, 5.8, 0.02, CAST], [0.42, 0.6, 2, 3.8, 5.2, -0.1, CAST], [-0.02, 0.74, 1.9, 7, 4.4, 0.1, CAST_O]]) m.tubo(hebra(P, f, t0, t1, alto, tu), tabla([[0, 0.4], [0.18, g * 0.8], [0.45, g], [0.8, g * 0.7], [1, 0.3]]), q, { n: 7, tramos: 11 });
  // El visor: una banda de oro que da la vuelta de sien a sien, con su franja encendida.
  const V = careta({ g: 4.6, hocico: null, bulto: (d) => 1.7 * Math.exp(-((Math.atan2(d.x, d.z) / 0.62) ** 2)) }), A = 1.44, hi = (a) => mezcla(85, 80.4, tope(Math.abs(a) / A) ** 1.6), lo = (a) => mezcla(73.4, 70.6, tope(Math.abs(a) / 0.5)) + 1.2 * paso(0.7, A, Math.abs(a));
  const elDe = (a, y) => { let e0 = -0.6, e1 = 1; for (let k = 0; k < 16; k++) { const e = (e0 + e1) / 2; if (V.en(a, e)[1] < y) e0 = e; else e1 = e; } return e0; };
  const banda = (a1, y0, y1, mas, nu, nv) => sabana(nu, nv, (u, v) => { const a = mezcla(-a1, a1, u); return V.en(a, elDe(a, mezcla(y1(a), y0(a), v)), mas); });
  m.pon(banda(A, lo, hi, 0, 40, 4), ORO_V);
  for (const f of [hi, lo]) {
    const l = Array.from({ length: 25 }, (_, i) => { const a = mezcla(-A, A, i / 24); return [a, elDe(a, f(a))]; });
    m.tubo(l.map(([a, e]) => V.en(a, e, 0)), 1.15, ORO_V, { n: 7, tramos: 40 });
    m.pon(sabana(24, 1, (u, v) => { const [a, e] = l[Math.round(u * 24)]; return V.en(a, e, (f === hi ? 1 - v : v) * -4.4); }), ORO_V);
  }
  const L = 1.22, medio = (a) => (hi(a) + lo(a)) / 2, gordo = (a) => 3.1 * (1 - 0.45 * paso(0.7, L, Math.abs(a)));
  m.sin(() => {
    m.pon(banda(L + 0.05, (a) => medio(a) - gordo(a) - 0.8, (a) => medio(a) + gordo(a) + 0.8, 0.25, 40, 2), '#3a0a08');
    m.pon(banda(L, (a) => medio(a) - gordo(a), (a) => medio(a) + gordo(a), 0.6, 40, 2), prende ? luz('#ff0d08', 1.15) : '#7d1a16');
    m.pon(banda(L - 0.3, (a) => medio(a) + gordo(a) * 0.38, (a) => medio(a) + gordo(a) * 0.62, 0.8, 30, 1), prende ? luz('#ff7a5c', 1.4) : '#b0463a');
  });
  for (const l of [-1, 1]) { const p = V.en(1.5 * l, elDe(1.5, 75.4), -1.6); m.en({ x: p[0], y: p[1], z: p[2], ry: 1.5 * l }, () => { redondel(m, 7, ORO_V, 2.6, 24); m.sin(() => redondel(m, 3.4, AZ_VO, 3, 18)); }); }
}
/** Dos correas que se cruzan en el pecho y en la espalda, planas. */
const cinta = (m, l, w, color, mas = 0.5) => m.pon(sabana(18, 2, (u, v) => { const k = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), t = k - i, a = mezcla(l[i][0], l[i + 1][0], t), y = mezcla(l[i][1], l[i + 1][1], t), da = (l[i + 1][0] - l[i][0]) * 20, dy = l[i + 1][1] - l[i][1], n = Math.hypot(da, dy); const s = (0.5 - v) * 2 * w; return enRopa(a - (dy / n) * (s / 20), y + (da / n) * s, mas + (v === 0.5 ? 0.25 : 0)); }), color);

// ── El del martillo ──
const RUBIO = '#e0ab4c', RUBIO_C = '#f0c76c', RUBIO_O = '#a5722c', BARBA = '#b9792f', BARBA_O = '#8a5720', PLATA = metal('#5f6871', '#9aa4ad', '#ccd4da', '#ffffff'), PECHERA = metal('#1d2229', '#353d47', '#4b5560', '#8f9ba6'), GRANA = '#b8232c', GRANA_O = '#7c151d', CUERO_R = '#5b3a24';
/** Su cabeza: el pelo echado hacia atrás hasta los hombros, con media coleta; cejas fuertes y barba completa. */
function melenaR(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.1, hocico: null, bulto: (d) => 1.1 * paso(0.35, 1, Math.asin(tope(d.y, -1, 1))) });
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.6 ? 90.4 - 1.8 * Math.exp(-((a / 0.12) ** 2)) + 1.8 * Math.exp(-(((b - 0.34) / 0.16) ** 2)) : b < 0.92 ? mezcla(90.6, 60, paso(0.6, 0.92, b) ** 1.2) : mezcla(60, 50, paso(1.2, 2.2, b)); return l - y; };
  K.malla(m, RUBIO, { az: [-Math.PI, Math.PI], el: [-0.55, 1.5], nu: 52, nv: 16, queda: nace });
  m.sin(() => {
    for (const [f, t0, alto, g, tu, c] of [[-0.6, 1, 1.4, 4.6, 0.12, RUBIO], [-0.34, 0.92, 2.5, 5, 0.08, RUBIO_C], [-0.07, 0.9, 3, 5.4, 0.02, RUBIO], [0.2, 0.92, 2.7, 5, -0.05, RUBIO_C], [0.42, 0.96, 2.1, 4.8, -0.08, RUBIO], [0.64, 1.04, 1.2, 4.2, -0.12, RUBIO_C]]) m.tubo(hebra(K, f, t0, 2.7, alto, tu), tabla([[0, 0.5], [0.14, g * 0.66], [0.42, g], [0.8, g * 0.7], [1, 0.3]]), c, { n: 6, tramos: 9 });
    for (const [f, tu] of [[-0.47, 0.1], [-0.2, 0.05], [0.07, -0.01], [0.32, -0.06], [0.54, -0.1]]) m.tubo(hebra(K, f, 0.97, 2.5, 3.6, tu), (t) => 0.8 * Math.sin(Math.PI * (0.06 + 0.88 * t)), RUBIO_O, { n: 4, tramos: 12 });
  });
  // De las sienes salen dos trenzas que se juntan atrás en media coleta, con su tira de cuero.
  for (const l of [-1, 1]) m.tubo(Array.from({ length: 11 }, (_, i) => { const t = i / 10; return K.en(mezcla(1, 2.98, t) * l, mezcla(0.34, 0.36, t) + 0.1 * Math.sin(Math.PI * t), 1.1 - 2.8 * (1 - t) ** 5); }), (t) => (1.9 + 0.55 * Math.abs(Math.sin(t * 22))) * Math.min(1, 0.3 + t * 5), RUBIO_C, { n: 5, tramos: 18 });
  { const p = K.en(Math.PI, 0.35, 1.6); m.en({ x: p[0], y: p[1], z: p[2], rx: 0.55 }, () => m.torno([[2.6, -2.4], [4.5, -1.7], [4.5, 1.7], [2.6, 2.4]], CUERO_R, { n: 12 })); m.tubo([[0, p[1] + 4, p[2] + 2.4], [0, p[1], p[2] - 0.8], [0, p[1] - 9, p[2] - 4.4], [0.6, p[1] - 19, p[2] - 5.4], [0, p[1] - 29, p[2] - 3.6]], tabla([[0, 2], [0.14, 3], [0.45, 5.6], [0.75, 4.6], [1, 0.25]]), RUBIO_C, { n: 8, tramos: 12 }); }
  nucaR(m, RUBIO, RUBIO_O, [[1.2, 49, 4.8, 5], [1.62, 47, 5.2, 4.6, RUBIO_C], [2.04, 45.4, 5.4, 4.4], [2.46, 46.6, 5.2, 4, RUBIO_C], [2.84, 44.6, 5, 4]]);
  // La barba completa: baja de la patilla, cubre la quijada y rodea la boca; abajo acaba en mechones.
  const B = careta({ g: 2.6, hocico: 2, liso: 6, bulto: (d) => 0.6 * Math.sin(Math.atan2(d.x, d.z) * 15 + d.y * 5) * paso(0.05, -0.2, d.y) + 1.4 * paso(-0.35, -0.8, d.y) - 1.7 * paso(0.86, 1.14, Math.abs(Math.atan2(d.x, d.z))) }), labio = (b) => (b < 7.4 ? 53 + 0.03 * b * b : b < 15 ? mezcla(54.6, 61.6, paso(7.4, 15, b)) : mezcla(61.6, 70, paso(15, 27, b)));
  B.malla(m, BARBA, { az: [-1.2, 1.2], el: [-1.12, 0.1], nu: 40, nv: 14, queda: (x, y, z) => { const a = Math.abs(Math.atan2(x, z)); return Math.max(y - labio(Math.abs(x)), 24 * (a - 1.18)); } });
  m.sin(() => { for (const l of [-1, 1]) for (const [x0, y0, x1, y1] of [[21.6, 62.6, 17.4, 49.6], [17.4, 60, 12.6, 47.4], [24.6, 61.4, 21.8, 52.4]]) m.tubo([0, 0.33, 0.66, 1].map((t) => B.sobre((mezcla(x0, x1, t) + 0.8 * Math.sin(t * 5)) * l, mezcla(y0, y1, t), 0.1)), (t) => 0.7 * Math.sin(Math.PI * (0.08 + 0.84 * t)), BARBA_O, { n: 4, tramos: 7, tapas: false }); });
  for (const [x, h, g] of [[0, 8.6, 3.9], [4.8, 7.6, 3.6], [9.4, 6.4, 3.2], [13.6, 5, 2.9]]) for (const l of x ? [-1, 1] : [1]) { const q = B.sobre(x * l, 51.4, -1.6), k = 1 - x * 0.012; m.tubo([[q[0], q[1] + 1.6, q[2] - 0.6], [q[0] * k, q[1] - h * 0.45, q[2] + 0.7], [q[0] * k * 0.94, q[1] - h - 1.4, q[2] - 1.6]], tabla([[0, g * 0.5], [0.35, g], [1, 0.2]]), x === 4.8 ? BARBA_O : BARBA, { n: 7, tramos: 7 }); }
  // El bigote, que se junta con ella, y las cejas.
  for (const l of [-1, 1]) m.tubo([[0.5 * l, 62.6], [5 * l, 61.8], [10 * l, 58.8], [13.4 * l, 54]].map(([x, y]) => [x, y, Math.max(hocicoZ(x, y), 23) + 0.8]), tabla([[0, 1.3], [0.35, 2.5], [0.75, 2.2], [1, 0.8]]), BARBA, { n: 7, tramos: 9 });
  m.sin(() => {
    trazo(m, [[-4.6, 57.4], [-1.6, 55.8], [2, 55.8], [5.4, 57.8]], 0.78, hocicoZ, 0.15, NARIZ);
    for (const l of [-1, 1]) trazo(m, [[4.4 * l, 79.6], [9 * l, 82.4], [14.4 * l, 84.4], [20 * l, 82]], (t) => 1 + 1.6 * Math.sin(Math.PI * (0.16 + 0.66 * t)), caraZ, 0.4, '#8a5a22');
  });
}

// ── El de la armadura ──
const ROJO_M = metal('#5c0a10', '#93121a', '#b81d22', '#ec6a56'), ROJO_MB = metal('#7d1017', '#9c161c', '#b81f24', '#e45f4e'), ORO_B = metal('#a8731a', '#cf9426', '#ebb53c', '#ffe79a'), ORO_C = metal('#8a5510', '#c98a1e', '#e9b03a', '#ffe48e'), JUNTA = '#2a2d34', ARCO = '#c9f6ff';
function cascoR(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 3, hocico: 1.8, liso: 12 }), w = tabla([[44, 11.4], [50, 14.6], [56, 16.6], [63, 17.4], [68, 21], [74, 22.6], [80, 21], [92, 18]]), techo = (x) => 89.8 - 3.8 * paso(6, 10.4, Math.abs(x)), placa = (x, y) => Math.max((Math.abs(x) - w(y)) * 0.95, y - techo(x), 45.6 - y);
  // El casco rojo y, dentro de su marco, la cara de oro: dos piezas, con la junta oscura en medio.
  K.malla(m, ROJO_M, { az: [-Math.PI, Math.PI], el: [-1.05, 1.5], nu: 58, nv: 22, queda: (x, y, z) => (z < 4 ? -1 : -placa(x, y)) });
  K.malla(m, ORO_C, { az: [-1.05, 1.05], el: [-0.82, 0.82], nu: 30, nv: 24, mas: -0.5, queda: (x, y, z) => (z < 2 ? 1 : placa(x, y) - 0.6) });
  const f = K.filo(placa, 0, 66, 90, 34);
  m.sin(() => m.tubo(f.map(([x, y]) => K.sobre(x, y, -0.25)), 0.55, '#3a0a0d', { n: 5, tramos: 110 }));
  // Los ojos: dos rendijas de luz, rectas por arriba y más bajas hacia la nariz. La placa va lisa: sin nariz, y por boca una ranura recta.
  for (const l of [-1, 1]) {
    const o = (k, h = k) => (t) => { const c = Math.cos(t), s = Math.sin(t); return [6.6 * k * Math.sign(c) * Math.abs(c) ** 0.6, (s > 0 ? 1.35 : 1.75) * h * Math.sign(s) * Math.abs(s) ** 0.75 + 0.13 * 6.6 * c * l]; };
    m.sin(() => { parcheR(m, K, 11.4 * l, 73.2, o(1.2, 1.75), 0.1, '#241a14', 22, 2); parcheR(m, K, 11.4 * l, 73.2, o(1), 0.45, luz('#bdf3ff', 1.7), 22, 2); });
  }
  m.sin(() => {
    parcheR(m, K, 0, 55.4, (t) => { const c = Math.cos(t), s = Math.sin(t); return [8 * Math.sign(c) * Math.abs(c) ** 0.4, 0.95 * Math.sign(s) * Math.abs(s) ** 0.5]; }, 0.1, '#3a210c', 20, 2);
    const J = '#7a4a10';
    for (const l of [-1, 1]) {
      // La quijada: de la comisura baja al mentón, y del pómulo va a la comisura.
      K.linea(m, [[8.2 * l, 55.4], [9.8 * l, 51], [8.8 * l, 46.4]], 0.5, J, -0.35, { n: 4 }); K.linea(m, [[8.2 * l, 55.4], [12.4 * l, 59.6], [16.9 * l, 62.6]], 0.5, J, -0.35, { n: 4 });
      K.linea(m, [[4.4 * l, 71.6], [6.4 * l, 64.6], [12.2 * l, 60.6]], 0.42, J, -0.35, { n: 4 }); K.linea(m, [[8 * l, 78.4], [8.6 * l, 85.6]], 0.42, J, -0.35, { n: 4 });
    }
    // Las líneas del casco, por arriba y hacia atrás.
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.78, 2.7, i / 11), a = 0.42 * l; return K.en(e > 1.57 ? Math.PI - a : a, e > 1.57 ? Math.PI - e : e, 0.02); }), 0.42, '#5e0f12', { n: 4, tramos: 14 });
  });
  for (const l of [-1, 1]) { const p = K.en(1.55 * l, 0.08, -0.4); m.en({ x: p[0], y: p[1], z: p[2], ry: 1.55 * l }, () => { redondel(m, 6.4, ROJO_MB, 1.6, 16); m.sin(() => redondel(m, 3.6, '#5e0f12', 1.8, 12)); }); }
}

// ── El que trepa ──
const RJ_T = '#cf2730', AZ_T = '#2459b0', TELA_T = '#5b0f18', HILO_T = '#f6ead2';
function mascaraT(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 1.5, hocico: 1.1, liso: 5 });
  K.malla(m, RJ_T, { az: [-Math.PI, Math.PI], el: [-1.05, 1.5], nu: 64, nv: 30 });
  { const n = K.sobre(0, 66.4); m.pon(new T.SphereGeometry(1, 14, 9), RJ_T, { x: 0, y: 66.8, z: n[2] - 1.6, sx: 5.8, sy: 4, sz: 3.6 }); }
  // La telaraña: rayos que salen de entre los ojos y vueltas que cuelgan de rayo a rayo.
  const C = new T.Vector3(0, 0.03, 1).normalize(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3().crossVectors(C, X).normalize(), D = new T.Vector3(), red = (r, t, mas = 0.02) => { D.copy(C).multiplyScalar(Math.cos(r)).addScaledVector(X, Math.sin(r) * Math.cos(t)).addScaledVector(Y, Math.sin(r) * Math.sin(t)); return K.en(Math.atan2(D.x, D.z), Math.asin(tope(D.y, -1, 1)), mas); };
  const N = 14;
  m.sin(() => {
    for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * 6.2832; m.tubo(Array.from({ length: 11 }, (_, k) => red(mezcla(Math.sin(t) < 0 ? 0.36 : 0.2, 2.96, k / 10), t)), 0.34, TELA_T, { n: 4, tramos: 22, tapas: false }); }
    for (const r of [0.36, 0.62, 0.9, 1.22, 1.58, 1.98, 2.36, 2.7]) m.tubo(Array.from({ length: N * 4 }, (_, k) => { const t = ((k / 4 + 0.5) / N) * 6.2832, g = Math.abs(Math.sin((k / 4) * Math.PI)); return red(r - 0.075 * r * g, t); }), 0.3, TELA_T, { n: 4, tramos: N * 5, cerrado: true });
    // Los ojos: blancos, grandes y con su borde negro. Uno lo entrecierra: algo trama.
    for (const l of [-1, 1]) {
      const pica = l > 0 ? 0.72 : 1, o = (k) => (t) => { const c = Math.cos(t) * l, s = Math.sin(t); return [(c * 8.4 + 0.6) * l * k, ((s > 0 ? 7.4 * pica : 5.8) * s + 2.6 * c * (0.6 + 0.4 * pica)) * k]; };
      parcheR(m, K, 12.6 * l, 73.2, o(1.26), 0.42, '#14161c', 30, 4); parcheR(m, K, 12.6 * l, 73.2, o(0.96), 0.95, luz('#ffffff', 1.12), 30, 4);
    }
  });
}
/** El traje cosido en casa: paneles rojos al frente y atrás, costados azules y las puntadas a la vista. */
function trajeT(m) {
  const w = tabla([[18, 0.4], [26, 0.46], [34, 0.62], [41, 1], [46, 1.4], [52, 1.5]]), P = (u, v, s, mas) => { const y = mezcla(51, 20, v); return enRopa((s ? Math.PI : 0) + mezcla(-1, 1, u) * w(y), y, mas); };
  prenda(m, AZ_T, 10.4);
  for (const s of [0, 1]) {
    m.pon(sabana(20, 10, (u, v) => P(u, v, s, 0.7)), RJ_T);
    m.sin(() => {
      for (const u of [0.02, 0.26, 0.5, 0.74, 0.98]) m.tubo(Array.from({ length: 8 }, (_, i) => P(u, i / 7, s, 0.78)), 0.3, TELA_T, { n: 4, tramos: 12, tapas: false });
      for (const v of [0.24, 0.42, 0.6, 0.78]) m.tubo(Array.from({ length: 17 }, (_, i) => P(mezcla(0.02, 0.98, i / 16), v - 0.05 * Math.abs(Math.sin((i / 4) * Math.PI)), s, 0.78)), 0.3, TELA_T, { n: 4, tramos: 24, tapas: false });
      // Las puntadas, desparejas: lo cosió él.
      for (const u of [0, 1]) for (let i = 0; i < 9; i++) { const v = 0.1 + i * 0.1, d = 0.035 + 0.012 * Math.sin(i * 7); m.tubo([P(u - d, v + 0.015, s, 0.95), P(u + d, v - 0.012 * (i % 3), s, 0.95)], 0.42, HILO_T, { n: 4, tramos: 2 }); }
    });
  }
  faja(m, 17.4, 21.4, 0.9, RJ_T, 0.4);
  m.torno([[13, 47.6], [18.4, 48.2], [17.6, 50.6], [14, 53]], RJ_T, { sz: 0.95, n: 26 });
  // El parche de la panza, de otra tela.
  m.en({}, () => { const q = (u, v) => enRopa(mezcla(0.24, 0.6, u), mezcla(32.4, 24.6, v), 1.05); m.pon(sabana(4, 4, q), AZ_T); m.sin(() => { for (const [a, b] of [[0, 0.3], [0, 0.7], [1, 0.3], [1, 0.7], [0.3, 0], [0.7, 0], [0.3, 1], [0.7, 1]]) { const e = a === 0 || a === 1; m.tubo([q(a - (e ? 0.12 : 0), b - (e ? 0 : 0.12)), q(a + (e ? 0.12 : 0), b + (e ? 0 : 0.12))].map((p) => p.map((x, i) => (i === 1 ? x : x * 1.012))), 0.4, HILO_T, { n: 4, tramos: 2 }); } }); });
}
Object.assign(VESTIR, {
  /** El del visor, con la luz apagada: la noche en que no se prende ningún poste. */
  'visor-quieto': (m) => VESTIR.visor(m, false),
  /** El del visor: enciende los faroles con la mirada. */
  visor(m, prende = true) {
    const B = { manga: AZ_V, largo: 0.97, puno: AM_V, guante: AM_V };
    base(m, { traje: true, orejas: 'arriba', ojos: 'no', cejas: false, sinMechones: true, pantalon: AZ_V, bota: AM_V, suela: '#6d4a12', canaMas: 5, calcetin: AM_VO, brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_V, 10.4);
      m.torno([[13, 45], [19, 45.6], [18.4, 48.6], [15, 52.6], [11, 54]], AZ_VO, { sz: 0.95, n: 28 });
      faja(m, 18.6, 23.4, 1.3, AM_V);
      for (const s of [0, Math.PI]) { cinta(m, [[s + 0.92, 47.4], [s + 0.44, 40], [s, 33.6], [s - 0.36, 28], [s - 0.62, 22.6]], 2.3, AM_V, 1.3); cinta(m, [[s - 0.92, 47.4], [s - 0.44, 40], [s, 33.6], [s + 0.36, 28], [s + 0.62, 22.6]], 2.3, AM_V, 0.9); }
      for (const l of [-1, 1]) m.tubo([[0.92, 47.2], [1.3, 50.4], [1.9, 50.6], [2.22, 47.2]].map(([a, y]) => enRopa(a * l, y, 0.6)), 2.3, AM_V, { n: 7, tramos: 9 });
      enPecho(m, 0, 33.8, 1.1, () => { redondel(m, 4.7, ORO_V, 1.7); m.sin(() => redondel(m, 2.6, AZ_VO, 2, 16)); });
      enPecho(m, 0, 21, 2, () => { redondel(m, 4.2, ORO_V, 1.5); m.sin(() => redondel(m, 2.3, AZ_VO, 1.8, 16)); });
      for (const a of [-1.1, -0.72, 0.72, 1.1]) enPecho(m, a, 21, 2, () => m.bloque(5, 5.4, 2.6, AM_V, { r: 0.8 }).bloque(5.3, 1.8, 2.9, AM_VO, { y: 1.8, r: 0.6 }));
    });
    visorV(m, prende);
    ojales(m, AZ_VO, [19.6, 86.4, -1.4, 0.35], 8.6);
  },
  /** El del martillo: fuerte, de melena rubia y capa roja. El martillo va aparte (`martilloR`). */
  martillo(m) {
    const B = { grueso: 1.24, codo: [-31, 33.6, 3], mano: [-30, 22.6, 11], cierra: 0.6, placas: (p) => {
      // El hombro: la capa recogida encima de una placa de escamas.
      p(0.16, [[8, 7.4], [9.6, 6.6], [10.4, 3], [10.4, -2], [8.6, -6.4], [4.6, -9.2], [0, -10]].reverse(), PECHERA); p(0.36, [[7.6, -1.3], [9.9, -0.8], [9.9, 0.8], [7.6, 1.3]], PLATA);
      p(0.78, [[5.6, -5.2], [7.4, -5], [7.7, -3.8], [7.2, 0], [7.4, 3.8], [7.1, 5], [5.4, 5.2]], CUERO_R, 'codo');
      for (const y of [-4.2, 4.2]) p(0.78, [[6.8, y - 1], [8.3, y - 0.7], [8.3, y + 0.7], [6.8, y + 1]], PLATA, 'codo');
    } };
    base(m, { orejas: 'melena', tapada: true, cejas: false, bigote: true, cola: false, traje: true, sinMechones: true, pantalon: '#2b3a58', bota: '#4a3121', suela: '#22160e', canaMas: 6, calcetin: '#8a6a44', brazos: [B, { ...B, codo: [31, 33.6, 3], mano: [30, 22.6, 11] }] }, () => {
      prenda(m, PECHERA, 15);
      // El faldín de cuero, en tiras, y el cinturón ancho.
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.2618, p = enRopa(a, 16.4, 1.2); m.en({ x: p[0], y: 14.6, z: p[2], ry: a, rx: -0.12 }, () => m.bloque(10.4, 10.4, 1.6, i % 2 ? '#3d4654' : '#333b48', { r: 0.7 })); }
      faja(m, 19, 24, 1.6, CUERO_R);
      enPecho(m, 0, 21.6, 2.2, () => { redondel(m, 4.6, PLATA, 1.8); m.sin(() => redondel(m, 2.4, '#4b5560', 2, 14)); });
      // Los seis discos de plata de la pechera y sus costuras.
      for (const l of [-1, 1]) for (const [a, y, r] of [[0.33, 41.6, 3.7], [0.36, 34.2, 3.9], [0.36, 27.4, 3.4]]) enPecho(m, a * l, y, 0.4, () => { redondel(m, r, PLATA, 1.4, 10); m.sin(() => redondel(m, r * 0.42, '#5d666f', 1.7, 7)); });
      m.sin(() => { rayaR(m, [[0, 24.6], [0, 34], [0, 47]], 0.42, '#14181d'); for (const l of [-1, 1]) rayaR(m, [[0.98 * l, 24.6], [0.86 * l, 34], [0.72 * l, 46]], 0.42, '#14181d'); });
      capaR(m, GRANA, GRANA_O, { filo: '#cf3a3f', W0: 29, W1: 50, abre: 0.6, y0: 52, cae: 4, y1: 3.4, borde: 0.4, onda: 2.1 });
      for (const l of [-1, 1]) {
        m.tubo([[17 * l, 42.6, 19.4], [21.4 * l, 48.6, 13.4], [24 * l, 51.4, 1], [22 * l, 50.6, -13]], tabla([[0, 3], [0.3, 5], [0.7, 6], [1, 5.4]]), GRANA, { n: 8, tramos: 9 });
        disco(m, 0.68 * l, 41.6, 6.4, 30.4);
      }
    });
    melenaR(m);
  },
  /** El de la armadura: rojo y oro, con su luz en el pecho. */
  armadura(m) {
    const B = { manga: JUNTA, largo: 0.96, guante: ROJO_MB, cierra: 0.5, placas: (p) => {
      p(0.18, [[8.2, 4], [10.2, 3.8], [10.9, 2.8], [10.2, -0.8], [8, -4], [4.6, -6], [0, -6.8]].reverse(), ROJO_MB);
      p(0.4, [[6.8, -4], [8.3, -3.6], [8.6, 0], [8.2, 3], [6.8, 3.4]], ORO_B);
      p(0.78, [[6.6, -5.2], [9.2, -5], [9.7, -4], [9, 0], [8.4, 2.4], [6.6, 2.8]], ROJO_MB, 'codo');
      p(0.98, [[6.6, -2.2], [8.8, -2], [9.2, -0.8], [8.6, 1], [6.6, 1.4]], ORO_B, 'mano');
    }, enPalma: (gr, cierra) => { if (cierra < 0.62) m.sin(() => m.en({ y: 2.2 * gr, z: 5 * gr }, () => { redondel(m, 3.6, '#5b1214', 1); redondel(m, 2.7, luz(ARCO, 1.9), 1.3, 14); })); } };
    base(m, { careta: true, traje: true, orejas: 'casco', ojos: 'no', cejas: false, cola: false, sinMechones: true, pantalon: ORO_M, bota: ROJO_M, suela: '#2a2d34', canaMas: 6, brazos: [B, { ...B }] }, () => {
      prenda(m, ROJO_M, 15);
      m.torno([[13, 46], [18.6, 46.4], [18, 49], [14, 53]], JUNTA, { sz: 0.95, n: 26 });
      // El torso es todo rojo: la pechera, y la panza en tres vueltas que encajan. El oro va en los muslos.
      for (const [y0, y1, k] of [[10, 15.4, 2.5], [15.8, 20.6, 2.9], [21, 25.6, 2.6]]) m.torno([[anchoTorso(y0) + 1, y0 - 0.2], [anchoTorso(y0) + k, y0 + 0.5], [anchoTorso(y1) + k, y1 - 0.5], [anchoTorso(y1) + 1, y1 + 0.2]], ROJO_M, { sz: FONDO + 0.02, n: 28 });
      m.torno([[anchoTorso(25.6) + 1.6, 25.2], [anchoTorso(26) + 3.8, 25.7], [anchoTorso(28) + 3.6, 27.6], [anchoTorso(29) + 1.4, 28.6]], ROJO_MB, { sz: FONDO + 0.02, n: 28 });
      for (const l of [-1, 1]) m.pon(sabana(7, 4, (u, v) => { const t = u * 2 - 1, a = (0.74 + 0.4 * (1 - u * 2) * (1 - 0.25 * v)) * l; return enRopa(l > 0 ? a : (0.74 + 0.4 * t * (1 - 0.25 * v)) * l, mezcla(17.6 - 2.2 * t * t, 8.4, v), 1.9 + 0.5 * Math.sin(Math.PI * v) - 1.2 * t ** 4); }), ORO_B);
      m.sin(() => { for (const l of [-1, 1]) { rayaR(m, [[1.02 * l, 28.6], [0.96 * l, 36], [0.62 * l, 45.6]], 0.45, '#4d0c10'); rayaR(m, [[0.34 * l, 34], [0.62 * l, 31.4], [1 * l, 31.8]], 0.45, '#4d0c10'); rayaR(m, [[(Math.PI - 0.5) * l, 28.6], [(Math.PI - 0.62) * l, 36], [(Math.PI - 0.4) * l, 46]], 0.45, '#4d0c10'); rayaR(m, [[0.3 * l, 21], [0.26 * l, 25.4]], 0.4, '#4d0c10', 1.2); } });
      // La luz del pecho: es también su farol de noche.
      enPecho(m, 0, 36, 0.6, () => { m.torno([[5, -0.6], [7, -0.4], [7.2, 0.8], [6.2, 1.7], [5, 1.3]], PLATA, { rx: Math.PI / 2, n: 18 }); m.sin(() => { redondel(m, 5.4, luz('#5fc6e6', 1.25), 1, 18); redondel(m, 4.4, luz(ARCO, 2), 1.3, 16); m.torno([[2.3, 0], [2.9, 0.3], [2.3, 0.6]], '#6fb4c8', { rx: Math.PI / 2, z: 1.3, n: 14 }); }); });
      for (const l of [-1, 1]) enPecho(m, (Math.PI - 0.46) * l, 39, 0.8, () => m.bloque(8.4, 9, 2.2, ROJO_MB, { r: 1.2 }));
    });
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? PIE_I : PIE_D;
      m.torno([[6.6, -2], [9.4, -1.7], [9.9, 0.4], [9.3, 1.8], [7, 2.2]], ORO_M, { x: 9.6 * l, y: 13.6, n: 14 }).torno([[8, -1.2], [9.2, -0.7], [9.2, 0.7], [8, 1.2]], ROJO_M, { x: 9.6 * l, y: 9, n: 14 });
      m.sin(() => m.pon(new T.CylinderGeometry(1, 1, 1, 20), luz(ARCO, 1.9), { x: 10.2 * l, y: 0.1, z: 3.4, sx: 5, sy: 0.7, sz: 6 }));
    }
    cascoR(m);
    ojales(m, ROJO_M, [22, 90, -2.4, 0.42], 8.4);
  },
  /** El que trepa: el travieso, con su traje cosido en casa. */
  trepa(m) {
    const B = { manga: RJ_T, largo: 0.97, puno: RJ_T, guante: RJ_T, cierra: 0.5, placas: (p) => { for (const [u, k] of [[0.34, 'brazo'], [0.52, 'codo'], [0.7, 'codo']]) p(u, [[7, -0.36], [7.3, 0], [7, 0.36]], TELA_T, k); } };
    base(m, { careta: true, orejas: 'arriba', ojos: 'no', cejas: false, sinMechones: true, pantalon: AZ_T, bota: RJ_T, suela: '#5b0f18', canaMas: 1.5, brazos: [B, { ...B }] }, () => trajeT(m));
    for (const l of [-1, 1]) { m.hueso = l < 0 ? PIE_I : PIE_D; m.sin(() => { for (const y of [5.6, 7.6]) m.torno([[8.2, -0.34], [8.6, 0], [8.2, 0.34]], TELA_T, { x: 9.6 * l, y, n: 14 }); }); }
    mascaraT(m);
    ojales(m, RJ_T, [19.4, 86.2, -1.4, 0.35], 8.4);
  },
});
// ── Los cuatro que faltaban: el hechicero, el de los cuernos, el de las garras y el del escudo ──
const ALA_R = (m, c, W, N, w, t, color, nu = 20, nv = 14) => { // una hoja que sale en punta: `c(v)` por dónde va, `W` y `N` hacia dónde es ancha y hacia dónde es delgada
  const a = new T.Vector3(...W).normalize(), b = new T.Vector3(...N).normalize(), da = new T.Vector3().crossVectors(a, b).dot(new T.Vector3(...c(1)).sub(new T.Vector3(...c(0)))) < 0;
  m.pon(sabana(nu, nv, (u, v) => { const q = u * 6.2832 * (da ? 1 : -1), p = c(v), x = Math.cos(q), y = Math.sin(q), A = w(v) * x, B = t(v) * y; return [p[0] + a.x * A + b.x * B, p[1] + a.y * A + b.y * B, p[2] + a.z * A + b.z * B]; }), color);
};
/**
 * Las sienes blancas: nacen en la patilla, suben hacia atrás y se afinan hasta meterse en el pelo de color. Debajo, una sola pieza blanca con el borde peinado; encima,
 * los mechones, que le dan el relieve. `filas`: [altura al nacer, altura al acabar, dónde nace, dónde acaba, grueso].
 */
/** Las canas de la sien, pegadas al pelo y a ras de él: el mismo peinado, de otro color. Por delante siguen la raya de la cara; por detrás acaban en puntas desiguales que se meten en el castaño. */
function canasR(m, K, color, { a0 = 0.92, bajo = -0.13, alto = 0.45, mas = 0.55 } = {}) {
  const PUNTAS = [[0.4, 0.2, 0.07], [0.27, 0.36, 0.08], [0.13, 0.44, 0.085], [0, 0.34, 0.075], [-0.1, 0.18, 0.06]];
  // Cada mechón: a qué altura nace, hasta dónde llega y lo ancho que es. Van hacia atrás y caen un poco.
  const cae = (d) => -0.16 * d - 0.3 * d * d;
  for (const l of [-1, 1]) {
    const dentro = (x, y, z) => { const a = Math.atan2(x * l, z - 4), e = Math.asin(tope((y - 68) / Math.hypot(x, y - 68, z - 4), -1, 1)), d = a - a0; let q = 1; for (const [e0, L, w] of PUNTAS) q = Math.min(q, Math.abs(e - e0 - cae(Math.max(0, d))) - w * Math.sqrt(Math.max(0, 1 - Math.max(0, d) / L)) - (d > L ? -(d - L) * 0.6 : 0)); return Math.max(-d, q, e - alto, bajo - 0.06 - e); };
    m.sin(() => {
      K.malla(m, color, { az: l > 0 ? [a0 - 0.02, a0 + 0.47] : [-a0 - 0.47, 0.02 - a0], el: [bajo - 0.2, alto + 0.03], nu: 30, nv: 38, queda: dentro, mas });
      for (const [e0, L, w] of PUNTAS) for (const [q, c, g] of [[0.45, '#b4bac5', 0.24], [-0.3, '#c9ced7', 0.2]]) m.tubo(Array.from({ length: 6 }, (_, i) => { const d = L * (0.04 + 0.13 * i); return K.en((a0 + d) * l, e0 + q * w * (1 - d / L) + cae(d), mas + 0.12); }), (t) => g * Math.sin(Math.PI * (0.1 + 0.8 * t)), c, { n: 4, tramos: 7, tapas: false });
    });
  }
}
function sienesR(m, K, color, filas, { a0 = 0.84, bajo = -0.16, alto = 0.6, mas = 0.35 } = {}) {
  for (const l of [-1, 1]) {
    const dentro = (x, y, z) => { const a = Math.atan2(x * l, z - 4), e = Math.asin(tope((y - 68) / Math.hypot(x, y - 68, z - 4), -1, 1)), q = tope((a - a0) / 0.72); return Math.max(a0 + 0.07 * Math.abs(Math.sin(e * 11 + 0.6)) - a, a - a0 - 0.72, e - mezcla(alto, 0.5, q) + 0.1 * (1 - q) ** 2, mezcla(bajo, 0.16, q ** 1.4) - e); };
    m.sin(() => {
      K.malla(m, color, { az: l > 0 ? [a0 - 0.04, a0 + 0.8] : [-a0 - 0.8, 0.04 - a0], el: [bajo - 0.06, alto + 0.06], nu: 18, nv: 14, queda: dentro, mas });
      for (const [e0, e1, x0, x1, g] of filas) m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return K.en(mezcla(x0, x1, t) * l, mezcla(e0, e1, t ** 0.85), mas - 0.5 * g * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.1 + t))) - 0.5 * t ** 3); }), tabla([[0, 0.2], [0.14, g * 0.75], [0.45, g], [0.75, g * 0.8], [1, 0.1]]), color, { n: 8, tramos: 11 });
      // Las vetas grises, en los surcos.
      for (let i = 1; i < filas.length; i++) { const [a0f, a1f, b0, b1] = filas[i - 1], [c0, c1, d0, d1] = filas[i]; m.tubo(Array.from({ length: 6 }, (_, k) => { const t = mezcla(0.1, 0.74, k / 5); return K.en(mezcla((b0 + d0) / 2, (b1 + d1) / 2, t) * l, (mezcla(a0f, a1f, t ** 0.85) + mezcla(c0, c1, t ** 0.85)) / 2, mas + 0.1); }), (t) => 0.42 * Math.sin(Math.PI * (0.08 + 0.84 * t)), '#a9afba', { n: 4, tramos: 8, tapas: false }); }
    });
  }
}
/** Un mechón sobre la cabeza, de la frente a la nuca: `f`, cuánto va de lado; `t0` a `t1`, de la frente (0) a la nuca (3.1). */
const hebra = (K, f, t0, t1, alto, tuerce = 0, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), q = mezcla(t0, t1, u), h = f + tuerce * u, x = Math.sin(h), y = Math.cos(h) * Math.sin(q), z = Math.cos(h) * Math.cos(q); return K.en(Math.atan2(x, z), Math.asin(tope(y, -1, 1)), alto * Math.sin(Math.PI * (0.16 + 0.8 * u)) - 0.8 * u); });
const CAPA_H = '#b5202c', CAPA_HO = '#6f141d', AZ_H = '#27508c', AZ_HO = '#173459', ORO_H = metal('#8f5a14', '#d79a29', '#f6c64f', '#fff3b8'), CAST_H = '#38241a', CAST_HO = '#24150e', AM_H = '#f2b533', AM_HO = '#c98a22';
/** Su cara: el pelo hacia atrás con las sienes blancas, cejas en arco, bigote fino y la barba en punta. */
function caraH(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2, hocico: null, bulto: (d) => { const a = Math.atan2(d.x, d.z), e = Math.asin(tope(d.y, -1, 1)); return 1.2 * paso(0.35, 1, e) + 0.5 * Math.sin(a * 14) * paso(1.7, 2.3, Math.abs(a)) * (1 - paso(0.4, 0.9, e)); } });
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.6 ? 90.6 - 2.6 * Math.exp(-((a / 0.13) ** 2)) + 1.6 * Math.exp(-(((b - 0.36) / 0.16) ** 2)) : b < 0.86 ? mezcla(91.6, 62, paso(0.6, 0.86, b) ** 1.1) : mezcla(62, 51.5, paso(1.2, 2.2, b)) + 2.2 * Math.abs(Math.sin(a * 6)) * paso(1.3, 1.9, b); return l - y; };
  K.malla(m, CAST_H, { az: [-Math.PI, Math.PI], el: [-0.62, 1.5], nu: 58, nv: 18, queda: nace });
  // Peinado hacia atrás: ondas anchas que se levantan en la frente y se juntan en la coronilla, con sus vetas.
  m.sin(() => {
    for (const [f, t0, alto, g, tu] of [[-0.56, 1.02, 1.1, 4.4, 0.16], [-0.3, 0.92, 2.2, 5.2, 0.1], [-0.02, 0.9, 2.9, 5.6, 0.02], [0.27, 0.92, 2.3, 5.2, -0.09], [0.54, 1.02, 1.1, 4.4, -0.16]]) m.tubo(hebra(K, f, t0, 2.6, alto, tu), tabla([[0, 0.5], [0.14, g * 0.66], [0.42, g], [0.8, g * 0.7], [1, 0.3]]), CAST_H, { n: 8, tramos: 13 });
    for (const [f, tu, c] of [[-0.43, 0.12, CAST_HO], [-0.17, 0.05, '#5a3c2a'], [0.12, -0.03, CAST_HO], [0.4, -0.12, '#5a3c2a']]) m.tubo(hebra(K, f, 0.98, 2.3, 4.4, tu), (t) => 0.75 * Math.sin(Math.PI * (0.06 + 0.88 * t)), c, { n: 4, tramos: 14 });
  });
  sienesR(m, K, '#e3e6ec', [[0.33, 0.5, 0.99, 1.9, 2.1], [0.2, 0.39, 0.95, 2.2, 2.4], [0.07, 0.27, 0.94, 2.3, 2.4], [-0.05, 0.13, 0.96, 2.05, 2.1]], { a0: 0.95, bajo: -0.1, alto: 0.44, mas: 0.8 });
  // Las cejas, en arco y con carácter; el bigote, fino, que baja a los lados; la mosca y la barba, en punta.
  m.sin(() => {
    for (const l of [-1, 1]) trazo(m, [[4.8 * l, 80.8], [9.6 * l, 84.2], [14 * l, 86.2], [19 * l, 82.6]], (t) => 0.55 + 1.25 * Math.sin(Math.PI * (0.12 + 0.7 * t)), caraZ, 0.35, CAST_HO);
    trazo(m, [[-4.4, 57.2], [-1, 56.3], [2.6, 56.6], [6.2, 58.6]], 0.72, hocicoZ, 0.15, NARIZ);
  });
  for (const l of [-1, 1]) m.tubo([[0.6 * l, 62.4], [4.6 * l, 61.8], [8.8 * l, 59.6], [11.6 * l, 56.4], [13 * l, 53.4]].map(([x, y]) => [x, y, Math.max(hocicoZ(x, y), 24) + 0.35]), tabla([[0, 0.7], [0.3, 1.55], [0.7, 1.05], [1, 0.2]]), CAST_HO, { n: 6, tramos: 12 });
  m.sin(() => ovalo(m, 0, 53.4, 2.2, 1.5, hocicoZ, 0.45, CAST_HO));
  m.tubo([[0, 52.6, 27.4], [0, 48.6, 28.6], [0, 43.6, 29.4], [0, 37.4, 31.6]], tabla([[0, 2.6], [0.2, 5], [0.45, 4], [0.8, 1.6], [1, 0.15]]), CAST_HO, { n: 9, tramos: 14 });
  for (const l of [-1, 1]) m.tubo([[6.8 * l, 51.6, 25.4], [5 * l, 48, 27], [2.2 * l, 42.4, 29.2]], tabla([[0, 0.3], [0.4, 2.3], [1, 0.3]]), CAST_HO, { n: 6, tramos: 7 });
}
/** El amuleto: un ojo de oro con su piedra verde. */
function amuletoH(m) {
  const almendra = (w, h) => { const f = new T.Shape(); f.moveTo(-w, 0); f.quadraticCurveTo(-w * 0.45, h * 1.12, 0, h); f.quadraticCurveTo(w * 0.45, h * 1.12, w, 0); f.quadraticCurveTo(w * 0.45, -h * 1.12, 0, -h); f.quadraticCurveTo(-w * 0.45, -h * 1.12, -w, 0); return f; };
  m.placa(almendra(9.2, 6), 1.5, ORO_H, { bisel: 0.7 }); m.sin(() => m.placa(almendra(6.8, 4), 0.5, luz('#2fcf7c', 1.1), { z: 2.1, bisel: 0.2 }));
  m.sin(() => m.esfera(2.5, '#0f5a35', { z: 2.6, sz: 0.5, n: 9 }).esfera(0.7, luz('#d8ffe6', 1.2), { x: -0.8, y: 0.9, z: 3.9, n: 5 }));
  for (const [x, y] of [[0, 6.8], [0, -6.8], [-9.6, 0], [9.6, 0]]) m.esfera(1.35, ORO_H, { x, y, z: 0.8, n: 6 });
}
/** El cuello alto de la capa: se abre detrás de la cabeza y acaba en dos puntas. Va con el cuerpo y deja sitio para voltear. */
function cuelloH(m) {
  const A0 = 0.86, f = (u, v, k = 0) => {
    const a = mezcla(A0, 6.2832 - A0, u), c = Math.abs(u - 0.5) * 2, alto = mezcla(22, 40, paso(0.25, 0.86, c) ** 1.3) * (1 - 0.9 * paso(0.9, 1, c)), y = 44 + (alto + 4) * v, r = mezcla(20.5, 43 + 1.4 * paso(0.4, 0.86, c), v ** 0.3) + k;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.93 - 1.5];
  };
  m.pon(sabana(38, 6, (u, v) => f(1 - u, v)), CAPA_H); m.sin(() => m.pon(sabana(38, 6, (u, v) => f(u, v, -1.3)), '#d8433f'));
  m.tubo(Array.from({ length: 45 }, (_, i) => f(i / 44, 1, -0.65)), 1.15, '#f0b93a', { n: 5, tramos: 48 });
}
const CUERNO = metal('#7c4c0e', '#c58a22', '#f0bd45', '#fff1b4'), ESM = '#1f7a4d', ESM_O = '#0f3f2b', NEGRO_C = '#22252b';
/** Los cuernos: salen de la frente, suben y se doblan hacia atrás. */
const cuernosR = (m, { x = 9.4, y = 92, z = 19, k = 1 } = {}) => { for (const l of [-1, 1]) {
  m.tubo([[x * l, y, z - 4], [(x + 3) * l, y + 8 * k, z + 5 * k], [(x + 11) * l, y + 22 * k, z + 6 * k], [(x + 17) * l, y + 38 * k, z - 4 * k], [(x + 16) * l, y + 52 * k, z - 19 * k], [(x + 9) * l, y + 60 * k, z - 33 * k]], tabla([[0, 5.4], [0.12, 4.9], [0.5, 3.5], [0.85, 1.7], [1, 0.25]]), CUERNO, { n: 10, tramos: 24 });
  m.en({ x: x * l, y, z: z - 0.6, rx: 0.9, rz: -0.16 * l }, () => m.torno([[5, -1.6], [7, -1], [7, 0.9], [5, 1.6]], ORO_H, { n: 14 }));
} };
function cascoC(m) {
  m.hueso = CABEZA;
  // El pelo negro: sale entero de debajo del casco, cae liso hasta los hombros y solo se separa en las puntas, que se voltean hacia fuera.
  { const S = Math.PI * 2, A0 = 1.18, N = 7, f = (u, v, k = 0) => { const a = mezcla(A0, S - A0, u), t = Math.abs(((u * N) % 1) - 0.5) * 2, y1 = 41.4 + 4.4 * t ** 1.8 + 1.2 * Math.sin(u * 23), y = mezcla(74, y1, v), r = 1.6 * v + 3 * paso(0.66, 1, v) ** 1.5 + 1.1 * (1 - t * t) * tope(v * 3) + k, h = tope((y - 71) / 26.5, -1, 1), q = Math.max(Math.sqrt(1 - h * h), 0.95); return [Math.sin(a) * (29.6 * q + r), y, Math.cos(a) * (26.8 * q + r)]; };
    m.pon(sabana(56, 8, (u, v) => f(u, v)), NEGRO_C); m.sin(() => m.pon(sabana(42, 3, (u, v) => f(1 - u, mezcla(0.3, 1, v), -1.1)), '#14161a'));
    m.sin(() => { for (let i = 0; i < 2 * N; i++) m.tubo(Array.from({ length: 6 }, (_, k) => f((i + (i % 2 ? 0.98 : 0.36)) / (2 * N), mezcla(0.24, 0.95, k / 5), 0.12)), (t) => 0.42 * Math.sin(Math.PI * (0.1 + 0.8 * t)), i % 2 ? '#0d0f12' : '#434a54', { n: 3, tramos: 7, tapas: false }); }); }
  // El casco de oro: abierto en la cara, con su pico en la frente y las dos guardas de las mejillas.
  const K = careta({ g: 3, hocico: null }), cara = (x, y) => { const b = Math.abs(x), l = b < 13 ? 88.6 - 6.6 * (1 - b / 13) ** 1.4 : mezcla(88.6, 80, paso(13, 20, b)); return Math.max(b - (y > 66 ? 21.4 : mezcla(15.4, 21.4, paso(46, 66, y))), y - l); };
  K.malla(m, ORO_H, { az: [-Math.PI, Math.PI], el: [-0.98, 1.5], nu: 60, nv: 24, queda: (x, y, z) => (z < 3 ? 59.5 - 11.5 * paso(-16, 3, z) - y : Math.max(-cara(x, y), 47.4 - y)) });
  const f = K.filo(cara, 0, 66, 60, 34).filter(([, y]) => y > 47); f.sort((a, b) => Math.atan2(a[0], a[1] - 62) - Math.atan2(b[0], b[1] - 62));
  m.tubo(f.map(([x, y]) => K.sobre(x, y, -0.1)), 1.1, ORO_H, { n: 6, tramos: 60 });
  m.pon(sabana(f.length - 1, 1, (a, b) => { const [x, y] = f[Math.round(a * (f.length - 1))]; return K.sobre(x, y, b ? -2.9 : 0); }), '#8f5a14');
  m.sin(() => { for (const l of [-1, 1]) { m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.95, 2.8, i / 11), a = 0.3 * l; return K.en(e > 1.57 ? Math.PI - a : a, e > 1.57 ? Math.PI - e : e, 0.02); }), 0.45, '#7c4c0e', { n: 4, tramos: 14 }); } });
  cuernosR(m);
}
const AM_G = '#f0b323', AZ_G = '#2a4c9b', NEGRO_G = '#1b1e26';
/** La máscara del podador: amarilla, con lo negro de los ojos que se alarga hasta dos puntas. */
function mascaraG(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 1.8, hocico: null }), cara = (x, y) => (Math.sqrt((x / 20.6) ** 2 + ((y - 56.5) / 13.4) ** 2) - 1) * 14;
  const nariz = (x, y) => Math.hypot(x / 1.15, y - 67.4) - 7, hueco = (x, y) => Math.min(cara(x, y), nariz(x, y));
  cenida(m, K, AM_G, NEGRO_G, hueco, [0, 58]);
  for (const l of [-1, 1]) {
    // Lo negro: del entrecejo a la sien, subiendo; de ahí sale la punta.
    const o = (t) => { const c = Math.cos(t) * l, s = Math.sin(t); return [(c * 11.6 + 1.8) * l, (s > 0 ? 7.2 : 5.6) * s + 4.6 * c]; };
    m.sin(() => { parcheR(m, K, 12.6 * l, 75.6, o, 0.35, NEGRO_G, 30, 4); });
    ALA_R(m, (v) => [mezcla(16.4, 42, v ** 0.86) * l, 74.4 + 44.6 * v ** 1.1, 17.4 - 12 * v - 9 * v * v], [19 * l, -9, -17], [0.58 * l, 0.14, 0.8], (v) => 12.4 * (1 - v) ** 0.86 * Math.sqrt(tope(v * 4 + 0.04)), (v) => 2.6 * (1 - v) ** 0.6 * Math.sqrt(tope(v * 6 + 0.1)), NEGRO_G, 20, 18);
    const ojo = (t) => { const c = Math.cos(t) * l, s = Math.sin(t); return [c * 5.6 * l, (s > 0 ? 2.5 - 0.2 * c : 3.9) * s + 1.7 * c]; };
    m.sin(() => parcheR(m, K, 11.6 * l, 74.6, ojo, 0.8, luz('#ffffff', 1.1), 26, 3));
  }
}
const AZ_E = '#23458f', AZ_EO = '#14295a', RJ_E = '#c42a33', BL_E = '#f4f0e6';
function capuchaE(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 1.8, hocico: null }), ojo = (l) => (x, y) => Math.max((Math.hypot((x - 11.4 * l) / 8, (y - 74.2) / 8.6) - 1) * 8, y - 79.6 - 0.16 * (x * l - 11.4)), boca = (x, y) => Math.min((Math.hypot(x / 22, (y - 54.6) / 11.6) - 1) * 11, Math.hypot(x / 1.2, y - 66.2) - 6.4), todo = (x, y) => Math.min(ojo(-1)(x, y), ojo(1)(x, y), boca(x, y));
  K.malla(m, AZ_E, { az: [-Math.PI, Math.PI], el: [-1.05, 1.5], nu: 66, nv: 28, queda: (x, y, z) => (z < 4 ? -1 : -todo(x, y)) });
  for (const [f, x, y] of [[ojo(-1), -11.4, 74.2], [ojo(1), 11.4, 74.2], [boca, 0, 57]]) { const l = K.filo(f, x, y, 34, 30); m.sin(() => m.tubo(l.map(([a, b]) => K.sobre(a, b, 0)), 0.75, AZ_EO, { n: 5, tramos: 44 })); K.pared(m, l, 2.1, AZ_EO); }
  m.sin(() => m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.62, 2.9, i / 11); return K.en(e > 1.57 ? Math.PI : 0, e > 1.57 ? Math.PI - e : e, 0.05); }), 0.42, AZ_EO, { n: 5, tramos: 26 }));
  // Las alitas de los lados, de tres plumas que se abren hacia atrás.
  for (const l of [-1, 1]) { for (const [dy, L, w] of [[1.0, 22, 3.6], [0.62, 20, 3.4], [0.22, 15, 3]]) ALA_R(m, (v) => { const a = (1.12 + 0.022 * L * v * Math.cos(dy)) * l, e = 0.27 + 0.03 * L * v * Math.sin(dy); return K.en(a, e, 0.8 + 2.6 * v); }, [0, Math.cos(dy), -Math.sin(dy)], [Math.sin(1.4) * l, 0.2, 0.2], (v) => w * (0.55 + 0.9 * v) * (1 - v ** 3) ** 0.6 + 0.02, (v) => 1.1 * (1 - v ** 4) + 0.02, BL_E, 12, 10); }
}
Object.assign(VESTIR, {
  /** El hechicero: cierra las rasgaduras del mundo con hilo de luz. Flota siempre un palmo (`vuela`), y la capa se mueve sola. */
  hechicero(m) {
    const B = { manga: AZ_H, largo: 0.94, guante: AM_H, placas: (p) => {
      for (const y of [-3, 0]) p(0.62, [[6.2, y - 1.1], [7.5, y - 0.7], [7.5, y + 0.7], [6.2, y + 1.1]], AZ_HO, 'codo');
      p(0.94, [[6.4, 3.6], [7.6, 2.8], [7.6, 0.6], [8.4, -2.4], [10.2, -6.6], [10.4, -7.4], [9, -7.2], [7, -2]].reverse(), AM_H, 'mano', (q, r) => q.torno([[9.4, -0.8], [10.7, 0], [9.4, 0.8]].map(([a, b]) => [r + a - 6, b]), AM_HO, { y: -7, n: 13 }));
    } };
    base(m, { cola: false, cejas: false, bigote: true, sinMechones: true, traje: true, pantalon: '#1b2f52', bota: '#4a2f1f', suela: '#26170e', canaMas: 6, calcetin: '#6b4224', brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_H, 15);
      // El faldón, abierto al frente, y la túnica cruzada con sus dobleces.
      const F = (u, v, k = 0) => { const a = mezcla(0.16 + 0.26 * v, 6.2832 - 0.16 - 0.26 * v, u); const R = mezcla(24.4, 28.4, v) + 0.7 * v * Math.sin(a * 9) + k; return [Math.sin(a) * R, mezcla(19, 7.4, v), Math.cos(a) * R * 0.9]; };
      m.pon(sabana(38, 5, (u, v) => F(u, v)), AZ_H); m.sin(() => m.pon(sabana(26, 3, (u, v) => F(1 - u, v, -0.8)), AZ_HO)); m.tubo(Array.from({ length: 35 }, (_, i) => F(i / 34, 1)), 0.8, AZ_HO, { n: 5, tramos: 36 });
      for (const l of [-1, 1]) cinta(m, [[0.86 * l, 47], [0.42 * l, 39], [-0.08 * l, 30], [-0.3 * l, 25.4]], 1.9, l > 0 ? '#3b6cae' : AZ_HO, l > 0 ? 0.75 : 0.5);
      // El cinto ancho, de cuero, con sus dos correas y la hebilla.
      faja(m, 17.6, 26, 2, '#7a4727', 1); for (const y of [18.4, 23.4]) faja(m, y, y + 1.9, 2.8, '#4d2c18', 1.8);
      enPecho(m, 0, 21.8, 3.2, () => { m.bloque(9.6, 8, 2, ORO_H, { r: 1.2 }); m.sin(() => m.bloque(5.6, 4.2, 2.3, '#4d2c18', { r: 0.6 })); });
      m.sin(() => { for (const l of [-1, 1]) m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return enRopa(mezcla(0.36, 0.66, t) * l, mezcla(36.4, 45, t), 1); }), 0.6, ORO_H, { n: 5, tramos: 10 }); });
      enPecho(m, 0, 34.6, 1.3, () => amuletoH(m));
      capaR(m, CAPA_H, CAPA_HO, { filo: '#f0b93a', W0: 23, W1: 48, y1: 3 });
      cuelloH(m);
      for (const l of [-1, 1]) { m.tubo([[15.4 * l, 44, 18.6], [19.4 * l, 48.4, 12], [21 * l, 51, 1], [18.6 * l, 50.4, -12]], tabla([[0, 2.4], [0.3, 4], [1, 5]]), CAPA_H, { n: 8, tramos: 9 }); disco(m, 0.62 * l, 43.4, 4.2, 26.6); }
    });
    caraH(m);
  },
  /** El de los cuernos: el bromista. Se disfraza de cualquiera, y siempre se le olvida algo. */
  cuernos(m) {
    const B = { manga: NEGRO_C, largo: 0.96, guante: '#2c3037', placas: (p) => { p(0.2, [[7.6, 4], [9.4, 3.4], [9.8, 2], [9, -1], [7, -3.4], [0, -5.4]].reverse(), ORO_H); p(0.8, [[6.4, -5.4], [8, -5], [8.4, -3.6], [7.6, 0], [8.2, 3.4], [8.4, 5], [6.4, 5.6]], ORO_H, 'codo'); } };
    base(m, { traje: true, orejas: 'arriba', cejas: false, cola: false, sinMechones: true, pantalon: NEGRO_C, bota: '#191b20', suela: '#0f1013', canaMas: 6, calcetin: '#b98a2a', brazos: [B, { ...B }] }, () => {
      prenda(m, ESM, 12);
      // El sayo negro abierto, con sus vivos de oro.
      const SA = (u, v, mas) => enRopa(mezcla(0.42 + 0.12 * v, 6.2832 - 0.42 - 0.12 * v, u), mezcla(47, 11, v), mas);
      m.pon(sabana(34, 7, (u, v) => SA(u, v, 1.3 + 1.4 * v * v)), NEGRO_C);
      for (const u of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => SA(u, i / 8, 1.3 + 1.4 * (i / 8) ** 2)), 0.95, ORO_H, { n: 5, tramos: 10 });
      m.tubo(Array.from({ length: 33 }, (_, i) => SA(i / 32, 1, 2.7)), 0.85, ORO_H, { n: 5, tramos: 33 });
      for (const y of [29, 34.4]) m.sin(() => rayaR(m, [[-0.4, y], [-0.2, y - 1], [0, y - 1.4], [0.2, y - 1], [0.4, y]], 0.7, '#0f3f2b', 0.7));
      faja(m, 19, 23, 2.6, '#5b3a24', 1.8); enPecho(m, 0, 21, 3, () => redondel(m, 4, ORO_H, 1.6));
      // La gola: una luna de oro sobre el pecho.
      const G = (u, v) => { const a = mezcla(-0.95, 0.95, u), c = 1 - (Math.abs(u - 0.5) * 2) ** 2; return enRopa(a, mezcla(49.4, 47.6 - 8.6 * c, v), 1.8 + 0.7 * Math.sin(Math.PI * v)); };
      m.pon(sabana(20, 3, (u, v) => G(1 - u, 1 - v)), ORO_H); m.tubo(Array.from({ length: 17 }, (_, i) => G(i / 16, 1)), 0.8, ORO_H, { n: 5, tramos: 17 });
      capaR(m, ESM, ESM_O, { filo: '#2f9a63', W0: 25, W1: 47, pliegues: 6 });
    });
    cascoC(m);
    m.sin(() => { for (const l of [-1, 1]) m.tubo([[5.6 * l, 79.6], [10.6 * l, 82.2], [17 * l, 83]].map(([x, y]) => { const q = careta({ g: 0.6, hocico: null }).sobre(x, y); return q; }), (t) => 0.7 + 0.75 * Math.sin(Math.PI * (0.25 + 0.6 * t)), '#22252b', { n: 7, tramos: 12 }); });
    ojales(m, ORO_H, [21.4, 88.4, -2.4, 0.4], 8.4);
  },
  /** El de las garras: el podador. Amarillo y azul, máscara de puntas y tres hojas por patita. */
  garras(m) {
    const filos = (gr) => { for (const x of [-3.7, 0, 3.7]) m.en({ x: x * gr, y: 6.2 * gr, z: -3.4 * gr, rz: -x * 0.022 }, () => { m.sin(() => ALA_R(m, (v) => [0, 24 * v, 1.5 * v * v], [0, 0, 1], [1, 0, 0], (v) => 2 * (1 - v ** 3) + 0.02, (v) => 0.85 * (1 - v ** 3) + 0.02, PLATA, 10, 8)); m.bloque(2.2, 2.6, 3.6, '#4b5560', { y: 0.4, r: 0.5 }); }); };
    const B = { manga: AM_G, largo: 0.97, puno: AZ_G, guante: AZ_G, cierra: 0.95, enPalma: (gr) => filos(gr), placas: (p) => p(0.14, [[7, 5.4], [8.6, 4.8], [9.8, 2.6], [9.6, -1], [7.8, -4.4], [4, -6.6], [0, -7.2]].reverse(), AZ_G) };
    base(m, { orejas: 'arriba', ojos: 'no', cejas: false, sinMechones: true, pantalon: AM_G, bota: AZ_G, suela: '#182c5e', canaMas: 6, brazos: [B, { ...B }] }, () => {
      prenda(m, AM_G, 10.4);
      // El calzón azul y el cinto rojo.
      m.torno([10.6, 12.6, 15, 18, 20].map((y) => [anchoTorso(y) + (y < 12 ? 2.6 : 3.9), y]), AZ_G, { sz: FONDO + 0.02, n: 34 });
      faja(m, 18.6, 22.8, 2.6, '#b3262e', 1.8); enPecho(m, 0, 20.7, 3.2, () => { m.bloque(9, 5.6, 2, ORO_V, { r: 1 }); m.sin(() => m.bloque(5.4, 2.6, 2.3, '#8a5a16', { r: 0.6 })); });
      // Las rayas negras de los costados, en punta hacia el centro.
      m.sin(() => { for (const s of [0, Math.PI]) for (const l of [-1, 1]) for (const [y, L] of [[41.4, 0.86], [34.6, 1], [27.8, 0.86]]) m.pon(sabana(12, 2, (u, v) => { const a = s + l * (1.42 - L * (l > 0 ? u : 1 - u)), q = (l > 0 ? u : 1 - u); return enRopa(a, y - 2.4 * q + (v - 0.5) * 2 * 1.9 * (1 - q ** 1.6), 0.55); }), NEGRO_G); });
      m.torno([[13, 46], [18.6, 46.4], [17.8, 49.4], [14, 53]], AZ_G, { sz: 0.95, n: 26 });
    });
    mascaraG(m);
    ojales(m, AM_G, [19.4, 86.2, -3.4, 0.35], 8.4);
  },
  /** El del escudo: cuida el cruce y para el tren para que pasen los oseznos. El escudo va aparte (`escudoR`). */
  escudo(m) {
    const B = { manga: AZ_E, largo: 0.97, puno: RJ_E, guante: RJ_E, placas: (p) => p(0.3, [[6.8, -4.6], [7.5, -4], [7.5, 4], [6.8, 4.6]], BL_E) };
    base(m, { traje: true, orejas: 'arriba', cejas: false, sinMechones: true, pantalon: AZ_E, bota: RJ_E, suela: '#5e141a', canaMas: 6, calcetin: '#8f1f27', brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_E, 10.4);
      // La panza a rayas, roja y blanca; el cinto con sus bolsitas y la montañita del pecho.
      const R = [mezcla(20, 31.4, 0), 31.4]; for (let i = 0; i < 18; i++) { const a0 = (i / 18) * 6.2832 + 0.1745, a1 = a0 + 6.2832 / 18; m.pon(sabana(4, 4, (u, v) => enRopa(mezcla(a0, a1, u), mezcla(R[1], R[0], v), 0.7)), i % 2 ? RJ_E : BL_E); }
      m.torno([[anchoTorso(31) + 1.4, 30.6], [anchoTorso(31.6) + 2.9, 31.2], [anchoTorso(32.4) + 2.7, 32.2], [anchoTorso(33) + 1.4, 32.8]], AZ_EO, { sz: FONDO + 0.02, n: 34 });
      faja(m, 16.8, 20.8, 1.8, '#8a5a34'); enPecho(m, 0, 18.8, 2.4, () => redondel(m, 3.8, PLATA, 1.5)); for (const a of [-1.15, -0.72, 0.72, 1.15]) enPecho(m, a, 18.6, 2.3, () => m.bloque(5.2, 5.4, 2.6, '#a26c40', { r: 0.8 }).bloque(5.5, 1.8, 2.9, '#6f4526', { y: 1.8, r: 0.6 }));
      enPecho(m, 0, 39.6, 0.6, () => { const f = new T.Shape(); f.moveTo(-7.4, -4.6); for (const [x, y] of [[-2.2, 4.6], [0.8, 0.4], [2.6, 2.6], [7.4, -4.6]]) f.lineTo(x, y); f.closePath(); m.placa(f, 0.9, BL_E, { bisel: 0.3 }); });
      for (const l of [-1, 1]) { m.sin(() => correa(m, [[1.15 * l, 33], [0.98 * l, 40], [0.8 * l, 46.6]], 0.42, AZ_EO, 0.05)); }
      m.torno([[13, 46], [18.6, 46.4], [17.8, 49.4], [14, 53]], AZ_EO, { sz: 0.95, n: 26 });
    });
    capuchaE(m);
    ojales(m, AZ_E, [19.6, 86.4, -1.4, 0.35], 8.6);
  },
});
Object.assign(VESTIR, {
  /** El de los cuernos, disfrazado de la panadera: idéntica, si no fuera por los cuernos. */
  disfraz(m) { VESTIR.panadera(m); m.hueso = CABEZA; cuernosR(m, { x: 12, y: 93, z: 15, k: 0.92 }); },
});
SENTADOS.add('rey-trono');
}
