// Los sellos, las medallas y los dibujos del Anuario y del calendario (498). No entran en la app: `retratos.mjs` les saca la foto. Las medidas son las de un oso de 100.
import * as T from 'three';
import { REFUGIO, tejado } from './aldea.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { brillo, cabana, halos, prisma, roca } from './camino.js';
import { mate } from './materiales.js';
import { follaje, puerta } from './pueblo.js';
import { pino } from './vegetacion.js';
import { mezcla, mezclaColor, Modelo, paso, ruido, semilla, tope } from './util.js';

const { PI, cos, sin, abs, min, max, hypot, sqrt } = Math, TAU = PI * 2;
const ORO = '#ffc24a', NARANJA = '#f7931a', CREMA = '#fff4de', ROJO = '#e0493c', TEAL = '#1c9c9c', VERDE = '#3fae6a', ROSA = '#f58db0', MAD = '#8a5230', PAPEL = '#ffe4ab';
const sombrea = (g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };
/** De un modelo a una pieza con sus sombras; `mat`, si no es el mate del valle. */
const hecha = (m, mat = mate()) => sombrea(new T.Mesh(m.geometria(), mat));
const junta = (...l) => { const g = new T.Group(); g.add(...l); return g; };
const luzPropia = (m, op = {}) => new T.Mesh(m.geometria(), new T.MeshBasicMaterial({ vertexColors: true, ...op }));

// ── Lo que brilla: tres ventanas y un suelo tibio que reflejar, pintados en un cielo pequeño ──
let ventanas;
const reflejo = () => {
  if (ventanas) return ventanas;
  const an = 128, al = 64, d = new Float32Array(an * al * 4), c = new T.Color();
  const luces = [[0.62, 0.74, 0.1, 0.12, '#fff3da', 7], [0.86, 0.62, 0.05, 0.2, '#ffe2b4', 4.5], [0.36, 0.5, 0.07, 0.16, '#bcd8ff', 2], [0.75, 0.9, 0.2, 0.05, '#fff8ea', 5]];
  for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) {
    const u = (x + 0.5) / an, v = (y + 0.5) / al;
    c.set(mezclaColor('#7e4720', '#fff1d2', paso(0.18, 0.86, v))).multiplyScalar(0.55 + 1.5 * paso(0.3, 0.9, v));
    for (const [a, b, w, h, k, f] of luces) c.lerp(new T.Color(k).multiplyScalar(f), (1 - paso(w * 0.7, w, abs(u - a))) * (1 - paso(h * 0.7, h, abs(v - b))));
    d.set([c.r, c.g, c.b, 1], (y * an + x) * 4);
  }
  ventanas = new T.DataTexture(d, an, al, T.RGBAFormat, T.FloatType);
  ventanas.mapping = T.EquirectangularReflectionMapping;
  ventanas.minFilter = ventanas.magFilter = T.LinearFilter;
  ventanas.needsUpdate = true;
  return ventanas;
};
const lustre = (op = {}) => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2, envMap: reflejo(), envMapIntensity: 0.3, ...op });
const metal = (op = {}) => lustre({ metalness: 1, roughness: 0.27, clearcoat: 0.3, envMapIntensity: 1.15, ...op });

// ── Formas ──
/** Una lámina por `f(u, v)`; `color(u, v)` da su tono. Se ve por los dos lados con el material `dos`. */
function tela(m, nu, nv, f, color, donde) {
  const g = new T.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color();
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; p.setXYZ(i, ...f(u, v)); k.set(typeof color === 'string' ? color : color(u, v)).toArray(c, i * 3); }
  g.computeVertexNormals();
  return m.pon(g, c, donde);
}
const dos = () => mate({ side: T.DoubleSide });
/** El papel: el mate, con algo de luz propia para que no se vea gris a la sombra. */
const papelado = () => mate({ side: T.DoubleSide, emissive: '#4a3a1e' });
const lisa = (g) => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); const q = mergeVertices(g, 1e-3); q.computeVertexNormals(); return q; };
/** Una figura plana inflada, con el canto redondo de verdad. */
const inflada = (forma, fondo, bisel, o = {}) => lisa(new T.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: true, bevelSize: o.ancho ?? bisel, bevelThickness: bisel, bevelOffset: -(o.ancho ?? bisel) * 0.6, bevelSegments: o.cortes ?? 8, curveSegments: o.curva ?? 30 }));
const figura = (l) => { const s = new T.Shape(); l.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const corazon = (k) => {
  const s = new T.Shape();
  s.moveTo(0, -0.92 * k);
  s.bezierCurveTo(-0.35 * k, -0.55 * k, -1.02 * k, -0.18 * k, -1.02 * k, 0.32 * k);
  s.bezierCurveTo(-1.02 * k, 0.72 * k, -0.74 * k, 0.95 * k, -0.48 * k, 0.95 * k);
  s.bezierCurveTo(-0.26 * k, 0.95 * k, -0.08 * k, 0.8 * k, 0, 0.58 * k);
  s.bezierCurveTo(0.08 * k, 0.8 * k, 0.26 * k, 0.95 * k, 0.48 * k, 0.95 * k);
  s.bezierCurveTo(0.74 * k, 0.95 * k, 1.02 * k, 0.72 * k, 1.02 * k, 0.32 * k);
  s.bezierCurveTo(1.02 * k, -0.18 * k, 0.35 * k, -0.55 * k, 0, -0.92 * k);
  return s;
};
const estrellaDe = (n, R, r, giro = 0) => figura(Array.from({ length: n * 2 }, (_, i) => { const a = (i * PI) / n + giro, q = i % 2 ? r : R; return [sin(a) * q, cos(a) * q]; }));
/** Una hoja con su nervio: nace en el origen y crece hacia arriba. */
function hojita(m, L, W, color, donde, { dobla = 0.2, cae = 0.25 } = {}) {
  tela(m, 8, 14, (u, v) => { const a = (u - 0.5) * 2, w = W * sin(PI * min(1, v * 1.02)) ** 0.8 * (1 - 0.35 * v); return [a * w, v * L, abs(a) * w * dobla * 2 - cae * L * v * v]; }, (u, v) => mezclaColor(Array.isArray(color) ? color[0] : color, Array.isArray(color) ? color[1] : color, tope(v * 0.7 + 0.35 * (1 - abs(u - 0.5) * 2))), donde);
}
/** La flor del maquilishuat: un embudo que se abre en cinco lóbulos rizados, con la garganta amarilla. */
function maquilishuat(m, donde, tonos = ['#ff6fae', '#ffb3d6'], abre = 1) {
  m.en(donde, () => {
    tela(m, 80, 22, (u, v) => {
      const a = u * TAU, t = paso(0.42, 1, v), l = 0.5 + 0.5 * cos(5 * a), r = (0.13 + 0.11 * paso(0, 0.45, v)) * (1 - t * 0.2) + t ** 1.5 * abre * (0.6 + 0.2 * l ** 0.6);
      return [cos(a) * r, sin(a) * r, -0.95 + v * 0.95 - 0.16 * t ** 5 * l + 0.05 * t * sin(15 * a) * t];
    }, (u, v) => (v < 0.4 ? mezclaColor('#e2589a', tonos[0], v / 0.4) : v < 0.62 ? mezclaColor('#ffcf4a', tonos[0], tope((v - 0.42) / 0.2)) : mezclaColor(tonos[0], tonos[1], tope((v - 0.6) / 0.36))));
    m.torno([[0, 0], [0.1, 0.02], [0.17, 0.12], [0.16, 0.24]], '#5f8f3f', { z: -1.08, rx: PI / 2, n: 14 });
    for (let i = 0; i < 4; i++) m.tubo([[0.05 * cos(i * 1.6), 0.05 * sin(i * 1.6), -0.6], [0.09 * cos(i * 1.6), 0.09 * sin(i * 1.6), -0.12]], 0.018, '#fff2b8', { n: 5, tramos: 4 });
  });
}
/** Una rosa: el botón y tres vueltas de pétalos que se abren. */
function rosa(m, donde, [hondo, claro]) {
  m.en(donde, () => {
    m.esfera(0.24, hondo, { y: 0.24, sy: 1.25, n: 14 });
    for (const [k, n, r, a0, b0] of [[0, 3, 0.3, 0.05, 1.7], [1, 4, 0.42, 0.28, 1.75], [2, 5, 0.56, 0.5, 1.8], [3, 6, 0.68, 0.72, 1.85]]) for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + k * 0.7, w = (TAU / n) * 1.5;
      tela(m, 9, 9, (u, v) => {
        const a = g + (u - 0.5) * w * (0.55 + 0.45 * sin(PI * min(1, v * 0.9 + 0.1))), th = mezcla(b0, a0, v), q = r * (1 + 0.16 * v ** 4 * (1 + k * 0.6) - 0.12 * (abs(u - 0.5) * 2) ** 2 * v);
        return [cos(a) * sin(th) * q, 0.22 + cos(th) * r * 0.86 - 0.08 * v ** 4 * k, sin(a) * sin(th) * q];
      }, (_u, v) => mezclaColor(hondo, claro, v ** 1.6 * (0.55 + 0.15 * k)));
    }
  });
}
/** Una llama con su corazón claro. */
const llama = (v, x, y, z, s = 1) => v.torno([[0, 0], [2.6, 1.6], [3.7, 4.6], [3.1, 8.2], [1.4, 12], [0, 15.6]], (_x, h) => mezclaColor('#ff7a12', '#ffb93a', tope(h / 13)), { x, y, z, s, n: 18 }).torno([[0, 1.2], [1.4, 2.4], [2, 4.6], [1.4, 7], [0, 9.6]], '#fff2a6', { x, y, z: z + 2.4 * s, s, n: 14 });
function caja(m, x, y, z, w, h, d, c, cinta, ry = 0) {
  m.en({ x, y, z, ry }, () => {
    m.bloque(w, h, d, c, { y: h / 2, r: 1.6 }).bloque(w + 3, h * 0.24, d + 3, mezclaColor(c, '#ffffff', 0.12), { y: h * 0.9, r: 1.5 });
    m.bloque(w * 0.2, h + 1.2, d + 3.8, cinta, { y: h / 2 + 0.4, r: 0.8 }).bloque(w + 3.8, h + 1.2, d * 0.2, cinta, { y: h / 2 + 0.4, r: 0.8 });
    for (const s of [-1, 1]) m.pon(new T.TorusGeometry(w * 0.17, w * 0.052, 9, 22), cinta, { x: s * w * 0.17, y: h * 1.02 + w * 0.13, rz: s * 0.5, sy: 0.72 });
    m.esfera(w * 0.09, cinta, { y: h * 1.02 + w * 0.07, n: 12 });
  });
}

// ── Lo acuñado: una cara redonda que sigue un relieve pintado (blanco, lo alto) ──
const N = 768, C = N / 2;
const lienzo = (n = N) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.lineJoin = g.lineCap = 'round'; return g; };
const difuso = (c, px) => { const g = lienzo(); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return g.getImageData(0, 0, N, N).data; };
/**
 * `alto(g)` pinta el relieve en un lienzo donde la pieza mide de -1 a 1 (y hacia arriba); `perfil(q, a)` suma la forma de fondo; `borde(a)`, el contorno de lo
 * que queda fuera del cuño (`cuno`); `piel(g)`, sus colores. Sale con el radio 1, mirando a +z.
 */
function acunada({ alto, piel, metalico, perfil = () => 0, borde = () => 1, cuno = 0, fondo = 0.12, relieve = 0.06, suave = 2.2, RR = 260, SS = 760, color = '#ffffff', material = lustre }) {
  const pinta = (f, base) => { const g = lienzo(); g.fillStyle = base; g.fillRect(0, 0, N, N); g.translate(C, C); g.scale(C, -C); f?.(g); return g; };
  const A = difuso(pinta(alto, '#000').canvas, suave), D = difuso(pinta(alto, '#000').canvas, suave * 4.5);
  const alza = (x, y) => {
    const px = tope(C + x * C, 0, N - 1.01), py = tope(C - y * C, 0, N - 1.01), a = px | 0, b = py | 0, u = px - a, v = py - b, k = b * N + a, e = (i) => (A[i * 4] / 255) * (0.5 + 0.5 * (D[i * 4] / 255) ** 1.3);
    return (e(k) * (1 - u) + e(k + 1) * u) * (1 - v) + (e(k + N) * (1 - u) + e(k + N + 1) * u) * v;
  };
  const P = [], U = [], I = [], W = SS + 1;
  for (let i = 0; i <= RR; i++) for (let j = 0; j <= SS; j++) {
    const a = (j / SS) * TAU, q = i / RR, r = q <= cuno ? q : cuno + ((q - cuno) / (1 - cuno)) * (borde(a) - cuno), x = sin(a) * r, y = cos(a) * r;
    P.push(x, y, perfil(q, a) + alza(x, y) * relieve);
    U.push(0.5 + x / 2, 0.5 + y / 2);
  }
  for (let i = 0; i < RR; i++) for (let j = 0; j < SS; j++) { const k = i * W + j; I.push(k, k + W + 1, k + W, k, k + 1, k + W + 1); }
  const c0 = P.length / 3; // el canto y el dorso
  for (const [k, z] of [[1, 0], [1, -fondo], [0, -fondo]]) for (let j = 0; j <= SS; j++) { const a = (j / SS) * TAU, q = borde(a) * k; P.push(sin(a) * q, cos(a) * q, k && !z ? P[(RR * W + j) * 3 + 2] : z); U.push(0.5 + (sin(a) * q) / 2.04, 0.5 + (cos(a) * q) / 2.04); }
  for (let i = 0; i < 2; i++) for (let j = 0; j < SS; j++) { const k = c0 + i * W + j; I.push(k, k + W + 1, k + W, k, k + 1, k + W + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  const n = g.attributes.normal, v = new T.Vector3(), w = new T.Vector3(); // la costura de la vuelta
  for (let i = 0; i <= RR; i++) { const a = i * W, b = a + SS; v.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, ...v); n.setXYZ(b, ...v); }
  const op = { vertexColors: false, color };
  const mapa = (f, base, srgb) => { const t = new T.CanvasTexture(pinta(f, base).canvas); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  if (piel) op.map = mapa(piel, '#fff', true);
  if (metalico) { op.metalnessMap = op.roughnessMap = mapa(metalico, '#005800'); op.metalness = 1; op.roughness = 1; }
  return sombrea(new T.Mesh(g, material(op)));
}

// ── El calendario: un objeto por fiesta, dentro de una caja de 100 × 100 con el pie en y = 0 ──
const CALENDARIO = {
  /** Año Nuevo: un cohete que revienta, con sus chispas gordas. */
  nuevo() {
    const v = new Modelo(), T4 = ['#f04e5e', '#ffb61e', '#1fb5a5', '#ef7fc0', '#4b8fe8', '#ff8a2a'];
    v.en({ y: 50 }, () => {
      for (let i = 0; i < 12; i++) v.en({ rz: (i / 12) * TAU }, () => { const c = T4[i % 6], largo = i % 2 ? 40 : 47; v.tubo([[0, 13, 0], [0, largo - 9, 0]], (t) => 1.3 + 2.1 * t, (_x, y) => mezclaColor('#ffe9a8', c, paso(14, 26, y)), { n: 12, tramos: 12 }).esfera(3.9, c, { y: largo - 3.5, n: 16 }); });
      for (let i = 0; i < 12; i++) v.en({ rz: ((i + 0.5) / 12) * TAU, z: 4 }, () => v.tubo([[0, 11, 0], [0, 23, 0]], (t) => 1 + 0.9 * t, '#ffd45e', { n: 10, tramos: 6 }).esfera(2.1, '#fff0b8', { y: 26.4, n: 12 }));
    });
    const e = new Modelo();
    e.pon(inflada(estrellaDe(5, 11, 5.2), 3, 3), '#ffc93f', { y: 50, z: 4 });
    return junta(hecha(v), hecha(e, lustre()));
  },
  /** El maquilishuat en flor: un ramillete con sus botones. */
  flor() {
    const m = new Modelo();
    for (const [x, y, z, rz, L, W] of [[-18, 34, -14, 1.25, 32, 10], [17, 30, -14, -1.35, 33, 10], [2, 26, -10, -2.75, 30, 10], [-12, 60, -20, 0.55, 34, 10], [18, 58, -20, -0.75, 34, 10]]) hojita(m, L, W, ['#2f7d46', '#6fbf5b'], { x, y, z, rz, rx: 0.12 });
    m.tubo([[4, 30, -16], [2, 14, -14], [-6, 0, -8]], (t) => 3.6 - 1.2 * t, '#7a5136', { n: 10, tramos: 12 });
    for (const [x, y, z, rx, ry, rz, s] of [[-19, 62, 2, -0.3, -0.42, 0.2, 26], [19, 65, -2, -0.36, 0.4, 0.9, 25], [2, 38, 12, 0.2, 0.05, 0.5, 29]]) maquilishuat(m, { x, y, z, rx, ry, rz, s });
    for (const [x, y, z, rz] of [[-34, 38, -4, 1.1], [35, 40, -6, -1.2], [-1, 80, -10, 0.1]]) m.en({ x, y, z, rz }, () => m.torno([[0, 0], [2.2, 1], [3.2, 5], [4.4, 11], [3.8, 16], [0, 19]], ['#d94f94', '#ff9cca'], { n: 16 }).torno([[0, -1], [2.8, 0], [3.4, 4], [2.6, 5]], '#5f8f3f', { n: 14 }));
    return hecha(m, dos());
  },
  /** El Día de la Amistad: una carta sellada con un corazón. */
  amistad() {
    const g = new T.Group(), s = new T.Group(), c = new Modelo();
    s.add(sobre({ papel: '#ffe6da', w: 92, h: 62 }));
    c.pon(inflada(corazon(17.5), 4, 5.5), '#d3122c', { x: 0, y: 31, z: 8 });
    s.add(hecha(c, lustre()));
    s.position.set(0, 8, 0);
    s.rotation.set(-0.1, 0.2, 0.07);
    const p = new Modelo();
    p.pon(inflada(corazon(9.6), 2.8, 3.8), '#e23350', { x: 30, y: 86, z: 6, rz: -0.24 }).pon(inflada(corazon(6.4), 2, 2.6), '#f2647f', { x: 7, y: 90, z: 6, rz: 0.2 });
    g.add(s, hecha(p, lustre()));
    return g;
  },
  /** Semana Santa: una alfombra de aserrín con su cruz, y una palma a cada lado. */
  santa() {
    const m = new Modelo(), az = semilla(9), W = 84, H = 62, dib = lienzo(512);
    dib.fillStyle = '#5a3492'; dib.fillRect(0, 0, 512, 512);
    const X = (x) => 256 + x * 512, Y = (y) => 256 - y * 512, disco = (x, y, r, c) => { dib.fillStyle = c; dib.beginPath(); dib.ellipse(X(x), Y(y), r * 512, r * 512 * (W / H), 0, 0, TAU); dib.fill(); }, caj = (x, y, w, h, c) => { dib.fillStyle = c; dib.fillRect(X(x - w / 2), Y(y + h / 2), w * 512, h * 512); };
    caj(0, 0, 0.93, 0.9, '#ffd25a'); caj(0, 0, 0.88, 0.83, '#8a4fc0');
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) disco(-0.44 + (i + 0.5) * (0.88 / 12), s * 0.366, 0.017, i % 2 ? '#ffffff' : '#ff7fae');
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) disco(s * 0.405, -0.28 + i * 0.112, 0.017, i % 2 ? '#ffffff' : '#ff7fae');
    for (const [x, y] of [[-0.25, 0.17], [0.25, 0.17], [-0.25, -0.17], [0.25, -0.17]]) { for (let k = 0; k < 6; k++) disco(x + cos(k * 1.047) * 0.055, y + sin(k * 1.047) * 0.055 * (W / H), 0.035, '#ff8a3a'); disco(x, y, 0.03, '#ffe58a'); }
    caj(0, 0, 0.17, 0.68, '#ffe9b0'); caj(0, 0.1, 0.44, 0.2, '#ffe9b0'); caj(0, 0, 0.11, 0.6, '#ffffff'); caj(0, 0.1, 0.38, 0.12, '#ffffff');
    const px = dib.getImageData(0, 0, 512, 512).data, tono = (u, v) => { const i = ((min(511, ((1 - v) * 512) | 0)) * 512 + min(511, (u * 512) | 0)) * 4, k = 0.93 + 0.12 * az(); return `rgb(${[0, 1, 2].map((q) => Math.round(min(255, px[i + q] * k)))})`; };
    m.en({ y: 48, rx: 0.86 - PI / 2 + 0.16 }, () => {
      tela(m, 220, 164, (u, v) => { const b = min(u, 1 - u, v, 1 - v); return [(u - 0.5) * W, (v - 0.5) * H, 3.4 * paso(0, 0.05, b) + 0.7 * ruido(u * 90, v * 66)]; }, tono);
      m.bloque(W - 1, H - 1, 1.6, '#4b2a7c', { z: -0.7, r: 0.7 });
    });
    return hecha(m);
  },
  /** El Día de la Madre: un ramo de rosas envuelto, con su lazo. */
  madre() {
    const m = new Modelo(), R = [['#c4103f', '#ff6f8e'], ['#e2487a', '#ffb6cb'], ['#cf2f22', '#ff8f78'], ['#ec9422', '#ffdf92']];
    for (const [x, y, z, rz, L] of [[-24, 58, -8, 0.95, 26], [24, 58, -8, -0.95, 26], [-15, 68, -10, 0.42, 25], [16, 68, -10, -0.42, 25], [1, 72, -12, 0.02, 24], [-26, 48, 6, 1.45, 24], [26, 48, 6, -1.45, 24]]) hojita(m, L, 8, ['#2a7a42', '#74c45e'], { x, y, z, rz });
    for (const [x, y, z, s, c, rx, rz] of [[0, 72, 0, 17, 0, 0.75, 0], [-19, 65, 4, 16, 1, 0.8, 0.35], [19, 65, 4, 16, 1, 0.8, -0.35], [-9, 53, 14, 16, 3, 1.05, 0.15], [11, 52, 14, 16, 2, 1.05, -0.15], [-28, 50, 6, 12.5, 2, 0.95, 0.55], [29, 50, 6, 12.5, 0, 0.95, -0.55]]) rosa(m, { x, y: y - 6, z, s, rx, rz }, R[c]);
    // El papel: un cono abierto por delante, dos hojas que se cruzan y, bajo el lazo, los tallos.
    tela(m, 60, 14, (u, v) => { const a = -PI * 0.14 - u * PI * 1.72, r = 6.4 + 25 * v ** 1.1, o = 1 + 0.05 * sin(a * 9) * v; return [cos(a) * r * o, 19 + v * 34, sin(a) * r * 0.62 * o]; }, (_u, v) => mezclaColor('#f2d09a', '#fff6e2', v));
    for (const s of [-1, 1]) tela(m, 16, 16, (u, v) => { const x = s * (mezcla(7, 33, v) - u * mezcla(9, 34, v)); return [x, 19 + v * 27 + (1 - u) * v * 9 - u * v * 4, 6 + 15 * v * (0.5 + 0.5 * u) + (s > 0 ? 1 : 0)]; }, (u, v) => mezclaColor(s > 0 ? '#f6d8a6' : '#e9c48c', '#fff8e8', v * 0.8 + 0.2 * (1 - u)));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4.6 * sqrt((i + 0.5) / 9); m.tubo([[cos(a) * r * 0.8, 21, sin(a) * r * 0.8], [cos(a) * r * 1.7, 2 + (i % 3) * 1.6, sin(a) * r * 1.7]], 1.35, i % 2 ? '#3f8f4c' : '#57a857', { n: 8, tramos: 2 }); }
    const l = new Modelo(), K = '#e8326f';
    l.pon(new T.TorusGeometry(7.4, 2.6, 12, 34), K, { y: 20.6, rx: PI / 2, sy: 0.92, sz: 1.5 });
    for (const s of [-1, 1]) {
      l.pon(new T.TorusGeometry(6.6, 2.5, 12, 30), '#f2598c', { x: s * 9.4, y: 22.6, z: 10.5, rz: s * 0.32, sy: 0.7, sz: 1.5 });
      tela(l, 4, 14, (u, v) => [s * (3 + v * 9 + 1.4 * sin(v * 5)) + (u - 0.5) * 6, 20 - v * 20 - (abs(u - 0.5) > 0.4 ? 1.6 : 0) * paso(0.9, 1, v), 11.4 + 1.6 * sin(v * 5)], K);
    }
    l.esfera(4.2, K, { y: 21.6, z: 11.6, sz: 0.8, n: 18 });
    return junta(hecha(m, dos()), hecha(l, dos()));
  },
  /** El Pizza Day: una pizza entera con la primera rebanada fuera. */
  pizza() {
    const m = new Modelo(), az = semilla(12), R = 41, sale = 0.36, trozo = (a0, a1, dx, dy) => m.en({ x: dx, y: dy }, () => {
      const n = max(6, Math.round((a1 - a0) * 12)), arco = (r) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cos(a) * r, sin(a) * r]; });
      m.pon(lisa(new T.ExtrudeGeometry(figura([[0, 0], ...arco(R - 2)]), { depth: 3, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 3 })), '#d98f42');
      tela(m, 40, 16, (u, v) => { const a = a0 + (a1 - a0) * (1 - u), q = v * (R - 5.5) * (1 + 0.012 * sin(a * 23)); return [cos(a) * q, sin(a) * q, 4.3 + 1.1 * ruido(cos(a) * q * 0.2 + 9, sin(a) * q * 0.2 + 9) - 1.2 * paso(0.93, 1, v)]; }, (u, v) => (v > 0.94 ? '#c83a1f' : mezclaColor('#ffc23a', '#ffe08a', ruido(u * 14 * (a1 - a0) + 3, v * 9))));
      m.tubo(arco(R - 2).map(([x, y]) => [x, y, 4.2]), (t) => 5 + 0.5 * sin(t * 40 * (a1 - a0)), (x, y) => mezclaColor('#c9772c', '#f0b35c', ruido(x * 0.28 + 40, y * 0.28 + 40)), { n: 14, tramos: n * 3 });
    });
    const a = sale, b = sale + TAU / 7, mid = (a + b) / 2;
    m.en({ y: 47, rx: -0.5, rz: 0.05 }, () => {
      trozo(b, a + TAU, 0, 0);
      trozo(a, b, cos(mid) * 9, sin(mid) * 9);
      const pone = (x, y) => { const g = Math.atan2(y, x), en = g > a && g < b; return en ? [x + cos(mid) * 9, y + sin(mid) * 9] : [x, y]; };
      for (const [q, g] of [[24, mid], [26, 1.75], [25, 2.75], [27, 3.65], [25, 4.55], [27, 5.45], [10, 3.2], [10, 5.6], [11, 1.55]]) { const [x, y] = pone(cos(g) * q, sin(g) * q); m.torno([[0, 1.5], [4.4, 1.7], [5.3, 1.2], [5.4, 0.2], [5, -0.4]], (_x, h) => (h > 1.5 ? '#d9402b' : '#a92a1c'), { x, y, z: 4.8, rx: PI / 2, n: 24 }); }
      for (const [q, g] of [[17, 2.25], [18, 4.1], [18, 5.0], [32, 2.25], [32, 4.95], [17, 0.1]]) { const [x, y] = pone(cos(g) * q, sin(g) * q); hojita(m, 8, 2.7, ['#2f8a3e', '#63b84f'], { x, y, z: 6, rz: g * 3 + az(), rx: 0.25 }, { cae: 0.1 }); }
      for (let i = 0; i < 9; i++) { const g = i * 2.4, q = 12 + (i % 3) * 8, [x, y] = pone(cos(g) * q, sin(g) * q); m.pon(new T.TorusGeometry(1.7, 0.8, 8, 14), '#3b3a4a', { x, y, z: 5.7 }); }
    });
    return hecha(m, dos());
  },
  /** El Día del Padre: una camisa doblada con su corbata. */
  padre() {
    const m = new Modelo(), k = new Modelo(), c = '#5aa2e0', o = '#3f82c4', cl = '#8cc4f2', ROJA = '#c8241f', gira = { rx: -0.1, ry: -0.2 };
    m.en(gira, () => {
      // El cuerpo, con los hombros caídos, y las mangas dobladas hacia dentro por detrás.
      m.pon(inflada(figura([[-13, 86], [-37, 75], [-36, 5], [36, 5], [37, 75], [13, 86]]), 9, 5, { ancho: 3.4 }), c, { z: -6 });
      for (const s of [-1, 1]) m.pon(inflada(figura([[s * 34, 76], [s * 42.5, 66], [s * 40, 14], [s * 33, 12]]), 5, 3, { ancho: 2.4 }), o, { z: -9 });
      m.bloque(10, 74, 2, cl, { y: 41, z: 8.6, r: 0.9 });
      for (const y of [8, 22]) m.cil(1.7, 1.7, 1.4, '#ffffff', { y, z: 10, rx: PI / 2, n: 18 });
      // El bolsillo del pecho, con su pañuelo.
      m.pon(inflada(figura([[-8.5, 9], [8.5, 9], [8.5, -6], [0, -10], [-8.5, -6]]), 0.6, 1), mezclaColor(c, cl, 0.4), { x: 21, y: 47, z: 8 }).bloque(17.4, 2.2, 1.6, cl, { x: 21, y: 55.4, z: 9.6, r: 0.7 });
      // El cuello: la tirilla por detrás y las dos puntas.
      m.pon(lisa(new T.TorusGeometry(13.5, 3.8, 12, 40)), o, { y: 86, z: -1, rx: PI / 2 - 0.1, sy: 0.6, sz: 1.5 });
      for (const s of [-1, 1]) m.pon(inflada(figura([[s * 1.4, 1], [s * 15.4, 11], [s * 24, -7], [s * 11, -17.5]]), 1.8, 1.5, { ancho: 1.2 }), '#d8ecff', { y: 81, z: 9.4, rx: 0.16 });
    });
    k.en(gira, () => {
      k.pon(inflada(figura([[-6.6, 2], [6.6, 2], [4.6, -10], [-4.6, -10]]), 2.6, 2.6), ROJA, { y: 80, z: 12.4 });
      tela(k, 16, 70, (u, v) => { const a = (u - 0.5) * 2, w = v < 0.88 ? mezcla(4.2, 9.4, v / 0.88) : 9.4 * (1 - (v - 0.88) / 0.12); return [a * w, 70 - v * 54, 13.2 + 2.2 * (1 - a * a) * (w / 9) + 0.8 * sin(v * 3)]; }, (u, v) => { const q = (v * 54 + (u - 0.5) * 12 + 40) % 13; return q < 2.8 ? '#ffc83d' : q > 5 && q < 6 ? '#fff0c4' : ROJA; });
    });
    return junta(hecha(m), hecha(k, dos()));
  },
  /** Las fiestas agostinas: la rueda. */
  feria() {
    const m = new Modelo(), v = new Modelo(), K = [ROJO, '#ffb81f', TEAL, '#ef7fc0', '#4b8fe8', '#ff8a2a', '#5fb56a', '#8a5fd0'], cy = 55, R = 36;
    for (const z of [-7, 7]) {
      m.pon(new T.TorusGeometry(R, 1.7, 10, 72), '#fff0d2', { y: cy, z }).pon(new T.TorusGeometry(R * 0.62, 0.9, 8, 48), '#f0c98a', { y: cy, z });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / 8; m.tubo([[0, cy, z], [sin(a) * R, cy + cos(a) * R, z]], 1.05, i % 2 ? ROJO : '#fff0d2', { n: 8, tramos: 1 }); }
      for (const s of [-1, 1]) m.tubo([[0, cy, z * 1.35], [s * 25, 2, z * 1.7]], 2.4, '#2c6f78', { n: 10, tramos: 1 });
      m.tubo([[-16, 21, z * 1.58], [16, 21, z * 1.58]], 1.5, '#2c6f78', { n: 8, tramos: 1 });
      m.pon(inflada(estrellaDe(8, 9.5, 6.2), 1.6, 1.5), '#ffc23a', { y: cy, z: z > 0 ? z + 2 : z - 5 });
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; v.esfera(1.35, i % 2 ? '#fff6cc' : '#ffd566', { x: sin(a) * R, y: cy + cos(a) * R, z: z + (z > 0 ? 1.7 : -1.7), n: 9 }); }
    }
    m.cil(3.2, 3.2, 22, '#7a4a2e', { y: cy, rx: PI / 2, n: 18 }).bloque(66, 4, 32, '#c98e59', { y: 2, r: 1.6 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + PI / 8, x = sin(a) * R, y = cy + cos(a) * R;
      m.cil(0.9, 0.9, 17, '#7a4a2e', { x, y, rx: PI / 2, n: 8 });
      m.en({ x, y: y - 9.6 }, () => { m.torno([[0, 0], [4.6, 0.2], [6.2, 1.6], [6.6, 5.4], [5.8, 5.4], [0, 4.6]], K[i], { n: 22 }).tubo([[-5.6, 5, 0], [-4.4, 9.4, 0], [0, 10, 0], [4.4, 9.4, 0], [5.6, 5, 0]], 0.7, '#fff0d2', { n: 7, tramos: 14 }).torno([[6.8, 9.2], [0, 13.4]], mezclaColor(K[i], '#ffffff', 0.25), { n: 22 }).torno([[0, 9], [6.8, 9.2]], K[i], { n: 22 }); });
    }
    return junta(hecha(m), v.partes.length ? luzPropia(v) : new T.Group());
  },
  /** La Independencia: la bandera azul y blanca, al viento. */
  patria() {
    const m = new Modelo(), k = new Modelo(), W = 74, H = 48, onda = (u, v) => [-31 + u * W, 46 + v * H - 3.4 * u + 2.4 * sin(u * 6.2 + 0.4) * u, 7.6 * sin(u * 7.4 - v * 0.7) * (0.25 + 0.75 * u)];
    // El escudo va en la tela: el triángulo dentro de su rueda de laurel.
    tela(m, 300, 200, onda, (u, v) => {
      const x = (u - 0.5) * W, y = (v - 0.5) * H, r = hypot(x, y), tri = y > -2.3 && y < 3.6 - abs(x) * 1.72;
      return r > 4.7 && r < 6.4 && !(y > 3.4 && abs(x) < 2.6) ? '#2f8f45' : tri ? '#f0a81c' : v < 0.334 || v > 0.666 ? '#1f55b8' : '#ffffff';
    });
    k.cil(2.4, 2.1, 96, ['#6f4526', '#a9713f'], { x: -34, y: 48, n: 16 }).esfera(4.6, '#ffc23a', { x: -34, y: 98, n: 18 }).torno([[3.2, 0], [3.4, 2], [2.4, 3.4]], '#ffc23a', { x: -34, y: 92.6, n: 16 });
    k.torno([[0, 0], [13, 0], [13.4, 2.4], [9, 5], [4.6, 6], [3.6, 9], [0, 9]], '#5f3b22', { x: -34, n: 32 });
    return junta(hecha(m, dos()), hecha(k));
  },
  /** El Día del Niño: la piñata de siete picos, con sus flecos. */
  nino() {
    const m = new Modelo(), K = ['#e9443c', '#ffb81f', '#ef6fae', '#2fa866', '#3f86e0', '#ff8424', '#8a5fd0'], cy = 49;
    m.en({ y: cy }, () => {
      const g = new T.SphereGeometry(18, 44, 40).rotateX(PI / 2), q = g.attributes.position;
      for (let i = 0; i < q.count; i++) { const z = q.getZ(i), k = 1 + 0.045 * abs(sin(z * 0.9)); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, z * 0.92); }
      g.computeVertexNormals();
      m.pon(g, (x, y, z) => ['#ff7fb8', '#fff0d2', '#ffb81f', '#fff0d2'][Math.floor((z + 18) / 3.49) % 4]);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU, c = K[i];
        m.en({ rz: -a }, () => {
          const T9 = 9;
          for (let j = 0; j < T9; j++) { const r0 = 9.6 - j * 1.02, y = 14 + j * 2.75; m.torno([[max(0.4, r0 - 2.1), 2.9], [r0, 0], [r0 + 0.5, -0.5], [max(0, r0 - 1.4), -0.2]], j % 3 === 1 ? '#fff0d2' : c, { y, n: 26 }); }
          m.torno([[1.6, 0], [0.9, 3], [0, 4.4]], c, { y: 38.4, n: 14 });
          for (let k = 0; k < 7; k++) { const b = (k - 3) * 0.2; m.tubo([[0, 41, 0], [sin(b) * 4, 45.4, (k % 3) - 1], [sin(b) * 9.4, 48.4 + (k % 2) * 1.6, (k % 3) * 1.4 - 1]], (t) => 0.95 - 0.35 * t, K[(i + 1 + (k % 2) * 2) % 7], { n: 6, tramos: 8 }); }
        });
      }
    });
    return hecha(m);
  },
  /** El Día de los Difuntos: tres velas encendidas entre flores de muerto. */
  difuntos() {
    const m = new Modelo(), v = new Modelo();
    for (const [x, z, h, r] of [[0, -3, 66, 10], [-25, 3, 47, 9], [25, 3, 38, 9]]) {
      m.torno([[0, 0], [r + 1.4, 0], [r + 0.4, 2.4], [r, 5], [r, h - 2], [r - 0.9, h], [r - 2.4, h - 0.8], [0, h - 2]], (_x, y) => mezclaColor('#ffe3a6', '#fffaf0', tope(y / h) ** 2), { x, z, n: 34 });
      for (const [a, l] of [[0.5, 11], [1.7, 17], [2.9, 8], [4.4, 13]]) m.pon(new T.CapsuleGeometry(1.7, l, 5, 10), '#fff6df', { x: x + cos(a) * (r - 0.4), y: h - l / 2 - 1.5, z: z + sin(a) * (r - 0.4) });
      m.cil(0.7, 0.6, 5, '#4a2f22', { x, y: h + 0.8, z, n: 8 });
      llama(v, x, h + 1.4, z, x ? 1.3 : 1.5);
    }
    const az = semilla(8);
    for (const [x, z, s] of [[-37, 10, 9], [-15, 16, 11], [5, 19, 11.4], [25, 16, 11], [40, 9, 9], [-28, 18, 9], [15, 23, 8.6], [35, 17, 8.4]]) m.en({ x, y: s * 0.62, z, s, rx: 0.5 }, () => {
      const c = az() > 0.45 ? ['#f0701a', '#ffb02e'] : ['#ee9a12', '#ffd95a'];
      for (let k = 0; k < 4; k++) for (let i = 0; i < 13 - k * 2; i++) { const a = (i / (13 - k * 2)) * TAU + k * 0.4, r = 0.78 - k * 0.2; m.esfera(0.27 - k * 0.02, mezclaColor(c[0], c[1], k / 3 + az() * 0.2), { x: cos(a) * r, y: 0.12 + k * 0.17, z: sin(a) * r, sy: 0.8, n: 9 }); }
      m.esfera(0.5, c[0], { y: 0.1, n: 12 });
    });
    for (const [x, z, rz] of [[-30, 22, 0.8], [30, 24, -0.8], [-3, 26, 0.2]]) hojita(m, 15, 4.4, ['#2f7d46', '#6fbf5b'], { x, y: 1.4, z, rx: 1.3, rz }, { cae: 0.05 });
    return junta(hecha(m, dos()), luzPropia(v));
  },
  /** El mercado navideño: el pino con su estrella y dos regalos. */
  mercado() {
    const m = new Modelo(), b = new Modelo(), K = ['#e9443c', '#ffc23a', '#4b8fe8', '#ef7fc0', '#fff0d2'];
    m.cil(4.4, 3.8, 14, '#7a4a2e', { y: 9, n: 16 }).torno([[0, 0], [9.4, 0], [11, 9], [11.8, 9.4], [11.6, 11], [9.8, 11], [0, 9]], '#c8452f', { n: 30 });
    const piso = (y, r, h, c) => {
      const g = new T.ConeGeometry(r, h, 60, 10, true), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = 0.5 - p.getY(i) / h, k = 1 + (0.1 * abs(sin(a * 5.5)) - 0.04) * t ** 2; p.setXYZ(i, p.getX(i) * k, p.getY(i) - 3.2 * t ** 2 * abs(sin(a * 5.5)) * 1.1, p.getZ(i) * k); }
      g.computeVertexNormals();
      m.pon(g, (x, yy, z) => mezclaColor(c, '#8fd07a', tope(0.55 - (yy / h + 0.5) * 0.5) * paso(0.5, 1.02, hypot(x, z) / r)), { y: y + h / 2 }).pon(new T.CircleGeometry(r * 0.96, 40), '#17513c', { y: y + 1, rx: PI / 2 });
    };
    piso(14, 34, 33, '#1f7a50'); piso(33, 27.5, 29, '#238558'); piso(52, 20, 24, '#2a9262'); piso(68, 12.5, 19, '#34a06c');
    for (const [y, r, n, f] of [[20, 32, 9, 0.2], [38.6, 25.6, 8, 0.5], [57, 18.4, 6, 0.1], [72, 10.6, 5, 0.6]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + f; b.esfera(3.1, K[(i + n) % 5], { x: cos(a) * r, y, z: sin(a) * r, n: 16 }); }
    for (const [y, r, h] of [[27, 27, 7], [45, 21, 6.4], [62, 14.4, 5.4]]) m.tubo(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU; return [cos(a) * r * (1 + 0.02 * sin(a * 8)), y - 1.6 * abs(sin(a * 4)) + h * 0.2 * sin(a), sin(a) * r]; }), 1.15, '#ffd25a', { n: 7, tramos: 90 });
    b.pon(inflada(estrellaDe(5, 10.6, 5), 2, 3), '#ffc93f', { y: 92, z: -1.6 });
    caja(m, -27, 0, 19, 21, 18, 18, '#d8372f', '#ffd98a', 0.3);
    caja(m, 26, 0, 22, 17, 13, 15, '#2f7fc4', '#fff0d2', -0.35);
    return junta(hecha(m), hecha(b, lustre()));
  },
  /** El cumpleaños: el pastel de dos pisos con sus velas. */
  cumple() {
    const m = new Modelo(), v = new Modelo();
    m.torno([[0, 0], [15, 0], [13, 2], [6, 5], [6, 6], [44, 7], [46, 8.6], [44, 9.6], [0, 9.6]], '#dfeaf2', { n: 60 });
    for (const [r, y, h, c, t] of [[37, 9, 27, '#f79cbd', '#fff8ec'], [25, 35.5, 23, '#fff0d6', '#f7709f']]) {
      m.torno([[0, y], [r, y], [r, y + h - 3], [r - 3, y + h], [0, y + h]], c, { n: 72 });
      m.torno([[r - 2, y + h - 5], [r + 0.9, y + h - 4], [r + 0.8, y + h - 0.8], [r - 3, y + h + 2.2], [0, y + h + 2.4]], t, { n: 72 });
      const n = Math.round(r * 0.5);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU, l = 4 + 5 * (i % 3 === 0) + 3 * (i % 2); m.pon(new T.CapsuleGeometry(2.7, l, 6, 12), t, { x: cos(a) * (r - 0.6), y: y + h - 3 - l / 2, z: sin(a) * (r - 0.6) }); }
      for (let i = 0; i < n * 2; i++) { const a = (i / n / 2) * TAU; m.esfera(2.1, i % 2 ? '#ffffff' : '#ffc23a', { x: cos(a) * (r + 0.6), y: y + 2.4, z: sin(a) * (r + 0.6), n: 12 }); }
    }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; m.torno([[0, -1], [2.6, 0.6], [3.1, 2.4], [1.8, 5], [0, 6]], '#e02f3f', { x: cos(a) * 31, y: 38, z: sin(a) * 31, n: 16 }); }
    for (const [x, z, c] of [[-12, 5, '#1fa7a0'], [0, -3, '#ffb81f'], [12, 5, '#4b8fe8']]) {
      m.cil(2.1, 2.1, 17, (_x, y) => ((y + 20) % 5.6 < 2.8 ? c : '#ffffff'), { x, y: 68, z, n: 16 }).pon(new T.CylinderGeometry(2.1, 2.1, 17, 20, 24), (px, y, pz) => ((y + 20 + Math.atan2(pz, px) * 0.9) % 5.6 < 2.8 ? c : '#ffffff'), { x, y: 68, z, s: 1.03 }).cil(0.5, 0.5, 3, '#4a2f22', { x, y: 77.6, z, n: 6 });
      llama(v, x, 78, z, 1);
    }
    return junta(hecha(m), luzPropia(v));
  },
  /** El aniversario del libro: abierto, con su cinta y una rama en flor. */
  libro() {
    const m = new Modelo(), W = 45, H = 60;
    m.en({ y: 40, rx: -0.62 }, () => {
      for (const s of [-1, 1]) {
        const lomo = (u, h) => [s * u * W, 0, h + 9.5 * sin(PI * min(1, u * 1.02) ** 0.62) * (1 - 0.35 * u) + 2.6 * u];
        m.en({ ry: s * -0.07 }, () => m.bloque(W + 4, H + 6, 2.6, '#177a80', { x: s * (W / 2 + 1), z: -1.6, r: 1.2 }));
        // El canto de las hojas y la página de encima, que se comba desde el lomo.
        for (let k = 0; k < 7; k++) tela(m, 26, 2, (u, v) => { const [x, , z] = lomo(u, 0); return [x * (1 - 0.004 * k), (v - 0.5) * (H - k * 0.3), 0.8 + (z / 1) * ((k + 1) / 7)]; }, k % 2 ? '#f1dfb8' : '#fff9e8');
        for (const v0 of [-1, 1]) tela(m, 26, 6, (u, v) => { const [x, , z] = lomo(u, 0); return [x, (v0 * H) / 2, v * (z + 0.8)]; }, (_u, v) => (Math.floor(v * 14) % 2 ? '#e6d2a6' : '#fbf0d4'));
        tela(m, 2, 6, (u, v) => [s * W, (u - 0.5) * H, v * (lomo(1, 0)[2] + 0.8)], '#eddcb2');
        if (s < 0) for (let i = 0; i < 6; i++) tela(m, 12, 1, (u, v) => { const [x, , z] = lomo(0.16 + u * (i === 5 ? 0.4 : 0.68), 0); return [x, 19 - i * 7.6 + (v - 0.5) * 1.9, z + 1.1]; }, i ? '#b99c72' : '#e0672a');
      }
      m.tubo([[0, H / 2 + 1, 2], [1, 4, 3.4], [2, -H / 2 + 2, 2], [4, -H / 2 - 9, -3], [3, -H / 2 - 17, -6]], (t) => 1.9 - 0.2 * t, '#e0352f', { n: 8, tramos: 40, sx: 1.5 });
      // La rama, posada en la página derecha.
      m.tubo([[11, -20, 9.6], [20, -4, 11.6], [28, 14, 9]], (t) => 1.7 - 0.6 * t, '#7a5136', { n: 8, tramos: 16 });
      for (const [x, y, rz] of [[16, -11, 1.0], [21, -3, -1.1], [25, 7, 0.9]]) hojita(m, 14, 4.2, ['#2f7d46', '#77c060'], { x, y, z: 11.8, rz, rx: 0.2 }, { cae: 0.12 });
      maquilishuat(m, { x: 28, y: 15, z: 19, rx: -0.15, ry: 0.1, rz: 0.4, s: 12.5 });
      maquilishuat(m, { x: 14, y: 6, z: 18, rx: 0.05, ry: -0.2, rz: 0.9, s: 9.5 });
    });
    return hecha(m, dos());
  },
  /** El halving: una moneda partida en dos. */
  halving() {
    const g = new T.Group(), R = 40, L = '#fff3d2';
    const letra = () => { // la letra entera; cada mitad se queda con lo suyo
      const m = new Modelo();
      m.bloque(7, 40, 5, L, { x: -8, r: 1.6 });
      for (const y of [-17.4, 0.4, 17.4]) m.bloque(18, 6.6, 5, L, { x: -1.4, y, r: 1.6 });
      for (const [y, r] of [[8.9, 8.5], [-8.5, 8.9]]) m.pon(new T.TorusGeometry(r, 3.1, 12, 30, PI), L, { x: 6, y, rz: -PI / 2 });
      m.bloque(9, 6.4, 5, L, { x: -13, y: 17.4, r: 1.6 }).bloque(9, 6.4, 5, L, { x: -13, y: -17.4, r: 1.6 });
      for (const x of [-5.4, 4]) for (const y of [-1, 1]) m.bloque(4.6, 9, 5, L, { x, y: y * 23, r: 1.6 });
      return m;
    };
    const raja = [[0.02, 1.02], [-0.06, 0.66], [0.07, 0.36], [-0.06, 0.05], [0.07, -0.26], [-0.05, -0.6], [0.02, -1.02]].map(([x, y]) => [x * R, y * R]);
    for (const s of [-1, 1]) {
      const m = new Modelo(), arco = (r, k = 48) => Array.from({ length: k + 1 }, (_, i) => { const a = -PI / 2 + (i / k) * PI; return [s * cos(a) * r, sin(a) * r]; }), media = (r) => figura([...raja.slice(1, -1).map(([x, y]) => [x, min(r, max(-r, y))]), ...arco(r)]);
      m.pon(new T.ExtrudeGeometry(media(R), { depth: 6, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 4, bevelOffset: -1.2 }), '#ef8a17', { z: -3 });
      m.tubo(arco(R - 4.2, 40).map(([x, y]) => [x + s * 0.4, y, 4.4]), 2.3, '#ffc24a', { n: 12, tramos: 90 });
      const e = letra().geometria(), p = e.attributes.position, uv = new Float32Array(p.count * 2), tapa = lienzo(512); // la grieta recorta la letra
      for (let i = 0; i < p.count; i++) uv.set([0.5 + p.getX(i) / 80, 0.5 + p.getY(i) / 80], i * 2);
      e.setAttribute('uv', new T.BufferAttribute(uv, 2));
      tapa.fillStyle = '#000'; tapa.fillRect(0, 0, 512, 512); tapa.fillStyle = '#fff';
      tapa.beginPath(); for (const [x, y] of [[s * 60, 60], ...raja, [s * 60, -60]]) tapa.lineTo(256 + (x + s * 0.4) * 6.4, 256 - y * 6.4); tapa.fill();
      const o = junta(hecha(m, lustre({ metalness: 0.35, roughness: 0.4 })), sombrea(new T.Mesh(e, lustre({ side: T.DoubleSide, alphaMap: new T.CanvasTexture(tapa.canvas), alphaTest: 0.5 }))));
      o.children[1].position.z = 5.4;
      o.position.set(s * 6.4, 50 + s * 3.4, 0);
      o.rotation.set(0, -s * 0.16, -s * 0.13);
      g.add(o);
    }
    return g;
  },
};

// ── Las cartas ──
/** Un triángulo de papel con la punta redonda, de `(-w/2, 0)` a `(w/2, 0)` y con la punta en `h`. */
const solapa = (w, h, r = 6) => {
  const s = new T.Shape(), q = Math.atan2(abs(h), w / 2), d = r / Math.tan(q / 1) * 0.9, sy = Math.sign(h);
  s.moveTo(-w / 2, 0);
  s.lineTo(-cos(q) * d, h - sy * sin(q) * d);
  s.quadraticCurveTo(0, h, cos(q) * d, h - sy * sin(q) * d);
  s.lineTo(w / 2, 0);
  s.closePath();
  return s;
};
const lado = (w, h, s) => figura([[s * w / 2, h], [s * w * 0.035, h * 0.45], [s * w / 2, 0]]);
/** El bolsillo del sobre por detrás: el fondo, las dos solapas de los lados y la de abajo. */
function bolsillo(m, w, h, papel, fondo = true) {
  const hondo = mezclaColor(papel, '#9a6a3a', 0.2), placaDe = (f, z, c) => m.pon(inflada(f, 0.5, 0.7, { ancho: 0.5, cortes: 3 }), c, { z });
  if (fondo) m.bloque(w, h, 4.4, papel, { y: h / 2, z: 0, r: 2.1 });
  placaDe(lado(w - 1, h - 1, -1), 2.2, mezclaColor(papel, hondo, 0.75)); placaDe(lado(w - 1, h - 1, 1), 2.2, mezclaColor(papel, hondo, 0.45));
  m.pon(inflada(solapa(w - 1.5, h * 0.64, 7), 0.6, 0.8, { ancho: 0.6, cortes: 4 }), mezclaColor(papel, hondo, 0.18), { y: 0.6, z: 3.2 });
}
function sobre({ papel = PAPEL, w = 100, h = 66 } = {}) {
  const m = new Modelo();
  bolsillo(m, w, h, papel);
  // La solapa de arriba, que cierra: algo levantada por la punta.
  m.en({ y: h - 0.4, z: 4.2, rx: -0.03 }, () => m.pon(inflada(solapa(w - 0.4, -h * 0.6, 9), 0.9, 1, { ancho: 0.8, cortes: 5 }), mezclaColor(papel, '#ffffff', 0.22)));
  return hecha(m, papelado());
}
/** El contorno de una gota de cera aplastada: redonda por dentro, con sus lenguas por fuera. */
const gota = (n) => { const az = semilla(n), f = [az() * 6, az() * 6, az() * 6], l = [0.6 + az(), 2.5 + az(), 4.4 + az()]; return (a) => { let q = 1 + 0.035 * sin(3 * a + f[0]) + 0.024 * sin(5 * a + f[1]) + 0.012 * sin(8 * a + f[2]); l.forEach((x, i) => { const d = abs(((a - x + PI + TAU) % TAU) - PI); q += [0.075, 0.05, 0.06][i] * Math.exp(-((d / [0.27, 0.2, 0.33][i]) ** 2)); }); return q * 0.93; }; };
const CERA = { roja: '#930f0c', oro: '#cf7d0e' };
const montecito = (g, x, y, k) => { // la montañita del libro, con su nieve
  const p = (l) => { g.beginPath(); l.forEach(([a, b]) => g.lineTo(x + a * k, y + b * k)); g.closePath(); g.fill(); };
  p([[-1, -0.55], [-0.36, 0.24], [-0.16, 0.02], [0.2, 0.62], [1, -0.55]]);
  g.fillStyle = '#4a4a4a';
  p([[-0.36, 0.24], [-0.22, -0.06], [-0.34, -0.2], [-0.2, -0.55], [0.02, -0.55], [-0.1, -0.12]]); p([[0.2, 0.62], [0.27, 0.2], [0.18, 0], [0.34, -0.24], [0.26, -0.55], [1, -0.55]]);
  g.fillStyle = '#fff';
};
const osito = (g, x, y, k) => { // la cabeza del oso, para el primer bitcoin entero
  const c = (a, b, r, v, ry = r) => { g.fillStyle = v; g.beginPath(); g.ellipse(x + a * k, y + b * k, r * k, ry * k, 0, 0, TAU); g.fill(); };
  for (const s of [-1, 1]) { c(s * 0.72, 0.66, 0.4, '#e2e2e2'); c(s * 0.72, 0.66, 0.2, '#777'); }
  c(0, 0, 1.05, '#fff', 0.92);
  for (const s of [-1, 1]) c(s * 0.38, 0.1, 0.12, '#222');
  c(0, -0.24, 0.18, '#222', 0.13);
  g.fillStyle = '#fff';
};
/** Un lacre: `que` va en relieve arriba del hueco (`monte`, `oso`, `carta`, `estrella`); el resto queda liso para el texto. */
function lacre(tinte = 'roja', que = 'monte', n = 5) {
  const b = gota(n), o = acunada({
    borde: b, cuno: 0.74, fondo: 0.04, relieve: 0.052, suave: 2.6, color: CERA[tinte],
    material: tinte === 'oro' ? (op) => metal({ ...op, metalness: 0.62, roughness: 0.34 }) : (op) => lustre({ ...op, roughness: 0.42, clearcoat: 0.75, clearcoatRoughness: 0.22, envMapIntensity: 0.42 }),
    // El hueco del cuño, su pared y el rodete de cera que rebosó.
    perfil: (q, a) => 0.07 + 0.03 * (1 - min(1, q / 0.62) ** 2) + 0.115 * paso(0.655, 0.73, q) + (q > 0.73 ? 0.03 * sin(PI * min(1, (q - 0.73) / 0.2)) * (1 + 0.5 * sin(4 * a + n)) : 0) - 0.185 * (1 - sqrt(max(0, 1 - tope((q - 0.84) / 0.16) ** 2))),
    alto(g) {
      g.fillStyle = g.strokeStyle = '#fff';
      g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 0.585, 0, TAU); g.stroke();
      if (que === 'monte') montecito(g, 0, 0.36, 0.23);
      if (que === 'oso') osito(g, 0, 0.36, 0.165);
      if (que === 'huella') { g.beginPath(); g.moveTo(0, 0.08); g.bezierCurveTo(0.2, 0.08, 0.36, -0.16, 0.32, -0.3); g.bezierCurveTo(0.27, -0.44, 0.1, -0.36, 0, -0.36); g.bezierCurveTo(-0.1, -0.36, -0.27, -0.44, -0.32, -0.3); g.bezierCurveTo(-0.36, -0.16, -0.2, 0.08, 0, 0.08); g.fill(); for (const [x, y, r] of [[-0.35, 0.1, 0.5], [-0.13, 0.31, 0.15], [0.13, 0.31, -0.15], [0.35, 0.1, -0.5]]) { g.beginPath(); g.ellipse(x, y, 0.088, 0.135, r, 0, TAU); g.fill(); } }
      if (que === 'carta') montecito(g, 0, 0, 0.46);
      if (que === 'estrella') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, q = i % 2 ? 0.13 : 0.46; g.lineTo(sin(a) * q, cos(a) * q); } g.closePath(); g.fill(); }
    },
  });
  o.scale.setScalar(50);
  return o;
}
/** Medio lacre roto: la misma cera, partida por una grieta. */
function mitad(s) {
  const o = lacre('roja', 'carta', 5), r = [[0.02, 1.2], [0.05, 0.6], [-0.08, 0.3], [0.07, -0.06], [-0.05, -0.4], [0.03, -0.7], [0, -1.2]], g = o.geometry.toNonIndexed(), p = g.attributes.position, x = (y) => { let i = 0; while (i < r.length - 2 && y < r[i + 1][1]) i++; return mezcla(r[i][0], r[i + 1][0], tope((y - r[i][1]) / (r[i + 1][1] - r[i][1]))); }, q = [], u = [], n = [];
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    if ((cx - x(cy)) * s > 0) for (let j = 0; j < 3; j++) { q.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j)); n.push(g.attributes.normal.getX(i + j), g.attributes.normal.getY(i + j), g.attributes.normal.getZ(i + j)); u.push(0, 0); }
  }
  const d = new T.BufferGeometry();
  d.setAttribute('position', new T.Float32BufferAttribute(q, 3)).setAttribute('normal', new T.Float32BufferAttribute(n, 3)).setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  // La pared de la rotura, más oscura.
  const m = new Modelo();
  tela(m, 60, 3, (a, b) => { const y = mezcla(0.93, -0.93, a), h = 0.02 + 0.13 * (1 - 0.5 * (abs(y) < 0.68)); return [x(y), y, mezcla(-0.03, h, b)]; }, '#8d1712');
  const e = junta(sombrea(new T.Mesh(d, o.material)), hecha(m, mate({ side: T.DoubleSide })));
  e.scale.setScalar(50);
  return e;
}
const CARTAS = {
  sobre: () => sobre(),
  /** El sobre sellado: `que` es lo que espera, una etapa (`carta`, la montañita) o una fecha (`estrella`). */
  'carta-sellada'(que = 'carta', n = 5) {
    const l = lacre('roja', que, n);
    l.scale.setScalar(14.5);
    l.position.set(0, 29.5, 7);
    l.rotation.z = que === 'carta' ? -0.14 : 0.1;
    return junta(sobre(), l);
  },
  /** El sobre abierto, en tres capas para que la carta suba entre ellas: `fondo`, `hoja` y `frente`. */
  'carta-abierta'(...capas) {
    const w = 100, h = 60, g = new T.Group(), papel = PAPEL, en = (c) => !capas.length || capas.includes(c);
    if (en('fondo')) {
      const m = new Modelo();
      m.bloque(w, h, 2, mezclaColor(papel, '#b08a58', 0.5), { y: h / 2, z: -3, r: 0.9 });
      m.pon(inflada(solapa(w - 0.6, h * 0.56, 9), 0.8, 0.9, { ancho: 0.8, cortes: 4 }), mezclaColor(papel, '#c39a63', 0.42), { y: h - 0.6, z: -4.4, rx: -0.12 });
      m.pon(inflada(solapa(w - 11, h * 0.47, 8), 0.5, 0.5, { ancho: 0.4, cortes: 3 }), '#d8574a', { y: h + 1.2, z: -3.2, rx: -0.12 });
      g.add(hecha(m, papelado()));
    }
    if (en('hoja')) {
      const m = new Modelo(), W = 76, H = 70, y0 = 22;
      tela(m, 30, 40, (u, v) => [(u - 0.5) * W, y0 + v * H, -0.6 + 1.6 * sin(v * 2.6) + 0.8 * sin(u * 3)], (_u, v) => mezclaColor('#fdeecb', '#fffaea', v));
      for (const [y, a, b] of [[80, -27, 4], [71, -27, 27], [63.4, -27, 26], [55.8, -27, 27], [48.2, -27, 25]]) m.bloque(b - a, y === 80 ? 2.6 : 1.7, 0.7, y === 80 ? '#e0672a' : '#b9a27c', { x: (a + b) / 2, y, z: 0.6 + 1.6 * sin(((y - y0) / H) * 2.6), r: 0.3 });
      g.add(hecha(m, papelado()));
    }
    if (en('frente')) {
      const m = new Modelo();
      bolsillo(m, w, h, papel, false);
      m.bloque(w, 2.4, 4.4, papel, { y: 1.2, r: 1.1 });
      g.add(hecha(m, papelado()));
    }
    for (const [k, s] of [['izq', -1], ['der', 1]]) if (en(k)) { const o = mitad(s); o.scale.setScalar(13); o.position.set(s * 5.4, 35 + (s < 0 ? 0.6 : -1), 6.4); o.rotation.z = -s * 0.3; g.add(o); }
    return g;
  },
};

// ── Oro y esmalte: el sello de cada semana y las medallas de la red ──
/** Una tinta por capas: lo que se pinta con `oro` sale metal; lo demás, esmalte liso. */
const via = (g, l, cierra = true) => { g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (cierra) g.closePath(); };
const aro = (g, r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
/** Los cuatro tonos del año: de diciembre a febrero, añil; hasta mayo, verde; hasta agosto, cobre; hasta noviembre, burdeos. */
const TONOS = [['#16348a', '#8fb8f4', '#dbeaff'], ['#0b6b48', '#9fdcae', '#e6f8d8'], ['#a9480c', '#ffc583', '#ffedc4'], ['#6e1233', '#ef9ba6', '#ffe0cf']];
// En las medidas del dibujo de la app (64 × 64), para que el punto de la semana caiga en su sendero.
const E = (l) => l.map(([x, y]) => [(x - 32) / 31, (32 - y) / 31]);
const SENDA = E([[32.2, 42.6], [24.6, 38.3], [32.5, 33.9], [26.4, 29.5], [28.4, 24.4]]);
const PAISAJE = {
  lejos: E([[10, 35], [16, 29], [20, 26], [25, 31], [31, 35], [38, 30], [42, 26.5], [47, 31], [51, 28.5], [54, 32], [54, 46], [10, 46]]),
  monte: E([[11, 45], [17, 36], [21.5, 31], [28.4, 20], [34, 29.5], [40.4, 24.6], [47, 35], [53, 45]]),
  sombraA: E([[28.4, 20], [27.6, 27], [30.4, 31], [27.6, 35], [32, 40], [30, 45], [43, 45], [34, 29.5]]), sombraB: E([[40.4, 24.6], [40.8, 30], [43.6, 34], [42, 39], [45, 45], [53, 45], [47, 35]]),
  nieveA: E([[28.4, 20], [23.7, 27.6], [26, 27], [27.4, 29.6], [29.4, 26.8], [31.2, 28.6], [32.6, 27.2]]), nieveB: E([[40.4, 24.6], [37.4, 27], [39.4, 27.6], [40.6, 29.6], [42.4, 28.4], [44, 30.4]]),
  suelo: E([[8, 43.4], [18, 41.4], [27, 42.8], [37, 41.8], [47, 43], [56, 41.8], [56, 60], [8, 60]]),
};
const PINOS = E([[15.4, 43.6], [19, 44.2], [45.4, 44.4], [49, 43.4], [41.6, 45]]);
const pinito = (g, [x, y], k) => { for (let i = 0; i < 3; i++) via2(g, x, y + i * 0.052 * k, k * (0.062 - i * 0.013), 0.085 * k); };
const via2 = (g, x, y, w, h) => { via(g, [[x - w, y], [x, y + h], [x + w, y]]); g.fill(); };
/** El sello de una semana, sin letras: el aro para el nombre, el valle y el hueco del número. */
function semana(t = 0) {
  const [hondo, cielo, claro] = TONOS[t], lat = (g) => { g.lineWidth = 0.05; via(g, SENDA, false); g.stroke(); };
  const oro = (g) => { aro(g, 0.965, 0.05); aro(g, 0.695, 0.035); };
  const o = acunada({
    fondo: 0.12, relieve: 0.075, suave: 1.7, material: lustre, perfil: (q) => (q > 0.965 ? -0.05 * ((q - 0.965) / 0.035) ** 2 : 0) + 0.03 * (1 - q * q),
    alto(g) {
      const cl = () => { g.save(); g.beginPath(); g.arc(0, 0, 0.68, 0, TAU); g.clip(); };
      cl();
      g.fillStyle = '#5a5a5a'; g.beginPath(); g.arc(0.2, 0.34, 0.17, 0, TAU); g.fill();
      g.fillStyle = '#4a4a4a'; via(g, PAISAJE.lejos); g.fill();
      g.fillStyle = '#9a9a9a'; via(g, PAISAJE.monte); g.fill();
      g.fillStyle = '#6c6c6c'; via(g, PAISAJE.sombraA); g.fill(); via(g, PAISAJE.sombraB); g.fill();
      g.fillStyle = '#bdbdbd'; via(g, PAISAJE.nieveA); g.fill(); via(g, PAISAJE.nieveB); g.fill();
      g.strokeStyle = '#d8d8d8'; lat(g);
      g.fillStyle = '#6a6a6a'; via(g, PAISAJE.suelo); g.fill();
      g.fillStyle = '#c8c8c8'; for (const q of PINOS) pinito(g, q, 1.5);
      g.restore();
      g.strokeStyle = '#fff'; oro(g);
    },
    piel(g) {
      g.fillStyle = hondo; g.fillRect(-1.1, -1.1, 2.2, 2.2);
      g.save(); g.beginPath(); g.arc(0, 0, 0.69, 0, TAU); g.clip();
      const q = g.createLinearGradient(0, 0.7, 0, -0.35); q.addColorStop(0, cielo); q.addColorStop(1, claro); g.fillStyle = q; g.fillRect(-1, -1, 2, 2);
      g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0.2, 0.34, 0.17, 0, TAU); g.fill();
      g.fillStyle = mezclaColor(cielo, '#4d7f8c', 0.55); via(g, PAISAJE.lejos); g.fill();
      g.fillStyle = '#5b8f9c'; via(g, PAISAJE.monte); g.fill();
      g.fillStyle = '#2f5f74'; via(g, PAISAJE.sombraA); g.fill(); via(g, PAISAJE.sombraB); g.fill();
      g.fillStyle = '#ffffff'; via(g, PAISAJE.nieveA); g.fill(); via(g, PAISAJE.nieveB); g.fill();
      g.strokeStyle = '#ffb52e'; lat(g);
      g.fillStyle = hondo; via(g, PAISAJE.suelo); g.fill();
      g.fillStyle = '#2f8f5a'; for (const k of PINOS) pinito(g, k, 1.5);
      g.restore();
      g.strokeStyle = '#ffc75a'; oro(g);
    },
    metalico(g) { g.strokeStyle = '#0048ff'; oro(g); },
  });
  o.scale.setScalar(50);
  return o;
}
/** La estrella de la semana con más de una compra. */
function lucero() {
  const m = new Modelo();
  m.pon(inflada(estrellaDe(5, 40, 19), 6, 11, { ancho: 9 }), '#f0a010');
  return hecha(m, metal({ metalness: 0.7 }));
}
/** Las dos caídas de una cinta, con sus franjas y el corte en pico. */
function cinta(g, [tono, franja], y = -20, largo = 62, abre = 0.3) {
  for (const s of [-1, 1]) {
    const m = new Modelo(), W = 30;
    tela(m, 40, 40, (u, v) => { const a = u - 0.5; return [a * W, -v * (largo - 11 * (1 - abs(a) * 2)), 2.2 * sin(v * 4 + s) + 1.4 * cos(a * 3)]; }, (u) => (abs(abs(u - 0.5) - 0.34) < 0.055 ? franja : tono));
    const o = hecha(m, dos());
    o.position.set(s * 13, y, -7 + s);
    o.rotation.set(0.05, s * 0.12, s * abre);
    g.add(o);
  }
}
const letra1 = (x, y, k) => [[-0.36, 0.52], [0.02, 0.86], [0.34, 0.86], [0.34, -0.86], [-0.04, -0.86], [-0.04, 0.36], [-0.2, 0.22]].map(([a, b]) => [x + a * k, y + b * k]);
const letraM = (x, y, k) => [[-0.92, -0.86], [-0.92, 0.86], [-0.5, 0.86], [0, 0.1], [0.5, 0.86], [0.92, 0.86], [0.92, -0.86], [0.54, -0.86], [0.54, 0.18], [0.14, -0.42], [-0.14, -0.42], [-0.54, 0.18], [-0.54, -0.86]].map(([a, b]) => [x + a * k, y + b * k]);
const lucerito = (g, x, y, R, n = 5, k = 0.45) => { via(g, Array.from({ length: n * 2 }, (_, i) => { const a = (i * PI) / n, q = i % 2 ? R * k : R; return [x + sin(a) * q, y + cos(a) * q]; })); g.fill(); };
/** Una medalla de oro y esmalte. `dibuja(g, gris)`: lo que sale en metal; `esmalte(g)`: los colores del fondo. */
function medalla({ dibuja, esmalte, tinte = '#06244f', cintas }) {
  const g = new T.Group(), oro = (q) => { q.strokeStyle = q.fillStyle = '#fff'; dibuja(q, (k) => { const v = Math.round(255 * k); q.fillStyle = `rgb(${v},${v},${v})`; }); };
  const o = acunada({
    fondo: 0.16, relieve: 0.075, suave: 1.9, borde: (a) => 1 + 0.006 * cos(a * 90), cuno: 0.93,
    perfil: (q) => (q > 0.96 ? -0.03 * ((q - 0.96) / 0.04) ** 2 : 0) + 0.02 * (1 - q * q), alto: (q) => { q.strokeStyle = '#fff'; aro(q, 0.93, 0.13); oro(q); },
    piel(q) { q.fillStyle = tinte; q.fillRect(-1.1, -1.1, 2.2, 2.2); esmalte?.(q); q.strokeStyle = '#ffd070'; aro(q, 0.94, 0.16); dibuja(q, () => { q.fillStyle = '#ffd070'; }, '#ffd070'); },
    metalico(q) { q.strokeStyle = '#0042ff'; aro(q, 0.94, 0.16); dibuja(q, () => { q.fillStyle = '#0042ff'; }, '#0042ff'); },
    material: (op) => lustre({ ...op, envMapIntensity: 0.95, clearcoat: 0.12, clearcoatRoughness: 0.2 }),
  });
  o.scale.setScalar(42);
  if (cintas) cinta(g, cintas);
  g.add(o);
  return g;
}
const CUATRO = { cumbre: () => medalla({ // la que enseña el guía en la tele al llegar a un hito
  cintas: ['#1c5fa8', '#ffe1b0'],
  dibuja(g, k, c) {
    k(1); g.strokeStyle = c ?? '#fff';
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; g.beginPath(); g.arc(sin(a) * 0.795, cos(a) * 0.795, 0.02, 0, TAU); g.fill(); }
    lucerito(g, 0, 0.5, 0.17);
    via(g, [[-0.68, -0.42], [-0.3, 0.06], [-0.17, -0.09], [0.08, 0.3], [0.3, 0], [0.4, 0.1], [0.68, -0.42]]); g.fill();
    k(0.45); via(g, [[0.08, 0.3], [0.3, 0], [0.4, 0.1], [0.68, -0.42], [0.24, -0.42]]); g.fill(); via(g, [[-0.3, 0.06], [-0.17, -0.09], [-0.2, -0.42]]); g.fill(); k(1);
  },
}), millon: () => medalla({
  cintas: ['#b3261e', '#ffd58a'],
  dibuja(g, k, c) {
    k(1); g.strokeStyle = c ?? '#fff';
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; g.beginPath(); g.arc(sin(a) * 0.795, cos(a) * 0.795, 0.02, 0, TAU); g.fill(); }
    lucerito(g, 0, 0.47, 0.19);
    via(g, letra1(-0.42, -0.03, 0.36)); g.fill(); via(g, letraM(0.2, -0.03, 0.36)); g.fill();
    // Los bloques, encadenados al pie.
    for (let i = -2; i < 3; i++) { g.save(); g.translate(i * 0.17, -0.53 + 0.028 * i * i); g.rotate(i * 0.12); g.fillRect(-0.058, -0.058, 0.116, 0.116); g.restore(); }
    g.lineWidth = 0.028; g.beginPath(); for (let i = -2; i <= 2; i += 0.25) g.lineTo(i * 0.17, -0.53 + 0.028 * i * i); g.stroke();
  },
}), halving: () => medalla({
  cintas: ['#1c5fa8', '#ffe1b0'],
  esmalte(g) {
    g.fillStyle = '#b3400a'; g.fillRect(-1, -1, 1, 2); g.fillStyle = '#06244f'; g.fillRect(0, -1, 1, 2);
    g.fillStyle = '#ff9d2e'; g.beginPath(); g.arc(-0.36, 0.36, 0.15, 0, TAU); g.fill();
  },
  dibuja(g, k, c) {
    k(1);
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; g.beginPath(); g.arc(sin(a) * 0.795, cos(a) * 0.795, 0.02, 0, TAU); g.fill(); }
    // La misma montaña, a la mitad de día y a la mitad de noche.
    via(g, [[-0.62, -0.32], [-0.3, 0.1], [-0.19, -0.02], [0, 0.42], [0, -0.32]]); g.fill();
    k(0.6); via(g, [[0.03, -0.32], [0.03, 0.38], [0.2, -0.02], [0.32, 0.12], [0.62, -0.32]]); g.fill();
    k(1); if (!c) { via(g, [[0.03, 0.38], [0.12, 0.16], [0.03, 0.08]]); g.fill(); }
    g.fillRect(-0.02, -0.68, 0.04, 1.36);
    lucerito(g, 0.36, 0.42, 0.12, 4, 0.32); lucerito(g, 0.2, 0.57, 0.06, 4, 0.32); lucerito(g, 0.55, 0.22, 0.07, 4, 0.32);
    // El premio, entero a un lado y partido al otro.
    for (const x of [-0.36, -0.2]) g.fillRect(x - 0.062, -0.55, 0.124, 0.124);
    g.fillRect(0.2, -0.55, 0.124, 0.124);
  },
}) };

// ── El Anuario ──
/** Una escarapela plisada con la flor de la familia. */
function escarapela() {
  const g = new T.Group();
  cinta(g, ['#1b8f86', '#ffe2a6'], -12, 60, 0.3);
  const m = new Modelo(), plisa = (r0, r1, z, a, b, n) => tela(m, n * 12, 10, (u, v) => { const t = u * TAU, f = abs(((t * n) / TAU) % 1 - 0.5) * 2, r = mezcla(r0, r1, v) * (1 + 0.025 * f * v); return [cos(t) * r, sin(t) * r, z + 4.6 * f * (0.35 + 0.65 * v) - 2 * v]; }, (u, v) => mezclaColor(a, b, tope(abs(((u * n) % 1) - 0.5) * 1.5 + (v > 0.9 ? 0.3 : 0))));
  plisa(20, 43, 0, '#d9661c', '#ffb14a', 30);
  plisa(14, 31, 5, '#ffe0a0', '#fff8e6', 24);
  m.torno([[0, 4], [17, 4], [19, 2.4], [19.4, 0]], '#1b8f86', { z: 7, rx: PI / 2, n: 60 });
  m.esfera(5, '#ffcf4a', { z: 12, n: 18 });
  maquilishuat(m, { z: 23, s: 20, rz: 0.3 }, ['#f7599f', '#ffb0d3']);
  g.add(hecha(m, dos()));
  return g;
}
/** Tres postales del valle, en abanico. `cielos`: el fondo de cada una. */
function postales() {
  const g = new T.Group();
  [['#2b3f86', '#f0a25a', -0.34, -17, -4, -8], ['#f3a05c', '#ffe0a0', 0.16, 15, 2, -4], ['#69c3d6', '#d8f2e2', -0.05, 0, -3, 0]].forEach(([a, b, rz, x, y, z]) => {
    const m = new Modelo(), W = 74, H = 52, q = lienzo(512), X = (u) => (u + 0.5) * 512, Y = (v) => (0.5 - v) * 512, P = (l, c) => { q.fillStyle = c; q.beginPath(); for (const [u, v] of l) q.lineTo(X(u), Y(v)); q.fill(); };
    const f = q.createLinearGradient(0, 0, 0, 330); f.addColorStop(0, a); f.addColorStop(1, b); q.fillStyle = f; q.fillRect(0, 0, 512, 512);
    q.fillStyle = '#fff2c0'; q.beginPath(); q.ellipse(X(-0.26), Y(0.26), 34, 48, 0, 0, TAU); q.fill();
    P([[-0.5, -0.1], [-0.3, 0.08], [-0.12, -0.04], [0.12, 0.38], [0.24, 0.16], [0.32, 0.24], [0.5, -0.02], [0.5, -0.5], [-0.5, -0.5]], '#4b7f8e'); P([[0.12, 0.38], [0.1, 0.16], [0.18, 0.02], [0.12, -0.2], [0.5, -0.2], [0.5, -0.02], [0.32, 0.24], [0.24, 0.16]], '#2f5f72'); P([[0.12, 0.38], [0.03, 0.2], [0.09, 0.23], [0.12, 0.16], [0.17, 0.23], [0.205, 0.22]], '#ffffff');
    P([[-0.5, -0.08], [-0.2, -0.14], [0.1, -0.1], [0.5, -0.18], [0.5, -0.5], [-0.5, -0.5]], '#4f9a56'); P([[-0.5, -0.3], [0, -0.24], [0.5, -0.34], [0.5, -0.5], [-0.5, -0.5]], '#2f7a4c');
    for (const [u, v, k] of [[-0.4, -0.16, 1], [-0.3, -0.2, 1.2], [0.36, -0.22, 1.1], [0.44, -0.18, 0.9]]) for (let i = 0; i < 3; i++) P([[u - 0.055 * k * (1 - i * 0.24), v + i * 0.06 * k], [u, v + (i * 0.06 + 0.11) * k], [u + 0.055 * k * (1 - i * 0.24), v + i * 0.06 * k]], '#1d5a45');
    const px = q.getImageData(0, 0, 512, 512).data;
    m.bloque(W, H, 1.8, '#fff8e8', { r: 0.8 });
    tela(m, 180, 130, (u, v) => [(u - 0.5) * (W - 7), (v - 0.5) * (H - 7), 1.05], (u, v) => { const i = (min(511, ((1 - v) * 512) | 0) * 512 + min(511, (u * 512) | 0)) * 4; return `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`; });
    const o = hecha(m, mate({ emissive: '#1c1a14' }));
    o.position.set(x, y, z);
    o.rotation.z = rz;
    g.add(o);
  });
  return g;
}
/** Las piedritas de río: de una a cinco, en equilibrio. */
const PILA = [[24, 9.6, 0, '#3f566f', '#7f98b3', 3], [19.4, 8.6, 2.4, '#a35a28', '#e2935a', 8], [15.6, 7.8, -2, '#1f7068', '#58ad9b', 14], [12.4, 6.8, 1.6, '#5d5a78', '#9a97b8', 21], [9.4, 6, -0.6, '#b9742f', '#efb56e', 27]];
function piedras(n = 1) {
  const m = new Modelo(), l = n === 1 ? [[27, 17, 0, '#3f566f', '#8ba3bd', 3]] : PILA.slice(0, n);
  let y = 0;
  for (const [i, [rx, ry, dx, a, b, f]] of l.entries()) {
    const g = lisa(new T.IcosahedronGeometry(1, 24)), p = g.attributes.position, az = semilla(f * 7), giro = az() * 6, C = new Float32Array(p.count * 3), k = new T.Color(), veta = i === l.length - 1;
    for (let q = 0; q < p.count; q++) {
      const [x, yy, z] = [p.getX(q), p.getY(q), p.getZ(q)], e = 0.9 + 0.2 * ruido(x * 1.1 + f, z * 1.1 + yy * 0.8 + f), w = sin((x * cos(giro) + z * sin(giro)) * 1.1 + yy * 2.6 + 0.5 * ruido(x * 2 + f, z * 2)) - 0.1;
      p.setXYZ(q, x * rx * e, Math.sign(yy) * abs(yy) ** 0.86 * ry * e, z * rx * 0.8 * e);
      k.set(veta && abs(w) < 0.075 ? '#fff6e6' : mezclaColor(a, b, tope(0.5 + 0.5 * yy + 0.26 * (ruido(x * 7 + f, z * 7 + yy * 7) - 0.5)))).toArray(C, q * 3);
    }
    g.computeVertexNormals();
    y += ry * 0.94;
    m.pon(g, C, { x: dx, y, ry: f, rz: (i % 2 ? -1 : 1) * 0.035 });
    y += ry * 0.84;
  }
  return hecha(m, lustre({ roughness: 0.62, clearcoat: 0.18, clearcoatRoughness: 0.5 }));
}
/** Los cuatro árboles de los aniversarios, con su tierra. */
const ARBOLES = {
  tierra(m, az) {
    m.torno([[0, 4.6], [16, 4], [27, 2.2], [32, 0], [30, -2.4], [0, -3]].reverse(), (x, y) => (y > 1.4 ? '#6fae4e' : y > -0.4 ? '#5a9a45' : '#7a5136'), { n: 60, sz: 0.66 });
    for (let i = 0; i < 26; i++) { const a = az() * TAU, r = 10 + az() * 19; hojita(m, 4 + az() * 3.4, 1.1, ['#4f8f3f', '#a9d670'], { x: cos(a) * r, y: 2, z: sin(a) * r * 0.62, ry: az() * 6, rx: 0.2, rz: (az() - 0.5) * 0.7 }, { cae: 0.2 }); }
    for (const [x, z, s, c] of [[-20, 9, 3.4, '#9aa7ad'], [-15.6, 11.6, 2.2, '#b9c3c6'], [21, 8, 2.8, '#a3afb4']]) m.pon(new T.DodecahedronGeometry(s, 1), c, { x, y: 1.8, z, sy: 0.7, ry: s });
  },
  0(m, h, az) { // maquilishuat
    m.tubo([[0, 2, 0], [1.4, 13, 0], [-0.4, 24, 0], [0, 33, 0]], (t) => 5.2 - 2.6 * t + 2.4 * (1 - t) ** 6, ['#5f4232', '#9a7355'], { n: 14, tramos: 30 });
    for (const [x, y, z] of [[-19, 52, 4], [18, 54, 2], [-8, 60, -8], [9, 60, 8]]) m.tubo([[0, 27, 0], [x * 0.42, 39, z * 0.5], [x, y, z]], (t) => 3.2 - 2 * t, '#8a6549', { n: 9, tramos: 14 });
    for (const [x, y, z, r] of [[0, 70, 0, 19], [-20, 60, 3, 15], [20, 61, 1, 15.6], [-11, 78, -5, 13], [12, 78, -4, 13.4], [-8, 59, 13, 13.6], [11, 60, 13, 13], [1, 84, 0, 10.6], [-29, 54, 0, 8.6], [30, 55, -1, 8.4]]) follaje(h, x, y, z, r, ['#cf3d86', '#ff9fce'], Math.round(x + y));
    for (let i = 0; i < 30; i++) { const a = az() * TAU, r = 7 + az() * 21; m.esfera(1.15, i % 3 ? '#ff9ccb' : '#ffd0e6', { x: cos(a) * r, y: 4.4 - r * 0.09, z: sin(a) * r * 0.62, sy: 0.45, n: 7 }); }
  },
  1(m, h, az) { // flor de izote: una vara, sus espadas y el penacho blanco
    for (const [x, z, H, k, rz] of [[2, 0, 44, 1, -0.05], [-15, 5, 24, 0.76, 0.16]]) {
      const px = x - sin(rz) * H;
      m.tubo([[x, 2, z], [x * 0.5 + px * 0.5 + 0.8, H * 0.55, z], [px, H, z]], (t) => (4.6 - 1.2 * t + 1.6 * (1 - t) ** 5) * k * (1 + 0.05 * sin(t * 60)), ['#6b4c34', '#b08a5f'], { n: 14, tramos: 46 });
      for (let i = 0; i < 58; i++) { const t = i / 58, a = i * 2.4, cae = 1.95 - 1.75 * t, L = (29 - 7 * t) * k; hojita(m, L, 2.5 * k, ['#2a7a4c', i % 3 ? '#74c078' : '#9ad68c'], { x: px, y: H - 4 * k + t * 7 * k, z, ry: a, rx: cae }, { dobla: 0.35, cae: -0.12 }); }
      m.tubo([[px, H, z], [px, H + 41 * k, z]], 1.3 * k, '#8fbf6a', { n: 8, tramos: 2 });
      for (let i = 0; i < 64; i++) { const t = i / 64, a = i * 2.4, r = (9.4 * (1 - t) ** 0.7 + 1.4) * k; m.torno([[0, 0], [1.5, 0.6], [2.5, 2.8], [2.1, 4.8], [2.7, 6.2], [1.6, 5.2], [0, 3.6]], ['#fff3cf', '#ffffff'], { x: px + cos(a) * r, y: H + (14 + t * 29) * k + 1.5, z: z + sin(a) * r, rx: PI + sin(a) * 0.5, rz: -cos(a) * 0.5, s: k * (1.05 - 0.3 * t), n: 10 }); }
    }
  },
  2(m, h, az) { // bálsamo: alto y de copa ovalada
    m.tubo([[0, 2, 0], [0.8, 26, 0], [0, 58, 0]], (t) => 4.4 - 2.2 * t + 2.2 * (1 - t) ** 7, ['#7a6a5c', '#c2b09a'], { n: 14, tramos: 30 });
    for (const [x, y, z] of [[-10, 52, 3], [11, 56, 2], [-7, 66, -3]]) m.tubo([[0, y - 17, 0], [x * 0.6, y - 7, z * 0.6], [x, y, z]], (t) => 2 - 1.1 * t, '#a3917b', { n: 8, tramos: 10 });
    for (const [x, y, z, r] of [[0, 58, 4, 15], [-12, 52, 2, 11.6], [12, 54, 1, 11.8], [-9, 67, -1, 13], [10, 69, 0, 12.6], [0, 80, 0, 12.6], [-5, 76, 5, 9.6], [5, 60, 10, 10], [1, 90, 0, 7.8], [-3, 46, 9, 8.6]]) follaje(h, x, y, z, r, ['#1f6b4a', '#6fbb64'], Math.round(x + y));
    for (let i = 0; i < 26; i++) { const a = i * 2.4, t = i / 26, r = 15 * sin(PI * (0.2 + 0.7 * t)) + 1.6; m.esfera(1.35, '#ffe9a0', { x: cos(a) * r, y: 48 + t * 44, z: abs(sin(a)) * r + 3, n: 8 }); }
  },
  3(m, h, az) { // ceiba: contrafuertes y copa ancha
    const g = new T.CylinderGeometry(1, 1, 1, 80, 40).translate(0, 0.5, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = hypot(p.getX(i), p.getZ(i)), raiz = max(0, cos(a * 5 + 0.7)) ** 1.5 * 11 * (1 - min(1, t * 2.2)) ** 2.2, r = q * (6.4 - t * 1.6 + (1 - min(1, t * 5)) ** 2 * 1.6 + raiz + paso(0.8, 1, t) * 1.8); p.setXYZ(i, cos(a) * r, t * 45 + 0.6, sin(a) * r * 0.86); }
    g.computeVertexNormals();
    m.pon(g, ['#7d6754', '#bfa583']);
    const ram = [[-30, 63, 3], [-16, 71, -7], [2, 74, 4], [18, 70, -6], [31, 62, 3], [6, 63, 13], [-10, 62, 12]];
    for (const [x, y, z] of ram) m.tubo([[x * 0.06, 40, z * 0.06], [x * 0.36, 51, z * 0.4], [x * 0.84, y * 0.93, z * 0.85]], (t) => 4 - 2.7 * t, '#9a8067', { n: 9, tramos: 14 });
    for (const [x, y, z] of ram) for (let i = 0; i < 5; i++) follaje(h, x * 0.93 + (i ? (az() - 0.5) * 21 : 0), y + (i ? (az() - 0.4) * 9 : 0), z + (i ? (az() - 0.5) * 17 : 0), i ? 6.4 + az() * 3 : 12.4, ['#2f7d46', '#86c25c'], i + Math.round(x));
  },
};
function arbol(i = 0) {
  const m = new Modelo(), h = new Modelo(), az = semilla(17 + i);
  ARBOLES.tierra(m, az);
  ARBOLES[i](m, h, az);
  return junta(hecha(m, dos()), ...(h.partes.length ? [hecha(h)] : []));
}

// ── Los refugios de las cumbres más altas, para el libro de firmas. En metros, con el pie en y = 0 y mirando al frente ──
const VENTANA = '#4c7f8a';
/** Una ventana con su marco; el vidrio va aparte y se enciende de noche. */
const vano = (m, v, x, y, z, w, h, marco = '#fff0d2', arco = false) => {
  m.bloque(w + 0.26, h + 0.26, 0.16, marco, { x, y, z, r: 0.05 });
  v.caja(w, h, 0.1, VENTANA, { x, y, z: z + 0.06 });
  if (arco) { m.cil(w / 2 + 0.13, w / 2 + 0.13, 0.16, marco, { x, y: y + h / 2, z, rx: PI / 2, n: 24 }); v.cil(w / 2, w / 2, 0.1, VENTANA, { x, y: y + h / 2, z: z + 0.06, rx: PI / 2, n: 24 }); }
  m.bloque(0.07, h + (arco ? w / 2 : 0), 0.1, marco, { x, y: y + (arco ? w / 4 : 0), z: z + 0.12, r: 0.02 }).bloque(w, 0.07, 0.1, marco, { x, y, z: z + 0.12, r: 0.02 });
};
const claro = (m, w = 6.4, d = 3.9) => {
  m.pon(new T.CylinderGeometry(1, 1.05, 0.34, 56), ['#b79a68', '#cdb27c'], { y: -0.02, sx: w, sz: d });
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; m.bloque(1, 0.42, 0.5, i % 3 ? '#9aa6a8' : '#84959c', { x: cos(a) * w, z: sin(a) * d, ry: -a + PI / 2 + (i % 2 ? 0.12 : -0.1), r: 0.14 }); }
  for (const [x, z, k] of [[-w + 1, 1.6, 1], [w - 1.1, 1.8, 0.9]]) follaje(m, x, 0.4 * k, z, 0.75 * k, ['#3d7f3f', '#8cc45f'], Math.round(x), true);
};
const CASAS = {
  /** La cabaña del bosque, con su leña y su farol. */
  cabana(m, v, h) {
    if (REFUGIO) REFUGIO(m, v); else m.en({ x: -0.3, y: 0.16, z: -0.6, s: 1.42 }, () => v.en({ x: -0.3, y: 0.16, z: -0.6, s: 1.42 }, () => cabana(m, v)));
    for (let f = 0; f < 3; f++) for (let i = 0; i < 4 - f; i++) m.cil(0.21, 0.21, 1.15, i % 2 ? '#a8683a' : '#c08a55', { x: 4.1 + (i + f / 2) * 0.43, y: 0.42 + f * 0.37, z: 0.5, rx: PI / 2, n: 14 }).cil(0.15, 0.15, 1.17, '#ecc98f', { x: 4.1 + (i + f / 2) * 0.43, y: 0.42 + f * 0.37, z: 0.5, rx: PI / 2, n: 14 });
    m.cil(0.09, 0.12, 2.9, '#27475a', { x: -4.6, y: 1.6, z: 1.6, n: 10 }).cil(0.06, 0.32, 0.26, '#27475a', { x: -4.6, y: 3.6, z: 1.6, n: 12 }).cil(0.24, 0.2, 0.09, '#27475a', { x: -4.6, y: 3.04, z: 1.6, n: 12 });
    v.cil(0.23, 0.18, 0.44, '#ffdf96', { x: -4.6, y: 3.28, z: 1.6, n: 12 });
    h.push([-0.2, 2, 2.4, 4.4], [-4.6, 3.3, 1.8, 2.4]);
  },
  /** El observatorio: la cúpula azul con su rendija y el telescopio dorado, como el de la cumbre del valle. */
  observatorio(m, v, h) {
    const AZ = '#1f4d6d', CRE = '#f3e2bb', ORO = '#f2b544', o = { x: -0.7, y: 0.14, z: -0.4, s: 2 };
    m.en(o, () => {
      m.cil(1.78, 1.72, 0.3, '#c6b48d', { y: 0.12, n: 48 }).cil(1.55, 1.5, 1.35, CRE, { y: 0.92, n: 48 }).cil(1.66, 1.66, 0.2, ORO, { y: 1.68, n: 48 });
      m.torno([[1.58, 0], [1.55, 0.4], [1.36, 0.86], [1.02, 1.24], [0.55, 1.47], [0, 1.55]], [AZ, '#2f6d92'], { y: 1.76, n: 48 });
      for (const a of [0.9, 1.9, 3.4, 4.6, 5.6]) m.en({ y: 1.76, ry: a }, () => m.tubo([[1.6, 0.02, 0], [1.57, 0.42, 0], [1.38, 0.88, 0], [1.03, 1.27, 0], [0.55, 1.5, 0]], 0.035, '#3d7396', { n: 6, tramos: 24 }));
      m.en({ y: 1.76, ry: -0.62 }, () => {
        m.tubo([[1.56, 0.3, 0], [1.38, 0.86, 0], [1.03, 1.25, 0], [0.4, 1.53, 0]], 0.2, '#10293d', { n: 8, tramos: 24 });
        m.tubo([[0.7, 0.75, 0], [1.65, 1.4, 0]], 0.24, ORO, { n: 20, tramos: 2, tapas: false }).tubo([[1.6, 1.365, 0], [2.15, 1.74, 0]], 0.31, '#ffd27a', { n: 20, tramos: 2, tapas: false }).esfera(0.27, '#7fd0e8', { x: 2.12, y: 1.72, n: 16 }).tubo([[1.55, 1.33, 0], [1.68, 1.42, 0]], 0.35, '#b97f22', { n: 20, tramos: 1, tapas: false });
      });
      puerta(m, 0, 1.5, 0.72, 1.25, '#6a3a1e', { enArco: true, marco: ORO });
      for (const a of [-0.8, 0.8]) m.en({ ry: a }, () => v.en(o, () => v.en({ ry: a }, () => vano(m, v, 0, 1.02, 1.46, 0.4, 0.5, ORO))));
    });
    h.push([-3.6, 2.2, 2.2, 2.6], [2.2, 2.2, 2.2, 2.6]);
  },
  /** La biblioteca: piedra clara, columnas y un libro abierto en el frontón. */
  biblioteca(m, v, h) {
    const P = '#f1dfbb', S = '#d9c193', T2 = '#8c3b3b';
    for (let i = 0; i < 3; i++) m.bloque(8.6 - i * 0.5, 0.24, 1.6 - i * 0.36, i % 2 ? S : P, { y: 0.24 + i * 0.22, z: 2.7 - i * 0.18, r: 0.05 });
    m.bloque(8.4, 4.4, 4, P, { y: 2.9, z: -0.3, r: 0.1 }).bloque(8.9, 0.42, 4.6, S, { y: 5.2, z: -0.1, r: 0.1 });
    m.pon(prisma(9.2, 2, 4.9), T2, { y: 5.4, z: -0.1 }).pon(prisma(7.4, 1.5, 0.3), P, { y: 5.46, z: 2.3 });
    for (const x of [-3.6, -1.35, 1.35, 3.6]) m.cil(0.34, 0.3, 3.7, '#fff3da', { x, y: 2.9, z: 2.1, n: 20 }).bloque(0.9, 0.26, 0.9, S, { x, y: 1, z: 2.1, r: 0.06 }).bloque(0.9, 0.26, 0.9, S, { x, y: 4.86, z: 2.1, r: 0.06 });
    puerta(m, 0, 1.78, 1.5, 2.7, '#7a4526', { enArco: true, marco: S });
    for (const x of [-2.5, 2.5]) vano(m, v, x, 2.7, 1.74, 1.05, 1.7, '#fff3da', true);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tela(m, 6, 1, (a, b) => [s * a * 1.05, 5.86 + b * 0.78 + 0.1 * sin(a * PI) - i * 0.02, 2.56 + 0.14 * sin(a * PI) - i * 0.03], i ? '#e2cf9f' : '#fffaf0');
    m.bloque(0.12, 0.86, 0.12, NARANJA, { y: 6.2, z: 2.66, r: 0.03 });
    h.push([-2.5, 3, 2.6, 2.6], [2.5, 3, 2.6, 2.6]);
  },
  /** La torre del reloj: la aguja, la esfera encendida y su casita al lado. */
  reloj(m, v, h) {
    const P = '#e9c98f', S = '#c79a5a', A = '#2c4f8f';
    m.bloque(3.2, 8.2, 3.2, P, { x: -0.6, y: 4.3, r: 0.12 }).bloque(3.7, 0.4, 3.7, S, { x: -0.6, y: 0.5, r: 0.1 }).bloque(3.7, 0.36, 3.7, S, { x: -0.6, y: 5.2, r: 0.1 }).bloque(3.8, 0.4, 3.8, S, { x: -0.6, y: 8.5, r: 0.1 });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) m.bloque(0.5, 0.36, 0.3, i % 2 ? '#fff0d2' : S, { x: -0.6 + s * 1.5, y: 1 + i * 0.46, z: 1.52, r: 0.05 });
    m.pon(new T.ConeGeometry(2.9, 3.4, 4), [A, '#4f7fc4'], { x: -0.6, y: 10.4, ry: PI / 4 }).esfera(0.26, '#ffc23a', { x: -0.6, y: 12.2, n: 14 }).cil(0.07, 0.07, 0.9, '#ffc23a', { x: -0.6, y: 12.6, n: 8 });
    m.cil(1.28, 1.28, 0.24, '#c8862c', { x: -0.6, y: 6.85, z: 1.66, rx: PI / 2, n: 44 });
    v.cil(1.08, 1.08, 0.2, '#fff6df', { x: -0.6, y: 6.85, z: 1.76, rx: PI / 2, n: 44 });
    const r = new Modelo();
    for (let i = 0; i < 12; i++) m.en({ x: -0.6, y: 6.85, z: 1.9, rz: (i / 12) * TAU }, () => m.bloque(0.08, i % 3 ? 0.16 : 0.28, 0.04, '#33405e', { y: 0.86, r: 0.01 }));
    m.en({ x: -0.6, y: 6.85, z: 1.94, rz: 0.95 }, () => m.bloque(0.13, 0.62, 0.05, '#33405e', { y: 0.26, r: 0.02 })).en({ x: -0.6, y: 6.85, z: 1.98, rz: -0.95 }, () => m.bloque(0.1, 0.86, 0.05, '#33405e', { y: 0.38, r: 0.02 }));
    void r;
    puerta(m, -0.6, 1.66, 1.2, 2.2, '#7a3f2a', { enArco: true, marco: S });
    vano(m, v, -0.6, 3.9, 1.6, 0.7, 0.9, '#fff0d2', true);
    m.bloque(3.6, 2.6, 3, '#d8785a', { x: 2.8, y: 1.5, z: -0.1, r: 0.08 });
    m.en({ x: 2.8, y: 2.8, z: -0.1 }, () => tejado(m, 4.2, 3.6, 1.5));
    vano(m, v, 2.9, 1.7, 1.44, 1, 1);
    h.push([-0.6, 6.9, 2.6, 4.4], [2.9, 1.7, 2.2, 2]);
  },
  /** El puente de las nubes: dos torres, los cables y un mar de nubes debajo. */
  puente(m, v, h) {
    const P = '#c9b48e', S = '#a98e64', R = '#b5453a', D = 3.4;
    for (const s of [-1, 1]) {
      for (const z of [-0.95, 0.95]) m.bloque(1, 8.2, 0.7, P, { x: s * D, y: 4, z, r: 0.1 });
      m.bloque(1.2, 0.7, 2.9, S, { x: s * D, y: 8, r: 0.1 }).bloque(1.1, 0.5, 2.7, S, { x: s * D, y: 5.4, r: 0.1 }).pon(new T.ConeGeometry(1.4, 1.5, 4), [R, '#d9694f'], { x: s * D, y: 9.1, ry: PI / 4, sz: 1.25 }).esfera(0.16, '#ffc23a', { x: s * D, y: 9.95, n: 12 });
// Las dos orillas: un peñón con su hierba y unos pinos.
      for (const [x, y, z, k, q, t] of [[7.5, 0.7, 0.2, 2.3, 0, '#8f959c'], [6.7, 0.6, 1.2, 1.7, 2, '#a3a49e'], [8.9, 0.3, 0.9, 1.7, 3, '#8a9096'], [7.9, 1.7, -0.7, 1.9, 4, '#979ba0'], [6.6, 1.7, -0.3, 1.5, 1, '#a8a69c']]) m.pon(roca(q), t, { x: s * x, y, z, s: k, ry: s * q });
      m.pon(new T.SphereGeometry(1, 26, 12, 0, TAU, 0, PI / 2), ['#5f9a4c', '#8cc45f'], { x: s * 7.4, y: 2.72, z: 0, sx: 2, sy: 0.55, sz: 1.5 });
      for (const [x, z, k] of [[8.1, -0.3, 1.05], [7.2, -0.9, 0.8], [8.9, -0.6, 0.7]]) m.pon(pino(), ['#2c6b4a', '#4f9a62'], { x: s * x, y: 2.9, z, s: k });
      v.cil(0.22, 0.17, 0.44, '#ffdf96', { x: s * D, y: 4.5, z: 1.5, n: 12 }); m.cil(0.04, 0.28, 0.2, '#27475a', { x: s * D, y: 4.82, z: 1.5, n: 12 });
      h.push([s * D, 4.5, 1.7, 2.6]);
    }
    const y = (x) => 3.25 + 0.5 * cos((x / 7) * PI / 2);
    for (let i = 0; i < 40; i++) { const x = -5.9 + i * 0.303; m.bloque(0.26, 0.16, 2.1, i % 3 ? '#c98f52' : '#b47a40', { x, y: y(x), r: 0.03 }); }
    for (const z of [-1.05, 1.05]) {
      const cae = (x) => (abs(x) < D ? 4.7 + 3.2 * (x / D) ** 2 : 7.9 - 3.7 * ((abs(x) - D) / 2.6));
      m.tubo(Array.from({ length: 33 }, (_, i) => { const x = -6 + i * 0.375; return [x, cae(x), z]; }), 0.09, '#5a3a2a', { n: 7, tramos: 90 }).tubo(Array.from({ length: 13 }, (_, i) => [-5.9 + i * 0.985, y(-5.9 + i * 0.985) + 0.85, z]), 0.06, '#e6cf9c', { n: 6, tramos: 40 });
      for (let i = 0; i < 21; i++) { const x = -5.8 + i * 0.58; if (cae(x) > y(x) + 0.5) m.tubo([[x, y(x), z], [x, cae(x), z]], 0.035, '#5a3a2a', { n: 5, tramos: 1, tapas: false }); }
    }
    const az = semilla(5);
    for (const [n, z, k0] of [[15, -1.6, 1.15], [17, 1.9, 0.95], [21, 3.1, 0.62]]) for (let i = 0; i < n; i++) { const x = -6.4 + (i / (n - 1)) * 12.8, k = k0 * (0.75 + az() * 0.5); m.esfera(k, ['#d5e5f0', '#ffffff'], { x, y: 0.25 + k * 0.35 + az() * 0.25, z: z + az() * 0.5, sx: 1.25, sy: 0.72, n: 20 }); }
  },
  /** El planetario: la cúpula con sus constelaciones y un planeta anillado arriba. */
  planetario(m, v, h) {
    const P = '#cdb9e0', S = '#8f78b5', A = '#3a4d92';
    m.cil(4.3, 4.3, 0.5, S, { y: 0.4, z: -0.4, n: 56 }).cil(3.8, 3.8, 2.9, P, { y: 2, z: -0.4, n: 56 }).cil(4.05, 4.05, 0.36, '#ffc65a', { y: 3.55, z: -0.4, n: 56 });
    m.torno(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * PI / 2; return [3.75 * cos(a), 3.4 * sin(a)]; }), [A, '#5b76c8'], { y: 3.7, z: -0.4, n: 60 });
    const E1 = [[-0.55, 0.5], [-0.25, 0.78], [0.1, 0.62], [0.3, 0.92], [0.62, 0.6], [0.45, 0.36], [-0.05, 0.3], [-0.75, 0.86], [0.9, 0.9]], en = ([a, e]) => [3.84 * cos(e) * sin(a), 3.7 + 3.48 * sin(e), -0.4 + 3.84 * cos(e) * cos(a)];
    for (const q of E1) { const [x, y, z] = en(q); v.esfera(0.13, '#fff3c0', { x, y, z, n: 10 }); }
    m.tubo(E1.slice(0, 6).map(en), 0.03, '#ffe9a8', { n: 5, tramos: 40, tapas: false });
    m.cil(0.1, 0.13, 1, '#ffc65a', { y: 7.5, z: -0.4, n: 10 }).esfera(0.72, ['#e08a3a', '#ffcf7a'], { y: 8.5, z: -0.4, n: 26 }).pon(new T.TorusGeometry(1.15, 0.12, 10, 44), '#fff0d2', { y: 8.5, z: -0.4, rx: PI / 2 - 0.35, ry: 0.2, sz: 0.5 });
    m.bloque(2.2, 2.7, 1, P, { y: 1.7, z: 3.4, r: 0.08 }).bloque(2.6, 0.3, 1.4, '#ffc65a', { y: 3.1, z: 3.4, r: 0.08 });
    puerta(m, 0, 3.94, 1.2, 2.1, '#4b3a7a', { enArco: true, marco: '#fff0d2' });
    for (const a of [-0.85, 0.85]) m.en({ z: -0.4, ry: a }, () => vano(m, v, 0, 2.1, 3.78, 0.9, 1.1, '#fff0d2', true));
    for (const a of [-0.85, 0.85]) v.en({ z: -0.4, ry: a }, () => v.caja(0.9, 1.1, 0.1, VENTANA, { y: 2.1, z: 3.86 }));
    h.push([-2.8, 2.2, 2.6, 2.4], [2.8, 2.2, 2.6, 2.4]);
  },
  /** La casa del sol: muros de adobe y un sol dorado sobre el tejado. */
  sol(m, v, h) {
    const P = '#ffcf6a', S = '#e2a13c';
    m.bloque(7.4, 3.4, 4.2, P, { y: 2, z: -0.3, r: 0.14 }).bloque(7.7, 0.6, 4.5, '#c8683c', { y: 0.5, z: -0.3, r: 0.12 });
    m.en({ y: 3.7, z: -0.3 }, () => tejado(m, 8.4, 5, 2));
    m.bloque(2.7, 3, 0.7, '#fff0d2', { y: 4.6, z: 1.9, r: 0.12 }).pon(new T.CylinderGeometry(1.35, 1.35, 0.7, 40, 1, false, PI / 2, PI), '#fff0d2', { y: 6.1, z: 1.9, rx: PI / 2 });
    const o = new Modelo();
    o.pon(inflada(estrellaDe(14, 1.5, 0.98), 0.08, 0.12), '#f09a1a', { y: 5.7, z: 2.3 }).cil(0.84, 0.92, 0.3, '#ffc93f', { y: 5.7, z: 2.42, rx: PI / 2, n: 40 });
    puerta(m, 0, 2.3, 1.4, 2.4, '#9b4630', { enArco: true, marco: '#fff0d2' });
    for (const x of [-2.4, 2.4]) { vano(m, v, x, 2.3, 1.84, 1.1, 1.2, '#fff0d2', true); m.bloque(1.6, 0.4, 0.5, '#9b5a32', { x, y: 1.4, z: 2.1, r: 0.08 }); for (let i = 0; i < 6; i++) follaje(m, x - 0.65 + i * 0.26, 1.68, 2.14, 0.2, i % 2 ? ['#d8452f', '#ff8a5a'] : ['#3d7f3f', '#8cc45f'], i, true); }
    h.push([0, 5.7, 3, 4.6], [-2.4, 2.4, 2.6, 2.2], [2.4, 2.4, 2.6, 2.2]);
    return sombrea(new T.Mesh(o.geometria(), brillo({ vertexColors: true, fuerza: 1.05 })));
  },
};
/** `sola`, para retratarla sobre fondo transparente: sin los resplandores de la noche. */
function casa(que, sola = false) {
  const m = new Modelo(), v = new Modelo(), h = [], G = new T.Group();
  if (que !== 'puente') claro(m);
  const mas = CASAS[que](m, v, h);
  G.add(hecha(m, dos()), new T.Mesh(v.geometria(), brillo({ vertexColors: true })), ...(sola ? [] : [halos(h, '#ffa640', 0.9)]));
  if (mas) G.add(mas);
  return G;
}

// ── Lo que se lleva en las postales por fecha (fechas.json) ──
/** Un color por punto sacado de un dibujo: `u` de izquierda a derecha y `v` de abajo arriba. */
const pintado = (w, h, dibuja) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  dibuja(g);
  const { data } = g.getImageData(0, 0, w, h);
  return (u, v) => { const i = (min(h - 1, floor((1 - v) * h)) * w + min(w - 1, floor(u * w))) * 4; return `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`; };
};
const { floor } = Math;
/** Un lazo de tela: dos orejas, el nudo y dos puntas que cuelgan. */
function mono(m, donde, [hondo, claro], cola = 1) {
  m.en(donde, () => {
    for (const s of [-1, 1]) {
      // La oreja: una bolsa de tela que nace del nudo, con pliegues que salen de él, y la boca oscura al final.
      tela(m, 64, 26, (a, u) => { const g = a * TAU, w = 1.8 + 8.6 * sin(PI * min(1, u * 0.62 + 0.06)) ** 1.1, f = 1 + 0.07 * cos(g * 7) * (1 - u * 0.7); return [s * (1.5 + 20 * u - 3 * paso(0.86, 1, u)), cos(g) * w * f * (1 - 0.5 * paso(0.9, 1, u)) + 2.4 * u, sin(g) * (1.6 + 4.6 * sin(PI * min(1, u * 0.7))) * f * (1 - 0.5 * paso(0.9, 1, u))]; }, (a, u) => mezclaColor(hondo, claro, (0.35 + 0.65 * paso(0, 0.5, u)) * (0.72 + 0.28 * cos(a * TAU * 7)) * (1 - 0.8 * paso(0.93, 1, u))));
      tela(m, 6, 20, (u, v) => { const b = (u - 0.5) * 2, y = v * 21 * cola; return [s * (2 + y * 0.42 + sin(v * 5) * 1.1) + b * (2.2 + 2.4 * v), -2 - y + (v > 0.94 ? abs(b) * 3.4 - 1.7 : 0), 2.4 * sin(v * 4) - 0.6]; }, (u, v) => mezclaColor(hondo, claro, 0.5 + 0.5 * sin(v * 5 + 0.6) * (abs(u - 0.5) < 0.4 ? 1 : 0.4)));
    }
    m.bloque(6.4, 7.6, 7.4, [hondo, claro], { r: 2.6, y: 0.4 });
  });
}
const FECHAS = {
  /** El mapa de la cumbre, abierto: la montaña, la ruta a puntos y la marca. */
  mapa() {
    const m = new Modelo(), W = 47, H = 33, cara = pintado(470, 330, (g) => {
      g.fillStyle = '#f4dfae'; g.fillRect(0, 0, 470, 330);
      g.fillStyle = '#e6c98d'; for (const x of [150, 316]) g.fillRect(x, 0, 5, 330);
      g.fillStyle = '#8fc4a2'; g.beginPath(); g.ellipse(120, 292, 130, 42, 0, 0, TAU); g.fill();
      g.fillStyle = '#7fb8cf'; g.beginPath(); g.ellipse(392, 274, 62, 26, 0, 0, TAU); g.fill();
      g.fillStyle = '#5f7f8c'; via(g, [[60, 276], [150, 150], [186, 178], [250, 46], [330, 170], [352, 150], [420, 252], [300, 288]]); g.fill();
      g.fillStyle = '#fffaf0'; via(g, [[250, 46], [218, 112], [240, 100], [256, 122], [272, 100], [288, 108]]); g.fill();
      g.strokeStyle = '#c23b22'; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([2, 20]); g.beginPath(); g.moveTo(92, 296); g.bezierCurveTo(190, 292, 330, 262, 262, 214); g.bezierCurveTo(196, 176, 300, 170, 262, 116); g.stroke(); g.setLineDash([]);
      g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(250 - 13 * s, 62); g.lineTo(250 + 13 * s, 92); g.stroke(); }
      g.strokeStyle = '#7a4a2a'; g.lineWidth = 5; g.beginPath(); g.arc(410, 62, 24, 0, TAU); g.stroke(); g.fillStyle = '#c23b22'; via(g, [[410, 32], [402, 62], [418, 62]]); g.fill(); g.fillStyle = '#7a4a2a'; via(g, [[410, 92], [402, 62], [418, 62]]); g.fill();
    });
    tela(m, 141, 99, (u, v) => { const x = (u - 0.5) * W; return [x, (v - 0.5) * H + 0.5 * sin(u * 9), 1.6 * abs(((u * 3) % 1) - 0.5) * 2 - 0.8 - 2.4 * (2 * u - 1) ** 2]; }, cara);
    return hecha(m, papelado());
  },
  mono() { const m = new Modelo(); mono(m, { s: 1.12, y: 3 }, ['#a3131d', '#f2434a']); return hecha(m, dos()); },
  /** La corona de la puerta: ramitas de pino, bayas, piñas y su lazo. */
  corona() {
    const m = new Modelo(), az = semilla(41), R = 17.5;
    m.pon(new T.TorusGeometry(R, 4.2, 12, 60), '#1d6b3f');
    for (let i = 0; i < 520; i++) {
      const a = az() * TAU, b = az() * TAU, r = R + cos(b) * 4, L = 4.6 + az() * 3.2;
      m.en({ x: cos(a) * r, y: sin(a) * r, z: sin(b) * 4, rz: a + (az() - 0.5) * 1.3 }, () => m.en({ rz: cos(b) > 0 ? -0.5 : 0.5, rx: 0.2 + sin(b) * 1.1 }, () => m.cil(0.75, 0.12, L, ['#1f7a45', '#69bf6c'], { y: L / 2, n: 5 })));
    }
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, x = cos(a) * R, y = sin(a) * R; if (i % 3 === 2) { m.torno([[0, -3], [1.8, -2.4], [2.6, -0.4], [2, 1.8], [0, 3.6]], '#8a5230', { x, y, z: 6, rz: a, n: 12 }); continue; } for (const [dx, dy] of [[-1.6, 0], [1.6, 0.4], [0, 2.3]]) m.esfera(1.75, ['#a30f19', '#f2434a'], { x: x + dx, y: y + dy, z: 6.2, n: 12 }); }
    const l = new Modelo();
    mono(l, { y: -R - 0.5, z: 7, s: 0.66 }, ['#a3131d', '#f2434a']);
    return junta(hecha(m), hecha(l, dos()));
  },
  /** La galleta de jengibre: un osito con su glaseado. */
  galleta() {
    const m = new Modelo(), TOSTADA = (x, y, z) => mezclaColor('#a85f28', '#d98f4a', paso(-3, 3, z) * 0.7 + 0.3 * paso(18, 0, hypot(x, y - 2)));

    const bolas = [[0, 12, 9], [-7.4, 19, 3.6], [7.4, 19, 3.6], [0, -3, 9.4], [-11.5, 0.6, 4.4], [11.5, 0.6, 4.4], [-6, -14.4, 4.9], [6, -14.4, 4.9]];
    for (const [x, y, r] of bolas) m.torno([[0, -2.6], [r - 1.4, -2.6], [r - 0.2, -1.4], [r, 0], [r - 0.2, 1.4], [r - 1.4, 2.6], [0, 2.6 + r * 0.02]], TOSTADA, { x, y, rx: PI / 2, n: 40 });
    const g = '#fffaf0', hilo = (l, r = 0.62) => m.tubo(l.map(([x, y]) => [x, y, 2.9]), r, g, { n: 8, tramos: 30 });
    for (const [x, y, r] of [bolas[4], bolas[5]]) { const k = x < 0 ? PI : 0; hilo(Array.from({ length: 9 }, (_, i) => { const a = k - 1 + i / 4; return [x + cos(a) * r * 0.62, y + sin(a) * r * 0.62]; })); }
    for (const x of [-6, 6]) hilo(Array.from({ length: 9 }, (_, i) => { const a = PI * (1.2 + i * 0.075); return [x + cos(a) * 3.1, -14.4 + sin(a) * 3.1]; }), 0.55);
    for (const x of [-3.2, 3.2]) m.esfera(1.15, '#3a2018', { x, y: 13.4, z: 2.8, sz: 0.7, n: 14 });
    m.esfera(1.5, '#3a2018', { y: 10.4, z: 2.9, sx: 1.3, sz: 0.7, n: 14 });
    hilo(Array.from({ length: 9 }, (_, i) => { const a = PI * (1.15 + i * 0.0875); return [cos(a) * 4.2, 10.4 + sin(a) * 4.2]; }), 0.55);
    for (const [y, c] of [[2, ROJO], [-2.6, VERDE], [-7.2, ROJO]]) m.esfera(1.55, c, { y, z: 3, sz: 0.8, n: 16 });
    return hecha(m);
  },
  /** Cuatro pares de botas de hule, de mayor a menor, y el bastón de caramelo en las más pequeñas. En metros. */
  botas() {
    const m = new Modelo(), az = semilla(9);
    const bota = (x, k, [a, b], ry) => m.en({ x, s: k, ry }, () => {
      m.torno([[0, 0.05], [0.2, 0.05], [0.215, 0.2], [0.2, 0.5], [0.225, 0.84], [0.25, 0.86], [0.25, 0.94], [0.2, 0.94], [0.19, 0.86], [0, 0.6]], [a, b], { n: 30 });
      m.esfera(0.2, [a, b], { z: 0.2, y: 0.15, sx: 1, sy: 0.76, sz: 1.35, n: 26 }).esfera(0.2, '#3a2a2e', { z: 0.14, y: 0.06, sx: 1.1, sy: 0.3, sz: 1.72, n: 30 });
      m.torno([[0.24, 0.8], [0.262, 0.83], [0.262, 0.93], [0.24, 0.95]], CREMA, { n: 30 });
    });
    [[-1.72, 1.16, ['#14456b', '#3c86ba']], [-0.5, 1, ['#9c1f22', '#ee5a4c']], [0.6, 0.86, ['#0e6b66', '#38b8aa']], [1.55, 0.7, ['#c97410', '#ffc04a']]].forEach(([x, k, c], i) => { for (const s of [-1, 1]) bota(x + s * 0.24 * k, k, c, s * 0.09 + (az() - 0.5) * 0.12); if (i === 3) m.en({ x: x + 0.17, y: 0.36, z: 0.02, rz: -0.16, s: 0.7 }, () => { const l = [[0, 0, 0], [0, 0.42, 0], [0, 0.72, 0], [0.1, 0.88, 0], [0.24, 0.86, 0], [0.29, 0.72, 0]]; m.pon(new T.TubeGeometry(new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))), 90, 0.05, 14), (x, y) => (floor((x * 0.9 + y) * 11) % 2 ? '#fff6ea' : '#e2323a')); }); });
    return hecha(m, lustre({ roughness: 0.42, clearcoat: 0.35 }));
  },
  /** La cámara del mayor, en su trípode: el lente mira al cielo. */
  camara() {
    const m = new Modelo(), py = 52;
    for (const a of [PI / 2 + 0.3, PI + 0.9, -0.6]) m.tubo([[cos(a) * 2, py - 4, sin(a) * 2], [cos(a) * 21, 0, sin(a) * 19]], (t) => 2.3 - 0.7 * t, MAD, { n: 10, tramos: 3 });
    m.cil(4.4, 5.4, 5, '#24506c', { y: py - 3, n: 20 });
    m.en({ y: py + 10, rx: -0.55 }, () => {
      m.bloque(27, 18, 11, '#6b3b22', { r: 2.2 }).bloque(27.4, 5, 11.4, ['#d9a04a', '#ffd98a'], { y: 8.4, r: 1.6 }).bloque(9, 5, 8, '#6b3b22', { y: 12.4, r: 1.4 });
      m.torno([[0, 0], [7.4, 0], [7.6, 4], [6.6, 5], [6.8, 12], [7.8, 13], [7.6, 15], [6.4, 15], [5.6, 12.4], [0, 12.4]], (x, y) => (y > 12.6 || y < 4.2 ? ORO : '#2c2430'), { z: 4.6, rx: PI / 2, n: 36 });
      m.esfera(5.4, ['#2d6f8c', '#c9f3ff'], { z: 16.6, sz: 0.24, n: 26 }).cil(1.8, 1.8, 2.6, ROJO, { x: 9.4, y: 12, n: 16 });
    });
    return hecha(m);
  },
  /** Una flor de pascua en su maceta: brácteas rojas en dos vueltas, hojas verdes debajo y los botones dorados. */
  pascua() {
    const m = new Modelo(), v = new Modelo();
    m.torno([[0, 0], [8.2, 0], [9.4, 1], [12, 15], [13.6, 15.4], [13.8, 19], [12.4, 19.4], [11.6, 17], [0, 17]], ['#9c4a26', '#d9804a'], { n: 40 });
    const flor = (x, y, z, k, ry) => v.en({ x, y, z, s: k, ry }, () => {
      for (let i = 0; i < 7; i++) hojita(v, 15, 5, ['#12582f', '#4fae5a'], { ry: i * 0.898, rx: 1.42 }, { dobla: 0.24, cae: 0.12 });
      for (let i = 0; i < 6; i++) hojita(v, 14, 4.6, ['#a30d18', '#f23a3e'], { y: 1.4, ry: i * 1.047 + 0.3, rx: 1.2 }, { dobla: 0.24, cae: 0.16 });
      for (let i = 0; i < 6; i++) hojita(v, 9.4, 3.6, ['#c2151f', '#ff6258'], { y: 2.4, ry: i * 1.047 + 0.8, rx: 0.86 }, { dobla: 0.24, cae: 0.16 });
      for (let i = 0; i < 6; i++) m.en({ x, y, z, s: k, ry }, () => m.esfera(1.05, ['#e2a01c', '#ffe27a'], { x: cos(i * 1.05) * 1.5, z: sin(i * 1.05) * 1.5, y: 4.4 + (i % 2) * 0.5, n: 10 }));
    });
    for (const [x, y, z, k, r] of [[0, 33, 3, 1.02, 0], [-12, 27, 2, 0.84, 0.6], [12, 26.4, 3, 0.86, 1.1], [-4, 26, 12, 0.8, 2], [7, 38, -6, 0.74, 0.4]]) { v.en({ x, y, z }, () => v.en({ rx: 0.42 + z * 0.015, rz: -x * 0.022 }, () => flor(0, 0, 0, k, r))); m.tubo([[x * 0.2, 15, z * 0.2], [x * 0.7, y * 0.75, z * 0.6], [x, y, z]], 0.9, '#3f8a4a', { n: 7, tramos: 8 }); }
    return junta(hecha(m), hecha(v, dos()));
  },
  /** Estrellas fugaces: cada una es [x, y, z, largo, grueso], en metros; caen todas del mismo punto del cielo, como en una lluvia de verdad. */
  fugaces([cx, cy], ...l) {
    const g = new T.BufferGeometry(), p = [], c = [], k = new T.Color();
    for (const [x, y, z, L, w] of l) {
      const a = Math.atan2(y - cy, x - cx), dx = cos(a), dy = sin(a), px = -dy, py = dx, N = 26;
      for (let i = 0; i < N; i++) for (const [t, s] of [[i, 1], [i + 1, 1], [i, -1], [i, -1], [i + 1, 1], [i + 1, -1]]) {
        const u = t / N, r = w * u ** 1.5 * (1 - paso(0.94, 1, u) * 0.75);
        p.push(x + dx * L * (u - 1) + px * r * s, y + dy * L * (u - 1) + py * r * s, z);
        k.set(mezclaColor('#7fb4ff', '#fffdf0', u ** 1.4)).multiplyScalar(u ** 2.2).toArray(c, c.length);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide, toneMapped: false }));
  },
};

export const SELLOS = {
  ...CARTAS,
  lacre,
  semana,
  lucero,
  medalla: (que) => CUATRO[que](),
  escarapela,
  postales,
  piedras,
  casa,
  arbol,
  /** Un objeto del calendario, con el centro en el medio de su caja. */
  dia: (que) => CALENDARIO[que](),
  /** Un objeto de una postal por fecha. */
  fecha: (que, ...con) => FECHAS[que](...con),
};
