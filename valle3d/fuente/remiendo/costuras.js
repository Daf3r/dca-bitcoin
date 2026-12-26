// Con qué se cose la gente que solo vive en el mundo remendado: los metales y las luces pintadas, la careta, la capa que se mece, las cintas y los broches. Lo usan los diez
// (gente-diez.js) y los guardianes (guardianes-gente.js), que van en archivos distintos: cada uno trae su copia.
import * as T from 'three';
import { mezcla, Modelo, paso, tope } from './util.js';

/** Recibe lo que presta osos.js (llegan). */
export function costuras({ CUERPO, FONDO, sabana, enRopa, anchoTorso, mofle }) {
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
Modelo.metal = metal; Modelo.luz = luz;
const CAPA = 40;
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
/** Una costura ligera pegada al cuerpo: `l` son [ángulo, altura]. */
const rayaR = (m, l, r, color, mas = 0.1, tramos = l.length * 2) => m.tubo(l.map(([a, y]) => enRopa(a, y, mas)), r, color, { n: 4, tramos, tapas: false });
/** El ojal por donde sale cada oreja. */
const ojales = (m, color, q = [21.4, 88.6, -2.4, 0.42], r = 8) => { for (const l of [-1, 1]) m.en({ x: q[0] * l, y: q[1], z: q[2], rz: -q[3] * l, ry: 0.12 * l }, () => m.torno([[r - 1.2, -1.6], [r + 0.9, -0.4], [r + 0.6, 1.2], [r - 1, 1.6]], color, { sz: 0.78, n: 22 })); };
/** Una pieza redonda pegada al torso, mirando hacia fuera: hebillas, discos y broches. */
const enPecho = (m, a, y, mas, f) => { const p = enRopa(a, y, mas); m.en({ x: p[0], y: p[1], z: p[2], ry: a, rx: -0.16 * tope((y - 27) / 14, -1, 1) }, f); };
const redondel = (m, r, color, alto = 1.2, n = 20) => m.torno([[0, alto], [r * 0.72, alto], [r * 0.9, alto * 0.8], [r, alto * 0.2], [r, -0.8], [0, -0.8]].reverse(), color, { rx: Math.PI / 2, n });
/** Dos correas que se cruzan en el pecho y en la espalda, planas. */
const cinta = (m, l, w, color, mas = 0.5) => m.pon(sabana(18, 2, (u, v) => { const k = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), t = k - i, a = mezcla(l[i][0], l[i + 1][0], t), y = mezcla(l[i][1], l[i + 1][1], t), da = (l[i + 1][0] - l[i][0]) * 20, dy = l[i + 1][1] - l[i][1], n = Math.hypot(da, dy); const s = (0.5 - v) * 2 * w; return enRopa(a - (dy / n) * (s / 20), y + (da / n) * s, mas + (v === 0.5 ? 0.25 : 0)); }), color);
/** Un mechón sobre la cabeza, de la frente a la nuca: `f`, cuánto va de lado; `t0` a `t1`, de la frente (0) a la nuca (3.1). */
const hebra = (K, f, t0, t1, alto, tuerce = 0, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), q = mezcla(t0, t1, u), h = f + tuerce * u, x = Math.sin(h), y = Math.cos(h) * Math.sin(q), z = Math.cos(h) * Math.cos(q); return K.en(Math.atan2(x, z), Math.asin(tope(y, -1, 1)), alto * Math.sin(Math.PI * (0.16 + 0.8 * u)) - 0.8 * u); });
return { Metal, Luz, LuzN, metal, luz, luzN, CAPA, careta, faja, capaR, rayaR, ojales, enPecho, redondel, cinta, hebra };
}
