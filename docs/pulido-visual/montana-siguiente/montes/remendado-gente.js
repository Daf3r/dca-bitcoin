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
const AZ_I = '#2a62b5', AZ_IO = '#1f4a8c', NEGRO_I = '#232d47', CAST = '#5d3c26', CAST_O = '#472c1a', SIEN = '#dfe4ee';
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
  // Las sienes: blancas, peinadas hacia atrás y acabadas en puntas; las rodea el castaño, y por eso no se confunden con la cara.
  for (const l of [-1, 1]) {
    const arriba = linea([[0.88, 0.14], [1.02, 0.4], [1.3, 0.5], [2.6, 0.36]]), abajo = linea([[0.88, 0.1], [0.96, 0.02], [1.5, 0.02], [2.6, 0.12]]);
    const atras = (e) => 1.72 + 0.62 * Math.abs(((((e + 0.03) * 5.6) % 1) + 1) % 1 * 2 - 1), alaI = (x, y, z) => { const a = Math.atan2(x * l, z - 4), e = Math.asin(tope((y - 68) / Math.hypot(x, y - 68, z - 4), -1, 1)); return Math.max(e - arriba(a), abajo(a) - e, 0.9 - a, a - atras(e)); };
    m.sin(() => K.malla(m, SIEN, { az: l > 0 ? [0.86, 2.4] : [-2.4, -0.86], el: [-0.02, 0.54], nu: 44, nv: 18, queda: alaI, mas: 0.45 }));
    m.sin(() => { for (const k of [0.33, 0.66]) m.tubo(Array.from({ length: 10 }, (_, i) => { const a = mezcla(1.04, 1.76, i / 9); return K.en(a * l, mezcla(abajo(a), arriba(a), k), 0.4); }), (u) => 0.5 * (1 - 0.7 * u), '#9aa3b4', { n: 5, tramos: 18 }); });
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
const SUELTOS_R = {};
