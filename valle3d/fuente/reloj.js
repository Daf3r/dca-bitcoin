// El reloj del precio (idea 79, 591): un despertador de 24 horas con el cielo de cada hora por carátula, el mediodía arriba y la medianoche
// abajo, y un vallecito redondo en el centro. No entra en la app: son las fotos de `reloj.json`, que corta `reloj.py`. La línea del precio y la
// manecilla que se mueve las pone reloj-precio.js encima. La carátula mide 100 de radio y su centro está en (0, ALTO).
import * as T from 'three';
import { prisma } from './camino.js';
import { HORAS } from './horas.js';
import { mate } from './materiales.js';
import { mezcla, mezclaColor, Modelo, semilla } from './util.js';

const { PI, sin, cos } = Math;
export const ALTO = 128;
const MAD = '#a4683e', MAD2 = '#7a4526', ORO = '#e0a63c', ORO2 = '#b97b22', CREMA = '#fff3dc', TINTA = '#17414a';
// Las franjas de la app (cielo.js: TRAMOS), con el paso de una a otra.
const DIA = [[0, 'noche'], [4.75, 'noche'], [5.6, 'amanecer'], [6.6, 'amanecer'], [7.8, 'dia'], [15.8, 'dia'], [17, 'tarde'], [18, 'tarde'], [19.3, 'noche'], [24, 'noche']];

/** La carátula: a cada hora, su cielo; el horizonte va por dentro, junto al vallecito, y lo alto del cielo, por fuera. De noche, estrellas. */
function caratula() {
  const N = 96, datos = new Uint8Array(N * 5 * 4), a = new T.Color(), b = new T.Color();
  for (let i = 0; i < N; i++) {
    const h = (i / N) * 24, k = Math.max(1, DIA.findIndex(([x]) => x > h)), [de, x] = DIA[k - 1], [hasta, y] = DIA[k], u = (h - de) / (hasta - de), t = u * u * (3 - 2 * u);
    for (let j = 0; j < 5; j++) {
      a.set(HORAS[x].cielo[j]).lerp(b.set(HORAS[y].cielo[j]), t).convertLinearToSRGB().toArray([]).forEach((v, c) => { datos[(j * N + i) * 4 + c] = Math.round(v * 255); });
      datos[(j * N + i) * 4 + 3] = Math.round(255 * mezcla(+(x === 'noche'), +(y === 'noche'), t));
    }
  }
  const mapa = new T.DataTexture(datos, N, 5);
  mapa.wrapS = T.RepeatWrapping;
  mapa.magFilter = mapa.minFilter = T.LinearFilter;
  mapa.needsUpdate = true;
  return new T.Mesh(new T.CircleGeometry(102, 128), new T.ShaderMaterial({
    toneMapped: false, uniforms: { uMapa: { value: mapa } },
    vertexShader: 'varying vec2 v; void main() { v = position.xy / 100.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform sampler2D uMapa;
      float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.0), f.x), f.y); }
      const mat2 G = mat2(0.8, 0.6, -0.6, 0.8);
      float fb(vec2 p) { float s = 0.5 * ru(p); p = G * p * 2.1 + 7.0; s += 0.27 * ru(p); p = G * p * 2.1 + 3.0; s += 0.15 * ru(p); return s + 0.08 * ru(G * p * 2.1); }
      void main() {
        float r = length(v), an = atan(-v.x, -v.y) / 6.2831853; // 0 abajo (medianoche), en el sentido del reloj
        float alto = clamp((1.0 - r) / 0.66, 0.0, 1.0);
        vec4 c = texture2D(uMapa, vec2(an, (alto * 4.0 + 0.5) / 5.0));
        // Nubes finas de día y estrellas de noche.
        vec2 q = vec2(an * 40.0, r * 13.0);
        float dia = 1.0 - c.a, nube = smoothstep(0.52, 0.74, fb(vec2(v.x * 3.4 + 4.0, v.y * 6.5 + 2.0))) * dia * smoothstep(0.34, 0.5, r) * 0.42;
        vec3 col = mix(c.rgb, vec3(1.0, 0.985, 0.95), nube);
        vec2 e = v * 17.0, i = floor(e), f = fract(e) - 0.5 - 0.6 * (vec2(az(i), az(i + 9.0)) - 0.5);
        float s = step(0.62, az(i + 3.7)) * smoothstep(0.1, 0.03, length(f)) * (0.35 + 0.65 * az(i + 5.1));
        col += s * c.a * vec3(1.0, 0.96, 0.86);
        // La sombra del aro, un poco más arriba, y el brillo del vidrio.
        col *= 1.0 - 0.34 * smoothstep(0.93, 1.01, length(v - vec2(-0.02, -0.03)));
        col += 0.10 * smoothstep(0.012, 0.0, abs(length(v - vec2(0.05, -0.06)) - 0.93) - 0.012) * smoothstep(0.55, 0.95, dot(normalize(v), normalize(vec2(-0.75, 0.66))));
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
}

// Las cifras, a trazos: se leen de lejos y van en relieve.
const CIFRA = {
  1: [[-1.5, 3], [0.3, 4.8], [0.3, -4.8]],
  2: [[-2.5, 2.6], [-1.6, 4.4], [0.4, 4.8], [2.3, 3.4], [2, 1], [-0.4, -2], [-2.6, -4.6], [2.9, -4.6]],
  3: [[-2.4, 3.6], [-0.4, 4.8], [2, 3.8], [2, 1.6], [0, 0.4], [2.3, -0.9], [2.4, -3.4], [0, -4.8], [-2.6, -3.6]],
  6: [[2, 4.4], [-0.6, 3.6], [-2.4, 0.6], [-2.5, -2.6], [-0.6, -4.7], [1.9, -3.9], [2.5, -1.7], [1.1, 0.2], [-1, 0.1], [-2.4, -1.4]],
  9: [[2.4, 1.4], [1, -0.1], [-1.1, -0.2], [-2.5, 1.7], [-1.9, 3.9], [0.6, 4.7], [2.5, 2.6], [2.4, -0.6], [0.6, -3.6], [-2, -4.4]],
};
/** Un cuarto de elipse, del borde al centro o al revés: el perfil de una campana. */
const arco = (r, h, n = 12) => Array.from({ length: n + 1 }, (_, i) => [r * sin((i / n) * PI * 0.5), 3 + h * cos((i / n) * PI * 0.5)]);
/** El despertador: el aro, sus campanas, sus patas y las horas. */
function despertador() {
  const m = new Modelo(), cara = { rx: PI / 2, n: 96 };
  m.torno([[106, -10], [106, 7], [104.5, 9.6], [101.5, 9], [100, 5], [101, -2]], ORO, cara); // el bisel
  m.torno([[0, -26], [112, -24], [122, -16], [124.4, -4], [123, 4], [118, 9.4], [112.5, 10.6], [107, 9.2], [104, 6]], MAD, cara);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI, x = -sin(a) * 113.4, y = -cos(a) * 113.4;
    if (i % 3) { m.esfera(2.1, ORO, { x, y, z: 9.8, sz: 0.7, n: 16 }); continue; }
    m.cil(9.6, 10.2, 2.4, ORO2, { x, y, z: 10.4, rx: PI / 2, n: 40 }).cil(8.5, 8.7, 1.4, CREMA, { x, y, z: 12, rx: PI / 2, n: 40 });
    const cifras = String(i % 12 || 12).split(''), s = cifras.length > 1 ? 0.86 : 1;
    cifras.forEach((c, j) => m.tubo(CIFRA[c].map(([u, v]) => [u * s, v * s, 0]), 0.82, TINTA, { x: x + (cifras.length > 1 ? (j ? 2.5 : -3.2) : 0), y, z: 12.9, sz: 0.5, n: 8, tramos: 40 }));
  }
  // Las campanas y el martillito, entre las dos.
  for (const l of [-1, 1]) {
    m.en({ x: l * 60, y: 107.5, z: -7, rz: -l * 0.51 }, () => {
      m.cil(3, 3.6, 12, ORO2, { y: 2, n: 20 }).torno([...arco(23, 18), [26.6, 5], [27.6, 3.4], [27.4, 2], ...arco(26, 22).reverse()], ORO, { n: 64 }).esfera(3.3, ORO2, { y: 26.4, n: 20 });
    });
    m.en({ x: l * 74, y: -101, z: -8, rz: l * 0.5 }, () => m.cil(6, 8, 22, MAD2, { y: -8, n: 28 }).esfera(9, ORO, { y: -21, n: 28 }));
  }
  m.cil(1.7, 1.9, 24, ORO2, { y: 133, z: -7, n: 16 }).bloque(17, 8, 8, ORO2, { y: 145, z: -7, r: 3 });
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}

/** El vallecito redondo: el cerro arriba, donde es mediodía, y las casas alrededor. */
function vallecito() {
  const m = new Modelo(), v = new Modelo(), az = semilla(79), R = 27;
  const verde = (x, y, z) => mezclaColor('#4d9a58', '#9cc95f', 0.5 + 0.5 * sin(x * 0.19 + 2 * sin(y * 0.13)) * cos(z * 0.17 + y * 0.09));
  m.esfera(R, verde, { n: 72, m: 48 });
  /** Algo de pie en el borde, a `g` grados desde arriba y en el sentido del reloj; `z`, hacia delante. */
  const pon = (g, z, f, hunde = 0.6) => { const a = (g * PI) / 180, r = Math.sqrt(R * R - z * z) - hunde; m.en({ x: sin(a) * r, y: cos(a) * r, z, rz: -a, rx: z / 60 }, f); };
  const pino = (g, z, s) => pon(g, z, () => { m.cil(0.7, 0.9, 3, '#6b4028', { y: 1, n: 10 }); for (const [y, r, h] of [[2, 3.6, 4.6], [4.4, 2.9, 4.2], [6.8, 2.1, 4]]) m.pon(new T.ConeGeometry(r * s, h * s, 16), mezclaColor('#1f6a55', '#2f8a63', az()), { y: y * s + 1.6 }); });
  const mata = (g, z, s, c = '#3f8f52') => pon(g, z, () => { m.cil(0.6, 0.8, 3, '#6b4028', { y: 1, n: 10 }); for (const [x, y, r] of [[0, 4.6, 2.9], [-1.9, 3.6, 2], [1.9, 3.7, 2.1]]) m.esfera(r * s, mezclaColor(c, '#8cc25c', az() * 0.5), { x: x * s, y: y * s + 0.4, n: 20 }); });
  const casa = (g, z, tejado, pared = CREMA, s = 1) => pon(g, z, () => m.en({ s }, () => {
    m.bloque(8, 6.4, 7, pared, { y: 3, r: 0.4 }).pon(prisma(10, 4.8, 8.8), tejado, { y: 6.1 }).bloque(1.5, 3.4, 1.5, '#c77d55', { x: 2.6, y: 9.2, z: -1.4, r: 0.2 }).bloque(1.9, 3.4, 0.6, MAD2, { x: -1.9, y: 1.6, z: 3.5, r: 0.2 });
    v.m = m.m.clone(); v.bloque(1.9, 1.9, 0.6, '#ffd98a', { x: 1.7, y: 3.6, z: 3.5, r: 0.2 }); v.m = new T.Matrix4();
  }));
  // El cerro, con su nieve.
  pon(0, -6, () => {
    for (const [x, h, r] of [[0, 19, 11.5], [-9, 11.5, 8], [9.4, 10, 7.6]]) m.pon(new T.ConeGeometry(r, h, 7, 6), (px, py, pz) => (py > h * 0.5 - 6.2 + 1.6 * sin(px * 1.6 + pz) ? '#f6f3ea' : mezclaColor('#2b7383', '#3f8f95', 0.5 + 0.5 * sin(px * 0.8 + py * 0.6))), { x, y: h / 2 - 1, ry: 0.4 + x });
  });
  casa(38, 3, '#d9653b'); pino(56, -2, 1.05); mata(68, 3, 1); casa(92, 2, '#2f8a72', '#fbe4bd', 0.94); pino(110, -3, 0.9); mata(122, 4, 0.9, '#6fae4f');
  casa(147, 2, '#c94f43', CREMA, 0.92); pino(166, -3, 1); mata(182, 3, 0.95); casa(204, 2, '#e0a63c', '#fbe4bd', 0.94); pino(223, -1, 1.1); pino(236, 4, 0.85);
  casa(262, 2, '#d9653b', CREMA, 0.96); mata(282, -1, 1); pino(296, 3, 1.05); casa(322, 2, '#35708f', '#fbe4bd', 0.9);
  // En la cara de delante, la laguna, el sendero y flores.
  m.en({ x: 5, y: -3, z: R - 0.6, ry: 0.16, rx: 0.1 }, () => m.esfera(1, '#2f9fb4', { sx: 8.6, sy: 5.4, sz: 1.2, n: 40 }).esfera(1, '#7fd3d2', { x: -1.6, y: 1, z: 0.4, sx: 5, sy: 2.4, sz: 1, n: 30 }));
  const cara = (x, y, s = 1.004) => { const z = Math.sqrt(R * R - x * x - y * y); return [x * s, y * s, z * s]; };
  m.tubo([[-3, 24], [-9, 17], [-6, 9], [-12, 2], [-10, -8], [-15, -15]].map(([x, y]) => cara(x, y)), 1.05, '#f0dcae', { n: 8, tramos: 60 });
  for (let i = 0; i < 26; i++) { const a = az() * 2 * PI, r = 8 + 14 * az(), [x, y, z] = cara(cos(a) * r, sin(a) * r); if (Math.hypot(x - 5, (y + 3) * 1.5) > 10) m.esfera(0.62, ['#fff3dc', '#ffb347', '#e86a5c', '#f5d04e'][i % 4], { x, y, z, n: 10 }); }
  for (const [x, y] of [[14, 13], [18, -13], [-1, -17], [-19, 5]]) { const [px, py, pz] = cara(x, y, 0.99); m.esfera(2.5, '#3f8f52', { x: px, y: py, z: pz, n: 18 }).esfera(1.8, '#6fae4f', { x: px + 1.6, y: py - 0.9, z: pz + 0.8, n: 16 }); }
  const o = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), G = new T.Group();
  o.castShadow = o.receiveShadow = true;
  G.add(o, luz);
  G.position.z = 10;
  return G;
}

/** El reloj entero, de pie en su montecito de zacate. */
function reloj() {
  const G = new T.Group(), alto = new T.Group(), s = new Modelo(), az = semilla(591);
  alto.add(caratula(), despertador(), vallecito());
  alto.position.y = ALTO;
  s.torno([[0, -13], [120, -12.4], [150, -10], [157, -6], [149, -2.2], [112, -0.4], [0, 0]], (x, y, z) => (y < -6.4 ? '#a8794c' : mezclaColor('#5fa353', '#93c45b', 0.5 + 0.5 * sin(x * 0.07 + 2 * sin(z * 0.08)))), { x: -38, n: 96, sz: 0.56 });
  for (let i = 0; i < 34; i++) {
    const a = az() * PI, x = -38 + cos(a) * 136 * (0.5 + 0.5 * az()), z = 24 + 40 * az() * sin(a);
    if (i % 2) for (const k of [-1, 0, 1]) s.pon(new T.ConeGeometry(0.9, 6 + 3 * az(), 6), mezclaColor('#4d9a58', '#a4d066', az()), { x: x + k * 1.7, y: 1.6, z, rz: -k * 0.3 });
    else s.cil(0.35, 0.4, 5, '#4d9a58', { x, y: 1.6, z, n: 6 }).esfera(1.7, ['#fff3dc', '#ffb347', '#e86a5c', '#f5d04e'][(i / 2) % 4], { x, y: 4.6, z, sy: 0.7, n: 12 }).esfera(0.8, '#f5b13d', { x, y: 5.4, z, n: 8 });
  }
  const suelo = new T.Mesh(s.geometria(), mate());
  suelo.receiveShadow = suelo.castShadow = true;
  G.add(alto, suelo);
  return G;
}

/** La manecilla, de abajo (el centro) hacia arriba. El sol o la luna de la punta van por dentro del aro: no tapan ningún número. */
function manecilla(astro) {
  const m = new Modelo(), G = new T.Group(), Y = 93.6, sol = astro === 'sol';
  m.placa(new T.Shape([[-1.3, 46], [1.3, 46], [1, sol ? 90 : 88.4], [-1, sol ? 90 : 88.4]].map(([x, y]) => new T.Vector2(x, y))), 1.6, sol ? '#8a4a1c' : '#c3d3ff', { bisel: 0.35 });
  if (sol) {
    for (let i = 0; i < 10; i++) m.en({ y: Y, rz: (i / 10) * 2 * PI }, () => m.pon(new T.ConeGeometry(1.5, 3.2, 4), '#ff9d1f', { y: 6, sz: 0.6 }));
    m.esfera(4.7, ['#ffb02e', '#ffe27a'], { y: Y, z: 1.4, sz: 0.55, n: 40 });
  } else {
    // Media luna, un poco azulada, con dos cráteres.
    const R = 6.4, r = 5.5, dx = 3.1, a = Math.acos((R * R - r * r + dx * dx) / (2 * dx * R)), b = Math.atan2(sin(a) * R, cos(a) * R - dx), f = new T.Shape();
    f.absarc(0, 0, R, a, 2 * PI - a, false);
    f.absarc(dx, 0, r, 2 * PI - b, b, true);
    m.en({ y: Y, x: 0.6 }, () => {
      m.placa(f, 1.6, '#a9c2ff', { bisel: 0.7 });
      m.esfera(1.15, '#6f8bd6', { x: -4.4, y: 1.7, z: 2.2, sz: 0.3, n: 18 }).esfera(0.85, '#6f8bd6', { x: -3.7, y: -2.6, z: 2.2, sz: 0.3, n: 18 });
    });
  }
  G.add(new T.Mesh(m.geometria(), mate()));
  G.children[0].castShadow = true;
  return G;
}
export const RELOJ = { reloj, manecilla };
