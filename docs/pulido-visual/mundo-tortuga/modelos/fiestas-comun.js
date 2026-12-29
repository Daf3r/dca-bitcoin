// Lo común de las fiestas de la tortuga: lo que se cuelga, lo que flota, lo que se prende y dónde está cada placa del caparazón.
// La montaña no se toca: todo va encima, sale de la fecha y se guarda al terminar.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALA_T, brillo, halos, PLACAS_T } from './camino.js';
import { MAR, manta, valva } from './mar.js';
import { mate, NIEBLA, U } from './materiales.js';
import { altura, camino } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';
export const { sin, cos, PI, abs, hypot, max, min, floor, round } = Math, ARO = PI * 2;
export const ORO = '#ffc94d', ROJO = '#d93a32', CREMA = '#fff3e0', VERDE = '#2c7d50', VERDEO = '#1c5a3c', MORADO = '#6b3fa0', LILA = '#b48ae0', AZUL = '#2f6fd6', NARANJA = '#ff8a2b';
const C0 = new T.Color();
export { tinta as tono } from './mar.js';
export const entreC = (a, b, t) => `#${C0.set(a).lerp(new T.Color(b), tope(t)).getHexString()}`;

/** De los modelos de una pieza, un grupo: lo quieto, lo que alumbra con los faroles y lo que lleva llama propia. Va en la capa 1: el lago no lo refleja. */
let LUZ, FUEGO;
export function arma(m, v, f) {
  LUZ ??= brillo({ vertexColors: true, noche: '#ffd79a', fuerza: 1.35 }); FUEGO ??= brillo({ vertexColors: true, noche: '#ffd79a', fuerza: 1.4, cuerda: -1 });
  const G = new T.Group();
  for (const [q, mat] of [[m, null], [v, LUZ], [f, FUEGO]]) if (q?.partes.length) { const h = new T.Mesh(q.geometria(), mat ?? mate()); h.castShadow = h.receiveShadow = !mat; G.add(h); }
  return G;
}
export const enCapa = (G) => { G.traverse((h) => h.layers.set(1)); return G; };
/** Tela o papel que se mueve con el viento: `hueso`, cuánto se mueve (0, cosido; 1, suelto). Se ve por los dos lados. */
let TELA; export const tela = () => (TELA ??= mate({ side: T.DoubleSide }, { seco: true,
  cabezaV: 'attribute float hueso; uniform float uViento;', vertice: 'float vaF = (sin(uTiempo*2.1 + position.x*1.7 + position.y*.9) + .5*sin(uTiempo*3.7 + position.x*2.9 + position.z))*hueso*(.16 + .3*uViento); transformed.z += vaF; transformed.x += vaF*.35;',
  brillo: 'outgoingLight = max(outgoingLight, diffuseColor.rgb*mix(.70, .44, uNoche)) + diffuseColor.rgb*uFaroles*vec3(.30,.22,.12);' }));

// ── Bombillas: una esfera de veinte caras por luz; de noche, encendida y con su halo. [x, y, z, radio, color, halo] ──
export function perlas(lista, { late = 1, fuerza = 0.5, dia = 1, halo = true } = {}) {
  const G = new T.Group(), n = lista.length, C = new T.Color(), M = new T.Matrix4(), g = mergeVertices(new T.IcosahedronGeometry(1, 0).deleteAttribute('uv').deleteAttribute('normal')), en = new Float32Array(n * 4), co = new Float32Array(n * 3), uK = { value: 1 };
  g.setAttribute('normal', g.attributes.position);
  const L = `(.72 + ${(0.28 * late).toFixed(2)}*sin(uTiempo*1.9 + o.x*3.7 + o.y*5.1 + o.z*2.3))`;
  const cuerpo = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: { ...U, uK },
    vertexShader: `varying vec3 vC, vN, vMundo, vV; varying float vT; uniform float uTiempo; void main(){ vec4 p = instanceMatrix*vec4(position, 1.); vMundo = (modelMatrix*p).xyz; vN = normal; vC = instanceColor; vec3 o = instanceMatrix[3].xyz; vT = ${L}; vec4 q = viewMatrix*vec4(vMundo, 1.); vV = normalize((vec4(-q.xyz, 0.)*viewMatrix).xyz); gl_Position = projectionMatrix*q; }`,
    fragmentShader: `varying vec3 vC, vN, vMundo, vV; varying float vT; uniform vec3 uLuz; uniform float uK; ${NIEBLA} void main(){ vec3 N = normalize(vN); float l = .60 + .40*max(dot(N, normalize(vec3(.4,.8,.45))), 0.), br = pow(max(dot(reflect(-normalize(vec3(.4,.8,.45)), N), vV), 0.), 14.);
      vec3 dia = vC*l*mix(vec3(1.), uLuz, .3)*${dia.toFixed(2)} + vec3(.55)*br, noche = mix(vC*1.3, vec3(1.,.96,.86), .30)*(.50 + .75*vT); gl_FragColor = vec4(conNiebla(mix(dia, noche, uFaroles*uK), vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }), n);
  lista.forEach(([x, y, z, r, c, h = 5], i) => { cuerpo.setMatrixAt(i, M.makeScale(r, r * 1.12, r).setPosition(x, y, z)); cuerpo.setColorAt(i, C.set(c)); en.set([x, y, z, r * h], i * 4); C.toArray(co, i * 3); });
  cuerpo.frustumCulled = false; G.add(cuerpo); G.userData.uK = uK;
  if (!halo) return G;
  const hg = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); hg.index = b.index; hg.setAttribute('position', b.attributes.position); hg.setAttribute('en', new T.InstancedBufferAttribute(en, 4)); hg.setAttribute('co', new T.InstancedBufferAttribute(co, 3)); hg.instanceCount = n;
  const ha = new T.Mesh(hg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uK },
    vertexShader: `attribute vec4 en; attribute vec3 co; varying vec2 vP; varying vec3 vC; uniform float uTiempo; void main(){ vec3 o = en.xyz; vP = position.xy*2.; vec4 p = modelViewMatrix*vec4(o, 1.); p.xy += position.xy*en.w*2.; p.z += .4; vC = co*(.25 + .5*${L}); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC; uniform float uFaroles, uK; void main(){ float a = pow(max(1. - length(vP), 0.), 2.4); gl_FragColor = vec4(vC*a*uFaroles*uK*${fuerza.toFixed(2)}, 1.); }` }));
  ha.frustumCulled = false; ha.renderOrder = 21; ha.onBeforeRender = () => { hg.instanceCount = U.uFaroles.value > 0.01 ? n : 0; }; G.add(ha); return G;
}

// ── El caparazón ──
/** Las placas que miran al pueblo, de abajo hacia arriba y de izquierda a derecha: así se encienden. */
export const placas = (z = 4) => PLACAS_T.filter((p) => p.c.z > z && p.c.N.z > 0.05).sort((a, b) => (abs(a.c.y - b.c.y) > 2.4 ? a.c.y - b.c.y : a.c.x - b.c.x));
/** Puntos parejos por la orilla de una placa: `f(x, y, z, i, N)`. `k`, qué tan adentro (1, el filo). */
export function porElFilo(p, cada, f, { k = 0.952, alza = 0.12 } = {}) {
  let s = cada * 0.5, ant = null, i = 0; const n = p.M * 3;
  const V = (j) => { const a = p.V(k, p.alto * 0.62, floor(j)), b = p.V(k, p.alto * 0.62, floor(j) + 1), t = j - floor(j), q = a.clone().lerp(b, t); q.N = a.N; return q; };
  for (let j = 0; j <= n; j++) { const q = V((j / n) * p.M); if (ant) s += ant.distanceTo(q); ant = q; if (s < cada) continue; s = 0; if (altura(q.x, q.z) > q.y + 0.5) continue; f(q.x + q.N.x * alza, q.y + q.N.y * alza, q.z + q.N.z * alza, i++, q.N); }
}
/** Por la orilla de abajo del caparazón, la de los pétalos: de ahí cuelgan los banderines y las perlas. `de` y `a`, en grados: 0 a la derecha, 90 al frente, 180 a la izquierda. */
export function porElAla(cada, f, { de = -20, a = 200, salta = [] } = {}) {
  let s = cada * 0.5, ant = null, i = 0; for (const q of ALA_T) { if (q.a < de || q.a > a) continue; if (ant) { const d = hypot(q.x - ant.x, q.z - ant.z); s += d > 4 ? cada : d; } ant = q; if (s < cada) continue; s = 0; if (salta.some(([x, y]) => q.a > x && q.a < y)) continue; f(q.x, q.y, q.z, i++, q.a * (PI / 180)); }
}
/** Las placas encendidas, como vidrio con luz adentro: una lámina pegada a cada una. `U.uFiP`: [cuántas van, cuánta luz]. La que sigue entra poco a poco. */
export function placasDeLuz(lista, tonos, uCuantas) {
  const P = [], C = [], K = [], ix = [], q = new T.Color(); const R = [[0.95, 0.61], [0.9, 0.67], [0.72, 0.84], [0.45, 0.96], [0.2, 1], [0.01, 1]];
  lista.forEach((p, o) => { const base = P.length / 3; R.forEach(([k, h], l) => { for (let j = 0; j <= p.M; j++) { const v = p.V(k, h * p.alto + 0.10, j); P.push(v.x + v.N.x * 0.05, v.y + v.N.y * 0.05, v.z + v.N.z * 0.05); q.set(tonos[o % tonos.length]).toArray(C, C.length); K.push(o, k, j / p.M); } });
    for (let l = 0; l < R.length - 1; l++) for (let j = 0; j < p.M; j++) { const a = base + l * (p.M + 1) + j, b = a + p.M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('co', new T.Float32BufferAttribute(C, 3)); g.setAttribute('ka', new T.Float32BufferAttribute(K, 3)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, uCuantas },
    vertexShader: 'attribute vec3 co, ka; varying vec3 vC, vK, vMundo; void main(){ vC = co; vK = ka; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }',
    fragmentShader: `varying vec3 vC, vK, vMundo; uniform float uCuantas; ${NIEBLA} void main(){ float en = clamp(uCuantas - vK.x, 0., 1.), nueva = exp(-pow((uCuantas - vK.x - 1.2)*.9, 2.)); if (en < .004) discard;
      float r = vK.y, raya = .5 + .5*cos(vK.z*6.2832*6.), hilo = smoothstep(.90, .945, r), cen = smoothstep(.75, .0, r);
      vec3 c = mix(vC*.92, vec3(1.,.93,.70), cen*.42 + hilo*.85 + raya*.10*smoothstep(.1, .5, r)); c = mix(c, vC*.62, raya*.35*smoothstep(.95, .4, r)*(1. - cen)); c *= mix(1.10, 1.16, uNoche)*(1. + .22*nueva); float a = en*mix(.93, .92, uNoche)*mix(.90, 1., max(cen, hilo));
      gl_FragColor = vec4(conNiebla(c, vMundo), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); m.renderOrder = 3; m.frustumCulled = false; return m;
}
/** El sendero, de un metro a otro: `f(p, w, i, s)` con el centro, el ancho y los metros andados. */
export function porElSendero(cada, f, { de = 0, a = 1e9 } = {}) { let s = 0, u = cada, ant = null, i = 0; for (const q of camino) { if (ant) { const d = q.p.distanceTo(ant); s += d; u += d; } ant = q.p; if (s < de || s > a || u < cada) continue; u = 0; f(q.p, q.w, i++, s, q); } }

/** Dónde pisa algo junto al sendero. Sobre la aleta manda su piel, que va más alta que el terreno. */
export const pisa = (x, z, p, s) => (s > 63 && s < 114 ? max(altura(x, z), p.y - 0.17) : altura(x, z));

// ── Lo que se cuelga ──
/** Una cuerda que cuelga entre dos puntos: `f(x, y, z, i, t)` a cada paso. */
export function cuerda(m, a, b, cae, cada, f, { r = 0.03, c = MAR.soga, tramos = 14 } = {}) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)], L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(1, round(L / cada));
  if (m) m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), r, c, { n: 3, tramos, tapas: false }); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f(...en(t), i, t); }
}
/** Un papel picado: su orilla en ondas y los huecos del dibujo, que son de verdad. Cuelga de (x, y, z), a lo ancho de `dx, dz`. */
const DIBUJO = ['1110111 1101011 1011101 1101011 1110111', '1101011 1011101 1110111 1011101 1101011', '1111111 1010101 1101011 1010101 1111111'].map((s) => s.split(' '));
export function papelPicado(t, x, y, z, dx, dz, w, h, c, k = 0) {
  const D = DIBUJO[k % 3], NX = 7, NY = 5, P = [], ix = [], H = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX - 0.5, v = j / NY, on = j === NY ? 0.10 * (i % 2) : 0; P.push(x + dx * u * w, y - v * h + on * h, z + dz * u * w); H.push(v); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (D[j][i] === '1') { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  hoja(t, P, ix, c, H, [-dz, 0, dx]);
}
/** Un triángulo o cola de golondrina de tela. */
export function banderin(t, x, y, z, dx, dz, w, h, c, golondrina = false) { const p = (u, v) => [x + dx * u * w, y - v * h, z + dz * u * w], P = golondrina ? [...p(-0.5, 0), ...p(0.5, 0), ...p(0.5, 1), ...p(0, 0.74), ...p(-0.5, 1)] : [...p(-0.5, 0), ...p(0.5, 0), ...p(0, 1)]; hoja(t, P, golondrina ? [0, 3, 1, 1, 3, 2, 0, 4, 3] : [0, 2, 1], c, golondrina ? [0, 0, 1, 0.8, 1] : [0, 0, 1], [-dz, 0, dx]); }
/** Una hoja de tela escrita a mano en un Modelo de tela: posiciones, caras, color (o uno por vértice) y cuánto se mueve cada punto. */
export function hoja(t, P, ix, c, H, N) { const g = new T.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); if (N) g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: n }, () => N).flat(), 3)); else g.computeVertexNormals(); t.pon(g, c); const h = t.partes.at(-1).attributes.hueso.array; for (let i = 0; i < n; i++) h[i] = typeof H === 'number' ? H : H[i]; }
export const mallaDeTela = (t) => { const q = new T.Mesh(t.geometria(), tela()); q.castShadow = false; q.receiveShadow = true; return q; };

// ── Lo que se prende y lo que flota ──
/** Una velita en su concha: la concha es el plato, abierta hacia arriba. `s`, medio ancho. */
export function velaEnConcha(m, f, x, y, z, s = 0.3, c = [MAR.rosa2, MAR.cal], { ry = 0, alta = 1 } = {}) {
  m.en({ x, y, z, ry }, () => { for (const d of [false, true]) m.pon(...manta(2, 14, (i, j) => { const a = (j / 14) * ARO, r = [0.12, 0.66, 1][i] * s * (i > 1 ? 1 + 0.09 * cos(a * 7) : 1); return [sin(a) * r * 1.12, [0, 0.12, 0.38][i] * s, cos(a) * r, i === 2 ? c[1] : j % 2 ? c[0] : c[1]]; }, d)); m.cil(0.26 * s, 0.30 * s, 0.85 * s * alta + 0.16 * s, '#fff8e6', { y: 0.12 * s + 0.42 * s * alta, n: 7 }); });
  f.torno([[0, 0], [0.13 * s, 0.14 * s], [0.12 * s, 0.32 * s], [0, 0.72 * s]], '#ffd98a', { x, y: y + 0.24 * s + 0.85 * s * alta, z, n: 6 });
  return [x, y + 0.6 * s + 0.85 * s * alta, z];
}
/** Una boya redonda de red: su franja y su ojal. */
export const boya = (m, x, y, z, r, c, c2 = CREMA, n = 9) => m.esfera(r, (_x, yy) => (abs(yy) < r * 0.24 ? c2 : c), { x, y, z, n, m: 6 }).cil(r * 0.2, r * 0.2, r * 0.36, MAR.soga2, { x, y: y + r * 1.08, z, n: 5 });
/** Una flor de cinco o más pétalos, acostada en la normal que se le dé. Barata: dos caras por pétalo. */
export function flor(m, x, y, z, r, c, cen = ORO, { n = 6, rx = 0, ry = 0, copa = 0.35, doble = false, dos = true } = {}) {
  m.en({ x, y, z, rx, ry }, () => { for (let q = 0; q < (doble ? 2 : 1); q++) { const R = r * (q ? 0.62 : 1), h = q ? 0.12 * r : 0, P = [], ix = []; P.push(0, h, 0); for (let i = 0; i < n * 2; i++) { const a = ((i + q) / (n * 2)) * ARO, k = i % 2 ? 0.52 : 1; P.push(sin(a) * R * k, h + copa * R * (i % 2 ? 0.3 : 1), cos(a) * R * k); } for (let i = 0; i < n * 2; i++) ix.push(0, 1 + i, 1 + ((i + 1) % (n * 2)));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const nn = g.attributes.normal.array; for (let i = 0; i < nn.length; i += 3) { nn[i] *= 0.4; nn[i + 2] *= 0.4; nn[i + 1] = abs(nn[i + 1]) + 0.6; } const tn = (_a, yy) => (yy < h + 0.05 * R ? entreC(c, cen, 0.35) : c); m.pon(g, tn); if (dos) { const e = g.clone(), x = e.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; m.pon(e, tn); } } m.esfera(r * 0.2, cen, { y: r * 0.13, sy: 0.7, n: 6, m: 4 }); });
}
/** Flores sueltas, muchas: una sola llamada. `lista`: [x, y, z, normal, radio, color]. */
export function florecidas(lista, n = 6) {
  const m = new Modelo(); flor(m, 0, 0, 0, 1, '#ffffff', '#ffd35a', { n, copa: 0.4, dos: false }); const g = m.geometria(), im = new T.InstancedMesh(g, mate({ side: T.DoubleSide }), lista.length), Q = new T.Quaternion(), M = new T.Matrix4(), Y = new T.Vector3(0, 1, 0), C = new T.Color(), az = semilla(77);
  lista.forEach(([x, y, z, N, r, c], i) => { Q.setFromUnitVectors(Y, N).multiply(new T.Quaternion().setFromAxisAngle(Y, az() * 6)); im.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q, new T.Vector3(r, r, r))); im.setColorAt(i, C.set(c)); }); im.frustumCulled = false; im.receiveShadow = true; return im;
}
/** Las macetas de flores de la app (Mayo, Semana Santa, Difuntos), en su olla de concha: [x, z, radio, tonos…]. Mismos sitios y tamaños. */
export function floresEnConcha(donde) {
  const m = new Modelo(), az = semilla(51); for (const [x, z, r, ...t] of donde) m.en({ x, z, ry: az() * 0.6 - 0.3, s: r }, () => {
    m.pon(...manta(4, 20, (i, j) => { const a = (j / 20) * ARO, q = [0.26, 0.42, 0.54, 0.58, 0.44][i] * (1 + 0.06 * cos(a * 10)); return [sin(a) * q, [0, 0.22, 0.46, 0.6, 0.56][i], cos(a) * q, i === 3 ? CREMA : j % 2 ? '#e9b9a6' : CREMA]; }, true)); m.cil(0.44, 0.44, 0.03, '#6b4a34', { y: 0.55, n: 9 });
    for (let i = 0; i < 15; i++) { const a = i * 2.4, q = Math.sqrt(i / 15) * 0.66; flor(m, cos(a) * q, 0.98 - q * 0.5, sin(a) * q, 0.27, t[i % t.length], ORO, { rx: 0.35 + 0.8 * sin(a) * q, ry: 0, n: 7, doble: i % 2 === 0 }); } for (let i = 0; i < 9; i++) m.pon(new T.OctahedronGeometry(1, 0), i % 2 ? '#3f8a4c' : '#58a35e', { x: cos(i * 0.7) * 0.56, y: 0.62, z: sin(i * 0.7) * 0.56, sx: 0.27, sy: 0.05, sz: 0.11, ry: -i * 0.7, rz: 0.3 }); });
  return enCapa(arma(m));
}
/** Las velitas del suelo de la app, cada una en su concha. */
export function velitasEnConcha(donde) { const m = new Modelo(), f = new Modelo(), h = []; donde.forEach(([x, z], i) => { const [a, b, c] = velaEnConcha(m, f, x, 0.01, z, 0.34, [['#f9b7a6', '#c9a6ea', '#ffc08a'][i % 3], CREMA], { alta: 1 + (i % 3) * 0.3 }); h.push([a, b, c, 1.2]); }); const G = arma(m, null, f); G.add(halos(h, '#ffb04a', 0.6)); return enCapa(G); }
/** Las llamas de cerca y de lejos: los halos, de una vez. */
export const resplandor = (l, c = '#ffb04a', k = 0.6) => halos(l, c, k);
/** La normal del suelo en un punto. */
export const normalDe = (x, z, d = 0.6) => new T.Vector3(altura(x - d, z) - altura(x + d, z), 2 * d, altura(x, z - d) - altura(x, z + d)).normalize();
/** La punta de la aleta en alto, donde se amarra la cuerda de agosto. Si la aleta saluda, la cuerda va con ella (camp-tortuga.js: mueveTortuga). */
export const ALETA_ALZADA = [53.0, 37.6, 14.2];
export { altura, brillo, PLACAS_T, camino, halos, manta, MAR, mate, mezcla, Modelo, paso, semilla, T, tope, U, valva, NIEBLA };
