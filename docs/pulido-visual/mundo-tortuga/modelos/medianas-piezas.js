// Las fiestas medianas de la tortuga, primera mitad: boda, cumpleaños, Cruz de Mayo y Flores y Palmas. Cada pieza ocupa el sitio y la medida de la que reemplaza en la app.
// En metros, con el piso en y = 0 y el frente hacia +z. Lo que cuelga por delante de la gente queda a más de 3.6 m; las mesas no pasan de 1.3 m.
import { ARO, abs, arma, cos, CREMA, enCapa, flor, floor, halos, mallaDeTela, manta, MAR, max, mezcla, min, Modelo, ORO, papelPicado, PI, semilla, sin, T, valva } from './fiestas-comun.js';
import { caparazonChico, cuernos, red, soga, tronco, vidriecito } from './mar.js';
import { lancha } from './pueblo-agua.js';
import { conchita } from './pueblo-plaza.js';

export const HOJAS = ['#3f8f4a', '#5aa85a', '#2f7440'], BLANCO = '#ffffff', PAPEL = [MAR.coral, MAR.poza, MAR.miel, '#a77be0', '#f2689a'];
/** Un punto de una curva de puntos, de 0 a 1. */
export const curva = (l) => { const k = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))); return (t) => k.getPoint(min(1, max(0, t))).toArray(); };
/** Un moño de cinta o de red, de frente. */
export const mono = (m, x, y, z, s, c) => m.en({ x, y, z, s }, () => { for (const l of [-1, 1]) { m.esfera(1, c, { x: l * 0.5, y: 0.08, sx: 0.52, sy: 0.32, sz: 0.2, rz: l * 0.35, n: 10 }); m.tubo([[0, 0, 0], [l * 0.26, -0.5, 0.06], [l * 0.4, -1.1, 0.02]], (t) => 0.1 + 0.05 * t, c, { n: 5, tramos: 4, sz: 0.5 }); } m.esfera(0.22, c, { z: 0.1, n: 8 }); });
/** Una hoja de bejuco de playa o de huerta: dos caras, con su nervio claro. Nace en el origen y corre hacia +y. */
export const hojita = (m, L, W, c, o) => m.en(o, () => { const f = (v) => manta(4, 2, (i, j) => { const t = i / 4, l = j - 1; return [l * W * sin(PI * (0.08 + 0.86 * t)) ** 0.8, t * L, 0.1 * L * sin(PI * t) * (1 - abs(l) * 0.7) - (v ? 0.006 : 0), j === 1 ? '#8cc777' : c]; }, v); m.pon(...f(false)).pon(...f(true)); });
/** Una rama de palma de coco: el nervio sigue `P` (puntos) y las hojas salen a los dos lados. `en`: hacia dónde caen. */
export function rama(m, P, { largo = 0.9, n = 15, c = HOJAS, cae = 0.5, grueso = 0.05, desde = 0.16 } = {}) {
  const k = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p))), V = [], C = [], q = new T.Color(), X = new T.Vector3(), Z = new T.Vector3(0, 0, 1); m.tubo(P, (t) => grueso * (1 - 0.72 * t), '#9fae58', { n: 5, tramos: 12 });
  const tri = (a, b, d, e) => { for (const p of [a, b, d]) V.push(p.x, p.y, p.z); q.set(e); for (let i = 0; i < 3; i++) q.toArray(C, C.length); };
  for (let i = 0; i < n; i++) for (const l of [-1, 1]) { const t = desde + (1 - desde) * ((i + (l > 0 ? 0.25 : 0)) / n), p = k.getPoint(min(1, t)), T1 = k.getTangent(min(1, t)); X.crossVectors(T1, Z).normalize(); if (X.lengthSq() < 0.1) X.set(1, 0, 0);
    const L = largo * sin(PI * (0.16 + 0.76 * t)) ** 0.8, d = X.clone().multiplyScalar(l).addScaledVector(T1, 0.62).normalize(), punta = p.clone().addScaledVector(d, L), me = p.clone().addScaledVector(d, L * 0.45); punta.y -= cae * L * 0.62; me.y -= cae * L * 0.1; me.z += 0.03; const w = T1.clone().multiplyScalar(0.075 * largo + 0.02), co = c[(i + (l > 0 ? 1 : 0)) % c.length];
    for (const s of [0, 1]) { const u = (a, b, e) => (s ? tri(a, e, b, co) : tri(a, b, e, co)); u(p.clone().addScaledVector(w, -0.4), me.clone().sub(w), me.clone().add(w)); u(p.clone().addScaledVector(w, -0.4), me.clone().add(w), p.clone().addScaledVector(w, 0.5)); u(me.clone().sub(w), punta, me.clone().add(w)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); const N = g.attributes.normal.array; for (let i = 0; i < N.length; i += 3) { N[i + 1] = abs(N[i + 1]) * 0.6 + 0.35; N[i + 2] = abs(N[i + 2]) + 0.25; } g.normalizeNormals(); m.pon(g, new Float32Array(C));
}
/** Flores sueltas que miran hacia `d`: catorce caras cada una, para cuando van muchas. */
export function florcitas(m, l) {
  const P = [], C = [], q = new T.Color(), A = new T.Vector3(), B = new T.Vector3(), E = new T.Vector3();
  for (const [x, y, z, d, r, c, cen = MAR.miel] of l) { A.set(...d).normalize(); B.set(0.31, 1, 0.22).cross(A).normalize(); E.crossVectors(A, B); const en = (g, k, h) => [0, 1, 2].map((i) => [x, y, z][i] + (B.getComponent(i) * cos(g) + E.getComponent(i) * sin(g)) * r * k + A.getComponent(i) * r * h), pon = (t, k) => { for (const p of t) { P.push(...p); q.set(k).toArray(C, C.length); } };
    for (let i = 0; i < 5; i++) { const g = i * 1.2566, a = en(g, 0.08, 0.1), b = en(g - 0.54, 0.74, 0.28), e = en(g, 1.08, 0.14), f = en(g + 0.54, 0.74, 0.28); pon([a, b, e], c); pon([a, e, f], c); } for (let i = 0; i < 4; i++) pon([en(i * 1.5708, 0.32, 0.24), en((i + 1) * 1.5708, 0.32, 0.24), en(0, 0, 0.52)], cen); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(C));
  // La otra cara, para que no se vean huecas por detrás.
  const h = g.clone(), a = h.attributes.position.array.slice(), o = h.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { o[i + 3 + k] = a[i + 6 + k]; o[i + 6 + k] = a[i + 3 + k]; } h.computeVertexNormals(); m.pon(h, new Float32Array(C));
}

// ── La boda ──
/** El arco: dos troncos que el mar curvó, la red del novio hecha cortina, flores, una concha grande arriba y sus hilos de vidrio de mar. 5.9 × 6.1 × 1.5 m. */
export function arcoDeBoda() {
  const m = new Modelo(), t = new Modelo(), v = new Modelo(), az = semilla(12), F = [BLANCO, '#ffe3ea', MAR.rosa, BLANCO, '#ff9d8c'];
  const lado = (s) => curva([[s * 2.62, 0, 0], [s * 2.72, 1.5, 0.02], [s * 2.5, 3.1, 0], [s * 1.65, 4.35, 0], [0, 4.9, 0]]);
  for (const s of [-1, 1]) { const en = lado(s); tronco(m, [[s * 2.62, 0, 0], [s * 2.72, 1.5, 0.02], [s * 2.5, 3.1, 0], [s * 1.65, 4.35, 0], [-s * 0.45, 5.0, s * 0.1]], 0.17, { sem: 5 + s, nudos: 3, n: 9 });
    // La cortina: tela de vela y, encima, la red. Se recoge a media altura con un moño y abajo se abre.
    const C = (d) => (i, j) => { const h = i / 12, u = j / 12, a = en(0.96 - 0.62 * u), nudo = [s * 2.42, 1.95, 0.2], k = h < 0.62 ? (h / 0.62) ** 0.85 : 1, q = h < 0.62 ? 0 : (h - 0.62) / 0.38, p = [mezcla(a[0], nudo[0], k) - s * 0.42 * sin(PI * k) * (1 - u), mezcla(a[1], nudo[1], k), 0.12 + 0.12 * sin(PI * k) + 0.075 * sin(u * 26) * (0.25 + 0.75 * sin(PI * k))]; p[0] += (u - 0.5) * (0.22 * k + 0.95 * q) * (s > 0 ? 1 : -1); p[1] = q ? mezcla(1.95, 0.12, q) : p[1]; p[2] += d + (q ? 0.1 * q * sin(u * 24) + 0.05 : 0); return p; };
    t.hueso = 0.12; t.pon(...manta(12, 12, (i, j) => [...C(0)(i, j), j % 3 === 1 ? '#fbeedd' : '#fffdf7'])); t.hueso = 0;
    red(m, (a, b) => { const p = C(0.05)(b * 7.4, a * 12); return p; }, 9, 6, { r: 0.013, c: MAR.palma3, gFilo: 0.02 });
    mono(m, s * 2.42, 1.97, 0.42, 0.42, MAR.coral);
    // Al pie, piedra de coral, coral de ramas y flores.
    for (const [x, z, r] of [[2.62, 0.05, 0.52], [3.05, 0.2, 0.36], [2.2, 0.26, 0.3]]) m.pon(new T.IcosahedronGeometry(r, 1), ['#e2b9a0', '#ecd6bc'], { x: s * x, y: r * 0.42, z, sy: 0.72, ry: x * 3 }); m.en({ x: s * 3.12, y: 0.24, z: 0.12 }, () => cuernos(m, 0.42, [MAR.coral, MAR.rosa], 3 + s));
    const L = []; for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.18 * Math.sqrt(i); L.push([s * 2.6 + cos(a) * r * 1.3, 0.62 - r * 0.38, 0.42 + sin(a) * r * 0.5, [cos(a) * r, 0.7, 0.8], 0.24 + az() * 0.08, F[i % 5]]); hojita(m, 0.42, 0.16, HOJAS[i % 3], { x: s * 2.6 + cos(a) * r, y: 0.35, z: 0.3, rz: -cos(a) * 1.2, rx: 0.8 }); } florcitas(m, L);
  }
  // Las flores del arco, más juntas arriba, y el bejuco de playa debajo.
  for (let i = 0; i < 54; i++) { const s = i % 2 ? 1 : -1, u = 1 - (i / 54) ** 1.15 * 0.64, [x, y] = lado(s)(u), a = az() * ARO, r = 0.16 + az() * 0.14; hojita(m, 0.4 + az() * 0.16, 0.15, HOJAS[i % 3], { x: x + cos(a) * 0.12, y: y + sin(a) * 0.12, z: 0.12, rz: a - PI / 2, rx: 0.25 }); if (i < 46) flor(m, x + cos(a) * r, y + sin(a) * r, 0.24 + az() * 0.1, 0.2 + az() * 0.13, F[i % 5], ORO, { rx: 1.35, ry: cos(a) * 0.4, doble: i % 3 === 0, n: 6 }); }
  m.en({ y: 4.86, z: 0.18, rx: 0.06 }, () => valva(m, { alto: 1.25, ancho: 1.12, rayos: 9, filas: 6, n: 3, hondo: 0.2, C: [MAR.coral, '#ffd9c8', MAR.cal, MAR.rosa] })); for (let i = 0; i < 7; i++) flor(m, (i - 3) * 0.3, 4.86 - 0.05 * abs(i - 3), 0.52 - abs(i - 3) * 0.03, 0.27 - 0.02 * abs(i - 3), F[i % 5], ORO, { rx: 1.3, doble: true, n: 7 });
  // Los hilos de vidrio de mar y conchas.
  for (const [x, n] of [[-1.25, 3], [-0.75, 2], [-0.3, 1], [0.3, 1], [0.75, 2], [1.25, 3]]) { const y = lado(Math.sign(x))(1 - abs(x) * 0.29)[1] - 0.12; m.cil(0.014, 0.014, n * 0.24 + 0.12, MAR.soga, { x, y: y - n * 0.12, z: 0.1, n: 4 }); for (let k = 0; k < n; k++) vidriecito(v, 0.105, ['#7fd8e6', '#3fd0a4', '#ffd36a', '#f7836b'][(k + floor(abs(x) * 4)) % 4], { x, y: y - 0.2 - k * 0.24, z: 0.1, sy: 0.95, sx: 0.8, sz: 0.5 }); m.pon(...conchita(n % 2 ? MAR.cal : MAR.rosa), { x, y: y - 0.16 - n * 0.24, z: 0.1, rz: PI, s: 0.17 }); }
  const G = arma(m, v); G.add(mallaDeTela(t)); return enCapa(G);
}
/** El caminito de la novia: arena blanca con orilla de conchas y pétalos. 3.2 × 0.1 × 6 m, desde el arco hacia el frente. */
export function pasillo(L = 6.0) {
  const m = new Modelo(), az = semilla(21), W = 1.45; m.pon(...manta(12, 8, (i, j) => { const u = j / 4 - 1, z = -0.5 + (i / 12) * L, w = W * (1 + 0.04 * sin(i * 1.7)); return [u * w, abs(u) > 0.9 ? 0.0 : 0.045 + 0.008 * sin(i * 2 + j), z, abs(u) > 0.9 ? '#e6c998' : i % 2 ? '#fdf1da' : '#fff8ea']; }));
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const z = -0.3 + (i / 12) * (L - 0.3); if (i % 3 === 0) m.pon(...conchita([MAR.coral, MAR.cal, MAR.rosa2][(i / 3) % 3]), { x: s * (W + 0.06), y: 0.06, z, rx: -1.0, ry: s * 0.4, s: 0.27 }); else m.esfera(0.11 + 0.03 * (i % 2), i % 2 ? '#f2ddc0' : '#e2b9a0', { x: s * (W + 0.05), y: 0.05, z, sy: 0.7, n: 7 }); }
  for (let i = 0; i < 70; i++) m.pon(new T.CircleGeometry(0.075 + az() * 0.04, 5), [MAR.rosa, '#ff8fa8', BLANCO][i % 3], { x: (az() * 2 - 1) * 1.2, y: 0.065, z: az() * L * 0.9, rx: -PI / 2 + (az() - 0.5) * 0.3, ry: 0, rz: az() * 6 });
  return enCapa(arma(m));
}
/** La lancha de los novios, en sus rodillos: blanca, con flores por la borda, vela con un corazón de conchas y su cola de conchas y latas. 5.4 × 5.4 × 2.3 m. Mira a −x. */
export function lanchaDeNovios() {
  const m = new Modelo(), t = new Modelo(), az = semilla(8), F = [BLANCO, MAR.rosa, '#ffd9e4', MAR.miel];
  for (const x of [-1.2, 1.2]) tronco(m, [[x, 0.16, -1.1], [x + 0.04, 0.18, 0], [x, 0.16, 1.1]], 0.17, { n: 8, nudos: 0, sem: 3 + x });
  m.en({ y: 1.12, ry: PI }, () => { lancha(m, { L: 2.4, A: 0.9, H: 0.8, C: [CREMA, MAR.coral, MAR.poza] }); m.tubo([[0.5, -0.4, 0], [0.5, 2, 0], [0.5, 4.2, 0]], (k) => 0.085 - 0.03 * k, MAR.tronco2, { n: 7, tramos: 6 }); });
  // La borda de flores.
  for (let i = 0; i < 40; i++) { const a = (i / 40) * ARO, x = cos(a), z = sin(a); flor(m, x * 2.38, 1.17 + 0.3 * x * x, z * 0.88 * (1 - 0.35 * x ** 4), 0.2 + az() * 0.08, F[i % 4], ORO, { rx: z > 0 ? 0.8 : -0.8, n: 6, doble: i % 2 === 0 }); }
  // La vela: comba hacia el frente, cosida, y el corazón hecho con conchas pintadas.
  const H = (v) => 1.85 + v * 3.25, A = (v) => 2.1 * (1 - v) ** 0.8 + 0.06, P = (u, v) => [-0.46 + u * A(v), H(v) - 0.12 * (1 - v) * u, 0.34 * sin(PI * u) * (1 - v * 0.7) + 0.1]; t.pon(...manta(9, 8, (i, j) => [...P(j / 8, i / 9), i % 3 === 0 && i ? '#f3dfc0' : '#fffaf0'])); m.tubo([P(0, 0), P(0.5, 0), P(1, 0)].map(([a, b, c]) => [a, b - 0.03, c]), 0.05, MAR.tronco3, { n: 5, tramos: 5 });
  for (let i = 0; i < 20; i++) { const a = (i / 20) * ARO, hx = 0.036 * 16 * sin(a) ** 3, hy = 0.036 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)), v = 0.27 + (hy - 0.02) / 3.25, u = (0.72 + hx) / A(v), p = P(u, v); m.pon(...conchita(i % 2 ? MAR.coral : '#ff8fa8'), { x: p[0], y: p[1] - 0.06, z: p[2] + 0.03, s: 0.15, rz: -a }); }
  m.pon(...manta(1, 3, (i, j) => [-0.5 - j * 0.28, 5.22 - i * (0.44 - j * 0.13) - 0.04 * j, 0.05 * sin(j * 2), MAR.coral])).pon(...manta(1, 3, (i, j) => [-0.5 - j * 0.28, 5.22 - i * (0.44 - j * 0.13) - 0.04 * j, 0.05 * sin(j * 2) - 0.01, MAR.coral2], true));
  // La cola de conchas, en el suelo.
  for (const [dz, l] of [[-0.3, 0], [0.35, 1]]) { const Q = curva([[2.3, 1.1, dz * 0.4], [2.62, 0.5, dz], [2.95, 0.09, dz * 1.6], [3.7, 0.08, dz * 2.4]]); m.tubo([0, 0.25, 0.5, 0.75, 1].map(Q), 0.025, MAR.soga, { n: 4, tramos: 10 }); for (let i = 0; i < 4; i++) { const p = Q(0.42 + i * 0.18); m.pon(...conchita([MAR.coral, MAR.miel, MAR.poza, MAR.cal][(i + l) % 4]), { x: p[0], y: max(0.12, p[1]), z: p[2], rx: -0.9, rz: i, s: 0.24 }); } }
  const G = arma(m); G.add(mallaDeTela(t)); return enCapa(G);
}

// ── El cumpleaños ──
/** La mesa: dos tocones y tablas, el mantel de vela con ondas, y encima el pastel de tortuga con sus velas. `userData.llamas`: lo que se apaga al soplar. 6.9 × 2.7 × 2.3 m con los regalos. */
export function pastelDeTortuga() {
  const m = new Modelo(), t = new Modelo(), f = new Modelo(), L = 4.6, H = 1.2, W = 2.1, y = H + 0.08, ll = [], V = ['#fff3da', '#2fa58f', '#4cc3a6', '#9fe6cb'], PIEL = '#8fd3b6';
  for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) tronco(m, [[x * 1.08, 0, z], [x, 0.6, z], [x, H - 0.02, z]], 0.13, { n: 7, nudos: 1, sem: x + z * 3 + 9 }); m.bloque(L, 0.1, W, MAR.tronco3, { y: H - 0.02, r: 0.03 }).bloque(L + 0.06, 0.05, W + 0.06, '#fffaf0', { y: H + 0.05, r: 0.02 });
  // La caída del mantel, con comba y orilla de colores.
  for (const [an, fz, ry] of [[L + 0.08, W / 2 + 0.04, 0], [L + 0.08, W / 2 + 0.04, PI], [W + 0.08, L / 2 + 0.04, PI / 2], [W + 0.08, L / 2 + 0.04, -PI / 2]]) { const n = Math.round(an / 0.58), N = n * 6; t.en({ x: sin(ry) * fz, z: cos(ry) * fz, y: H + 0.05, ry }, () => t.pon(...manta(6, N, (i, j) => { const u = j / N, g = (u * n) % 1, h = i / 6, cae = 0.42 + 0.2 * sin(PI * g); return [(u - 0.5) * an * (1 + 0.02 * h), -h * cae, h * (0.03 + 0.04 * sin(u * N * 0.35)), i > 4 ? PAPEL[floor(min(u * n, n - 0.01)) % 5] : '#fffaf0']; }))); }
  // Una guirnalda de conchas prendida al frente.
  for (const [a, b] of [[-2.2, 0], [0, 2.2]]) soga(m, [a, H - 0.02, W / 2 + 0.12], [b, H - 0.02, W / 2 + 0.12], 0.13, 5, 0.018, MAR.soga2).forEach(([x, yy, z], i) => m.pon(...conchita([MAR.coral, MAR.cal, MAR.poza][i % 3]), { x, y: yy, z: z + 0.03, rz: PI, s: 0.17 }));
  // El pastel: base de arena de galleta, piso rosado con su espuma, y la tortuga de betún.
  m.cil(1.16, 1.12, 0.06, MAR.palma3, { y: y + 0.02, n: 30 }).torno([[0, 0.05], [1.0, 0.05], [1.02, 0.1], [0.98, 0.42], [0.92, 0.48], [0, 0.48]], (_x, a) => (a > 0.4 ? '#fff6e6' : '#ffb1a0'), { y, n: 40 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * ARO; m.esfera(0.085, i % 2 ? '#ffffff' : '#fdebd2', { x: cos(a) * 0.98, y: y + 0.1, z: sin(a) * 0.98, n: 8 }).esfera(0.075, '#ffffff', { x: cos(a) * 0.93, y: y + 0.47, z: sin(a) * 0.93, n: 7 }); if (i % 2) m.pon(...conchita(i % 4 === 1 ? MAR.miel : MAR.cal), { x: cos(a) * 1.01, y: y + 0.2, z: sin(a) * 1.01, ry: PI / 2 - a, s: 0.19 }); }
  m.en({ y: y + 0.5, ry: -0.42 }, () => { m.cil(0.68, 0.72, 0.1, '#fff3da', { y: 0.03, n: 26 }); m.en({ y: 0.07 }, () => caparazonChico(m, 0.72, 0.56, V));
    m.tubo([[0, 0.12, 0.6], [0, 0.26, 0.78], [0, 0.42, 0.86]], 0.17, PIEL, { n: 9, tramos: 4 }).esfera(0.27, PIEL, { y: 0.52, z: 0.92, sz: 1.08, n: 16 }).esfera(0.17, '#fff3da', { y: 0.43, z: 1.06, sx: 1.1, sy: 0.62, n: 12 });
    for (const l of [-1, 1]) { m.esfera(0.062, '#2c2430', { x: l * 0.165, y: 0.6, z: 1.12, n: 10 }).esfera(0.021, '#ffffff', { x: l * 0.155, y: 0.625, z: 1.17, n: 6 }).esfera(0.05, '#ff9d8c', { x: l * 0.2, y: 0.49, z: 1.1, sz: 0.4, n: 8 }); m.esfera(1, PIEL, { x: l * 0.76, y: 0.06, z: 0.34, sx: 0.36, sy: 0.075, sz: 0.19, ry: l * 0.5, n: 12 }).esfera(1, PIEL, { x: l * 0.5, y: 0.05, z: -0.6, sx: 0.22, sy: 0.065, sz: 0.14, ry: l * -0.7, n: 10 }); }
    m.tubo([[-0.07, 0.42, 1.21], [0, 0.4, 1.235], [0.07, 0.42, 1.21]], 0.014, '#2c2430', { n: 4, tramos: 4 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.5, r = i ? 0.33 : 0.0, x = cos(a) * r, z = sin(a) * r, b = 0.6 - r * 0.26; m.cil(0.035, 0.035, 0.36, [MAR.coral, MAR.miel, MAR.cal][i % 3], { x, y: b + 0.16, z, n: 8 }); f.en({ y: y + 0.5, ry: -0.42 }, () => f.torno([[0, 0], [0.045, 0.045], [0.05, 0.09], [0.025, 0.17], [0, 0.25]], '#ffe7a8', { x, y: b + 0.35, z, n: 8 })); const p = new T.Vector3(x, y + 0.5 + b + 0.46, z).applyAxisAngle(new T.Vector3(0, 1, 0), -0.42); ll.push([p.x, p.y, p.z, 0.8]); } });
  // Platos de concha con dulce de coco, y cocos con pajilla.
  for (const [x, z, c] of [[-1.72, 0.42, MAR.coral], [-1.55, -0.45, MAR.poza], [1.62, 0.5, MAR.miel], [1.8, -0.4, MAR.coral]]) { m.en({ x, y: y + 0.03, z }, () => { m.torno([[0, 0], [0.2, 0.02], [0.3, 0.08], [0.28, 0.1], [0.18, 0.05], [0, 0.04]], (a, _b, d) => (floor((Math.atan2(d, a) / ARO + 0.5) * 14) % 2 ? c : CREMA), { n: 28 }); for (let i = 0; i < 4; i++) m.bloque(0.12, 0.09, 0.12, i % 2 ? '#ffffff' : '#ffc2cf', { x: (i % 2) * 0.14 - 0.07, y: 0.1 + (i === 3 ? 0.0 : 0), z: (i > 1 ? 1 : 0) * 0.14 - 0.07, ry: i, r: 0.03 }); }); }
  for (const [x, z, c] of [[-2.05, -0.1, MAR.miel], [2.1, 0.1, MAR.coral]]) m.en({ x, y: y + 0.2, z }, () => m.esfera(0.21, ['#4f8f3e', '#8fc452'], { sy: 1.05, n: 11 }).cil(0.13, 0.14, 0.04, '#fff8ea', { y: 0.2, n: 10 }).tubo([[0.02, 0.2, 0], [0.06, 0.42, 0], [0.16, 0.5, 0]], 0.02, c, { n: 5, tramos: 5 }));
  // Los regalos: envueltos en papel y amarrados con red y una concha.
  for (const [x, z, w, h, c, c2, ry] of [[3.0, 0.3, 0.95, 0.8, MAR.poza, MAR.miel, 0.25], [2.95, 0.3, 0.6, 0.5, MAR.coral, CREMA, -0.2], [-3.0, 0.3, 0.85, 0.95, '#a77be0', MAR.miel, -0.25]]) m.en({ x, y: h / 2 + (w === 0.6 ? 0.8 : 0), z, ry }, () => { m.bloque(w, h, w * 0.9, c, { r: 0.05 }).bloque(w * 0.16, h + 0.02, w * 0.92, c2, { r: 0.02 }).bloque(w + 0.02, h + 0.021, w * 0.15, c2, { r: 0.02 }); m.pon(...conchita(CREMA), { y: h / 2, z: 0.05, rx: -0.4, s: w * 0.36 }); });
  const G = arma(m), luz = arma(new Modelo(), null, f); luz.add(halos(ll, '#ffb04a', 0.6)); G.add(mallaDeTela(t), luz); G.userData.llamas = luz; return enCapa(G);
}
/** La piñata de concha, sola: un abanico de papel de China por los dos lados, con siete rayos que terminan en borla, por los siete picos de siempre. 2.5 × 2.5 × 0.9 m; cuelga de (0, 0). */
export function conchaDePapel(m) {
  const R = 1.3, A = 1.16, N = 7, C = ['#f2689a', MAR.miel, MAR.coral, MAR.poza, '#a77be0', MAR.miel, '#f2689a'];
  m.cil(0.022, 0.022, 0.72, MAR.soga, { y: -0.3, n: 5 }).en({ y: -2.02 }, () => {
    // Flecos: cada tira se monta en la de adentro, y por eso el papel se ve escalonado.
    for (const l of [1, -1]) for (let b = 0; b < 8; b++) { const r0 = 0.12 + (b / 8) * 0.88, r1 = r0 + 0.17, F = (i, j) => { const u = j / 42, a = (u * 2 - 1) * A, g = (u * N) % 1, r = (i ? r1 : r0) * R * (1 - 0.13 * abs(u * 2 - 1) ** 2.4) * (1 + 0.05 * sin(PI * g)) - (i && j % 2 ? 0.05 : 0), panza = 0.34 * sin(PI * min(1, 0.08 + (i ? r1 - 0.05 : r0) * 0.82)) ** 0.8 + 0.09 * abs(sin(PI * u * N)) * r0; return [sin(a) * r, cos(a) * r, l * (panza + (i ? 0.055 : 0)), b % 2 ? CREMA : C[floor(min(u * N, N - 0.01))]]; }; m.pon(...manta(1, 42, F, l > 0)); }
    m.pon(...manta(1, 42, (i, j) => { const u = j / 42, a = (u * 2 - 1) * A, r = R * (1 - 0.13 * abs(u * 2 - 1) ** 2.4) * (1 + 0.05 * sin(PI * ((u * N) % 1))) * 1.0; return [sin(a) * r, cos(a) * r, i ? 0.12 : -0.12, C[floor(min(u * N, N - 0.01))]]; }, false));
    m.esfera(0.3, MAR.coral, { y: 0.06, sz: 1.1, n: 12 }); for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.2, 0.5, 6), MAR.miel, { x: l * 0.34, y: 0.06, rz: l * 1.75, sz: 0.7 });
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * 2 * A - A, x = sin(a) * R * 1.02, y = cos(a) * R * (1 - 0.1 * abs(a / A) ** 2.4); m.en({ x, y, rz: -a }, () => { m.pon(new T.ConeGeometry(0.15, 0.36, 9), C[(i + 2) % 7], { y: 0.14 }); for (let k = 0; k < 5; k++) m.tubo([[0, 0.28, 0], [(k - 2) * 0.05, 0.44, 0.05 * (k % 2 ? 1 : -1)], [(k - 2) * 0.11, 0.6 + 0.04 * (k % 2), 0.03]], 0.018, C[(i + k) % 7], { n: 4, tramos: 3 }); }); }
    for (let i = 0; i < 5; i++) m.tubo([[(i - 2) * 0.05, -0.16, 0], [(i - 2) * 0.1, -0.45, 0.06 * sin(i)], [(i - 2) * 0.12, -0.72 - 0.08 * (i % 2), 0.03]], 0.028, C[(i * 2) % 7], { n: 4, tramos: 4 });
  });
}
/** El arco de la piñata: dos troncos y su travesaño, amarrados con soga. La concha cuelga de `userData.cuelga`. 8 × 6.8 × 1 m. */
export function pinataDeConcha() {
  const m = new Modelo(), q = new Modelo(), G = new T.Group(), cuelga = new T.Group(), H = 6.5, W = 3.7;
  for (const s of [-1, 1]) { tronco(m, [[W * s, 0, 0], [W * s * 1.02, 2.4, 0.06], [W * s * 0.98, 4.6, 0], [W * s, H + 0.35, 0]], 0.17, { sem: 7 + s, nudos: 3, n: 8 }); m.torno([[0.17, 0], [0.19, 0.02], [0.17, 0.3]], MAR.soga, { x: W * s, y: H - 0.2, n: 10 }); for (const [r, d] of [[0.42, 0], [0.3, 0.42]]) m.pon(new T.IcosahedronGeometry(r, 1), '#e2b9a0', { x: W * s + d * s, y: r * 0.4, z: 0.16 + d * 0.3, sy: 0.7 }); for (const [y, c] of [[3.9, MAR.coral], [4.15, MAR.miel], [4.4, MAR.poza]]) m.cil(0.175, 0.175, 0.16, c, { x: W * s * 0.985, y, n: 9 }); }
  tronco(m, [[-W - 0.5, H, 0], [0, H + 0.22, 0.03], [W + 0.5, H, 0]], 0.13, { sem: 2, nudos: 1 }); soga(m, [-W, H - 0.1, 0.14], [W, H - 0.1, 0.14], 0.45, 13, 0.02).forEach(([x, y, z], i) => { if (abs(x) > 1.1) m.pon(...conchita(PAPEL[i % 5]), { x, y, z, rz: PI, s: 0.26 }); });
  cuelga.position.y = H + 0.1; q.en({ s: 1.22, y: -0.12 }, () => conchaDePapel(q)); q.cil(0.026, 0.026, 0.3, MAR.soga, { y: -0.1, n: 5 }); cuelga.add(arma(q)); G.add(arma(m), cuelga); G.userData.cuelga = cuelga; return enCapa(G);
}

// ── La Cruz de Mayo ──
const gajos = { // la fruta de mayo, con su medida
  mango: (m, o) => m.esfera(0.19, ['#ffb02e', '#e8503a'], { sy: 1.18, sz: 0.86, rz: 0.4, n: 11, ...o }), naranja: (m, o) => m.esfera(0.165, '#ff962e', { n: 10, ...o }), nance: (m, o) => { for (let i = 0; i < 5; i++) m.esfera(0.075, i % 2 ? '#ffd23a' : '#f4bf2c', { ...o, x: o.x + cos(i * 1.26) * 0.1, y: o.y - 0.06 + (i === 4 ? 0.08 : 0), z: o.z + sin(i * 1.26) * 0.08, n: 7 }); },
  coco: (m, o) => m.esfera(0.25, ['#4f8f3e', '#8fc452'], { sy: 1.1, n: 11, ...o }), maranon: (m, o) => { m.esfera(0.16, ['#ffb02e', '#e2382f'], { sy: 1.22, n: 10, ...o }); m.esfera(0.06, '#7a5a3c', { ...o, y: o.y - 0.2, sx: 1.4, n: 6 }); },
  guineo: (m, o) => m.en(o, () => { for (let i = 0; i < 6; i++) m.en({ ry: (i - 2.5) * 0.3 }, () => m.tubo([[0, 0.16, 0], [0, 0.02, 0.16], [0, -0.14, 0.2], [0, -0.26, 0.14]], (t) => 0.028 + 0.036 * sin(PI * (0.12 + 0.8 * t)), i % 3 ? '#ffd23f' : '#e9c22f', { n: 6, tramos: 5 })); m.cil(0.04, 0.06, 0.16, '#6f7a34', { y: 0.2, n: 6 }); }),
  pina: (m, o) => m.en(o, () => { m.esfera(0.24, (x, y, z) => ((floor(y * 16) + floor((Math.atan2(z, x) + PI) * 3)) % 2 ? '#f0b23a' : '#d08a2a'), { sy: 1.32, n: 14 }); for (let i = 0; i < 9; i++) m.pon(new T.ConeGeometry(0.05, 0.42, 4), HOJAS[i % 3], { x: sin(i * 0.7) * 0.07, y: 0.44, z: cos(i * 0.7) * 0.07, rx: cos(i * 0.7) * 0.5, rz: -sin(i * 0.7) * 0.5 }); }),
  sandia: (m, o) => m.en(o, () => { const s = new T.Shape(); s.absarc(0, 0, 0.36, PI, ARO).closePath(); const e = new T.Shape(); e.absarc(0, 0, 0.29, PI, ARO).closePath(); m.placa(s, 0.12, '#3f8f4a', { z: -0.06 }).placa(e, 0.14, '#ee4f56', { z: -0.07, y: -0.001 }); for (let i = 0; i < 4; i++) m.esfera(0.022, '#2c2026', { x: -0.15 + i * 0.1, y: -0.1 - 0.05 * (i % 2), z: 0.075, n: 5 }); }),
};
/** La cruz: dos palos que trajo el mar, amarrados con soga y vestidos como se visten aquí, con cortina de papel blanco en los brazos, gallardetes de color, sartas de fruta y la fruta al pie, sobre hojas de huerta. Atrás, ramas de palma. 5.6 × 4.9 × 2.7 m. */
export function cruzDePalo() {
  const m = new Modelo(), t = new Modelo(), az = semilla(6), Y = 3.3;
  // La enramada: seis ramas de coco que se abren detrás.
  for (const s of [-1, 1]) for (const [a, b, l] of [[2.3, 2.3, 0.85], [1.6, 3.7, 0.95], [0.7, 4.5, 0.85]]) rama(m, [[s * 0.35, 0.3, -0.7], [s * a * 0.72, b * 0.62, -0.78], [s * a * 1.12, b, -0.72], [s * (a * 1.12 + 0.55), b - 0.12, -0.56]], { largo: l, n: 15, cae: 0.55 });
  // La grada: arena con filo de conchas, y encima hojas de huerta.
  m.pon(...manta(4, 30, (i, j) => { const a = (j / 30) * ARO, r = [0.02, 1.2, 1.62, 1.8, 1.86][i]; return [sin(a) * r * 1.12, [0.36, 0.36, 0.32, 0.12, -0.02][i], cos(a) * r * 0.74 + 0.12, i > 2 ? '#d3a063' : '#f0d6a0']; })); for (let i = 0; i < 19; i++) { const a = -1.9 + (i / 18) * 3.8; m.pon(...conchita([MAR.coral, MAR.cal, MAR.rosa2, MAR.miel][i % 4]), { x: sin(a) * 2.04, y: 0.05, z: cos(a) * 1.34 + 0.14, ry: a, rx: -0.55, s: 0.3 }); }
  for (let i = 0; i < 9; i++) { const a = -1.5 + (i / 8) * 3; hojita(m, 1.15, 0.24, HOJAS[i % 2], { x: sin(a) * 0.55, y: 0.38 + (i % 2) * 0.012, z: 0.2 + cos(a) * 0.3, ry: a, rx: PI / 2 - 0.06 }); }
  tronco(m, [[0.02, 0.1, 0], [-0.03, 1.5, 0.02], [0.03, 3.0, 0], [0, 4.75, 0]], 0.25, { sem: 11, nudos: 3, n: 10, c: ['#8f6a48', '#d9b98e'] }); tronco(m, [[-1.75, Y - 0.03, 0.2], [0, Y + 0.05, 0.22], [1.75, Y, 0.2]], 0.21, { sem: 13, nudos: 1, n: 9, c: ['#8f6a48', '#d9b98e'] }); for (const r of [-0.75, 0.75]) for (const d of [-0.05, 0.05]) m.pon(new T.TorusGeometry(0.34, 0.045, 5, 14), MAR.soga, { y: Y + 0.02 + d * r, z: 0.12, ry: PI / 2 + r, x: d });
  // La cortina blanca de los brazos y, debajo, los flecos de color.
  t.hueso = 0; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { papelPicado(t, s * (0.62 + i * 0.62), Y - 0.12, 0.42, 1, 0, 0.58, 0.8, BLANCO, i); papelPicado(t, s * (0.62 + i * 0.62), Y - 0.1, 0.45, 1, 0, 0.58, 0.24, [MAR.coral, MAR.poza][i], 2); }
  // Papel rizado en espiral sobre el palo, y la corona de veranera en el cruce.
  for (let i = 0; i < 34; i++) { const h = 0.75 + (i / 34) * 3.8; if (abs(h - Y) < 0.4) continue; const a = i * 0.62; m.pon(new T.ConeGeometry(0.075, 0.24, 4), PAPEL[floor(i / 3) % 5], { x: cos(a) * 0.25, y: h, z: sin(a) * 0.25, rx: PI, sz: 0.55, ry: -a }); }
  const L = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * ARO, r = 0.36 + 0.04 * (i % 2); hojita(m, 0.24, 0.09, HOJAS[i % 3], { x: cos(a) * r, y: Y + sin(a) * r, z: 0.42, rz: a - PI / 2 }); L.push([cos(a) * r, Y + sin(a) * r, 0.5, [cos(a) * 0.4, sin(a) * 0.4, 1], 0.155, ['#f2487f', '#ff8fb5', '#c94fb0', BLANCO][i % 4]]); } for (const [x, y] of [[0, 4.8], [-1.78, Y], [1.78, Y]]) for (let i = 0; i < 6; i++) L.push([x + cos(i * 1.05) * 0.15, y + sin(i * 1.05) * 0.15, 0.3, [cos(i * 1.05), sin(i * 1.05), 1.4], 0.17, ['#f2487f', MAR.miel, BLANCO][i % 3]]); florcitas(m, L);
  // Las sartas de fruta: cuelgan de los brazos, con su cáñamo.
  for (const [x, F] of [[-1.48, ['mango', 'nance', 'maranon']], [-0.86, ['naranja', 'guineo']], [0.86, ['maranon', 'naranja']], [1.48, ['guineo', 'nance', 'mango']]]) { const y0 = Y - 0.92, n = F.length; m.cil(0.014, 0.014, 0.86 + n * 0.36, MAR.soga, { x, y: Y - 0.1 - (0.86 + n * 0.36) / 2, z: 0.36, n: 4 }); F.forEach((q, i) => gajos[q](m, { x, y: y0 - 0.2 - i * 0.4, z: 0.38 })); }
  // Los gallardetes, de la punta de cada brazo al suelo.
  for (const s of [-1, 1]) { const a = [s * 1.74, Y + 0.02, 0.24], b = [s * 2.62, 0.5, 0.75]; m.cil(0.045, 0.055, 0.8, MAR.tronco2, { x: s * 2.64, y: 0.36, z: 0.76, rz: -s * 0.2, n: 6 }); soga(m, a, b, 0.12, 5, 0.018).forEach(([x, y, z], i) => papelPicado(t, x, y, z, 1, 0, 0.36, 0.42, PAPEL[(i + (s > 0 ? 2 : 0)) % 5], i)); }
  // La fruta al pie.
  [['pina', -0.95, 0.62, 0.5], ['coco', -0.5, 0.6, 0.42], ['mango', -0.18, 0.54, 0.78], ['mango', 0.16, 0.54, 0.86], ['sandia', 0.62, 0.78, 0.62], ['naranja', 1.0, 0.52, 0.72], ['naranja', 1.2, 0.5, 0.42], ['guineo', -1.32, 0.66, 0.46], ['maranon', -0.62, 0.58, 0.9], ['nance', 0.42, 0.47, 1.0], ['coco', 1.36, 0.6, 0.14], ['naranja', -0.98, 0.51, 0.94], ['mango', 0.04, 0.8, 0.55], ['maranon', 0.8, 0.57, 0.98], ['nance', -0.3, 0.47, 1.12], ['naranja', 0.3, 0.52, 0.55]].forEach(([q, x, y, z], i) => gajos[q](m, { x, y, z, ...(q === 'sandia' ? { ry: -0.15, rz: 0.12, rx: -0.12 } : {}), ...(q === 'guineo' ? { rx: -0.5, ry: 0.3 } : {}) })); void az;
  const G = arma(m); G.add(mallaDeTela(t)); return enCapa(G);
}
export const fruta = (q) => { const m = new Modelo(); gajos[q](m, { x: 0, y: 0, z: 0 }); const G = arma(m); G.scale.setScalar(38); const H = new T.Group(); H.add(G); G.position.set(0, 4, 3); return enCapa(H); };

// ── Flores y Palmas ──
const TONOS = [['#f2487f', BLANCO, MAR.miel], ['#ff8a2a', '#fff1c4', '#e2382f'], ['#b06be0', MAR.miel, '#ff8fb5'], [MAR.miel, BLANCO, '#e2382f'], [BLANCO, '#ff8fb5', '#f2487f']];
/**
 * Una palma de Panchimalco: la rama de coco de la playa, pelada hasta el nervio, con una flor ensartada tras otra en cada varita. Se toma por el (0, 0). 2.7 × 5.2 × 1.5 m.
 * Devuelve la malla ya con su vaivén. `quieta`, sin viento, para la hoja de piezas.
 */
export function palmaEnsartada(i = 0) {
  const m = new Modelo(), l = [], az = semilla(31 + i * 7), C = TONOS[i % 5], TALLO = '#8fae4a', K = curva([[0, -0.7, 0], [0, 1.2, 0], [0.03, 2.9, 0], [0.0, 4.55, 0]]);
  m.tubo([0, 0.25, 0.5, 0.75, 1].map(K), (t) => mezcla(0.062, 0.022, t), TALLO, { n: 7, tramos: 10 });
  // El amarre: soga, un moño de red y su concha.
  for (let k = 0; k < 4; k++) m.cil(0.095, 0.095, 0.06, k % 2 ? MAR.soga : MAR.soga2, { y: 1.62 + k * 0.06, n: 9 }); mono(m, 0, 1.75, 0.1, 0.3, C[0]); m.pon(...conchita(MAR.cal), { y: 1.68, z: 0.2, s: 0.2 });
  for (let k = 0; k < 13; k++) for (const s of [-1, 1]) {
    const u = k / 12, y = 1.95 + u * 2.5, largo = (1.42 - 0.72 * u ** 1.4) * (0.94 + az() * 0.12), a = (k % 3 - 1) * 0.62, sube = 0.42 + 0.34 * u, cae = 1.0 - 0.42 * u, en = (q) => [s * cos(a) * largo * q, y + (sube * q * (2 - q) - (cae + sube) * 0.62 * q * q) * largo * 0.8, sin(a) * largo * q], c = C[k % 3];
    m.tubo([en(0), en(0.33), en(0.66), en(1)], (q) => 0.018 - 0.01 * q, TALLO, { n: 3, tramos: 5, tapas: false }); const n = Math.round(largo * 5.6); for (let j = 0; j < n; j++) { const q = 0.17 + (j / (n - 1)) * 0.85, p = en(q); l.push([p[0], p[1] + 0.02, p[2] + 0.02, [s * cos(a) * 0.45, 0.85 - q * 0.5, 0.75 + sin(a) * 0.5], 0.145 + 0.03 * az(), j % 5 === 4 ? C[(k + 1) % 3] : c, c === MAR.miel || c === '#fff1c4' ? '#ff8a2a' : MAR.miel]); }
  }
  l.push([0, 4.66, 0.03, [0, 1, 0.6], 0.25, C[0]]); florcitas(m, l); return enCapa(arma(m));
}
/** El arco del final: ramas de palma sobre troncos, con flores y conchas. Del mismo alto y ancho que el de la app. */
export function arcoDePalma() {
  const m = new Modelo(), l = [], az = semilla(57), A = 1.95, H = 3.1, C = ['#f2487f', MAR.miel, BLANCO, '#ff8a2a', '#b06be0', '#e2382f']; const en = (t) => { const L = 2 * H + PI * A, s = t * L; return s < H ? [-A, s] : s > L - H ? [A, L - s] : [-A * cos((s - H) / A), H + A * sin((s - H) / A)]; };
  tronco(m, Array.from({ length: 14 }, (_, i) => [...en(i / 13), 0]), 0.13, { nudos: 0, sem: 3 }); for (const s of [-1, 1]) { for (const [y, l1] of [[0.4, 0.62], [1.6, 0.7], [2.7, 0.75]]) rama(m, [[s * A, y, 0.05], [s * (A + 0.3), y + 1.0, 0.1], [s * (A + 0.25), y + 2.0, 0.08]], { largo: l1, n: 11, cae: 0.5, grueso: 0.04 }); rama(m, [[s * 1.2, 4.7, 0.04], [s * 0.5, 5.35, 0.1], [-s * 0.55, 5.6, 0.08]], { largo: 0.7, n: 11, cae: 0.5, grueso: 0.04 }); m.pon(new T.IcosahedronGeometry(0.42, 1), '#e2b9a0', { x: s * A, y: 0.18, sy: 0.7 }); }
  for (let i = 0; i < 120; i++) { const t = (i + az()) / 120, [x, y] = en(t), a = i * 2.4; l.push([x + cos(a) * 0.17, max(0.16, y + sin(a) * 0.17), 0.12 + 0.1 * az(), [cos(a) * 0.5, sin(a) * 0.5, 1], 0.17 + az() * 0.06, C[floor(i / 3) % 6]]); } florcitas(m, l); m.en({ y: 4.95, z: 0.15 }, () => valva(m, { alto: 0.95, ancho: 1.1, rayos: 9, filas: 5, n: 3, C: [MAR.coral, '#ffd9c8', MAR.cal, MAR.rosa] })); return enCapa(arma(m));
}
/** Un canasto ancho con flores para ir ensartando, en el suelo. */
export function canastoDeFlores() { const m = new Modelo(), l = [], C = ['#f2487f', MAR.miel, BLANCO, '#ff8a2a', '#b06be0']; m.torno([[0, 0.02], [0.5, 0.02], [0.72, 0.3], [0.78, 0.5], [0.72, 0.5], [0, 0.44]], (_x, y) => (floor(y * 14) % 2 ? MAR.palma3 : MAR.palma), { n: 22 }); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.115 * Math.sqrt(i); l.push([cos(a) * r, 0.68 - r * 0.24, sin(a) * r, [cos(a) * r, 0.9, sin(a) * r + 0.3], 0.17, C[floor(i / 2) % 5]]); } florcitas(m, l); return enCapa(arma(m)); }
export const PIEZAS = { arcoDeBoda, pasillo: () => pasillo(), lanchaDeNovios, pastelDeTortuga, pinataDeConcha, cruzDePalo, palmaEnsartada: () => palmaEnsartada(0), arcoDePalma, canastoDeFlores };
