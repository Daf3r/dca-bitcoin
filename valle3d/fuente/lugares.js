// Los seis lugares de «Próxima parada» (rumbo.js: lugares), en una franja que se repite: cada uno mide W metros de ancho y encaja con
// el siguiente, así que tres seguidos hacen un paisaje. `node lugares.mjs` saca sus fotos; a la app entran solo los que ya están en la orilla (lago.js).
import * as T from 'three';
import { EMPINA, tejado } from './aldea.js';
import { roca, brillo, halos, ventana } from './camino.js';
import { copaLejana, fondoDeFranja, FRANJA } from './confines.js';
import { SUYA } from './flora-suya.js';
import { LISTAS } from './horas.js';
import { barca, velero } from './laguna.js';
import { LAMPARAS, mate, RUIDO, U } from './materiales.js';
import { alMolino } from './orilla-mundo.js';
import { follaje, hojasMate, mata, puerta } from './pueblo.js';
import { cabina, estacion, torre } from './teleferico.js';
import { tela, viste } from './tinta.js';
import { tren as elTren } from './tren.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tabla, tope } from './util.js';
import { pino, redondo } from './vegetacion.js';

export const W = 18, N = 6, L = W * N;
const { PI, cos, sin, hypot, abs, max, min } = Math;
const MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', CREMA = '#fff1d6', ROJO = '#dd4a34', FIERRO = '#2b3f4c', ORO = '#ffce5a', PIEDRA = '#b9b7a8';
const FARO = 0, MOLINO = 1, TREN = 2, CRISTAL = 3, NIDO = 4, CABINA = 5;
const TORRE = 6.6; // lo alto de la torre del teleférico, antes de reducirla
export const cx = (k) => (k + 0.5) * W;
/** Distancia en x al centro del lugar `k`, por el lado más corto de la vuelta. */
const dx = (x, k) => { const d = (((x - cx(k)) % L) + L * 1.5) % L; return d - L / 2; };
/** Ruido que se repite cada L metros. */
const rp = (x, z, f, s = 0, n = 3) => {
  x = ((x % L) + L) % L;
  const k = paso(L - 14, L, x);
  return mezcla(fbm(x * f + s, z * f + s * 1.7, n), fbm((x - L) * f + s, z * f + s * 1.7, n), k);
};
const PI2 = PI * 2;
/** Por dónde va el sendero de delante. */
export const senda = (x) => 8.6 + sin((x / L) * PI2 * 5 + 0.6) * 0.55 + sin((x / L) * PI2 * 2) * 0.35;
/** El arroyo del molino: sale del lago, pasa por la rueda y cruza el sendero. */
export const arroyo = tabla([[-12, 5], [-6, 4.8], [-2.5, 4.15], [-0.5, 3.4], [1.6, 1.95], [3.4, 1.75], [6, 2.5], [8.6, 3.7], [16, 6.4]]);
export const ANCHO = 1.12;
const alArroyo = (x, z) => abs(dx(x, MOLINO) - arroyo(z));
const PERFIL = tabla([[-14, -2.6], [-10, -1.5], [-7.4, -0.32], [-6.2, 0.18], [-3.5, 0.55], [0, 0.66], [4, 0.46], [7, 0.12], [8.6, 0.02], [10.5, 0.1], [16, 0.5]]);
const bulto = (x, z, k, a, b, r, h, m = 1) => { const d = hypot(dx(x, k) - a, (z - b) * m); return h * (1 - paso(r * 0.35, r, d)); };
/** Los ramales: del sendero a la puerta de cada lugar. */
const RAMAL = [[-0.2, 1.4], [-1.9, 2.6], null, [0, 3.1], [-1.4, 3.6], [-3.2, 3.2]];
const alRamal = (x, z) => {
  let d = 9;
  for (let k = 0; k < N; k++) {
    const r = RAMAL[k];
    if (!r || z < r[1] - 0.4 || z > 9) continue;
    const t = tope((z - r[1]) / (8.4 - r[1])), a = r[0] + (k % 2 ? 1 : -1) * 1.5 * t * t + sin(t * 3.1) * 0.3;
    d = min(d, abs(dx(x, k) - a) - 0.12 * t);
  }
  return d;
};
export function suelo(x, z) {
  let y = PERFIL(z + (rp(x, 3, 0.12, 5) - 0.5) * 3.2 * paso(2, -4, z)) + (rp(x, z, 0.23, 9) - 0.5) * 0.5 * (1 - paso(6.2, 7.6, z) * paso(11, 9.8, z));
  y += bulto(x, z, FARO, -0.7, -1.4, 5.6, 1.15) + bulto(x, z, NIDO, 0, -1.2, 5.6, 1.7) + bulto(x, z, CABINA, 5.9, -3.4, 5, 2.5, 1.1);
  y += bulto(x, z, TREN, -8.4, -2.9, 5, 3.3, 1.15) + bulto(x, z, TREN, 8.4, -2.9, 5, 3.3, 1.15) - bulto(x, z, TREN, 0, -4, 6.4, 1.75, 0.8);
  y = mezcla(y, y - 0.12, 1 - paso(0.7, 1.35, abs(z - senda(x))));
  const a = alArroyo(x, z);
  if (a < 3) y = mezcla(-0.62, y, paso(ANCHO * 0.55, ANCHO * 1.65, a));
  return y;
}
const AGUA = -0.3;
/** El terreno: prado con manchas, arena en la orilla, roca en lo empinado y el sendero de tierra. */
function terreno() {
  const nx = 940, nz = 270, z0 = -11, z1 = 17, pos = new Float32Array((nx + 1) * (nz + 1) * 3), col = new Float32Array(pos.length), ix = [], c = new T.Color();
  const [V1, R1, S1] = FRANJA?.tierra ?? [['#6f9f5c', '#8fb467', '#b7c67c', '#578a5c'], ['#a8a698', '#7d8088'], ['#e0b577', '#c08f55']], V = V1.map((q) => new T.Color(q)), ARENA = new T.Color('#e9cf95'), ROCA = new T.Color(R1[0]), ROCAO = new T.Color(R1[1]), TIERRA = new T.Color(S1[0]), ORILLA = new T.Color(S1[1]), FONDO = new T.Color('#3f8f8c');
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = (i / nx) * L, z = mezcla(z0, z1, j / nz), y = suelo(x, z), k = (j * (nx + 1) + i) * 3;
    pos.set([x, y, z], k);
    const n = rp(x, z, 0.32, 21), g = rp(x, z, 1.7, 33, 2), e = hypot(suelo(x + 0.2, z) - suelo(x - 0.2, z), suelo(x, z + 0.2) - suelo(x, z - 0.2)) / 0.4;
    c.copy(V[0]).lerp(V[1], paso(0.32, 0.6, n)).lerp(V[2], paso(0.56, 0.78, n) * 0.75).lerp(V[3], paso(0.55, 0.8, g) * 0.3);
    c.lerp(g > 0.5 ? ROCA : ROCAO, paso(0.72, 1.0, e + (g - 0.5) * 0.4) * paso(-0.2, 0.4, y));
    c.lerp(ARENA, paso(0.34, 0.06, y + (g - 0.5) * 0.18) * paso(-3.4, -5, z));
    const s = abs(z - senda(x)) + (g - 0.5) * 0.24, r = alRamal(x, z) + (g - 0.5) * 0.2, d = min(s - 1.18, r - 0.52);
    c.lerp(ORILLA, paso(0.2, 0.04, d) * 0.62).lerp(TIERRA, paso(0.05, -0.12, d)).lerp(ORILLA, paso(0.62, 0.3, abs(s - 0.5)) * 0.18 * paso(0, -0.2, d));
    const a = alArroyo(x, z);
    if (a < 2.4) c.lerp(ARENA, paso(ANCHO * 1.55, ANCHO * 1.2, a + (g - 0.5) * 0.3) * 0.8);
    c.lerp(FONDO, paso(AGUA + 0.02, AGUA - 0.7, y) * 0.85);
    c.toArray(col, k);
    if (i < nx && j < nz) { const q = j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
  }
  const h = new T.BufferGeometry();
  h.setAttribute('position', new T.BufferAttribute(pos, 3));
  h.setAttribute('color', new T.BufferAttribute(col, 3));
  h.setIndex(ix);
  h.computeVertexNormals();
  const m = new T.Mesh(h, mate({ side: T.DoubleSide }));
  m.receiveShadow = m.castShadow = true;
  return m;
}
/** El agua del lago y del arroyo: dos tonos, rayitas de luz y espuma donde toca tierra. La altura del fondo viaja en cada punto. */
export const AG = { a: { value: new T.Color() }, b: { value: new T.Color() }, luz: { value: new T.Color() } };
function agua() {
  const nx = 720, nz = 150, z0 = -24, z1 = 17, pos = [], hondo = [], ix = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = (i / nx) * L, z = mezcla(z0, z1, j / nz);
    pos.push(x, AGUA, z);
    hondo.push(z < -10.8 ? 2.6 : AGUA - suelo(x, z));
    if (i < nx && j < nz) { const q = j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('hondo', new T.Float32BufferAttribute(hondo, 1));
  g.setIndex(ix);
  return new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...AG }, vertexShader: 'attribute float hondo; varying float vH; varying vec3 vP; void main(){ vH = hondo; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying float vH; varying vec3 vP; uniform vec3 a, b, luz; uniform float uNoche; ${RUIDO}
      float rr(vec2 p, vec2 f){ float k = smoothstep(${L - 14}., ${L}., p.x); return mix(ruido(p*f), ruido((p - vec2(${L}., 0.))*f), k); }
      void main(){
        if (vH < .0) discard;
        float lejos = smoothstep(-6., -21., vP.z);
        vec3 c = mix(b, a, smoothstep(.1, 1.7, vH)*(1. - lejos*.35)); c = mix(c, luz, lejos*mix(.26, .10, uNoche));
        float r = rr(vP.xz, vec2(.5, 3.2)), q = rr(vP.xz + vec2(0., 40.), vec2(.9, 5.));
        c += luz*(smoothstep(.72, .80, r)*.22 + smoothstep(.80, .86, q)*.25)*mix(1., .26, uNoche);
        c = mix(c, mix(luz, vec3(1.), .5), smoothstep(.20, .08, vH + (q - .5)*.10)*.75*mix(1., .5, uNoche));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}
/** Lomas y montañas de detrás: una cresta con laderas, que se repite. */
function sierra({ z, fondo, cresta, base, abajo, arriba, nieve = 99, barranco, semi, rellano }) {
  const nx = 1500, nz = 44, pos = [], col = [], ix = [], a = new T.Color(abajo), b = new T.Color(arriba), bl = new T.Color('#fbfdff'), c = new T.Color();
  // (788) La altura y el suelo de la obra dependen sólo de x. Se calculan una vez para las 45 filas.
  const perfil = Array.from({ length: nx + 1 }, (_, i) => {
    const x = (i / nx) * L;
    return { x, H: cresta(x), cima: rellano ? 1 - rellano(x) / fondo : 1 };
  });
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    // Bajo la obra se alcanza la cota antes del borde. La última fila sigue en z.
    const { x, H, cima } = perfil[i], v = j / nz, u = min(1, v / cima);
    const q = 1 - abs(2 * rp(x + u * 1.3, u * 5, nieve < 90 ? 0.62 : 0.42, semi, nieve < 90 ? 4 : 3) - 1);
    const y = base + (H - base) * u ** 1.25 + (q - 0.55) * barranco * u * (1 - u) * 4;
    pos.push(x, y, z + fondo * (1 - v));
    c.copy(a).lerp(b, tope(u * 0.85 + (rp(x, u * 6, 0.5, semi + 3) - 0.5) * 0.5));
    if (y > nieve - 1.9) c.lerp(bl, paso(nieve - 0.05, nieve + 0.12, y + (q - 0.55) * 2.6 + (rp(x, u * 9, 1.6, semi + 7) - 0.5) * 0.9));
    c.toArray(col, col.length);
    if (i < nx && j < nz) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return new T.Mesh(g, mate({ side: T.DoubleSide }));
}
const pico = (x, en, r, h) => { let d = (((x - en) % L) + L * 1.5) % L - L / 2; d = abs(d) / r; return d < 1 ? h * (1 - d) ** 1.12 : 0; };

/** Una pieza del lugar `k`: `m` lleva la obra y `v` lo que se enciende. */
const TIPOS = { obra: () => mate(), luz: () => brillo({ vertexColors: true, side: T.DoubleSide }) };
let MATE, LUZ;
function malla(m, luz) {
  const h = new T.Mesh(m.geometria(), luz ? (LUZ ??= TIPOS.luz()) : (MATE ??= TIPOS.obra()));
  if (!luz) h.castShadow = h.receiveShadow = true;
  return h;
}
const ambos = (m, v, o, f) => m.en(o, () => v.en(o, f));
/** Una estera de piedras del zócalo. */
const sillares = (m, w, h, z, az, tonos = ['#a9a79a', '#c9c6b6', '#b7b4a4']) => {
  for (let y = 0.16; y < h - 0.1; y += 0.34) for (let x = -w / 2 + 0.25 + az() * 0.3; x < w / 2 - 0.2; x += 0.62 + az() * 0.2) if (az() < 0.55) m.bloque(0.46 + az() * 0.14, 0.24, 0.07, tonos[(az() * 3) | 0], { x, y, z, r: 0.03 });
};
const baranda = (m, r, y, h, n, color, de = 0, a = PI2) => {
  const P = Array.from({ length: n + 1 }, (_, i) => { const t = mezcla(de, a, i / n); return [cos(t) * r, 0, sin(t) * r]; });
  const lleno = a - de > PI2 - 0.01;
  for (const [i, p] of P.entries()) if (!lleno || i < n) m.cil(0.035, 0.035, h, color, { x: p[0], y: y + h / 2, z: p[2], n: 6 });
  for (const k of [0.55, 1]) m.tubo((lleno ? P.slice(0, -1) : P).map(([x, , z]) => [x, y + h * k, z]), 0.04, color, { n: 6, cerrado: lleno, tramos: n * 3 });
};
const cerca = (m, puntos, k = 1) => {
  puntos.forEach(([x, z], i) => {
    const y = suelo(x, z);
    m.bloque(0.16 * k, 0.95 * k, 0.16 * k, MADC, { x, y: y + 0.34 * k, z, r: 0.04 });
    if (!i) return;
    const [a, b] = puntos[i - 1], ya = suelo(a, b), l = hypot(x - a, z - b);
    for (const h of [0.34, 0.66]) m.bloque(l + 0.1, 0.09 * k, 0.07 * k, '#c08650', { x: (x + a) / 2, y: (y + ya) / 2 + h * k, z: (z + b) / 2, ry: -Math.atan2(z - b, x - a), rz: Math.atan2(y - ya, l), r: 0.02 });
  });
};
const letrero = (m, x, z, tono = ORO, ry = 0) => {
  const y = suelo(x, z);
  m.en({ x, y, z, ry }, () => {
    m.cil(0.09, 0.075, 1.5, MADO, { y: 0.7, n: 8 });
    const f = new T.Shape().moveTo(-0.55, -0.2).lineTo(0.42, -0.2).lineTo(0.68, 0).lineTo(0.42, 0.2).lineTo(-0.55, 0.2).lineTo(-0.55, -0.2);
    m.placa(f, 0.09, MADC, { y: 1.22, z: 0.05, bisel: 0.02 }).cil(0.1, 0.1, 0.04, tono, { x: -0.28, y: 1.22, z: 0.18, rx: PI / 2, n: 12 });
    m.bloque(0.5, 0.055, 0.03, MADO, { x: 0.12, y: 1.22, z: 0.18, r: 0.01 });
  });
};

// En Navidad, cada lugar lleva sus luces. Van en las medidas de la pieza que adornan.
let NAVIDAD = false;
export const ponNavidad = (si) => { NAVIDAD = si; };
export const FOCOS = ['#ff5a4a', '#ffd86a', '#53d6c0', '#fff4d6', '#ff9a3a'];
/** Una guirnalda por `puntos`: el cable cuelga `cae` entre uno y otro. */
export const luces = (m, v, puntos, cae = 0.12, cada = 0.36, k = 1) => {
  if (!NAVIDAD) return;
  let q = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1], b = puntos[i], l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(1, Math.round(l / cada)), en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)];
    m.tubo(Array.from({ length: 6 }, (_, j) => en(j / 5)), 0.022 * k, '#2f4a3a', { n: 5, tramos: 10, tapas: false });
    for (let j = 0; j < n; j++) { const [x, y, z] = en((j + 0.5) / n); v.esfera(0.085 * k, FOCOS[q++ % 5], { x, y: y - 0.06 * k, z, n: 9 }); }
  }
};
/** La corona de la puerta. */
const corona = (m, x, y, z, s = 1) => {
  if (!NAVIDAD) return;
  m.pon(new T.TorusGeometry(0.17 * s, 0.065 * s, 8, 20), '#2f7f4a', { x, y, z });
  for (let i = 0; i < 7; i++) m.esfera(0.035 * s, i % 2 ? '#ffce5a' : '#e2402f', { x: x + cos(i * 0.898) * 0.17 * s, y: y + sin(i * 0.898) * 0.17 * s, z: z + 0.06 * s, n: 7 });
  m.esfera(0.06 * s, '#e2402f', { x, y: y - 0.18 * s, z: z + 0.07 * s, n: 8 });
};

export const HAL = []; // los halos de los faroles: [x, y, z, radio]
export const LAMP = Array.from({ length: N }, () => []);
const farolito = (m, v, k, x, z, alto = 2.1) => {
  const X = cx(k) + x, y = suelo(X, z);
  m.cil(0.13, 0.1, 0.18, FIERRO, { x: X, y: y + 0.06, z, n: 10 }).cil(0.055, 0.045, alto, FIERRO, { x: X, y: y + alto / 2, z, n: 8 });
  m.cil(0.13, 0.19, 0.05, FIERRO, { x: X, y: y + alto + 0.02, z, n: 6 }).cil(0.26, 0.06, 0.2, FIERRO, { x: X, y: y + alto + 0.5, z, n: 6 }).esfera(0.055, ORO, { x: X, y: y + alto + 0.64, z, n: 8 });
  v.cil(0.12, 0.19, 0.38, '#fff3d0', { x: X, y: y + alto + 0.22, z, n: 6 });
  HAL.push([X, y + alto + 0.24, z, 1.5]);
  LAMP[k].push([X, y + alto + 0.1, z + 0.3, 5.2]);
};

export function faro(m, v) {
  const X = cx(FARO) - 0.9, Z = -1.3, y = suelo(X, Z) - 0.1, az = semilla(5);
  // El peñón: rocas grandes al pie, con el prado entre ellas.
  for (const [a, b, s, i, c] of [[-3.3, 1.3, 1.25, 0, '#8f919a'], [-2.2, 2.6, 0.85, 1, '#a8a69c'], [5.3, 0.9, 0.7, 2, '#9b9ba0'], [-4.1, -1, 1.4, 3, '#83868f'], [3.3, -1.8, 1.2, 4, '#94959b'], [5.0, 2.3, 0.4, 5, '#b2afa2'], [-3.1, 3.2, 0.45, 2, '#b2afa2']]) m.pon(roca(i), c, { x: X + a, y: suelo(X + a, Z + b) + s * 0.12, z: Z + b, s, ry: i * 1.3 });
  viste('faro', [m], () => ambos(m, v, { x: X, y, z: Z, s: 0.86 }, () => {
    m.cil(2.05, 1.9, 0.5, '#c4bfae', { y: 0.2, n: 32 }).torno([[1.9, 0.42], [1.98, 0.46], [1.98, 0.58], [1.9, 0.6]], '#e4dcc6', { n: 32 });
    // La torre, por tramos: blanco y rojo.
    const R = (h) => mezcla(1.42, 0.88, (h / 5.2) ** 0.92), T0 = [0.5, 1.55, 2.55, 3.55, 4.5, 5.5];
    T0.slice(0, -1).forEach((a, i) => { const b = T0[i + 1], n = 4; m.torno(Array.from({ length: n + 1 }, (_, k) => { const h = mezcla(a, b, k / n); return [R(h - 0.5), h]; }), i % 2 ? '#e2492f' : '#fff6e4', { n: 40 }); });
    // La puerta con sus escalones y las ventanitas, una por tramo, dando la vuelta.
    m.en({ y: 0.5, z: 1.36, rx: -0.06 }, () => puerta(m, 0, 0, 0.62, 1.15, '#2f6f7c', { enArco: true, marco: '#e8d3a4' }));
    for (let i = 0; i < 3; i++) m.bloque(1.3 - i * 0.12, 0.17, 0.4, '#d9d2bd', { y: 0.42 - i * 0.16, z: 1.84 + i * 0.3, r: 0.04 });
    for (const [h, a] of [[2.0, 0.55], [3.05, -0.35], [4.0, 0.45]]) ambos(m, v, { y: h, ry: a }, () => { const z = R(h - 0.5); m.bloque(0.44, 0.62, 0.16, '#e8d3a4', { z, r: 0.06 }); v.caja(0.26, 0.42, 0.06, '#3f7480', { z: z + 0.08 }); m.caja(0.04, 0.42, 0.05, '#e8d3a4', { z: z + 0.12 }); });
    // El balcón sobre ménsulas y la linterna.
    for (let i = 0; i < 12; i++) m.en({ y: 5.36, ry: (i * PI) / 6 }, () => m.bloque(0.13, 0.32, 0.42, FIERRO, { z: 1.02, r: 0.03 }));
    m.torno([[0, 5.5], [1.32, 5.5], [1.38, 5.56], [1.38, 5.66], [0, 5.66]], FIERRO, { n: 36 });
    baranda(m, 1.3, 5.66, 0.52, 14, '#35505f');
    m.cil(0.8, 0.8, 0.3, '#fff6e4', { y: 5.8, n: 28 });
    v.cil(0.68, 0.68, 0.92, '#ffe9a4', { y: 6.4, n: 24 });
    for (let i = 0; i < 8; i++) m.en({ ry: (i * PI) / 4 }, () => m.bloque(0.055, 0.95, 0.055, FIERRO, { y: 6.4, z: 0.7, r: 0.01 }));
    m.pon(new T.TorusGeometry(0.7, 0.035, 6, 32), FIERRO, { y: 6.4, rx: PI / 2 });
    viste('techoDelFaro', [m], () => m.torno([[0.98, 6.84], [1.0, 6.9], [0.86, 7.08], [0.6, 7.36], [0.26, 7.6], [0.12, 7.66], [0, 7.67]], '#e2492f', { n: 32 }).torno([[0, 6.83], [0.99, 6.83], [1.0, 6.9], [0.9, 6.94]], '#b5371f', { n: 32 }));
    m.esfera(0.15, ORO, { y: 7.76, n: 14 }).cil(0.028, 0.018, 0.6, FIERRO, { y: 8.08, n: 6 });
    luces(m, v, Array.from({ length: 61 }, (_, i) => { const h = 1.95 + (i / 60) * 3.2, a = i * 0.34, q = R(h - 0.5) + 0.05; return [sin(a) * q, h, cos(a) * q]; }), 0, 0.42);
    corona(m, 0, 1.36, 1.55);
  }));
  // La casa del farero, pegada a la torre.
  const hx = X + 3.2, hz = Z + 0.6, hy = suelo(hx, hz) - 0.08;
  m.bloque(3.3, 0.5, 2.5, '#c4bfae', { x: hx, y: hy + 0.02, z: hz, r: 0.08 });
  ambos(m, v, { x: hx, y: hy + 0.2, z: hz }, () => {
    m.bloque(2.7, 1.5, 2.0, ['#f3e0bd', '#fff4de'], { y: 0.76, r: 0.06 });
    m.en({ y: 1.5 }, () => tejado(m, 2.7, 2.0, 0.95, { a: 0.26, semi: 4 }));
    for (const s of [-1, 1]) { const f = new T.Shape().moveTo(-1, 0).lineTo(1, 0).lineTo(0, 0.95 * EMPINA).lineTo(-1, 0); m.placa(f, 0.06, '#fff4de', { x: s * 1.32 - 0.03, y: 1.48, ry: PI / 2 }); }
    m.en({ z: 1.0 }, () => puerta(m, -0.62, 0, 0.56, 1.05, '#d3602f', { marco: '#c99a5c' }));
    ventana(m, v, 0.62, 0.82, 1.03, 0.6, 0.6, '#2f7f88');
    m.bloque(0.85, 0.16, 0.26, MAD, { x: 0.62, y: 0.38, z: 1.16, r: 0.04 });
    mata(m, 0.62, 0.42, 1.18, 0.36, az, undefined, 6);
    luces(m, v, [[-1.5, 1.42, 1.36], [-0.5, 1.42, 1.36], [0.5, 1.42, 1.36], [1.5, 1.42, 1.36]], 0.1, 0.3);
    corona(m, -0.62, 0.74, 1.2, 0.85);
    m.bloque(0.38, 1.0, 0.38, '#c97a56', { x: 0.75, y: 2.2 + 0.6 * (EMPINA - 1), z: -0.35, r: 0.04 }).bloque(0.5, 0.14, 0.5, '#8f4a33', { x: 0.75, y: 2.72 + 0.6 * (EMPINA - 1), z: -0.35, r: 0.03 });
  });
  // Un salvavidas y un barril junto a la puerta.
  m.torno([[0.24, 0], [0.31, 0.18], [0.31, 0.36], [0.24, 0.54], [0, 0.54]], MAD, { x: X + 1.55, y: suelo(X + 1.55, Z + 2.2) - 0.02, z: Z + 2.2, n: 14 });
  LAMP[FARO].push([X, y + 1.9, Z + 2.8, 4.4], [hx, hy + 1.5, hz + 2.2, 4.4]);
}

export function molino(m, v, G) {
  const X = cx(MOLINO) - 0.8, Z = -0.6, y = suelo(X, Z + 1.2) - 0.05, az = semilla(8), RY = -0.72, R = 1.72, RW = 2.98;
  viste('molino', [m], () => ambos(m, v, { x: X, y, z: Z, ry: RY }, () => {
    const w = 4.3, d = 3.5;
    // Abajo piedra; arriba madera clara con sus vigas, un palmo más ancha.
    m.bloque(w, 1.75, d, ['#a5a294', '#c6c2b1'], { y: 0.72, r: 0.1 });
    m.en({ z: d / 2 }, () => sillares(m, w, 1.6, 0.02, az)).en({ x: w / 2, ry: PI / 2 }, () => sillares(m, d, 1.6, 0.02, az));
    m.bloque(w + 0.3, 1.75, d + 0.3, ['#f1d9ae', '#fdeccb'], { y: 2.45, r: 0.05 });
    for (const yy of [1.62, 3.28]) m.bloque(w + 0.44, 0.2, d + 0.44, MADO, { y: yy, r: 0.05 });
    const viga = (a, z, b, h, rz = 0, l = 0) => m.bloque(l || 0.17, l ? 0.15 : h, 0.1, MAD, { x: a, y: b, z, rz, r: 0.03 });
    const cara = (W2, z) => { for (const s of [-1, 1]) { viga(s * (W2 / 2 - 0.08), z, 2.45, 1.6); viga(s * (W2 / 2 - 0.62), z, 2.42, 0, s * 0.98, 1.5); } };
    cara(w + 0.3, d / 2 + 0.18);
    m.en({ ry: PI / 2 }, () => cara(d + 0.3, w / 2 + 0.18));
    m.en({ y: 3.36 }, () => tejado(m, w + 0.3, d + 0.3, 1.95, { a: 0.42, semi: 9 }));
    const f = new T.Shape().moveTo(-1.88, 0).lineTo(1.88, 0).lineTo(0, 1.94 * EMPINA).lineTo(-1.88, 0);
    for (const s of [-1, 1]) m.placa(f, 0.08, '#fdeccb', { x: s * 2.2 - 0.04, y: 3.34, ry: PI / 2 });
    m.en({ x: 2.26, y: 3.9, ry: PI / 2 }, () => v.en({ x: 2.26, y: 3.9, ry: PI / 2 }, () => { m.cil(0.4, 0.4, 0.1, MADO, { rx: PI / 2, n: 20 }); v.cil(0.3, 0.3, 0.12, '#3f7480', { rx: PI / 2, n: 20 }); m.caja(0.05, 0.6, 0.16, MADO).caja(0.6, 0.05, 0.16, MADO); }));
    m.en({ z: d / 2 }, () => puerta(m, -0.75, 0, 0.95, 1.35, '#2f7f78', { enArco: true, marco: MADC }));
    ventana(m, v, 0.95, 0.98, d / 2 + 0.05, 0.72, 0.62, MADC);
    for (const a of [-0.8, 0.8]) ventana(m, v, a, 2.42, d / 2 + 0.2, 0.7, 0.82, '#2f7f78');
    m.bloque(0.95, 0.17, 0.28, MAD, { x: 0.8, y: 1.87, z: d / 2 + 0.36, r: 0.04 });
    mata(m, 0.8, 1.92, d / 2 + 0.38, 0.4, az, undefined, 6);
    ventana(m, v, w / 2 + 0.2, 2.5, -0.9, 0.62, 0.75, '#2f7f78', { ry: PI / 2 });
    m.bloque(0.5, 1.5, 0.5, '#c97a56', { x: -1.15, y: 4.7 + 1.3 * (EMPINA - 1), z: -0.75, r: 0.05 }).bloque(0.64, 0.16, 0.64, '#8f4a33', { x: -1.15, y: 5.45 + 1.3 * (EMPINA - 1), z: -0.75, r: 0.04 });
    luces(m, v, [[-2.5, 3.1, 2.42], [-1.25, 3.1, 2.42], [0, 3.1, 2.42], [1.25, 3.1, 2.42], [2.5, 3.1, 2.42]], 0.14, 0.32);
    luces(m, v, [[2.72, 3.1, 2.3], [2.72, 3.41 + 1.95 * EMPINA, 0], [2.72, 3.1, -2.3]], 0, 0.36);
    corona(m, -0.75, 0.92, 1.95, 1.1);
    alMolino?.(m, v, RW);
    // La rueda, en la pared de la derecha: dos aros, rayos y palas.
    {
      const m = new Modelo('rueda');
      for (const z of [-0.4, 0.4]) {
        m.pon(new T.TorusGeometry(R, 0.1, 7, 44), MADO, { z }).pon(new T.TorusGeometry(R - 0.42, 0.06, 6, 40), MAD, { z });
        for (let i = 0; i < 4; i++) m.bloque(R * 2, 0.13, 0.1, MADC, { z, rz: (i * PI) / 4 + 0.2, r: 0.03 });
      }
      for (let i = 0; i < 16; i++) m.en({ rz: (i * PI) / 8 + 0.2 }, () => m.bloque(0.5, 0.07, 0.86, i % 2 ? '#c78948' : MADC, { x: R - 0.17, r: 0.02 }));
      m.cil(0.24, 0.24, 1.15, MADO, { rx: PI / 2, n: 14 }).cil(0.13, 0.13, 0.2, ORO, { z: 0.6, rx: PI / 2, n: 12 });
      const eje = new T.Group(), casa = new T.Group(), rueda = malla(m);
      rueda.userData.actor = 'rueda';
      eje.position.set(RW, 0.98, 0.35); eje.rotation.y = PI / 2; eje.add(rueda);
      casa.position.set(X, y, Z); casa.rotation.y = RY; casa.add(eje);
      G.add(casa);
    }
    // El soporte de fuera, donde descansa el eje.
    for (const s of [-1, 1]) m.bloque(0.17, 1.9, 0.17, MADO, { x: RW + 0.78, y: 0.1, z: 0.35 + s * 0.42, rx: s * 0.38, r: 0.03 });
  }));
  // Sacos de harina y una carretilla.
  for (const [a, b, s, r] of [[-2.7, 2.6, 0.5, 0.2], [-2.05, 2.95, 0.46, -0.3], [-2.4, 2.75, 0.42, 0.8]]) { const yy = suelo(X + a, Z + b) + (r === 0.8 ? 0.62 : 0); m.torno([[0, 0], [0.62, 0.05], [0.72, 0.5], [0.6, 1.0], [0.24, 1.22], [0.3, 1.42], [0, 1.4]], '#f2dfb8', { x: X + a, y: yy, z: Z + b, s, ry: r, n: 14 }).cil(0.27, 0.27, 0.08, '#b5672f', { x: X + a, y: yy + 1.22 * s, z: Z + b, s, n: 12 }); }
  // El puentecito del sendero sobre el arroyo.
  const px = cx(MOLINO) + arroyo(8.7), pz = senda(px);
  for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 - 0.5; m.bloque(0.42, 0.13, 2.3, i % 2 ? MADC : '#c08650', { x: px + t * 4.0, y: 0.06 + cos(t * PI) * 0.46, z: pz, rz: -sin(t * PI) * 0.36, r: 0.03 }); }
  for (const s of [-1, 1]) {
    const arcoP = (h) => Array.from({ length: 7 }, (_, i) => { const t = i / 6 - 0.5; return [px + t * 4.1, h + cos(t * PI) * 0.46, pz + s * 1.1]; });
    m.tubo(arcoP(0.72), 0.06, MAD, { n: 7, tramos: 18 }).tubo(arcoP(-0.04), 0.1, MADO, { n: 7, tramos: 18 });
    for (const [x, h] of [0, 2, 4, 6].map((i) => arcoP(0.3)[i])) m.bloque(0.13, 0.95, 0.13, MADO, { x, y: h, z: pz + s * 1.1, r: 0.03 });
  }
  // La espuma, donde la rueda toca el agua.
  const E = new Modelo(), ex = X + cos(-RY) * RW + sin(RY) * 0.35, ez = Z + sin(-RY) * RW + cos(RY) * 0.35, ea = semilla(4);
  for (let i = 0; i < 26; i++) { const a = ea() * PI2, r = ea() ** 0.5; E.esfera(0.16 + ea() * 0.16, '#f4fdff', { x: ex + cos(a) * r * 0.95, y: AGUA + 0.02 + ea() * 0.1, z: ez + sin(a) * r * 1.0 + 0.3, sy: 0.5, n: 9 }); }
  G.add(malla(E));
  LAMP[MOLINO].push([X - 1.6, y + 1.7, Z + 3.4, 5]);
}

function tren(m, v, G, forma) {
  const X = cx(TREN), Z = -2.7, P = '#d8c7a2', PC = '#efe2c3', PO = '#b9a580', H = 3.15, vano = 3.35, n = 5, az = semilla(3);
  for (let i = 0; i < n; i++) m.en({ x: X + (i - (n - 1) / 2) * vano, z: Z }, () => {
    const f = new T.Shape(), LL = vano + 0.02, r = vano / 2 - 0.42, base = H - 0.42 - r;
    f.moveTo(-LL / 2, -2).lineTo(-LL / 2, H).lineTo(LL / 2, H).lineTo(LL / 2, -2).lineTo(r, -2).lineTo(r, base).absarc(0, base, r, 0, PI, false).lineTo(-r, -2).lineTo(-LL / 2, -2);
    m.placa(f, 1.3, P, { z: -0.65, curva: 16 });
    for (let k = 0; k < 13; k++) { const a = ((k + 0.5) / 13) * PI; m.bloque(0.34, k === 6 ? 0.56 : 0.4, 0.12, k % 2 ? PC : '#cdb98f', { x: cos(a) * (r + 0.17), y: base + sin(a) * (r + 0.17), z: 0.67, rz: a - PI / 2, r: 0.03 }); }
    m.bloque(0.98, 0.2, 1.5, PC, { x: LL / 2, y: base - 0.05, r: 0.04 });
    for (let k = 0; k < 5; k++) m.bloque(0.3 + az() * 0.22, 0.2, 0.05, az() < 0.5 ? PO : PC, { x: LL / 2 + (az() - 0.5) * 0.34, y: base - 0.42 - k * 0.4, z: 0.66, r: 0.02 });
    m.bloque(LL, 0.24, 1.78, PC, { y: H + 0.08, r: 0.05 }).caja(LL, 0.1, 1.2, '#8f7c68', { y: H + 0.22 });
    for (const l of [-1, 1]) m.caja(LL, 0.07, 0.07, '#5b6570', { y: H + 0.34, z: 0.34 * l });
    for (let k = 0; k < 7; k++) m.caja(0.17, 0.07, 1.02, '#6b4630', { x: -LL / 2 + (k + 0.5) * (LL / 7), y: H + 0.29 });
  });
  luces(m, v, Array.from({ length: 12 }, (_, i) => [X - 5.9 + i * 1.07, H + 0.02, Z + 0.93]), 0.24, 0.3);
  let a = X + 2.6;
  const E = 0.64;
  const { taller } = elTren(forma).userData; taller.fino();
  for (const [i, [g]] of taller.piezas.slice(0, 3).entries()) { // (876) el de este mapa, tal como anda por el puente
    g.visible = true; g.traverse((o) => { o.layers.set(0); }); g.remove(g.children[3]);
    g.scale.setScalar(E);
    g.position.set(a, H + 0.37, Z);
    g.userData.actor = 'tren';
    G.add(g);
    a -= (i ? 4.75 : 4.72) * E;
  }
  // El humo, hacia atrás.
  const h = new Modelo();
  [[0.86, 2.35, 0.2], [0.78, 2.66, 0.27], [0.58, 2.98, 0.34], [0.24, 3.24, 0.41], [-0.24, 3.44, 0.46], [-0.82, 3.56, 0.44], [-1.42, 3.62, 0.36], [-1.96, 3.63, 0.24]].forEach(([x, y, r], i) => follaje(h, X + 2.6 + x, H + y - 0.02, Z + (i % 2) * 0.12, r * 1.16, ['#dfe4e8', '#ffffff'], i));
  const hm = malla(h);
  hm.receiveShadow = false;
  hm.userData.actor = 'tren';
  G.add(hm);
  LAMP[TREN].push([X + 4.4, H + 1.6, Z + 1.2, 4.6]);
}

const CRI = mate({ side: T.DoubleSide, transparent: true, opacity: 0.36, depthWrite: false }, { seco: 1, brillo: 'outgoingLight += vec3(1., .70, .36)*uFaroles*.42;' });
function cristal(m, v, G) {
  const X = cx(CRISTAL), Z = -1.1, y = suelo(X, Z + 1.5) + 0.02, M = '#f3f7ee', MV = '#3d8f7c', c = new Modelo(), b = new Modelo(), az = semilla(14), H = 1.95, D = 1.35, A = 2.0;
  const O = { x: X, y, z: Z };
  m.en(O, () => c.en(O, () => b.en(O, () => v.en(O, () => {
    m.bloque(9.6, 0.34, 3.4, '#cfc8b4', { y: -0.06, r: 0.08 });
    // Las dos alas, a dos aguas: zócalo de ladrillo, montantes y vidrios.
    for (const s of [-1, 1]) {
      const x0 = s * 1.75, x1 = s * 4.45, xm = (x0 + x1) / 2, l = abs(x1 - x0);
      for (const z of [-D, D]) m.bloque(l, 0.46, 0.2, '#c97a56', { x: xm, y: 0.32, z, r: 0.03 }).bloque(l + 0.06, 0.09, 0.27, M, { x: xm, y: 0.58, z, r: 0.02 }).bloque(l + 0.1, 0.12, 0.13, M, { x: xm, y: H, z, r: 0.03 });
      m.bloque(0.2, 0.46, D * 2 + 0.2, '#c97a56', { x: x1, y: 0.32, r: 0.03 }).bloque(0.27, 0.09, D * 2 + 0.26, M, { x: x1, y: 0.58, r: 0.02 }).bloque(0.13, 0.12, D * 2 + 0.1, M, { x: x1, y: H, r: 0.03 });
      m.bloque(l + 0.2, 0.14, 0.14, MV, { x: xm, y: H + 1.05, r: 0.04 });
      const n = 4, inc = Math.atan2(1.05, D), fal = hypot(1.05, D);
      for (let i = 0; i <= n; i++) {
        const x = mezcla(x0, x1, i / n);
        for (const z of [-D, D]) m.bloque(0.085, H - 0.5, 0.1, M, { x, y: 0.55 + (H - 0.5) / 2, z, r: 0.02 });
        for (const k of [-1, 1]) m.bloque(0.085, 0.09, fal, M, { x, y: H + 0.525, z: (k * D) / 2, rx: k * inc, r: 0.02 });
      }
      for (const k of [-1, 1]) {
        c.caja(l, H - 0.62, 0.03, '#bfeae6', { x: xm, y: 0.62 + (H - 0.62) / 2, z: k * D }).caja(l, 0.03, fal, k > 0 ? '#e6fbf6' : '#bfeae6', { x: xm, y: H + 0.525, z: (k * D) / 2, rx: k * inc });
        m.bloque(l, 0.06, 0.06, M, { x: xm, y: H + 0.525, z: (k * D) / 2, r: 0.02 }).bloque(l, 0.06, 0.07, M, { x: xm, y: 1.3, z: k * D, r: 0.02 });
        m.bloque(0.085, H - 0.5, 0.1, M, { x: x1, y: 0.55 + (H - 0.5) / 2, z: k * 0.45, r: 0.02 });
      }
      const f = new T.Shape().moveTo(-D, 0.6).lineTo(D, 0.6).lineTo(D, H).lineTo(0, H + 1.05).lineTo(-D, H).lineTo(-D, 0.6);
      c.placa(f, 0.03, '#cdf2ec', { x: x1, ry: PI / 2 });
      // Las plantas de dentro.
      for (let i = 0; i < 7; i++) { const a = mezcla(x0 + s * 0.4, x1 - s * 0.35, i / 6), q = 0.34 + az() * 0.2; follaje(b, a, 0.72 + az() * 0.5, (az() - 0.5) * 1.3, q, i % 2 ? ['#2f7f4a', '#7cc46a'] : ['#3a8f5a', '#a6d873'], i, true); }
      for (let i = 0; i < 9; i++) b.esfera(0.12, ['#ff7f6a', '#ffd05e', '#f58db0'][i % 3], { x: mezcla(x0, x1, 0.12 + az() * 0.8), y: 0.95 + az() * 0.45, z: 0.5 + az() * 0.55, n: 8 });
    }
    // El pabellón del centro: ocho lados, cúpula y linternita.
    const L8 = 2 * A * Math.tan(PI / 8), HC = 2.75, RC = A / cos(PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      m.en({ ry: a }, () => c.en({ ry: a }, () => {
        if (i) m.bloque(L8, 0.46, 0.2, '#c97a56', { y: 0.32, z: A, r: 0.03 }).bloque(L8 + 0.08, 0.09, 0.27, M, { y: 0.58, z: A, r: 0.02 });
        m.bloque(L8 + 0.1, 0.17, 0.2, M, { y: HC, z: A, r: 0.04 });
        if (i) { m.bloque(0.07, HC - 0.6, 0.08, M, { y: 0.6 + (HC - 0.6) / 2, z: A, r: 0.02 }).bloque(L8, 0.06, 0.07, M, { y: 1.6, z: A, r: 0.02 }); c.caja(L8, HC - 0.6, 0.03, '#c8f0ea', { y: 0.6 + (HC - 0.6) / 2, z: A - 0.01 }); }
      }));
      m.en({ ry: a + PI / 8 }, () => m.bloque(0.17, HC - 0.1, 0.17, M, { y: HC / 2, z: RC - 0.03, r: 0.03 }));
    }
    const cup = (t) => [cos(t) * (RC + 0.02), HC + 0.1 + sin(t) * 1.62];
    c.torno(Array.from({ length: 13 }, (_, i) => cup((i / 12) * 1.42)), (x, yy) => (yy > HC + 0.9 ? '#f1fffb' : '#c8f0ea'), { n: 48 });
    for (let i = 0; i < 16; i++) m.en({ ry: (i * PI) / 8 + PI / 8 }, () => m.tubo(Array.from({ length: 8 }, (_, k) => { const [r, h] = cup((k / 7) * 1.4); return [0, h, r]; }), i % 2 ? 0.038 : 0.06, M, { n: 6, tramos: 14, tapas: false }));
    for (const t of [0.5, 0.98]) { const [r, h] = cup(t); m.pon(new T.TorusGeometry(r, 0.04, 6, 48), M, { y: h, rx: PI / 2 }); }
    const [, yc] = cup(1.42);
    m.cil(0.42, 0.42, 0.12, MV, { y: yc + 0.02, n: 16 }).cil(0.5, 0.05, 0.42, MV, { y: yc + 0.68, n: 16 });
    v.cil(0.28, 0.28, 0.4, '#ffe9b0', { y: yc + 0.28, n: 12 });
    for (let i = 0; i < 8; i++) m.en({ ry: (i * PI) / 4 }, () => m.bloque(0.05, 0.42, 0.05, M, { y: yc + 0.28, z: 0.31, r: 0.01 }));
    m.cil(0.03, 0.03, 0.4, MV, { y: yc + 1.0, n: 6 }).esfera(0.13, ORO, { y: yc + 1.24, n: 12 });
    for (const s of [-1, 1]) luces(m, v, [0, 1, 2, 3, 4].map((i) => [s * mezcla(1.95, 4.5, i / 4), H + 0.02, D + 0.1]), 0.13, 0.3);
    luces(m, v, Array.from({ length: 6 }, (_, i) => { const a = -PI / 2.6 + (i * PI) / 1.3 / 5; return [sin(a) * (RC + 0.06), HC - 0.02, cos(a) * (RC + 0.06)]; }), 0.12, 0.3);
    // La puerta en arco, abierta, con su marco verde.
    for (const s of [-1, 1]) m.bloque(0.13, 2.1, 0.17, MV, { x: s * 0.62, y: 1.05, z: A + 0.02, r: 0.03 });
    m.tubo(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * PI; return [cos(a) * 0.62, 2.05 + sin(a) * 0.4, A + 0.02]; }), 0.08, MV, { n: 7, tramos: 20 });
    for (const s of [-1, 1]) m.en({ x: s * 0.62, z: A + 0.08, ry: s * 1.15 }, () => c.en({ x: s * 0.62, z: A + 0.08, ry: s * 1.15 }, () => { m.bloque(0.07, 1.95, 0.06, MV, { x: -s * 0.54, y: 1.03, r: 0.02 }).bloque(0.56, 0.09, 0.06, MV, { x: -s * 0.28, y: 0.12, r: 0.02 }).bloque(0.56, 0.07, 0.06, MV, { x: -s * 0.28, y: 0.95, r: 0.02 }).bloque(0.56, 0.08, 0.06, MV, { x: -s * 0.28, y: 1.96, r: 0.02 }); c.caja(0.5, 1.8, 0.03, '#d6f6f0', { x: -s * 0.28, y: 1.04 }); }));
    m.bloque(1.9, 0.14, 0.9, '#dcd5c0', { y: 0.06, z: A + 0.55, r: 0.04 });
    // El árbol del centro, con frutos: se ve por la cúpula.
    b.tubo([[0, 0, -0.2], [0.1, 1.0, -0.2], [0, 2.0, -0.2]], (t) => 0.15 - 0.05 * t, '#8a5a3a', { n: 8, tramos: 6 });
    for (const [a, h, z, r] of [[0, 2.75, -0.2, 0.78], [-0.7, 2.25, 0.1, 0.55], [0.72, 2.3, 0.0, 0.56], [0, 2.3, 0.5, 0.5], [0.1, 3.35, -0.2, 0.52]]) follaje(b, a, h, z, r, ['#2f8250', '#8fd06f'], (r * 100) | 0);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.75 + (i % 3) * 0.12; b.esfera(0.12, i % 2 ? '#ff9a3a' : '#ffc94a', { x: cos(a) * r, y: 2.2 + (i % 5) * 0.3, z: abs(sin(a)) * r * 0.8 + 0.1, n: 8 }); }
  }))));
  const vi = new T.Mesh(c.geometria(), CRI);
  vi.renderOrder = 4;
  G.add(vi);
  const pl = new T.Mesh(b.geometria(), mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .72, .4)*uFaroles*.55;' }));
  pl.castShadow = pl.receiveShadow = true;
  G.add(pl);
  // Los arriates de delante, con su orilla de piedra, y dos arbolitos recortados.
  for (const s of [-1, 1]) {
    const bx = X + s * 3.3, bz = Z + 3.0, by = suelo(bx, bz);
    m.bloque(3.5, 0.26, 0.95, '#cfc8b4', { x: bx, y: by + 0.06, z: bz, r: 0.09 }).bloque(3.2, 0.16, 0.68, '#7a5236', { x: bx, y: by + 0.14, z: bz, r: 0.05 });
    for (let i = 0; i < 6; i++) mata(m, bx - 1.32 + i * 0.53, by + 0.2, bz, 0.42, az, [['#ff7f6a', '#ffb09a'], ['#ffd05e', '#fff0b0'], ['#f58db0', '#ffd0e0']][i % 3], 7);
    const tx = X + s * 1.35, tz = Z + 3.0, ty = suelo(tx, tz);
    m.cil(0.32, 0.4, 0.46, '#c97a56', { x: tx, y: ty + 0.2, z: tz, n: 16 }).cil(0.43, 0.43, 0.09, '#dd9468', { x: tx, y: ty + 0.44, z: tz, n: 16 }).cil(0.06, 0.06, 0.5, '#8a5a3a', { x: tx, y: ty + 0.66, z: tz, n: 7 });
    follaje(m, tx, ty + 1.12, tz, 0.44, ['#2f8250', '#86c767'], 1);
    follaje(m, tx, ty + 1.68, tz, 0.28, ['#3a8f5a', '#9ed873'], 2);
  }
  HAL.push([X, y + 1.8, Z + 1.6, 3.4]);
  LAMP[CRISTAL].push([X, y + 1.4, Z + 3.1, 5.6], [X - 3.6, y + 1.2, Z + 2.4, 3.8], [X + 3.6, y + 1.2, Z + 2.4, 3.8]);
}

function nido(m, v, G) {
  const X = cx(NIDO), Z = -1.2, y = suelo(X, Z) - 0.05, az = semilla(6), HP = 2.75;
  for (const [a, b, s, i, c] of [[-2.7, 0.9, 1.1, 0, '#8f919a'], [2.6, 1.1, 1.0, 1, '#9b9ba0'], [3.4, -0.9, 1.3, 2, '#83868f'], [-3.4, -1.1, 1.25, 3, '#94959b'], [1.4, 2.6, 0.6, 4, '#a8a69c'], [-2.0, 2.4, 0.55, 5, '#b2afa2']]) m.pon(roca(i), c, { x: X + a, y: suelo(X + a, Z + b) + s * 0.1, z: Z + b, s, ry: i * 1.7 });
  ambos(m, v, { x: X, y, z: Z, ry: -0.42 }, () => {
    // Cuatro patas abiertas con sus crucetas.
    const pie = 1.62, alto = 1.18, pata = (sx, sz, t) => [mezcla(pie, alto, t) * sx, mezcla(-0.5, HP, t), mezcla(pie, alto, t) * sz];
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.tubo([pata(a, b, 0), pata(a, b, 1)], 0.15, MADO, { n: 8, tramos: 2 }).bloque(0.6, 0.4, 0.6, PIEDRA, { x: a * 1.58, y: 0.02, z: b * 1.58, r: 0.08 });
    for (const [a, b] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[-1, -1], [-1, 1]], [[1, -1], [-1, -1]]]) {
      for (const [t, u] of [[0.2, 0.86], [0.86, 0.2]]) m.tubo([pata(...a, t), pata(...b, u)], 0.075, MADC, { n: 6, tramos: 2 });
      m.tubo([pata(...a, 0.53), pata(...b, 0.53)], 0.09, MAD, { n: 6, tramos: 2 });
    }
    // El piso volado, de tablas, con su baranda en cruz.
    const P = 1.95;
    m.bloque(P * 2, 0.17, P * 2, MADO, { y: HP + 0.02, r: 0.04 });
    for (let i = 0; i < 9; i++) m.bloque(P * 2 + 0.12, 0.09, (P * 2) / 9 - 0.03, i % 2 ? '#c98f56' : '#d5a068', { y: HP + 0.14, z: -P + (i + 0.5) * ((P * 2) / 9), r: 0.02 });
    for (let i = 0; i < 4; i++) m.en({ y: HP + 0.18, ry: (i * PI) / 2 }, () => {
      const z = P - 0.08;
      for (let k = 0; k <= 4; k++) m.bloque(0.11, 0.78, 0.11, MAD, { x: -P + 0.08 + (k * (P - 0.08)) / 2, y: 0.38, z, r: 0.03 });
      m.bloque(P * 2, 0.09, 0.15, MADC, { y: 0.78, z, r: 0.03 }).bloque(P * 2 - 0.1, 0.07, 0.07, MADC, { y: 0.42, z, r: 0.02 });
    });
    // La cabaña: ventanas en las cuatro caras y techo de cuatro aguas.
    const y0 = HP + 0.18, w = 2.35, h = 1.42;
    m.bloque(w, h, w, ['#eccf9c', '#fdeccb'], { y: y0 + h / 2, r: 0.05 }).bloque(w + 0.14, 0.14, w + 0.14, MADO, { y: y0 + h, r: 0.04 });
    for (let i = 0; i < 4; i++) ambos(m, v, { ry: (i * PI) / 2 }, () => {
      for (const s of [-1, 1]) m.bloque(0.17, h, 0.17, MAD, { x: s * (w / 2), y: y0 + h / 2, z: w / 2, r: 0.04 });
      if (i === 0) { m.en({ y: y0, z: w / 2 }, () => puerta(m, -0.5, 0, 0.6, 1.08, '#2f7f78', { marco: MADC, lisa: true })); ventana(m, v, 0.52, y0 + 0.82, w / 2 + 0.03, 0.6, 0.55, MADC); } else ventana(m, v, 0, y0 + 0.82, w / 2 + 0.03, 1.25, 0.6, MADC);
    });
    const yt = y0 + h + 0.05;
    for (let i = 0; i < 4; i++) m.en({ y: yt, ry: (i * PI) / 2 }, () => {
      // Hiladas de tejuela, cada una un poco más corta que la de abajo.
      const N2 = 6, R = 1.78, AL = 1.5;
      for (let k = 0; k < N2; k++) {
        const a = k / N2, b = (k + 1.12) / N2, za = R * (1 - a), zb = R * (1 - min(b, 1)), ya = AL * a, yb = AL * min(b, 1), al = 0.055;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute([-za, ya + al, za, za, ya + al, za, zb, yb, zb, -zb, yb, zb, -za, ya - 0.03, za, za, ya - 0.03, za], 3));
        g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 1, 4, 1, 0]);
        const plano = g.toNonIndexed();
        plano.computeVertexNormals();
        m.pon(plano, k % 2 ? '#1a7274' : '#259694');
      }
      m.en({ ry: PI / 4 }, () => m.tubo([[0, 0.06, 1.8 * 1.414], [0, 1.53, 0]], 0.075, '#125a5e', { n: 7, tramos: 2 }));
    });
    m.pon(new T.PlaneGeometry(3.5, 3.5).rotateX(PI / 2), MADO, { y: yt + 0.0 });
    m.esfera(0.17, ORO, { y: yt + 1.6, n: 12 }).cil(0.035, 0.03, 1.15, MADO, { y: yt + 2.1, n: 7 });
    // La banderola.
    const bf = new T.Shape().moveTo(0, 0).quadraticCurveTo(0.45, 0.14, 0.95, -0.02).lineTo(0.76, 0.24).lineTo(0.98, 0.52).quadraticCurveTo(0.45, 0.62, 0, 0.5).lineTo(0, 0);
    m.placa(bf, 0.04, '#ff8420', { x: 0.03, y: yt + 2.12 });
    for (let i = 0; i < 4; i++) ambos(m, v, { ry: (i * PI) / 2 }, () => { luces(m, v, [-1, -0.33, 0.33, 1].map((q) => [q * P, HP + 0.94, P]), 0.17, 0.3); luces(m, v, [-1, -0.33, 0.33, 1].map((q) => [q * 1.76, yt + 0.02, 1.8]), 0.1, 0.3); });
    corona(m, -0.5, y0 + 0.74, w / 2 + 0.2, 0.9);
    // La escalera de mano y el catalejo del balcón.
    for (const s of [-1, 1]) m.tubo([[-0.55 + s * 0.27, -0.25, 2.75], [-0.55 + s * 0.27, HP + 0.75, 1.93]], 0.06, MADC, { n: 6, tramos: 2 });
    for (let i = 0; i < 9; i++) { const t = (i + 0.7) / 10; m.cil(0.04, 0.04, 0.56, MADC, { x: -0.55, y: mezcla(-0.25, HP + 0.75, t), z: mezcla(2.75, 1.93, t), rz: PI / 2, n: 6 }); }
    m.en({ x: 1.35, y: HP + 0.2, z: 1.45 }, () => { for (let i = 0; i < 3; i++) m.tubo([[0, 0.72, 0], [cos(i * 2.1) * 0.26, 0, sin(i * 2.1) * 0.26]], 0.03, MADO, { n: 5, tramos: 2 }); m.en({ y: 0.86, rz: 0.35, ry: -0.3 }, () => m.cil(0.075, 0.1, 0.5, ORO, { x: 0.02, rz: -PI / 2, n: 12 }).cil(0.13, 0.13, 0.16, '#24506c', { x: 0.32, rz: -PI / 2, n: 12 }).cil(0.055, 0.055, 0.22, '#24506c', { x: -0.33, rz: -PI / 2, n: 10 })); });
  });
  // Las nubes que le dan el nombre: abrazan el peñón por detrás.
  const nb = nubes([[X - 5.6, 4.1, -6.5, 1.05, 5], [X + 5.7, 4.9, -6.8, 1.15, 6], [X + 3.7, 2.5, -4.9, 0.72, 4]], 0.94);
  nb.userData.actor = 'nubes';
  G.add(nb);
  HAL.push([X, y + HP + 1.1, Z + 2.2, 2.4]);
  LAMP[NIDO].push([X, y + HP + 1.2, Z + 2.6, 4.2], [X, y + 1.2, Z + 3.4, 3.4]);
}

function teleferico(m, v, G) {
  const X = cx(CABINA) - 3.3, Z = -0.5, E = 0.66, RY = -1.02, y = suelo(X, Z) + 0.42;
  const O = { x: X, y, z: Z, ry: RY, s: E };
  const en = (x, z) => [X + (x * cos(RY) + z * sin(RY)) * E, Z + (-x * sin(RY) + z * cos(RY)) * E];
  let luz;
  ambos(m, v, O, () => {
    luz = estacion(m, v, (x, z) => (suelo(...en(x, z)) - y) / E, false);
    const h = 5.12;
    for (const s of [-1, 1]) luces(m, v, [-1.35, -0.2, 0.95, 2.1, 3.2].map((z) => [s * 3.86, h, z]), 0.2, 0.44, 1.4);
    luces(m, v, [[-3.86, h, 3.26], [0, h + 2.16, 3.26], [3.86, h, 3.26]], 0, 0.5, 1.4);
  });
  const [lx, lz] = en(luz[0], luz[2]);
  HAL.push([lx, y + luz[1] * E, lz, 1.7]);
  // La torre, arriba de la loma.
  const tx = cx(CABINA) + 5.8, tz = -3.6, ty = suelo(tx, tz), rt = Math.atan2(-(tx - X), -(tz - Z));
  m.en({ x: tx, y: ty + 0.3, z: tz, ry: rt, s: 0.62 }, () => torre(m, TORRE));
  return { X, Z, E, RY, y, tx, tz, ty, rt };
}
/** Por dónde pasa la cabina, contado desde donde está en la foto: siete puntos del cable. */
export const RECORRIDO = [];
function cables(m, G, q, altoTorre) {
  const { X, Z, E, RY, y, tx, tz, ty, rt } = q, lado = 1.62;
  for (const s of [-1, 1]) {
    const a = [X + s * lado * E * cos(RY) + 0.8 * E * sin(RY), y + 4.0 * E, Z - s * lado * E * sin(RY) + 0.8 * E * cos(RY)], b = [tx + s * lado * 0.62 * cos(rt), ty + 0.3 + altoTorre * 0.62, tz - s * lado * 0.62 * sin(rt)];
    const p = (t) => [0, 1, 2].map((i) => mezcla(a[i], b[i], t) - (i === 1 ? 4 * t * (1 - t) * 0.42 : 0));
    m.tubo(Array.from({ length: 9 }, (_, i) => p(i / 8)), 0.045, '#33475a', { n: 6, tramos: 24 });
    // Al otro lado de la torre el cable baja detrás de la loma.
    m.tubo([b, [b[0] + 1.6, b[1] - 1.25, b[2] - 1.2], [b[0] + 3.4, b[1] - 2.9, b[2] - 2.6]], 0.045, '#33475a', { n: 6, tramos: 10 });
    if (s > 0) {
      const g = cabina(tela('senales', ROJO), tela('senales', '#a8322a'), [[-0.55, 0.35, 1.35, 0.5, []], [0.5, 0.35, 1.3, -0.1, []]]);
      g.position.set(...p(0.56));
      g.rotation.y = RY + PI / 2 - 0.5;
      g.scale.setScalar(0.66);
      g.userData.actor = 'cabina';
      RECORRIDO.length = 0;
      for (let i = 0; i <= 6; i++) RECORRIDO.push(p(mezcla(0.3, 0.84, i / 6)).map((q, j) => q - p(0.56)[j]));
      G.add(g);
    }
  }
}

/** Nubes de bolas, con la base plana. */
function nubes(lista, op = 1) {
  const m = new Modelo();
  for (const [x, y, z, s, semi] of lista) {
    const az = semilla(semi * 31), n = 5 + (semi % 3);
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5, r = (0.95 - abs(t) * 1.05 + az() * 0.18) * s; m.esfera(r, '#ffffff', { x: x + t * n * 0.62 * s, y: y + r * 0.42, z: z + (az() - 0.5) * 0.7 * s, sy: 0.82, n: 22, m: 14 }); }
  }
  const h = new T.Mesh(m.geometria(), new T.ShaderMaterial({
    uniforms: { ...NU, uNoche: U.uNoche, uOp: { value: op } }, transparent: op < 1, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: 'varying vec3 vN; uniform vec3 nube, nubeS, haciaSol; uniform float uOp; void main(){ float l = dot(normalize(vN), normalize(haciaSol))*.5 + .5; vec3 c = mix(nubeS, nube, smoothstep(.16, .80, l)); gl_FragColor = vec4(c, uOp);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  }));
  h.renderOrder = -2;
  return h;
}
export const NU = { nube: { value: new T.Color() }, nubeS: { value: new T.Color() }, haciaSol: { value: new T.Vector3(0.5, 0.8, 0.4) } };

/** Lo que se repite: pinos, árboles, matas, flores, hierba y piedras. */
function plantas(G) {
  const az = semilla(77), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), C = new T.Color();
  const ESTORBA = [[[-0.9, -1.3, 2.9], [2.3, -0.7, 2.7]], [[-0.8, -0.6, 3.7], [2.2, 1.2, 2.2], [-3.2, 2.1, 1.1]], [[-3.4, -2.7, 2.1], [0, -2.7, 2.1], [3.4, -2.7, 2.1], [6.6, -2.7, 2.1], [-6.6, -2.7, 2.1]], [[-3.4, -0.6, 3.1], [0, -0.6, 3.3], [3.4, -0.6, 3.1], [-3.3, 1.9, 2.1], [3.3, 1.9, 2.1]], [[0, -1.2, 3.1]], [[-3.3, -0.5, 3.8], [1.2, -2, 2.2], [5.8, -3.6, 2.0], [3.6, -2.4, 2]]];
  const VISTA = [[FARO, 6.0, 2.6], [CRISTAL, -7.2, 2.0], [NIDO, 7.4, 2.2], [CABINA, -7.2, 1.6], [TREN, 0, 4.4]]; // los barcos del lago se ven enteros
  const libre = (x, z, r) => {
    if (r > 0.6 && z < 3 && VISTA.some(([k, a, q]) => abs(dx(x, k) - a) < q + r * 0.4)) return false;
    if (abs(z - senda(x)) < 1.35 + r || alRamal(x, z) < 0.6 + r || alArroyo(x, z) < ANCHO * 1.7 + r) return false;
    return !ESTORBA.some((l, k) => l.some(([a, b, q]) => hypot(dx(x, k) - a, z - b) < q + r));
  };
  const planta = (geo, mat, lista, sombra = true) => {
    const im = new T.InstancedMesh(geo, mat, lista.length);
    lista.forEach(([x, y, z, s, c, alto = 1, lad = 0.05], i) => { im.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromEuler(EU.set((az() - 0.5) * lad, az() * PI2, (az() - 0.5) * lad)), new T.Vector3(s, s * alto, s))); im.setColorAt(i, C.set(c)); });
    im.castShadow = sombra; im.receiveShadow = true; im.frustumCulled = false;
    G.add(im);
    return im;
  };
  const siembra = (n, zona, r, tonos, tam, donde) => {
    const l = [];
    for (let t = 0; t < n * 60 && l.length < n; t++) {
      const x = az() * L, z = mezcla(...zona, az()), y = suelo(x, z);
      if (y < 0.05 || !libre(x, z, r) || (donde && !donde(x, z)) || l.some((q) => hypot(q[0] - x, q[2] - z) < r * 1.7)) continue;
      l.push([x, y - 0.06, z, mezcla(...tam, az()), tonos[(az() * tonos.length) | 0], 0.92 + az() * 0.3]);
    }
    return l;
  };
  const VP = ['#ffffff', '#d4e6d0', '#e8f2c8', '#bcd8c6'], VA = ['#7fbf5c', '#a3cf62', '#62ab5a', '#c6d468'];
  // Los del borde de cada lugar, más juntos; en el paso del tren, un pinar.
  const orilla = (x) => { const u = (((x / W) % 1) + 1) % 1; return u < 0.17 || u > 0.83; };
  const HM = hojasMate();
  const PIN = [...siembra(46, [-5.6, -1.5], 0.95, VP, [1.0, 1.55], orilla), ...siembra(26, [-6, -4.2], 0.9, VP, [0.85, 1.25]), ...siembra(18, [-1, 5], 0.8, VP, [0.75, 1.1], orilla), ...siembra(22, [-5.8, 1.6], 0.8, VP, [0.85, 1.4], (x) => abs(dx(x, TREN)) < 9)];
  const sembrados = planta(pino(11), HM, PIN);
  if (NAVIDAD) {
    const mm = new Modelo(), vv = new Modelo();
    for (let k = 0; k < N; k++) {
      const [x, y, z, s, , al] = PIN.filter(([a, , c]) => abs(dx(a, k)) < 7.6 && c > -2.6).sort((a, b) => b[2] - a[2])[0] ?? [];
      if (x === undefined) continue;
      // (852) Donde los pinos son otra cosa, sus luces van por donde él las lleva (flora-suya.js).
      const suyas = SUYA?.prende?.({ x: 0, y: 0, z: 60, s, esta: (Q2) => { sembrados.getMatrixAt(PIN.findIndex((q) => q[0] === x && q[2] === z), Q2); Q2.setPosition(0, 0, 0); } }, FOCOS);
      if (suyas) { for (const [a, b, c, r, t] of suyas) vv.esfera(r, t, { x: x + a, y: y + b, z: z + c, n: 8 }); HAL.push([x + suyas.at(-1)[0], y + suyas.at(-1)[1], z + 0.3, 1.1]); continue; }
      ambos(mm, vv, { x, y, z, s, sy: s * al, sx: s, sz: s }, () => {
        for (let i = 0; i < 40; i++) { const t = i / 40, a = i * 0.92, h = 0.72 + t * 2.75, r = mezcla(0.98, 0.2, t) * (0.9 + 0.12 * (1 - (((h - 0.55) / 0.72) % 1))); vv.esfera(0.075, FOCOS[i % 5], { x: cos(a) * r, y: h, z: sin(a) * r, n: 8 }); }
        const e = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, q = i % 2 ? 0.12 : 0.28; e[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); }
        vv.placa(e, 0.07, '#ffd86a', { y: 3.95, z: -0.03, bisel: 0.03 });
      });
      HAL.push([x, y + 3.9 * s * al, z + 0.3, 1.1]);
    }
    G.add(malla(mm.partes.length ? mm : mm.esfera(0.01, MAD, { y: -5 })), malla(vv, true));
  }
  const ar = siembra(20, [-4.5, 5], 1.0, VA, [0.72, 1.0], orilla);
  for (const k of [0, 1]) planta(redondo(k + 5), HM, ar.filter((_, i) => i % 2 === k));
  const mt = new Modelo();
  for (const [a, b, c, r] of [[0, 0.24, 0, 0.5], [0.42, 0.18, 0.1, 0.36], [-0.4, 0.17, 0.08, 0.38], [0.05, 0.2, 0.36, 0.34]]) follaje(mt, a, b, c, r, ['#8a998a', '#ffffff'], (r * 10) | 0, true);
  planta(mt.geometria(), HM, siembra(74, [-5, 14], 0.45, VA, [0.6, 1.15]));
  // Hierba: manojos de hojas finas. Flores: tallo y cinco pétalos.
  const hi = new Modelo();
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.05 + (i % 3) * 0.05; hi.pon(new T.ConeGeometry(0.035, 0.42 + (i % 3) * 0.12, 4, 1).translate(0, 0.2, 0), ['#7fae52', '#d9ec92'], { x: cos(a) * r, z: sin(a) * r, rx: sin(a) * 0.34, rz: -cos(a) * 0.34 }); }
  planta(hi.geometria(), HM, siembra(FRANJA?.hierba ?? 560, [-5.6, 16], 0.06, ['#ffffff', '#e6f2c4', '#cfe6b4'], [0.7, 1.35]), false);
  for (const [tono, k] of [['#ff7f6a', 0], ['#fff4de', 1], ['#ffd05e', 2], ['#c79bea', 3]]) {
    const f = new Modelo();
    f.cil(0.018, 0.014, 0.32, '#5c9a4a', { y: 0.16, n: 5 });
    for (let i = 0; i < 5; i++) f.esfera(0.062, tono, { x: cos(i * 1.257) * 0.07, y: 0.34, z: sin(i * 1.257) * 0.07, sy: 0.6, n: 7 });
    f.esfera(0.05, k === 2 ? '#b5672f' : '#ffce5a', { y: 0.36, n: 7 });
    planta(f.geometria(), MATE, siembra(95, [-4.5, 15], 0.08, ['#ffffff'], [0.85, 1.5], (x, z) => rp(x, z, 0.4, k * 9 + 50) > 0.54), false);
  }
  for (let k = 0; k < 6; k++) planta(roca(k), mate(), siembra(12, [-7, 14], 0.3, ['#b2afa2', '#9b9ba0', '#c6c2b1'], [0.16, 0.42]).concat(k < 3 ? siembra(9, [-7.6, -5.6], 0.3, ['#a8a69c', '#8f919a'], [0.25, 0.6]) : []));
  // Las piedras de la orilla del sendero.
  const pi = [];
  for (let x = 0; x < L; x += 0.95 + az() * 0.9) for (const s of [-1, 1]) if (az() < 0.62) { const X = x + az() * 0.3, z = senda(X) + s * (1.36 + az() * 0.1); if (alArroyo(X, z) > ANCHO * 1.9 && alRamal(X, z) > 0.8) pi.push([X, suelo(X, z) + 0.02, z, 0.12 + az() * 0.1, az() < 0.5 ? '#d6d0bd' : '#b9b7a8']); }
  planta(roca(1), mate(), pi);
  // El bosque de la otra orilla.
  const cono = copaLejana() ?? new T.ConeGeometry(0.34, 1.05, 6, 1).translate(0, 0.45, 0), lj = [];
  for (let i = 0; i < 520; i++) { const x = az() * L, u = 0.18 + 0.8 * az() ** 0.8; lj.push([x, mezcla(-0.6, loma(x), u ** 1.25) - 0.05, -20.5 + 5 * (1 - u), 0.6 + az() * 0.55, (FRANJA?.bosque ?? ['#3f8062', '#4f9270', '#376f5c'])[i % 3], 1 + az() * 0.5]); }
  const b = new T.InstancedMesh(cono, mate({ vertexColors: Boolean(cono.attributes.color) }), lj.length);
  lj.forEach(([x, y, z, s, c, al], i) => { b.setMatrixAt(i, M.makeScale(s, s * al, s).setPosition(x, y, z)); b.setColorAt(i, C.set(c)); });
  b.frustumCulled = false;
  G.add(b);
}
const loma = (x) => 1.0 + rp(x, 1, 0.13, 61) * 1.7;

/** El haz del faro: dos abanicos de luz, solo de noche. */
function haz() {
  const X = cx(FARO) - 0.9, y = suelo(X, -1.3) - 0.1 + 6.4 * 0.86, g = new T.BufferGeometry(), p = [], a = [];
  for (const [s, l, ab, su] of [[1, 9.4, 1.5, 0.9], [-1, 8.2, 1.35, 0.5]]) { p.push(X + s * 0.5, y, -1.2, X + s * l, y + su + ab, -1.2, X + s * l, y + su - ab, -1.2); a.push(1, 0, 0); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('a', new T.Float32BufferAttribute(a, 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uNoche: U.uNoche }, vertexShader: 'attribute float a; varying float vA; void main(){ vA = a; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying float vA; uniform float uNoche; void main(){ gl_FragColor = vec4(vec3(1., .80, .42)*vA*vA*.55*smoothstep(.6, 1., uNoche), 1.); }' }));
  m.renderOrder = 6;
  m.userData.actor = 'haz';
  return m;
}

/** El cielo: el degradado de la hora, de abajo arriba de la foto, con el astro en dos de los seis lugares (siempre se ve uno). */
export const CI = { c: { value: Array.from({ length: 5 }, () => new T.Color()) }, astro: { value: new T.Color() }, halo: { value: new T.Color() }, sol: { value: new T.Vector4(0, 9, 0.8, 0) }, estrellas: { value: 0 }, y0: { value: 0 }, y1: { value: 1 } };
function cielo() {
  const m = new T.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: { ...CI }, vertexShader: 'varying vec2 vS; void main(){ vS = (modelMatrix*vec4(position, 1.)).xy; gl_Position = vec4(position.xy*2., .999, 1.); vS = position.xy + .5; }',
    fragmentShader: `varying vec2 vS; uniform vec3 c[5], astro, halo; uniform vec4 sol; uniform float estrellas, y0, y1; uniform vec2 uX; ${RUIDO}
      void main(){
        float X = mix(uX.x, uX.y, vS.x), Y = mix(y0, y1, vS.y), h = (Y - 8.2)/9.;
        vec3 q = mix(c[4], c[3], smoothstep(.0, .22, h)); q = mix(q, c[2], smoothstep(.18, .45, h)); q = mix(q, c[1], smoothstep(.40, .74, h)); q = mix(q, c[0], smoothstep(.70, 1.05, h));
        float px = fract(X/${L}.)*${L}.;
        if (estrellas > .01) { vec2 g = vec2(px, Y)*1.25, i = floor(g), f = fract(g), r = azar2(i); float s = azar1(i + 3.1); q += vec3(1., .96, .86)*smoothstep(.034 + .045*s, .012, length(f - .2 - r*.6))*step(.55, s)*estrellas*smoothstep(.2, .6, h); }
        for (int k = 0; k < 2; k++) {
          float d = length(vec2(mod(px - (k == 0 ? sol.x : sol.x + ${L / 2}.) + ${L / 2}., ${L}.) - ${L / 2}., Y - sol.y));
          q += halo*(.55*exp(-d*.62) + .30*exp(-d*d*.35))*sol.w;
          q = mix(q, astro*1.06, smoothstep(sol.z + .03, sol.z - .03, d)*step(.01, sol.w));
        }
        gl_FragColor = vec4(q, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  m.uniforms.uX = { value: new T.Vector2() };
  const q = new T.Mesh(new T.PlaneGeometry(1, 1), m);
  q.frustumCulled = false;
  q.renderOrder = -20;
  return q;
}

/** (788) La loma de los pinos, la de los castillos y la sierra del fondo. En la app sólo se usan sus fotos. */
export function cerros(retrato = false) {
  const media = (x) => 0.2 + rp(x, 7, 0.09, 81) * 3.3, paisaje = fondoDeFranja(rp, media, retrato);
  const alta = (x) => -3.4 + rp(x, 11, 0.16, 91) * 2.4 + max(pico(x, 6, 9, 6.6), pico(x, 15, 7, 4.2), pico(x, 27, 9, 6.0), pico(x, 50, 10, 7.2), pico(x, 62, 8, 5.0), pico(x, 73, 9, 6.6), pico(x, 85, 8, 4.4), pico(x, 100, 10, 7.0));
  return [
    sierra({ z: -21, fondo: 5.6, cresta: loma, base: -0.9, abajo: FRANJA?.loma[0] ?? '#6fae72', arriba: FRANJA?.loma[1] ?? '#4f9068', barranco: 0.5, semi: 4 }),
    sierra({ z: -30, fondo: 6, cresta: paisaje?.media ?? media, rellano: paisaje?.rellano, base: -3, abajo: '#5f9a86', arriba: '#6da394', barranco: 0.9, semi: 14 }),
    sierra({ z: -40, fondo: 6, base: -7, semi: 24, ...(paisaje?.alta ?? { cresta: alta, abajo: '#6f93a0', arriba: '#7d97aa', barranco: 2.3, nieve: 2.0 }) }),
    ...(paisaje?.obra ?? []),
  ];
}

/** Arma la franja entera, tres veces seguidas para que los bordes tengan vecino. */
export function franja(navidad = false, retrato = false, forma = null) { // `forma`, la del tren de este mapa: la da quien llama, como en tren.js
  NAVIDAD = navidad;
  HAL.length = 0;
  for (const l of LAMP) l.length = 0;
  const E = new T.Scene(), G = new T.Group(), m = new Modelo(), v = new Modelo();
  G.add(terreno(), agua());
  G.add(...cerros(retrato));
  faro(m, v);
  molino(m, v, G);
  tren(m, v, G, forma);
  cristal(m, v, G);
  nido(m, v, G);
  const q = teleferico(m, v, G);
  cables(m, G, q, TORRE);
  farolito(m, v, FARO, 4.6, 5.6);
  farolito(m, v, MOLINO, -4.9, 5.6);
  farolito(m, v, TREN, -5.6, 6.2);
  farolito(m, v, TREN, 3.6, 5.9);
  farolito(m, v, CRISTAL, 5.7, 5.2);
  farolito(m, v, NIDO, 1.9, 5.7);
  farolito(m, v, CABINA, 0.6, 5.6);
  letrero(m, cx(FARO) - 3.2, 6.1, tela('senales', '#e2492f'));
  letrero(m, cx(CRISTAL) - 5.6, 5.9, '#3d8f7c');
  letrero(m, cx(CABINA) - 6.4, 6.2, tela('senales', ROJO));
  letrero(m, cx(NIDO) - 4.4, 6.0, '#1a7274');
  cerca(m, [-6.4, -5, -3.6, -2.2].map((a) => [cx(TREN) + a + 7.2, 4.6 + a * 0.06]));
  cerca(m, [-7.4, -6.1, -4.8].map((a) => [cx(MOLINO) + a, 3.9 - a * 0.05]));
  G.add(malla(m), malla(v, true));
  // Las barcas del lago.
  for (const [k, a, z, s, ry] of [[FARO, 6.0, -11, 0.46, 0.35], [CRISTAL, -7.2, -12.6, 0.36, -0.3], [NIDO, FRANJA?.nido ?? 7.4, -11, 0.42, 0.3]].filter(([k]) => !(FRANJA && k === CRISTAL))) { const b = new T.Mesh(velero(), MATE); b.position.set(cx(k) + a, AGUA + 0.02, z); b.scale.setScalar(s); b.rotation.y = ry; b.castShadow = true; if (k === FARO) b.userData.actor = 'velero'; G.add(b); }
  const bq = new T.Mesh(barca(), MATE);
  bq.position.set(cx(CABINA) - 7.2, AGUA + 0.08, -8.6); bq.rotation.y = 0.5; bq.scale.setScalar(0.7);
  G.add(bq);
  plantas(G);
  G.add(haz(), halos(HAL, '#ffb04a', 0.75));
  G.add(nubes([[4, 6.9, -30, 1.5, 2], [21, 8.3, -30, 1.15, 3], [31, 6.6, -30, 1.3, 7], [45, 8.0, -30, 1.7, 5], [57, 6.8, -30, 1.1, 9], [70, 8.5, -30, 1.35, 4], [84, 7.0, -30, 1.6, 8], [99, 8.2, -30, 1.2, 11]]));
  const ce = cielo();
  E.add(ce);
  for (const k of [-1, 0, 1]) { const c = k ? G.clone() : G; c.position.x = k * L; E.add(c); }
  return { E, ce, LAMP, LAMPARAS, LISTAS };
}
