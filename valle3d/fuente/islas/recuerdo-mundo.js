// (904) En las islas, lo que sube por el camino en un recuerdo es un barquito de papel hecho de luz: se mece como en el agua y va dejando su estela, que se abre hacia los lados y se queda encendida. Toma el lugar de
// ../recuerdo-mundo.js.
import * as T from 'three';
import { brasa, deLejos } from './brasa.js';
import { enLargo, largos } from './terreno.js';

const { floor, max, min, sin } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Acostado sobre el camino en el metro `s`, mirando hacia arriba. */
const f = new T.Vector3(), r = new T.Vector3(), n = new T.Vector3(), arriba = new T.Vector3(0, 1, 0), m4 = new T.Matrix4();
function tendido(/** @type {number} */ s, /** @type {number} */ talla, /** @type {number} */ L, sobre = 0.2) {
  const a = enLargo(max(0, s - 0.8)).p, b = enLargo(min(L, s + 0.8)).p, p = a.clone().lerp(b, 0.5);
  f.subVectors(b, a).normalize(); r.crossVectors(f, arriba).normalize(); n.crossVectors(r, f);
  return m4.makeBasis(r.clone().multiplyScalar(talla), f.clone().multiplyScalar(talla), n).setPosition(p.addScaledVector(n, sobre));
}
export function sube(/** @type {any} */ v) {
  const G = new T.Group(), L = largos.at(-1), CADA = 1.3, N = floor(L / CADA), chispas = brasa(v), u = { uHasta: { value: 0 }, uQueda: { value: 0 }, uT: { value: 0 }, uGordo: { value: 1 } }, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), M = new Float32Array(N * 16), dato = new Float32Array(N);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  for (let i = 0; i < N; i++) { const s = (i + 0.7) * CADA; tendido(s, 3, L).toArray(M, i * 16); dato[i] = s; }
  g.setAttribute('dato', new T.InstancedBufferAttribute(dato, 1));
  g.instanceCount = N;
  const ib = new T.InstancedInterleavedBuffer(M, 16);
  for (let i = 0; i < 4; i++) g.setAttribute(`m${i}`, new T.InterleavedBufferAttribute(ib, 4, i * 4)); // un `mat4` por copia, en cuatro columnas
  const luz = (/** @type {any} */ mas) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, ...mas });
  // La estela: una onda por paso, con la punta hacia adelante. Recién hecha es angosta y blanca; después se abre y toma el lila de los cristales.
  const estela = new T.Mesh(g, luz({
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 m0, m1, m2, m3; attribute float dato; uniform float uHasta, uQueda, uT, uGordo; varying vec2 vP; varying float vA, vN, vS;
      void main(){ float d = uHasta - dato, nace = smoothstep(.4, 2.2, d); vN = exp(-max(d, 0.)*.15); vS = dato; vP = position.xy*2.; vA = nace*uQueda*(.78 + .22*sin(uT*1.6 - dato*.5)); float k = mix(1., uGordo, .75)*mix(1.12, .62, vN);
        gl_Position = projectionMatrix*viewMatrix*mat4(m0, m1, m2, m3)*vec4(position.x*k, position.y, 0., 1.); }`,
    fragmentShader: `varying vec2 vP; varying float vA, vN, vS;
      void main(){ vec2 p = vec2(abs(vP.x), vP.y); float y = p.y - .42 + .95*p.x*p.x + .05*sin(p.x*9. + vS*2.3), fina = mix(.13, .07, p.x), d = abs(y)/fina, borde = 1. - smoothstep(.74, .98, p.x), corta = smoothstep(.02, .12, p.x);
        float pinta = (1. - smoothstep(.75, 1.15, d))*borde*corta, halo = exp(-max(d - .8, 0.)*.75)*.45*borde;
        float gota = 1. - smoothstep(.055, .085, length(p - vec2(.36 + .3*fract(vS*.37), -.36))); // y su espuma
        pinta = max(pinta, gota*.8);
        vec3 c = mix(vec3(.62, .52, 1.12), vec3(.92, .96, 1.3), smoothstep(1., .1, d)); c = mix(c, vec3(1.35, 1.42, 1.5), min(vN*1.25, 1.)*.8);
        gl_FragColor = vec4(mix(vec3(.60, .56, 1.2), c, pinta), max(pinta*.94, halo)*vA); ${FIN} }`,
  }));
  // El barquito, siempre de frente a quien mira: el casco doblado, la vela de papel con su doblez y el banderín.
  const barco = new T.Mesh(new T.PlaneGeometry(1, 1), luz({
    vertexShader: `varying vec2 vP; uniform float uTalla, uT; void main(){ vP = position.xy*2.; float a = .11*sin(uT*2.1); vec2 q = position.xy + vec2(0., .5); q = vec2(q.x*cos(a) - q.y*sin(a), q.x*sin(a) + q.y*cos(a)) - vec2(0., .5 - .02*sin(uT*4.2));
        vec4 c = modelViewMatrix*vec4(0., 0., 0., 1.); c.xy += q*uTalla; gl_Position = projectionMatrix*c; }`,
    fragmentShader: `varying vec2 vP; uniform float uT, uBrilla;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, c = b - a; return length(q - c*clamp(dot(q, c)/dot(c, c), 0., 1.)); }
      float tri(vec2 p, vec2 a, vec2 b, vec2 c){ vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c; vec2 q0 = v0 - e0*clamp(dot(v0, e0)/dot(e0, e0), 0., 1.), q1 = v1 - e1*clamp(dot(v1, e1)/dot(e1, e1), 0., 1.), q2 = v2 - e2*clamp(dot(v2, e2)/dot(e2, e2), 0., 1.);
        float s = sign(e0.x*e2.y - e0.y*e2.x); vec2 d = min(min(vec2(dot(q0, q0), s*(v0.x*e0.y - v0.y*e0.x)), vec2(dot(q1, q1), s*(v1.x*e1.y - v1.y*e1.x))), vec2(dot(q2, q2), s*(v2.x*e2.y - v2.y*e2.x))); return -sqrt(d.x)*sign(d.y); }
      void main(){ vec2 p = vP; float x = abs(p.x);
        float casco = max(max(p.y + .02 - .20*x*x*1.6, -(p.y + .52)), (x - .80 - (p.y + .02)*.62)*.85), vela = tri(p, vec2(-.40, -.06), vec2(.40, -.06), vec2(0., .70));
        float d = min(casco, vela), pinta = 1. - smoothstep(-.012, .012, d), halo = exp(-max(d, 0.)*7.)*.6;
        float dobla = min(seg(p, vec2(0., -.10), vec2(0., .70)), min(seg(p, vec2(-.78, .10), vec2(-.10, -.50)), seg(p, vec2(.78, .10), vec2(.10, -.50))));
        float cara = casco < 0. ? (p.x < 0. ? .88 : 1.) : (p.x < 0. ? 1.02 : .82);
        vec3 c = vec3(1.18, 1.14, 1.36)*cara; c = mix(c, vec3(.58, .50, 1.05), (1. - smoothstep(.008, .026, dobla))*.75); c = mix(c, vec3(.62, .54, 1.2), smoothstep(-.045, -.012, d)*.7);
        gl_FragColor = vec4(mix(vec3(.72, .66, 1.3), c, pinta), max(pinta, halo)*uBrilla*(1. - smoothstep(.86, 1., max(x, abs(p.y))))); ${FIN} }`,
    uniforms: { ...u, uBrilla: { value: 0 }, uTalla: { value: 1 } },
  }));
  for (const [o, orden] of /** @type {const} */ ([[estela, 20], [barco, 22]])) { o.frustumCulled = o.visible = false; o.renderOrder = orden; o.layers.set(1); }
  const mide = deLejos(barco, 2.4);
  G.add(estela, chispas, barco);
  return Object.assign(G, {
    /** `queda`: cuánto alumbra la estela ya dejada, aunque el barquito se haya ido. `sobre`: cuánto se alza para pasar por encima de quien esté en el camino. */
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0, sobre = (/** @type {number} */ _m) => 0) {
      chispas.pon(s - 1.4, brilla * 0.7, t, queda, sobre);
      const p = enLargo(max(0, s)).p, k = mide(p);
      barco.visible = brilla > 0.002;
      barco.position.copy(p).setY(p.y + 0.15 + 1.5 * k + 0.12 * sin(t * 2.7) + sobre(s));
      barco.material.uniforms.uTalla.value = 3.3 * k;
      barco.material.uniforms.uBrilla.value = min(1, brilla);
      estela.visible = queda > 0.002;
      u.uHasta.value = s; u.uGordo.value = k; u.uQueda.value = queda; u.uT.value = t;
    },
    destruye() { chispas.destruye(); G.removeFromParent(); g.dispose(); estela.material.dispose(); barco.geometry.dispose(); barco.material.dispose(); },
  });
}
