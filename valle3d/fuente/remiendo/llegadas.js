// (667) Lo que se enciende al llegar a cada campamento: el taller de la hebilla, la esfera de la palma y el dobladillo de la capucha. Sale solo de por dónde va «Tú»: no se guarda
// nada, y si el saldo baja se apaga como se prendió. Toma el lugar de ../llegadas.js.
import * as T from 'three';
import { ESFERA } from './campamentos.js';
import { ARO } from './canteria.js';
import { CX } from './forma.js';
import { HILADO } from './lumbres.js';
import { mate, RUIDO, U } from './materiales.js';
import { ANCLAS } from './rey.js';
import { PARADAS, rellanos } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { abs, cos, floor, max, min, PI, sign, sin } = Math;
/** Lo que tarda en encenderse uno, en segundos. */
const TARDA = 3.2, suave = (k) => paso(0, 1, k);
/** Hace cuánto llegó «Tú», en una foto que lo diga; si no, nulo. */
export let enFoto = null;
/** Acerca `uLlega` (el taller, la palma y la cumbre, de 0 a 1) a lo que toca con «Tú» a los `s` metros. `hace`, en una foto, hace cuántos segundos llegó; `deUna`, ya encendido. */
export function avanzaLlegadas(s, dt, { foto = false, hace, deUna = false } = {}) {
  const v = U.uLlega.value;
  enFoto = foto ? hace ?? null : null;
  ['x', 'y', 'z'].forEach((k, i) => {
    const va = Number(s >= PARADAS[i + 1] - 1), falta = va - v[k], ultimo = !(s >= PARADAS[i + 2] - 1);
    v[k] = foto && ultimo ? va * tope((hace ?? TARDA) / TARDA) : foto || deUna ? va : v[k] + sign(falta) * min(dt / TARDA, abs(falta));
  });
  for (const o of LUCES) o.visible = !o.userData.vista || o.userData.si(v);
}
/** En qué campamento está parado «Tú» (0, 1 o 2), o -1. */
export const campoDe = (s) => PARADAS.slice(1).findIndex((p) => s > p - 1.2 && s < p + 6);

/** De dónde sale el hilo que jala «Tú»: el carrete grande, colgado a la izquierda de la hebilla. */
const CARRETE = [CX - 4.15, 26.15, 7.7], ORO = '#e9b95a';
/** El hilo que jala «Tú»: cuánto ha salido, cuánto se ve y quién lo lleva. Lo mueve gestos-mundo.js. */
export const HILO = { dado: 0, k: 0, /** @type {any} */ quien: null, /** @type {any} */ malla: null };
const suelta = (/** @type {T.Mesh} */ o) => { o.layers.set(1); return o; };
/** Lo que solo se ve con su campamento encendido. Se pinta una vez aunque esté apagado, para que al llegar ya esté compilado; después, si no se ve, no se pide. */
const LUCES = /** @type {T.Mesh[]} */ ([]);
const aRatos = (/** @type {T.Mesh} */ o, si) => { const antes = o.onBeforeRender; o.userData.si = si; o.onBeforeRender = function (...a) { o.userData.vista = true; antes.apply(this, a); }; LUCES.push(o); return o; };

/** Un hilo que se cose solo: `cual`, la letra de `uLlega`; `mitad`, si sale del medio hacia los dos lados. */
function hiloQueLlega(pts, r, cual, { mitad = false, tramos = 90, desde = 0, hasta = 1 } = {}) {
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), tramos, r, 6);
  return aRatos(suelta(new T.Mesh(g, mate({}, {
    cabezaV: 'varying vec2 vPaso;', vertice: 'vPaso = uv;', cabeza: `varying vec2 vPaso; uniform vec3 uLlega; ${RUIDO}\n${HILADO}`,
    color: `float va = ${mitad ? 'abs(vPaso.x - .5)*2.' : 'vPaso.x'}, k = smoothstep(${desde.toFixed(2)}, ${hasta.toFixed(2)}, uLlega.${cual});
      if (va > k - .002 || k < .002) discard;
      float tw = smoothstep(.2, .8, .5 + .5*sin(vPaso.x*${(tramos * 2.4).toFixed(1)} + vPaso.y*6.283));
      vec3 hl = hilado(mix(vec3(.03,.50,.29), vec3(.20,1.,.60), tw), vPaso.x*3., vMundo.y); diffuseColor.rgb = hl;`,
    brillo: 'outgoingLight += hl*mix(.42, 1.3, uNoche) + vec3(.55,.75,.62)*exp(-pow((k - va)*22., 2.))*(1. - smoothstep(.96, 1., k));',
  }))), (v) => v[cual] > desde);
}
/** Un resplandor que se enciende al llegar: de día apenas, de noche manda. */
function lumbre(x, y, z, r, c, cual) {
  const o = new T.Mesh(new T.PlaneGeometry(2 * r, 2 * r), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uLlega: U.uLlega, uNoche: U.uNoche, uC: { value: new T.Color(c) } },
    vertexShader: 'varying vec2 vL; void main(){ vL = uv*2. - 1.; vec4 p = modelViewMatrix*vec4(0., 0., 0., 1.); p.xy += position.xy; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vL; uniform vec3 uLlega, uC; uniform float uNoche;
      void main(){ float d = max(0., 1. - length(vL)), l = uLlega.${cual}; gl_FragColor = vec4(uC*d*d*(l*mix(.16, .85, uNoche) + sin(3.1416*l)*.55), 1.); }`,
  }));
  o.position.set(x, y, z);
  o.renderOrder = 7;
  return aRatos(o, (v) => v[cual] > 0);
}

/** 100k. Antes: la cortina de retazos cerrada y el taller a oscuras. Al llegar: la cortina se enrolla, se enciende la luz y el hilo pasa por la hebilla. */
function taller(G) {
  const TELAS = ['#3d62b4', '#c4574a', '#e9a24a', '#2a8a60', '#7a55b0', '#5fb7d6', '#efe2c6', '#d4577f'], W = 4.5, H = 3.34, NX = 28, NY = 18, Y1 = 28.1, Z1 = 6.86;
  const pos = [], col = [], K = new T.Color(), P = (i, j) => [(i / NX - 0.5) * W, -j / NY, 0.09 * sin((i / NX) * 31) * (0.35 + (0.65 * j) / NY)];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1);
    K.set(TELAS[(floor(i / 7) * 3 + floor(j / 6) * 5 + 1) % 8]);
    if ((i % 7 === 3 && j % 6 === 2) || (i % 7 === 4 && j % 6 === 3)) K.lerp(new T.Color('#fbf1d8'), 0.4);
    for (const e of [a, c, b, b, c, d]) { pos.push(...e); col.push(K.r, K.g, K.b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const tela = new T.Mesh(g, mate({ side: T.DoubleSide })), ro = new Modelo();
  ro.cil(0.2, 0.2, W, '#c4574a', { rz: PI / 2, n: 12 });
  for (let i = 0; i < 7; i++) ro.cil(0.215, 0.215, W / 7 - 0.02, TELAS[(i * 3) % 8], { x: (i - 3) * (W / 7), rz: PI / 2, n: 12 });
  for (const l of [-1, 1]) ro.esfera(0.17, ORO, { x: (l * W) / 2, n: 8 });
  const rollo = new T.Mesh(ro.geometria(), mate());
  tela.position.set(CX, Y1, Z1);
  tela.scale.y = H;
  rollo.position.set(CX, Y1 - H, Z1);
  tela.onBeforeRender = () => {
    const k = suave(tope(U.uLlega.value.x * 1.7)), h = H * (1 - 0.93 * k);
    tela.scale.set(1, h, 1);
    tela.updateMatrixWorld();
    rollo.position.set(CX, Y1 - h - 0.05, Z1 + 0.05);
    rollo.rotation.x = -k * 15;
    rollo.scale.set(1, 0.7 + 0.75 * k, 0.7 + 0.75 * k);
    rollo.updateMatrixWorld();
  };
  // Las costuras de la cortina, de hilo claro, que suben con ella.
  const ms = new Modelo();
  for (let i = 1; i < 4; i++) for (let k = 0; k < 12; k++) ms.caja(0.05, 0.05, 0.03, '#fbf1d8', { x: (i / 4 - 0.5) * W, y: -(k + 0.5) / 12, z: 0.1 });
  for (let j = 1; j < 3; j++) for (let k = 0; k < 16; k++) ms.caja(0.17, 0.014, 0.03, '#fbf1d8', { x: ((k + 0.5) / 16 - 0.5) * W, y: -j / 3, z: 0.1 });
  tela.add(suelta(new T.Mesh(ms.geometria(), mate())));
  G.add(suelta(tela), suelta(rollo));
  // El carrete grande, en su soporte de oro. Gira mientras «Tú» jala.
  const ca = new Modelo(), so = new Modelo(), [x, y, z] = CARRETE;
  for (const l of [-1, 1]) ca.cil(0.78, 0.78, 0.2, ['#8a5a34', '#c98a5a'], { y: l * 0.72, n: 20 }).cil(0.5, 0.5, 0.05, ORO, { y: l * 0.84, n: 16 });
  ca.cil(0.58, 0.58, 1.3, '#1fae74', { n: 20 });
  for (let i = 0; i < 8; i++) ca.pon(new T.TorusGeometry(0.585, 0.035, 4, 22).rotateX(PI / 2), i % 2 ? '#148a5a' : '#5fe0a4', { y: -0.56 + i * 0.16 });
  ca.cil(0.1, 0.1, 2.2, ORO, { n: 8 });
  const car = new T.Mesh(ca.geometria(), mate({}, { cabeza: `uniform vec3 uLlega; ${RUIDO}`, brillo: 'outgoingLight += diffuseColor.rgb*smoothstep(.2, .5, diffuseColor.g - diffuseColor.r)*mix(.25, 1.1, uNoche)*uLlega.x;' }));
  car.position.set(x, y, z);
  car.onBeforeRender = () => { car.rotation.y = -HILO.dado * 1.7; car.updateMatrixWorld(); };
  car.castShadow = true;
  for (const l of [-1, 1]) so.tubo([[x, y + l * 1.08, z], [x + 0.1, y + l * 1.14, z - 0.8], [x + 0.4, y + l * 1.1, z - 1.8]], 0.11, ORO, { n: 6, tramos: 8 });
  G.add(suelta(car), suelta(new T.Mesh(so.geometria(), mate())));
  G.add(hiloQueLlega([[x + 0.5, 25.75, 8.1], [CX - 3.3, 25.5, 7.75], [CX - 2.5, 25.35, 7.35], [CX - 1.2, 25.0, 6.95], [CX, 24.98, 7.0], [CX + 1.4, 25.1, 7.0], [CX + 2.5, 25.45, 7.4], [CX + 3.4, 25.8, 7.7], [CX + 4.5, 26.4, 6.6], [31.7, 27.0, 5.62], [33.0, 26.5, 5.4], [33.9, 27.0, 4.85]], 0.12, 'x', { desde: 0.35 }), lumbre(CX, 26.4, 8.0, 5.2, '#ffb45c', 'x'));
}
/** El hilo del carrete a la mano de «Tú»: cuelga un poco y se tensa cuando jala. */
function hiloDeTu() {
  const N = 24, P = [], NO = [], I = [], [x, y, z] = CARRETE, mano = new T.Vector3();
  for (let i = 0; i <= N; i++) for (let j = 0; j < 6; j++) {
    const e = (j / 6) * ARO, a = i * 6 + j, b = i * 6 + ((j + 1) % 6);
    P.push(i / N, cos(e), sin(e));
    NO.push(0, cos(e), sin(e));
    if (i < N) I.push(a, a + 6, b, b, a + 6, b + 6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(NO, 3));
  g.setIndex(I);
  const o = suelta(new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: 'uniform vec4 uMano;', cabeza: `${RUIDO}\n${HILADO}`,
    vertice: `float tH = position.x; transformed = mix(vec3(${[x - 0.3, y + 0.1, z + 0.62].map((q) => q.toFixed(3)).join(', ')}), uMano.xyz, tH) + vec3(0., position.yz*.085*step(.001, uMano.w)) - vec3(0., .5*sin(3.1416*tH)*(1.15 - uMano.w), 0.);`,
    color: 'vec3 hl = hilado(vec3(.14,.92,.54), 0., vMundo.y); diffuseColor.rgb = hl;', brillo: 'outgoingLight += hl*mix(.42, 1.3, uNoche);',
  })));
  o.frustumCulled = false;
  // La mano se busca al pintar, cuando el oso ya está en su postura.
  o.onBeforeRender = () => { o.userData.vista = true; const q = HILO.quien; if (q) U.uMano.value.set(...q.huesos[11].getWorldPosition(mano).toArray(), q.obj.visible ? HILO.k : 0); };
  HILO.malla = o;
  return o;
}
/** 1M. La esfera se prende y da dos vueltas (campamentos.js), y un aro de luz sale de la palma. */
function palma(G) {
  const { x, y, z } = ESFERA, aro = new T.Mesh(new T.RingGeometry(0.86, 1, 64).rotateX(-PI / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uLlega: U.uLlega },
    vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uLlega; void main(){ gl_FragColor = vec4(vec3(.25,1.,.62)*sin(3.1416*uLlega.y)*.9, 1.); }',
  }));
  aro.position.set(52.4, 47.5, 7.4);
  aro.renderOrder = 7;
  aro.onBeforeRender = () => { const r = 1.4 + 5.2 * suave(U.uLlega.value.y); aro.scale.set(r, 1, r); aro.updateMatrixWorld(); };
  G.add(lumbre(x, y, z + 0.4, 4.4, '#58ffb0', 'y'), aRatos(aro, (v) => v.y > 0 && v.y < 1));
}
/** 10M. Antes: nieve sin huellas y el dobladillo de la capucha con su hilván. Al llegar: el hilo se amarra al botón y corre por todo el dobladillo, de lo alto hacia los dos lados; y quedan las huellas de «Tú». */
function cumbre(G) {
  const o = rellanos.cumbre, B = [o.x - 2.5, o.y + 0.56, o.z + 1.3], orilla = ANCLAS.ribete.filter((_, i) => i % 3 === 0), alto = orilla.reduce((m, p, i) => (p[1] > orilla[m][1] ? i : m), 0), n = min(alto, orilla.length - 1 - alto);
  // Que el medio del trazo quede en lo más alto de la capucha: se recorta el lado largo.
  const L = orilla.slice(alto - n, alto + n + 1).map(([x, y, z]) => [x + sign(x - CX) * 0.12, y + 0.18, z + 0.34]);
  if (L.length > 3) G.add(hiloQueLlega(L, 0.2, 'z', { mitad: true, tramos: 160, desde: 0.3 }));
  for (const b of [-1, 1]) G.add(hiloQueLlega([[B[0] - 0.42 * b, B[1] - 0.26, B[2] - 0.42], [B[0], B[1] + 0.06, B[2]], [B[0] + 0.42 * b, B[1] - 0.26, B[2] + 0.42]], 0.1, 'z', { tramos: 14, hasta: 0.4 }));
  G.add(lumbre(B[0], B[1] + 0.3, B[2] + 0.4, 2.6, '#5fffb4', 'z'));
  // Las huellas: del borde a su sitio, y una vueltecita hasta el botón.
  const pasos = Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = mezcla(-0.5, 3.9, t), r = 0.42 + 0.16 * sin(t * 6); return [o.x + sin(a) * 3.7 * r, o.z + cos(a) * 3.2 * r, a + PI / 2]; });
  const hu = suelta(new T.InstancedMesh(new T.CircleGeometry(1, 14).rotateX(-PI / 2), mate({ transparent: true, depthWrite: false, color: '#9db9d6', polygonOffset: true, polygonOffsetFactor: -2 }), pasos.length)), M = new T.Matrix4(), Q = new T.Quaternion(), EJE = new T.Vector3(0, 1, 0);
  let era = -1;
  hu.onBeforeRender = () => {
    const k = U.uLlega.value.z;
    if (era === k) return;
    era = k;
    pasos.forEach(([x, z, a], i) => { const e = max(1e-4, tope(k * 17 - i)), l = i % 2 ? 0.34 : -0.34; hu.setMatrixAt(i, M.compose(new T.Vector3(x + cos(a) * l, o.y + 0.2, z - sin(a) * l), Q.setFromAxisAngle(EJE, a), new T.Vector3(0.24 * e, 1, 0.38 * e))); });
    hu.instanceMatrix.needsUpdate = true;
  };
  hu.boundingSphere = new T.Sphere(new T.Vector3(o.x, o.y, o.z), 5);
  G.add(aRatos(hu, (v) => v.z > 0));
}
export function llegadas() { LUCES.length = 0; const G = new T.Group(); taller(G); palma(G); cumbre(G); G.add(hiloDeTu()); G.userData.suelta = () => { LUCES.length = 0; HILO.quien = HILO.malla = null; }; /* (812) al apagar el valle */ return G; }
