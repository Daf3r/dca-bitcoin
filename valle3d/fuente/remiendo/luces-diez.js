// (666) Las luces de los diez: los círculos, la rasgadura, el rayo, el relámpago, los destellos. Van en medidas de oso (100 = su altura), se arman una sola vez y luego solo cambian
// números: nada se vuelve a construir mientras se mueve. Cada una es un dibujo o dos. `userData.pon(…)` las lleva; con cero, no se dibujan.
import * as T from 'three';
import { mate } from './materiales.js';
import { tope } from './util.js';

const { PI, cos, sin } = Math, SUMA = T.AdditiveBlending;
const FRAG = 'varying vec4 vC; uniform float uK; void main(){ if (vC.a*uK < .004) discard; gl_FragColor = vec4(vC.rgb, vC.a*uK);\n#include <colorspace_fragment>\n}';
/** Sale de los osos hacia la cámara y se suma: no tapa nada ni hace sombra. */
const luminosa = (vertexShader, uniforms = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: SUMA, side: T.DoubleSide, forceSinglePass: true, uniforms: { uK: { value: 1 }, ...uniforms }, vertexShader, fragmentShader: FRAG });
const arriba = (m, orden = 22) => { m.renderOrder = orden; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; return m; };
/** Junta muchas piezas en una, cada una con su color, su fuerza y dos números más que lee el sombreador. */
function junta() {
  const P = [], C = [], D = [], I = [], c = new T.Color();
  return {
    mete(q, color, fuerza, d = [0, 0]) {
      const p = q.attributes.position, n = P.length / 3; c.set(color);
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.r, c.g, c.b, fuerza); D.push(...(typeof d === 'function' ? d(i) : d)); }
      for (let i = 0; i < q.index.count; i++) I.push(n + q.index.getX(i));
      q.dispose();
    },
    geometria() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 4)); g.setAttribute('aD', new T.Float32BufferAttribute(D, 2)); g.setIndex(I); return g; },
  };
}
const tubo = (l, w, n = 2) => new T.TubeGeometry(new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0), l.length * n, w, 5);

/** Los círculos de luz: dos vueltas, un cuadrado doble, sus marcas y sus chispas. Miran a +z. De lejos se queda en el aro y un cuadrado, que con todo parece una dona. `pon(giro, fuerza)`. */
export function aros(r = 21) {
  const j = junta(), FINO = 10; // en aD: a qué paso gira, y si es chispa (su fase) o detalle fino (más FINO)
  for (const [R, w, f] of [[r, 0.7, 0], [r * 0.84, 0.4, FINO], [r * 0.4, 0.5, FINO]]) { j.mete(new T.TorusGeometry(R, w * 2.6, 5, 56), '#ff7a12', 0.35, [0, f]); j.mete(new T.TorusGeometry(R, w, 5, 56), '#ffdf9a', 1, [0, f]); }
  for (const [a0, f] of [[0, 0], [PI / 4, FINO]]) for (let i = 0; i < 4; i++) { const e = [i, i + 1].map((k) => [cos(a0 + (k * PI) / 2) * r * 0.84, sin(a0 + (k * PI) / 2) * r * 0.84, 0]); j.mete(tubo(e, 0.95, 1), '#ff7a12', 0.35, [1, f]); j.mete(tubo(e, 0.36, 1), '#ffdf9a', 1, [1, f]); }
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, b = i % 5 ? 0.9 : 0.86; j.mete(tubo([[cos(a) * r * b, sin(a) * r * b, 0], [cos(a) * r * 0.96, sin(a) * r * 0.96, 0]], 0.42, 1), '#ffc766', 1, [-1.4, FINO]); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = new T.SphereGeometry(0.9, 5, 4); q.translate(cos(a) * r * 1.02, sin(a) * r * 1.02, sin(i * 5) * 3); j.mete(q, '#ffb040', 1, [3, 1 + ((i * 0.37) % 1)]); }
  const m = arriba(new T.Mesh(j.geometria(), luminosa(`attribute vec4 aC; attribute vec2 aD; uniform float uN; uniform float uFino; varying vec4 vC;
    void main(){ vec3 p = position; vC = aC; float a = aD.x*uN, c = cos(a), s = sin(a); p.xy = mat2(c, s, -s, c)*p.xy;
      if (aD.y > 9.) vC.a *= uFino; else if (aD.y > .5) { float f = fract(aD.y + uN); p.xy *= 1. + .2*f; vC.a *= (1. - f)*uFino; }
      gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, { uN: { value: 0 }, uFino: { value: 1 } }))), v = new T.Vector3();
  m.onBeforeRender = (R, _e, cam) => { const d = v.setFromMatrixPosition(m.matrixWorld).distanceTo(cam.position), px = (r * m.matrixWorld.getMaxScaleOnAxis() * cam.projectionMatrix.elements[5] * R.domElement.height) / (2 * d); m.material.uniforms.uFino.value = tope((px - 14) / 14); m.material.uniformsNeedUpdate = true; };
  m.userData.pon = (n, k) => { m.visible = k > 0.01; m.material.uniforms.uN.value = n; m.material.uniforms.uK.value = Math.min(1, k); m.scale.setScalar(Math.max(0.001, k)); };
  return m;
}

/** Una rasgadura del mundo, de pie, que se cose de abajo hacia arriba. Mira a +z. `pon(hecho, ancho, luz)`: cuánto lleva cosido, cuánto está abierta y cuánto brilla: así se abre y, ya cosida, se borra. */
export function rasgadura(alto = 130) {
  const g = new T.Group(), N = 60, X0 = (y) => 5 * sin(y * 0.09) + 2.4 * sin(y * 0.23 + 1);
  const FORMA = `uniform float uHecho; uniform float uAncho; const float ALTO = ${alto.toFixed(1)};
    float x0(float y){ return 5.*sin(y*.09) + 2.4*sin(y*.23 + 1.); }
    float abre(float u){ return (u < uHecho ? .25 : 1.)*9.*sin(3.14159*min(1., u*.96 + .02))*clamp((u - uHecho)*5., .03, 1.)*(1. + .35*sin(u*31.))*uAncho; }`, uHecho = { value: 0 }, uAncho = { value: 1 };
  // Lo de adentro: otro cielo, con sus estrellas.
  const P = [], I = []; for (let i = 0; i <= N; i++) { P.push(-1, i / N, 0, 1, i / N, 0); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I);
  const fondo = arriba(new T.Mesh(q, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uHecho, uAncho }, vertexShader: `${FORMA} varying vec2 p; void main(){ float y = position.y*ALTO; p = vec2(x0(y) + position.x*abre(position.y), y); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 0., 1.); }`,
    fragmentShader: 'varying vec2 p; float h(vec2 q){ return fract(sin(dot(q, vec2(12.9,78.2)))*43758.5); } void main(){ vec3 c = mix(vec3(.10,.03,.26), vec3(.42,.12,.62), .5+.5*sin(p.y*.11+p.x*.2)); vec2 g = floor(p*1.1); c += vec3(1.,.9,1.)*step(.965, h(g))*(1.-length(fract(p*1.1)-.5)*1.6); gl_FragColor = vec4(c,1.); }' })), 0);
  // Las dos orillas encendidas (aD: de qué lado, y −1) y las trece puntadas (aD: 0, y a qué altura va cada una).
  const j = junta();
  for (const l of [-1, 1]) for (const [w, c, f] of [[1.5, '#b04cff', 0.4], [0.5, '#f0c8ff', 0.95]]) {
    const V = [], K = [];
    for (let i = 0; i <= N; i++) for (let k = 0; k < 5; k++) { const a = (k / 5) * 2 * PI; V.push(cos(a) * w, i / N, sin(a) * w + 0.5); if (i) { const b = i * 5 + k, d = i * 5 + ((k + 1) % 5); K.push(b - 5, d - 5, b, d - 5, d, b); } }
    const t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute(V, 3)); t.setIndex(K); j.mete(t, c, f, [l, -1]);
  }
  for (let i = 0; i < 13; i++) { const u = (i + 0.7) / 13, y = u * alto, x = X0(y), p = [[x - 5, y - 1.6, 0.8], [x, y, 2.4], [x + 5, y + 1.6, 0.8]]; j.mete(tubo(p, 1.7), '#ff8a1c', 0.4, [0, u]); j.mete(tubo(p, 0.62), '#ffe6ae', 1, [0, u]); }
  const luces = arriba(new T.Mesh(j.geometria(), luminosa(`${FORMA} attribute vec4 aC; attribute vec2 aD; varying vec4 vC;
    void main(){ vC = aC; vec3 p = position; if (aD.y < 0.) { float u = p.y; p.y = u*ALTO; p.x += x0(p.y) + aD.x*abre(u); } else vC.a *= step(aD.y, uHecho); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, { uHecho, uAncho })));
  g.add(fondo, luces);
  g.userData.pon = (hecho, ancho, luz) => { g.visible = ancho > 0.01 && luz > 0.01; uHecho.value = hecho; uAncho.value = ancho; luces.material.uniforms.uK.value = luz; fondo.visible = hecho < 0.985; g.scale.set(1, 0.25 + 0.75 * tope(ancho), 1); };
  return g;
}
/** Por dónde va la rasgadura a esa altura, en sus medidas: ahí cae la puntada. */
export const porDonde = (y) => 5 * sin(y * 0.09) + 2.4 * sin(y * 0.23 + 1);

const directa = 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
/** La mirada del visor: va por +z, del visor a lo que alumbra. `pon(largo, ancho, fuerza)`. Tapa un poco lo de atrás: si solo se sumara, de tarde no se vería. */
export function rayo() {
  const g = new T.Group(), capas = [[0.66, 0.4, '#ff1a10', 0.3], [0.52, 0.26, '#ff1408', 0.85], [0.24, 0.1, '#ffd9cc', 0.9]].map(([a, b, c, o]) => {
    const q = new T.CylinderGeometry(b, a, 1, 18, 1, true); q.rotateX(PI / 2); q.translate(0, 0, 0.5);
    const m = arriba(new T.Mesh(q, new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide, forceSinglePass: true }))); g.add(m); return [m, o];
  });
  g.userData.pon = (largo, w, k) => { g.visible = k > 0.01; g.scale.set(w, w * 0.24, largo); for (const [m, o] of capas) m.material.opacity = Math.min(1, o * k); };
  return g;
}
let RESPLANDOR = null;
/** Un resplandor redondo que mira a la cámara: `pon(radio, fuerza)`. Todos usan el mismo dibujo. */
export function destello(c = '#ff5a2c', r = 40, k = 1) {
  if (!RESPLANDOR) {
    const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = l.height = 128;
    const d = x.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.18, 'rgba(255,255,255,.62)'); d.addColorStop(0.5, 'rgba(255,255,255,.16)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = d; x.fillRect(0, 0, 128, 128); RESPLANDOR = new T.CanvasTexture(l);
  }
  const s = new T.Sprite(new T.SpriteMaterial({ map: RESPLANDOR, color: c, transparent: true, blending: SUMA, depthWrite: false, fog: false, toneMapped: false }));
  s.renderOrder = 23;
  s.userData.pon = (radio, f) => { s.visible = f > 0.01 && radio > 0.05; s.scale.setScalar(2 * Math.max(0.01, radio)); s.material.opacity = Math.min(1, f); };
  s.userData.pon(r, k);
  return s;
}
/** El relámpago: baja quebrado hasta el origen, con dos ramas. `n`, cuál de sus formas; `pon(fuerza)`. */
export function relampago(n = 0, alto = 760) {
  const j = junta(), z = (i) => (sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453) % 1, quiebra = (a, b, q, e) => Array.from({ length: q + 1 }, (_, i) => { const u = i / q, f = i && i < q ? e : 0; return new T.Vector3(a[0] + (b[0] - a[0]) * u + z(i * 3 + q) * f, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + z(i * 5 + q) * f * 0.4); });
  const o = new T.Object3D(), Y = new T.Vector3(0, 1, 0);
  const tira = (l, r, c, f) => l.slice(1).forEach((b, i) => { const a = l[i], q = new T.CylinderGeometry(r * (1 - (0.6 * i) / l.length), r * (1 - (0.6 * (i + 1)) / l.length), a.distanceTo(b) + r * 0.6, 7, 1, true); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(Y, a.clone().sub(b).normalize()); o.updateMatrix(); j.mete(q.applyMatrix4(o.matrix), c, f); });
  const T0 = quiebra([alto * 0.16, alto, -alto * 0.1], [0, 0, 0], 17, alto * 0.04), R1 = quiebra(T0[4].toArray(), [T0[4].x - alto * 0.2, T0[4].y - alto * 0.24, T0[4].z], 5, alto * 0.03), R2 = quiebra(T0[7].toArray(), [T0[7].x + alto * 0.13, T0[7].y - alto * 0.15, T0[7].z], 4, alto * 0.02);
  for (const [l, r] of [[T0, 3], [R1, 1.7], [R2, 1.4]]) { tira(l, r * 2.6, '#3f7dff', 0.22); tira(l, r * 1.5, '#7fb8ff', 0.5); tira(l, r * 0.8, '#ffffff', 1); }
  const m = arriba(new T.Mesh(j.geometria(), luminosa(directa)));
  m.userData.pon = (k) => { m.visible = k > 0.01; m.material.uniforms.uK.value = Math.min(1, k); };
  return m;
}
/** La hebra de luz con que se cose: va por +z, del origen a la puntada, y cuelga un poco. `pon(largo, fuerza)`. */
export function hebra() {
  const j = junta(), l = Array.from({ length: 9 }, (_, i) => [0, -7 * sin((PI * i) / 8), (100 * i) / 8]); j.mete(tubo(l, 1.6), '#ff8a1c', 0.35); j.mete(tubo(l, 0.5), '#fff0c4', 1);
  const m = arriba(new T.Mesh(j.geometria(), luminosa(directa)));
  m.userData.pon = (largo, k) => { m.visible = k > 0.01; m.scale.set(1, 1, largo / 100); m.material.uniforms.uK.value = Math.min(1, k); };
  return m;
}
/** El fuego de las botas y de las palmas: baja desde el origen. `pon(largo, fuerza)`. */
export function llama(r = 6) {
  const j = junta();
  for (const [a, h, c, o] of [[1, 1, '#3aa0ff', 0.45], [0.72, 0.72, '#8fdcff', 0.6], [0.45, 0.45, '#ffffff', 0.9]]) j.mete(new T.LatheGeometry([[0.01, -h], [a * 0.3, -h * 0.72], [a * 0.75, -h * 0.34], [a, -h * 0.1], [a * 0.86, 0]].map(([x, y]) => new T.Vector2(x * r, y * 24)), 12), c, o);
  const m = arriba(new T.Mesh(j.geometria(), luminosa(directa)));
  m.userData.pon = (largo, k) => { m.visible = k > 0.02; m.scale.set(1, Math.max(0.01, largo / 24), 1); m.material.uniforms.uK.value = Math.min(1, k); };
  return m;
}
/** Las hojas recién cortadas: suben un poco, se mecen y caen. `pon(s, fuerza)`: en qué segundo va; `fuerza`, cuántas se ven (0, ninguna). */
export function hojas(n = 14, r = 34) {
  const q = new T.SphereGeometry(1, 7, 5); q.scale(3, 0.6, 1.8);
  const m = new T.InstancedMesh(q, mate({ vertexColors: false, color: '#ffffff' }), n), o = new T.Object3D(), C = ['#4f9a45', '#7cb552', '#3c8240'].map((c) => new T.Color(c));
  for (let i = 0; i < n; i++) m.setColorAt(i, C[i % 3]);
  m.frustumCulled = false;
  m.userData.pon = (s, k) => {
    m.visible = k > 0.02;
    for (let i = 0; i < n; i++) { const a = i * 2.39 + 0.5, u = (i * 0.37 + s * 0.6) % 1, w = r * (0.35 + 0.65 * u); o.position.set(cos(a) * w, 26 * sin(PI * Math.min(1, u * 1.1)) - 44 * u * u, sin(a) * w * 0.7); o.rotation.set(i, 0, a + s * 3 + i); o.scale.setScalar(Math.max(0.001, k * Math.min(1, 6 * u, 7 * (1 - u)))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
/** Con «esenciales» y con «ninguno» no hay luces ni destellos: los gestos se quedan. */
export const brilla = () => !/esenciales|ninguno/.test(globalThis.document?.documentElement?.dataset?.efectos ?? '');
