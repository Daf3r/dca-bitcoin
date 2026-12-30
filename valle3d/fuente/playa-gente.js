// (554) Los días de playa: de lunes a miércoles Santo y del 1 al 4 de agosto, medio pueblo se viene en el tren. En la plaza se quedan el músico y el
// pescador. Son los mismos osos: salen de la plaza a pie (guiones.js: `playa`), y cuando ya no están allá aparecen aquí. Al irse, al revés.
import * as T from 'three';
import { entre as funde, gira, paseo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { hamaca } from './enseres-dia.js';
import { TOMA as V } from './gestos.js';
import { ANDEN, arena, BAJA, delTren, HAMACA, moja, OLA, orillaEn, ROMPE, SUBE, turno } from './playa.js';
import { SUYA } from './playa-suya.js';
import { mezcla, Modelo, paso, tope } from './util.js';
import { sombrilla } from './verano.js';

const { sin, cos, PI, max, min, floor, atan2, abs } = Math;
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const aqui = (x, s) => [x, orillaEn(x) - s];

// ── Lo que se trae ──
const COCOS = ['#5f9a3f', '#7fb84e'];
/** El coco helado, en la mano: con la tapa cortada y su pajilla. */
const coco = () => {
  const m = new Modelo();
  m.esfera(10.5, COCOS, { y: 7, z: 3, sy: 1.02, n: 20 }).cil(5.6, 6.4, 1.6, '#fff6e2', { y: 16.6, z: 3, n: 18 }).cil(4.4, 4.4, 0.5, '#d7eee6', { y: 17.5, z: 3, n: 16 });
  m.tubo([[1.4, 15, 3], [2.6, 25, 1], [0.4, 28.5, -2.6]], 0.85, '#e8505a', { n: 7, tramos: 8 });
  return enCapa(arma(m));
};
/** La pelota de playa, de gajos. */
const R = 0.56;
function pelota() {
  const m = new Modelo(), C = ['#e8505a', '#fff6e6', '#2f9fb0', '#fff6e6', '#ffb52e', '#fff6e6'];
  m.esfera(R, (x, y, z) => (abs(y) > R * 0.93 ? '#fff6e6' : C[floor(((atan2(z, x) + PI) / (2 * PI)) * 6 - 1e-4)]), { n: 48 });
  return enCapa(arma(m));
}
/** El castillo de arena: la montaña del valle, con su sendero, su bandera y dos torres delante. En la arena de `x`, `z`. */
const TORRE = { x: 0.34, z: -0.52, alto: 0.98 };
function castillo(m) {
  const [OSC, CLA, MED] = SUYA.castillo ?? ['#8f7a62', '#c9b190', '#ab9476'], A = [OSC, CLA], c = (r, h, o) => m.cil(r, r * 1.16, h, A, { n: 20, ...o });
  m.torno([[0.86, 0], [0.8, 0.16], [0.7, 0.2], [0.62, 0.34], [0.44, 0.62], [0.33, 0.7], [0.2, 0.98], [0.07, 1.2], [0, 1.23]], (_x, y) => (y > 1.02 ? '#fff4e2' : y > 0.5 ? CLA : MED), { z: 0.12, n: 28 });
  m.tubo(Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = 1.2 + sin(u * 11) * 0.85, y = 0.18 + u * 0.8, r = mezcla(0.76, 0.24, u ** 0.8); return [cos(a) * r, y, 0.12 + sin(a) * r]; }), 0.035, '#ffd98a', { n: 6, tramos: 60 });
  for (const l of [-1, 1]) m.en({ x: TORRE.x * l, z: TORRE.z }, () => { c(0.16, TORRE.alto - 0.08, { y: (TORRE.alto - 0.08) / 2 }); m.cil(0.2, 0.17, 0.1, CLA, { y: TORRE.alto - 0.05, n: 18 }); });
  for (const [a, h] of [[0.35, 0.42], [1.57, 0.5], [2.8, 0.42]]) m.en({ x: cos(a) * 0.92, z: 0.12 + sin(a) * 0.86 }, () => { c(0.15, h, { y: h / 2 }); for (let i = 0; i < 5; i++) { const q = (i / 5) * 2 * PI; m.bloque(0.07, 0.08, 0.07, CLA, { x: cos(q) * 0.11, y: h + 0.03, z: sin(q) * 0.11, r: 0.015 }); } });
  m.cil(0.014, 0.014, 0.42, '#8a5230', { y: 1.4, z: 0.12, n: 6 }).pon(new T.ConeGeometry(0.1, 0.24, 3), '#f7931a', { x: 0.12, y: 1.53, z: 0.12, rz: -PI / 2, sz: 0.3 });
  for (const [x, y, z] of [[-0.3, 0.44, 0.62], [0.32, 0.4, 0.66], [0, 0.6, 0.55]]) m.pon(new T.SphereGeometry(0.06, 8, 6), '#fff1dc', { x, y, z, sz: 0.5 });
}
const cubeta = (m, o, c) => m.en(o, () => { m.torno([[0.2, 0], [0.29, 0.46], [0.31, 0.46], [0.31, 0.5], [0.27, 0.5], [0.19, 0.06], [0, 0.06]], c, { n: 20 }); m.tubo([[-0.29, 0.46, 0], [-0.2, 0.66, 0.12], [0, 0.73, 0.16], [0.2, 0.66, 0.12], [0.29, 0.46, 0]], 0.022, '#fff6e6', { n: 6, tramos: 14 }); });
/** Una toalla tendida, amoldada a la arena. */
function toalla(m, x, z, ry, a, b) {
  const W = 1.5, L = 2.7, c = cos(ry), s = sin(ry), pos = [], col = [], ix = [], n = 14, k = 8, tono = [a, b].map((q) => new T.Color(q));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const u = (i / n - 0.5) * L, v = (j / k - 0.5) * W, px = x + v * c + u * s, pz = z - v * s + u * c; pos.push(px, arena(px, pz) + 0.06, pz); tono[i % 4 < 2 ? 0 : 1].toArray(col, col.length); if (i < n && j < k) { const q = i * (k + 1) + j, r = q + k + 1; ix.push(q, r, q + 1, q + 1, r, r + 1); } }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.pon(g, new Float32Array(col), { de: 'tela' });
}
/** Dónde está cada cosa. */
const CASTILLO = aqui(-70.6, 3.4), SOMBRA = aqui(-64.9, 7.6), JUEGO = [aqui(-56.2, 6.4), aqui(-49.9, 5.8)];
function enseres() {
  const m = new Modelo();
  m.en({ x: CASTILLO[0], y: arena(...CASTILLO) - 0.05, z: CASTILLO[1] }, () => castillo(m));
  cubeta(m, { x: CASTILLO[0] + 1.35, y: arena(CASTILLO[0] + 1.35, CASTILLO[1] - 0.3), z: CASTILLO[1] - 0.3 }, '#e8505a');
  m.en({ x: CASTILLO[0] - 1.3, y: arena(CASTILLO[0] - 1.3, CASTILLO[1]) + 0.08, z: CASTILLO[1], ry: 0.7, rx: -0.2 }, () => m.tubo([[0, 0.06, -0.5], [0, 0.06, 0.1]], 0.035, '#ffb52e', { n: 7 }).bloque(0.24, 0.05, 0.34, '#ffb52e', { y: 0.05, z: 0.26, r: 0.02 }));
  // La sombrilla, la toalla y la hielera con los cocos.
  const [x, z] = SOMBRA;
  sombrilla(m, x - 0.7, z - 1.1, '#e5503f', '#fff4dc', { ladea: -0.06, ry: 0.3, y: arena(x - 0.7, z - 1.1), alto: 5.3 });
  toalla(m, x - 2.1, z + 0.9, -0.35, '#2f9fb0', '#fff4dc');
  m.en({ x: x + 1.75, y: arena(x + 1.75, z - 0.1), z: z - 0.1, ry: -0.25 }, () => {
    m.bloque(1.3, 0.72, 0.86, '#2f8fb8', { y: 0.38, r: 0.09 }).bloque(1.36, 0.1, 0.92, '#fff6e6', { y: 0.75, r: 0.04 }).bloque(1.14, 0.06, 0.7, '#dff3f7', { y: 0.79, r: 0.02 });
    for (const [a, b, s] of [[-0.34, 0.1, 1], [0.04, -0.12, 0.95], [0.36, 0.1, 1.02]]) m.esfera(0.24 * s, COCOS, { x: a, y: 0.93, z: b, n: 14 }).cil(0.12, 0.13, 0.04, '#fff6e2', { x: a, y: 1.155 * (0.98 + 0.02 * s), z: b, n: 12 });
  });
  toalla(m, -46.4, orillaEn(-46.4) - 7.6, 0.4, '#ffb52e', '#e8505a');
  return arma(m);
}
/** Lo que va en el techo del vagón: una llanta, la sombrilla cerrada, la hielera y un cesto. */
function equipaje() {
  const m = new Modelo(), MAD = '#8a5a34', CESTA = '#c9a25c', LONA = '#fff6e6', AZUL = '#2f8fb8';
  m.en({ y: 2.56 }, () => {
    // El salvavidas de lona, con su cabo sujeto por cuatro vueltas.
    m.pon(new T.TorusGeometry(0.33, 0.13, 12, 32).rotateX(PI / 2), (x, _y, z) => (floor(((atan2(z, x) + PI) / (2 * PI)) * 8 - 1e-4) % 2 ? '#e8505a' : LONA), { x: -1.12, y: 0.17, de: 'tela' });
    m.tubo(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 2 * PI, r = 0.48 + 0.035 * abs(sin(a * 2)); return [-1.12 + cos(a) * r, 0.17 - 0.03 * abs(sin(a * 2)), sin(a) * r]; }), 0.018, CESTA, { n: 5, tramos: 48 });
    // La hielera de madera pintada: dos listones, sus herrajes y el asa.
    m.bloque(0.74, 0.44, 0.56, AZUL, { x: 0.05, y: 0.26, r: 0.05, de: 'madera' }).bloque(0.78, 0.09, 0.6, LONA, { x: 0.05, y: 0.51, r: 0.03, de: 'madera' });
    for (const x of [-0.22, 0.32]) m.bloque(0.05, 0.46, 0.585, '#d8b25a', { x, y: 0.26, r: 0.01, de: 'metal' });
    for (const l of [-1, 1]) m.tubo([[-0.1, 0.32, 0.28 * l], [-0.1, 0.25, 0.33 * l], [0.2, 0.25, 0.33 * l], [0.2, 0.32, 0.28 * l]], 0.018, CESTA, { n: 5, tramos: 12 });
    // La sombrilla cerrada, con los pliegues de la tela y su cinta.
    m.cil(0.13, 0.085, 1.42, (_x, y) => (floor(y * 6 + 40) % 2 ? '#ffb52e' : LONA), { x: 1.15, y: 0.17, z: -0.17, rz: PI / 2, n: 12, de: 'tela' }).cil(0.022, 0.022, 1.9, MAD, { x: 1.15, y: 0.17, z: -0.17, rz: PI / 2, n: 6, de: 'madera' }).cil(0.122, 0.122, 0.07, '#e8505a', { x: 0.98, y: 0.17, z: -0.17, rz: PI / 2, n: 12 });
    // El cesto, con su orilla, el asa y el mantel que asoma.
    m.cil(0.25, 0.2, 0.34, CESTA, { x: 0.98, y: 0.19, z: 0.27, n: 16, de: 'cesto' }).tubo(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 2 * PI; return [0.98 + cos(a) * 0.25, 0.36, 0.27 + sin(a) * 0.25]; }), 0.025, '#a97f3f', { n: 5, tramos: 24 });
    m.tubo([[0.74, 0.36, 0.27], [0.79, 0.56, 0.27], [0.98, 0.64, 0.27], [1.17, 0.56, 0.27], [1.22, 0.36, 0.27]], 0.02, '#a97f3f', { n: 5, tramos: 16 }).esfera(0.2, '#e8505a', { x: 0.98, y: 0.35, z: 0.27, sy: 0.4, n: 10, de: 'tela' });
  });
  return enCapa(arma(m));
}

// ── Qué hace cada quien ──
/** Le corre a la ola: la sigue cuando se va y sale huyendo cuando vuelve. */
const PX = -77.2;
function conLaOla(t, s) {
  const [u, n] = turno(t, PX), alto = SUBE - BAJA, e = moja(u), sitio = e + 1.25, z = orillaEn(PX) - sitio, v = abs(moja(min(u + 0.01, 1)) - moja(max(u - 0.01, 0))) / (0.02 * OLA);
  const huye = paso(0, 0.13, u) * (1 - paso(0.36, 0.47, u)), giro = entre(u, 0, 0.04, 0.09, 0.13) + entre(u, 0.36, 0.4, 0.43, 0.47), lleva = n * 2 * alto + (u < ROMPE ? e - BAJA : alto + SUBE - e);
  s.obj.position.set(PX, arena(PX, z), z);
  s.obj.rotation.set(0, PI * huye, 0);
  const espia = entre(u, 0.66, 0.78, 0.94, 0.99);
  return { propio: true, anda: max(paso(0.05, 0.7, v), 0.4 * giro), zanco: lleva / 1.15 + 0.5 * huye, saluda: entre(u, 0.05, 0.17, 0.3, 0.42), brazo: 0, mece: 0.5 * sin(t * 9) * huye, baja: 0.45 * espia, manos: espia > 0.01 ? [{ capas: [[V.junta, espia]] }, { capas: [[V.junta, espia]] }] : undefined };
}
/** Le da palmaditas a las dos torres, una mano y luego la otra; de cuando en cuando se echa atrás a mirar cómo va. */
function albanila(t) {
  const u = ciclo(t, 11), mira = entre(u, 7.2, 7.8, 9.8, 10.5), da = [0, 1].map((i) => max(0, sin(t * 4.2 + i * PI)) ** 0.8 * (1 - mira));
  return { propio: true, manos: da.map((k) => ({ capas: [[V.calienta, 1], [V.garroteA, 0.42 * k], [V.junta, mira]] })), baja: 0.34 * (1 - mira), gira: 0.12 * sin(t * 2.1) * (1 - mira), ladea: 0.12 * mira * sin(t * 1.6), mece: 0.35 * sin(t * 4.2) * (1 - mira) };
}
/** Se toma su coco y saluda a los del agua. */
function conCoco(t) {
  const c = ciclo(t, 13), bebe = max(entre(c, 1, 1.8, 3.6, 4.4), entre(c, 8.4, 9.2, 10.6, 11.4)), hola = entre(c, 5, 5.5, 7.2, 7.8);
  return { propio: true, manos: [{ capas: [[V.junta, 1], [V.brindis, hola * (0.86 + 0.14 * sin(t * 9))]] }, { capas: [[V.vaso, 1], [V.boca, bebe]] }], baja: 0.12 * bebe, gira: -0.22 * hola, mece: 0.3 * sin(t * 1.4) };
}
/** La pelota: `cual` la tiene en los pases pares o en los nones. La abraza, la avienta y se queda con los brazos arriba; el otro la espera con los suyos. */
const PASE = 2.7, SUELTA = 0.6, CACHA = 2.05;
/** Si la pelota está en juego (1) o descansa en la arena (0): mientras no han llegado los dos, y desde que toca irse. */
let juega = 0;
const pelotea = (cual) => { let salta = false; return (t) => {
  const u = ciclo(t, PASE), mia = floor(t / PASE) % 2 === cual, toma = mia ? entre(u, 0.2, 0.55, 0.62, 0.8) : 0, sigue = mia ? entre(u, SUELTA - 0.06, SUELTA + 0.16, 1.05, 1.6) : 0, espera = mia ? 0 : entre(u, 0.8, 1.35, 1.75, CACHA), tiene = mia ? 1 - paso(1.1, 1.9, u) : paso(0.7, 1.3, u);
  const j = juega;
  if (u < 1.25 || mia) salta = j === 1; // el brinco que empezó, se acaba
  const m = { capas: [[V.junta, 1], [V.caja, tiene * j], [V.abre, 0.5 * espera * j], [V.brindis, 0.5 * sigue * j]] };
  return { propio: true, manos: [m, m], baja: 0.25 * toma * j, cielo: 0.3 * max(sigue, espera) * j, brinca: salta && !mia && u > 1.25 && u < 1.75 ? (u - 1.25) / 0.5 : 0, mece: 0.25 * sin(t * 2.3) };
}; };
/** Dónde va la pelota. Los que juegan están en `a` y en `b` ([x, z, hacia dónde mira]). */
function vaLaPelota(o, t, juegan, alto) {
  const u = ciclo(t, PASE), n = floor(t / PASE) % 2, en = juegan.map(([x, z, ry]) => [x + sin(ry) * alto * 0.35, arena(x, z) + alto * 0.36, z + cos(ry) * alto * 0.35]), [de, a] = n ? [en[1], en[0]] : en;
  const k = tope((u - SUELTA) / (CACHA - SUELTA)), carga = -0.16 * entre(u, 0.15, 0.4, 0.45, SUELTA);
  o.position.set(mezcla(de[0], a[0], k), mezcla(de[1], a[1], k) + 9.2 * k * (1 - k) + (k ? 0 : carga), mezcla(de[2], a[2], k));
  if (juega < 1) o.position.lerp(DEJADA, 1 - juega);
  // El siguiente pase empieza con el mismo gajo arriba. En la arena, el giro
  // se detiene con la pelota aunque el reloj del juego siga corriendo.
  const arco = paso(0, 1, k);
  o.rotation.set(0.4, 0, 2.3 * mezcla(0.5, n ? 1 - arco : arco, juega));
}
const DEJADA = new T.Vector3(JUEGO[0][0] + 1.5, arena(JUEGO[0][0] + 1.5, JUEGO[0][1] + 1) + R * 0.9, JUEGO[0][1] + 1);
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), EJES = new T.Matrix4(), Q = new T.Quaternion(), X = new T.Vector3(1, 0, 0);

/** @param {any} osos lo que devuelve `vida()` @param {any} pla lo que devuelve `playa()` */
export function gentePlaya(osos, pla) {
  const G = new T.Group(), de = (q) => osos.todos.find((s) => s.quien === q);
  let armado = null, activa = false, aqui1 = false, nace = 0, falta = 1e9;
  const ESC = 1.2, INC = 0.07, HY = arena(HAMACA.x, HAMACA.z) + HAMACA.alto;
  /** La abuela en la hamaca: boca arriba, la cabeza a la derecha, y se mece con ella. Para subirse y bajarse, `k`. */
  function enHamaca(t, s, k) {
    const a = 0.11 * sin(t * 1.05) * k, o = s.obj;
    if (armado) armado.cama.rotation.x = a;
    if (k <= 0) return { propio: true };
    A.set(cos(INC), sin(INC), 0); B.set(-sin(INC) * 0.86, cos(INC) * 0.86, 0.5).normalize(); C.crossVectors(A, B);
    EJES.makeBasis(C, A, B);
    Q.setFromRotationMatrix(EJES);
    const p0 = o.position.clone(), q0 = o.quaternion.clone(), giro = new T.Quaternion().setFromAxisAngle(X, a);
    Q.premultiply(giro);
    C.set(-1.8, -1.12, 0).applyQuaternion(giro);
    o.quaternion.copy(q0.slerp(Q, k));
    o.position.set(HAMACA.x + C.x, HY + C.y, HAMACA.z + C.z).lerp(p0, 1 - k);
    o.position.y += 0.9 * sin(PI * k);
    const m = { capas: [[V.junta, paso(0, 0.6, k)]] };
    return { manos: [m, m], duerme: paso(0.8, 1, k), baja: 0.5 * k + 0.1 * sin(t * 1.1), propio: true, aire: k };
  }
  const [a, b] = JUEGO, haciaB = atan2(b[0] - a[0], b[1] - a[1]), juegan = [[...a, haciaB], [...b, haciaB - PI]];
  const anden = (x, z) => [ANDEN.x + x * cos(ANDEN.ry) + z * sin(ANDEN.ry), ANDEN.z - x * sin(ANDEN.ry) + z * cos(ANDEN.ry)];
  /** Quién viene, del que se pone más lejos al que se queda más cerca: [x, z, hacia dónde mira, qué hace, a qué altura pisa]. */
  const VIENEN = {
    abuela: [HAMACA.x + 0.4, HAMACA.z + 2.4, 0, null],
    osezno: [PX, orillaEn(PX) - 2, 0, conLaOla],
    osezna: [CASTILLO[0], CASTILLO[1] - 1.36, 0, albanila],
    panadera: [SOMBRA[0] - 0.1, SOMBRA[1] + 0.35, 0.06, conCoco],
    globero: [...anden(1.6, 0.35), 0.1, (t) => { const v = delTren(pla.tt(t)), ve = v ? 1 - v.para : 0, k = max(ve, entre(ciclo(t, 17), 2, 2.5, 4.6, 5.2)); return { saluda: k, brazo: -1, gira: 0.5 * ve, mece: 0.3 * sin(t * 1.3) }; }, ANDEN.y, true],
    maestra: [...a, haciaB, pelotea(0)],
    cartero: [...b, haciaB - PI, pelotea(1)],
  };
  const QUIENES = Object.keys(VIENEN), PASOS = 3.1, CADA = 1.35, PUERTA = [[-35.4, -35.2], [-39.6, -37.6], aqui(-45, 7.8)];
  /** Por dónde llega cada uno: del lado del túnel, entre la sombrilla y el andén. A la sombrilla se entra por delante, que detrás está la hielera. */
  const RUTA = QUIENES.map((q) => {
    const [x, z] = VIENEN[q], P = [...PUERTA];
    if (q === 'panadera') P.push(aqui(-52, 9.4), aqui(-58.5, 6.6), aqui(-62.8, 4.9));
    else for (const v of [-52, -59.5, -66.8, -72.5]) if (v > x + 3.4) P.push(aqui(v, v > -57 ? 9.4 : v > -62 ? 11 : 10.9));
    return paseo([...P, [x, z]], PASOS);
  });
  const ultimo = max(...RUTA.map((r, i) => r.dura + i * CADA));
  function hazlos() {
    const cama = hamaca(8, 0, { plana: 0.55, cuna: 1.12 }), g = new T.Group(), e = enseres(), bola = pelota();
    // La hamaca cuelga de las dos palmeras: de la de la plaza solo se usa la tela.
    cama.remove(cama.children[0]);
    cama.position.set(HAMACA.x, HY, HAMACA.z);
    cama.scale.setScalar(ESC);
    g.add(e, cama, bola);
    G.add(g);
    const eq = equipaje(), mano = de('panadera').da(1, coco(), V.vaso);
    pla.vagon.add(eq);
    armado = { g, cama: cama.userData.cama, bola, eq, mano };
    for (const o of [e]) o.traverse((h) => h.layers.set(1));
  }
  /** Lo suyo, en su sitio. */
  const enSuSitio = (q) => (t, s) => { const [x, z, ry, hace, y = arena(x, z)] = VIENEN[q]; s.obj.position.set(x, y, z); s.obj.rotation.set(0, ry, 0); return q === 'abuela' ? {} : hace(t, s); };
  /** Lo que hace cada uno: llega andando, se queda en lo suyo y, cuando falta poco, se va. */
  const papel = (q, i) => {
    const r = RUTA[i], suyo = enSuSitio(q), n = QUIENES.length;
    let vueltas = null; // lo suyo lleva su propia cuenta de pasos (la ola): al fundirla con el camino se le quitan las vueltas enteras, o las piernas darían molinetes
    return (t, s) => {
      const h = suyo(t, s), u = t - nace - i * CADA, sale = (n - 1 - i) * CADA + 1.4, w = r.dura - (ultimo + 8 - falta - sale), va = min(u, falta < ultimo + 8 ? w : 1e9);
      if (q === 'abuela') Object.assign(h, enHamaca(t, s, paso(r.dura + 0.5, r.dura + 2.4, min(u, falta < ultimo + 8 ? w + 0.5 : 1e9))));
      const seVa = falta < ultimo + 8 && w < u, k = paso(r.dura - 0.5, r.dura + 0.45, va + (seVa ? 0.45 : 0));
      if (va <= 0) s.obj.visible = false;
      if (k >= 1) { vueltas = null; return h; }
      const [x, z, rumbo, d, brio] = r.en(va), o = s.obj, ry = seVa ? rumbo + PI : rumbo, m = paso(r.dura - 1.3, r.dura, va), y = arena(x, z);
      o.rotation.set(0, gira(ry, o.rotation.y, k), 0);
      o.position.set(mezcla(x, o.position.x, m), mezcla(y, o.position.y, m), mezcla(z, o.position.z, m));
      let zanco = (seVa ? -d : d) / (2 * (s.alto / 3.55) * 1.16) + 0.5 * k;
      if (k <= 0) vueltas = null;
      else if (h.zanco !== undefined) zanco = mezcla(zanco, h.zanco - (vueltas ??= Math.round(h.zanco - zanco)), k);
      return Object.assign(funde({ anda: max(brio, 0.4 * sin(PI * k)), propio: true }, h, k), { zanco });
    };
  };
  return {
    grupo: G,
    /** Si hoy, a esta hora, toca playa. Al acabarse, los de aquí se guardan antes de que la plaza los llame. */
    pon(si) {
      if (pla.suyo) pla.suyo.visible = !si; // lo que el mapa tiene ahí cuando no hay gente
      if (activa === si) return;
      activa = si;
      if (si || !aqui1) return;
      aqui1 = false;
      for (const q of QUIENES) { const s = de(q); s.obj.visible = false; s.guarda(false); }
    },
    /** `libre`: en la plaza ya nadie va de camino. `queda`: los segundos que faltan para irse; `hace`, solo en una foto, los que llevan aquí. */
    mueve(t, { libre, deUna, hace = 1e4, queda = 1e9 }) {
      falta = queda;
      if (activa && !aqui1 && (libre || deUna)) {
        if (!armado) hazlos();
        aqui1 = true;
        nace = deUna ? t - hace : t;
        QUIENES.forEach((q, i) => { const s = de(q); s.fiesta = VIENEN[q]; s.hace = papel(q, i); s.obj.visible = deUna; s.guarda(!VIENEN[q][5]); });
      }
      if (!armado) return;
      const k = aqui1 ? paso(5, 7, t - nace) * paso(1, 4, falta) : 0;
      armado.g.visible = k > 0.001;
      armado.g.scale.y = max(k, 0.001);
      armado.mano.visible = aqui1;
      armado.eq.visible = activa;
      // A quien no se ve, la plaza no le pregunta nada: aquí se le dice que ya es su hora.
      if (aqui1 && falta > ultimo + 8) QUIENES.forEach((q, i) => {
        const s = de(q), u = t - nace - i * CADA;
        if (s.obj.visible || u <= 0) return;
        const [x, z, rumbo] = RUTA[i].en(u);
        s.obj.position.set(x, arena(x, z), z);
        s.obj.rotation.set(0, rumbo, 0);
        s.obj.visible = true;
      });
      juega = paso(RUTA[6].dura + 6 * CADA + 0.6, RUTA[6].dura + 6 * CADA + 1.4, t - nace) * paso(ultimo + 7.4, ultimo + 8.2, falta);
      if (armado.g.visible) vaLaPelota(armado.bola, t, juegan, de('maestra').alto);
    },
    /** Quiénes están aquí ahora mismo. */
    get estan() { return aqui1 ? QUIENES.filter((q) => de(q).obj.visible) : []; },
  };
}
