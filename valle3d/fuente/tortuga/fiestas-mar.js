// (837) Lo que la tortuga se pone en las fiestas grandes. Va en su propio archivo (aparte.js) y se baja con el valle ya pintado, el día que hay fiesta. Quién lo pide y cuándo entra: engalana.js.
import { halos } from './camino.js';
import { anoNuevo, meta } from './fiestas-luz.js';
import { calla, difuntos, santa } from './fiestas-velas.js';
import { afuera, altura, ARO, banderin, boya, cae, con, CREMA, cuerda, flor, MAR, manta, mezcla, Modelo, nace, normalDe, ORO, papelPicado, paso, placas, porElAla, porElFilo, porElSendero, PUNTA, ROJO, T, TONOS, VERDEO } from './fiestas-util.js';
import { lancha } from './lanchas.js';
import { mate } from './materiales.js';
import { destellos, estrella, luces, oroVivo } from './navidad.js';
import { valva } from './piezas-mar.js';
import { FORMA } from './forma.js';
import { camino } from './terreno.js';
import { semilla } from './util.js';

const { cos, floor, hypot, PI, round, sin } = Math;

// ── Navidad ──
/** El collar de rama verde. Va en el cuello, detrás de la cara: no toca la cabeza ni las aletas. Abierto por abajo, que ahí está la barbilla. */
const CUELLO = { x: 6.7, y: 13.6, z: 28.2, ry: -0.16, rx: -0.16 }, R = 10.3, ABRE = 2.36;
function collar(m, lu) {
  const az = semilla(12), pt = (a, r = R) => [sin(a) * r, cos(a) * r * 0.95, 0.5 * cos(a)], B = [ROJO, ORO, CREMA, '#25a79c', '#f0705a'], trae = (a) => new T.Vector3(...pt(a)).applyMatrix4(m.m).toArray();
  // Se va tendiendo desde la nuca hacia los dos lados.
  const llega = (a) => 0.06 + (0.55 * Math.abs(a)) / ABRE, N = 38;
  cae(m, (x, _y, _z) => llega((Math.abs(x - 6.7) / R) * 1.4), () => m.tubo(Array.from({ length: 25 }, (_, i) => pt(mezcla(-ABRE, ABRE, i / 24))), 0.95, VERDEO, { n: 7, tramos: 44 }));
  for (let i = 0; i < N; i++) {
    const a0 = mezcla(-ABRE, ABRE, (i + 0.5) / N);
    nace(m, trae(a0), llega(a0), () => {
      for (let q = 0; q < 5; q++) {
        const a = mezcla(-ABRE, ABRE, (i + az() * 0.7) / N), b = q * 1.257 + i * 0.7, [x, y, z] = pt(a, R + cos(b) * 0.75), L = 1.75 + az() * 0.7;
        m.en({ x, y, z: z + sin(b) * 0.7, rz: -a - 0.5 - cos(b) * 0.9 }, () => m.en({ rx: sin(b) * 0.9 }, () => m.pon(new T.ConeGeometry(0.55, L, 5), [['#2a7a53', '#358a5c', '#4a9d68'][q % 3], i % 3 ? '#79c78d' : '#a5dba4'], { y: L * 0.42, de: 'hoja' })));
      }
    });
  }
  for (let i = 0; i < 13; i++) {
    const a = mezcla(-ABRE * 0.97, ABRE * 0.97, i / 12), [x, y, z] = pt(a);
    nace(m, trae(a), llega(a) + 0.12, () => {
      if (i === 9) m.en({ x, y, z: z + 1.5, rz: 0.12, s: 1.75 }, () => mono(m));
      else if (i % 3 === 1) m.en({ x, y, z: z + 1.1, rz: -a }, () => valva(m, { alto: 2.3, rayos: 7, filas: 4, n: 2, orejas: false, C: [i % 2 ? MAR.coral : MAR.rosa2, CREMA, CREMA, MAR.rosa] }));
      else boya(m, x, y, z + 1.2, i % 2 ? 1.05 : 0.92, B[i % 5], i % 5 === 2 ? ROJO : CREMA, 12);
    });
  }
  for (let i = 0; i < 26; i++) { const a = mezcla(-ABRE, ABRE, (i + 0.5) / 26), b = az() * 6, v = new T.Vector3(...pt(a, R + cos(b) * 0.8)); v.z += 1.5 + 0.3 * sin(b); v.applyMatrix4(m.m); lu.push([v.x, v.y, v.z, 0.32, i % 2 ? '#fff0c0' : '#ffd35a', 5]); }
}
/** Un moño de vela de lancha: dos lazadas huecas, el nudo y las dos puntas. */
const mono = (m) => m.es('tela', () => {
  for (const s of [-1, 1]) {
    const lazada = (canto, hondo, c) => m.pon(...manta(4, 8, (i, j) => { const u = i / 4, v = j / 8; return [s * (0.2 + 1.5 * sin(PI * v * 0.5)), (u - 0.5) * (0.5 + 1.1 * sin(PI * Math.min(1, v * 0.62))), 0.5 * sin(PI * v) + canto * cos(u * PI) - hondo, i % 4 === 0 ? c[1] : c[0]]; }, hondo ? s < 0 : s > 0));
    lazada(0.12, 0, [ROJO, ORO]);
    lazada(0.06, 0.1, ['#a8262a', '#a8262a']);
    m.bloque(0.62, 2.1, 0.12, ROJO, { x: s * 0.62, y: -1.35, z: 0.1, rz: s * 0.28, r: 0.05 }).bloque(0.64, 0.14, 0.14, ORO, { x: s * 0.86, y: -2.2, z: 0.1, rz: s * 0.28, r: 0.04 });
  }
  m.esfera(0.42, '#c42f28', { z: 0.32, n: 10 });
});
/** Una perla cada tanto por el filo de cada placa, el collar de rama verde y, en la punta de la aleta en alto, la estrella. */
function navidad(m, lu, x) {
  placas(-6).forEach((p, q) => porElFilo(p, 1.32, (a, b, c, i) => lu.push([a, b, c, i % 4 === 0 ? 0.34 : 0.25, i % 4 === 0 ? ['#ff6a5a', '#5fe0cc', '#ffc53a', '#ff9ad0'][(i / 4 + q) % 4] : '#fff0c0', 4.6])));
  porElAla(1.5, (a, b, c, i) => lu.push([a, b - 0.45, c, i % 2 ? 0.3 : 0.42, i % 2 ? '#fff0c0' : '#7fe6d2', 4.2]));
  m.en(CUELLO, () => collar(m, lu));
  x.estrella = [PUNTA[0] + 0.1, PUNTA[1] + 1.55, PUNTA[2] + 0.35];
  // Va encajada en su casquillo, con las dos puntas de abajo apoyadas en la aleta.
  estrella(x.oro, 2.2, 0.95, 0.6);
  x.oro.torno([[1.05, -2.35], [0.98, -1.75], [0.5, -1.2], [0.3, -0.4]], '#ffb938', { z: -0.25, n: 12 });
}

// ── Pascua: el arrecife amanece florecido de blanco ──
const libre = (x, z, r) => !camino.some((q) => hypot(q.p.x - x, q.p.z - z) < r);
function pascua(_m, _lu, x) {
  const L = [], az = semilla(41), C = ['#ffffff', '#fff4dc', '#ffffff', '#ffe08a', '#fbe3f0'];
  // Se camina la ladera de adelante y se siembra donde hay canto, más apretado en las repisas.
  for (let i = 0; i < 14000 && L.length < 760; i++) {
    const a = mezcla(-34, 40, az()), c = mezcla(-14, 14, az()), b = altura(a, c);
    if (b < 31.5 || b > 57 || (((b - 31.6) / 3.9) % 1 < 0.62 && az() > 0.1) || !libre(a, c, 1.7)) continue;
    const N = normalDe(a, c);
    N.z += 0.55;
    N.normalize();
    L.push([a + N.x * 0.1, b + N.y * 0.12, c + N.z * 0.1, N, 0.8 + az() * 0.72, C[floor(az() * 5)], 0.25 + 0.6 * ((b - 31) / 27)]);
  }
  placas(0).forEach((p) => porElFilo(p, 1.25, (a, b, c, i, N) => L.push([a, b, c, N.clone().lerp(new T.Vector3(0, 0.3, 1), 0.35).normalize(), i % 3 ? 0.72 : 1.05, i % 3 === 1 ? '#ffe08a' : '#ffffff', (0.3 * b) / 31])));
  x.flores = L;
}

// ── Agosto: ella sostiene la cuerda ──
/** Una lancha de fiesta en la bahía: su palo, su arco de banderines y luces. */
function lanchaDeFiesta(m, lu, [x, z, ry], s, k) {
  const en = [x, 0, z];
  nace(m, en, 0.12 + 0.12 * k, () => con(m, 7, () => m.en({ x, z, ry, s }, () => {
    m.en({ y: 0.45 }, () => lancha(m, { L: 2.6, A: 0.95, H: 0.85, C: [TONOS[k % 8], CREMA, TONOS[(k + 3) % 8]], lados: 18 }));
    m.cil(0.06, 0.08, 4.35, MAR.tronco2, { y: 1.825, n: 5 });
    boya(m, 0, 4.1, 0, 0.2, ROJO);
    for (const l of [-1, 1]) cuerda(m, [0, 3.95, 0], [l * 2.7, 0.95, 0], 0.18, 0.62, (a, b, c, i) => banderin(m, a, b, c, l * 0.66, 0, 0.5, 0.66, TONOS[(i * 2 + k) % 8]), { r: 0.025, tramos: 6 });
    for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, p = new T.Vector3(l * 2.7 * u, mezcla(3.95, 0.95, u) - 0.7 * u * (1 - u), 0.12).applyMatrix4(m.m); lu.push([p.x, p.y, p.z, 0.16 * s, i % 2 ? '#ffe2a0' : TONOS[(i + k) % 8], 5]); }
  })));
}
/** Dónde se amarra: tres anillos cerca de la punta de la aleta en alto y, del lado del arrecife, el nudo. La forma es la de tortuga.js: `aleta`. */
const AMARRE = (() => {
  const A = FORMA.suyo.ALETAS[1], K = new T.CatmullRomCurve3(A.map(([x, z, y, r]) => new T.Vector3(x, y - r * 0.4, z))), NA = new T.Vector3(-0.1, 0.55, 0.84).normalize();
  const L = [0.05, 0.058, 0.066].map((t) => { const q = K.getPoint(t), d = K.getTangent(t), l = new T.Vector3().crossVectors(d, NA).normalize(), n = new T.Vector3().crossVectors(l, d).normalize(), k = paso(0, 1, t * 5); return [q.toArray(), l.toArray(), n.toArray(), mezcla(A[0][3], A[1][3], k)]; }), [q, l, , w] = L[1], s = l[0] > 0 ? -1 : 1;
  return [L, q.map((v, k) => v + l[k] * s * (w * 1.02 + 0.2))];
})();
function agosto(m, lu) {
  const puestas = new Set(), asta = (x, z, h) => {
    const y = altura(x, z);
    if (!puestas.has(x)) { puestas.add(x); nace(m, [x, y, z], 0, () => { m.es('palo', () => m.tubo([[x, y - 0.6, z], [x + 0.05, y + h * 0.5, z], [x, y + h, z]], (u) => 0.2 - 0.08 * u, MAR.tronco, { n: 7, tramos: 5 })); boya(m, x, y + h + 0.35, z, 0.42, '#ff5a48', CREMA, 10); }); }
    return [x, y + h - 0.1, z];
  };
  // Las sartas grandes. Las del arrecife van de mesa en mesa; la mayor, a la punta de la aleta en alto.
  const S = [[[32.3, 43.35, -3.3], AMARRE[1], 3.2, 2.6, 0], [[-23.5, 42.4, -4], [-13.6, 48.2, -1.6], 1.6, 1.9, 3], [[-26.6, 41.2, -6], asta(-30.5, 9.5, 5.2), 1.3, 1.9, 1]];
  for (const [a, b, baja, w, k] of S) {
    const L = hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, por = (x) => 0.12 + 0.55 * ((x - a[0]) / (b[0] - a[0]));
    let n = 0;
    cae(m, (x) => por(x), () => cuerda(m, a, b, baja, w * 1.12, () => { n++; }, { r: 0.07, tramos: 20 }));
    cuerda(new Modelo(), a, b, baja, w * 1.12, (x, y, z, i) => {
      cae(m, (_x, py) => por(x) + (0.25 * (y - py)) / w, () => papelPicado(m, x, y - 0.05, z, dx, dz, w, w * 0.92, TONOS[(i + k) % 8], i));
      nace(m, [x + dx * w * 0.56, y + 0.12, z + dz * w * 0.56], por(x) + 0.2, () => con(m, 3, () => m.pon(new T.IcosahedronGeometry(0.27, 1), '#ffe2a0', { x: x + dx * w * 0.56, y: y + 0.12, z: z + dz * w * 0.56 })));
    }, { tramos: 1 });
  }
  // Y del borde del sendero, sobre el carey, una hilera más: cuelga hacia afuera, siguiendo la placa, y nunca pasa por delante de quien sube.
  for (const [de, hasta] of [[107, 163], [170, 213]]) {
    const q = [];
    porElSendero(1.85, (p, w) => { const l = afuera(p, w); q.push([p.x + w.x * 1.62 * l, p.y + 0.3, p.z + w.z * 1.62 * l, w.x * l, w.z * l]); }, { de, a: hasta });
    q.slice(0, -1).forEach(([x, y, z, nx, nz], i) => {
      const B = q[i + 1], L = hypot(B[0] - x, B[2] - z), dx = (B[0] - x) / L, dz = (B[2] - z) / L, X = (x + B[0]) / 2, Z = (z + B[2]) / 2, Y = (y + B[1]) / 2, t = 0.1 + 0.6 * (i / q.length);
      if (L > 3 || (de < 150 && X > -5 && X < 18)) return; // ahí está la cabeza
      cae(m, () => t, () => m.es('soga', () => m.tubo([[x, y, z], [X, Y - 0.08, Z], B.slice(0, 3)], 0.06, MAR.soga, { n: 4, tramos: 4, tapas: false })));
      let e = 0.12;
      while (e < 2.4 && altura(X + nx * e, Z + nz * e) > Y - 1.5) e += 0.1;
      cae(m, (_x, py) => t + 0.12 * (Y - py), () => papelPicado(m, X, Y - 0.1, Z, dx, dz, L * 0.94, 1.5, TONOS[(i * 3) % 8], i, nx * e, nz * e));
    });
  }
  // El amarre en la aleta: tres vueltas de soga que le ciñen la punta.
  nace(m, PUNTA, 0.6, () => m.es('soga', () => { for (const [q, l, n, w] of AMARRE[0]) m.tubo(Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * PI * 2; return [0, 1, 2].map((k) => q[k] + l[k] * cos(a) * (w * 1.02 + 0.1) + n[k] * sin(a) * (w * 0.4 + 0.14)); }), 0.14, MAR.soga, { n: 6, tramos: 26, tapas: false }); }));
  // Banderines por la orilla del caparazón y una flor de papel en la esquina de cada placa grande.
  porElAla(1.9, (x, y, z, i) => cae(m, (_x, py) => 0.2 + 0.5 * paso(-50, 50, x) + 0.1 * (y - py), () => banderin(m, x, y - 0.35, z, 0.96, 0.2, 1.3, 1.75, TONOS[i % 8])));
  placas(4).forEach((p, q) => porElFilo(p, 5.4, (x, y, z, i, N) => nace(m, [x, y, z], 0.3 + (0.45 * y) / 40, () => flor(m, x, y, z, 0.86, TONOS[(i * 3 + q) % 8], i % 2 ? ORO : CREMA, { rx: Math.acos(N.y) * 0.8 + 0.3, ry: Math.atan2(N.x, N.z), capas: 2, n: 7 }))));
  for (const [i, l] of [[-74, -74, 0.5], [-120, -86, -0.3], [101, -58, -0.5], [120, -84, 0.2]].entries()) lanchaDeFiesta(m, lu, l, 2.3, i * 2);
}

// ── Septiembre: del 7 al 15 llega una lancha de vela cada día, azul, blanca y azul ──
const ANIL = '#1f5fc4', BLANCO = '#fff8ee', NUEVE = [[-72, -76, 0.4, 2], [100, -58, -0.3, 2], [-86, -94, 0.1, 2], [117, -80, -0.1, 2], [-58, -112, 0.5, 2], [-121, -84, 0.3, 2], [97, -108, -0.5, 2.1], [-98, -128, 0.2, 2.1], [131, -106, -0.2, 2.1]];
function velero(m, lu, [x, z, ry, s], k) {
  nace(m, [x, 0, z], 0.1 + 0.07 * k, () => con(m, 7, () => m.en({ x, z, ry, s }, () => {
    m.en({ y: 0.45 }, () => lancha(m, { L: 2.7, A: 0.98, H: 0.9, C: [BLANCO, ANIL, '#cfe2f7'], lados: 18 }));
    m.cil(0.07, 0.1, 6.15, MAR.tronco2, { y: 2.725, n: 5 });
    m.es('tela', () => { for (const [l, h0, h1, w] of [[1, 1.1, 5.5, 2.5], [-1, 1.3, 4.5, 1.7]]) m.pon(...manta(9, 5, (i, j) => { const v = i / 9, u = j / 5, W = w * (1 - v) ** 0.9 + 0.04; return [l * (0.05 + u * W), mezcla(h0, h1, v), 0.42 * sin(PI * u) * (1 - v) + 0.02, v < 0.34 || v > 0.66 ? ANIL : BLANCO]; })); });
    lu.push([...new T.Vector3(0, 5.9, 0.1).applyMatrix4(m.m).toArray(), 0.22 * s, '#fff0c0', 7]);
  })));
}
function patria(m, lu, _x, hoy) {
  const n = Number((hoy || '2026-09-15').slice(-2)) - 6, q = [];
  NUEVE.slice(0, n).forEach((v, i) => velero(m, lu, v, i));
  // Banderines por el sendero del caparazón y del arrecife y, desde el 14, un farolito a cada lado.
  porElSendero(4.4, (p, w, _i, s) => { const l = afuera(p, w); q.push([p.x + w.x * 1.45 * l, p.y + 1.5, p.z + w.z * 1.45 * l, s / camino.largo]); }, { de: 106, a: 300 });
  for (const [x, y, z, t] of q) nace(m, [x, y - 1.5, z], 0.8 * t, () => m.cil(0.08, 0.1, 1.9, BLANCO, { x, y: y - 0.85, z, n: 6, de: 'palo' }).esfera(0.13, ORO, { x, y: y + 0.14, z, n: 7 }));
  let k = 0;
  for (let i = 0; i < q.length - 1; i++) {
    const A = q[i], B = q[i + 1], L = hypot(B[0] - A[0], B[2] - A[2]), en = (u) => [mezcla(A[0], B[0], u), mezcla(A[1], B[1], u) - 1.2 * u * (1 - u), mezcla(A[2], B[2], u)], t = 0.8 * A[3] + 0.08;
    if (L > 7) continue;
    cae(m, () => t, () => m.es('soga', () => m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), 0.045, BLANCO, { n: 4, tramos: 5, tapas: false })));
    for (let j = 0; j < 4; j++) { const [x, y, z] = en((j + 0.5) / 4); cae(m, (_x, py) => t + 0.12 * (y - py), () => banderin(m, x, y, z, (B[0] - A[0]) / L, (B[2] - A[2]) / L, 0.98, 1.35, k++ % 2 ? BLANCO : ANIL)); }
  }
  if (n >= 8) porElSendero(2.7, (p, w, i) => { for (const l of [-1, 1]) lu.push([p.x + w.x * 1.35 * l, p.y + 0.3, p.z + w.z * 1.35 * l, 0.29, (i + (l > 0 ? 1 : 0)) % 2 ? '#8cc2ff' : '#fff6e0', 4.2, [p.x + w.x * 1.35 * l, p.y, p.z + w.z * 1.35 * l]]); });
}

/** `m`, lo que va en una sola malla; `lu`, las luces; `x`, lo que lleva su propia malla. */
const ARMA = { navidad, nuevo: (m, lu, x) => anoNuevo(m, lu, x), santa, calla, pascua, agosto, patria, difuntos, meta };
/** Los difuntos y la Semana Santa se alumbran con velas: siguen cuando se va la luz. */
const DE_FUEGO = ['santa', 'calla', 'difuntos'];
/** Una vuelta entera, y un número entero de veces por hora: `uReloj` vuelve a cero en punto y así nada brinca. */
const ritmo = (v) => ((round((v * 3600) / ARO) * ARO) / 3600).toFixed(7);
/** Lo que tarda cada pieza en crecer, del total de la entrada. */
const CRECE = 0.3;
/** «Tú» ocupa el camino de lado a lado: lo que está a la orilla se agacha cuando llega y sale otra vez detrás de él. De cuántos metros a cuántos. */
const [PEGADO, LIBRE] = [1.9, 2.8], ALTO = 3, cabe = ([x, y, z], q) => paso(PEGADO, LIBRE, hypot(x - q.x, (y - q.y) * ALTO, z - q.z));
const SE_AGACHA = (en) => `smoothstep(${PEGADO.toFixed(1)}, ${LIBRE.toFixed(1)}, length((${en} - uTu)*vec3(1., ${ALTO.toFixed(1)}, 1.)))`;
const ENTRA = `uEntra*${(1 + CRECE).toFixed(2)}`;
/** Lo que va amarrado a la aleta en alto: cuánto la sigue cada punto de la cuerda, según qué tan cerca está de ella. */
const SIGUE = 'float ga = uSaluda*pow(clamp((o.x - 30.5)/22.9, 0., 1.), 1.5)*step(30., o.y)*step(-6., o.z); if (ga != 0.) { float co = cos(ga), se = sin(ga); vec2 q = transformed.xy - vec2(42., 19.); transformed.xy = vec2(42., 19.) + vec2(q.x*co - q.y*se, q.x*se + q.y*co); }';
const tela = (u) => mate({ side: T.DoubleSide, uniforms: u }, {
  cabezaV: 'attribute float hueso; attribute vec4 nace; varying float vH, vCae; uniform vec3 uTu; uniform float uReloj, uCalla, uEntra, uSaluda;',
  vertice: `vH = hueso; vCae = abs(nace.w); vec3 o = transformed;
    if (hueso > 0. && hueso < 1.5) { float f = uReloj*${ritmo(1.35)} - o.x*.5 + o.y*.7 + o.z*.3, k = hueso*hueso*(1. - .8*uCalla); transformed += normal*k*.17*(1. + sin(f)); transformed.x += k*(.12 + .09*sin(f + 1.7)); transformed.y += k*.05*sin(f + .8); }
    else if (hueso > 6.5) { vec2 d = o.xz - nace.xz; float f = uReloj*${ritmo(0.8)} + nace.x; transformed.y += .16*sin(f) + (.028*d.x*sin(f*1. + 1.) + .022*d.y*cos(f)); transformed.x += .02*o.y*sin(f + .6); float k = (hueso - 7.)*(hueso - 7.); transformed.z += k*.3*sin(uReloj*${ritmo(1.6)} + o.x*.9); }
    ${SIGUE}
    if (nace.w >= 0.) transformed = mix(nace.xyz, transformed, smoothstep(0., ${CRECE.toFixed(2)}, ${ENTRA} - nace.w)*${SE_AGACHA('nace.xyz')});`,
  cabeza: 'varying float vH, vCae; uniform float uReloj, uEntra;',
  color: `if (vCae > ${ENTRA}) discard; if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .13*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uReloj*${ritmo(1.3)});`, // los pliegues
  brillo: 'if (vH > 2.5 && vH < 3.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.30,1.10,.82) + vec3(.12,.04,0.), uNoche); else outgoingLight += diffuseColor.rgb*vec3(1.,.78,.56)*uNoche*.30;',
});
/** De dónde sale cada punto, para el sombreador: [x, y, z, cuándo]; si se desenrolla, no se mueve de su sitio y el «cuándo» va en negativo. */
function nacen(partes) {
  const N = new Float32Array(partes.reduce((n, g) => n + g.attributes.position.count, 0) * 4);
  let v = 0;
  for (const { attributes: { position: { array: P }, hueso: { array: H } }, userData: { nace: en, cae: cuando } } of partes) for (let i = 0; i < H.length; i++, v += 4) {
    if (cuando) N[v + 3] = -0.001 - cuando(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], H[i], i); else N.set(en, v);
  }
  return new T.BufferAttribute(N, 4);
}
/** Flores sueltas, muchas: una sola llamada. `lista`: [x, y, z, normal, radio, color, cuándo]. */
function florecidas(lista, u, petalo = { n: 6, copa: 0.4 }) {
  const m = new Modelo(), Q = new T.Quaternion(), M = new T.Matrix4(), Y = new T.Vector3(0, 1, 0), C = new T.Color(), az = semilla(77);
  flor(m, 0, 0, 0, 1, '#ffffff', '#ffd35a', petalo);
  const g = m.geometria(), cuando = new Float32Array(lista.length);
  g.setAttribute('cuando', new T.InstancedBufferAttribute(cuando, 1));
  const o = new T.InstancedMesh(g, mate({ side: T.DoubleSide, uniforms: u }, { cabezaV: 'attribute float cuando; uniform vec3 uTu; uniform float uEntra;', vertice: `transformed *= smoothstep(0., ${CRECE.toFixed(2)}, ${ENTRA} - cuando)*${SE_AGACHA('instanceMatrix[3].xyz')};` }), lista.length);
  lista.forEach(([x, y, z, N, r, c, t], i) => { Q.setFromUnitVectors(Y, N).multiply(new T.Quaternion().setFromAxisAngle(Y, az() * 6)); o.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q, new T.Vector3(r, r, r))); o.setColorAt(i, C.set(c)); cuando[i] = t; });
  o.frustumCulled = false;
  o.receiveShadow = true;
  return o;
}
const BRILLO = 9; // lo que alcanza el destello de la estrella
/** Una fiesta armada: cuánto ha entrado (`pasa(k)`, de 0 a 1), por dónde va «Tú» (`cede(q)`) y lo que se mueve solo (`mueve(reloj, doce, saluda)`). Primero se cuelga todo y después se enciende. */
export function arma(cual, hoy = '') {
  const g = new T.Group(), u = { uEntra: { value: 0 }, uTu: { value: new T.Vector3(0, -99, 0) }, uSaluda: { value: 0 } }, prende = { value: 0 }, m = new Modelo(), lu = [], x = { oro: new Modelo(), u }, M = new T.Matrix4(), brilla = new T.Group();
  m.lu = lu;
  ARMA[cual](m, lu, x, hoy);
  if (m.partes.length) { const de = nacen(m.partes), o = new T.Mesh(m.geometria(), tela(u)); o.geometry.setAttribute('nace', de); o.receiveShadow = true; g.add(o); }
  const L = lu.length ? luces(lu, { entra: prende, fuego: DE_FUEGO.includes(cual) }) : null, [cuerpo, halo] = L?.children ?? [];
  if (L) g.add(L);
  if (x.flores) g.add(florecidas(x.flores, u, x.petalo));
  if (x.mas) g.add(...x.mas);
  // La estrella va en la punta de la aleta y gira con ella.
  if (x.estrella) { const [a, b, c] = x.estrella, e = new T.Mesh(x.oro.geometria(), oroVivo()); e.position.set(a - 42, b - 19, c); brilla.add(e, halos([[a - 42, b - 19, c + 0.6, BRILLO]], '#ffc860', 0.6), destellos([[a - 42, b - 19, c + 0.8, BRILLO]])); brilla.position.set(42, 19, 0); g.add(brilla); }
  g.traverse((h) => h.layers.set(1)); // como lo demás pequeño, no se repite en el espejo del agua
  return Object.assign(g, {
    entra: u.uEntra, va: 1,
    pasa(k) {
      u.uEntra.value = k;
      prende.value = paso(0.55, 1, k);
      x.pasa?.(k);
      const q = paso(0.7, 1, k);
      for (const h of brilla.children) { h.visible = q > 0; const { en } = h.geometry.attributes; if (en) { en.array[3] = BRILLO * q; en.needsUpdate = true; } else h.scale.setScalar(q); }
    },
    mueve(reloj, doce, saluda) { u.uSaluda.value = saluda; brilla.rotation.z = saluda; x.mueve?.(reloj, doce); },
    cede(q) {
      if (u.uTu.value.distanceToSquared(q) < 1e-4) return;
      u.uTu.value.copy(q);
      if (!L) return;
      const { en } = halo.geometry.attributes;
      lu.forEach(([a, b, c, r, , h = 5.5, base], i) => {
        if (!base) return;
        const k = cabe(base, q), e = r * h * k;
        if (Math.abs(en.array[i * 4 + 3] - e) < 1e-4) return;
        en.array[i * 4 + 3] = e;
        en.needsUpdate = true;
        cuerpo.setMatrixAt(i, M.makeScale(r * k, r * k * 1.2, r * k).setPosition(a, b, c));
        cuerpo.instanceMatrix.needsUpdate = true;
      });
    },
  });
}
