// El campamento de los 100 mil: la casa caracola. Un nautilo grande recostado en la arena: la espiral, plana, mira al valle, y la última vuelta se tuerce hacia adelante y abre la boca, ancha y nacarada, que es la entrada.
// La misma forma, chica y con menos cortes, sirve para las casitas del arrecife (CASITAS=0 enseña las de antes).
import * as T from 'three';
import { MAR, caracol, flotador, manta, valva, vidriecito } from './piezas-mar.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { PI, sin, cos, abs, exp, max, min, hypot, round } = Math, ARO = PI * 2, C0 = new T.Color(), C1 = new T.Color();
const mez = (a, b, t) => `#${C0.set(a).lerp(C1.set(b), tope(t)).getHexString()}`, osc = (c, k) => `#${C0.set(c).multiplyScalar(k).getHexString()}`;
/** Los colores: cal con vetas de turquesa a azul carey; adentro, nácar. Nada de durazno ni café. */
export const NACAR = { cal: '#fff6e8', veta: '#1f9fa0', honda: '#235a94', junta: '#8fb9c4', labio: '#ffffff', rosa: '#ffc3d6', lila: '#cdbcf5', menta: '#b5efe2', puerta: '#f0604f', herraje: '#ffce6a', madera: '#c9b08d', madera2: '#a58868' };

/**
 * El nautilo. La espiral está en el plano xy, con el centro en (0, cy) y mirando a +z; crece hacia la izquierda, pasa por abajo y su boca sale a la derecha y se vuelve `mira` radianes hacia +z. Mide unos 9.4 × 7 × 5.4 con s = 1.
 * Devuelve `en(φ, a, mas)`, el punto de la piel: φ, cuántas vueltas antes de la boca; a, 0 por fuera, PI/2 de frente; y la boca: { p, ry, r }.
 */
export function nautilo(m, { C = NACAR, n = 20, porVuelta = 50, vueltas = 2.7, g = 2.5, R = 2.62, gordo = 0.52, fondo = 0.92, vetas = 9, mira = 1.27, abre = 1.32, hondo = 3, lomo = 0.62, dentro = true, raya = 0 } = {}) {
  const b = Math.log(g) / ARO, r0 = R * gordo, cy = R + r0 * 0.94, F0 = -PI / 2;
  // El eje: primero la espiral; desde abajo, sale derecho y se tuerce hacia adelante mientras engorda.
  const L = 3.5, eje = (t) => {
    if (t <= 0) { const f = F0 + t * ARO, k = exp(b * t * ARO), rr = r0 * k, c = cos(f), s = sin(f), u = tope(1 - k); return { p: [c * R * k, cy + s * R * k, lomo * u ** 1.6], u: [c, s, 0], w: [0, 0, 1], ru: rr, rw: rr * fondo * mezcla(1, 1.12, u), k }; }
    // Integra el giro: la dirección va de +x a su ángulo final con suavidad.
    let x = 0, z = 0; const N = 12; for (let i = 0; i < N; i++) { const q = ((i + 0.5) / N) * t, a = mira * paso(0.05, 0.95, q); x += (cos(a) * L * t) / N; z += (sin(a) * L * t) / N; }
    const a = mira * paso(0.05, 0.95, t), e = 1 + (abre - 1) * t ** 1.5, rr = r0 * e; return { p: [x, cy - R + (rr - r0) * 0.9, z], u: [0, -1, 0], w: [-sin(a), 0, cos(a)], ru: rr, rw: rr * mezcla(fondo, 1.04, t), k: 1, a };
  };
  const pto = (q, a, k = 1, mas = 0) => { const c = cos(a) * (q.ru * k + mas), s = sin(a) * (q.rw * k + mas); return q.p.map((v, i) => v + q.u[i] * c + q.w[i] * s); };
  const N0 = Math.round(vueltas * porVuelta), N1 = Math.round(porVuelta * 0.3), N = N0 + N1, tDe = (i) => (i < N0 ? -vueltas * (1 - i / N0) : (i - N0) / N1);
  // La piel: vetas que nacen en el lomo y se afilan hacia el centro, onduladas; junto a la boca la concha es blanca y lisa.
  const tinte = (t, a) => {
    const af = abs(((a + PI) % ARO) - PI) / PI, k = t < 0 ? exp(b * t * ARO) : 1, limpio = paso(-0.12, 0.1, t), onda = t * vetas * mezcla(1, 1, k) + 0.16 * sin(af * 7) - 0.32 * af, v = 0.5 + 0.5 * cos(onda * ARO), ancho = mezcla(0.42, 0.98, paso(0.02, 0.84, af)) - raya, q = paso(ancho - 0.05, ancho + 0.07, v) * (1 - limpio);
    let c = mez(C.cal, mez(C.honda, C.veta, paso(0.05, 0.6, af)), q); c = mez(c, C.junta, paso(0.72, 0.95, af) * 0.75 * (1 - limpio)); return c;
  };
  // En dos mitades, la de adelante cortada al revés que la de atrás: así los triángulos siguen la inclinación de las vetas y no las dejan en dientes.
  const H = n / 2, piel = (l) => { const [q, c] = manta(N, H, (i, j) => { const t = tDe(i), a = l > 0 ? PI * (1 - j / H) : PI * (1 + j / H); return [...pto(eje(t), a), tinte(t, a)]; }, l > 0); return [q, c]; }, dos = [piel(1), piel(-1)], NA = dos.map(([q]) => q.attributes.normal), u = new T.Vector3(), w = new T.Vector3();
  for (let i = 0; i <= N; i++) for (const j of [0, H]) { const k = i * (H + 1) + j; u.fromBufferAttribute(NA[0], k).add(w.fromBufferAttribute(NA[1], k)).normalize(); for (const q of NA) q.setXYZ(k, u.x, u.y, u.z); }
  for (const q of dos) m.pon(...q);
  // El ojo de la espiral: una perla de cada lado.
  { const q = eje(-vueltas); for (const l of [1, -1]) m.esfera(q.ru * 1.7, l > 0 ? '#fffaf0' : C.cal, { x: q.p[0] * 0.4, y: cy + (q.p[1] - cy) * 0.4, z: q.p[2] + l * q.rw * 0.35, sz: 0.8, n: 12 }); }
  // El labio, que se enrolla hacia afuera, y el nácar por dentro, hasta donde está la puerta.
  const Q = eje(1), T0 = [cos(mira), 0, sin(mira)], perf = [[0.965, -0.3, 0], [1.012, 0.02, 0], [1.05, 0.12, 0.1], [1.13, 0.25, 0.25], [1.17, 0.36, 0.45], [1.14, 0.44, 0.65], [1.04, 0.42, 0.85], [0.95, 0.26, 1], [0.9, 0.02, 1]], NJ = max(n, round(n * 1.8)), ola = (a) => 1 + 0.028 * sin(a * 5 + 1) + 0.03 * max(0, -cos(a));
  m.pon(...manta(perf.length - 1, NJ, (i, j) => { const a = (j / NJ) * ARO, [k, s, c] = perf[i], p = pto(Q, a, mezcla(1, ola(a), min(1, i / 4)) * k); return [p[0] + T0[0] * s * r0, p[1], p[2] + T0[2] * s * r0, mez(C.cal, C.labio, c)]; }));
  if (dentro) {
    const M = 6, nac = (a, d) => { const h = 0.5 + 0.5 * sin(a * 2 + d * 3.2), h2 = 0.5 + 0.5 * sin(a * 3 - d * 4 + 1); return mez(mez(C.rosa, C.lila, h), C.menta, h2 * 0.55); };
    m.pon(...manta(M, NJ, (i, j) => { const a = (j / NJ) * ARO, d = i / M, q = eje(1 - d * (hondo / L)); return [...pto(q, a, (0.905 - 0.02 * d) * mezcla(ola(a), 1, min(1, d * 3))), mez(nac(a, d), '#ffffff', 0.3 * (1 - d))]; }));
  }
  return { en: (t, a, mas = 0) => pto(eje(t), a, 1, mas), eje, cy, r0, boca: { p: Q.p, ry: PI / 2 - mira, r: Q.ru, w: Q.rw, dir: T0 }, al: (t) => { const q = eje(t); return { x: q.p[0], z: q.p[2], y: q.p[1], ry: PI / 2 - (q.a ?? 0), ru: q.ru, rw: q.rw }; } };
}
/** Una ventana redonda en la concha: aro de cal, vidrio y su crucecita. El vidrio va en `a`, para que se encienda a su hora. */
function ventanita(m, a, donde, r, C, f) {
  m.en(donde, () => { m.torno([[r * 1.38, -0.1], [r * 1.38, 0.1], [r * 1.2, 0.19], [r * 0.98, 0.1]], C.labio, { rx: PI / 2, n: 16 }); m.caja(r * 0.11, r * 2, 0.05, C.labio, { z: 0.1 }).caja(r * 2, r * 0.11, 0.05, C.labio, { z: 0.1 }); });
  a.en(donde, () => a.con({ ...f, luz: 1, t: [0, 0.01] }, () => a.pon(new T.CircleGeometry(r * 1.02, 20), '#ffd27a', { z: 0.045 })));
}
const ARCO = (w, h) => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0).lineTo(-r, h - r).absarc(0, h - r, r, PI, 0, true).lineTo(r, 0).lineTo(-r, 0); return s; };

/** Una mata de coral: un cojín ancho, metido en la arena, y encima muchos deditos cortos y gordos que salen para todos lados, de punta clara. Ancha y baja: no se lee como mano ni como cuernos. */
export function mataDeCoral(m, { r = 1, C = ['#8a5fd0', '#b394ee', '#efe2ff'] } = {}) {
  const az = semilla(31); m.pon(new T.SphereGeometry(1, 12, 5, 0, ARO, 0, PI * 0.6), C[0], { y: 0.02, sx: r, sy: r * 0.52, sz: r * 0.8 });
  for (let i = 0; i < 20; i++) { const q = Math.sqrt((i + 0.4) / 20), f = i * 2.39996, x = cos(f) * q, z = sin(f) * q, y = Math.sqrt(max(0, 1 - q * q * 0.86)), L = 0.34 + 0.16 * (1 - q) + az() * 0.1, B = [x * r * 0.92, y * r * 0.46, z * r * 0.74], d = [x * 0.75, 0.95 - 0.35 * q, z * 0.7], P = B.map((v, k) => v + d[k] * L * r); m.tubo([B, P], (t) => r * (0.16 - 0.03 * t), (_x, _y, _z, k) => (k > 4 ? C[1] : C[0]), { n: 5, tramos: 1, tapas: false }).pon(new T.IcosahedronGeometry(r * 0.155, 0), C[2], { x: P[0], y: P[1], z: P[2], ry: i }); }
}
/** La casa entera. `m`, lo quieto; `a`, lo que se abre y se enciende (camp-comun.js: Movible); `h`, los halos. `suelo(x, z)`, la altura de la arena contada desde su piso. */
export function casaCaracola(m, a, h, { suelo = () => 0, c = 0, s = 1.18 } = {}) {
  const C = NACAR, en = (q, f) => m.en(q, () => a.en(q, f));
  en({ s, x: -0.55, y: -0.32 }, () => {
    const k = nautilo(m, { C }), B = k.boca, P = a.m;
    // Las ventanas, por la espiral y cada vez más chicas: se encienden de la boca hacia el centro. Al frente cinco y atrás tres.
    [[-0.2, 0.4], [-0.415, 0.36], [-0.62, 0.3], [-0.83, 0.25], [-1.06, 0.2]].forEach(([t, r], i) => { const e = k.eje(t); ventanita(m, a, { x: e.p[0], y: e.p[1], z: e.p[2] + e.rw * 0.985 }, r, C, { c, l: [0.42 + i * 0.09, 0.5 + i * 0.09] }); });
    [[-0.3, 0.36], [-0.56, 0.3], [-0.84, 0.24]].forEach(([t, r], i) => { const e = k.eje(t); ventanita(m, a, { x: e.p[0], y: e.p[1], z: e.p[2] - e.rw * 0.985, ry: PI }, r, C, { c, l: [0.5 + i * 0.1, 0.6 + i * 0.1] }); });
    // Perlas en la junta: de día, nácar; al llegar, brotan una tras otra y dibujan la espiral de luz.
    for (let i = 0; i < 22; i++) { const t = -0.3 - i * 0.056, e = k.eje(t), q = 2.36, p = k.en(t, q, 0.05), r = 0.115 * (0.45 + 0.75 * exp(t * 0.9)); a.con({ c, en: p, s: 0.25, t: [0.3 + i * 0.024, 0.4 + i * 0.024], luz: 0.9 }, () => a.esfera(r, '#fff0c4', { x: p[0], y: p[1], z: p[2], n: 7, m: 5 })); void e; }
    // La boca por dentro: el corredor de tablas, el muro con su puerta de dos hojas y la lámpara.
    const q = k.al(0.24), pisoY = q.y - q.ru * 0.66; en({ x: q.x, y: 0, z: q.z, ry: q.ry }, () => {
      m.pon(new T.CircleGeometry(1, 30), '#f3e6f2', { y: q.y, sx: q.rw * 0.95, sy: q.ru * 0.95 });
      const w = 1.5, alto = 2.12; m.placa(ARCO(w + 0.42, alto + 0.24), 0.12, C.labio, { y: pisoY, z: 0.02, bisel: 0.03, curva: 8 }); a.con({ c, luz: 1, t: [0, 0.01], l: [0.12, 0.4] }, () => a.pon(new T.ShapeGeometry(ARCO(w, alto), 10), '#ffcf7d', { y: pisoY, z: 0.2 }));
      // La hoja, con su ojo de buey: cerrada antes de llegar; al llegar se abre hacia el corredor y sale la luz.
      { const abierta = 1.08; a.con({ c, en: [w / 2, pisoY, 0.25], eje: [0, 1, 0], ang: -abierta, t: [0.08, 0.5] }, () => a.en({ x: w / 2, y: pisoY, z: 0.25, ry: abierta }, () => a.placa(ARCO(w, alto), 0.08, C.puerta, { x: -w / 2, bisel: 0.014, curva: 9 }).esfera(0.085, C.herraje, { x: -w + 0.2, y: alto * 0.42, z: 0.15, n: 9 }).torno([[0.27, -0.03], [0.38, -0.03], [0.38, 0.06], [0.27, 0.05]], C.labio, { x: -w / 2, y: alto * 0.66, z: 0.11, rx: PI / 2, n: 18 }).pon(new T.CircleGeometry(0.28, 18), '#8fe0d8', { x: -w / 2, y: alto * 0.66, z: 0.115 }))); }
      void P;
    });
    const o = B; en({ x: o.p[0], y: 0, z: o.p[2], ry: o.ry }, () => {
      // El piso: tablas lavadas que salen por la boca y terminan en dos gradas de piedra de coral.
      for (let i = 0; i < 8; i++) { const z = 0.75 - i * 0.4, e = k.al(min(1, 1 + z / 3.5)), W = i < 2 ? 2.35 : 2 * e.rw * 0.62; m.caja(W, 0.12, 0.36, i % 2 ? C.madera : C.madera2, { y: pisoY - 0.05, z, x: 0.03 * (i % 3) }); }
      m.bloque(2.5, 0.36, 0.6, '#efe3d3', { y: pisoY - 0.3, z: 1.22, r: 0.14 }).bloque(2.9, 0.3, 0.7, '#e2d3c2', { y: pisoY - 0.52, z: 1.7, r: 0.13 });
      // La lámpara: una boya de vidrio en su malla, colgada del labio.
      const ly = o.p[1] + o.r * 0.42; m.tubo([[0, o.p[1] + o.r * 0.98, 0.3], [0, ly + 0.3, 0.34]], 0.035, MAR.soga2, { n: 5, tramos: 2 }); a.con({ c, luz: 1, t: [0, 0.01], l: [0.02, 0.24] }, () => a.esfera(0.31, '#ffe08e', { y: ly, z: 0.34, n: 14 }));
      for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.325, 0.022, 4, 16), MAR.soga2, { y: ly, z: 0.34, ry: (i * PI) / 3 }); m.cil(0.09, 0.13, 0.12, MAR.soga, { y: ly + 0.32, z: 0.34, n: 8 });
      const w = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(a.m).toArray(); h.push([...w(0, ly, 0.6), 3.4, c, 0.05, '#ffb95e', 0.1], [...w(0, pisoY + 1.1, -0.6), 4.6, c, 0.2, '#ff9d5a', 0]);
    });
    // El balcón, en el hombro de la espiral: un gajo de almeja con su baranda de coral, bajo la segunda ventana.
    { const e = k.eje(-0.415); m.en({ x: e.p[0], y: e.p[1] - 0.62, z: e.p[2] + e.rw * 0.72 }, () => { m.pon(new T.CylinderGeometry(1.02, 0.42, 0.4, 18, 1, false, -PI / 2, PI), C.labio, { y: -0.14 }).pon(new T.CylinderGeometry(1.1, 1.06, 0.12, 20, 1, false, -PI / 2, PI), '#bfe6e2', { y: 0.1 }); for (let i = 0; i <= 6; i++) { const f = -PI / 2 + (i / 6) * PI, x = sin(f) * 0.98, z = cos(f) * 0.98; m.cil(0.045, 0.06, 0.5, MAR.coral, { x, y: 0.4, z, n: 6 }).esfera(0.075, MAR.cal, { x, y: 0.68, z, n: 7 }); } m.tubo(Array.from({ length: 9 }, (_, i) => { const f = -PI / 2 + (i / 8) * PI; return [sin(f) * 0.98, 0.6, cos(f) * 0.98]; }), 0.05, MAR.coral, { n: 6, tramos: 14 }); }); }
    // La chimenea: un caracolito de torre, plantado en lo más alto y un poco de lado.
    { const e = k.en(-0.43, 0, -0.1); m.en({ x: e[0] - 0.1, y: e[1] - 0.12, z: e[2] - 0.1, rz: 0.14 }, () => { m.torno([[0.3, -0.2], [0.44, 0.05], [0.36, 0.24], [0.3, 0.32]], C.labio, { n: 14 }); m.esfera(0.3, C.honda, { y: 0.32, n: 10 }); m.en({ y: 0.2 }, () => caracol(m, { R: 0.44, H: 1.35, boca: false, n: 7, porVuelta: 10, C: [C.cal, C.veta, C.honda] })); }); }
  });
  // Lo que la sienta en la arena: el montón que la abraza por detrás y por abajo, piedras de coral, y al frente un patio con su orilla de conchas.
  const az = semilla(77), S = (x, z) => suelo(x, z), arena = ['#e9cf9c', '#f4e0b6'];
  m.pon(...manta(3, 40, (i, j) => { const f = (j / 40) * ARO, q = [0.5, 0.86, 1.06, 1.2][i], x = -2.3 + sin(f) * 4.1 * q, z = -0.25 + cos(f) * 2.35 * q, y = [0.62, 0.42, 0.12, -0.2][i] + 0.1 * sin(f * 5) - 0.75 * paso(-0.4, 0.7, x) * (i < 3 ? 1 : 0); return [x, max(S(x, z), i > 2 ? -9 : -0.4) + y - (i ? 0 : 0.2), z, i < 2 ? arena[1] : arena[0]]; }));
  for (const [x, z, r, q] of [[-5.9, 1, 0.66, 0], [-5.2, 1.95, 0.46, 1], [-3.2, 2.6, 0.38, 2], [-0.7, 2.5, 0.32, 0], [5.5, -0.6, 0.58, 1], [-6.2, -0.6, 0.52, 2], [2.8, -2.4, 0.62, 0]]) m.pon(new T.IcosahedronGeometry(r, 1), ['#efe0cf', '#e6d3c0', '#f6ebdc'][q], { x, y: S(x, z) + r * 0.3, z, sy: 0.72, ry: x, rz: 0.2 });
  // Una mata de coral lila y un abanico chico, a cada lado: lo que el mar dejó pegado.
  m.en({ x: -4.25, y: S(-4.25, 2.4) - 0.12, z: 2.4, ry: 0.5 }, () => mataDeCoral(m)); m.en({ x: 6.1, y: S(6.1, 0.5) + 0.02, z: 0.5, ry: -0.6, rx: -0.5 }, () => valva(m, { alto: 0.85, rayos: 9, n: 2, filas: 5, C: [MAR.poza, MAR.cal, MAR.cal, MAR.rosa] }));
  // El patio, delante de la boca.
  const px = 3.5, pz = 4.9, L = 26; for (let i = 0; i < L; i++) { const f = (i / L) * ARO, x = px + sin(f) * 2.7, z = pz + cos(f) * 1.75; if (z < 3.5 || abs(f - 0.62) < 0.34) continue; const y = S(x, z); if (i % 3) m.esfera(1, i % 2 ? '#ffffff' : '#cfeae6', { x, y: y + 0.08, z, ry: f, sx: 0.3 + az() * 0.08, sy: 0.17, sz: 0.2, n: 8, m: 5 }); else m.en({ x, y: y + 0.02, z, ry: f, rx: -0.9 }, () => valva(m, { alto: 0.42, rayos: 7, n: 2, filas: 4, orejas: false, C: [MAR.poza, MAR.cal, MAR.cal, MAR.rosa] })); }
  for (let i = 0; i < 9; i++) { const x = px - 1.6 + az() * 3.2, z = pz - 0.7 + az() * 1.6; vidriecito(m, 0.1, ['#7fded2', '#9fd3f0', '#b9efb0'][i % 3], { x, y: S(x, z) + 0.03, z, ry: az() * 6 }); }
}
/** La casita del arrecife a juego: el mismo nautilo, chico, sin balcón ni corredor: una puerta en la boca y dos ventanas. `C`: sus colores. */
export function casita(m, v, { C = NACAR, s = 1 } = {}) {
  m.en({ s: 0.74 * s, x: -0.5, y: -0.18 }, () => v.en({ s: 0.74 * s, x: -0.5, y: -0.18 }, () => {
    const k = nautilo(m, { C, n: 12, porVuelta: 28, vueltas: 2.2, vetas: 5.6, hondo: 1.4, raya: 0.26 }), q = k.al(0.6);
    m.en({ x: q.x, y: 0, z: q.z, ry: q.ry }, () => { m.pon(new T.CircleGeometry(1, 20), '#f3e6f2', { y: q.y, sx: q.rw * 0.94, sy: q.ru * 0.94 }).placa(ARCO(2.1, 2.5), 0.1, C.labio, { y: q.y - q.ru * 0.74, z: 0.02, curva: 6 }).placa(ARCO(1.7, 2.25), 0.12, C.puerta, { y: q.y - q.ru * 0.74, z: 0.06, curva: 6 }).esfera(0.11, C.herraje, { x: 0.5, y: q.y - 0.5, z: 0.24, n: 7 }).bloque(2.1, 0.9, 2.1, '#efe3d3', { y: q.y - q.ru * 0.74 - 0.42, z: 1.1, r: 0.16 }); }); // el piso, que sale por la boca como un escalón
    for (const [t, r] of [[-0.22, 0.44], [-0.5, 0.36]]) for (const l of [1, -1]) { const e = k.eje(t), o = { x: e.p[0], y: e.p[1], z: e.p[2] + l * e.rw * 0.985, ry: l > 0 ? 0 : PI }; m.en(o, () => m.torno([[r * 1.4, -0.08], [r * 1.36, 0.14], [r * 0.98, 0.1]], C.labio, { rx: PI / 2, n: 14 })); v.en(o, () => v.pon(new T.CircleGeometry(r * 1.02, 14), '#ffd98a', { z: 0.05 })); }
  }));
}
void hypot; void flotador; void Modelo;
