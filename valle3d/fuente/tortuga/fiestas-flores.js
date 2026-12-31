// (837) Lo que se corta en la huerta y en la playa para una fiesta: hojas, ramas de palma, flores sueltas, moños; y con eso, las palmas de Panchimalco y su arco. En metros, con el frente hacia +z.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { mate } from './materiales.js';
import { manta, MAR, tronco, valva } from './piezas-mar.js';
import { conchita } from './plaza-mar.js';
import { mezcla, Modelo, semilla } from './util.js';

const { abs, cos, floor, max, min, PI, round, sin, sqrt } = Math;
export const HOJAS = ['#3f8f4a', '#5aa85a', '#2f7440'], BLANCO = '#ffffff', PAPEL = [MAR.coral, MAR.poza, MAR.miel, '#a77be0', '#f2689a'];
/** Un punto de una curva de puntos, de 0 a 1. */
export const curva = (l) => { const k = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))); return (t) => k.getPoint(min(1, max(0, t))).toArray(); };
/** Una pieza de tela aparte, que se mece según su `hueso` (de 0 a 1). */
export function deTela(t) {
  const o = new T.Mesh(t.geometria(), mate({ side: T.DoubleSide }, { cabezaV: 'attribute float hueso; uniform float uReloj;', vertice: 'transformed += normal*hueso*(.05*sin(uReloj*1.7 + position.x*1.3 + position.y*.9) + .025*sin(uReloj*2.9 + position.x*3.1));' }));
  o.receiveShadow = true;
  return o;
}
/** Un moño de cinta o de red, de frente. */
export const mono = (m, x, y, z, s, c) => m.es('tela', () => m.en({ x, y, z, s }, () => {
  for (const l of [-1, 1]) m.esfera(1, c, { x: l * 0.5, y: 0.08, sx: 0.52, sy: 0.32, sz: 0.2, rz: l * 0.35, n: 10 }).tubo([[0, 0, 0], [l * 0.26, -0.5, 0.06], [l * 0.4, -1.1, 0.02]], (t) => 0.1 + 0.05 * t, c, { n: 5, tramos: 4, sz: 0.5 });
  m.esfera(0.22, c, { z: 0.1, n: 8 });
}));
/** Una hoja de bejuco de playa o de huerta: dos caras, con su nervio claro. Nace en el origen y corre hacia +y. */
export const hojita = (m, L, W, c, o) => m.es('hoja', () => m.en(o, () => {
  for (const v of [false, true]) m.pon(...manta(3, 2, (i, j) => { const t = i / 3, l = j - 1; return [l * W * sin(PI * (0.1 + 0.84 * t)) ** 0.8, t * L, 0.1 * L * sin(PI * t) * (1 - abs(l) * 0.7) - (v ? 0.006 : 0), j === 1 ? '#8cc777' : c]; }, v));
}));
/** Una rama de palma de coco: el nervio sigue `P` (puntos) y las hojas salen a los dos lados. `cae`: cuánto se vencen. */
export const rama = (m, P, { largo = 0.9, n = 15, c = HOJAS, cae = 0.5, grueso = 0.05, desde = 0.16 } = {}) => m.es('hoja', () => {
  const k = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p))), V = [], C = [], q = new T.Color(), X = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
  m.tubo(P, (t) => grueso * (1 - 0.72 * t), '#9fae58', { n: 5, tramos: 12 });
  const tri = (a, b, d, e) => { for (const p of [a, b, d]) V.push(p.x, p.y, p.z); q.set(e); for (let i = 0; i < 3; i++) q.toArray(C, C.length); };
  for (let i = 0; i < n; i++) for (const l of [-1, 1]) {
    const t = desde + (1 - desde) * ((i + (l > 0 ? 0.25 : 0)) / n), p = k.getPoint(min(1, t)), T1 = k.getTangent(min(1, t));
    X.crossVectors(T1, Z).normalize();
    if (X.lengthSq() < 0.1) X.set(1, 0, 0);
    const L = largo * sin(PI * (0.16 + 0.76 * t)) ** 0.8, d = X.clone().multiplyScalar(l).addScaledVector(T1, 0.62).normalize(), punta = p.clone().addScaledVector(d, L), me = p.clone().addScaledVector(d, L * 0.45);
    punta.y -= cae * L * 0.62; me.y -= cae * L * 0.1; me.z += 0.03;
    const w = T1.clone().multiplyScalar(0.075 * largo + 0.02), co = c[(i + (l > 0 ? 1 : 0)) % c.length];
    for (const s of [0, 1]) {
      const u = (a, b, e) => (s ? tri(a, e, b, co) : tri(a, b, e, co));
      u(p.clone().addScaledVector(w, -0.4), me.clone().sub(w), me.clone().add(w));
      u(p.clone().addScaledVector(w, -0.4), me.clone().add(w), p.clone().addScaledVector(w, 0.5));
      u(me.clone().sub(w), punta, me.clone().add(w));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(V, 3));
  g.computeVertexNormals();
  const N = g.attributes.normal.array;
  for (let i = 0; i < N.length; i += 3) { N[i + 1] = abs(N[i + 1]) * 0.6 + 0.35; N[i + 2] = abs(N[i + 2]) + 0.25; }
  g.normalizeNormals();
  m.pon(g, new Float32Array(C));
});
/** Flores sueltas que miran hacia `d`: pocas caras cada una, para cuando van muchas. `l`: [x, y, z, d, radio, color, centro]. `dos`: también por detrás. */
export const florcitas = (m, l, dos = true) => m.es('hoja', () => {
  const P = [], C = [], q = new T.Color(), A = new T.Vector3(), B = new T.Vector3(), E = new T.Vector3();
  for (const [x, y, z, d, r, c, cen = MAR.miel] of l) {
    A.set(...d).normalize(); B.set(0.31, 1, 0.22).cross(A).normalize(); E.crossVectors(A, B);
    const en = (g, k, h) => [x, y, z].map((v, i) => v + (B.getComponent(i) * cos(g) + E.getComponent(i) * sin(g)) * r * k + A.getComponent(i) * r * h);
    const pon = (t, k) => { for (const p of t) { P.push(...p); q.set(k).toArray(C, C.length); } };
    for (let i = 0; i < 5; i++) {
      const g = i * 1.2566, a = en(g, 0.08, 0.1), b = en(g - 0.54, 0.74, 0.28), e = en(g, 1.08, 0.14), f = en(g + 0.54, 0.74, 0.28);
      for (const t of dos ? [[a, b, e], [a, e, f], [a, e, b], [a, f, e]] : [[a, b, e], [a, e, f]]) pon(t, c);
    }
    for (let i = 0; i < 4; i++) pon([en(i * 1.5708, 0.32, 0.24), en((i + 1) * 1.5708, 0.32, 0.24), en(0, 0, 0.52)], cen);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(C));
});

const TONOS = [['#f2487f', BLANCO, MAR.miel], ['#ff8a2a', '#fff1c4', '#e2382f'], ['#b06be0', MAR.miel, '#ff8fb5'], [MAR.miel, BLANCO, '#e2382f'], [BLANCO, '#ff8fb5', '#f2487f']];
/** Una palma de Panchimalco: la rama de coco de la playa, pelada hasta el nervio, con una flor ensartada tras otra en cada varita. Se toma por el (0, 0). */
export function palma(i = 0) {
  const m = new Modelo(), l = [], az = semilla(31 + i * 7), C = TONOS[i % 5], TALLO = '#8fae4a', K = curva([[0, -0.7, 0], [0, 1.2, 0], [0.03, 2.9, 0], [0, 4.55, 0]]);
  m.es('hoja', () => m.tubo([0, 0.25, 0.5, 0.75, 1].map(K), (t) => mezcla(0.062, 0.022, t), TALLO, { n: 7, tramos: 10 }));
  // El amarre: soga, un moño y su concha.
  m.es('soga', () => { for (let k = 0; k < 4; k++) m.cil(0.095, 0.095, 0.06, k % 2 ? MAR.soga : MAR.soga2, { y: 1.62 + k * 0.06, n: 9 }); });
  mono(m, 0, 1.75, 0.1, 0.3, C[0]);
  m.es('concha', () => m.pon(...conchita(MAR.cal), { y: 1.68, z: 0.2, s: 0.2 }));
  for (let k = 0; k < 13; k++) for (const s of [-1, 1]) {
    const u = k / 12, y = 1.95 + u * 2.5, largo = (1.42 - 0.72 * u ** 1.4) * (0.94 + az() * 0.12), a = ((k % 3) - 1) * 0.62, sube = 0.42 + 0.34 * u, cae = 1 - 0.42 * u, c = C[k % 3], n = round(largo * 5.6);
    const en = (q) => [s * cos(a) * largo * q, y + (sube * q * (2 - q) - (cae + sube) * 0.62 * q * q) * largo * 0.8, sin(a) * largo * q];
    m.tubo([en(0), en(0.33), en(0.66), en(1)], (q) => 0.018 - 0.01 * q, TALLO, { n: 3, tramos: 5, tapas: false });
    for (let j = 0; j < n; j++) { const q = 0.17 + (j / (n - 1)) * 0.85, p = en(q); l.push([p[0], p[1] + 0.02, p[2] + 0.02, [s * cos(a) * 0.45, 0.85 - q * 0.5, 0.75 + sin(a) * 0.5], 0.145 + 0.03 * az(), j % 5 === 4 ? C[(k + 1) % 3] : c, c === MAR.miel || c === '#fff1c4' ? '#ff8a2a' : MAR.miel]); }
  }
  l.push([0, 4.66, 0.03, [0, 1, 0.6], 0.25, C[0]]);
  florcitas(m, l);
  return enCapa(arma(m));
}
/** El arco del final: ramas de palma sobre un tronco curvo, con flores y su concha. */
export function arcoDeFlores() {
  const m = new Modelo(), l = [], az = semilla(57), A = 1.95, H = 3.1, C = ['#f2487f', MAR.miel, BLANCO, '#ff8a2a', '#b06be0', '#e2382f'];
  const en = (t) => { const L = 2 * H + PI * A, s = t * L; return s < H ? [-A, s] : s > L - H ? [A, L - s] : [-A * cos((s - H) / A), H + A * sin((s - H) / A)]; };
  tronco(m, Array.from({ length: 14 }, (_, i) => [...en(i / 13), 0]), 0.13, { nudos: 0, sem: 3 });
  for (const s of [-1, 1]) {
    for (const [y, l1] of [[0.4, 0.62], [1.6, 0.7], [2.7, 0.75]]) rama(m, [[s * A, y, 0.05], [s * (A + 0.3), y + 1, 0.1], [s * (A + 0.25), y + 2, 0.08]], { largo: l1, n: 11, grueso: 0.04 });
    rama(m, [[s * 1.2, 4.7, 0.04], [s * 0.5, 5.35, 0.1], [-s * 0.55, 5.6, 0.08]], { largo: 0.7, n: 11, grueso: 0.04 });
    m.es('piedra', () => m.pon(new T.IcosahedronGeometry(0.42, 2), '#e2b9a0', { x: s * A, y: 0.18, sy: 0.7 }));
  }
  for (let i = 0; i < 120; i++) { const [x, y] = en((i + az()) / 120), a = i * 2.4; l.push([x + cos(a) * 0.17, max(0.16, y + sin(a) * 0.17), 0.12 + 0.1 * az(), [cos(a) * 0.5, sin(a) * 0.5, 1], 0.17 + az() * 0.06, C[floor(i / 3) % 6]]); }
  florcitas(m, l);
  m.en({ y: 4.95, z: 0.15 }, () => valva(m, { alto: 0.95, ancho: 1.1, rayos: 9, filas: 5, n: 3, C: [MAR.coral, '#ffd9c8', MAR.cal, MAR.rosa] }));
  return enCapa(arma(m));
}
/** Un canasto ancho con flores para ir ensartando, en el suelo. */
export function canastoDeFlores() {
  const m = new Modelo(), l = [], C = ['#f2487f', MAR.miel, BLANCO, '#ff8a2a', '#b06be0'];
  m.es('palma', () => m.torno([[0, 0.02], [0.5, 0.02], [0.72, 0.3], [0.78, 0.5], [0.72, 0.5], [0, 0.44]], (_x, y) => (floor(y * 14) % 2 ? MAR.palma3 : MAR.palma), { n: 22 }));
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.115 * sqrt(i); l.push([cos(a) * r, 0.68 - r * 0.24, sin(a) * r, [cos(a) * r, 0.9, sin(a) * r + 0.3], 0.17, C[floor(i / 2) % 5]]); }
  florcitas(m, l);
  return enCapa(arma(m));
}
