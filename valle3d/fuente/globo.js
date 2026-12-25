// (562) Un paseo en globo: algunas mañanas sale del prado, pasa despacio sobre la plaza, da la vuelta por el lago, se arrima a la montaña y
// vuelve. Va por el reloj: una vuelta cada seis minutos, la misma en todos los aparatos. Aquí, el globo, su ruta y quienes van en él; la
// vista desde la canasta está en en-globo.js, y qué mañanas sale lo dice la app (app/static/globo.js).
import * as T from 'three';
import { brillo } from './camino.js';
import { fuego } from './enseres-ano.js';
import { mate } from './materiales.js';
import { oso } from './osos.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { abs, atan2, cos, floor, hypot, max, min, PI, sin } = Math;
const CORAL = '#e4573c', CREMA = '#fff1d6', AMBAR = '#f6a63a', VERDE = '#1d6f7a', CUERO = '#7a4526', ORO = '#f0b94e', FIERRO = '#33444f', MIMBRE = ['#c98f4e', '#b0743a'];
/** Las medidas, en metros de la canasta (todo el globo va a `TALLA`): el radio de la canasta, su borde, el quemador y la boca de la tela. */
export const CANASTA = { r: 1.62, piso: 0.16, borde: 1.02, quemador: 2.62, boca: 3.35 }, TALLA = 1.2;
const GAJOS = 16, TELA = 10;
/** Dónde van, en la canasta: [x, z]; y hasta dónde baja el cordón del fuego. */
const PILOTO = [-0.52, 0.9], NINO = [0.54, 0.88], LADO = -0.24, CORDON = [-0.09, 1.42, 1.22];
/** El perfil de la tela, desde la boca hasta la corona. */
const PERFIL = new T.CatmullRomCurve3([[0.95, 0], [1.75, 1], [3.05, 2.6], [4.15, 4.3], [4.62, 6], [4.38, 7.6], [3.4, 8.95], [1.95, 9.75], [0.7, 9.98], [0, 10]].map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal').getPoints(160);
export const radioDeLaTela = (y) => { for (let i = 1; i < PERFIL.length; i++) if (PERFIL[i].y >= y) { const a = PERFIL[i - 1], b = PERFIL[i]; return mezcla(a.x, b.x, (y - a.y) / (b.y - a.y || 1)); } return 0; };
/** La franja: sus dos filos y las montañitas, una por gajo. */
const FRANJA = [5.02, 5.2, 6.72, 6.9], CORONA = 9.3;

/** La tela: gajos que se inflan entre costura y costura. Los triángulos siguen el dibujo, para que las montañitas salgan con el filo recto. */
function tela() {
  const C = 8, filas = [...Array.from({ length: 11 }, (_, i) => (FRANJA[0] * i) / 10), FRANJA[1], ...[1, 2, 3, 4].map((i) => mezcla(FRANJA[1], FRANJA[1] + 1.1, i / 4)), FRANJA[2], FRANJA[3], ...[1, 2, 3, 4, 5].map((i) => mezcla(FRANJA[3], CORONA, i / 5)), ...[1, 2, 3, 4].map((i) => mezcla(CORONA, TELA, (i / 4) ** 0.6))];
  const n = GAJOS * C, punto = (i, y) => { const a = (i / n) * 2 * PI, r = radioDeLaTela(y) * (1 - 0.05 * (1 - abs(sin((a * GAJOS) / 2)) ** 0.7) * tope(y / 1.2) * tope((TELA - y) / 0.4)); return new T.Vector3(sin(a) * r, y, cos(a) * r); };
  const pos = [], nor = [], col = [], normal = (i, y) => { const d = 0.04, a = punto(i + 0.3, y).sub(punto(i - 0.3, y)), b = punto(i, min(TELA, y + d)).sub(punto(i, max(0, y - d))), q = a.cross(b); return q.lengthSq() < 1e-12 ? new T.Vector3(0, 1, 0) : q.normalize(); };
  const c = new T.Color();
  for (let j = 1; j < filas.length; j++) for (let i = 0; i < n; i++) {
    const g = floor(i / C), k = i % C, y0 = filas[j - 1], y1 = filas[j], P = [[i, y0], [i + 1, y0], [i + 1, y1], [i, y1]];
    // En la mitad que sube, la diagonal sube; en la otra, baja.
    for (const tri of k < C / 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
      const y = tri.reduce((s, q) => s + P[q][1], 0) / 3, u = tri.reduce((s, q) => s + (P[q][0] - g * C), 0) / 3 / C;
      const monte = y > FRANJA[1] && y < FRANJA[1] + 1.1 * (1 - abs(u - 0.5) * 2) - 0.001;
      c.set(y < 0.5 ? VERDE : y > FRANJA[0] && y < FRANJA[3] ? (y < FRANJA[1] || y > FRANJA[2] ? AMBAR : monte ? CREMA : VERDE) : y > CORONA ? CORAL : [CORAL, CREMA, AMBAR, CREMA][g % 4]);
      for (const q of tri) { const p = punto(...P[q]), m = normal(...P[q]); pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); col.push(c.r, c.g, c.b); }
    }
  }
  const G = new T.BufferGeometry();
  for (const [q, l] of [['position', pos], ['normal', nor], ['color', col]]) G.setAttribute(q, new T.BufferAttribute(new Float32Array(l), 3));
  const o = new T.Mesh(G, mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  return o;
}

/** La canasta, por fuera y por dentro: mimbre trenzado, borde de cuero, los cuatro postes y el quemador. */
function canasta() {
  const m = new Modelo(), v = new Modelo(), { r, piso, borde, quemador, boca } = CANASTA, N = 28;
  m.cil(r - 0.1, r - 0.16, 0.14, CUERO, { y: 0.07, n: 40 });
  for (let i = -5; i <= 5; i++) { const x = i * 0.27, l = 2 * Math.sqrt(max(0.05, (r - 0.16) ** 2 - x * x)); m.bloque(0.25, 0.05, l, i % 2 ? '#c58b50' : '#d39d62', { x, y: piso - 0.02, r: 0.01 }); }
  // El trenzado: siete vueltas, y cada una pasa por delante de un mimbre y por detrás del que sigue.
  const F = 7, h = (borde - 0.14) / F;
  for (let j = 0; j < F; j++) {
    const y0 = 0.12 + j * h, R = r - 0.1 + 0.1 * sin(((j + 0.5) / F) * PI * 0.62), g = new T.TorusGeometry(R, 0.5, 6, N * 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getY(i), a = atan2(x, z), q = hypot(x, z) - R, onda = 0.022 * cos(a * N + (j % 2) * PI);
      const rr = R + q * 0.1 + onda, y = p.getZ(i) * h * 1.12;
      p.setXYZ(i, sin(a) * rr, y0 + h / 2 + y, cos(a) * rr);
    }
    g.computeVertexNormals();
    m.pon(g, MIMBRE[j % 2]);
  }
  for (let i = 0; i < N; i += 2) { const a = ((i + 0.5) / N) * 2 * PI; for (const [d, w] of [[0.115, 0.05]]) m.bloque(w, borde - 0.12, 0.05, '#8d5a2c', { x: sin(a) * (r + d - 0.05), y: borde / 2 + 0.06, z: cos(a) * (r + d - 0.05), ry: a, r: 0.015 }); }
  m.pon(new T.TorusGeometry(r, 0.105, 10, 48), CUERO, { y: borde, rx: PI / 2 }).pon(new T.TorusGeometry(r - 0.1, 0.08, 6, 40), CUERO, { y: 0.14, rx: PI / 2 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI + 0.1; m.pon(new T.TorusGeometry(0.112, 0.022, 6, 14), ORO, { x: sin(a) * r, y: borde, z: cos(a) * r, ry: a + PI / 2 }); }
  // El cajoncito donde se para el chiquitín para asomarse.
  m.en({ x: NINO[0], y: piso, z: NINO[1], ry: -0.2 }, () => { m.bloque(0.58, 0.34, 0.46, '#b9793f', { y: 0.17, r: 0.03 }); for (const y of [0.1, 0.24]) m.bloque(0.6, 0.025, 0.48, '#8a5428', { y, r: 0.005 }); });
  // Los postes, el aro del quemador y las cuerdas hasta la boca.
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + PI / 4, en = (q, y) => [sin(a) * q, y, cos(a) * q];
    m.tubo([en(r - 0.02, borde - 0.1), en(r - 0.3, quemador - 0.6), en(0.72, quemador)], 0.05, CUERO, { n: 9, tramos: 10 });
    m.tubo([en(0.72, quemador), en(0.95, boca + 0.06)], 0.022, '#e8d6b0', { n: 6, tramos: 2 }).tubo([en(r, borde), en(0.95, boca + 0.06)], 0.018, '#e8d6b0', { n: 6, tramos: 2 });
    m.esfera(0.075, ORO, { x: sin(a) * 0.72, y: quemador, z: cos(a) * 0.72, n: 12 });
  }
  m.pon(new T.TorusGeometry(0.72, 0.045, 10, 40), FIERRO, { y: quemador, rx: PI / 2 });
  for (const ry of [PI / 4, -PI / 4]) m.bloque(1.44, 0.06, 0.07, FIERRO, { y: quemador, ry, r: 0.02 });
  m.cil(0.2, 0.15, 0.24, FIERRO, { y: quemador + 0.1, n: 20 }).torno([[0.17, 0], [0.24, 0.03], [0.25, 0.13], [0.2, 0.15]], ORO, { y: quemador + 0.2, n: 22 });
  // El cordón del que tira la aeronauta para dar fuego: baja del quemador hasta su patita.
  m.tubo([[0, quemador - 0.02, 0], [CORDON[0] * 0.5, quemador - 0.1, CORDON[2] * 0.5], [CORDON[0], quemador - 0.4, CORDON[2]], [CORDON[0], CORDON[1] - 0.08, CORDON[2]]], 0.016, '#e8d6b0', { n: 6, tramos: 14 }).esfera(0.05, CORAL, { x: CORDON[0], y: CORDON[1] - 0.12, z: CORDON[2], n: 10 });
  // Los saquitos de arena, por fuera, y el cabo enrollado.
  for (const a of [0.55, 1.35, 2.9, 3.7, 5.2]) m.en({ x: sin(a) * (r + 0.2), y: 0.42, z: cos(a) * (r + 0.2), ry: a }, () => { m.torno([[0, -0.2], [0.14, -0.19], [0.18, -0.06], [0.14, 0.1], [0.06, 0.16], [0.09, 0.22], [0, 0.2]], '#e6cb98', { n: 16 }).tubo([[0, 0.16, 0], [0, 0.4, -0.06], [0, 0.58, -0.18]], 0.018, CUERO, { n: 6, tramos: 6 }); });
  m.en({ x: sin(2.1) * (r + 0.1), y: 0.62, z: cos(2.1) * (r + 0.1), ry: 2.1 }, () => { for (const d of [0, 0.05, 0.1]) m.pon(new T.TorusGeometry(0.2 - d * 0.3, 0.03, 8, 22), '#e8d6b0', { z: d }); });
  // Los banderines entre los postes, por debajo del borde.
  for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * 2 * PI, cae = 0.05 * abs(sin(a * 2 + PI / 2)); const f = new T.Shape(); f.moveTo(-0.13, 0); f.lineTo(0.13, 0); f.lineTo(0, -0.24); f.closePath(); m.placa(f, 0.02, [CORAL, CREMA, VERDE, AMBAR][i % 4], { x: sin(a) * (r + 0.135), y: borde - 0.1 - cae, z: cos(a) * (r + 0.135), ry: a }); }
  v.esfera(0.09, '#fff0c0', { y: quemador + 0.37, n: 12 });
  const a = new T.Mesh(m.geometria(), mate()), l = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), G = new T.Group();
  a.castShadow = a.receiveShadow = true;
  G.add(a, l);
  return G;
}

// ── La vuelta ──
/** Cuánto dura una vuelta y cuánto de ella se está en tierra, en segundos. Cabe justo diez veces en una hora: el reloj dice por dónde va. */
export const VUELTA = 360, TIERRA = 44;
/**
 * Por dónde va, [x, z]: sale del claro del prado (el de la fogata, lejos de la escuela y de los caminos) y pasa frente a la plaza; rodea la iglesia, vuelve por el lago, se arrima a la montaña
 * y baja. En una pantalla acostada y de poca altura el saldo queda a media escena, y por ahí pasaría detrás del texto: da la vuelta corta.
 */
const LARGA = [[-7, 102.4], [-8.5, 107], [-14, 111], [-27, 112], [-41, 108], [-46, 96], [-46, 80], [-47, 63], [-42, 46], [-28, 34], [-15, 43], [-6, 58], [3, 75], [3, 90], [-3, 98.6]];
const CORTA = [[-7, 102.4], [-10, 104.6], [-13, 102], [-15, 95], [-17, 82], [-19, 67], [-20, 54], [-18, 45], [-12, 47], [-4, 58], [4, 75], [4, 90], [-2.5, 98.6]];
const LINEAS = [LARGA, CORTA].map((R) => { const l = new T.CatmullRomCurve3(R.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'); l.arcLengthDivisions = 600; return l; });
export const SALE = LARGA[0];
/** A qué altura va el piso de la canasta, según los segundos de la vuelta: en la larga y en la corta. */
const ALTURAS = [
  [[0, 0], [TIERRA, 0], [62, 4], [84, 8], [112, 9], [138, 10.4], [158, 12.5], [205, 12.8], [226, 13.4], [246, 17.2], [280, 19.6], [300, 18], [322, 11.6], [340, 5], [352, 1.1], [357, 0.12], [VUELTA, 0]],
  [[0, 0], [TIERRA, 0], [62, 4], [84, 8.6], [108, 9.8], [136, 13.4], [170, 15.4], [205, 16.8], [250, 18.6], [280, 19], [300, 17.4], [322, 11.6], [340, 5], [352, 1.1], [357, 0.12], [VUELTA, 0]],
];
const PENDIENTES = ALTURAS.map((A) => A.map(([t, y], i) => {
  const a = A[i - 1], b = A[i + 1];
  if (!a || !b) return 0;
  const p = (y - a[1]) / (t - a[0]), q = (b[1] - y) / (b[0] - t);
  return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
}));
function alturaEn(t, cual) {
  const A = ALTURAS[cual], P = PENDIENTES[cual];
  let i = 1;
  while (i < A.length - 1 && A[i][0] < t) i++;
  const [a, ya] = A[i - 1], [b, yb] = A[i], d = b - a, u = (t - a) / d;
  return ya * (1 + 2 * u) * (1 - u) ** 2 + d * P[i - 1] * u * (1 - u) ** 2 + yb * u * u * (3 - 2 * u) + d * P[i] * u * u * (u - 1);
}
/** Cuánto del camino lleva: arranca y frena en `R` segundos, sin tirón. */
function avance(t) {
  const R = 26, a = TIERRA + 5, L = VUELTA - 6 - a, x = min(L, max(0, t - a)), v = 1 / (L - R), sube = (q) => v * R * (q ** 3 - q ** 4 / 2);
  return x < R ? sube(x / R) : x > L - R ? 1 - sube((L - x) / R) : v * (x - R / 2);
}
/** Dónde está el piso de la canasta a los `t` segundos de la vuelta. @param {number} cual 0 la larga, 1 la corta */
export function enLaRuta(t, cual = 0, p = new T.Vector3()) {
  const s = ((t % VUELTA) + VUELTA) % VUELTA;
  LINEAS[cual].getPointAt(avance(s) % 1, p);
  p.y = altura(SALE[0], SALE[1]) + alturaEn(s, cual);
  return p;
}
/** Hacia dónde va vuelta la canasta: quienes van en ella miran siempre hacia quien ve el valle. */
const cara = (p) => atan2(-26 - p.x, 205 - p.z) * 0.85;
/** El fuego, de 0 a 1: ratos cortos, más seguidos al subir. [desde, hasta] en segundos de la vuelta. */
const FUEGOS = [[6, 9.5], [18, 21.5], [30, 34], [40, 46], [52, 57], [66, 70], [82, 85], [104, 107], [128, 131], [152, 155.5], [170, 174], [190, 193], [212, 215], [232, 237], [246, 251], [262, 266], [286, 288.5], [318, 321], [334, 337.5], [344, 347]];
const enRato = (R, s, sube, baja) => { for (const [a, b] of R) if (s > a - sube && s < b + baja) return paso(a - sube, a, s) * (1 - paso(b, b + baja, s)); return 0; };
/** Cuándo saluda cada uno: ella, entre fuego y fuego; el chiquitín, más. */
const HOLA = [[11, 15], [23, 27], [59, 63.5], [73, 78], [88, 94], [97, 101], [110, 116], [120, 125], [134, 140], [144, 149], [158, 164], [178, 184], [198, 204], [220, 226], [254, 259], [270, 276], [292, 298], [304, 310], [324, 330]];

/** Las patitas en el borde de la canasta, la que tira del cordón y la que señala. */
const enOso = (y, piso, alto) => ((y - piso) / alto) * 100;
const BORDE_P = { en: [15, enOso(1.18, 0.16, 1.7) + 3.8, 39], dedos: [-0.1, -0.2, 1], palma: [0, -1, -0.2], polo: [40, 30, 4] };
const BORDE_N = { en: [15, enOso(1.19, 0.5, 1.32) + 4, 37], dedos: [-0.1, -0.2, 1], palma: [0, -1, -0.2], polo: [40, 28, 4] };
const ALLA = { en: [24, 60, 40], dedos: [0.1, 0.1, 1], palma: [-0.15, -1, 0], polo: [44, 42, 8] };
const TIRA = { en: [33, 80, 21], dedos: [-0.2, 0.9, 0.25], palma: [-0.9, 0, 0.35], polo: [47, 50, 0] };

/**
 * El globo del valle. Se arma la primera mañana que hace falta. `alPoner`: qué hacer con lo nuevo (que no salga en el espejo del agua).
 * @param {{ alPoner?: (...o: T.Object3D[]) => void }} de
 */
export function globo({ alPoner } = {}) {
  const G = new T.Group(), T0 = new T.Group(), v = new T.Vector3(), piloto = { ry: LADO, vel: 0, vuelta: 0 }, chico = { ry: 0.24, vel: 0, vuelta: 0 };
  let tel = null, llama = null, ella = null, nino = null, corta = 0, s = 0, lleno = 0;
  G.visible = false;
  function arma() {
    tel = tela();
    tel.position.y = CANASTA.boca;
    // La llama mide lo que diga `uAlto`: así sale del quemador y vuelve a él.
    llama = fuego(0, CANASTA.quemador + 0.34, 0, 0.78);
    llama.material.uniforms.uAlto = { value: 0 };
    llama.material.vertexShader = llama.material.vertexShader.replace('void main', 'uniform float uAlto; void main').replace(/position\.([xy])/g, '(position.$1*uAlto)');
    ella = oso('aeronauta', { alto: 1.7, fase: 0.4 });
    nino = oso('chiquitin', { alto: 1.32, fase: 2.2 });
    nino.viste('bufanda', '#f0a23a', CREMA);
    ella.obj.position.set(PILOTO[0], CANASTA.piso, PILOTO[1]);
    nino.obj.position.set(NINO[0], CANASTA.piso + 0.34, NINO[1] + 0.07);
    T0.scale.setScalar(TALLA);
    T0.add(canasta(), tel, llama, ella.obj, nino.obj);
    G.add(T0);
    alPoner?.(G);
  }
  /** Se voltea con pasitos hacia `mira`. */
  function voltea(p, quien, mira, dt) {
    const corre = dt > 0 && dt < 0.2;
    p.vel = corre ? mezcla(p.vel, tope((mira - p.ry) * 2.2, -1.5, 1.5), 1 - Math.exp(-dt * 6)) : 0;
    p.ry = corre ? p.ry + p.vel * dt : mira;
    p.vuelta += abs(p.vel) * dt * 0.42;
    quien.obj.rotation.y = p.ry;
  }
  /** La aeronauta: se voltea con pasitos, saluda, tira del cordón para dar fuego y, si no, se apoya en el borde. */
  function mueveElla(t, dt, { mira, hola, senala, brazo }) {
    const p = piloto;
    voltea(p, ella, mira, dt);
    const alBorde = 1 - paso(0.12, 0.5, abs(p.ry - LADO)), tira = enRato(FUEGOS, s, 1.1, 0.9) * alBorde, saluda = hola * (1 - tira);
    // Con la de afuera saluda o señala; con la de adentro, el cordón: así no le pasa la patita por la cara al chiquitín.
    const afuera = [[BORDE_P, alBorde * (1 - max(saluda, senala))], [ALLA, senala * (1 - saluda)]], adentro = [[BORDE_P, alBorde * (1 - tira)], [TIRA, tira]];
    ella.anima(t, { anda: 0.4 * min(1, abs(p.vel) / 0.9), zanco: p.vuelta, saluda, brazo, manos: brazo > 0 && saluda > 0.001 ? undefined : [{ capas: afuera }, { capas: adentro }], cielo: 0.25 * tira });
  }
  /** Lo que se aparta de su camino, y lo que quisiera. Con la cámara quieta en su ruta (la de «Tú», según el saldo) le pasa al lado, no por encima. */
  const lado = new T.Vector3(), vl = new T.Vector3(), quisiera = new T.Vector3(), estorbo = { p: new T.Vector3(0, -99, 0), t: 0, x: 0, z: 0, corta: 0 };
  const LEJOS = 13;
  function aparta(c, dt) {
    quisiera.set(0, 0, 0);
    if (c) {
      if (c.distanceToSquared(estorbo.p) > 1 || estorbo.corta !== corta) {
        let cerca = LEJOS;
        estorbo.p.copy(c);
        Object.assign(estorbo, { x: 0, z: 0, corta });
        for (let t = TIERRA; t < VUELTA; t += 1.5) {
          enLaRuta(t, corta, v);
          const x = v.x - c.x, z = v.z - c.z, d = hypot(x, z);
          if (d >= cerca || c.y < v.y - 4 || c.y > v.y + 19) continue;
          cerca = d;
          estorbo.t = t;
          // Justo por el medio no hay lado: se va al oeste, que por ahí no está la montaña.
          const k = (LEJOS - d) / max(d, 1);
          Object.assign(estorbo, d < 1 ? { x: -LEJOS, z: 0 } : { x: x * k, z: z * k });
        }
      }
      const k = cos((PI / 2) * min(1, abs(s - estorbo.t) / 32)) ** 2 * paso(TIERRA + 2, TIERRA + 22, s) * (1 - paso(VUELTA - 30, VUELTA - 10, s));
      quisiera.set(estorbo.x * k, 0, estorbo.z * k);
    }
    if (!(dt > 0 && dt < 0.2)) { lado.copy(quisiera); vl.set(0, 0, 0); return; }
    // Sin prisa; si la cámara llegó cuando ya lo tenía encima, algo más rápido.
    const prisa = c && hypot(G.position.x - c.x, G.position.z - c.z) < 8 && abs(quisiera.x) + abs(quisiera.z) > 1 ? 5 : 1.4;
    v.copy(quisiera).sub(lado).multiplyScalar(0.8).clampLength(0, prisa);
    vl.lerp(v, 1 - Math.exp(-dt * 1.5));
    lado.addScaledVector(vl, dt);
    if (lado.lengthSq() < 1e-6 && quisiera.lengthSq() < 1e-6) lado.set(0, 0, 0);
  }
  const glo = {
    grupo: G, get dentro() { return T0; }, get tela() { return tel; }, get ella() { return ella; }, get nino() { return nino; },
    /** Por qué segundo de la vuelta va, y si está en el aire. */
    get s() { return s; }, get arriba() { return G.visible && s > TIERRA && s < VUELTA - 4; }, get lleno() { return G.visible ? lleno : 0; },
    /** La vuelta corta, para no pasar detrás del saldo. Solo se cambia en tierra. */
    set corto(si) { if (corta !== Number(si) && (!G.visible || s < TIERRA)) corta = Number(si); },
    get corto() { return Boolean(corta); },
    /** Dónde estará el piso de la canasta dentro de `tau` segundos, y hacia dónde va vuelta cuando nadie la gira. */
    estara: (tau, p) => enLaRuta(s + tau, corta, p).add(lado), cara: () => cara(G.position),
    /**
     * @param {number} t el reloj @param {number} dt @param {number} seg los segundos de la hora
     * @param {{ va: boolean, lleno: number, ry?: number, ojo?: T.Vector3 | null | false, mira?: number, hola?: number, senala?: number, brazo?: number }} de `lleno`: cuánto se infló la tela; si no está llena, no sale. `ry`: hacia dónde va vuelta, si alguien va dentro; `ojo`: la cámara, si está quieta en algún lugar; con `false` no cambia lo que ya se apartó
     */
    mueve(t, dt, seg, { va, lleno: k, ry, ojo = null, mira = LADO, hola, senala = 0, brazo = -1 }) {
      G.visible = va;
      if (!va) return;
      if (!tel) arma();
      lleno = k;
      s = k < 1 ? 0 : ((seg % VUELTA) + VUELTA) % VUELTA;
      if (ojo !== false) aparta(ojo, dt);
      enLaRuta(s, corta, G.position).add(lado);
      G.rotation.y = ry ?? cara(G.position);
      // En el aire se mece apenas; en tierra, nada.
      const aire = paso(TIERRA, TIERRA + 14, s) * (1 - paso(VUELTA - 14, VUELTA - 4, s));
      T0.rotation.set(0.011 * aire * sin(t * 0.61), 0, 0.013 * aire * sin(t * 0.47 + 1));
      tel.visible = k > 0.03;
      tel.scale.setScalar(max(0.001, k));
      const f = k < 1 ? paso(0.02, 0.06, k) * (1 - paso(0.95, 0.99, k)) * (0.55 + 0.45 * paso(-0.2, 0.3, sin(t * 0.7))) : enRato(FUEGOS, s, 0.35, 0.45);
      llama.material.uniforms.uAlto.value = f * (0.94 + 0.06 * sin(t * 9));
      llama.visible = f > 0.01;
      mueveElla(t, dt, { mira, hola: hola ?? (k < 1 ? 0 : enRato(HOLA, s, 0.6, 0.6)), senala, brazo });
      const hn = brazo > 0 ? hola ?? 0 : enRato(HOLA, s + 1.6, 0.6, 1.1) * Number(k >= 1);
      voltea(chico, nino, brazo > 0 ? PI + 0.36 : 0.24, dt);
      const agarra = 1 - paso(0.12, 0.5, abs(chico.ry - 0.24));
      nino.anima(t, { anda: 0.4 * min(1, abs(chico.vel) / 0.9), zanco: chico.vuelta, saluda: hn, brazo: brazo > 0 ? -1 : 1, manos: [{ capas: [[BORDE_N, agarra]] }, { capas: [[BORDE_N, agarra * (1 - hn)]] }] });
    },
  };
  return glo;
}
