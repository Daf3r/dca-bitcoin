// (862) Lo que crece en el mundo remendado, hecho de lana y de fieltro: árboles de ovillo, pinos tejidos, alfileteros, zacate de hebras y flores de botón. Y la cuerda de tres cabos.
import * as T from 'three';
import { Cintas, poco } from './hierbas-vivas.js';
import { mezcla, semilla } from './util.js';

const { PI, cos, sin, abs, hypot } = Math;
/** De qué es cada pieza (`hueso`), para el sombreador del rincón. */
export const OVILLO = 1, PUNTO = 2, FIELTRO = 3, LANA = 4, METAL = 5;
/** Cuerda torcida de tres cabos: los surcos son de verdad y van en espiral. `tonos`: el del surco y el del lomo. */
export function cuerda(m, puntos, r, tonos, { tramos = 12, n = 9, vuelta = 1.1 } = {}) {
  const c = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p))), L = c.getLength(), P = [], C = [], I = [], a = new T.Color(tonos[0]), b = new T.Color(tonos[1]), q = new T.Vector3(), t = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3();
  for (let i = 0; i <= tramos; i++) {
    const s = i / tramos, punta = Math.min(1, 0.55 + 3 * Math.min(s, 1 - s)); c.getPointAt(s, q); c.getTangentAt(s, t); u.set(0.13, 1, 0.07).cross(t).normalize(); w.crossVectors(t, u);
    for (let j = 0; j < n; j++) { const g = (j / n) * 2 * PI, k = abs(cos(1.5 * (g + (s * L * vuelta) / r / 1.5))), R = r * punta * (0.66 + 0.4 * k), x = cos(g) * R, y = sin(g) * R, e = 0.15 + 0.85 * k; P.push(q.x + u.x * x + w.x * y, q.y + u.y * x + w.y * y, q.z + u.z * x + w.z * y); C.push(mezcla(a.r, b.r, e), mezcla(a.g, b.g, e), mezcla(a.b, b.b, e)); if (i) { const d = (i - 1) * n + j, f = (i - 1) * n + ((j + 1) % n); I.push(d, f, d + n, f, f + n, d + n); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  m.pon(g, new Float32Array(C));
}
const bola = (m, r, tono, x, y, z, n = 18) => { m.hueso = OVILLO + (abs(x * 7.3 + z * 3.1 + y * 5) % 1) * 0.4; m.esfera(r, tono, { x, y, z, n, m: n - 5, rx: x * 3, rz: z * 2 }); };
const VERDES = [['#2f7d4a', '#3f9a5a', '#5bb56c'], ['#1f7a68', '#2f9a80', '#58b99a'], ['#5c8f34', '#79ad42', '#a2c95c']], CALIDOS = [['#c9812a', '#e2a03a', '#f0c062'], ['#b5524a', '#d3705e', '#e99a80']];
/** Un árbol de ovillos: el tronco va enrollado en lana café y la copa es un montón de bolas. A uno de cada tres le quedaron las agujas puestas. */
export function arbolDeOvillos(m, x, y, z, s, az, k) {
  const T0 = k % 7 === 5 ? CALIDOS[k % 2] : VERDES[k % 3], g = az() * 6.3, en = (a, b, d) => [x + (a * cos(g) + d * sin(g)) * s, y + b * s, z + (d * cos(g) - a * sin(g)) * s];
  m.hueso = LANA;
  m.tubo([en(0, -0.15, 0), en(0.05, 0.6, 0), en(-0.03, 1.35, 0.03), en(0, 1.9, 0)], (t) => (0.24 - 0.1 * t + 0.1 * (1 - t) ** 5) * s, ['#6b4632', '#9a6c4a'], { n: 9, tramos: 10, tapas: false });
  for (const [a, b, d, r, c] of [[0, 2.28, 0, 0.86, 1], [0.72, 1.82, 0.2, 0.56, 0], [-0.68, 1.9, 0.3, 0.6, 2], [0.1, 1.8, -0.62, 0.58, 0], [0.12, 1.66, 0.7, 0.5, 1], [-0.3, 2.86, -0.1, 0.48, 2]]) bola(m, r * s, T0[c], ...en(a, b, d), r > 0.7 ? 18 : 14);
  // La hebra que se soltó.
  m.hueso = LANA; m.tubo([en(0.86, 1.5, 0.5), en(0.98, 1.1, 0.6), en(0.84, 0.7, 0.72), en(1.0, 0.34, 0.66), en(0.9, 0.03, 0.9), en(0.6, 0.02, 1.1)], 0.028 * s, T0[2], { n: 5, tramos: 14, tapas: false, sinSombra: true });
  if (k % 3 === 0) for (const [a, b] of [[1, 0.5], [-1, 0.42]]) { const o = en(-a * 0.7, 1.9, 0.5), f = en(a * 0.86, 3.35, -0.2 + b * 0.4); m.hueso = METAL; m.tubo([o, f], 0.035 * s, '#c79a5c', { n: 6, tramos: 1, tapas: false }).esfera(0.085 * s, a > 0 ? '#e0584a' : '#f2c14e', { x: f[0], y: f[1], z: f[2], n: 9 }); }
  m.hueso = 0;
}
/** El de la librería, de copa ancha: seis ramas de hebra y trece ovillos. En febrero y en abril florece, como en el valle: su lana toma el color de `uFlor`. */
export function arbolGrande(m, x, y, z, s) {
  const az = semilla(12), T0 = ['#2f8a4c', '#4aa355', '#7bbb52'], en = (r, h, a) => [x + cos(a) * r * s, y + h * s, z + sin(a) * r * s], ovi = (r, t, p) => { m.hueso = 1.42 + az() * 0.07; m.esfera(r * s, t, { x: p[0], y: p[1], z: p[2], sy: 0.92, n: 16, m: 12 }); };
  m.hueso = LANA; m.tubo([en(0, -0.15, 0), en(0.05, 0.7, 0), en(0.02, 1.4, 0)], (t) => (0.23 - 0.09 * t + 0.12 * (1 - t) ** 5) * s, ['#6b4632', '#9a6c4a'], { n: 10, tramos: 9, tapas: false });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r = 0.9 + az() * 0.18, h = 2.24 + az() * 0.32; m.hueso = LANA; m.tubo([en(0.02, 1.1 + i * 0.05, a), en(r * 0.45, 1.7, a), en(r, h, a)], (t) => (0.1 - 0.05 * t) * s, '#8a5f42', { n: 6, tramos: 5, tapas: false }); ovi(0.56 + az() * 0.1, T0[i % 3], en(r, h, a)); ovi(0.48 + az() * 0.08, T0[(i + 1) % 3], en(r * 0.6, h + 0.42, a + 0.5)); }
  ovi(0.6, T0[1], en(0, 2.9, 0)); m.hueso = 0;
}
/** Un pino tejido: cuatro gorros con su vuelta, uno encima del otro, y una borla en la punta. */
export function pinoTejido(m, x, y, z, s, az, k) {
  const T0 = [['#1d6a52', '#2a8566'], ['#2a7a48', '#3c9659'], ['#19606a', '#2a8088']][k % 3];
  m.hueso = LANA; m.cil(0.12 * s, 0.17 * s, 1.84 * s, '#7a5238', { x, y: y + 0.77 * s, z, n: 8 }); // hasta la punta del primer gorro, que lo sostiene
  for (let i = 0; i < 4; i++) {
    const r = [1.04, 0.84, 0.63, 0.42][i] * s, h = 1.18 * s, b = y + (0.5 + i * 0.74) * s, g = az() * 6;
    m.hueso = PUNTO; m.torno([[r * 0.99, 0.14 * s], [r * 0.86, 0.3 * s], [r * 0.58, h * 0.6], [r * 0.24, h * 0.92], [0.001, h]], T0[i % 2], { x, y: b, z, ry: g, n: 20 });
    m.hueso = PUNTO + 0.4; m.torno([[r * 0.7, 0.03 * s], [r, -0.03 * s], [r * 1.09, 0.05 * s], [r * 1.05, 0.17 * s], [r * 0.93, 0.2 * s]], i % 2 ? '#e8d6a8' : '#d8b765', { x, y: b, z, ry: g, n: 20 });
  }
  borla(m, x, y + 3.98 * s, z, 0.25 * s, az, ['#e8d6a8', '#fff6e0']);
  m.hueso = 0;
}
/** Una borla de hebras cortas. */
function borla(m, x, y, z, r, az, tonos) {
  const c = new Cintas(), n = poco(80);
  m.hueso = 0; m.esfera(r * 0.6, tonos[0], { x, y, z, n: 8 });
  for (let i = 0; i < n; i++) { const v = 1 - (2 * (i + 0.5)) / n, h = Math.sqrt(1 - v * v), a = i * 2.4; c.hoja([x + cos(a) * h * r * 0.5, y + v * r * 0.5, z + sin(a) * h * r * 0.5], [cos(a) * h, v, sin(a) * h], [-sin(a), 0.4, cos(a)], r * (0.5 + az() * 0.16), r * 0.09, tonos[i % 2]); }
  c.en(m);
}
/** Un alfiletero: el cojincito de gajos y sus alfileres. Hace de mata. */
export function alfiletero(m, x, y, z, s, az, k) {
  const c = ['#3f9a5a', '#2f9a80', '#79ad42', '#d3705e'][k % 4];
  m.hueso = OVILLO + (k % 5) * 0.09; m.esfera(0.62 * s, c, { x, y: y + 0.26 * s, z, sy: 0.68, n: 13, m: 7, rz: az() });
  for (let i = 0; i < 3; i++) { const a = i * 1.6 + az(), e = 0.35 + az() * 0.3, o = [x + cos(a) * e * 0.5 * s, y + 0.5 * s, z + sin(a) * e * 0.5 * s], f = [x + cos(a) * e * s, y + (0.95 + az() * 0.2) * s, z + sin(a) * e * s]; m.hueso = METAL; m.tubo([o, f], 0.014 * s, '#c9d2d8', { n: 3, tramos: 1, tapas: false, sinSombra: true }).esfera(0.06 * s, ['#e0584a', '#f2c14e', '#fff3dc', '#6b4fb0'][(i + k) % 4], { x: f[0], y: f[1], z: f[2], n: 6, m: 4, sinSombra: true }); }
  m.hueso = 0;
}
/** Una piedra de fieltro, partida y vuelta a coser. */
export function piedraDeFieltro(m, x, y, z, s, az) {
  const g = az() * 3, c = ['#8f8a96', '#a39a8c', '#7f8c94'][Math.floor(az() * 3)];
  m.hueso = FIELTRO; m.esfera(0.6 * s, c, { x, y: y + 0.12 * s, z, sx: 1.25, sy: 0.72, sz: 0.95, ry: g, n: 12, m: 7 });
  m.hueso = LANA; for (let i = -2; i <= 2; i++) { const t = i * 0.3, h = Math.sqrt(1 - (t / 0.8) ** 2) * 0.45, p = (u) => [x + (t * cos(g) + u * sin(g)) * s, y + (0.13 + h * (1 - u * u * 3)) * s, z + (u * cos(g) - t * sin(g)) * s]; m.tubo([p(-0.14), p(0), p(0.14)], 0.03 * s, '#f0e2bd', { n: 4, tramos: 2, tapas: false, sinSombra: true }); }
  m.hueso = 0;
}
/** Un manojo de hebras cortadas: el zacate de aquí. */
export function hebras(m, x, y, z, s, az, k) {
  const c = new Cintas(), T0 = [['#2f8a50', '#8fd17c'], ['#238a72', '#7fd6b4'], ['#4f8a3a', '#b4d079']][k % 3]; m.hueso = 10 + y;
  for (let i = 0; i < poco(8); i++) { const a = i * 2.4 + az(), h = (0.34 + az() * 0.3) * s, d = (0.1 + az() * 0.24) * s, X = cos(a), Z = sin(a); for (const [l, e] of [[[-Z, X], 0], [[X, Z], 0.004]]) c.cinta((t) => [x + X * (0.04 + d * t * t), y - 0.03 + h * (t - 0.22 * t ** 4) + e, z + Z * (0.04 + d * t * t)], l, (t) => 0.024 * s * (t > 0.95 ? 0.6 : 1), T0, 4); }
  c.en(m); m.hueso = 0;
}
/** Una flor de fieltro con su botón en medio. */
export function florDeBoton(m, x, y, z, s, az, k) {
  const c = new Cintas(), h = (0.42 + az() * 0.2) * s, t0 = [['#e0584a', '#f2c14e'], ['#6b4fb0', '#fff3dc'], ['#fff3dc', '#e0584a'], ['#f2a13c', '#6b4fb0']][k % 4], g = az() * 6; m.hueso = 10 + y;
  c.cinta((t) => [x + 0.06 * t * t, y - 0.03 + h * t, z], [1, 0], () => 0.018 * s, ['#2f8a50', '#5bb56c'], 3);
  for (let i = 0; i < 6; i++) { const b = (i / 6) * 2 * PI + g; c.hoja([x + 0.06, y + h, z + 0.02], [cos(b), sin(b) * 0.8, -sin(b) * 0.6], [0, 0.6, 0.8], 0.25 * s, 0.1 * s, t0[0]); }
  for (const a of [0.7, 3.8]) c.hojita([x + 0.02, y + h * 0.3, z], [cos(a + g) * 0.8, 0.5, sin(a + g) * 0.8], 0.17 * s, 0.05 * s, '#3f9a5a', 1);
  c.en(m); m.hueso = METAL; m.cil(0.1 * s, 0.11 * s, 0.04 * s, t0[1], { x: x + 0.06, y: y + h + 0.02 * s, z: z + 0.045 * s, rx: 0.93, n: 9 }); m.hueso = 0;
}
/** Cómo se pinta cada una. La lana se conoce por su normal: con ella se sabe en qué parte de la bola o del gorro va cada hebra. */
export const PIEZAS = {
  cabezaV: 'varying float vH;', vertice: 'vH = hueso;', cabeza: 'varying float vH; uniform vec4 uFlor;\n',
  color: /* glsl */ `
  bool planta = vH > 9. || vH < -9. || vH < .5; vec3 ladea = vec3(0.); float peludo = 0., metal = 0.;
  if (!planta) {
    vec3 c = diffuseColor.rgb/(.84 + .34*smoothstep(.3, .7, ruido(vMundo.xz*2.1 + vMundo.y*1.7))), P = vMundo; float cer = smoothstep(70., 25., distance(cameraPosition, P));
    if (vH < 1.5) { // el ovillo: vueltas de hebra que se cruzan
      vec3 A[5] = vec3[5](vec3(.2,.95,.24), vec3(.80,.30,.52), vec3(-.62,.42,.66), vec3(.42,-.52,.74), vec3(-.30,.10,-.95)); float gi = (vH - 1.)*15.; vec3 no = nm; no.xz = mat2(cos(gi), sin(gi), -sin(gi), cos(gi))*no.xz; no.xy = mat2(cos(gi*.7), sin(gi*.7), -sin(gi*.7), cos(gi*.7))*no.xy; vec3 a = A[0]; float an[5] = float[5](9., .52, .46, .40, .34), h = 0.;
      for (int i = 1; i < 5; i++) { vec3 b = normalize(A[i]); if (abs(dot(no, b)) < an[i]) { a = b; h = float(i); } } a = normalize(a);
      float t = dot(no, a)*8.5 + h*.37, f = fract(t) - .5, borde = h > .5 ? smoothstep(an[int(h)], an[int(h)] - .10, abs(dot(no, a))) : 1.; if (vH > 1.41) c = mix(c, uFlor.rgb*(.55 + 1.6*c.g), uFlor.a); c *= (.60 + .52*(1. - 4.*f*f))*mix(.62, 1., borde)*(.90 + .16*azar1(vec2(floor(t), h))); a.xy = a.xy*mat2(cos(gi*.7), sin(gi*.7), -sin(gi*.7), cos(gi*.7)); a.xz = a.xz*mat2(cos(gi), sin(gi), -sin(gi), cos(gi)); ladea = a*f*1.1; peludo = 1.;
    } else if (vH < 2.9) { // el punto: columnas de uves
      float u = atan(nm.x, nm.z)*3.8197, v = P.y*(vH > 2.2 ? 0. : 8.5), f = fract(u) - .5; v += abs(f)*1.9; float k = fract(v), l = vH > 2.2 ? 1. - smoothstep(.18, .5, abs(f))*.55 : mix(.58, 1.08, smoothstep(.0, .30, k)*smoothstep(1., .62, k))*mix(1.05, .60, smoothstep(.36, .5, abs(f)))*mix(.80, 1., smoothstep(.0, .07, abs(f)));
      c *= l*(.92 + .16*azar1(floor(vec2(u, v)))); ladea = vec3(nm.z, 0., -nm.x)*sign(f)*smoothstep(.1, .5, abs(f))*.35; peludo = .9;
    } else if (vH < 3.5) { c *= .74 + .38*fbm(P.xz*3.4 + P.y*2.7) + .10*ruido(P.xz*24. + P.y*19.); peludo = 1.; } // el fieltro
    else if (vH < 4.5) { float t = P.y*13. + atan(nm.x, nm.z)*.159, f = fract(t) - .5; c *= .62 + .50*(1. - 4.*f*f); ladea.y = -f*.7; peludo = .7; } // la hebra enrollada
    else metal = 1.;
    diffuseColor.rgb = c;
  }`,
  normal: 'if (!planta) nm = normalize(nm + ladea); else ',
  brillo: `if (!planta) { vec3 v = normalize(cameraPosition - vMundo); float ra = pow(1. - abs(dot(v, nm)), 2.6); outgoingLight += peludo*ra*outgoingLight*.95; if (metal > .5) { float e = pow(max(dot(reflect(-v, nm), normalize(vec3(.4,.75,.5))), 0.), 26.); outgoingLight += uNiebla*(.10 + .4*ra)*.6 + vec3(1.,.95,.85)*e*(.55 - .35*uNoche); } }`,
};
