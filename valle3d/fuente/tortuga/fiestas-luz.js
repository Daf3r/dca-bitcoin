// (837) La meta y el Año Nuevo: el caparazón se enciende placa por placa. En la meta, de abajo hacia arriba, y sigue el arrecife, franja por franja, hasta la cumbre (mundo.js: `SUELO.brillo`); en Año Nuevo, doce placas, una por campanada.
import { NIEBLA, RUIDO, U } from './materiales.js';
import { paso, placas, porElAla, porElFilo, T, tope } from './fiestas-util.js';
import { PLACAS_T } from './tortuga.js';

const { abs, floor } = Math;
/** Las placas encendidas, como vidrio con luz adentro: una lámina pegada a cada una. `u.uCuantas`, cuántas van; la que sigue entra poco a poco. `u.uFuerza`, cuánto se ven. */
function placasDeLuz(lista, tonos, u) {
  const P = [], C = [], K = [], ix = [], q = new T.Color(), R = [[0.95, 0.61], [0.9, 0.67], [0.72, 0.84], [0.45, 0.96], [0.2, 1], [0.01, 1]], g = new T.BufferGeometry();
  lista.forEach((p, o) => {
    const base = P.length / 3;
    R.forEach(([k, h]) => { for (let j = 0; j <= p.M; j++) { const v = p.V(k, h * p.alto + 0.1, j); P.push(v.x + v.N.x * 0.05, v.y + v.N.y * 0.05, v.z + v.N.z * 0.05); q.set(tonos[o % tonos.length]).toArray(C, C.length); K.push(o, k, j / p.M); } });
    for (let l = 0; l < R.length - 1; l++) for (let j = 0; j < p.M; j++) { const a = base + l * (p.M + 1) + j, b = a + p.M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  });
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('co', new T.Float32BufferAttribute(C, 3));
  g.setAttribute('ka', new T.Float32BufferAttribute(K, 3));
  g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, ...u },
    vertexShader: 'attribute vec3 co, ka; varying vec3 vC, vK, vMundo; void main(){ vC = co; vK = ka; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }',
    fragmentShader: `varying vec3 vC, vK, vMundo; uniform float uCuantas, uFuerza; ${RUIDO}${NIEBLA} void main(){
      float en = clamp(uCuantas - vK.x, 0., 1.)*uFuerza, nueva = exp(-pow((uCuantas - vK.x - 1.2)*.9, 2.)); if (en < .004) discard;
      // Carey a trasluz: ámbar con manchas de café tostado que nacen en el centro y se abren, y los anillos con que creció. De día se le suma a la placa de verdad y se le sigue viendo la veta.
      float r = vK.y, an = vK.z*6.2832, hilo = smoothstep(.90, .945, r), cen = smoothstep(.62, .0, r), anillo = .5 + .5*cos(r*r*34.);
      vec2 di = vec2(cos(an), sin(an)); float ve = ruido(di*3.1 + vK.x*7.3 + r*.9)*.62 + ruido(di*8.5 + vK.x*3.1 - r*1.7)*.38, tosta = smoothstep(.40, .56, ve)*smoothstep(.12, .46, r)*(1. - hilo);
      vec3 c = mix(vC, vec3(1., .93, .70), cen*.40 + hilo*.8); c = mix(c, vC*vec3(.30, .11, .04), tosta*.88); c *= 1. - .14*anillo*(1. - hilo);
      c *= mix(1.10, 1.18, uNoche)*(1. + .22*nueva); float tapa = en*mix(.30, .84, uNoche), da = en*mix(.36, .88, uNoche); gl_FragColor = vec4(conNiebla(c, vMundo)*da, tapa);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.renderOrder = 3;
  m.frustumCulled = false;
  return m;
}
/** Una meta cruzada: 9 segundos el caparazón y 5 el arrecife. Sale con la entrada de la fiesta y se va al revés. */
export function meta(_m, lu, x) {
  const L = placas(-2), u = { uCuantas: { value: 0 }, uFuerza: { value: 1 } };
  L.forEach((p) => porElFilo(p, 1.9, (a, b, c) => lu.push([a, b, c, 0.24, '#fff0c0', 4.4])));
  x.mas = [placasDeLuz(L, ['#ffb52e', '#ff9a3c', '#ffc94d'], u)];
  x.tarda = 14;
  x.pasa = (k) => { u.uCuantas.value = tope(k / 0.62) * (L.length + 1.2); U.uGala.value = tope((k - 0.6) / 0.4); };
}
/** Las doce de la campanada, de la primera a la última: suben de izquierda a derecha, hilera por hilera. */
const lasDoce = () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 16].map((i) => PLACAS_T[i]).filter(Boolean).sort((a, b) => (abs(a.c.y - b.c.y) > 5 ? a.c.y - b.c.y : a.c.x - b.c.x));
/** Tres segundos por campanada (fin-de-ano.js: GOLPE). Después, las doce encendidas: esa madrugada y toda la noche del 1. */
export function anoNuevo(_m, lu, x) {
  const L = lasDoce(), TON = ['#ffc12e', '#23b8ab', '#ff6f5c', '#ffd98a', '#8f6be0', '#ffb02e'], u = { uCuantas: { value: 0 }, uFuerza: { value: 1 } };
  L.forEach((p, k) => porElFilo(p, 1.45, (a, b, c, i) => lu.push([a, b, c, i % 3 ? 0.24 : 0.32, i % 3 ? '#fff0c0' : TON[k % 6], 4.6])));
  porElAla(1.7, (a, b, c, i) => lu.push([a, b - 0.4, c, 0.32, TON[i % 6], 4.4]));
  x.mas = [placasDeLuz(L, TON, u)];
  let entra = 1;
  x.pasa = (k) => { entra = k; };
  x.mueve = (_t, doce) => {
    const n = doce / 3;
    u.uCuantas.value = doce < 0 ? 0 : n < 12 ? floor(n) + paso(0, 0.25, n % 1) : L.length + 1.2;
    u.uFuerza.value = entra * (doce >= 0 && doce < 7200 ? 1 : U.uFaroles.value);
  };
}
