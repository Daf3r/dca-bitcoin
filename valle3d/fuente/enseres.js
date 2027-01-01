// Lo que los ositos llevan en la mano en una fiesta (el farolito, la vela, la copa, la chispa, la escoba) y lo que se saca a la plaza: la
// mesa de la cena, la olla de los tamales, la escalera, los juguetes, los Reyes y la luz de la iglesia abierta.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate, NIEBLA, U } from './materiales.js';
import { estrella, figura, oroVivo, regalo } from './navidad.js';
import { arco, PISO } from './pueblo.js';
import { mezcla, Modelo, semilla } from './util.js';

const ROJO = '#d93a32', ORO = '#ffc94d', CREMA = '#fff4de', VERDE = '#2f8f5b', AZUL = '#3f7fd0', MAD = '#8a5230';
let MATE, LUZ, OROV, FUEGO;
const materiales = () => {
  MATE ??= mate();
  LUZ ??= brillo({ vertexColors: true, dia: '#ffffff', noche: '#ffd79a', fuerza: 1.35 });
  FUEGO ??= brillo({ vertexColors: true, dia: '#ffffff', noche: '#ffd79a', fuerza: 1.35, cuerda: -1 }); // la llama de una vela sigue cuando se va la luz
  OROV ??= oroVivo();
};
/** De un modelo quieto, otro que alumbra y otro de oro, un grupo. Los oseznos y el espejo del lago no necesitan verlo: va en la capa 1. */
export function arma(m, v, o, sombra = true, fuego = false) {
  materiales();
  const G = new T.Group();
  for (const [x, mat] of [[m, MATE], [v, fuego ? FUEGO : LUZ], [o, OROV]]) if (x?.partes.length) {
    const h = new T.Mesh(x.geometria(), mat);
    h.castShadow = h.receiveShadow = sombra && mat === MATE;
    G.add(h);
  }
  return G;
}
export const enCapa = (G) => { G.traverse((h) => h.layers.set(1)); return G; };

// ── En la mano, en medidas de oso (100 = su altura) ──
export const EN_MANO = {
  /** El farolito de papel en su varita, inclinado hacia fuera. */
  farolito(color, lado = 1) {
    const m = new Modelo(), v = new Modelo(), g = -0.5 * lado;
    m.en({ rz: g }, () => v.en({ rz: g }, () => {
      m.cil(1.15, 1.15, 46, '#b98147', { y: 9, n: 7 }).tubo([[0, 31, 0], [0, 35, 1.5], [0, 34, 4.5]], 0.8, '#8a5a2c', { n: 5 });
    }));
    const x = Math.sin(0.5) * 33 * lado, y = Math.cos(0.5) * 33 - 3;
    m.en({ x, y, z: 4.5 }, () => v.en({ x, y, z: 4.5 }, () => {
      m.cil(4.2, 4.2, 1.8, '#6b3a20', { y: 0, n: 14 }).cil(4.2, 4.2, 1.8, '#6b3a20', { y: -18, n: 14 });
      for (let i = 0; i < 5; i++) v.torno([[4.4, 0], [7.6 + 1.6 * Math.sin((i + 0.5) * 0.628), 1.7], [4.4, 3.4]], i % 2 ? CREMA : color, { y: -17.4 + i * 3.35, n: 18 });
      for (const k of [-1.4, 0, 1.4]) m.cil(0.4, 0.2, 5, ORO, { x: k, y: -21, n: 5 });
    }));
    const G = arma(m, v);
    G.add(halos([[x, y - 9, 6, 0.95]], `#${new T.Color(color).lerp(new T.Color('#ffb04a'), 0.4).getHexString()}`, 0.5));
    return enCapa(G);
  },
  /** La estrella de Belén que va delante, en su vara larga. */
  estrellon() {
    const m = new Modelo(), o = new Modelo();
    m.en({ rz: -0.2 }, () => o.en({ rz: -0.2 }, () => {
      m.cil(1.5, 1.5, 100, '#b98147', { y: 28, n: 8 });
      for (const [k, c] of [[-1, ROJO], [1, VERDE]]) m.tubo([[0, 70, -1], [6 * k, 58, -3], [4 * k, 44, -2], [9 * k, 32, -4]], (t) => 1.7 - 0.9 * t, c, { n: 5, tramos: 14 });
      estrella(o, 17, 7.4, 5, { y: 88 });
    }));
    const G = arma(m, null, o);
    G.add(halos([[17.5, 86, 6, 1.9]], '#ffc860', 0.6));
    return enCapa(G);
  },
  vela() {
    const m = new Modelo(), v = new Modelo();
    m.cil(2.5, 2.7, 22, '#fff6e2', { y: 5, n: 12 }).torno([[0, 0], [5.4, 0.4], [7, 2.2], [6.6, 2.6], [2.6, 1.2]], '#e9ae3c', { y: -5, n: 16 });
    v.torno([[0, 0], [1.7, 1.6], [1.9, 3.4], [1, 6.4], [0, 8.6]], '#ffe7a8', { y: 16.4, n: 10 });
    const G = arma(m, v, undefined, true, true);
    G.add(halos([[0, 21, 2, 0.8]], '#ffb04a', 0.7));
    return enCapa(G);
  },
  copa() {
    const m = new Modelo();
    m.torno([[0, -6], [4.6, -6], [6, 4], [6.2, 6.5], [5.3, 6.5], [4.9, 3.6], [0, 3.4]], '#c65a38', { n: 18 }).torno([[5.1, -2.4], [5.9, 0.6], [5.75, 0.8]], '#fff0d0', { n: 18 });
    return enCapa(arma(m));
  },
  /** La varita de la chispa; las chispas las pinta `chisporroteo` en la punta. */
  chispa(lado = 1) {
    const m = new Modelo(), G = new T.Group(), p = new T.Object3D();
    m.tubo([[0, -5, 0], [5 * lado, 24, 5]], 0.6, '#8f8f96', { n: 5, tramos: 1 });
    p.position.set(5.4 * lado, 26, 5.4);
    G.add(arma(m), p);
    enCapa(G).userData.punta = p;
    return G;
  },
  escoba() {
    const m = new Modelo();
    // De la mano de arriba al suelo, inclinada hacia delante.
    m.en({ rx: -0.2, rz: -0.34 }, () => {
      // La cabeza, baja y ancha: entre ella y las patitas se ve el palo, y de lejos no parece un pincel.
      m.cil(1.5, 1.5, 49, '#c98d4b', { y: -13.5, n: 8 }).cil(5.2, 2.2, 4, ROJO, { y: -38, n: 12 });
      for (let i = 0; i < 18; i++) { const a = i * 2.4, k = Math.sqrt(i / 18) * 5.8; m.tubo([[Math.cos(a) * k * 0.7, -39, Math.sin(a) * k * 0.4], [Math.cos(a) * k * 1.9, -47.2, Math.sin(a) * k * 0.8]], 1.7, i % 3 ? '#e3b95e' : '#cf9c42', { n: 5, tramos: 1 }); }
    });
    return enCapa(arma(m));
  },
  /** El regalo que se lleva con las dos manos. */
  caja(color, cinta) {
    const m = new Modelo();
    regalo(m, -10.7, -9, 0, 21, 17, 17, color, cinta, 0);
    return enCapa(arma(m));
  },
};

// ── Las chispas ──
/** Hasta `n` puntas que chisporrotean. `puntas(lista)` recibe los objetos de los que cuelgan. */
export function chisporroteo(n = 5, cuantas = 70) {
  const az = semilla(9), N = n * cuantas, k = new Float32Array(N * 4), en = Array.from({ length: n }, () => new T.Vector4(0, -99, 0, 0)), alto = { value: 900 };
  for (let i = 0; i < N; i++) k.set([Math.floor(i / cuantas), i % cuantas ? az() : -1, az(), az()], i * 4);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const p = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uEn: { value: en }, uAlto: alto },
    vertexShader: `attribute vec4 k; uniform vec4 uEn[${n}]; uniform float uTiempo, uAlto; varying vec3 vC; varying float vA; void main(){
      vec4 o = uEn[int(k.x)]; float v = uTiempo*(1.7 + k.w*1.1) + k.z*7., u = fract(v), s = floor(v), a = fract(sin(s*12.9 + k.y*78.2)*4375.5)*6.2832, h = fract(sin(s*39.3 + k.z*11.1)*2437.1)*2. - 1.;
      vec3 d = vec3(cos(a)*sqrt(1. - h*h), h, sin(a)*sqrt(1. - h*h)), p = o.xyz + d*(1. - pow(1. - u, 2.2))*(.6 + .75*k.w) - vec3(0., .7*u*u, 0.);
      float gordo = .15*(1. - .5*u); vA = (1. - u)*(.6 + .4*step(.5, fract(k.w*13. + uTiempo*11.))); vC = mix(vec3(1.,.95,.75), vec3(1.,.55,.16), u);
      if (k.y < 0.) { p = o.xyz; gordo = 2.3 + .3*sin(uTiempo*31. + k.x*9.); vA = .42; vC = vec3(1.,.74,.36); }
      vA *= o.w; vec4 e = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*e; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*gordo/-e.z, 1.3, 90.); }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(vC*pow(max(1. - r, 0.), 1.5)*1.7*vA, 1.); }',
  }));
  p.frustumCulled = false;
  p.renderOrder = 23;
  p.layers.set(1);
  p.userData = { alto, sigue(puntas) { en.forEach((v, i) => { const o = puntas[i]; if (o) o.getWorldPosition(v), v.w = 1; else v.w = 0; }); } };
  return p;
}

// ── En la plaza, en metros ──
/** La mesa de la cena: mantel, tamales, pavo, ponche, pan y velas. El centro va en (0, 0, 0), a lo largo de x. `mueble`, si el mapa pone otra tabla y otras velas
 * debajo de la misma cena (654). */
export function mesa(fiesta = true, mueble = null) {
  const m = new Modelo(), v = new Modelo(), L = 7.6, H = 1.28, W = 1.7, az = semilla(5), Y = H + 0.05;
  if (mueble) mueble(m, v);
  else {
    for (const x of [-L / 2 + 0.35, 0, L / 2 - 0.35]) for (const z of [-W / 2 + 0.2, W / 2 - 0.2]) m.bloque(0.16, H, 0.16, MAD, { x, y: H / 2, z, r: 0.03 });
    // El mantel cae en ondas y lleva su franja.
    const g = new T.PlaneGeometry(1, 1, 110, 24), p = g.attributes.position, borde = (u) => { // u: de 0 a 1 alrededor de la mesa
      const P = 2 * (L + W), s = u * P;
      return s < L ? [-L / 2 + s, W / 2, 0, 1] : s < L + W ? [L / 2, W / 2 - (s - L), 1, 0] : s < 2 * L + W ? [L / 2 - (s - L - W), -W / 2, 0, -1] : [-L / 2, -W / 2 + (s - 2 * L - W), -1, 0];
    };
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, t = 0.5 - p.getY(i), [x, z, nx, nz] = borde(Math.min(u, 0.99999)), o = 0.05 + t * (0.1 + 0.07 * Math.sin(u * 150));
      p.setXYZ(i, x + nx * o, Y - t * 0.74, z + nz * o);
    }
    g.computeVertexNormals();
    m.pon(g, (_x, y) => (y < Y - 0.56 ? ROJO : y < Y - 0.5 ? ORO : '#fff8ea'));
    m.bloque(L + 0.12, 0.07, W + 0.12, '#fff8ea', { y: Y, r: 0.03 }).bloque(L + 0.2, 0.03, 0.56, ROJO, { y: Y + 0.035, r: 0.01 });
  }
  const y = Y + 0.04, plato = (x, z, r = 0.3) => m.torno([[0, 0], [r * 0.6, 0], [r, 0.05], [r, 0.07], [r * 0.55, 0.03]], '#ffffff', { x, y, z, n: 20 }).torno([[r * 0.8, 0.045], [r * 0.9, 0.066]], AZUL, { x, y: y + 0.004, z, n: 20 });
  // Los tamales, en su hoja de huerta con su amarre.
  const tamal = (x, yy, z, ry) => m.en({ x, y: yy, z, ry }, () => m.bloque(0.42, 0.16, 0.26, az() < 0.5 ? '#3f8a4c' : '#4f9a56', { y: 0.08, r: 0.06 }).caja(0.03, 0.175, 0.275, '#d9c27a', { x: 0.08, y: 0.08 }).caja(0.43, 0.172, 0.03, '#d9c27a', { y: 0.081 }));
  m.torno([[0, 0], [0.62, 0], [0.8, 0.09], [0.8, 0.12], [0.6, 0.04]], '#c9773a', { x: -2.55, y, n: 26 });
  for (const [dx, dy, dz, r] of [[-0.3, 0.05, 0.14, 0.2], [0.16, 0.05, 0.22, -0.4], [0.34, 0.05, -0.16, 0.5], [-0.16, 0.05, -0.22, -0.2], [0.02, 0.2, 0, 0.3]]) tamal(-2.55 + dx, y + dy, dz, r);
  // El pavo, solo en la cena de Navidad; el resto del año, una olla de sopa.
  if (fiesta) {
    m.en({ x: 0, y }, () => {
      m.torno([[0, 0], [0.7, 0], [0.95, 0.1], [0.93, 0.13], [0.66, 0.05]], '#f3e3bf', { n: 28, sz: 0.72 });
      for (let i = 0; i < 12; i++) m.esfera(0.12, i % 3 ? '#58a04e' : '#e8573c', { x: Math.cos(i * 0.52) * 0.74, y: 0.12, z: Math.sin(i * 0.52) * 0.5, n: 8 });
      m.pon(new T.SphereGeometry(1, 22, 16), '#c8772e', { y: 0.36, sx: 0.5, sy: 0.33, sz: 0.38 }).pon(new T.SphereGeometry(1, 14, 10), '#d88a3c', { y: 0.45, x: -0.06, z: 0.1, sx: 0.34, sy: 0.25, sz: 0.26 });
      for (const k of [-1, 1]) m.pon(new T.SphereGeometry(1, 14, 10), '#c06f2a', { x: 0.36, y: 0.36, z: 0.26 * k, sx: 0.28, sy: 0.17, sz: 0.15, rz: 0.4 }).cil(0.045, 0.045, 0.3, '#fff2dc', { x: 0.66, y: 0.5, z: 0.26 * k, rz: -1.0, n: 7 }).esfera(0.075, '#fff2dc', { x: 0.79, y: 0.58, z: 0.26 * k, n: 8 });
    });
  } else m.en({ y }, () => {
    m.torno([[0, 0], [0.5, 0], [0.66, 0.14], [0.68, 0.42], [0.62, 0.42], [0.58, 0.18], [0, 0.3]], '#c9673a', { n: 28 }).cil(0.6, 0.6, 0.02, '#e8a94a', { y: 0.34, n: 26 });
    for (const k of [-1, 1]) m.pon(new T.TorusGeometry(0.13, 0.04, 7, 14), '#a85231', { x: 0.7 * k, y: 0.3, ry: Math.PI / 2 });
    for (let i = 0; i < 9; i++) m.esfera(0.09, ['#58a04e', '#e8573c', '#ffd35a'][i % 3], { x: Math.cos(i * 2.4) * 0.17 * i ** 0.5, y: 0.36, z: Math.sin(i * 2.4) * 0.17 * i ** 0.5, sy: 0.6, n: 8 });
  });
  // La ponchera con su cucharón, el pan y la fruta.
  m.torno([[0, 0], [0.28, 0], [0.2, 0.1], [0.46, 0.3], [0.52, 0.52], [0.47, 0.52], [0.42, 0.34], [0, 0.3]], '#2f7fa8', { x: 1.75, y, n: 26 }).cil(0.45, 0.45, 0.02, '#b3322e', { x: 1.75, y: y + 0.44, n: 26 });
  for (const [a, b, c] of [[0.12, 0.1, '#ffb53d'], [-0.16, 0.05, '#7fb552'], [0, -0.18, '#ffd76a']]) m.esfera(0.07, c, { x: 1.75 + a, y: y + 0.46, z: b, n: 7 });
  m.tubo([[1.95, y + 0.4, 0.05], [2.15, y + 0.74, 0.12]], 0.025, '#d9d3c6', { n: 6, tramos: 1 });
  m.torno([[0, 0], [0.42, 0], [0.58, 0.2], [0.55, 0.22], [0.4, 0.05]], '#c08a4a', { x: 2.95, y, n: 20 });
  for (let i = 0; i < 6; i++) m.pon(new T.SphereGeometry(1, 12, 8), i % 2 ? '#e2a254' : '#d6913f', { x: 2.95 + Math.cos(i * 1.05) * 0.26, y: y + 0.2 + (i % 2) * 0.1, z: Math.sin(i * 1.05) * 0.24, sx: 0.2, sy: 0.12, sz: 0.13, ry: i });
  for (const x of [-3.35, -1.6, 1.0, 2.4]) plato(x, 0.56, 0.24);
  for (const x of [-3.2, -1.2, 0.95, 3.4]) plato(x, -0.56, 0.24);
  // Las velas, entre ramas de pino.
  const velas = [];
  if (!mueble) for (const [x, h] of [[-1.42, 0.5], [-1.18, 0.36], [1.08, 0.36], [1.3, 0.5], [-3.5, 0.42], [3.62, 0.4]]) {
    m.cil(0.07, 0.075, h, x < 0 ? '#fff4dc' : ROJO, { x, y: y + h / 2, n: 10 }).torno([[0, 0], [0.13, 0], [0.16, 0.05], [0.08, 0.05]], '#e9ae3c', { x, y, n: 12 });
    v.torno([[0, 0], [0.05, 0.05], [0.055, 0.1], [0.03, 0.19], [0, 0.26]], '#ffe7a8', { x, y: y + h + 0.02, n: 8 });
    velas.push([x, y + h + 0.14, 0.05, 0.85]);
  }
  if (fiesta && !mueble) for (const x of [-1.3, 1.2]) for (let i = 0; i < 7; i++) m.pon(new T.SphereGeometry(1, 7, 5), i % 2 ? VERDE : '#246b44', { x: x + Math.cos(i * 0.9) * 0.24, y: y + 0.05, z: Math.sin(i * 0.9) * 0.2, sx: 0.17, sy: 0.05, sz: 0.06, ry: -i * 0.9 }).esfera(0.045, ROJO, { x: x + Math.cos(i * 0.9 + 0.4) * 0.18, y: y + 0.08, z: Math.sin(i * 0.9 + 0.4) * 0.15, n: 6 });
  if (mueble) velas.push(...mueble.velas);
  const G = arma(m, v, undefined, true, Boolean(mueble));
  G.add(halos(velas, '#ffb04a', 0.6));
  return enCapa(G);
}

/** La olla de los tamales sobre sus piedras, con la brasa y el vapor. */
export function olla() {
  const m = new Modelo(), v = new Modelo();
  for (let i = 0; i < 3; i++) m.pon(new T.DodecahedronGeometry(0.42, 1), ['#8d8b92', '#a09ca4', '#7d7b84'][i], { x: Math.sin(i * 2.094 + 0.5) * 0.72, y: 0.24, z: Math.cos(i * 2.094 + 0.5) * 0.72, sy: 0.8, ry: i });
  for (let i = 0; i < 5; i++) m.cil(0.1, 0.12, 1.5, i % 2 ? '#6b4022' : '#7d4d2a', { x: Math.sin(i * 1.26) * 0.42, y: 0.12, z: Math.cos(i * 1.26) * 0.42, rz: Math.PI / 2, ry: i * 1.26 + 1.57, n: 7 });
  for (let i = 0; i < 9; i++) v.pon(new T.DodecahedronGeometry(0.13 + (i % 3) * 0.03, 0), i % 2 ? '#ff7a2c' : '#ffc04a', { x: Math.sin(i * 2.4) * 0.12 * i ** 0.6, y: 0.18, z: Math.cos(i * 2.4) * 0.12 * i ** 0.6 });
  m.torno([[0, 0.46], [0.72, 0.5], [1.0, 0.86], [1.04, 1.5], [0.96, 1.86], [1.04, 1.94], [1.0, 2.0], [0.9, 1.94], [0.94, 1.7], [0, 1.66]], '#5a6470', { n: 30 }).cil(0.92, 0.92, 0.02, '#cfe3c0', { y: 1.72, n: 26 });
  for (const k of [-1, 1]) m.pon(new T.TorusGeometry(0.2, 0.05, 7, 16), '#444c56', { x: 1.08 * k, y: 1.6, ry: Math.PI / 2 });
  for (let i = 0; i < 7; i++) m.bloque(0.44, 0.17, 0.26, i % 2 ? '#3f8a4c' : '#58a35e', { x: Math.sin(i * 0.9) * 0.5, y: 1.78 + (i % 2) * 0.05, z: Math.cos(i * 0.9) * 0.5, ry: i * 1.3, rx: 0.2, r: 0.06 });
  const G = arma(m, v);
  G.add(halos([[0, 0.3, 0.5, 2.2]], '#ff8a3a', 0.6), vapor(0, 1.9, 0));
  return enCapa(G);
}
/** Vaho que sube y se deshace. */
export function vapor(x, y, z, n = 9) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i / n)), 1));
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uDe: { value: new T.Vector3(x, y, z) } },
    vertexShader: 'attribute float k; uniform vec3 uDe; uniform float uTiempo; varying vec2 vP; varying float vA; void main(){ vP = position.xy*2.; float u = fract(uTiempo*.19 + k), s = k*17.; vA = smoothstep(0., .2, u)*pow(1. - u, 1.4); vec4 e = modelViewMatrix*vec4(uDe + vec3(sin(s + uTiempo*.5 + u*3.)*.34*u + (fract(s*3.7) - .5)*.6, u*3.1, 0.), 1.); e.xy += position.xy*mix(.8, 2.3, u); gl_Position = projectionMatrix*e; }',
    fragmentShader: 'varying vec2 vP; varying float vA; uniform vec3 uLuz; uniform float uNoche; void main(){ float r = length(vP); gl_FragColor = vec4(mix(mix(vec3(1.), uLuz, .5), vec3(.62,.66,.82), uNoche), pow(max(1. - r, 0.), 1.6)*vA*.34); }',
  }));
  m.frustumCulled = false;
  m.renderOrder = 20;
  return m;
}

/** La iglesia abierta: las hojas del portón de par en par, el altar encendido y su luz en el suelo. Va sobre la puerta cerrada. */
export function puertaAbierta(x, z) {
  materiales();
  const G = new T.Group(), m = new Modelo(), forma = new T.ShapeGeometry(arco(1.72, 3.0), 14), W = 1.72;
  const dentro = new T.Mesh(forma, new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uTiempo, uFaroles; void main(){ vec2 q = vec2(vP.x, vP.y - 1.5); float r = length(q*vec2(1.1, .62));
      vec3 c = mix(vec3(1.,.84,.5), vec3(.78,.36,.13), smoothstep(.0, 1.15, r)); float banda = step(abs(vP.x), .11)*step(.95, vP.y)*step(vP.y, 1.95) + step(abs(vP.x), .34)*step(1.5, vP.y)*step(vP.y, 1.7);
      c = mix(c, vec3(1.,.97,.86), min(banda, 1.)*.9); for (int i = 0; i < 6; i++) { float x = (float(i) - 2.5)*.26, f = exp(-dot(vec2(vP.x - x, vP.y - .92)*vec2(1.6, 1.), vec2(vP.x - x, vP.y - .92)*vec2(1.6, 1.))*260.); c += vec3(1.,.8,.4)*f*(.8 + .2*sin(uTiempo*9. + float(i)*2.)); }
      c = mix(c, vec3(.55,.2,.12), step(vP.y, .78)*step(abs(vP.x), .74)*.75); c *= mix(.72, 1.12, uFaroles); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  dentro.position.set(0, 0.02, 0.77);
  // Las dos hojas, abiertas hacia fuera.
  for (const k of [-1, 1]) m.en({ x: (k * W) / 2, y: 0, z: 0.8, ry: k * 1.95 }, () => {
    m.bloque(W / 2, 2.35, 0.1, '#6b3c22', { x: (-k * W) / 4, y: 1.2, r: 0.03 }).pon(new T.CylinderGeometry(W / 2, W / 2, 0.1, 20, 1, false, 0, Math.PI / 2).rotateX(Math.PI / 2), '#6b3c22', { x: 0, y: 2.36, sx: 0, sy: 0 });
    for (const yy of [0.5, 1.2, 1.9]) m.bloque(W / 2 - 0.16, 0.5, 0.05, '#7f4a2b', { x: (-k * W) / 4, y: yy, z: 0.06, r: 0.03 });
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(6.4, 6.6).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vQ; uniform float uFaroles; void main(){ float l = 1. - vQ.y, a = mix(.14, .46, l), x = abs(vQ.x - .5), k = smoothstep(a, a*.45, x)*pow(1. - l, 1.5)*smoothstep(0., .05, l); gl_FragColor = vec4(vec3(1.,.62,.26)*k*.75*uFaroles, 1.); }',
  }));
  suelo.position.set(0, 0.06, 4.6);
  suelo.renderOrder = 3;
  G.add(dentro, arma(m), suelo, halos([[0, 1.6, 1.4, 4.2]], '#ffb04a', 0.5));
  G.position.set(x, PISO, z);
  return enCapa(G);
}

/** La escalera de tijera, con su tablita arriba, a `h` del suelo: quien sube se para en ella. Los peldaños miran hacia +z. */
export function escalera(h = 1.6) {
  const m = new Modelo(), peldanos = Math.round(h / 0.42);
  for (const z of [1, -1]) m.en({ y: h - 0.1, z: 0.26 * z, rx: -0.24 * z }, () => {
    for (const x of [-0.6, 0.6]) m.bloque(0.13, h * 1.02, 0.12, '#c98d4b', { x, y: -h / 2 + 0.04, r: 0.02 });
    if (z > 0) for (let i = 1; i < peldanos; i++) m.bloque(1.24, 0.1, 0.24, '#e8b36c', { y: -i * (h / peldanos), z: 0.05, r: 0.02 });
    else m.bloque(1.24, 0.09, 0.07, '#b97f42', { y: -h * 0.55, r: 0.02 });
  });
  m.bloque(1.5, 0.1, 1.0, '#e8b36c', { y: h - 0.05, r: 0.03 });
  return enCapa(arma(m));
}
/** Las cajas de los adornos, a medio llenar. */
export function cajones() {
  const m = new Modelo(), az = semilla(14);
  for (const [x, z, ry, s] of [[0, 0, 0.2, 1], [1.5, 0.35, -0.3, 0.82], [0.75, -0.75, 0.05, 0.9]]) m.en({ x, z, ry, s }, () => {
    for (const k of [-1, 1]) m.bloque(1.2, 0.72, 0.08, '#c08a52', { y: 0.36, z: 0.42 * k, r: 0.02 }).bloque(0.08, 0.72, 0.84, '#b47f48', { x: 0.58 * k, y: 0.36, r: 0.02 }).bloque(0.42, 0.05, 0.9, '#d29d62', { x: 0.77 * k, y: 0.68, rz: -0.5 * k, r: 0.02 });
    m.caja(1.1, 0.1, 0.8, '#8a5f34', { y: 0.3 });
    for (let i = 0; i < 9; i++) m.esfera(0.16, [ROJO, ORO, AZUL, VERDE, CREMA][i % 5], { x: -0.4 + az() * 0.8, y: 0.5 + az() * 0.18, z: -0.26 + az() * 0.5, n: 10 });
  });
  return enCapa(arma(m));
}

// ── Los juguetes ──
/** El trencito que da vueltas al árbol: la locomotora y dos vagones con regalos. Devuelve [grupo, mueve(t)]. */
export function trencito([x, y, z], R = 3.75) {
  const G = new T.Group(), via = new Modelo(), piezas = [];
  via.pon(new T.TorusGeometry(R - 0.17, 0.035, 5, 80).rotateX(Math.PI / 2), '#9aa3ad', { y: 0.09 }).pon(new T.TorusGeometry(R + 0.17, 0.035, 5, 80).rotateX(Math.PI / 2), '#9aa3ad', { y: 0.09 });
  for (let i = 0; i < 44; i++) via.bloque(0.56, 0.05, 0.13, '#8a5a34', { x: Math.sin(i * 0.1428) * R, y: 0.05, z: Math.cos(i * 0.1428) * R, ry: i * 0.1428 + Math.PI / 2 - Math.PI / 2, r: 0.01 });
  G.add(arma(via));
  const ruedas = (m, xs) => { for (const a of xs) for (const k of [-1, 1]) m.cil(0.13, 0.13, 0.07, '#33404c', { x: a, y: 0.22, z: 0.21 * k, rx: Math.PI / 2, n: 14 }).cil(0.05, 0.05, 0.09, ORO, { x: a, y: 0.22, z: 0.215 * k, rx: Math.PI / 2, n: 8 }); };
  const loco = new Modelo();
  loco.bloque(1.0, 0.12, 0.42, '#33404c', { y: 0.32, r: 0.03 }).cil(0.2, 0.2, 0.62, ROJO, { x: 0.12, y: 0.56, rz: Math.PI / 2, n: 18 }).cil(0.21, 0.21, 0.07, ORO, { x: 0.44, y: 0.56, rz: Math.PI / 2, n: 18 }).bloque(0.36, 0.52, 0.44, VERDE, { x: -0.3, y: 0.62, r: 0.04 }).bloque(0.48, 0.07, 0.56, ORO, { x: -0.3, y: 0.91, r: 0.03 }).torno([[0.06, 0], [0.06, 0.2], [0.11, 0.3], [0, 0.3]], '#33404c', { x: 0.26, y: 0.72, n: 12 });
  ruedas(loco, [-0.32, 0.02, 0.34]);
  piezas.push(arma(loco));
  for (const [c, a, b] of [['#3f8fe0', ROJO, ORO], [ORO, VERDE, CREMA]]) {
    const w = new Modelo();
    w.bloque(0.86, 0.34, 0.44, c, { y: 0.46, r: 0.05 }).bloque(0.92, 0.06, 0.5, CREMA, { y: 0.64, r: 0.02 });
    regalo(w, -0.18, 0.62, 0, 0.34, 0.28, 0.32, a, b, 0.2);
    regalo(w, 0.2, 0.62, 0.02, 0.28, 0.22, 0.28, b, a, -0.2);
    ruedas(w, [-0.27, 0.27]);
    piezas.push(arma(w));
  }
  G.add(...piezas);
  G.position.set(x, y, z);
  const mueve = (t) => piezas.forEach((p, i) => { const a = t * 0.42 - i * 0.29; p.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); p.rotation.y = a; });
  mueve(0);
  return [enCapa(G), mueve];
}
export const RADIO = 0.52;
/** La pelota nueva. Cada parche de cinco puntas se curva sobre el mismo casquete. */
export function pelota() {
  const m = new Modelo();
  m.esfera(RADIO, (_x, y, _z) => (y > 0.36 || y < -0.36 ? CREMA : Math.abs(y) < 0.1 ? ORO : ROJO), { n: 28 });
  for (let i = 0; i < 5; i++) {
    const g = new T.RingGeometry(0, 0.13, 20, 4), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const a = ((j % 21) % 4 - 2) * Math.PI / 10, k = Math.cos(Math.PI / 5) / Math.cos(a), x = p.getX(j) * k, y = p.getY(j) * k;
      p.setXYZ(j, x, y, Math.sqrt((RADIO + 0.002) ** 2 - x * x - y * y));
    }
    g.computeVertexNormals();
    m.pon(g.rotateX(-0.45).rotateY(i * Math.PI * 2 / 5), '#fff6e6');
  }
  return enCapa(arma(m));
}

/** Los tres Reyes, camino del nacimiento: cada día un poco más cerca. Cada uno en su grupo. */
export function reyes() {
  const COLOR = [['#7a3fb0', '#ffd884'], ['#c43a3a', '#fff1dc'], ['#1f7f86', '#ffc46a']];
  return COLOR.map(([manto, tunica], i) => {
    const m = new Modelo(), o = new Modelo();
    figura(m, 0, 0, manto, tunica, 1.2, 0, { cofia: false, y: 0 });
    m.en({ s: 1.2 }, () => o.en({ s: 1.2 }, () => {
      // La corona, con sus puntas y sus piedras, asentada entre las orejas: antes le quedaban veinte centímetros de aire. (817)
      const asiento = { s: 0.78, y: 0.2, z: 0.06 };
      m.en(asiento, () => o.en(asiento, () => {
        o.torno([[0.27, 0], [0.31, 0], [0.33, 0.13], [0.3, 0.13]], ORO, { y: 1.62, n: 20 });
        for (let k = 0; k < 7; k++) { const a = k * 0.8976; o.pon(new T.ConeGeometry(0.06, 0.17, 4), '#ffd76a', { x: Math.sin(a) * 0.31, y: 1.82, z: Math.cos(a) * 0.31 }); m.esfera(0.035, ['#d93a32', '#3f7fd0', '#2f9a62'][k % 3], { x: Math.sin(a + 0.45) * 0.335, y: 1.7, z: Math.cos(a + 0.45) * 0.335, n: 6 }); }
      }));
      // Oro, incienso y mirra.
      if (i === 0) m.bloque(0.24, 0.16, 0.18, '#8a4e24', { y: 0.72, z: 0.52, r: 0.02 }), o.bloque(0.26, 0.05, 0.2, ORO, { y: 0.82, z: 0.52, r: 0.02 });
      else if (i === 1) o.torno([[0, 0], [0.08, 0], [0.04, 0.06], [0.12, 0.16], [0.1, 0.22], [0.03, 0.3], [0, 0.32]], ORO, { y: 0.66, z: 0.52, n: 12 });
      else m.torno([[0, 0], [0.09, 0], [0.13, 0.1], [0.09, 0.2], [0.05, 0.22], [0.07, 0.27], [0, 0.27]], '#fff4de', { y: 0.66, z: 0.52, n: 12 });
    }));
    return Object.assign(enCapa(arma(m, null, o)), { name: 'rey' });
  });
}
