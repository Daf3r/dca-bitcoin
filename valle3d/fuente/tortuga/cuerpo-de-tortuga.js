// (841, 845) Con qué se arma una tortuga: el lomo con sus placas, el peto, la cabeza, el cuello, las aletas y la colita, todo en una sola malla. `cuerpoDe(E)` la hace con las medidas y los colores que le den: de aquí salen la cría de la
// montaña (cria-forma.js) y las cuatro que anidan (anidan-especies.js). Va en metros, mira hacia +z y el agua le llega a y = 0. Cómo se pinta y se mueve, en cria-piel.js.
import * as T from 'three';
import { boca, raya } from './boca.js';
import { cabezaDe } from './cabeza-forma.js';
import { cose2, Cuerpo, placaDePiel, tinte } from './cuerpo.js';
import { cuenca, hunde, ojo } from './parpados.js';
import { alDerecho, ARO, cose, manta } from './pellejo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { abs, atan2, cos, floor, hypot, max, min, PI, sign, sin, sqrt } = Math, V = (...a) => new T.Vector3(...a);
/** Cuánto se ha ido hacia atrás el eje de una aleta a `t` de su largo. En el sombreador, igual. */
const curva = (atras, t) => atras * t * t;

/**
 * `E`, su especie: `S`, medio largo del lomo, y `H`, lo que sube; `forma`, su orilla y sus placas (tortugas-de-orilla.js: lomoDe); `CAREY`, `PIEL`, `PANZA`…, los colores; `CAB`, dónde va la cabeza, y `ANILLOS`, su forma; `OJO` y `SONRISA`, los ojos y la boca;
 * `frente`, las placas de la frente; `cuello`, por dónde va, y `gordo`, su grueso; `ALETAS`, las cuatro; `fino`, con todos los cortes. `suLomo(c, borde)`: el lomo, si no es de placas.
 */
export function cuerpoDe(E) {
  const { S, H, CAREY, PIEL, PANZA, HONDO, CREMA, CAB, OJO, SONRISA, ALETAS, MARGEN = 22 } = E, { PLACAS, alcance, caparazon, lomoEn, normalDelLomo, borde: orilla, ancho, largo } = E.forma;
  // ── El lomo ──
  function lomo(c) {
    const FILAS = 8, COLS = 44, m = new Modelo(); m.fino = m.liso = true; const P = caparazon(m, CAREY, { filas: FILAS, cols: COLS, H, n: E.rayos ?? 22, V: MARGEN, anillos: E.anillos }), g = m.geometria(), q = g.attributes.position, de = g.attributes.normal, piel = [], quilla = new Set(), joroba = (FILAS + 1) * (COLS + 1), filo = P.length - MARGEN * 20;
    for (const [i, [x, z, k]] of P.entries()) {
      if (i < joroba) { q.setXYZ(i, q.getX(i) * 0.994, q.getY(i) + 0.004, q.getZ(i) * 0.994); piel.push([0, 0, -3]); } // la joroba de abajo solo asoma en las juntas
      else if (i < filo) {
        const [px, pz] = PLACAS[k], a = atan2(x - px, z - pz), r = hypot(x - px, z - pz) / max(0.01, alcance(k, a)[0]), n = normalDelLomo(x, z, H), alza = E.quilla * (px === 0 ? 0.024 : 0.012) * paso(1, 0.1, r) * paso(0.16, 0, abs(x - px * 1.02)) + (E.teja ?? 0) * r * paso(0.3, 1, -cos(a));
        // `teja`: en la carey, la orilla de atrás de cada placa monta sobre la que sigue.
        // La quilla: las recién nacidas llevan un filito por el centro y uno a cada lado, que se les borra al crecer.
        q.setXYZ(i, q.getX(i) + n.x * alza, q.getY(i) + n.y * alza, q.getZ(i) + n.z * alza); if (alza > 0.002) quilla.add(i); piel.push([k * 10 + sin(a) * r, cos(a) * r, -1]);
      } else {
        // `pico`: los dientes de atrás de la carey, inclinados hacia la cola.
        // Las placas del borde llegan hasta las del lomo: atrás, donde el caparazón hace punta, quedaba un hueco.
        const j = i - filo, u = floor((j % 20) / 5) / 3, r = 0.9 + 0.095 * u, bx = x / r, bz = z / r, r1 = mezcla(0.9 / hypot(bx / ancho, bz / largo), 0.997, u), alza = u > 0 && u < 1 && j % 5 > 0 && j % 5 < 4 ? 1 : 0, [X, Y, Z] = lomoEn(bx * r1, bz * r1, H), pico = (E.sierra ?? 0) * u * [0, 0.45, 0.9, 1, 0.15][floor(j / 20) < MARGEN / 2 ? j % 5 : 4 - (j % 5)] * paso(0.35, -0.55, bz); q.setXYZ(i, X * (1 + 0.024 * alza + pico), Y + (alza ? 0.022 : 0.004) - pico * 0.12, Z * (1 + 0.024 * alza + pico)); quilla.add(i);
        piel.push([(20 + floor(j / 20)) * 10 + ((j % 5) / 4 - 0.5) * 1.8, (floor((j % 20) / 5) / 3) * 1.8 - 0.9, -2]);
      }
    }
    // El canto, por debajo de las placas del borde, va color miel y se aclara hacia el peto.
    const col = g.attributes.color.array.slice(), K = new T.Color(); for (let i = P.length; i < P.length + 4 * (COLS + 1); i++) K.set(tinte(E.canto[0], E.canto[1], [0, 0.3, 1, 1][floor((i - P.length) / (COLS + 1))])).toArray(col, i * 3);
    const antes = de.array.slice(); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (!quilla.has(i)) N.setXYZ(i, antes[i * 3], antes[i * 3 + 1], antes[i * 3 + 2]); }
    c.en({ s: S }, () => c.pon(g, col, { piel: (i) => piel[i] ?? [0, 0, -3] }));
  }
  /** La orilla de abajo del lomo, a la vuelta: [x, z]. */
  const borde = (a, r = 1) => orilla(a).map((v) => v * S * r);
  /** El cuerpo que lleva debajo: la piel de los lados y el peto, abombado, con sus placas crema. */
  function panza(c) {
    const N = 52, tramo = (F, peto) => {
      const uv = [], g = manta(F.length, N, (i, j) => { const [x, z] = borde((i / N) * ARO, F[j][0]), y = F[j][1]; uv.push(peto ? [x, z, -4] : [(i / N) * ARO * 3.4, y, paso(0, 0.42, y)]); // abajo, donde asoma entre el caparazón y la arena, las escamas salían cortadas, como dientes
      return [x, y, z, peto ? PANZA : tinte(PIEL[1], PANZA, paso(0.2, -0.3, y))]; }), P = g[0].attributes.position.array;
      alDerecho(g[0], (i) => ({ x: P[i * 3], y: P[i * 3 + 1] - 0.4, z: P[i * 3 + 2] })); cose2(g[0], F.length, N); c.pon(...g, { piel: (i) => uv[i] });
    };
    tramo([[1.0, 0.46], [0.97, 0.1], [0.95, -0.3]], false); tramo([[0.955, -0.26], [0.95, -0.42], [0.86, -0.74], [0.7, -0.98], [0.45, -1.12], [0.2, -1.17], [0.001, -1.18]], true);
  }

  // ── La cabeza ── En las medidas de la mamá, y luego a su tamaño.
  const { anillo, enCara, anilloEn, dentro } = cabezaDe(E.ANILLOS), CUENCA = cuenca(OJO, dentro);
  const enSuSitio = new T.Matrix4().compose(V(CAB.x, CAB.y, CAB.z), new T.Quaternion().setFromEuler(new T.Euler(CAB.rx, 0, 0, 'YXZ')), V(CAB.s, CAB.s, CAB.s));
  /** De cada ojo, su centro, el eje de su párpado y hacia dónde mira, para quien los cierra. */
  const OJOS = [-1, 1].map((l) => ({ c: V(OJO.x * l, OJO.y, OJO.z).applyMatrix4(enSuSitio).toArray(), eje: V(CUENCA.X.x, CUENCA.X.y * l, CUENCA.X.z * l).transformDirection(enSuSitio).toArray(), ve: V(CUENCA.Z.x * l, CUENCA.Z.y, CUENCA.Z.z).transformDirection(enSuSitio).toArray() }));
  /** Su boca, para quien la pinta y la abre. */
  const BOCA = boca(SONRISA, 'uBoca', enSuSitio.clone().invert().toArray());
  /** Celeste arriba, crema abajo, el pico apenas miel y dos rubores. `s`, de -1 abajo a 1 arriba; `t`, la vuelta. */
  function pielDeCara(x, y, z, s, t) {
    const abajo = paso(-0.16, -0.46, s + 0.02 * z), pico = paso(3.5, 2.4, hypot(x * 0.62, (y + 1.5) * 1.0)) * paso(3.9, 5.0, z) * (1 - abajo), rubor = E.rubor[1] * paso(1.9, 0.5, hypot(abs(x) - 5.6, (y + 1.9) * 1.2, z - 3.7));
    return { piel: [(z + 30) * 0.35, t * 2.2, (1 - abajo) * (1 - paso(0, 0.45, pico)) * (1 - rubor) * paso(5.6, 3.6, z)], color: tinte(tinte(tinte(tinte(PIEL[1], PIEL[2], s), PANZA, abajo), E.pico, pico), E.rubor[0], rubor) };
  }
  const pielEn = (l) => (p) => { const [cy, , w, a, b] = anilloEn(p.z), s0 = (p.y - cy) / (p.y > cy ? a : b), c0 = (p.x * l) / w; let t = atan2(s0, c0); if (t < -PI / 2) t += ARO; return pielDeCara(p.x * l, p.y, p.z, sin(t), t); };
  function cabeza(c) {
    const N = E.fino ? 30 : 22, Q = E.fino ? 52 : 40, uv = [];
    const g = manta(Q + 1, N, (i, j) => { const [cy, z, w, a, b] = anillo(i / N), t = (j / Q) * ARO - PI / 2, x = cos(t) * w, s = sin(t), y = cy + s * (s > 0 ? a : b), k = pielDeCara(x, y, z, s, t), p = hunde(CUENCA, V(abs(x), y, z)); uv.push(k.piel); return [sign(x) * p.x, p.y, p.z, k.color]; });
    const P = g[0].attributes.position.array; alDerecho(g[0], (i) => ({ x: P[i * 3], y: P[i * 3 + 1] - 0.4, z: 0 })); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] });
    for (const l of [-1, 1]) {
      ojo(CUENCA, l, (...q) => c.pon(...q), pielEn(l));
      const { p, n } = enCara(0.72 * l, -0.5); c.en({ x: p.x, y: p.y, z: p.z }, () => { const e = new T.SphereGeometry(0.21, 10, 7); e.scale(0.85, 1.1, 0.5); e.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n)); c.pon(e, E.nariz); });
    }
    // La sonrisa, más corta y más redonda que la de su mamá.
    { const M = 44, F = 5, C = ['#7a5f74', '#43304f', '#574360', '#fffaf0', '#ffeecb'], L = Array.from({ length: M + 1 }, (_, i) => { const k = (i / M) * 2 - 1; return [k, SONRISA.W * k, raya(SONRISA, k)]; });
      const g = manta(F, M, (i, f) => { const [k, x, y] = L[i], a = L[max(0, i - 1)], b = L[min(M, i + 1)], h = hypot(b[1] - a[1], b[2] - a[2]), nx = -(b[2] - a[2]) / h, ny = (b[1] - a[1]) / h, fino = max(0, 1 - abs(k) ** 2.4) ** 0.8, d = [0.19, 0.06, -0.14, -0.17, -0.55][f] * fino + (f < 3 ? 0.02 * (1 - f) * min(1, fino * 4) : 0), { p, n } = enCara(x + nx * d, y + ny * d); p.addScaledVector(n, mezcla(f > 3 ? 0.03 : 0.09, 0, paso(0.9, 1, abs(k)))); // las puntas mueren en la mejilla
        return [p.x, p.y, p.z, C[f]]; });
      alDerecho(g[0], { x: 0, y: 0, z: 1 }); c.pon(...g, { cierra: (i) => (i % F < 3 ? 1 : 2) }); }
    // Las placas de la frente: las recién nacidas ya las traen, grandes y blandas.
    const T0 = Array.from({ length: 201 }, (_, i) => anillo(i / 200)[1]), arriba = (z, a) => { let t = 0; for (let i = 0; i < 200; i++) if (abs(T0[i] - z) < abs(T0[floor(t * 200)] - z)) t = i / 200; const en = (t0, a0) => { const [cy, Z, w, u] = anillo(t0); return V(sin(a0) * w, cy + cos(a0) * u, Z); }, d = en(t + 0.01, a).sub(en(t - 0.01, a)).normalize(), e = en(t, a + 0.02).sub(en(t, a - 0.02)).normalize(), n = V().crossVectors(d, e).normalize(); if (n.y < 0) n.negate(); return new T.Matrix4().makeBasis(d, n, V().crossVectors(d, n)).setPosition(en(t, a)); };
    for (const [z, a, A, B, k] of E.frente) placaDePiel(c, arriba(z, a), A, B, E.escudos[k ? 0 : 1], E.escudos[2], { alto: 0.15, cae: 0.074, Q: E.fino ? 24 : 12 });
  }
  /** El cuello: sale de adentro, entre el lomo y el peto. La garganta baja de lleno ya pasada la orilla del peto; si no, se le encima al pecho. */
  function cuello(c) {
    const K = new T.CatmullRomCurve3(E.cuello.map((p) => V(...p))), N = E.fino ? 26 : 16, Q = E.fino ? 30 : 22, uv = [];
    const g = manta(Q + 1, N, (i, j) => { const t = i / N, q = K.getPoint(t), d = K.getTangent(t), n = V(0, d.z, -d.y).normalize(), a = (j / Q) * ARO - PI / 2, s = sin(a), surco = (1 - abs(sin(t * 15 + 0.4 * sin(a * 2)))) ** 1.7 * paso(0.2, 0.45, t), r = mezcla(E.gordo[0], E.gordo[1], t) * (1 - 0.1 * surco) * (1 - 0.34 * paso(0.72, 1, t)), b = paso(-0.15, -0.55, s); q.addScaledVector(n, s * r * 0.86 * (s < 0 ? mezcla(0.3, 1.06, paso(0.34, 0.6, t)) : 1)); q.x += cos(a) * r; uv.push([t * 4 + 40, a * 1.5, (1 + 0.6 * paso(0.3, 0.8, t)) * (1 - b)]); return [q.x, q.y, q.z, tinte(tinte(tinte(PIEL[0], PIEL[1], t), PANZA, b), b > 0.5 ? E.pliegue : HONDO, surco * 0.5)]; });
    const P = g[0].attributes.position.array; alDerecho(g[0], (i) => { const q = K.getPoint(floor(i / (Q + 1)) / N); return { x: P[i * 3] - q.x, y: P[i * 3 + 1] - q.y, z: 0 }; }); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] });
  }

  // ── Las aletas ── Salen hacia un lado, planas; el sombreador las dobla desde el hombro.
  function aleta(c, { hombro, L, W, atras, de, nace = 0 }, l, { placas = 7, N = 26, Q = 20, punta = 1 } = {}) {
    // El hombro: gordito donde sale del cuerpo; si no, de espaldas la aleta parecía una tabla pegada al peto.
    // `nace`: hasta qué parte de su largo la raíz va redonda, como un muslo que sale del cuerpo. En la baule, que es angosta por delante y por detrás, la raíz asomaba con el canto recto.
    const redonda = (t) => (nace ? sqrt(1 - (1 - tope(t / nace)) ** 2 * 0.998) : 1), hombro3 = de === 3 ? 0.36 : 0.16, X = (t) => L * t * (1 - 0.1 * t), ancho = (t) => W * (0.62 + 0.62 * sin(PI * min(1, 0.1 + t * 0.62)) - 0.34 * t ** 3 + hombro3 * 0.9 * paso(0.36, 0.05, t)) * sqrt(tope(t / 0.02 + 0.3) * tope((1 - t) / 0.13 + 0.0005)) * redonda(t), grueso = (t) => mezcla(0.36, 0.1, t ** 0.7) * paso(1.02, 0.8, t) + 0.02 + (hombro3 + nace * 0.9) * paso(0.36, 0.05, t) * redonda(t), pon = (x, y, z) => [hombro[0] * l + x * l, hombro[1] + y, hombro[2] + z], quien = de + (l > 0 ? 0 : 2), uv = [];
    const pasoDe = (u) => (nace && u < 0.3 ? nace * (1 - cos((u / 0.3) * PI * 0.5)) : nace ? nace + (1 - nace) * (1 - (1 - (u - 0.3) / 0.7) ** punta) : punta > 1 ? 1 - (1 - u) ** punta : u);
    const g = manta(Q + 1, N, (i, j) => {
      const t = pasoDe(i / N), a = (j / Q) * ARO, u = cos(a), v = sin(a), w = ancho(t), z = -curva(atras, t) + u * w, y = v * grueso(t) * (0.75 + 0.35 * u); uv.push([t * L, u * w, 1, quien + min(0.998, t)]);
      // Arriba, celeste; abajo, más clara; el filo de atrás y la punta, crema: así nacen.
      const filo = max(paso(-0.72, -0.93, u), paso(0.9, 0.985, t)); return [...pon(X(t), y, z), tinte(tinte(v > 0 ? tinte(PIEL[0], PIEL[1], v * 0.7) : tinte(PIEL[1], E.enves, -v * 1.1), HONDO, 0.35 * paso(0.7, 0.98, u)), CREMA, filo)];
    });
    const P = g[0].attributes.position.array; alDerecho(g[0], (i) => { const t = floor(i / (Q + 1)) / N; return { x: 0, y: P[i * 3 + 1] - hombro[1], z: (P[i * 3 + 2] - hombro[2] + curva(atras, t)) * 0.2 }; }); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] });
    // Las placas del canto de adelante, de mayor a menor, por las dos caras.
    for (const s of [1, -1]) for (let i = 0; i < placas; i++) {
      const t = 0.13 + (i / placas) * 0.78, w = ancho(t), k = w * 0.27, u = 0.52, v = sqrt(1 - u * u), e = 0.02, q = V(...pon(X(t), s * (v * grueso(t) * (0.75 + 0.35 * u) + 0.0), -curva(atras, t) + u * w)), d = V((X(t + e) - X(t - e)) * l, 0, -curva(atras, t + e) + curva(atras, t - e)).normalize(), n = V(0, s, 0.12 * s).normalize(); d.addScaledVector(n, -d.dot(n)).normalize();
      const p = new Cuerpo(); placaDePiel(p, new T.Matrix4().makeBasis(d, n, V().crossVectors(d, n)).setPosition(q), k * 1.18, k, i % 3 === 1 ? E.tira[0] : HONDO, i % 3 === 1 ? E.tira[1] : E.tira[2], { alto: 0.02, giro: i * 0.4, cae: 0.42, Q: E.fino ? 24 : 12 });
      for (const o of p.g) { const a = o.attributes.cuero.array; for (let j = 3; j < a.length; j += 4) a[j] = quien + t; c.g.push(o); }
    }
  }
  // `cola`: de dónde sale y qué tan gruesa. En la baule, que acaba en punta, la raíz gruesa asomaba por los lados.
  const colita = (c) => { const [z0, y0, gorda] = E.cola ?? [-3.5, 0, 0.42], K = new T.CatmullRomCurve3([V(0, y0, z0), V(0, y0 * 0.7 - 0.08, mezcla(z0, -4.9, 0.5)), V(0, -0.24, -4.9)]), N = 8, Q = 12, uv = [], g = manta(Q + 1, N, (i, j) => { const t = i / N, q = K.getPoint(t), a = (j / Q) * ARO, r = mezcla(gorda, 0.05, t) * (i === N ? 0.1 : 1); uv.push([t * 2, a * 0.4, 1, 11 + t * 0.99]); return [q.x + cos(a) * r, q.y + sin(a) * r, q.z, PIEL[0]]; }); alDerecho(g[0], (i) => ({ x: cos(((i % (Q + 1)) / Q) * ARO), y: sin(((i % (Q + 1)) / Q) * ARO), z: 0 })); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] }); };

  /** Toda ella, en una sola malla. Obedece a la cabeza (de 1 a 2) lo que va del cuello para adelante. */
  function arma(material) {
    const [de, a] = E.nuca, deCuello = (_x, _y, z) => (z > de ? 1 + paso(de, a, z) : 0), c = new Cuerpo(deCuello);
    c.peso = () => 0; if (E.suLomo) E.suLomo(c, orilla); else lomo(c); panza(c);
    c.peso = deCuello; cuello(c);
    c.peso = () => 2; c.en(CAB, () => cabeza(c));
    const [n1, n2] = E.fino ? [{}, { placas: 3, N: 14, Q: 16 }] : [{ placas: E.tiras ?? 6, N: 20, Q: 14, punta: 1.6 }, { placas: E.tiras === 0 ? 0 : 2, N: 11, Q: 12, punta: 1.6 }];
    for (const l of [1, -1]) { aleta(c, ALETAS.frente, l, n1); aleta(c, ALETAS.timon, l, n2); }
    colita(c);
    return c.malla(material);
  }
  return { arma, OJOS, BOCA, ALETAS, nuca: E.nuca };
}
