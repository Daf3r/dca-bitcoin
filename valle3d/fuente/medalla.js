// El taller de las medallas: el mismo dibujo, en madera a medio tallar o terminado en oro y esmalte. No entra en la app: `node medallas.mjs`.
// Todo sale de un relieve pintado en un lienzo (blanco, lo alto; negro, el fondo): cada paso del tallado añade su parte.
import * as T from 'three';
import { semilla } from './util.js';

const N = 1024, C = N / 2, R = 470, { PI, cos, sin, abs, min, max } = Math, TAU = PI * 2;
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.ACESFilmicToneMapping;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
document.body.append(r.domElement);
const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c.getContext('2d', { willReadFrequently: true }); };

// ── La luz del estudio: tres ventanas y un suelo tibio, para que el oro tenga qué reflejar ──
const estudio = () => {
  const E = new T.Scene(), pon = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  E.background = new T.Color('#6b5136');
  // Lo que queda detrás de la cámara es lo que refleja una cara plana: de claro, arriba, a miel, abajo.
  for (let i = 0; i < 8; i++) pon(26, 1.75, 0, 7 - i * 1.7, 11, ['#fff6df', '#ffeec6', '#ffdf9e', '#f8c874', '#e6a852', '#c98438', '#a4622a', '#7e4720'][i], [3.4, 2.7, 2.1, 1.75, 1.4, 1.15, 0.9, 0.7][i]);
  pon(7, 4, -7, 8, 5, '#fff3da', 9); pon(2.4, 8, 9, 2, 3, '#ffe2b4', 6); pon(4, 6, -10, -1, 1, '#bcd8ff', 2.4);
  const p = new T.PMREMGenerator(r), t = p.fromScene(E, 0.035).texture;
  p.dispose();
  return t;
};
const E = new T.Scene(), cam = new T.PerspectiveCamera(16, 1, 0.5, 60);
E.environment = estudio();
const sol = new T.DirectionalLight('#fff0d2', 2.6);
sol.position.set(-3.2, 5.2, 6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 16 });
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.012;
sol.shadow.radius = 4;
E.add(sol, new T.HemisphereLight('#fff6e6', '#8a5a34', 0.5));

// ── El dibujo ──
/** El contorno: redondo el de las compras, de ocho lados con la esquina suave el del tiempo. */
const orilla = (tipo) => (a) => {
  if (tipo === 'compras') return 1;
  const q = ((a + PI / 8 + TAU) % (PI / 4)) - PI / 8, lado = cos(PI / 8) / cos(q);
  return min(lado * 1.012, 1);
};
const via = (g, f, k, n = 240) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = f(a) * k * R; g.lineTo(C + sin(a) * q, C - cos(a) * q); } g.closePath(); };
const poli = (g, l) => { g.beginPath(); for (const [x, y] of l) g.lineTo(C + x * R, C + y * R); g.closePath(); };
const PARTES = {
  canto(g, m) { via(g, m.borde, 0.985); via2(g, m.borde, 0.86); g.fill('evenodd'); },
  dibujo(g, m) {
    if (m.tipo === 'compras') {
      poli(g, [[-0.46, -0.13], [-0.25, -0.44], [-0.15, -0.31], [0.05, -0.64], [0.23, -0.36], [0.31, -0.45], [0.48, -0.13]]); g.fill();
      // Las caras de sombra y la nieve, un escalón más abajo o más arriba.
      g.globalCompositeOperation = 'source-atop';
      const ladera = (x0, x1, a, b) => { const q = g.createLinearGradient(C + x0 * R, 0, C + x1 * R, 0); q.addColorStop(0, m.gris(a)); q.addColorStop(1, m.gris(b)); return q; };
      g.fillStyle = ladera(-0.46, 0.06, 0.5, 1); g.fillRect(0, 0, N, N);
      g.fillStyle = ladera(0.02, 0.42, 1, 0.42);
      for (const l of [[[-0.25, -0.44], [-0.2, -0.3], [-0.25, -0.24], [-0.17, -0.13], [-0.02, -0.13], [-0.15, -0.31]], [[0.05, -0.64], [0.09, -0.46], [0.03, -0.38], [0.12, -0.27], [0.08, -0.13], [0.3, -0.13], [0.23, -0.36]], [[0.31, -0.45], [0.33, -0.3], [0.3, -0.22], [0.35, -0.13], [0.48, -0.13]]]) { poli(g, l); g.fill(); }
      g.fillStyle = m.gris(1);
      poli(g, [[0.05, -0.66], [-0.075, -0.465], [-0.02, -0.5], [0.01, -0.44], [0.055, -0.5], [0.1, -0.45], [0.165, -0.47]]); g.fill();
      g.globalCompositeOperation = 'source-over';
    } else for (const [x, k] of [[-0.17, 1], [0.24, 0.8]]) {
      const b = -0.13, h = 0.54 * k, w = 0.24 * k;
      poli(g, [[x - 0.035, b], [x - 0.035, b - 0.06 * k], [x - w, b - 0.06 * k], [x - w * 0.42, b - h * 0.42], [x - w * 0.74, b - h * 0.42], [x - w * 0.3, b - h * 0.7], [x - w * 0.5, b - h * 0.7], [x, b - h], [x + w * 0.5, b - h * 0.7], [x + w * 0.3, b - h * 0.7], [x + w * 0.74, b - h * 0.42], [x + w * 0.42, b - h * 0.42], [x + w, b - 0.06 * k], [x + 0.035, b - 0.06 * k], [x + 0.035, b]]);
      g.fillStyle = m.gris(1); g.fill();
      g.globalCompositeOperation = 'source-atop';
      const q = g.createLinearGradient(C + (x - w) * R, 0, C + (x + w) * R, 0); q.addColorStop(0, m.gris(0.55)); q.addColorStop(0.5, m.gris(1)); g.fillStyle = q; g.fillRect(0, 0, C + x * R, N);
      const q2 = g.createLinearGradient(C + (x - w * 0.2) * R, 0, C + (x + w) * R, 0); q2.addColorStop(0, m.gris(0.92)); q2.addColorStop(1, m.gris(0.4)); g.fillStyle = q2;
      poli(g, [[x, b - h], [x + 0.02 * k, b - h * 0.6], [x - 0.02 * k, b - h * 0.42], [x + 0.03 * k, b - h * 0.2], [x, b], [x + w * 1.2, b], [x + w * 1.2, b - h * 0.4], [x + w * 0.6, b - h]]); g.fill();
      g.globalCompositeOperation = 'source-over'; g.fillStyle = m.gris(1);
    }
  },
  /** El dorso: los tres de la montaña y el nombre del libro. El año lo escribe la app en el hueco del centro. */
  dorso(g, m) {
    for (const [x, y, k] of [[-0.31, -0.25, 0.13], [0.31, -0.25, 0.115], [0, -0.33, 0.175]]) {
      const c = (a, b, q, v) => { g.fillStyle = m.gris(v); g.beginPath(); g.arc(C + (x + a * k) * R, C + (y + b * k) * R, q * k * R, 0, TAU); g.fill(); };
      for (const s of [-1, 1]) { c(s * 0.72, -0.68, 0.4, 0.9); c(s * 0.72, -0.68, 0.2, 0.5); }
      g.fillStyle = m.gris(1); g.beginPath(); g.ellipse(C + x * R, C + y * R, 1.04 * k * R, 0.92 * k * R, 0, 0, TAU); g.fill();
      for (const s of [-1, 1]) c(s * 0.38, -0.08, 0.12, 0.2);
      g.fillStyle = m.gris(0.2); g.beginPath(); g.ellipse(C + x * R, C + (y + 0.24 * k) * R, 0.17 * k * R, 0.12 * k * R, 0, 0, TAU); g.fill();
    }
    g.fillStyle = m.gris(1);
    g.textAlign = 'center';
    g.font = `750 ${0.125 * R}px Bricolage`;
    g.letterSpacing = `${0.02 * R}px`;
    g.fillText('LIBRO DCA', C + 0.01 * R, C + 0.6 * R);
    g.letterSpacing = '0px';
  },
  numero(g, m) {
    const [n, p] = m.texto;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.font = `800 ${(n.length > 3 ? 0.5 : n.length > 2 ? 0.58 : 0.66) * R}px Bricolage`;
    g.fillText(n, C, C + 0.4 * R);
    g.font = `750 ${0.155 * R}px Bricolage`;
    g.letterSpacing = `${0.012 * R}px`;
    g.fillText(p, C + 0.006 * R, C + 0.62 * R);
    g.letterSpacing = '0px';
  },
  adorno(g, m) {
    const n = m.tipo === 'compras' ? 56 : 48;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = 0.79 * (m.tipo === 'compras' ? 1 : m.borde(a)) * R; g.beginPath(); g.arc(C + sin(a) * q, C - cos(a) * q, 0.0165 * R, 0, TAU); g.fill(); }
    if (m.grado > 1) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { // una rama de laurel a cada lado
      const a = PI / 2 + 0.62 - i * 0.2, q = 0.665 * R, x = C + s * sin(a) * q, y = C - cos(a) * q;
      for (const l of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(s * (a - PI / 2) + s * l * 0.62); g.beginPath(); g.ellipse(0, -0.05 * R, 0.022 * R, 0.054 * R, 0, 0, TAU); g.fill(); g.restore(); }
    }
    if (m.grado > 2) { const e = Array.from({ length: 10 }, (_, i) => { const a = (i * PI) / 5, q = i % 2 ? 0.032 : 0.075; return [sin(a) * q, -0.7 - cos(a) * q]; }); poli(g, e); g.fill(); }
  },
};
function via2(g, f, k, n = 240) { for (let i = n; i >= 0; i--) { const a = (i / n) * TAU, q = f(a) * k * R; const x = C + sin(a) * q, y = C - cos(a) * q; if (i === n) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); }
const ORDEN = ['canto', 'dibujo', 'numero', 'adorno'];

const grano = (() => { // la veta: rayas largas que se curvan un poco y dos nudos
  const g = lienzo(), az = semilla(7), im = g.createImageData(N, N), f = Array.from({ length: 9 }, () => [az() * 9, az() * TAU, 0.4 + az()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, d1 = Math.hypot(u - 0.27, (v - 0.7) * 0.45), d2 = Math.hypot(u - 0.84, (v - 0.2) * 0.5);
    let w = u * 15 + 0.7 * sin(v * 3.1 + 1) + 0.32 * sin(v * 7 + u * 5) + 1.4 * Math.exp(-d1 * 9) + 1.1 * Math.exp(-d2 * 11);
    const raya = 0.5 + 0.5 * sin(w * TAU), fina = f.reduce((s, [k, p, a]) => s + a * sin((u * (60 + k * 22) + 0.4 * sin(v * 4)) * 3 + p), 0) / 9;
    w = 0.86 + 0.12 * raya ** 0.6 - 0.05 * fina + 0.025 * (az() - 0.5);
    const i = (y * N + x) * 4;
    im.data[i] = 226 * w; im.data[i + 1] = 172 * (w - 0.02 * (1 - raya)); im.data[i + 2] = 110 * (w - 0.06 * (1 - raya)); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return g.canvas;
})();
const difuso = (c, px) => { const g = lienzo(); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return g.getImageData(0, 0, N, N).data; };

/** `paso`: de 0 (madera con el dibujo a lápiz) a 4 (tallada y encerada); 5, en oro y esmalte; 6, su dorso. */
function pieza({ tipo, valor, grado, texto }, paso) {
  const m = { tipo, valor, grado, texto, borde: orilla(tipo), gris: (k) => `rgb(${[k, k, k].map((x) => Math.round(255 * x))})` }, final = paso > 4, hechas = paso === 6 ? ['canto', 'dorso', 'adorno'] : paso > 3 ? ORDEN : ORDEN.slice(0, paso);
  const alto = lienzo(), piel = lienzo();
  alto.fillStyle = '#000'; alto.fillRect(0, 0, N, N);
  alto.fillStyle = '#fff';
  for (const p of hechas) { const g = lienzo(); g.fillStyle = '#fff'; PARTES[p](g, m); alto.drawImage(g.canvas, 0, 0); }
  const A = difuso(alto.canvas, final ? 2.6 : 2.2), B = difuso(alto.canvas, 15);
  const FONDO = 0, LISO = 0.8, h = new Float32Array(N * N);
  const D = difuso(alto.canvas, final ? 13 : 8);
  // Un poco de lomo: lo alto se redondea hacia su centro, y así cada figura recoge la luz.
  for (let i = 0; i < N * N; i++) h[i] = (A[i * 4] / 255) * (0.5 + 0.5 * (D[i * 4] / 255) ** 1.4);
  if (!final && hechas.length) { // los golpes de gubia del fondo
    const az = semilla(11), g = lienzo(); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2600; i++) { const x = az() * N, y = az() * N, a = 0.5 + 0.5 * az(), q = g.createLinearGradient(-9, 0, 9, 0), v = (90 + az() * 76) | 0; q.addColorStop(0, `rgba(${v},${v},${v},0)`); q.addColorStop(0.5, `rgb(${v},${v},${v})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = q; g.fillRect(-9, -26, 18, 52); g.restore(); }
    const M = difuso(g.canvas, 2);
    for (let i = 0; i < N * N; i++) h[i] += (1 - A[i * 4] / 255) * (M[i * 4] / 255 - 0.5) * (paso === 4 ? 0.1 : 0.16);
  }
  // ── El color ──
  if (final) {
    const im = piel.createImageData(N, N);
    const [er, eg, eb] = tipo === 'compras' ? [20, 62, 122] : [14, 124, 100];
    for (let i = 0; i < N * N; i++) {
      const q = max(0, min(1, (A[i * 4] / 255 - 0.16) / 0.16)), s = 0.8 + 0.2 * (1 - B[i * 4] / 255);
      im.data[i * 4] = er * s * (1 - q) + 255 * q; im.data[i * 4 + 1] = eg * s * (1 - q) + 211 * q; im.data[i * 4 + 2] = eb * s * (1 - q) + 116 * q; im.data[i * 4 + 3] = 255;
    }
    piel.putImageData(im, 0, 0);
  } else {
    piel.drawImage(grano, 0, 0);
    const im = piel.getImageData(0, 0, N, N), cera = paso === 4 ? [0.9, 0.79, 0.64] : [1, 1, 1];
    for (let i = 0; i < N * N; i++) { // lo hundido se ve más oscuro junto a la pared; lo recién cortado, más claro
      const hay = hechas.length > 1 || paso === 1, cerca = B[i * 4] / 255, t = A[i * 4] / 255, k = hay ? (1 - 0.62 * cerca * (1 - t)) * (paso === 4 ? 0.74 : 0.86) * (1 - t) + 1.1 * t : 1;
      for (let j = 0; j < 3; j++) im.data[i * 4 + j] *= k * cera[j];
    }
    piel.putImageData(im, 0, 0);
    if (paso < 4) { // lo que falta, a lápiz: el contorno repasado dos veces y las guías del compás
      piel.strokeStyle = 'rgba(66,52,46,.34)'; piel.lineWidth = 2.6;
      piel.beginPath(); for (const [a, b, c, d] of [[-0.8, 0.02, 0.8, 0.02], [0.003, -0.8, 0.003, 0.8]]) { piel.moveTo(C + a * R, C + b * R); piel.lineTo(C + c * R, C + d * R); } piel.stroke();
      const falta = lienzo(); falta.fillStyle = '#fff';
      for (const p of ORDEN.filter((x) => !hechas.includes(x))) PARTES[p](falta, m);
      const F = difuso(falta.canvas, 2.2), T2 = lienzo(), t = T2.createImageData(N, N), az = semilla(3);
      for (let i = 0; i < N * N; i++) { const q = F[i * 4 + 3] / 255, borde = max(0, 1 - abs(q - 0.5) * 2.5); t.data[i * 4] = 58; t.data[i * 4 + 1] = 47; t.data[i * 4 + 2] = 44; t.data[i * 4 + 3] = 255 * borde * (0.72 + 0.28 * az()); }
      T2.putImageData(t, 0, 0);
      piel.drawImage(T2.canvas, 0, 0);
      piel.globalAlpha = 0.35; piel.drawImage(T2.canvas, 4, -3); piel.globalAlpha = 1;
    }
  }
  const mapa = new T.CanvasTexture(piel.canvas);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  // ── La pieza: una cara en anillos que sigue el relieve, el canto y el dorso ──
  const RR = 300, SS = 960, P = [], U = [], I = [], G = final ? 0.13 : 0.15, alza = (x, y) => {
    const px = max(0, min(N - 1.01, C + x * R)), py = max(0, min(N - 1.01, C - y * R)), a = px | 0, b = py | 0, u = px - a, v = py - b, k = b * N + a;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + N] * (1 - u) + h[k + N + 1] * u) * v;
  };
  const az = semilla(valor + 5), tosco = Array.from({ length: 7 }, (_, i) => [i + 2, az() * TAU, 0.0035 * az()]);
  const radio = (a) => m.borde(a) * (final && tipo === 'compras' ? 1 + 0.0065 * cos(a * 96) : 1) + (paso === 0 ? tosco.reduce((s, [n, f, k]) => s + k * sin(a * n + f), 0) : 0);
  const RELIEVE = final ? 0.07 : 0.095, base = paso === 0 ? RELIEVE * LISO : FONDO;
  for (let i = 0; i <= RR; i++) for (let j = 0; j <= SS; j++) {
    const a = (j / SS) * TAU, q = (i / RR) * radio(a), x = sin(a) * q, y = cos(a) * q, d = 1 - i / RR, cae = d < 0.02 ? (1 - d / 0.02) ** 2 * 0.018 : 0;
    // Mientras no se talla, la cara está a la altura del canto: el relieve se saca hundiendo el fondo.
    const z = paso === 0 ? base : alza(x, y) * RELIEVE;
    P.push(x, y, G / 2 + z - cae);
    U.push((C + x * R) / N, 1 - (C - y * R) / N);
  }
  const nm = lienzo(), ni = nm.createImageData(N, N), K = (RELIEVE * R) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, en = (a, b) => h[max(0, min(N - 1, b)) * N + max(0, min(N - 1, a))], u = (x - C) / R, v = (C - y) / R, lomo = final ? 0.13 : 0.03;
    let a = paso ? (en(x - 1, y) - en(x + 1, y)) * K : 0, b = paso ? (en(x, y + 1) - en(x, y - 1)) * K : 0;
    a += u * lomo; b += v * lomo;
    const l = 127.5 / Math.hypot(a, b, 1);
    ni.data[i * 4] = 127.5 + a * l; ni.data[i * 4 + 1] = 127.5 + b * l; ni.data[i * 4 + 2] = 127.5 + l; ni.data[i * 4 + 3] = 255;
  }
  nm.putImageData(ni, 0, 0);
  const W = SS + 1;
  for (let i = 0; i < RR; i++) for (let j = 0; j < SS; j++) { const k = i * W + j; I.push(k, k + W, k + W + 1, k, k + W + 1, k + 1); }
  // El canto y el dorso, aparte, para que la luz no los mezcle con la cara.
  const c0 = P.length / 3;
  for (const [k, z] of [[1, P[(RR * W) * 3 + 2]], [1.004, G / 2 - 0.02], [1.004, -G / 2 + 0.02], [0.985, -G / 2], [0, -G / 2]]) for (let j = 0; j <= SS; j++) { const a = (j / SS) * TAU, q = radio(a) * k; P.push(sin(a) * q, cos(a) * q, z); U.push((C + sin(a) * q * R * 0.93) / N, 1 - (C - cos(a) * q * R * 0.93) / N); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < SS; j++) { const k = c0 + i * W + j; I.push(k, k + W, k + W + 1, k, k + W + 1, k + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  // La cara lleva sus normales en el dibujo del relieve, más finas que la malla; solo se redondea la orilla.
  const nn = g.attributes.normal;
  for (let i = 0; i < c0; i++) { const d = 1 - Math.floor(i / W) / RR; if (d >= 0.02) nn.setXYZ(i, 0, 0, 1); }
  const normalMap = new T.CanvasTexture(nm.canvas);
  let mat;
  if (final) {
    // Lo alto es metal; el fondo, esmalte: brilla como un vidrio encima del color.
    const t = lienzo(), im = t.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { const q = max(0, min(1, (A[i * 4] / 255 - 0.16) / 0.16)); im.data[i * 4] = 0; im.data[i * 4 + 1] = 255 * (0.24 + 0.04 * q); im.data[i * 4 + 2] = 255 * q; im.data[i * 4 + 3] = 255; }
    t.putImageData(im, 0, 0);
    const mr = new T.CanvasTexture(t.canvas);
    mat = new T.MeshPhysicalMaterial({ map: mapa, normalMap, metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.15 });
  } else mat = new T.MeshPhysicalMaterial({ map: mapa, normalMap, roughness: paso === 4 ? 0.42 : 0.78, clearcoat: paso === 4 ? 0.45 : 0, clearcoatRoughness: 0.3, envMapIntensity: 0.55 });
  const o = new T.Mesh(g, mat);
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** Las dos caídas de la cinta, con sus franjas, su pliegue y el corte en pico. */
function cinta([tela, franja], tipo) {
  const G = new T.Group();
  for (const s of [-1, 1]) {
    const g = new T.PlaneGeometry(1, 1, 40, 60), p = g.attributes.position, c = [], ca = new T.Color(tela), cb = new T.Color(franja), q = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), w = 0.44, L = 0.93 - (v > 0 ? 0.15 * (1 - abs(2 * u - 1)) * v : 0), x = (u - 0.5) * w, y = -v * L;
      p.setXYZ(i, x, y, -0.16 - 0.02 * (s + 1) + 0.028 * sin(u * 7 + v * 5) * v + 0.05 * v * v);
      const k = abs(u - 0.5); q.copy(k > 0.24 && k < 0.36 ? cb : ca); c.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.62, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new T.Color(tela).lerp(new T.Color('#fff'), 0.4), envMapIntensity: 0.5 }));
    m.position.set(s * 0.33, tipo === 'compras' ? -0.62 : -0.6, 0);
    m.rotation.z = s * 0.3;
    m.castShadow = m.receiveShadow = true;
    G.add(m);
  }
  return G;
}
window.acuna = (m, paso, { an = 300, al = 354, k = 3, y = -0.23, d = 9.2, gira = -0.16, ladea = 0.1, luz = 1 } = {}) => {
  r.setPixelRatio(1);
  r.setSize(an * k, al * k);
  r.toneMappingExposure = luz;
  cam.aspect = an / al;
  cam.position.set(0, y + 0.55, d);
  cam.lookAt(0, y, 0);
  cam.updateProjectionMatrix();
  const G = new T.Group();
  G.add(pieza(m, paso));
  if (paso > 4) G.add(cinta(m.cinta, m.tipo));
  G.rotation.set(ladea, gira, 0);
  E.add(G);
  r.render(E, cam);
  const url = r.domElement.toDataURL('image/png');
  E.remove(G);
  G.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.normalMap?.dispose(); o.material?.dispose(); });
  return url;
};
window.listo = true;
