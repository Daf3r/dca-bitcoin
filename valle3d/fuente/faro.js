// (550) La isla del faro: el único faro del valle, detrás del puente. Se ve desde la portada y desde el paseo, siempre en el mismo sitio. De noche su
// luz da una vuelta cada dieciséis segundos y pasa por el agua, el puente y la falda de la montaña. (551) Con un bloque nuevo, un destello.
import * as T from 'three';
import { brillo, roca } from './camino.js';
import { barca } from './laguna.js';
import * as L from './lugares.js';
import { mate, NIEBLA, TAPA, U } from './materiales.js';
import { encima } from './monte.js';
import { P } from './plantas.js';
import { AGUA, altura } from './terreno.js';
import { mezcla, Modelo, paso, ruido, semilla, tinta } from './util.js';

const { cos, sin, PI, hypot, max } = Math;
/** Dónde está la isla, y cuánto mayor es que el faro que se modeló para la orilla (lugares.js). */
const X = -118, Z = -98, S = 2.15, VUELTA = 16;
const X0 = L.cx(0), TX = -0.9, TZ = -1.3; // el pie de la torre, contado desde el centro de la isla
const MAR = AGUA / S - 0.02, RX = 8.6, RZ = 5.9;
/** Lo lejos que está del borde: 0 en el centro, 1 donde ya es agua. */
const borde = (x, z) => hypot((x - 0.5) / RX, (z - 0.4) / RZ) + (ruido(x * 0.45 + 20, z * 0.45) - 0.5) * 0.26;
const suelo = (x, z) => mezcla(L.suelo(X0 + x, Math.min(max(z, -5), 6.5)), -1.5, paso(0.66, 1.06, borde(x, z)));
/** Lo alto que queda el foco. */
const ALTO = (L.suelo(X0 + TX, TZ) - 0.1 + 6.4 * 0.86) * S;
export const FOCO = new T.Vector3(X + TX * S, ALTO, Z + TZ * S);

/** (656) La sombra de la montaña vista desde el foco: por cada dirección y cada distancia, hasta qué altura no llega la luz. El foco no se mueve, así que se cuenta una vez. */
function sombra(w = 224, h = 80) {
  const d = new Uint16Array(w * h);
  for (let i = 0; i < w; i++) {
    const a = TAPA.de + ((i + 0.5) / w) * TAPA.ancho, c = cos(a), s = sin(a), sube = [];
    let m = -9;
    for (let j = 0; j < h; j++) {
      const l = ((j + 0.5) / h) * TAPA.lejos, x = FOCO.x + c * l, z = FOCO.z + s * l;
      sube.push(l < 40 || x > 100 || z > 80 ? -9 : (max(altura(x, z), encima(x, z)) - FOCO.y) / l);
      if (j > 1) m = max(m, sube[j - 2]); // lo que tapa va unos metros antes: si no, cada ladera se haría sombra a sí misma
      d[j * w + i] = T.DataUtils.toHalfFloat(max(-90, FOCO.y + m * l));
    }
  }
  const t = new T.DataTexture(d, w, h, T.RedFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function tierra(m) {
  const n = 96, k = 30, pos = [], col = [], ix = [], c = new T.Color(), prado = tinta('#6fa65a'), claro = tinta('#93bb66'), arena = tinta('#e9cf95'), mojada = tinta('#a9874f'), piedra = tinta('#9a9a98');
  for (let j = 0; j <= k; j++) for (let i = 0; i < n; i++) {
    const r = (j / k) * 1.3, a = (i / n) * 2 * PI, x = 0.5 + cos(a) * r * RX, z = 0.4 + sin(a) * r * RZ, y = suelo(x, z), g = ruido(x * 1.3 + 4, z * 1.3);
    const cae = hypot(suelo(x + 0.2, z) - suelo(x - 0.2, z), suelo(x, z + 0.2) - suelo(x, z - 0.2)) / 0.4;
    pos.push(x, y, z);
    c.copy(prado).lerp(claro, paso(0.35, 0.7, g)).lerp(piedra, paso(0.75, 1.05, cae + (g - 0.5) * 0.3)).lerp(arena, paso(0.62, 0.3, y + (g - 0.5) * 0.3)).lerp(mojada, paso(0.02, -0.16, y));
    c.toArray(col, col.length);
    if (j < k) { const p = j * n + i, q = j * n + ((i + 1) % n); ix.push(p, q, p + n, q, q + n, p + n); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
  // La espuma: una línea clara e irregular donde el agua toca la arena.
  const e = [], ie = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * PI;
    let r = 1.3;
    while (r > 0.4 && suelo(0.5 + cos(a) * r * RX, 0.4 + sin(a) * r * RZ) < MAR) r -= 0.01;
    const w = 0.02 + 0.035 * ruido(cos(a) * 5 + 9, sin(a) * 5 + 9);
    for (const q of [r, r + w]) e.push(0.5 + cos(a) * q * RX, MAR + 0.035, 0.4 + sin(a) * q * RZ);
    if (i < n) ie.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const f = new T.BufferGeometry();
  f.setAttribute('position', new T.Float32BufferAttribute(e, 3));
  f.setIndex(ie);
  f.computeVertexNormals();
  m.pon(f, '#eefcf8');
}
/** El muellecito del farero, con su bote, y la vereda que sube a la casa. */
function embarcadero(m, v, az) {
  const x = 4.4, z0 = 4.4, y = 0.34;
  for (let i = 0; i < 11; i++) m.bloque(0.95 + az() * 0.08, 0.08, 0.27, ['#c98f56', '#b97c45', '#d5a068'][i % 3], { x: x + (az() - 0.5) * 0.04, y, z: z0 + i * 0.3, r: 0.02 });
  for (const l of [-1, 1]) for (const k of [0.4, 1.7, 3.0]) m.cil(0.08, 0.07, 1.7, '#8a5a34', { x: x + l * 0.52, y: y - 0.45, z: z0 + k, n: 8 }).esfera(0.09, '#f2dcae', { x: x + l * 0.52, y: y + 0.42, z: z0 + k, sy: 0.5, n: 8 });
  const b = barca();
  m.pon(b, b.attributes.color.array, { x: x + 1.35, y: MAR + 0.16, z: z0 + 2.2, ry: 1.5, s: 0.62 });
  // Un farol al final del muelle.
  m.cil(0.045, 0.04, 1.2, '#2b3f4c', { x: x - 0.4, y: y + 0.6, z: z0 + 3.05, n: 7 }).cil(0.15, 0.04, 0.12, '#2b3f4c', { x: x - 0.4, y: y + 1.44, z: z0 + 3.05, n: 6 });
  v.cil(0.07, 0.11, 0.22, '#fff3d0', { x: x - 0.4, y: y + 1.28, z: z0 + 3.05, n: 6 });
  for (let i = 0; i < 9; i++) { const t = i / 8, a = mezcla(x, 2.0, t) + sin(t * 5) * 0.25, b2 = mezcla(z0 - 0.1, 0.95, t); m.pon(new T.CylinderGeometry(0.3, 0.34, 0.08, 7), i % 2 ? '#d9d2bd' : '#c9c1ab', { x: a, y: suelo(a, b2) + 0.02, z: b2, sz: 0.72, ry: i }); }
}
/** La isla armada. En Navidad, con sus luces. */
function arma(nav) {
  const m = new Modelo(), v = new Modelo(), az = semilla(12), en = (o, f) => m.en(o, () => v.en(o, f));
  L.ponNavidad(nav);
  en({ s: S }, () => {
    tierra(m);
    en({ x: -X0 }, () => L.faro(m, v));
    embarcadero(m, v, az);
    for (const [x, z, s, i, c] of [[-6.6, 0.6, 1.0, 3, '#8f919a'], [-6.9, 2.4, 0.6, 1, '#a8a69c'], [7.6, 1.0, 0.8, 2, '#94959b'], [6.4, -2.6, 0.95, 4, '#83868f'], [-4.6, 4.4, 0.6, 0, '#a8a69c'], [1.2, 5.6, 0.45, 5, '#b2afa2'], [-8.0, 3.4, 0.35, 5, '#8f919a']]) m.pon(roca(i), c, { x, y: suelo(x, z) + s * 0.08, z, s, ry: i * 1.7 });
    for (const [q, x, z, s] of [['pino', -5.0, -1.6, 1.15], ['pino', -3.9, -3.0, 0.9], ['pino', 5.6, -1.4, 1.0], ['mata', -2.9, 3.2, 1.0], ['mata', 4.8, 2.2, 0.9], ['mata', -4.9, 1.9, 0.9], ['mata', 0.5, 3.9, 0.8]]) P[q](m, x, suelo(x, z), z, s, az);
  });
  return [m, v].map((q) => q.geometria());
}
/** Lo que se ve de la luz: el haz, un cono que se deshace a lo lejos, y el resplandor del foco, que crece cuando apunta a quien mira. Una sola pieza. */
function rayo() {
  const N = 28, K = 10, LARGO = 150, pos = [], que = [], ix = [];
  for (const [l, a0] of [[1, 0], [0.62, PI]]) { // el haz y el de atrás, más corto
    const b = pos.length / 3;
    for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
      const u = (j / K) ** 1.4, r = mezcla(0.7, 9.5, u) * l, a = (i / N) * 2 * PI, x = (1 + u * LARGO) * l;
      pos.push(x * cos(a0), cos(a) * r * 0.62, sin(a) * r);
      que.push(u, l, cos(a0));
      if (j < K && i < N) { const k = b + j * (N + 1) + i; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    }
  }
  const b = pos.length / 3;
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, 0); que.push(-1, 0, 0); }
  ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('que', new T.Float32BufferAttribute(que, 3));
  g.setIndex(ix);
  g.boundingSphere = new T.Sphere(new T.Vector3(), LARGO);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uDe: U.uDestello },
    vertexShader: /* glsl */ `attribute vec3 que; uniform vec4 uFaro; uniform vec2 uHaz; uniform float uDe; varying vec3 vMundo, vR; varying vec2 vQ; varying float vC, vCara;
      void main(){
        vC = que.x; vR = vec3(que.yz, 0.); vQ = position.xy;
        vec3 ojo = normalize(cameraPosition - uFaro.xyz); vCara = pow(max(dot(normalize(ojo.xz), uHaz), 0.), 90.);
        if (que.x < 0.) { // el resplandor mira siempre a la cámara
          vec4 p = viewMatrix*vec4(uFaro.xyz, 1.); p.z += 4.5; p.xy += position.xy*(7. + 8.*vCara + 8.*uDe); vMundo = uFaro.xyz; gl_Position = projectionMatrix*p; return;
        }
        vec3 p = vec3(position.x*uHaz.x - position.z*uHaz.y, position.y, position.x*uHaz.y + position.z*uHaz.x);
        vMundo = uFaro.xyz + p; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.);
      }`,
    fragmentShader: /* glsl */ `varying vec3 vMundo, vR; varying vec2 vQ; varying float vC, vCara; uniform float uDe; ${NIEBLA}
      void main(){
        vec3 c = vec3(1., .86, .56);
        if (vC < 0.) {
          float r = length(vQ), e = max(0., 1. - r), rayos = max(0., 1. - abs(vQ.x)*9.)*max(0., 1. - abs(vQ.y)) + max(0., 1. - abs(vQ.y)*9.)*max(0., 1. - abs(vQ.x));
          gl_FragColor = vec4(c*(pow(e, 2.6)*(.55 + 1.1*vCara) + pow(e, 9.)*1.2 + rayos*rayos*e*(.35*vCara + .9*uDe))*max(uNoche, uDe*.6)*(1. + .7*uDe), 1.);
        } else {
          // De canto se desvanece: es luz en el aire, no un tubo.
          vec3 n = normalize(cross(dFdx(vMundo), dFdy(vMundo))), v = normalize(cameraPosition - vMundo);
          float borde = pow(abs(dot(n, v)), 1.5), lejos = pow(1. - vC, 1.7);
          gl_FragColor = vec4(c*borde*lejos*(.18 + .3*lejos)*mix(.55, 1., vR.x)*uFaro.w*(1. + .8*uDe), 1.);
        }
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 19;
  m.layers.set(1);
  return m;
}

export function isla() {
  const G = new T.Group(), obra = new T.Mesh(undefined, mate()), luz = new T.Mesh(undefined, brillo({ vertexColors: true, side: T.DoubleSide })), haz = rayo();
  let con = null, t0 = -99;
  for (const o of [obra, luz]) { o.position.set(X, 0, Z); G.add(o); }
  luz.layers.set(1); // lo pequeño no hace falta en el espejo del agua
  G.add(haz);
  U.uFaro.value.set(FOCO.x, FOCO.y, FOCO.z, 0);
  U.uTapaFaro.value ??= sombra();
  /** Con o sin las luces de Navidad. */
  function pon(nav = false) {
    if (con === nav) return;
    con = nav;
    const g = arma(nav);
    [obra, luz].forEach((o, i) => { o.geometry?.dispose(); o.geometry = g[i]; });
  }
  pon();
  return {
    grupo: G, pon,
    /** Desde la orilla su reflejo queda detrás del pueblo: allá no se dibuja. */
    refleja(si) { obra.layers.set(si ? 0 : 1); },
    /** (551) Un bloque nuevo: un destello más fuerte, que se apaga despacio. */
    destella(t) { t0 = t; },
    /** `s`, los segundos de la hora: todos los aparatos ven la luz en el mismo sitio. `t`, el reloj del valle, para el destello. */
    mueve(s, t) {
      const a = (s / VUELTA) * 2 * PI, e = t - t0, d = e < 0 || e > 4.2 ? 0 : paso(0, 0.22, e) * (1 - paso(0.7, 4.2, e));
      U.uHaz.value.set(cos(a), sin(a));
      U.uDestello.value = d;
      U.uFaro.value.w = paso(0.3, 0.9, U.uNoche.value) * (1 + 1.6 * d);
      haz.visible = U.uFaro.value.w > 0.004 || d > 0.004;
    },
  };
}
