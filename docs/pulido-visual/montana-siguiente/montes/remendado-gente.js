// ── La gente del mundo remendado. Este texto entra en osos.js: los mismos osos blancos, con traje propio y un oficio en el pueblo. Sin nombres ni emblemas
// de nadie: en el pecho va la montañita de la app, o nada. ──
/** Un metal pintado: cada punto toma el tono de lo que reflejaría (cielo arriba, el horizonte oscuro, el suelo). Va en el color de la malla: no cuesta un material más. */
class Metal { constructor(...t) { this.t = t.map((c) => new T.Color(c)); } }
/** Una luz propia: el color pasa de uno, así que se ve encendida también de noche. */
class Luz { constructor(c, k = 3) { this.c = new T.Color(c).multiplyScalar(k); } }
const metal = (...t) => new Metal(...t), luz = (c, k) => new Luz(c, k);
const PON_R = Modelo.prototype.pon, MIRA_R = new T.Vector3(-0.32, 0.84, 0.44).normalize(), NM_R = new T.Matrix3(), NV_R = new T.Vector3(), CO_R = new T.Color();
Modelo.prototype.pon = function (geo, color, donde = {}) {
  if (color instanceof Metal || color instanceof Luz) {
    const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
    if (color instanceof Luz) for (let i = 0; i < n.count; i++) color.c.toArray(c, i * 3);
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
const remache = (m, p, r = 1.15, color = HIERRO) => m.esfera(r, color, { x: p[0], y: p[1], z: p[2], n: 5, m: 5 });
/** Una vuelta gruesa pegada al cuerpo, a la altura `y`: cinturones y fajas. */
const faja = (m, y0, y1, mas, color, mas0 = 0.9) => m.torno([[anchoTorso(y0) + 1.7 + mas0, y0 - 0.2], [anchoTorso(y0) + 1.7 + mas, y0 + 0.6], [anchoTorso((y0 + y1) / 2) + 1.7 + mas, (y0 + y1) / 2], [anchoTorso(y1) + 1.7 + mas, y1 - 0.6], [anchoTorso(y1) + 1.7 + mas0, y1 + 0.2]], color, { sz: FONDO + 0.02, n: 36 });
/**
 * Una capa que cae de los hombros por detrás, con su forro, sus pliegues y su orilla. `s` va de lado a lado (-1 a 1) y `v` de arriba abajo; los brazos quedan delante.
 * Lleva sus propios huesos (`CAPA`), y por eso se mece.
 */
function capaR(m, color, forro, { W0 = 22, W1 = 42, y0 = 51, y1 = 4, z0 = -13.5, z1 = -29, borde = 0.55, pliegues = 5, onda = 1.9, filo = null, pico = 0, quieta = false } = {}) {
  const f = (s, v, k = 0) => {
    const W = mezcla(W0, W1, v ** 0.75), a = Math.abs(s), fon = mezcla(z0, z1, paso(-0.5, 0.75, v) * 1.18 - 0.18 * (1 - v)), ori = mezcla(0, z1 * borde, v ** 0.6), plie = onda * v * Math.cos(s * Math.PI * pliegues) * (1 - 0.35 * a);
    return [s * W * (1 - 0.06 * v * a * a), mezcla(y0 - 2.4 * a * a, y1 + pico * a * a, v), mezcla(fon, ori, a ** 2.6) + plie + k];
  };
  const antes = m.hueso, cose = (n0) => { if (!quieta) for (const g of m.partes.slice(n0)) { const h = g.attributes.hueso, p = g.attributes.position; for (let i = 0; i < p.count; i++) h.setX(i, (h.getX(i) >= 100 ? 100 : 0) + CAPA + 9.98 * tope((y0 - p.getY(i)) / (y0 - y1))); } };
  const n0 = m.partes.length;
  m.hueso = CUERPO;
  m.pon(sabana(40, 10, (u, v) => f(1 - u * 2, v)), color).pon(sabana(40, 10, (u, v) => f(u * 2 - 1, v, 0.9)), forro);
  const c = filo ?? color;
  for (const s of [-1, 1]) m.tubo(Array.from({ length: 11 }, (_, i) => f(s, i / 10, 0.45)), 0.95, c, { n: 5, tramos: 12 });
  m.tubo(Array.from({ length: 45 }, (_, i) => f((i / 44) * 2 - 1, 1, 0.45)), 0.95, c, { n: 5, tramos: 48 });
  cose(n0);
  if (!quieta) m.demas = true;
  m.hueso = antes;
}
/** Botas de armadura: la caña con sus vueltas y la puntera. */
function grebas(m, color, oscuro, { H = 6 } = {}) {
  for (const l of [-1, 1]) {
    const x = 9.6 * l;
    m.hueso = l < 0 ? PIE_I : PIE_D;
    for (const [y, r] of [[7.4, 8.9], [11.2, 8.6]]) m.torno([[r - 1.2, -1.5], [r + 0.5, -0.9], [r + 0.5, 0.9], [r - 1.2, 1.5]], color, { x, y, n: 22 });
    m.torno([[6.6, -2], [9.4, -1.6], [10.2, 0.6], [9.8, 1.9], [7.8, 2.2]], color, { x, y: 7 + H + 2, n: 22 });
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
  K.malla(m, HIERRO, { queda: (x, y, z) => (z < 6 ? -1 : -hueco(x, y)), nu: 48, nv: 36, el: [-1.12, 0.9], az: [-1.42, 1.42], corre: (a, e) => e + 0.4 * Math.min(Math.abs(Math.sin(a)), 0.7) * Math.exp(-(((e - 0.22) / 0.42) ** 2)) * (1 - paso(0.6, 0.9, e)) });
  m.sin(() => K.malla(m, HIERRO, { nu: 24, nv: 4, el: [0.9, 1.5], az: [-1.42, 1.42] }));
  for (const l of [-1, 1]) { const f = K.filo((x, y) => ojo(x, y), 11.8 * l, 72.6); K.pared(m, f, 4.6, '#20252c'); m.sin(() => m.tubo(f.map(([x, y]) => K.sobre(x, y, 0.1)), 0.75, '#2a3038', { n: 5, tramos: 40 })); }
  // La sombra del hueco, y sobre ella el pelo que se le ve alrededor del ojo.
  m.sin(() => { for (const l of [-1, 1]) ovalo(m, 11.8 * l, 73, 7.8, 7.6, caraZ, 0.35, '#3a4049'); });
  // La rejilla: el fondo oscuro y sus barras.
  const fb = K.filo((x, y) => boca(x, y), 0, 55, 44, 20);
  K.pared(m, fb, 3, '#1b2027');
  m.sin(() => m.pon(sabana(16, 3, (u, v) => { const x = mezcla(9.8, -9.8, u); return K.sobre(x, 55.6 - 0.018 * x * x + mezcla(-3.9, 3.9, v), -2.4); }), '#14181d'));
  for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) K.linea(m, [-3.4, 0, 3.4].map((q) => [x, 55.6 - 0.018 * x * x + q]), 0.95, HIERRO, -0.5, { tramos: 4 });
  m.tubo(fb.map(([x, y]) => K.sobre(x, y, 0.1)), 0.85, HIERRO_O, { n: 5, tramos: 48 });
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
  m.pon(sabana(48, 13, (u, v) => f(u, mezcla(-35, orilla(u), v ** 1.5))), color).sin(() => m.pon(sabana(48, 6, (u, v) => f(1 - u, mezcla(-28, orilla(1 - u) - 0.2, v), 0.965)), dentro));
  m.tubo(Array.from({ length: 33 }, (_, i) => f(i / 32, orilla(i / 32) + 0.3, 0.985)), 1.9, filo, { n: 7, tramos: 48 });
  // Por donde salen las orejas: el ojal, cosido.
  for (const l of [-1, 1]) m.en({ x: 21.6 * l, y: 90.6, z: -3, rz: -0.5 * l, ry: 0.12 * l }, () => m.torno([[7.4, -1.6], [9.6, -0.4], [9.2, 1.4], [7.6, 1.8]], filo, { sz: 0.8, n: 26 }));
}
/** El disco de oro que sujeta la capa. */
const disco = (m, a, y, r, R) => { m.en({ x: Math.sin(a) * R, y, z: Math.cos(a) * R * 0.95, ry: a, rx: -0.06 }, () => { m.torno([[0, 1.6], [r * 0.34, 1.7], [r * 0.42, 1], [r * 0.7, 0.9], [r * 0.78, 1.7], [r, 1.2], [r, -0.6], [0, -0.6]].reverse(), ORO_M, { rx: Math.PI / 2, n: 20 }); for (let i = 0; i < 8; i++) m.esfera(0.62, ORO_M, { x: Math.sin(i * 0.7854) * r * 0.56, y: Math.cos(i * 0.7854) * r * 0.56, z: 1.2, n: 4, m: 4 }); }); };
/** Las mangas de armadura, con sus vueltas. */
const mangaR = (metalA = HIERRO_B, oscuro = HIERRO_O) => ({ manga: oscuro, largo: 0.96, guante: metalA, placas: (p) => {
  p(0.2, [[8, 3.4], [9.6, 3.2], [10.2, 2.2], [9.4, -1], [7.2, -4], [4, -5.8], [0, -6.4]].reverse(), metalA);
  p(0.36, [[7.2, -2.6], [8.7, -2.2], [9.3, 1.2], [9.1, 2.3], [7, 2.6]], metalA);
  p(0.54, [[7, -2.4], [8.8, -1.5], [9.3, 0], [8.8, 1.5], [7, 2.4]], metalA, 'codo');
  p(0.76, [[6.8, -3.2], [8.6, -2.8], [8.3, 0.6], [8.7, 2], [6.8, 2.4]], metalA, 'codo');
  p(0.97, [[7.4, -4.6], [10.6, -4.8], [10.8, -4], [8.6, 0], [8.2, 1.8], [6, 2.2]], metalA, 'mano');
} });
/** Sentado en su trono: los muslos hacia delante, la rodillera, la canilla y la bota, todo de hierro. Las suelas quedan en y = -18. */
function sienteR(m) {
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? PATA_I : PATA_D;
    m.tubo([[10.5 * l, 12, 4], [12.6 * l, 12.6, 14], [13.4 * l, 12, 22]], (t) => 9.4 - 0.8 * t, HIERRO_O, { n: 14, tramos: 10 });
    m.tubo([[13.4 * l, 12, 22], [13.6 * l, 4, 25], [13.8 * l, -8, 25.6]], (t) => 7.6 + 0.6 * t, HIERRO, { n: 14, tramos: 8 });
    m.en({ x: 13.4 * l, y: 12.6, z: 24, rx: 0.75 }, () => m.torno([[0, 7.4], [4, 6.8], [7.6, 4], [9.2, 0], [8.8, -1.6], [6.6, -2]].reverse(), HIERRO, { n: 22 }));
    for (const [y, r] of [[1.4, 8.4], [-4, 8.8]]) m.torno([[r - 1.4, -1.6], [r + 0.4, -1], [r + 0.4, 0.8], [r - 1.4, 1.6]], HIERRO, { x: 13.7 * l, y, z: 25.4, n: 22 });
    m.hueso = l < 0 ? PIE_I : PIE_D;
    m.pon(new T.SphereGeometry(1, 20, 12), HIERRO, { x: 14.2 * l, y: -11.6, z: 30, sx: 9.6, sy: 6.6, sz: 13 }).pon(new T.CylinderGeometry(1, 1, 1, 24), '#2b3038', { x: 14.2 * l, y: -16.2, z: 30, sx: 9.9, sy: 3.4, sz: 13.2 });
    m.torno([[8, -1.4], [9.5, -0.8], [9.5, 0.8], [8, 1.4]], HIERRO, { x: 14.2 * l, y: -9.6, z: 30.6, rx: 0.5, sz: 1.2, n: 22 });
  }
}
Object.assign(VESTIR, {
  /** El rey: gruñón y de la familia. De pie. */
  rey(m, trono = false) {
    base(m, { sentado: trono, patas: trono ? sienteR : null, careta: true, capucha: undefined, orejas: 'capucha', cejas: false, cola: false, sinMechones: true, pantalon: HIERRO_O, bota: HIERRO, suela: '#2b3038', canaMas: 6, brazos: [{ ...mangaR(), codo: [-28, 33, 4], mano: [-25, 23.4, 13], cierra: 0.72 }, { ...mangaR(), codo: [28, 33, 4], mano: [25, 23.4, 13], cierra: 0.72 }] }, () => {
      prenda(m, VR, 15);
      falda(m, VR, { y: 10.4, r: 26.6 });
      m.torno([[26.3, 10], [27.5, 10.6], [27.2, 13], [25.8, 13.6]], VRO, { sz: 0.9, n: 40 });
      m.tubo([[0, 11, 24.4], [0, 16, 23.8], [0, 21, 22.8]], 0.9, VRO, { n: 6, tramos: 10 });
      faja(m, 21, 26.6, 1.5, CINTO);
      { const p = enRopa(0, 23.8, 2.2); m.bloque(8.4, 7.6, 1.8, ORO_M, { x: p[0], y: p[1], z: p[2], r: 0.8 }).bloque(4.6, 3.8, 2, CINTO, { x: p[0], y: p[1], z: p[2] + 0.2, r: 0.4 }); }
      for (const a of [-1.05, 1.05]) { const p = enRopa(a, 21.6, 2.6); m.en({ x: p[0], y: p[1], z: p[2], ry: a }, () => m.bloque(7.4, 8.4, 4.4, '#8a5630', { r: 1.2 }).bloque(7.8, 3.4, 4.8, '#6b3f22', { y: 2.7, r: 1 }).esfera(0.8, ORO_M, { y: 1.6, z: 2.6, n: 8 })); }
      capaR(m, VR, VRO, trono ? { filo: VRC, y1: 13, W1: 34, z0: -14, z1: -22, borde: -0.1, onda: 1.1, quieta: true } : { filo: VRC });
      // El cuello de la capa, cruzado sobre los hombros, y sus dos discos.
      m.torno([[19, 39.6], [24.6, 40.2], [27.2, 43.6], [26.4, 48], [22, 52], [13, 54]], VRC, { sz: 0.95, n: 44 }).torno([[24.4, 39.4], [26, 40], [25.8, 41.8], [24.2, 42]], VRO, { sz: 0.95, n: 44 });
      for (const l of [-1, 1]) disco(m, 0.64 * l, 41.4, 6.6, 27.4);
    });
    if (!trono) grebas(m, HIERRO, HIERRO_O);
    m.en({ y: trono ? -9 : 0 }, () => { mascaraR(m); capuchaR(m, VR, '#143620', VRC); });
  },
  'rey-trono': (m) => VESTIR.rey(m, true),
});

// ── El inventor que se estira ──
const AZ_I = '#2a62b5', AZ_IO = '#1f4a8c', NEGRO_I = '#232d47', CAST = '#5d3c26', CAST_O = '#472c1a', SIEN = '#e6e8ec';
/** El pelo: una sola copa peinada hacia un lado, con la raya, y las sienes blancas a los dos costados. */
function peloI(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.2, hocico: null, bulto: (d, y) => { const a = Math.atan2(d.x, d.z), e = Math.asin(tope(d.y, -1, 1)); return 2.6 * paso(0.35, 1.1, e) + 0.55 * Math.sin(a * 13 + e * 3) * paso(0.2, 0.8, e) + 0.34 * Math.sin(a * 13 + e * 3) * paso(1.9, 2.5, Math.abs(a)) * (1 - paso(0.2, 0.8, e)) + 1.3 * Math.exp(-(((Math.abs(a) - 1.35) / 0.4) ** 2) - ((e - 0.1) / 0.4) ** 2) + 0.5 * paso(78, 82, y); } });
  // La línea del pelo: despejada al frente, con sus entradas; baja en patilla corta delante de la oreja, rodea la mejilla y llega a la nuca en puntas.
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.62 ? 91.4 - 3.4 * Math.exp(-(((a + 0.06) / 0.3) ** 2)) - 1.4 * paso(0.4, 0.62, b) : b < 0.86 ? mezcla(90, 66.4, paso(0.62, 0.86, b) ** 1.2) : mezcla(66.4, 53.4, paso(1.2, 2.2, b)) + 2.6 * Math.abs(Math.sin(a * 5.2)) * paso(1.2, 1.8, b); return l - y; };
  K.malla(m, CAST, { az: [-Math.PI, Math.PI], el: [-0.6, 1.5], nu: 80, nv: 26, queda: nace });
  // El copete, en mechones que van de la raya hacia el otro lado y se levantan al frente.
  const mecha = (l, r, c) => m.tubo(l, tabla(r), c, { n: 12, tramos: 24 });
  for (const [p, r, c] of [
    [[[-11, 91.8, 18.4], [-4, 99.4, 19], [7, 102.4, 16.4], [18, 97.6, 10.6], [25, 89.4, 4]], [[0, 2.6], [0.3, 6.6], [0.7, 6], [1, 1]], CAST],
    [[[-11, 95.4, 11], [-3, 102.4, 9.6], [8, 102.6, 5], [18, 96.4, -1], [24, 88, -7]], [[0, 2], [0.35, 5], [0.7, 4.6], [1, 0.8]], CAST],
    [[[-10.4, 92, 18], [-16, 94, 13.6], [-21.6, 90, 8.6], [-25.6, 83.4, 3]], [[0, 2.4], [0.4, 5], [0.8, 4], [1, 0.8]], CAST],
    [[[-8.6, 90.6, 21], [0, 96.4, 22.4], [10, 96.6, 19.6], [19.4, 90.4, 14.6]], [[0, 1.6], [0.35, 4.8], [0.75, 4], [1, 0.6]], CAST],
  ]) mecha(p, r, c);
  // Las sienes: blancas, peinadas hacia atrás y acabadas en puntas; entre mechón y mechón asoma el castaño.
  for (const l of [-1, 1]) {
    const arriba = linea([[0.88, 0.2], [1.02, 0.42], [1.3, 0.52], [2.6, 0.4]]), abajo = linea([[0.88, 0.02], [0.96, -0.04], [1.5, 0.0], [2.6, 0.12]]);
    const atras = (e) => 1.66 + 0.72 * Math.abs(((((e + 0.03) * 5.6) % 1) + 1) % 1 * 2 - 1), alaI = (x, y, z) => { const a = Math.atan2(x * l, z - 4), e = Math.asin(tope((y - 68) / Math.hypot(x, y - 68, z - 4), -1, 1)); return Math.max(e - arriba(a), abajo(a) - e, 0.93 + 0.25 * Math.abs(e - 0.2) - a, a - atras(e)); };
    m.sin(() => K.malla(m, SIEN, { az: l > 0 ? [0.86, 2.5] : [-2.5, -0.86], el: [-0.06, 0.56], nu: 48, nv: 20, queda: alaI, mas: 0.45 }));
    m.sin(() => { for (const [k, a0] of [[0.3, 1.16], [0.62, 1.06]]) m.tubo(Array.from({ length: 10 }, (_, i) => { const a = mezcla(a0, 1.86, i / 9); return K.en(a * l, mezcla(abajo(a), arriba(a), k) + 0.012 * Math.sin(i * 0.7), 0.3); }), (u) => 0.18 + 0.62 * u, CAST, { n: 5, tramos: 18 }); });
  }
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
function visorV(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 1.9, hocico: null }), cara = (x, y) => (Math.sqrt((x / 21.4) ** 2 + ((y - 58.5) / 15.4) ** 2) - 1) * 15;
  cenida(m, K, AZ_V, AZ_VO, cara, [0, 57]);
  // La costura del medio, de la frente a la nuca.
  m.sin(() => m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.5, 2.9, i / 11); return K.en(e > 1.57 ? Math.PI : 0, e > 1.57 ? Math.PI - e : e, 0.05); }), 0.42, AZ_VO, { n: 5, tramos: 26 }));
  // El visor: una banda de oro que da la vuelta de sien a sien, con su franja encendida.
  const V = careta({ g: 4.6, hocico: null, bulto: (d) => 1.7 * Math.exp(-((Math.atan2(d.x, d.z) / 0.62) ** 2)) }), A = 1.44, hi = (a) => mezcla(83, 79.6, tope(Math.abs(a) / A) ** 1.6), lo = (a) => mezcla(71.4, 69.6, tope(Math.abs(a) / 0.5)) + 1.2 * paso(0.7, A, Math.abs(a));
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
    m.pon(banda(L, (a) => medio(a) - gordo(a), (a) => medio(a) + gordo(a), 0.6, 40, 2), luz('#ff0d08', 1.15));
    m.pon(banda(L - 0.3, (a) => medio(a) + gordo(a) * 0.38, (a) => medio(a) + gordo(a) * 0.62, 0.8, 30, 1), luz('#ff7a5c', 1.4));
  });
  for (const l of [-1, 1]) { const p = V.en(1.5 * l, elDe(1.5, 75.4), -1.6); m.en({ x: p[0], y: p[1], z: p[2], ry: 1.5 * l }, () => { redondel(m, 7, ORO_V, 2.6, 24); m.sin(() => redondel(m, 3.4, AZ_VO, 3, 18)); }); }
}
/** Dos correas que se cruzan en el pecho y en la espalda, planas. */
const cinta = (m, l, w, color, mas = 0.5) => m.pon(sabana(18, 2, (u, v) => { const k = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), t = k - i, a = mezcla(l[i][0], l[i + 1][0], t), y = mezcla(l[i][1], l[i + 1][1], t), da = (l[i + 1][0] - l[i][0]) * 20, dy = l[i + 1][1] - l[i][1], n = Math.hypot(da, dy); const s = (0.5 - v) * 2 * w; return enRopa(a - (dy / n) * (s / 20), y + (da / n) * s, mas + (v === 0.5 ? 0.25 : 0)); }), color);

// ── El del martillo ──
const RUBIO = '#dfae55', RUBIO_C = '#ecc26c', RUBIO_O = '#a87a35', BARBA = '#b67f3a', PLATA = metal('#5f6871', '#9aa4ad', '#ccd4da', '#ffffff'), PECHERA = metal('#1d2229', '#353d47', '#4b5560', '#8f9ba6'), GRANA = '#b8232c', GRANA_O = '#7c151d', CUERO_R = '#5b3a24';
function melenaR(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.4, hocico: null, bulto: (d) => { const a = Math.atan2(d.x, d.z), e = Math.asin(tope(d.y, -1, 1)); return 1.7 * paso(0.3, 1, e) + 0.6 * Math.sin(a * 15 + e * 2) * (1 - paso(1, 1.35, e)); } });
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.7 ? 92.4 - 9 * paso(0.02, 0.6, b) - 1.6 * paso(0.5, 0.7, b) : mezcla(82, 40, paso(0.7, 0.98, b)); return l - y; };
  K.malla(m, RUBIO, { az: [-Math.PI, Math.PI], el: [-0.55, 1.5], nu: 66, nv: 17, queda: nace });
  // Lo largo: una sola cortina de pelo por detrás y a los lados, con sus ondas y acabada en puntas.
  const S = Math.PI * 2, cae = (u, v, k = 0) => { const a = mezcla(0.98, S - 0.98, u), c = Math.min(a, S - a), punta = 5.6 * Math.abs(Math.sin(a * 6.5)), y = mezcla(82, 44.5 - punta + 3 * paso(1.7, 0.98, c), v), h = tope((y - 71) / 26.5, -1, 1), R = Math.max(Math.sqrt(1 - Math.min(0.999, h * h)), 0.955 - 0.05 * tope((60 - y) / 24)), s = 1.2 + 1.7 * tope(v * 4) + 0.9 * Math.sin(a * 15 + v * 3) * (0.5 + v) * tope(v * 4) + 1.6 * v * v + k; return [Math.sin(a) * (30.6 * R + s), y, Math.cos(a) * (27.4 * R + s) - 1.4 * v]; };
  m.pon(sabana(72, 8, (u, v) => cae(u, v)), RUBIO); m.sin(() => m.pon(sabana(40, 5, (u, v) => cae(1 - u, v, -1.8)), RUBIO_O));
  const mecha = (l, r, c = RUBIO) => m.tubo(l, tabla(r), c, { n: 8, tramos: 12 });
  for (const l of [-1, 1]) {
    // La raya al medio: dos ondas echadas hacia atrás; por delante del hombro cae un solo mechón.
    mecha([[1 * l, 97, 13.6], [10 * l, 98, 15.6], [21 * l, 90.4, 13], [29 * l, 77, 7.6]], [[0, 1], [0.35, 3.4], [0.75, 3.6], [1, 2]], RUBIO_C);
    mecha([[3 * l, 99, 7], [14 * l, 98, 7], [25 * l, 89, 3.6], [31 * l, 76, -0.4]], [[0, 1], [0.35, 3.4], [0.75, 3.6], [1, 2]]);
    mecha([[28.4 * l, 78, 9.6], [31.4 * l, 67, 9.6], [30.6 * l, 56, 11.6], [27 * l, 48, 15.4], [28.6 * l, 43, 17]], [[0, 2], [0.3, 3.9], [0.65, 3.6], [0.88, 2.2], [1, 0.4]], RUBIO_C);
    mecha([[31 * l, 70, -1], [34.4 * l, 58, -1], [33.4 * l, 49, 0], [36 * l, 42, -1.4]], [[0, 2], [0.4, 4.4], [0.8, 3], [1, 0.4]]);
  }
  // Las vetas del pelo, que siguen su caída.
  m.sin(() => { for (let i = 0; i < 15; i++) { const u = (i + 0.7) / 15.4; m.tubo(Array.from({ length: 7 }, (_, k) => cae(u + 0.006 * Math.sin(i * 5), mezcla(0.12 + 0.1 * Math.abs(Math.sin(i * 3)), 0.93, k / 6), 0.05)), (t) => 0.5 * Math.sin(Math.PI * (0.08 + 0.84 * t)), i % 3 ? RUBIO_O : '#f5d589', { n: 3, tramos: 9, tapas: false }); } });
  // La barba, corta: sigue la quijada por debajo del hocico y sube hasta las patillas.
  const B = careta({ g: 1.6, hocico: 1.2, bulto: (d) => 0.5 * Math.sin(Math.atan2(d.x, d.z) * 17) * (d.y < 0 ? 1 : 0) }), barba = (x, y) => { const b = Math.abs(x); return Math.max(y - (b < 9 ? 53.6 - 0.02 * b * b : mezcla(52, 66, paso(9, 26, b))), (b < 9 ? 45 : -1) - y); };
  B.malla(m, BARBA, { az: [-1.3, 1.3], el: [-1.1, 0.12], nu: 42, nv: 13, queda: (x, y, z) => (z < 3 ? 1 : barba(x, y)) });
  for (const [x, h, k] of [[0, 5.6, 1.15], [-5.2, 5, 1], [5.2, 5, 1], [-10.2, 4.2, 0.9], [10.2, 4.2, 0.9]]) { const q = B.sobre(x, 50.4, -1.4); m.torno([[0, -h], [1.7, -h * 0.55], [2.9, -1], [2.2, 1.6], [0, 2.4]], BARBA, { x: q[0], y: q[1], z: q[2], rx: -0.12, rz: x * 0.03, s: k, n: 9 }); }
}

// ── El de la armadura ──
const ROJO_M = metal('#5c0a10', '#93121a', '#b81d22', '#ec6a56'), ROJO_MB = metal('#7d1017', '#9c161c', '#b81f24', '#e45f4e'), ORO_B = metal('#a8731a', '#cf9426', '#ebb53c', '#ffe79a'), ORO_C = metal('#8a5510', '#c98a1e', '#e9b03a', '#ffe48e'), JUNTA = '#2a2d34', ARCO = '#c9f6ff';
function cascoR(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 3, hocico: 2.2, liso: 5 }), w = tabla([[44, 10.6], [50, 15], [58, 19.6], [67, 22], [74, 21.4], [80, 18.6], [92, 16.4]]), techo = (x) => 89.4 - 4.2 * paso(5, 10.4, Math.abs(x)), placa = (x, y) => Math.max((Math.abs(x) - w(y)) * 0.95, y - techo(x), 45.6 - y);
  // El casco rojo y, dentro de su marco, la cara de oro: dos piezas, con la junta oscura en medio.
  K.malla(m, ROJO_M, { az: [-Math.PI, Math.PI], el: [-1.05, 1.5], nu: 84, nv: 34, queda: (x, y, z) => (z < 4 ? -1 : -placa(x, y)) });
  K.malla(m, ORO_C, { az: [-1.05, 1.05], el: [-0.82, 0.82], nu: 40, nv: 34, mas: -0.5, queda: (x, y, z) => (z < 2 ? 1 : placa(x, y) - 0.6) });
  const f = K.filo(placa, 0, 66, 90, 34);
  m.sin(() => m.tubo(f.map(([x, y]) => K.sobre(x, y, -0.25)), 0.55, '#3a0a0d', { n: 5, tramos: 110 }));
  // Los ojos: dos ranuras de luz, más redondas por fuera; miran con cariño.
  for (const l of [-1, 1]) {
    const o = (k) => (t) => { const c = Math.cos(t), s = Math.sin(t); return [(c > 0 ? 5.8 : 5) * k * Math.sign(c) * Math.abs(c) ** 0.6, (s > 0 ? 3 + 0.5 * c * l : 2.8) * k * Math.sign(s) * Math.abs(s) ** 0.72 + 0.45 * c * l]; };
    m.sin(() => { parcheR(m, K, 11 * l, 73.4, o(1.32), 0.1, JUNTA, 24, 3); parcheR(m, K, 11 * l, 73.4, o(1), 0.5, luz('#a6ecff', 1.5), 24, 3); });
  }
  const n = K.sobre(0, 66.4);
  m.pon(new T.SphereGeometry(1, 16, 10), metal('#6b400e', '#a06a18', '#c98f2c', '#ffe6a0'), { x: 0, y: 66.8, z: n[2] - 1, sx: 6, sy: 4.1, sz: 3.6 });
  m.sin(() => {
    K.linea(m, [[-6.6, 55.2], [-3.4, 54.2], [0, 53.9], [3.4, 54.2], [6.6, 55.2]], 0.62, '#4d2c0c', -0.1);
    for (const l of [-1, 1]) { K.linea(m, [[12.6 * l, 62.6], [14.6 * l, 57], [12.8 * l, 50], [10.4 * l, 47]], 0.42, '#8a5a16', -0.35); K.linea(m, [[6 * l, 80.6], [6.4 * l, 84.6]], 0.42, '#8a5a16', -0.35); }
    // Las líneas del casco, por arriba y hacia atrás.
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.78, 2.7, i / 11), a = 0.42 * l; return K.en(e > 1.57 ? Math.PI - a : a, e > 1.57 ? Math.PI - e : e, 0.02); }), 0.42, '#5e0f12', { n: 5, tramos: 24 });
  });
  for (const l of [-1, 1]) { const p = K.en(1.55 * l, 0.08, -0.4); m.en({ x: p[0], y: p[1], z: p[2], ry: 1.55 * l }, () => { redondel(m, 6.4, ORO_M, 1.6, 22); m.sin(() => redondel(m, 3.6, '#7a4d12', 1.8, 16)); }); }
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
  const w = tabla([[18, 0.62], [26, 0.74], [36, 0.95], [44, 1.3], [52, 1.5]]), P = (u, v, s, mas) => { const y = mezcla(51, 20, v); return enRopa((s ? Math.PI : 0) + mezcla(-1, 1, u) * w(y), y, mas); };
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
  /** El del visor: enciende los faroles con la mirada. */
  visor(m) {
    const B = { manga: AZ_V, largo: 0.97, puno: AM_V, guante: AM_V };
    base(m, { orejas: 'arriba', ojos: 'no', cejas: false, sinMechones: true, pantalon: AZ_V, bota: AM_V, suela: '#6d4a12', canaMas: 5, calcetin: AM_VO, brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_V, 10.4);
      m.torno([[13, 45], [19, 45.6], [18.4, 48.6], [15, 52.6], [11, 54]], AZ_VO, { sz: 0.95, n: 28 });
      faja(m, 18.6, 23.4, 1.3, AM_V);
      for (const s of [0, Math.PI]) { cinta(m, [[s + 0.92, 47.4], [s + 0.44, 40], [s, 33.6], [s - 0.36, 28], [s - 0.62, 22.6]], 1.75, AM_V, 0.7); cinta(m, [[s - 0.92, 47.4], [s - 0.44, 40], [s, 33.6], [s + 0.36, 28], [s + 0.62, 22.6]], 1.75, AM_V, 0.45); }
      for (const l of [-1, 1]) m.tubo([[0.92, 47.2], [1.3, 50.4], [1.9, 50.6], [2.22, 47.2]].map(([a, y]) => enRopa(a * l, y, 0.6)), 1.5, AM_V, { n: 7, tramos: 12 });
      enPecho(m, 0, 33.8, 1.1, () => { redondel(m, 4.7, ORO_V, 1.7); m.sin(() => redondel(m, 2.6, AZ_VO, 2, 16)); });
      enPecho(m, 0, 21, 2, () => { redondel(m, 4.2, ORO_V, 1.5); m.sin(() => redondel(m, 2.3, AZ_VO, 1.8, 16)); });
      for (const a of [-1.1, -0.72, 0.72, 1.1]) enPecho(m, a, 21, 2, () => m.bloque(5, 5.4, 2.6, AM_V, { r: 0.8 }).bloque(5.3, 1.8, 2.9, AM_VO, { y: 1.8, r: 0.6 }));
    });
    visorV(m);
    ojales(m, AZ_VO, [19.6, 86.4, -1.4, 0.35], 8.6);
  },
  /** El del martillo: fuerte, de melena rubia y capa roja. El martillo va aparte (`martilloR`). */
  martillo(m) {
    const B = { grueso: 1.18, codo: [-29, 33.6, 3], mano: [-28, 22.6, 11], cierra: 0.6, placas: (p) => {
      p(0.78, [[5.6, -5.2], [7.4, -5], [7.7, -3.8], [7.2, 0], [7.4, 3.8], [7.1, 5], [5.4, 5.2]], CUERO_R, 'codo');
      for (const y of [-4.2, 4.2]) p(0.78, [[6.8, y - 1], [8.3, y - 0.7], [8.3, y + 0.7], [6.8, y + 1]], PLATA, 'codo');
    } };
    base(m, { orejas: 'melena', cejas: '#94672a', sinMechones: true, pantalon: '#2b3a58', bota: '#4a3121', suela: '#22160e', canaMas: 6, calcetin: '#8a6a44', brazos: [B, { ...B, codo: [29, 33.6, 3], mano: [28, 22.6, 11] }] }, () => {
      prenda(m, PECHERA, 15);
      // El faldín de cuero, en tiras, y el cinturón ancho.
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832 + 0.224, p = enRopa(a, 16.4, 1.2); m.en({ x: p[0], y: 14.6, z: p[2], ry: a, rx: -0.12 }, () => m.bloque(8.8, 10.4, 1.6, i % 2 ? '#3d4654' : '#333b48', { r: 0.7 })); }
      faja(m, 19, 24, 1.6, CUERO_R);
      enPecho(m, 0, 21.6, 2.2, () => { redondel(m, 4.6, PLATA, 1.8); m.sin(() => redondel(m, 2.4, '#4b5560', 2, 14)); });
      // Los seis discos de plata de la pechera y sus costuras.
      for (const l of [-1, 1]) for (const [a, y, r] of [[0.33, 41.6, 3.7], [0.36, 34.2, 3.9], [0.36, 27.4, 3.4]]) enPecho(m, a * l, y, 0.4, () => { redondel(m, r, PLATA, 1.4, 16); m.sin(() => redondel(m, r * 0.42, '#5d666f', 1.7, 10)); });
      m.sin(() => { correa(m, [[0, 24.6], [0, 34], [0, 47]], 0.42, '#14181d', 0.05); for (const l of [-1, 1]) correa(m, [[0.98 * l, 24.6], [0.86 * l, 34], [0.72 * l, 46]], 0.42, '#14181d', 0.05); });
      capaR(m, GRANA, GRANA_O, { filo: '#cf3a3f', W0: 23, W1: 45 });
      for (const l of [-1, 1]) {
        m.tubo([[17 * l, 43.4, 18.4], [19.4 * l, 49, 12.6], [20 * l, 51.6, 1], [18 * l, 50.6, -12]], tabla([[0, 2.6], [0.3, 4.2], [1, 5]]), GRANA, { n: 9, tramos: 14 });
        disco(m, 0.7 * l, 42.4, 5.6, 28.4);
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
    base(m, { careta: true, orejas: 'casco', ojos: 'no', cejas: false, cola: false, sinMechones: true, pantalon: ORO_M, bota: ROJO_M, suela: '#2a2d34', canaMas: 6, brazos: [B, { ...B }] }, () => {
      prenda(m, ROJO_M, 15);
      m.torno([[13, 46], [18.6, 46.4], [18, 49], [14, 53]], JUNTA, { sz: 0.95, n: 26 });
      // La panza de oro, con sus juntas; la cadera roja y la pechera por encima, con su canto.
      m.torno([15, 18, 21, 24, 26].map((y) => [anchoTorso(y) + 2.2, y]), ORO_C, { sz: FONDO + 0.02, n: 34 });
      m.sin(() => { for (const a of [-1.2, -0.5, 0.5, 1.2, 2.2, 4.08]) correa(m, [[a, 16], [a * 0.98, 20], [a, 25]], 0.42, '#6d430c', 0.6); correa(m, Array.from({ length: 13 }, (_, i) => [(i / 12) * 6.2832, 20.4]), 0.42, '#6d430c', 0.6); });
      m.torno([[anchoTorso(12) + 1, 9.6], [anchoTorso(12.6) + 3.4, 10.4], [anchoTorso(15) + 3.2, 15], [anchoTorso(16.4) + 1.6, 16.2]], ROJO_M, { sz: FONDO + 0.02, n: 30 });
      m.torno([[anchoTorso(25) + 1.6, 24.4], [anchoTorso(25.6) + 3.4, 24.9], [anchoTorso(27) + 3.4, 26.4], [anchoTorso(28.4) + 1.6, 27.4]], ROJO_M, { sz: FONDO + 0.02, n: 34 });
      m.sin(() => { for (const l of [-1, 1]) { correa(m, [[1.02 * l, 27.6], [0.96 * l, 36], [0.62 * l, 45.6]], 0.45, '#4d0c10', 0.05); correa(m, [[0.34 * l, 34], [0.62 * l, 31.4], [1 * l, 31.8]], 0.45, '#4d0c10', 0.05); correa(m, [[(Math.PI - 0.5) * l, 27.6], [(Math.PI - 0.62) * l, 36], [(Math.PI - 0.4) * l, 46]], 0.45, '#4d0c10', 0.05); } });
      // La luz del pecho: es también su farol de noche.
      enPecho(m, 0, 36, 0.6, () => { m.torno([[5, -0.6], [7, -0.4], [7.2, 0.8], [6.2, 1.7], [5, 1.3]], ORO_M, { rx: Math.PI / 2, n: 26 }); m.sin(() => { redondel(m, 5.4, luz('#5fc6e6', 1.25), 1, 24); redondel(m, 4.4, luz(ARCO, 2), 1.3, 22); m.torno([[2.3, 0], [2.9, 0.3], [2.3, 0.6]], '#6fb4c8', { rx: Math.PI / 2, z: 1.3, n: 18 }); }); });
      for (const l of [-1, 1]) enPecho(m, (Math.PI - 0.46) * l, 39, 0.8, () => m.bloque(8.4, 9, 2.2, ORO_M, { r: 1.2 }));
    });
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? PIE_I : PIE_D;
      m.torno([[6.6, -2], [9.4, -1.7], [9.9, 0.4], [9.3, 1.8], [7, 2.2]], ORO_M, { x: 9.6 * l, y: 15, n: 20 }).torno([[8, -1.2], [9.2, -0.7], [9.2, 0.7], [8, 1.2]], ROJO_M, { x: 9.6 * l, y: 9.6, n: 20 });
      m.sin(() => m.pon(new T.CylinderGeometry(1, 1, 1, 20), luz(ARCO, 1.9), { x: 10.2 * l, y: 0.1, z: 3.4, sx: 5, sy: 0.7, sz: 6 }));
    }
    cascoR(m);
    ojales(m, ROJO_M, [22, 90, -2.4, 0.42], 8.4);
  },
  /** El que trepa: el travieso, con su traje cosido en casa. */
  trepa(m) {
    const B = { manga: RJ_T, largo: 0.97, puno: RJ_T, guante: RJ_T, cierra: 0.5, placas: (p) => { for (const [u, k] of [[0.34, 'brazo'], [0.52, 'codo'], [0.7, 'codo']]) p(u, [[7, -0.36], [7.3, 0], [7, 0.36]], TELA_T, k); } };
    base(m, { careta: true, orejas: 'arriba', ojos: 'no', cejas: false, sinMechones: true, pantalon: AZ_T, bota: RJ_T, suela: '#5b0f18', canaMas: 5, brazos: [B, { ...B }] }, () => trajeT(m));
    for (const l of [-1, 1]) { m.hueso = l < 0 ? PIE_I : PIE_D; m.sin(() => { for (const y of [7.4, 11.4]) m.torno([[8.2, -0.34], [8.55, 0], [8.2, 0.34]], TELA_T, { x: 9.6 * l, y, n: 18 }); }); }
    mascaraT(m);
    ojales(m, RJ_T, [19.4, 86.2, -1.4, 0.35], 8.4);
  },
});
// ── Los cuatro que faltaban: la hechicera, el de los cuernos, el de las garras y el del escudo ──
const ALA_R = (m, c, W, N, w, t, color, nu = 20, nv = 14) => { // una hoja que sale en punta: `c(v)` por dónde va, `W` y `N` hacia dónde es ancha y hacia dónde es delgada
  const a = new T.Vector3(...W).normalize(), b = new T.Vector3(...N).normalize(), da = new T.Vector3().crossVectors(a, b).dot(new T.Vector3(...c(1)).sub(new T.Vector3(...c(0)))) < 0;
  m.pon(sabana(nu, nv, (u, v) => { const q = u * 6.2832 * (da ? 1 : -1), p = c(v), x = Math.cos(q), y = Math.sin(q), A = w(v) * x, B = t(v) * y; return [p[0] + a.x * A + b.x * B, p[1] + a.y * A + b.y * B, p[2] + a.z * A + b.z * B]; }), color);
};
/** El pelo de la abuela, tal como lo lleva siempre: la raya al medio, las ondas y el moño con su aguja. */
function peloA(m) {
  m.hueso = CABEZA;
  const cana = (u, z, k = 1) => { const a = mezcla(-3.15, 3.15, u), f = Math.sqrt(Math.max(0, 1 - (z / 29.6) ** 2)), o = (1.1 * Math.sin(Math.abs(a) * 11 + z * 0.1) + 2.4 * tope(Math.abs(a) / 0.24) * tope(1.9 - Math.abs(a))) * f; return [(31.6 + o) * f * k * Math.sin(a) * (1 + 0.04 * tope(Math.abs(a) - 1.2)), 71 + (27.9 + o) * f * k * Math.cos(a), z - 0.6]; };
  const borde = (u) => { const a = Math.abs(mezcla(-3.15, 3.15, u)); return a < 1.75 ? mezcla(15.5, 7, paso(0, 1.75, a)) : mezcla(7, -13, paso(1.75, 2.75, a)); };
  m.pon(sabana(84, 16, (u, v) => cana(u, mezcla(-29.6, borde(u), v ** 1.4))), '#bdb6c7');
  for (const l of [-1, 1]) {
    m.tubo([[1.6 * l, 96.5, 12.5], [9 * l, 93.6, 17], [18 * l, 87, 17.4], [25.2 * l, 78, 13.4], [28 * l, 70.6, 8.6], [25.6 * l, 66, 4]], tabla([[0, 3.6], [0.25, 7.4], [0.55, 7.6], [0.8, 4.8], [1, 1.6]]), '#cbc4d4', { n: 14, tramos: 26 });
    m.tubo([[1.2 * l, 98, 6], [11 * l, 96.5, 9], [21 * l, 89.6, 8.6], [28.6 * l, 79, 5]], tabla([[0, 3], [0.35, 6], [0.7, 6], [1, 3]]), '#c4bccd', { n: 12, tramos: 20 });
  }
  m.torno([[0, -7], [8.6, -5.6], [10.8, 0.4], [9, 6.2], [4.6, 9.2], [0, 9.8]], '#cbc4d4', { y: 104, z: -5, n: 24 }).torno([[9.4, -1.7], [11.2, 0], [9.4, 1.7]], '#a59db1', { y: 99.6, z: -5, n: 24 });
  m.sin(() => m.tubo(Array.from({ length: 22 }, (_, i) => { const q = i / 21, a = q * 9; return [Math.sin(a) * 9.2 * (1 - q), 107 + 6 * q, -5 + Math.cos(a) * 9.2 * (1 - q)]; }), 0.55, '#a59db1', { n: 5, tramos: 50 }));
  lentes(m, '#8a4a2a', 6.2);
}
const CAPA_H = '#b5202c', CAPA_HO = '#6f141d', AZ_H = '#27508c', AZ_HO = '#173459', ORO_H = metal('#8f5a14', '#d79a29', '#f6c64f', '#fff3b8');
/** El cuello alto de la capa: se abre detrás de la cabeza y acaba en dos puntas. Va con el cuerpo y deja sitio para voltear. */
function cuelloH(m) {
  const A0 = 0.86, f = (u, v, k = 0) => {
    const a = mezcla(A0, 6.2832 - A0, u), c = Math.abs(u - 0.5) * 2, alto = mezcla(22, 40, paso(0.25, 0.86, c) ** 1.3) * (1 - 0.9 * paso(0.9, 1, c)), y = 44 + (alto + 4) * v, r = mezcla(20.5, 43 + 1.4 * paso(0.4, 0.86, c), v ** 0.3) + k;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.93 - 1.5];
  };
  m.pon(sabana(44, 8, (u, v) => f(1 - u, v)), CAPA_H).pon(sabana(44, 8, (u, v) => f(u, v, -1.3)), '#d8433f');
  m.tubo(Array.from({ length: 45 }, (_, i) => f(i / 44, 1, -0.65)), 1.15, '#f0b93a', { n: 6, tramos: 60 });
}
const CUERNO = metal('#7c4c0e', '#c58a22', '#f0bd45', '#fff1b4'), ESM = '#1f7a4d', ESM_O = '#0f3f2b', NEGRO_C = '#22252b';
/** Los cuernos: salen de la frente, suben y se doblan hacia atrás. */
const cuernosR = (m, { x = 9.4, y = 92, z = 19, k = 1 } = {}) => { for (const l of [-1, 1]) {
  m.tubo([[x * l, y, z - 4], [(x + 3) * l, y + 8 * k, z + 5 * k], [(x + 11) * l, y + 22 * k, z + 6 * k], [(x + 17) * l, y + 38 * k, z - 4 * k], [(x + 16) * l, y + 52 * k, z - 19 * k], [(x + 9) * l, y + 60 * k, z - 33 * k]], tabla([[0, 5.4], [0.12, 4.9], [0.5, 3.5], [0.85, 1.7], [1, 0.25]]), CUERNO, { n: 12, tramos: 40 });
  m.en({ x: x * l, y, z: z - 0.6, rx: 0.9, rz: -0.16 * l }, () => m.torno([[5, -1.6], [7, -1], [7, 0.9], [5, 1.6]], ORO_H, { n: 20 }));
} };
function cascoC(m) {
  m.hueso = CABEZA;
  // El pelo negro, liso, que asoma por la nuca.
  const S = Math.PI * 2, cae = (u, v, k = 0) => { const a = mezcla(1.16, S - 1.16, u), y = mezcla(70, 42 - 3 * Math.abs(Math.sin(a * 5)), v), r = 1 + 0.05 * v + 0.11 * paso(0.75, 1, v); return [Math.sin(a) * (30.4 * r + k + 0.7 * Math.sin(a * 19)), y, Math.cos(a) * (28 * r + k)]; };
  m.pon(sabana(56, 7, (u, v) => cae(u, v)), NEGRO_C); m.sin(() => m.pon(sabana(30, 4, (u, v) => cae(1 - u, v, -1.6)), '#14161a'));
  // El casco de oro: abierto en la cara, con su pico en la frente y las dos guardas de las mejillas.
  const K = careta({ g: 3, hocico: null }), cara = (x, y) => { const b = Math.abs(x), l = b < 13 ? 88.6 - 6.6 * (1 - b / 13) ** 1.4 : mezcla(88.6, 80, paso(13, 20, b)); return Math.max(b - (y > 66 ? 21.4 : mezcla(15.4, 21.4, paso(46, 66, y))), y - l); };
  K.malla(m, ORO_H, { az: [-Math.PI, Math.PI], el: [-0.98, 1.5], nu: 84, nv: 34, queda: (x, y, z) => (z < 3 ? 50 + 0.55 * Math.max(0, z + 20) - y : Math.max(-cara(x, y), 47.4 - y)) });
  const f = K.filo(cara, 0, 66, 60, 34).filter(([, y]) => y > 47); f.sort((a, b) => Math.atan2(a[0], a[1] - 62) - Math.atan2(b[0], b[1] - 62));
  m.tubo(f.map(([x, y]) => K.sobre(x, y, -0.1)), 1.1, ORO_H, { n: 6, tramos: 60 });
  m.pon(sabana(f.length - 1, 1, (a, b) => { const [x, y] = f[Math.round(a * (f.length - 1))]; return K.sobre(x, y, b ? -2.9 : 0); }), '#8f5a14');
  m.sin(() => { for (const l of [-1, 1]) { m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.95, 2.8, i / 11), a = 0.3 * l; return K.en(e > 1.57 ? Math.PI - a : a, e > 1.57 ? Math.PI - e : e, 0.02); }), 0.45, '#7c4c0e', { n: 5, tramos: 24 }); } });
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
  K.malla(m, AZ_E, { az: [-Math.PI, Math.PI], el: [-1.05, 1.5], nu: 96, nv: 40, queda: (x, y, z) => (z < 4 ? -1 : -todo(x, y)) });
  for (const [f, x, y] of [[ojo(-1), -11.4, 74.2], [ojo(1), 11.4, 74.2], [boca, 0, 57]]) { const l = K.filo(f, x, y, 34, 30); m.sin(() => m.tubo(l.map(([a, b]) => K.sobre(a, b, 0)), 0.75, AZ_EO, { n: 5, tramos: 44 })); K.pared(m, l, 2.1, AZ_EO); }
  m.sin(() => m.tubo(Array.from({ length: 12 }, (_, i) => { const e = mezcla(0.62, 2.9, i / 11); return K.en(e > 1.57 ? Math.PI : 0, e > 1.57 ? Math.PI - e : e, 0.05); }), 0.42, AZ_EO, { n: 5, tramos: 26 }));
  // Las alitas de los lados, de tres plumas que se abren hacia atrás.
  for (const l of [-1, 1]) { for (const [dy, L, w] of [[1.0, 22, 3.6], [0.62, 20, 3.4], [0.22, 15, 3]]) ALA_R(m, (v) => { const a = (1.12 + 0.022 * L * v * Math.cos(dy)) * l, e = 0.27 + 0.03 * L * v * Math.sin(dy); return K.en(a, e, 0.8 + 2.6 * v); }, [0, Math.cos(dy), -Math.sin(dy)], [Math.sin(1.4) * l, 0.2, 0.2], (v) => w * (0.55 + 0.9 * v) * (1 - v ** 3) ** 0.6 + 0.02, (v) => 1.1 * (1 - v ** 4) + 0.02, BL_E, 12, 10); }
}
Object.assign(VESTIR, {
  /** La abuela hechicera: la que cose las costuras del mundo con hilo de luz. */
  hechicera(m) {
    const B = { manga: AZ_H, largo: 0.94, placas: (p) => { for (const y of [-4.4, -1.6, 1.2]) p(0.8, [[6.2, y - 1.3], [7.5, y - 0.8], [7.5, y + 0.8], [6.2, y + 1.3]], '#7a4a2a', 'codo'); } };
    base(m, { cola: false, pestanas: true, cejas: false, sinMechones: true, bota: '#5b3a24', suela: '#2f1c10', brazos: [B, { ...B }] }, () => {
      prenda(m, AZ_H, 24);
      falda(m, AZ_H, { r: 28.6, capas: [[9, 1.5, AZ_HO]] });
      // La túnica cruzada, con su orilla, el fajín y los cintos.
      for (const l of [-1, 1]) cinta(m, [[0.86 * l, 47], [0.42 * l, 39], [-0.08 * l, 30], [-0.3 * l, 24.4]], 1.7, l > 0 ? '#3f6fae' : AZ_HO, l > 0 ? 0.75 : 0.5);
      faja(m, 19.6, 26.4, 1.7, '#8a2f35');
      for (const y of [21, 24.6]) faja(m, y, y + 1.7, 2.5, '#6b4224', 1.6);
      enPecho(m, 0, 23.6, 3, () => m.bloque(7, 7, 2, ORO_H, { r: 1 }));
      // El amuleto: un relicario redondo de oro, con su piedra verde.
      m.sin(() => { for (const l of [-1, 1]) correa(m, [[0.05 * l, 39.6], [0.34 * l, 43.4], [0.62 * l, 47]], 0.55, '#c98a2a', 1); });
      enPecho(m, 0, 36, 1.4, () => { redondel(m, 5.6, ORO_H, 1.6, 26); m.torno([[3.4, 1.4], [4.6, 1.9], [4.8, 1.2]], ORO_M, { rx: Math.PI / 2, n: 22 }); m.sin(() => m.pon(new T.SphereGeometry(1, 14, 10), luz('#3fd08a', 1.15), { sx: 2.6, sy: 3.1, sz: 1.6, z: 1.7 })); });
      capaR(m, CAPA_H, CAPA_HO, { filo: '#f0b93a', W0: 23, W1: 46 });
      cuelloH(m);
      for (const l of [-1, 1]) { m.tubo([[15.4 * l, 44, 18.6], [19.4 * l, 48.4, 12], [21 * l, 51, 1], [18.6 * l, 50.4, -12]], tabla([[0, 2.4], [0.3, 4], [1, 5]]), CAPA_H, { n: 9, tramos: 14 }); disco(m, 0.62 * l, 43.4, 4.2, 26.6); }
    });
    peloA(m);
  },
  /** El de los cuernos: el bromista. Se disfraza de cualquiera, y siempre se le olvida algo. */
  cuernos(m) {
    const B = { manga: NEGRO_C, largo: 0.96, guante: '#2c3037', placas: (p) => { p(0.2, [[7.6, 4], [9.4, 3.4], [9.8, 2], [9, -1], [7, -3.4], [0, -5.4]].reverse(), ORO_H); p(0.8, [[6.4, -5.4], [8, -5], [8.4, -3.6], [7.6, 0], [8.2, 3.4], [8.4, 5], [6.4, 5.6]], ORO_H, 'codo'); } };
    base(m, { orejas: 'arriba', cejas: false, sinMechones: true, pantalon: NEGRO_C, bota: '#191b20', suela: '#0f1013', canaMas: 6, calcetin: '#b98a2a', brazos: [B, { ...B }] }, () => {
      prenda(m, ESM, 12);
      // El sayo negro abierto, con sus vivos de oro.
      const SA = (u, v, mas) => enRopa(mezcla(0.42 + 0.12 * v, 6.2832 - 0.42 - 0.12 * v, u), mezcla(47, 11, v), mas);
      m.pon(sabana(44, 10, (u, v) => SA(u, v, 1.3 + 1.4 * v * v)), NEGRO_C);
      for (const u of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => SA(u, i / 8, 1.3 + 1.4 * (i / 8) ** 2)), 0.95, ORO_H, { n: 6, tramos: 16 });
      m.tubo(Array.from({ length: 41 }, (_, i) => SA(i / 40, 1, 2.7)), 0.85, ORO_H, { n: 5, tramos: 48 });
      for (const y of [29, 34.4]) m.sin(() => correa(m, [[-0.4, y], [0, y - 1.4], [0.4, y]], 0.7, '#0f3f2b', 0.7));
      faja(m, 19, 23, 2.6, '#5b3a24', 1.8); enPecho(m, 0, 21, 3, () => redondel(m, 4, ORO_H, 1.6));
      // La gola: una luna de oro sobre el pecho.
      const G = (u, v) => { const a = mezcla(-0.95, 0.95, u), c = 1 - (Math.abs(u - 0.5) * 2) ** 2; return enRopa(a, mezcla(49.4, 47.6 - 8.6 * c, v), 1.8 + 0.7 * Math.sin(Math.PI * v)); };
      m.pon(sabana(28, 4, (u, v) => G(1 - u, 1 - v)), ORO_H); m.tubo(Array.from({ length: 21 }, (_, i) => G(i / 20, 1)), 0.8, ORO_H, { n: 6, tramos: 26 });
      capaR(m, ESM, ESM_O, { filo: '#2f9a63', W0: 23, W1: 44, pliegues: 6 });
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
    base(m, { orejas: 'arriba', cejas: false, sinMechones: true, pantalon: AZ_E, bota: RJ_E, suela: '#5e141a', canaMas: 6, calcetin: '#8f1f27', brazos: [B, { ...B }] }, () => {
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
const SUELTOS_R = {};
