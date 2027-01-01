// (941) Lo que llevan y lo que hay en las actividades de la plaza (en-la-plaza.js), en el valle de siempre: barquitos de papel, la rayuela de tiza, la tina de madera y los instrumentos del pueblo. Otro mapa trae los suyos, con los mismos nombres.
// En la mano, en medidas de oso (100 = su altura) y a plomo desde donde se agarra; lo demás, en metros.
import * as T from 'three';
import { dobla } from './barquitos.js';
import { tambor as deTela } from './enseres-ano.js';
import { mate } from './materiales.js';
import { RAYUELA } from './plaza-lugares.js';
import { PISO } from './pueblo.js';
import { semilla } from './util.js';

const { PI, abs, cos, floor, max, min, sin } = Math;
const enC = new T.Vector3(), masA = new T.Vector3(), tira = new T.Vector3(), cara = new T.Vector3(), canto = new T.Vector3(), nor = new T.Vector3(), HACIA = new T.Matrix4();
/** Una manta de `n` por `k` puntos: `f(u, v)`, con los dos de 0 a 1, da [x, y, z]. Con sus dos caras. */
export function tela(m, n, k, f, color, de, grueso = 0.03) {
  for (const lado of [1, -1]) {
    const p = [], ix = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const [x, y, z, nx = 0, nz = 0] = f(i / n, j / k); p.push(x + (lado * grueso * nx) / 2, y, z + (lado * grueso * nz) / 2); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; ix.push(...(lado > 0 ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.pon(g, color, { de });
  }
}

// ── La fuente ──
/** `r`: a cuánto del medio van los barquitos en cada grado (se arriman al centro para no topar con el de siempre); `agua`, su altura; `gorro`, a qué altura le queda en la cabeza a un oso; lo que miden; los grados que ocupa cada uno en la fila, y a dónde llegan: todos al frente, a la vista. */
export const BARCO = { gorro: 43.5, r: (g) => 1.6 - 0.62 * max(0, cos((min(90, abs(((g + 540) % 360) - 180 - 56)) * PI) / 180)), agua: 0.8, mide: 1, lugar: 35, alla: { peluche: -6, guia: 34, chiquitin: 321, peque: 286, camisita: 250 }, parte: { chiquitin: 298, peque: 260, camisita: 223 } }, TONOS = ['#3f7fd0', '#f2a51f', '#3f9f52', '#ffd23c', '#e5659a']; // el rojo es el de siempre, que ya está en el agua
/** El casco se pinta de un color cada uno; la vela, del papel. */
export const casco = (m) => dobla(m, '#ffffff', 'casco'), vela = (m) => dobla(m, '#ffffff', 'vela');
export const gota = (m) => m.esfera(1, '#b4e4f8', { n: 8 });

// ── La rayuela ──
/** Pintada con tiza en las losas: siete casillas y el cielo. Es un dibujo tendido en el suelo, con su luz y sus sombras. */
export function rayuela() {
  const X0 = RAYUELA.casillas[0] - 0.95, X1 = RAYUELA.casillas.at(-1) + 1.35, A = 3.3, L = X1 - X0, E = 120, c = document.createElement('canvas'), x = c.getContext('2d'), az = semilla(41);
  c.width = Math.round(L * E); c.height = A * E;
  const px = (v) => (v - X0) * E, pz = (v) => (v + A / 2) * E, S = 0.72;
  x.lineCap = x.lineJoin = 'round';
  // Una raya de tiza: cuatro pasadas que no caen en el mismo sitio.
  const raya = (P, col, ancho = 15) => { x.strokeStyle = col; for (let n = 0; n < 4; n++) { x.globalAlpha = 0.72; x.lineWidth = ancho * (0.7 + 0.35 * az()); x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + (az() - 0.5) * 5, b + (az() - 0.5) * 5)); x.stroke(); } x.globalAlpha = 1; };
  const caja = (a, b, n, col) => {
    const [l, r, t, d] = [px(a - S), px(a + S), pz(b - S), pz(b + S)];
    // Por dentro, la tiza corrida con el dedo.
    x.fillStyle = col; x.globalAlpha = 0.56; x.fillRect(l + 6, t + 6, r - l - 12, d - t - 12); x.globalAlpha = 1;
    raya([[l, t], [r, t], [r, d], [l, d], [l, t]], '#fffaf0');
    x.font = '700 134px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) { x.globalAlpha = 0.75; x.fillStyle = '#fffaf0'; x.fillText(n, (l + r) / 2 + (az() - 0.5) * 6, (t + d) / 2 + 6 + (az() - 0.5) * 6); } x.globalAlpha = 1;
  };
  const [a, b, d, e, f, g] = RAYUELA.casillas, C = ['#ff7fa6', '#ffc93c', '#5fbdf5', '#86d067', '#ff9a55'];
  caja(a, 0, '1', C[0]); caja(b, 0, '2', C[1]); caja(d, 0, '3', C[2]); caja(e, -0.76, '4', C[3]); caja(e, 0.76, '5', C[4]); caja(f, 0, '6', C[0]); caja(g, -0.76, '7', C[1]); caja(g, 0.76, '8', C[2]);
  // El cielo: medio sol, con sus rayos.
  const X = px(g + S) + 6, Y = pz(0), R = 1.12 * E, arco = Array.from({ length: 19 }, (_, i) => { const t = -PI / 2 + (i / 18) * PI; return [X + cos(t) * R, Y + sin(t) * R]; });
  x.fillStyle = C[1]; x.globalAlpha = 0.6; x.beginPath(); x.moveTo(X, Y - R); arco.forEach((p) => x.lineTo(...p)); x.fill(); x.globalAlpha = 1;
  raya([[X, Y - R], [X, Y + R]], '#fffaf0'); raya(arco, '#fffaf0');
  for (let i = 0; i < 7; i++) { const t = -1.25 + i * 0.417; raya([[X + cos(t) * R * 1.12, Y + sin(t) * R * 1.12], [X + cos(t) * R * 1.32, Y + sin(t) * R * 1.32]], C[1], 14); }
  raya([[X + 34, Y - 26], [X + 34, Y - 12]], '#fffaf0', 13); raya([[X + 34, Y + 12], [X + 34, Y + 26]], '#fffaf0', 13); raya(Array.from({ length: 9 }, (_, i) => { const t = -0.9 + (i / 8) * 1.8; return [X + 52 + cos(t) * 26, Y + sin(t) * 34]; }), '#fffaf0', 13);
  // Lo que se pisó, y el grano de la losa que no agarró tiza.
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 26000; i++) { x.globalAlpha = 0.2 + 0.4 * az(); x.fillRect(az() * c.width, az() * c.height, 1 + 2.4 * az(), 1 + 2.4 * az()); }
  for (let i = 0; i < 40; i++) { x.globalAlpha = 0.12; x.beginPath(); x.ellipse(px(RAYUELA.casillas[floor(az() * 7)]) + (az() - 0.5) * 80, pz((az() - 0.5) * 1.2), 20 + 26 * az(), 14 + 14 * az(), az() * 3, 0, 7); x.fill(); }
  return enElSuelo(c, L, A, (X0 + X1) / 2, RAYUELA.z);
}
/** Un dibujo tendido en el suelo de la plaza. `pinta(k)`: cuánto se ve. */
export function enElSuelo(lienzo, L, A, x, z) {
  const t = new T.CanvasTexture(lienzo);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(L, A).rotateX(-PI / 2), mate({ vertexColors: false, map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { liso: true }));
  o.position.set(x, PISO + 0.035, z); o.receiveShadow = true; o.renderOrder = 1; o.layers.set(1);
  o.userData.pinta = (k) => { o.material.opacity = k; };
  return o;
}

// ── El baño ──
const DUELA = ['#b9783f', '#c98a4c', '#a86a35', '#d29a5c'], ARO_T = '#8c9298', ESPUMA = '#ffffff';
/** Bolitas de espuma encimadas: `n` alrededor de un óvalo. */
export const monton = (m, n, r, alto, tam, az, tono = ESPUMA) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n), s = tam * (0.65 + 0.7 * az()) * (1.15 - 0.35 * (d / r)); m.esfera(s, i % 5 ? tono : '#e8f6ff', { x: sin(a) * d, y: alto * (1 - (d / r) ** 2) + s * 0.25, z: cos(a) * d, sy: 0.82, n: 10, de: 'algodon' }); } };
/** Media barrica: las duelas, sus dos aros, las asas y el agua con su espuma. Al lado, el banquito con el jabón y el champú. */
export function tina(m) {
  const n = 22, az = semilla(7), R = 1.24, H = 0.92;
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, asa = i === 5 || i === 16 ? 0.2 : 0; m.en({ x: sin(a) * (R - 0.03), y: H / 2 + asa / 2, z: cos(a) * (R - 0.03), ry: a, rx: 0.07 }, () => m.bloque((2 * PI * R) / n + 0.012, H + asa, 0.1, DUELA[(i * 3) % 4], { r: 0.03, de: 'madera' })); }
  for (const y of [0.22, 0.7]) m.torno([[R - 0.02 + (y - 0.46) * 0.07, y - 0.05], [R + 0.05 + (y - 0.46) * 0.07, y - 0.05], [R + 0.05 + (y - 0.46) * 0.07, y + 0.05], [R - 0.02 + (y - 0.46) * 0.07, y + 0.05]], ARO_T, { n: 36, de: 'metal' });
  m.pon(new T.CircleGeometry(R - 0.07, 32).rotateX(-PI / 2), '#bfe8f2', { y: 0.7 });
  // La espuma, que se sale por un lado.
  m.en({ y: 0.72 }, () => monton(m, 46, R - 0.16, 0.05, 0.2, az)); for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.13; m.esfera(0.15 * (0.7 + 0.6 * az()), ESPUMA, { x: sin(a) * (R + 0.02), y: H - 0.02 - 0.06 * (i % 3), z: cos(a) * (R + 0.02), n: 9, de: 'algodon' }); }
  for (let i = 0; i < 7; i++) m.esfera(0.13 * (0.6 + 0.6 * az()), ESPUMA, { x: 0.75 + az() * 0.6, y: 0.04, z: 1.25 + az() * 0.3, sy: 0.5, n: 8, de: 'algodon' });
  m.en({ x: 2.2, z: 0.62, ry: -0.5 }, () => {
    m.bloque(0.72, 0.08, 0.5, '#c98a4c', { y: 0.46, r: 0.03, de: 'madera' }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(0.04, 0.05, 0.44, '#a86a35', { x: a * 0.28, y: 0.22, z: b * 0.17, n: 8, de: 'madera' });
    m.bloque(0.26, 0.12, 0.17, '#ff9fb8', { x: -0.17, y: 0.56, ry: 0.3, r: 0.05 }); m.esfera(0.05, ESPUMA, { x: -0.12, y: 0.63, n: 8 }).esfera(0.035, ESPUMA, { x: -0.21, y: 0.63, n: 8 });
    m.torno([[0, 0], [0.1, 0], [0.11, 0.05], [0.11, 0.26], [0.05, 0.34], [0.05, 0.38], [0, 0.38]], '#2fa39c', { x: 0.17, y: 0.5, n: 16 }).cil(0.055, 0.055, 0.07, '#ffd45e', { x: 0.17, y: 0.91, n: 12 }).cil(0.113, 0.113, 0.12, '#fff4dc', { x: 0.17, y: 0.65, n: 16 });
  });
}
/** El gorrito de espuma, encima de la cabeza: en medidas de oso, con el suelo en los pies. */
export function espumita(m) { const az = semilla(12); m.chica = 0; m.en({ y: 93, z: 0 }, () => { monton(m, 20, 17, 8, 7, az); m.esfera(5.4, ESPUMA, { y: 14, n: 10, de: 'algodon' }).esfera(3.4, ESPUMA, { y: 20, x: 1.6, n: 9, de: 'algodon' }); }); }
/** La toalla: abraza por detrás y por los lados, y cae en pliegues. El origen, en los hombros. */
export const toalla = (m, c = ['#fff3dc', '#ff8f7a', '#2fa39c']) => tela(m, PANO.N, PANO.M, (u, v) => [u, -v, 0, 0, 1], (_x, y) => (y < -0.7 && y > -0.84 ? c[1] : y < -0.6 && y > -0.67 ? c[2] : c[0]), 'algodon', 0);
/** La toalla es tela de verdad: por dónde va cada punto lo dice `por(u, v)` en cada cuadro, de una orilla a la otra y de arriba abajo. `grueso`, en metros. */
export const PANO = { N: 60, M: 12 };
const PUNTOS = Array.from({ length: (PANO.N + 1) * (PANO.M + 1) }, () => new T.Vector3());
export function tiende(malla, por, grueso = 0.05) {
  const { N, M } = PANO, p = malla.geometry.attributes.position, n = malla.geometry.attributes.normal, F = PUNTOS.length, en = (i, j) => PUNTOS[i * (M + 1) + j];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) por(i / N, j / M, en(i, j));
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    nor.crossVectors(cara.subVectors(en(min(N, i + 1), j), en(max(0, i - 1), j)), tira.subVectors(en(i, min(M, j + 1)), en(i, max(0, j - 1)))).normalize();
    const k = i * (M + 1) + j, q = PUNTOS[k], g = (grueso / 2) * min(1, 0.25 + min(i, N - i, j, M - j));
    for (const l of [1, -1]) { const w = l > 0 ? k : k + F; p.setXYZ(w, q.x + nor.x * g * l, q.y + nor.y * g * l, q.z + nor.z * g * l); n.setXYZ(w, nor.x * l, nor.y * l, nor.z * l); }
  }
  p.needsUpdate = n.needsUpdate = true;
}
/** La cubeta de lámina, con su agua. El origen, donde la toman las dos patitas. */
/** A qué altura le llega el agua, llena y ya vaciada, y lo que mide ahí. */
export const CUBETA = { lleno: 9.4, vacio: -13.6, r: [15, 11.6] };
export function cubeta(m) {
  m.chica = 0;
  m.torno([[0, -17], [12, -17], [12.6, -15.5], [16.2, 11], [17.4, 12], [16, 13], [14.8, 12], [11.6, -14], [0, -14.6]], '#8fb4c9', { n: 26, de: 'metal' });
  for (const y of [-6, 4]) m.pon(new T.TorusGeometry(13.1 + (y + 17) * 0.13, 0.7, 7, 26).rotateX(PI / 2), '#5f8aa3', { y });
  m.tubo([[-16.6, 10, 0], [-17, 7, 9], [-9, 3.4, 18], [0, 2.4, 19.6], [9, 3.4, 18], [17, 7, 9], [16.6, 10, 0]], 0.9, '#5f8aa3', { n: 6, tramos: 18 });
}
/** El cepillo de mango: el origen, donde lo agarra; las cerdas, hacia abajo y al frente. */
export function cepillo(m) {
  m.chica = 0;
  m.tubo([[0, 0, -9], [0, 0.6, 2], [0, -0.4, 14]], (t) => 2.1 - 0.5 * sin(t * PI), '#c98a4c', { n: 9, tramos: 12, de: 'madera' }).bloque(9, 4, 15, '#a86a35', { y: -1, z: 19, r: 1.8, de: 'madera' });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) m.cil(1.05, 1.25, 4.6, i % 2 ? '#fff1cf' : '#f1ddb0', { x: (i - 1) * 2.6, y: -4.6, z: 13.6 + j * 2.7, n: 6, de: 'mimbre' });
}
/** El aro de las pompas, con su mango. */
export function pompero(m) { m.chica = 0; m.cil(1.1, 1.3, 17, '#ff8f7a', { y: 2, n: 9 }).pon(new T.TorusGeometry(5.6, 1, 8, 22), '#ffd45e', { y: 15.4 }).esfera(1.9, '#2fa39c', { y: -7, n: 9 }); }
/** Las pompas: salen del aro, suben despacio con la brisa y revientan. */
export function pompas(n = 9) {
  const o = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), mate({ vertexColors: false, color: '#d9f3ff', transparent: true, opacity: 0.42, depthWrite: false }, { liso: true, color: 'float bo = 1. - abs(dot(nm, normalize(cameraPosition - vMundo))); diffuseColor.rgb = mix(vec3(.72,.92,1.), mix(vec3(1.,.72,.88), vec3(1.,.95,.6), .5 + .5*nm.y), bo*bo); diffuseColor.a = mix(.16, .9, bo*bo);' }), n), M = new T.Matrix4(), A = new T.Vector3();
  o.frustumCulled = false; o.layers.set(1);
  o.userData.mueve = (u, de, hay, [dx, dz] = [0, 0]) => {
    for (let i = 0; i < n; i++) {
      const D = 6.2, k = floor((u + i * (D / n)) / D), w = u + i * (D / n) - k * D, v = w / D, sopla = (k * D - i * (D / n) > 0.6 && k * D - i * (D / n) < 18.4) || k * D - i * (D / n) > 30.4, s = 0.5 + 0.5 * sin(i * 5.1 + k * 2.3), r = (0.1 + 0.13 * s) * min(1, w * 2.2) * (v > 0.97 ? max(0, (1 - v) / 0.03) * 1.3 : 1) * hay;
      A.setFromMatrixPosition(de);
      if (!sopla || u < 0) { o.setMatrixAt(i, M.makeScale(0, 0, 0)); continue; }
      o.setMatrixAt(i, M.makeScale(r, r, r).setPosition(A.x + dx * w + 0.3 * sin(w * 0.8 + i) * v + 0.24 * (s - 0.5) * w, A.y + 0.46 * w * min(1, 0.3 + 0.5 * w) + 0.1 * sin(w * 1.7 + i) * v, A.z + dz * w + 0.1 * w * s));
    }
    o.instanceMatrix.needsUpdate = true;
  };
  return o;
}

// ── Con Puppy ──
/** La pelota de trapo del prado. */
export { bola as pelota } from './juegos-cosas.js';
/** (941) La bufanda: una tira tejida que se dobla de verdad. `N` franjas de tres vueltas cada una, para que los colores no se corran, y `M` puntos por vuelta; por dónde va la dice `enlaza` en cada cuadro. */
export const BUFANDA = { N: 30, M: 10, tonos: ['#e8574a', '#fff1dc', '#e8574a', '#2fa39c'], fleco: '#fff1dc' };
const FRANJAS = Array.from({ length: BUFANDA.N }, (_, i) => (i % 2 ? 0.62 : 1.38)), LARGO_F = FRANJAS.reduce((a, b) => a + b, 0);
const VUELTAS = FRANJAS.flatMap((l, i) => { const a = FRANJAS.slice(0, i).reduce((x, y) => x + y, 0); return [0, 0.5, 1].map((k) => (a + l * k) / LARGO_F); });
export function bufanda(m, tonos = BUFANDA.tonos) {
  const { M } = BUFANDA, p = [], c = [], ix = [], q = new T.Color(), F = VUELTAS.length;
  VUELTAS.forEach((s, i) => { for (let j = 0; j <= M; j++) { p.push(cos((j / M) * 2 * PI) * 5, s * 160, sin((j / M) * 2 * PI) * 3); q.set(tonos[floor(i / 3) % 4]).toArray(c, c.length); } });
  for (let i = 0; i < F - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.chica = 0; m.pon(g, new Float32Array(c), { de: 'algodon' });
}
/** El fleco de una punta: cuelga hacia abajo. En medidas de oso. */
export function fleco(m) { m.chica = 0; m.bloque(9, 1.6, 3, BUFANDA.tonos[3], { r: 0.7, de: 'algodon' }); for (let k = 0; k < 5; k++) m.cil(0.8, 0.5, 5, BUFANDA.fleco, { x: -3.4 + k * 1.7, y: -2.8, n: 6, de: 'algodon' }); }
/** El nudo. */
export function nudo(m, tonos = BUFANDA.tonos) { m.chica = 0; m.esfera(5.6, tonos[0], { sy: 0.9, sz: 0.8, n: 14, de: 'algodon' }); m.torno([[4.6, -1.5], [5.7, -1.2], [5.7, 1.2], [4.6, 1.5]], tonos[1], { n: 16, de: 'algodon' }); }
/** Pone la tira por donde dice `por(s, v)`, con `s` de una punta a la otra; `lado` y `alza`: hacia dónde le queda la derecha y qué es arriba; `l`: lo que mide una medida de oso ahí. Devuelve cómo quedan las dos puntas. */
export function enlaza(malla, por, lado, alza, l, puntas) {
  const { M } = BUFANDA, p = malla.geometry.attributes.position, n = malla.geometry.attributes.normal;
  VUELTAS.forEach((s, i) => {
    por(s, enC); por(min(1, s + 0.012), masA); por(max(0, s - 0.012), tira); tira.subVectors(masA, tira).normalize();
    // El ancho: de lado donde cuelga, hacia arriba donde da la vuelta.
    const v = min(1, Math.abs(tira.dot(alza)) * 1.15); cara.copy(alza).multiplyScalar(1 - v).addScaledVector(lado, v * (tira.dot(alza) < 0 ? -1 : 1)); cara.addScaledVector(tira, -cara.dot(tira)).normalize(); canto.crossVectors(tira, cara);
    const cola = max(0, 1 - min(s, 1 - s) / 0.17), a = (5 - 0.5 * cola) * l, b = (3.9 - 2.4 * min(1, cola * 3)) * l;
    for (let j = 0; j <= M; j++) {
      const w = (j / M) * 2 * PI, x = cos(w), y = sin(w), k = i * (M + 1) + j;
      p.setXYZ(k, enC.x + (cara.x * x * a + canto.x * y * b), enC.y + (cara.y * x * a + canto.y * y * b), enC.z + (cara.z * x * a + canto.z * y * b));
      nor.copy(cara).multiplyScalar(x / a).addScaledVector(canto, y / b).normalize(); n.setXYZ(k, nor.x, nor.y, nor.z);
    }
    const q = i === 0 ? 0 : i === VUELTAS.length - 1 ? 1 : -1;
    if (q >= 0) { if (!q) tira.negate(); nor.copy(tira).negate(); canto.crossVectors(cara, nor); HACIA.makeBasis(cara, nor, canto).scale(masA.setScalar(l)).setPosition(enC); puntas.setMatrixAt(q, HACIA); }
  });
  p.needsUpdate = n.needsUpdate = puntas.instanceMatrix.needsUpdate = true;
}

// ── La serenata ──
export const tambor = deTela, MARACAS = ['#d9553f', '#2f9d8c'];
export const baqueta = (m) => { m.chica = 0; m.cil(0.85, 1.15, 25, '#e0b57c', { z: 7, rx: PI / 2, n: 7, de: 'madera' }).esfera(2.7, '#e8574a', { z: 20, n: 10 }); };
/** La maraca de morro: pintada, con su palito. */
export function maraca(m) {
  m.chica = 0;
  // El mango asoma por debajo del puño, con su botón; la bolita, chica.
  m.cil(1.5, 1.7, 26, '#b57a43', { y: -2, n: 8, de: 'madera' }).esfera(2.5, '#8a4a2a', { y: -15.4, n: 9, de: 'madera' }).torno([[0, 9], [2.4, 9.4], [5, 12.6], [5.9, 16.4], [5, 20.2], [2.4, 22.8], [0, 23.2]], (_x, y) => (y > 14.6 && y < 18 ? '#fff4dc' : '#ffffff'), { n: 18, de: 'madera' });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; m.esfera(0.95, '#8a4a2a', { x: sin(a) * 5.8, y: 16.3, z: cos(a) * 5.8, n: 7 }); }
}
/** El pandero: el aro, su cuero y las sonajas de latón. El origen, en el borde de abajo. */
export function pandero(m) {
  m.chica = 0;
  m.en({ y: 13 }, () => {
    m.pon(new T.CylinderGeometry(14, 14, 5, 30, 1, true).rotateX(PI / 2), '#c9502f', { de: 'madera' }).pon(new T.TorusGeometry(14, 0.9, 7, 30), '#8a4a2a', { z: 2.5 }).pon(new T.TorusGeometry(14, 0.9, 7, 30), '#8a4a2a', { z: -2.5 });
    m.pon(new T.CylinderGeometry(13.6, 13.6, 0.8, 28).rotateX(PI / 2), '#fff0d2', { z: 2.2, de: 'cuero' });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.39; for (const z of [-0.9, 0.9]) m.pon(new T.CylinderGeometry(2.5, 2.5, 0.5, 10).rotateX(PI / 2), '#ffcf5a', { x: sin(a) * 14.4, y: cos(a) * 14.4, z, rx: 0.12, de: 'metal' }); }
  });
}
/** La marimba chiquita, de tecomates: el origen en el suelo; las teclas, a la altura de sus patitas. */
export function marimba(m) {
  m.chica = 0;
  const N = 9, T1 = ['#c96a34', '#d98043', '#b9572a'], Y = 34;
  for (const l of [-1, 1]) { for (const z of [-9, 9]) m.tubo([[l * 38, 0, z * 1.35], [l * 36, Y - 3, z * 0.8]], 1.7, '#8a4a2a', { n: 7, tramos: 2, de: 'madera' }); m.bloque(2.6, 3, 21, '#8a4a2a', { x: l * 36.4, y: 12, r: 0.8, de: 'madera' }); }
  for (const z of [-7.6, 7.6]) m.bloque(78, 3.6, 2.2, '#8a4a2a', { y: Y - 2.6, z, r: 0.8, de: 'madera' });
  m.bloque(80, 11, 1.6, '#e8c58a', { y: Y - 8, z: 10.6, r: 0.6, de: 'madera' });
  for (let i = 0; i < 7; i++) m.esfera(2.5, i % 2 ? '#2fa39c' : '#e8574a', { x: -30 + i * 10, y: Y - 8, z: 11.6, sz: 0.35, n: 10 });
  for (let i = 0; i < N; i++) {
    const x = -32 + i * 8, l = 27 - i * 1.5;
    m.bloque(6.6, 1.8, l, T1[i % 3], { x, y: Y + 1, r: 0.6, de: 'madera' });
    m.torno([[0, 0], [2.6, 1], [3.4, 5], [2.3, 11], [1.5, 15 - i * 0.6]], '#c98a4c', { x, y: Y - 20 + i * 0.5, n: 10, de: 'madera' });
  }
}
/** La correa de un platillo: sale del disco y da la vuelta por detrás de la patita. En los ejes de la mano, desde donde agarra. */
export const correa = (m, tono, de) => m.tubo([[-6.4, 0.6, 3.6], [-9.3, 0.6, -2.4], [-6.6, 0.6, -10.2], [0, 0.6, -12.3], [6.6, 0.6, -10.2], [9.3, 0.6, -2.4], [6.4, 0.6, 3.6]], 1.35, tono, { n: 7, tramos: 30, de });
/** El platillo de latón: el disco cerrado, con su cúpula, y la patita detrás, metida en la correa. En los ejes de la mano: la palma empuja el disco. */
export function platillo(m) {
  m.chica = 0;
  m.en({ y: 0.6, z: 4.8, rx: PI / 2 }, () => {
    m.torno([[0, -3.1], [2.4, -2.9], [4.6, -1.7], [6.2, -0.4], [11, 0], [15.4, 0.7], [15.9, 1.05], [15.3, 1.3], [11, 0.7], [6.4, 0.35], [4.2, -0.9], [2, -2], [0, -2.2]], '#ffc94d', { n: 34, de: 'metal' });
    for (const r of [8.6, 12.2]) m.pon(new T.TorusGeometry(r, 0.26, 5, 34).rotateX(PI / 2), '#d99a2b', { y: 0.06 + r * 0.045 });
  });
  correa(m, '#a03a2a', 'cuero');
}
