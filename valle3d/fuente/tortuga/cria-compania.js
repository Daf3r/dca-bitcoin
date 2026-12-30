// (844) Quien visita a la cría en el mar: un dorado que salta delante de ella, un delfín que la saluda y la acompaña, y una gaviota que se le para en el caparazón. Van de a uno. Dónde está cada quien sale del segundo del
// día (cria-gestos.js); aquí están sus cuerpos, cómo se doblan y cómo se pintan. Los tres comparten un sombreador, y ninguno se dibuja si no le toca.
import * as T from 'three';
import { UA } from './agua.js';
import { haceLaCria } from './cria-dia.js';
import { corta, enManada, enSuCuerpo, MANADA, NARIZ, pasada, rompe, SALTO, TALLA } from './brincos.js';
import { ANILLO, CHORRO, espumas, MARGEN, RUEDO } from './cria-espuma.js';
import { brincoDe, DELFIN, elDelfin, elPez, GAVIOTA, laGaviota, SALTA, SALTOS } from './cria-gestos.js';
import { Cuerpo, tinte } from './cuerpo.js';
import { mate, RUIDO, U } from './materiales.js';
import { alDerecho, ARO, cose, manta } from './pellejo.js';
import { VELA } from './pasan.js';
import { AGUA } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, floor, max, min, PI, sin, sqrt } = Math, V = (...a) => new T.Vector3(...a);

// ── Con qué se arman ── `cuero`: [a lo largo, a la vuelta, de qué es (1, delfín; 2, escama; 3, pluma; 4, ala; 5, pulido), a quién obedece (1 a 2, la cabeza; 10 y 20, las alas; 30, las patas; 40 y 41, lo pulido del delfín y del pez)].
/** Un cuerpo por anillos: `F`, filas de [z, alto del eje, medio ancho, cuánto sube, cuánto baja]; `tinta(s, z, a)`, el color, con `s` de -1 abajo a 1 arriba. */
function tronco(c, F, tinta, { N = 28, Q = 22, tipo = 1, manda = () => 0 } = {}) {
  const lee = (t) => { const x = t * (F.length - 1), i = min(F.length - 2, floor(x)), f = x - i, q = (k) => F[tope(k, 0, F.length - 1)]; return F[0].map((_, j) => { const [a, b, d, e] = [q(i - 1)[j], q(i)[j], q(i + 1)[j], q(i + 2)[j]]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); };
  const uv = [], eje = [], g = manta(Q + 1, N, (i, j) => { const [z, cy, w, a, b] = lee(i / N), t = (j / Q) * ARO - PI / 2, s = sin(t), y = cy + s * max(0.002, s > 0 ? a : b); uv.push([z, t, tipo, manda(z)]); eje.push([cy, z]); return [cos(t) * max(0.002, w), y, z, tinta(s, z, t)]; });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => ({ x: P[i * 3], y: P[i * 3 + 1] - eje[i][0], z: 0 })); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] });
  /** Hasta dónde llega su costado a esa altura y a ese largo. */
  return (z, y) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lee(m)[0] > z) a = m; else b = m; } const [, cy, w, u, d] = lee(a), s = (y - cy) / (y > cy ? u : d); return w * sqrt(max(0, 1 - s * s)); };
}
/** Una aleta o una cola: `A` y `B`, sus dos orillas, de la raíz a la punta, en tres puntos cada una; `n`, hacia dónde da su cara. */
function aleta(c, A, B, n, color, { g: grueso = 0.05, tipo = 1, N = 9, Q = 12 } = {}) {
  const cu = (K, t) => K[0].clone().multiplyScalar((1 - t) ** 2).addScaledVector(K[1], 2 * t * (1 - t)).addScaledVector(K[2], t * t), a = A.map((q) => V(...q)), b = B.map((q) => V(...q)), M = V(...n).normalize(), uv = [], lado = [];
  const g = manta(Q + 1, N, (i, j) => { const t = i / N, th = (j / Q) * ARO, k = 0.5 - 0.5 * cos(th), p = cu(a, t).lerp(cu(b, t), k), e = grueso * (1 - 0.75 * t) * sqrt(max(0, 1 - t ** 6)) * sin(th) * (1 - 0.45 * k); p.addScaledVector(M, e); uv.push([t * 1.4, k * 0.6, tipo, 0]); lado.push(sin(th)); return [p.x, p.y, p.z, typeof color === 'function' ? color(t, k, sin(th)) : color]; });
  alDerecho(g[0], (i) => ({ x: M.x * lado[i], y: M.y * lado[i], z: M.z * lado[i] })); cose(g[0], Q + 1); c.pon(...g, { piel: (i) => uv[i] });
}
const pulido = (manda = 0) => ({ piel: () => [0, 0, 5, manda] });
/** Un ojo: la bola oscura, su brillo y el aro de alrededor. */
function mira(c, x, y, z, r, aro, manda = 0) { for (const l of [-1, 1]) { c.esfera(r, aro, { x: (x - r * 0.42) * l, y, z, sx: 0.8, sy: 1.25, sz: 1.35 }, { n: 12, ...pulido(manda) }); c.esfera(r, '#12161f', { x: x * l, y, z, sx: 0.8 }, { n: 12, ...pulido(manda) }); c.esfera(r * 0.34, '#ffffff', { x: (x + r * 0.62) * l, y: y + r * 0.42, z: z + r * 0.4 }, { n: 8, ...pulido(manda) }); } }

/** El delfín: gris azul por arriba, claro por los lados y la panza casi blanca. Mira hacia +z. */
function delfin(material) {
  const c = new Cuerpo(), LOMO = '#46688a', LADO = '#7fa2bf', PANZA = '#f0f3f0', K = TALLA;
  const capa = (s, z) => { const sube = 0.18 * sin(z * 1.1 + 0.6) + (z > 1.5 ? -0.25 : 0); return tinte(tinte(PANZA, LADO, paso(-0.42 + sube, -0.12 + sube, s)), LOMO, paso(0.10 + sube, 0.62 + sube, s)); };
  c.en({ s: K }, () => {
    const lado = tronco(c, [[2.62, -0.1, 0.01, 0.01, 0.01], [2.56, -0.1, 0.1, 0.06, 0.07], [2.3, -0.09, 0.14, 0.08, 0.09], [2.08, -0.06, 0.19, 0.13, 0.12], [1.92, -0.02, 0.31, 0.32, 0.2], [1.66, 0.02, 0.42, 0.44, 0.31], [1.2, 0.03, 0.52, 0.53, 0.44], [0.55, 0.02, 0.58, 0.58, 0.53], [-0.2, 0.0, 0.54, 0.55, 0.5], [-0.95, 0.0, 0.41, 0.45, 0.4], [-1.65, 0.02, 0.24, 0.32, 0.27], [-2.2, 0.03, 0.12, 0.2, 0.17], [-2.6, 0.03, 0.05, 0.09, 0.08], [-2.72, 0.03, 0.01, 0.02, 0.02]], capa, { N: 40, Q: 26 });
    // La raya de la boca, que sube como sonrisa, y el respiradero.
    for (const l of [-1, 1]) c.pon(new T.TubeGeometry(new T.CatmullRomCurve3([[2.54, -0.105], [2.4, -0.1], [2.2, -0.095], [2.02, -0.09], [1.88, -0.075], [1.76, -0.03], [1.7, 0.01]].map(([z, y]) => V(lado(z, y) * 0.985 * l, y, z))), 22, 0.013, 5), '#2d4055', pulido(40));
    c.esfera(0.05, '#2d4055', { y: 0.462, z: 1.52, sy: 0.25, sz: 0.7 }, { n: 10, ...pulido(40) });
    mira(c, lado(1.58, 0.09) - 0.012, 0.09, 1.58, 0.058, '#5f83a3', 40);
    aleta(c, [[0, 0.5, 0.42], [0, 0.98, 0.02], [0, 1.2, -0.55]], [[0, 0.5, -0.5], [0, 0.66, -0.42], [0, 1.18, -0.62]], [1, 0, 0], (_t, k) => tinte(LOMO, '#36526f', k), { g: 0.07 });
    for (const l of [-1, 1]) {
      aleta(c, [[0.42 * l, -0.26, 1.12], [0.92 * l, -0.5, 0.98], [1.16 * l, -0.78, 0.32]], [[0.44 * l, -0.3, 0.66], [0.74 * l, -0.52, 0.5], [1.15 * l, -0.78, 0.29]], [0.45 * l, 0.9, 0], (_t, _k, s) => (s > 0 ? LOMO : LADO), { g: 0.06, tipo: 1.3 }); // las del pecho
      aleta(c, [[0.0, 0.03, -2.34], [0.55 * l, 0.03, -2.42], [0.98 * l, 0.03, -3.04]], [[0.0, 0.03, -2.86], [0.4 * l, 0.03, -2.72], [0.96 * l, 0.03, -3.12]], [0, 1, 0], (_t, _k, s) => (s > 0 ? LOMO : LADO), { g: 0.055 });
    }
  });
  return c.malla(material);
}
/** El dorado, el pez de la costa: panza amarilla, lomo turquesa con pintas y una cresta de punta a punta. Dos metros y medio. */
function dorado(material) {
  const c = new Cuerpo(), ORO = '#ffcf3f', VERDE = '#3fc6a4', AZUL = '#1f7fc0', K = 1.05;
  c.en({ s: K }, () => {
    tronco(c, [[1.12, 0.02, 0.01, 0.01, 0.01], [1.08, 0.03, 0.1, 0.14, 0.13], [0.94, 0.06, 0.17, 0.32, 0.25], [0.7, 0.07, 0.21, 0.42, 0.34], [0.3, 0.05, 0.22, 0.41, 0.36], [-0.2, 0.03, 0.18, 0.33, 0.29], [-0.7, 0.01, 0.11, 0.2, 0.18], [-1.05, 0.0, 0.05, 0.1, 0.09], [-1.2, 0.0, 0.03, 0.08, 0.08]], (s, z) => tinte(tinte('#fff3b8', ORO, paso(-0.95, -0.5, s)), tinte(VERDE, AZUL, paso(0.55, 1, s)), paso(-0.12, 0.42, s + 0.12 * sin(z * 5))), { N: 26, Q: 20, tipo: 2 });
    const FIN = (_t, k) => tinte(AZUL, '#38b9d8', k);
    aleta(c, [[0, 0.42, 0.78], [0, 0.98, 0.5], [0, 0.17, -0.95]], [[0, 0.3, 0.6], [0, 0.26, 0.1], [0, 0.1, -0.95]], [1, 0, 0], FIN, { g: 0.025, N: 14 }); // la cresta
    aleta(c, [[0, -0.26, -0.1], [0, -0.52, -0.2], [0, -0.14, -0.85]], [[0, -0.2, -0.3], [0, -0.2, -0.5], [0, -0.09, -0.85]], [1, 0, 0], () => ORO, { g: 0.02 });
    for (const l of [-1, 1]) { aleta(c, [[0, 0.04 * l, -1.08], [0, 0.36 * l, -1.32], [0, 0.6 * l, -1.78]], [[0, 0.0, -1.2], [0, 0.12 * l, -1.42], [0, 0.56 * l, -1.82]], [1, 0, 0], () => '#ffd95c', { g: 0.03 }); aleta(c, [[0.19 * l, -0.04, 0.62], [0.42 * l, -0.12, 0.52], [0.5 * l, -0.2, 0.2]], [[0.2 * l, -0.12, 0.5], [0.34 * l, -0.2, 0.36], [0.48 * l, -0.22, 0.16]], [0.5 * l, 0.8, 0.2], () => '#39b3cf', { g: 0.02, N: 6 }); }
    mira(c, 0.185, 0.14, 0.88, 0.058, '#fff3c0', 41);
  });
  return c.malla(material);
}
/** La gaviota: dos metros y medio, para que se vea desde la plaza; blanca, de alas grises con la punta negra. Sus alas se abren y se pliegan en el sombreador. Los pies, en y = 0. */
const ALA = { hombro: [0.17, 0.98, 0.26], L: 1.75 }, GAV = 1.6, g1 = (v) => (v * GAV).toFixed(3);
function gaviota(material) {
  const c = new Cuerpo(), BL = '#fbfaf5';
  c.en({ s: GAV }, () => {
    // El cuerpo, echado, y el cuello que sube a la cabeza.
    tronco(c, [[0.5, 1.02, 0.01, 0.01, 0.01], [0.47, 0.98, 0.15, 0.14, 0.15], [0.32, 0.9, 0.24, 0.24, 0.25], [0.05, 0.84, 0.28, 0.25, 0.28], [-0.25, 0.83, 0.25, 0.2, 0.23], [-0.55, 0.85, 0.15, 0.12, 0.13], [-0.8, 0.87, 0.1, 0.05, 0.05], [-0.92, 0.88, 0.09, 0.02, 0.02]], (s) => tinte('#e9ebe8', BL, paso(-1, -0.1, s)), { N: 20, Q: 18, tipo: 3, manda: () => 0 });
    const cu = new T.CatmullRomCurve3([V(0, 0.92, 0.26), V(0, 1.12, 0.45), V(0, 1.3, 0.5), V(0, 1.4, 0.52)]), uv = [], g = manta(15, 8, (i, j) => { const t = i / 8, p = cu.getPoint(t), a = (j / 14) * ARO, r = mezcla(0.19, 0.125, t); uv.push([t * 0.6, a, 3, 1 + paso(0.1, 0.8, t)]); return [p.x + cos(a) * r, p.y + sin(a) * r * 0.25, p.z + sin(a) * r, BL]; }), P = g[0].attributes.position.array;
    alDerecho(g[0], (i) => ({ x: P[i * 3], y: 0, z: P[i * 3 + 2] - 0.45 })); cose(g[0], 15); c.pon(...g, { piel: (i) => uv[i] });
    c.esfera(0.175, BL, { y: 1.44, z: 0.55, sz: 1.14 }, { n: 18, piel: () => [0, 0, 3, 2] });
    // El pico, con su punta caída y la mancha roja.
    for (const [y, r, L, k] of [[1.425, 0.052, 0.3, 1], [1.392, 0.04, 0.25, 0]]) { const e = new T.ConeGeometry(r, L, 10).rotateX(PI / 2).translate(0, 0, 0.7 + L / 2 - 0.02), q = e.attributes.position; for (let i = 0; i < q.count; i++) if (k && q.getZ(i) > 0.92) q.setY(i, q.getY(i) - 0.035); c.en({ y }, () => c.pon(e, '#f6b03a', pulido(2))); }
    c.esfera(0.026, '#e0452f', { y: 1.375, z: 0.885, sx: 0.9 }, { n: 8, ...pulido(2) }); mira(c, 0.145, 1.475, 0.64, 0.03, '#f3d9a0', 2);
    // La cola, en abanico.
    aleta(c, [[-0.09, 0.88, -0.78], [-0.14, 0.87, -1.0], [-0.17, 0.86, -1.18]], [[0.09, 0.88, -0.78], [0.14, 0.87, -1.0], [0.17, 0.86, -1.18]], [0, 1, 0], BL, { g: 0.03, tipo: 3 });
    // Las patas y sus pies palmeados.
    for (const l of [-1, 1]) { c.pon(new T.CylinderGeometry(0.022, 0.026, 0.62, 7).translate(0.11 * l, 0.33, 0.0), '#f2a33c', pulido(30)); const pie = new T.BufferGeometry(); pie.setAttribute('position', new T.Float32BufferAttribute([0, 0.055, -0.03, -0.1, 0.012, 0.2, 0, 0.02, 0.23, 0.1, 0.012, 0.2], 3)); pie.setIndex([0, 1, 2, 0, 2, 3]); pie.computeVertexNormals(); pie.translate(0.11 * l, 0, 0.0); c.pon(pie, '#f2a33c', pulido(30)); }
    // Las alas, abiertas: planas y largas, con el codo adelantado. `x` y `y` de `cuero`: por dónde del largo y por dónde del ancho.
    for (const l of [-1, 1]) {
      const N = 18, Q = 12, vu = [], cara = [], [hx, hy, hz] = ALA.hombro, a = manta(Q + 1, N, (i, j) => {
        const t = i / N, th = (j / Q) * ARO, k = 0.5 - 0.5 * cos(th), borde = 0.16 * sin(PI * min(1, t * 1.9)) - 0.62 * paso(0.35, 1.05, t) * t, ancho = mezcla(0.46, 0.3, paso(0, 0.7, t)) * sqrt(max(0.004, 1 - paso(0.55, 1.0, t) * 0.96)), y = 0.035 * sin(th) * (1 - 0.7 * t) + 0.05 * (1 - k) * k * 4 * 0.6;
        vu.push([t, k, 4, (l > 0 ? 10 : 20) + min(0.999, t)]); cara.push(sin(th)); const s = sin(th) > -0.05;
        return [(hx + ALA.L * t) * l, hy + y, hz + borde - k * ancho, s ? tinte(tinte('#a9b8c4', '#ffffff', paso(0.84, 0.94, k) * paso(0.9, 0.7, t)), '#23272e', paso(0.72, 0.82, t + 0.05 * k)) : tinte('#ffffff', '#5a616b', paso(0.76, 0.86, t))];
      });
      alDerecho(a[0], (i) => ({ x: 0, y: cara[i], z: 0 })); cose(a[0], Q + 1); c.pon(...a, { piel: (i) => vu[i] });
    }
  });
  return c.malla(material);
}

// ── Cómo se mueven y cómo se pintan ── `uVivo`: [cuánto se arquea, la cola, las alas abiertas, el aleteo]; `uCuello`, a dónde vuelve la cabeza.
const vivo = () => ({ uVivo: { value: new T.Vector4() }, uCuello: { value: new T.Vector2() }, uPunta: { value: 0 } });
const HOMBRO = ALA.hombro.map(g1), CUELLO = `vec3(0., ${g1(1.02)}, ${g1(0.4)})`;
const bicho = (P) => mate({ side: T.DoubleSide, uniforms: { ...P, uBrillo: UA.uBrillo } }, {
  liso: true,
  cabezaV: 'attribute vec4 cuero; varying vec3 vPiel, vSuyo; uniform vec4 uVivo; uniform vec2 uCuello; uniform float uPunta; void rota(inout vec2 p, inout vec2 n, float a){ float c = cos(a), s = sin(a); mat2 m = mat2(c, s, -s, c); p = m*p; n = m*n; }',
  vertice: `vPiel = cuero.xyz; vSuyo = position; { vec3 n = objectNormal; float w = cuero.w, z = transformed.z;
    // Las aletas del pecho: al caer se pegan al costado, si no asoman por delante de la espuma.
    if (abs(cuero.z - 1.3) < .05) { float l = position.x > 0. ? 1. : -1.; vec3 h = vec3(${[0.42, -0.28, 0.95].map((v) => (v * TALLA).toFixed(3)).join(', ')}), q = vec3(transformed.x*l, transformed.yz) - h; n.x *= l; float a = uPunta*.8, c = cos(a), s = sin(a); q.xz = vec2(q.x*c + q.z*s, q.z*c - q.x*s); n.xz = vec2(n.x*c + n.z*s, n.z*c - n.x*s); q.y *= 1. - .5*uPunta; transformed = (q + h)*vec3(l, 1., 1.); n.x *= l; }
    // El que nada: se arquea y menea la cola. Sus ojos y su boca van con él.
    if (cuero.z < 1.5 || abs(w - 40.) < .5) { float c = max(-z - .5, 0.), k = .32*uVivo.x, f = k*z; transformed.y -= uVivo.y*c*c*.065; n.z -= uVivo.y*c*.13*n.y; vec2 e = abs(k) < .001 ? vec2(z, 0.) : vec2(sin(f), cos(f) - 1.)/k; transformed.zy = e + transformed.y*vec2(sin(f), cos(f)); n.zy = vec2(n.z*cos(f) + n.y*sin(f), n.y*cos(f) - n.z*sin(f)); } else if (cuero.z < 2.5 || abs(w - 41.) < .5) { float c = max(.3 - z, 0.); transformed.x += uVivo.y*c*c*.22; n.z += uVivo.y*c*.44*n.x; }
    if (w > .99 && w < 2.01) { vec3 q = transformed - ${CUELLO}; float k = w - 1.; rota(q.zy, n.zy, uCuello.y*k); rota(q.xz, n.xz, -uCuello.x*k); transformed = q + ${CUELLO}; }
    if (w > 29. && w < 31.) { transformed.y = mix(transformed.y, max(transformed.y, ${g1(0.6)}), uVivo.z); transformed.z -= uVivo.z*(${g1(0.62)} - min(position.y, ${g1(0.62)}))*.9; }
    if (w > 9.9 && w < 29.) {
      float l = w < 19. ? 1. : -1., t = cuero.x, k = cuero.y; vec3 h = vec3(${HOMBRO.join(', ')}), q = vec3(transformed.x*l, transformed.yz) - h; n.x *= l;
      // Abierta: el brazo sube y baja, y la mano lo sigue un poco después.
      float m = ${g1(ALA.L * 0.5)}; if (q.x > m) { q.x -= m; rota(q.xy, n.xy, uPunta); q.x += m; } rota(q.xy, n.xy, uVivo.w);
      // Plegada: pegada al costado, con la punta hacia la cola.
      vec3 f = vec3(.055 + .075*sin(3.14*min(1., t*1.15)) - .10*smoothstep(.45, 1., t) + .02*(1. - k), -.02 - .27*k*(1. - .72*t) - .05*t, .10 - 1.22*t + .05*k); f.x += .012*(normal.y > 0. ? 1. : -.4); f *= ${g1(1)};
      float a = smoothstep(0., 1., uVivo.z); q = mix(f, q, a); q.y += ${g1(0.1)}*sin(3.14*a); n = normalize(mix(vec3(.96, .25, 0.), n, a)); transformed = (q + h)*vec3(l, 1., 1.); n.x *= l;
    }
    vNormal = normalize(normalMatrix*n); }`,
  cabeza: `varying vec3 vPiel, vSuyo; uniform vec3 uLuz, uLuzDe, uBrillo; ${RUIDO}`,
  color: `vec3 base = diffuseColor.rgb; float t0 = vPiel.z, moja = step(t0, 2.5);
    if (t0 < 1.5) { float r = ruido(vSuyo.zy*vec2(2.1, 3.2) + vSuyo.x*2.), f = ruido(vSuyo.zy*vec2(13., 21.) + vSuyo.x*9.), ray = smoothstep(.86, .94, ruido(vec2(vSuyo.z*2.2 + vSuyo.y*3., vSuyo.y*26. - vSuyo.z*9.)))*smoothstep(.55, .7, r); base *= .90 + .16*r + .07*f; base = mix(base, base*1.25 + .05, ray*.4); }
    else if (t0 < 2.5) { vec2 q = vec2(vPiel.x*11., vPiel.y*5.1); q.x += .5*mod(floor(q.y), 2.); vec2 f = fract(q) - vec2(.5, .5); float fi = fwidth(q.x) + fwidth(q.y), d = length(f*vec2(1., .9) + vec2(.18, 0.)), es = smoothstep(1.3, .5, fi); base *= mix(1., .84 + .30*smoothstep(.62, .20, d), es); base = mix(base, vec3(.10,.30,.52), smoothstep(.34, .22, length(fract(vSuyo.zy*vec2(5.2, 6.1) + .5*floor(vSuyo.y*6.1)) - .5))*smoothstep(-.02, .12, vSuyo.y)*step(.42, azar1(floor(vSuyo.zy*vec2(5.2, 6.1))))*.65); }
    else if (t0 < 3.5) { vec2 q = vec2(vSuyo.z*9., (vSuyo.x + vSuyo.y)*9.); q.y += .5*mod(floor(q.x), 2.); vec2 f = fract(q) - .5; float fi = fwidth(q.x) + fwidth(q.y); base *= mix(.98, .92 + .11*smoothstep(.65, .15, length(f + vec2(-.2, 0.))), smoothstep(1.3, .5, fi)); }
    else if (t0 < 4.5) { float g = vPiel.x*17. + vPiel.y*2.6*vPiel.x, a = abs(fract(g) - .5)*2., fi = fwidth(g), cu = smoothstep(.30, .42, vPiel.y); base *= mix(1., mix(.96 + .06*ruido(vPiel.xy*vec2(40., 14.)), .80 + .24*smoothstep(1., .72, a), cu), smoothstep(1.1, .4, fi)); base = mix(base, base*.90, smoothstep(.03, .0, abs(vPiel.y - .36 - .02*sin(vPiel.x*70.)))*.8); }
    diffuseColor.rgb = base;`,
  brillo: `vec3 vi = normalize(vViewPosition), re = reflect(-vi, normal); float dia = 1. - uNoche, borde = pow(1. - max(dot(normal, vi), 0.), 2.6), sol = max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.52,.55,.62)*dia); outgoingLight += diffuseColor.rgb*vec3(.26,.30,.36)*borde*dia + uLuz*moja*(pow(sol, 40.)*.42 + pow(sol, 300.)*.6) + uBrillo*moja*borde*.24 + step(4.5, t0)*uLuz*pow(sol, 60.)*.35;
    outgoingLight = mix(outgoingLight, outgoingLight*.7 + diffuseColor.rgb*(vec3(.03,.05,.09) + vec3(.20,.30,.52)*borde), uNoche*.8);`,
});

/** Cuándo rompe el agua cada quien, en los segundos de su gesto: [cuándo, qué parte del cuerpo, qué tan recio]. La espuma empieza cuando la toca, no cuando ya se hundió. */
const GOLPES = (S, t = 0) => { const r = rompe(S); return [[t + r.sale[0] * S.T, NARIZ, 0.75], [t + r.entra[0] * S.T, NARIZ, 1.15], [t + r.acaba[0] * S.T, -NARIZ, 0.7]]; };
const ROMPE = {
  pez: SALTOS.flatMap(([t], i) => [[t + 0.12, 0, i === 3 ? 0.5 : 0.4], [t + SALTA - 0.12, 0, i === 3 ? 0.62 : 0.5]]),
  delfin: [[DELFIN.saluda[0] - 0.85, NARIZ, 0.7], [DELFIN.saluda[1] + 2.3, NARIZ, 0.6], ...Array.from({ length: 16 }, (_, i) => brincoDe(DELFIN.sigue + 4.01 + i * DELFIN.cada)).flatMap((b) => (b ? GOLPES(b.S, b.t) : []))],
}, DE_PASO = GOLPES(SALTO);
/** El medio ancho de un delfín a `s` metros de su centro. */
const GORDO = [[-4.7, 0.25], [-3.9, 0.3], [-3, 0.5], [-1.7, 0.8], [-0.3, 1.02], [1, 1.06], [2.2, 0.98], [3, 0.8], [3.5, 0.55], [3.8, 0.32], [4.6, 0.18]];
const gordo = (s) => { let i = 0; while (i < GORDO.length - 2 && GORDO[i + 1][0] < s) i++; const [a, u] = GORDO[i], [b, w] = GORDO[i + 1]; return mezcla(u, w, tope((s - a) / (b - a))); };
/** Dónde se le para: cerca de lo más alto del lomo, un poco de lado. En las medidas de la cría. */
const LOMO = [0.5, 3.27, 0.15];
/** `E`, el cuerpo de la cría; `talla`, su tamaño. */
export function compania(E) {
  const G = new T.Group(), quien = {}, v = V(), espuma = espumas(), memoria = new Map(), ultimo = {}; G.add(espuma);
  const nuevo = (hace) => { const P = vivo(), o = hace(bicho(P)); o.castShadow = o.receiveShadow = true; o.rotation.order = 'YXZ'; o.layers.set(1); o.visible = false; o.userData.P = P; G.add(o); return o; };
  // Los delfines son uno solo, repetido: el amigo de la cría es el primero de la manada. El pez y la gaviota se arman la primera vez que vienen.
  const manada = [nuevo(delfin)]; while (manada.length < MANADA.son) manada.push(nuevo((m) => new T.Mesh(manada[0].geometry, m)));
  const trae = (k) => (quien[k] ??= k === 'delfin' ? manada[0] : nuevo({ pez: dorado, gaviota }[k]));
  /** Lo pone en su lugar, con el anillo de espuma donde lo corta el agua. */
  const ponDelfin = (o, e, w) => {
    o.visible = true; o.position.set(e[0], e[1], e[2]); o.rotation.set(-e[4], e[3], 0.06 * sin(w * 1.7)); o.userData.P.uVivo.value.set(e[5], 0.7 * sin(w * 5.2), 0, 0); o.userData.P.uPunta.value = paso(-0.1, -0.6, e[4]);
    for (const [f, s, para] of corta(e[1] - AGUA, e[4], e[5])) { const g = gordo(s); espuma.userData.pon(e[0] + sin(e[3]) * f, e[2] + cos(e[3]) * f, g + MARGEN, min(g / max(para, 0.3), 2.4 * g) + MARGEN, e[3], ANILLO, 0, tope(min((NARIZ + 0.2 - s) / 0.9, (s + NARIZ + 0.3) / 0.8))); }
  };
  /** Los golpes que ya dio y todavía se ven. `en(t)`, dónde iba entonces. */
  const golpea = (golpes, w, llave, en) => { let ultimo = null; for (const [t, s, f] of golpes) { const e = w - t; if (e < 0 || e > 4.4) continue; const k = `${llave} ${t.toFixed(2)}`; if (!memoria.has(k)) { if (memoria.size > 80) memoria.clear(); const p = en(t); if (p) { const [d] = enSuCuerpo(s, p[4], p[5] ?? 0); memoria.set(k, [p[0] + sin(p[3]) * d, p[2] + cos(p[3]) * d, p[3]]); } else memoria.set(k, null); } const p = memoria.get(k); if (!p) continue; espuma.userData.pon(p[0], p[1], 5.2 * f, 5.2 * f, p[2], RUEDO, e / 4.4, 1); if (e < 1.25) espuma.userData.pon(p[0], p[1], 2.7 * f, 4.2 * f, p[2], CHORRO, e / 1.25, 0.95); ultimo = [t, p, f]; } return ultimo; };
  /** Los que pasan de largo. Con lluvia o de noche no empiezan otro salto. */
  const paseo = new Map();
  /** Y si el velero anda por ahí, esa vez no vienen. */
  const sola = ({ n, por }) => { if (paseo.has(n)) return paseo.get(n); const si = !(VELA.hay && abs(VELA.z - por.z) < 26 && VELA.x > por.x - 45 && VELA.x < por.x + 143); if (paseo.size > 60) paseo.clear(); paseo.set(n, si); return si; };
  const pasan = (doce) => {
    const A = pasada(doce, haceLaCria); if (!A || !sola(A)) return;
    for (let j = 0; j < MANADA.son; j++) {
      const t0 = MANADA.tras[j], i = floor((A.w - t0) / MANADA.ciclo), e = enManada(A, j, A.w), sale = (n) => { const k = `${A.n} ${j} ${n}`; if (!paseo.has(k)) { if (paseo.size > 60) paseo.clear(); paseo.set(k, U.uLluvia.value < 0.3 && U.uNoche.value < 0.6); } return paseo.get(k); };
      if (e && sale(e.i)) { e.e[1] += AGUA; ponDelfin(manada[j], e.e, A.w + j * 0.7); }
      for (const n of [i - 1, i]) if (n >= 0 && n < 4 && sale(n)) golpea(DE_PASO.map(([t, s, f]) => [t0 + n * MANADA.ciclo + t, s, f]), A.w, `${A.n} ${j}`, (t) => enManada(A, j, t)?.e);
    }
  };
  const enSuSitio = (q) => (q.visita === 'pez' ? elPez(q.w, q.R, AGUA) : q.visita === 'delfin' ? elDelfin(q.w, q.R, q, q.m, AGUA) : null);
  /** Del cielo al lomo y del lomo al cielo. */
  const ave = (q, w) => { const g = laGaviota(w); if (!g) return null; E.updateMatrix(); const de = q.R.l ? 1 : -1; v.set(LOMO[0] * de, LOMO[1], LOMO[2]).applyMatrix4(E.matrix); const a = 2.3 * de, l = g.viene ? 1 : -1, p = g.p, b = a - (g.viene ? 0 : 1.1) * de, lado = sin(p * PI) * 7 * l; return { g, p: [v.x + sin(b) * 52 * p + cos(b) * lado, v.y + 24 * p ** 1.25 + 0.5 * paso(0, 0.05, p) * paso(0.2, 0.05, p), v.z + cos(b) * 52 * p - sin(b) * lado] }; };
  return {
    grupo: G,
    /** Dónde está quien vino a verla: lo que ella mira. A la gaviota ya posada la tiene detrás: la mira por encima del hombro. */
    donde: (q) => { if (q.visita === 'gaviota') { const a = ave(q, tope(q.w, GAVIOTA.llega[0] + 0.01, GAVIOTA.seVa[1] - 0.01)); if (!a) return null; const k = paso(0.04, 0.22, a.g.p), h = q.ry + (q.R.l ? 1.12 : -1.12), cx = q.x + sin(q.ry) * 7.6, cz = q.z + cos(q.ry) * 7.6; return [mezcla(cx + sin(h) * 9, a.p[0], k), mezcla(AGUA + 6.6, a.p[1] + 1.2, k), mezcla(cz + cos(h) * 9, a.p[2], k)]; } const e = enSuSitio(q); if (e) { ultimo[q.visita] = e; return [e[0], e[1] + (q.visita === 'delfin' ? 1.2 : 0), e[2]]; } const u = ultimo[q.visita]; return u ? [u[0], AGUA, u[2]] : [q.x + sin(q.ry) * 12, AGUA, q.z + cos(q.ry) * 12]; },
    mueve(q, doce) {
      for (const k in quien) quien[k].visible = false;
      for (const o of manada) o.visible = false;
      espuma.userData.vacia(); pasan(doce); if (q.visita) visita(q, doce); espuma.userData.lista();
    },
  };
  function visita(q, doce) {
    const { w } = q, n0 = doce - w;
    if (q.visita === 'gaviota') {
      const a = ave(q, w); if (!a || U.uLluvia.value > 0.3) return; const o = trae('gaviota'), { P } = o.userData, { g } = a, b = ave(q, w + (g.viene && g.p > 0.002 ? 0.08 : g.viene ? 0 : 0.08)) ?? a, vuela = g.vuela; o.visible = true; o.position.set(...a.p);
      const casa = q.ry + (q.R.l ? 1 : -1) * (0.55 + 0.9 * paso(60, 61.2, w)), dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], va = paso(0.0, 0.05, g.p), rumbo = atan2(dx, dz), gira = casa + atan2(sin(rumbo - casa), cos(rumbo - casa)) * va;
      // Aletea al llegar y al irse; en medio, planea. Ya parada, estira las alas una vez.
      const recio = max(paso(0.16, 0.02, g.p), g.viene ? 0 : paso(1, 0.5, g.p)), estira = paso(82, 83.4, w) * paso(88, 86.6, w), f = w * 15.7; o.rotation.set(-0.42 * paso(0.12, 0.02, g.p) * vuela + 0.05 * sin(w * 0.9) * (1 - vuela) * 0.3, gira, 0.25 * sin(g.p * PI) * (g.viene ? 1 : -1) * va);
      P.uVivo.value.set(0, 0, max(vuela, 0.72 * estira), mezcla(0.16 + 0.05 * sin(w * 1.3), 0.12 + 0.62 * sin(f), recio) * vuela + 0.5 * estira); P.uPunta.value = mezcla(-0.18, -0.12 + 0.5 * sin(f - 1.1), recio) * vuela - 0.2 * estira;
      // Voltea a un lado y al otro, y dos veces picotea el carey.
      const pica = max(...[47, 48.4, 73].map((t) => paso(t, t + 0.35, w) * paso(t + 0.95, t + 0.5, w))), ve = (c) => { const i = floor(w / c), k = paso(0, 0.35, w - i * c), z = (j) => (sin(j * 91.7) * 43758.5) % 1; return mezcla(z(i - 1), z(i), k); }; P.uCuello.value.set(0.95 * ve(2.7) * (1 - vuela) * (1 - pica), -1.25 * pica + 0.12 * ve(3.9) * (1 - vuela)); return;
    }
    const e = enSuSitio(q), g = golpea(ROMPE[q.visita], w, n0.toFixed(0), (t) => { const h = haceLaCria(n0 + t); return enSuSitio({ ...h, w: t }) ?? enSuSitio({ ...h, w: t - 0.3 }) ?? enSuSitio({ ...h, w: t + 0.3 }); });
    if (g && w - g[0] < 3) q.rocio = [n0 + g[0], 0, g[1][0], g[1][1], g[1][2], (q.visita === 'pez' ? 6.8 : 5) * g[2]];
    if (!e) return; const o = trae(q.visita); if (q.visita === 'delfin') { ponDelfin(o, e, w); return; }
    o.visible = true; o.position.set(e[0], e[1], e[2]); o.rotation.set(-e[4], e[3], 0.18 * sin(w * 5)); o.userData.P.uVivo.value.set(0, 0.55 * sin(w * 21), 0, 0);
  }
}
