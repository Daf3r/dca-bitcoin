// Cuando deja de llover: el suelo suelta su vapor y los zanates vuelven al pueblo de uno en uno. Si llueve otra vez, se van igual.
import * as T from 'three';
import { animal } from './animales.js';
import { U } from './materiales.js';
import { AL_SECARSE } from './posaderos.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, semilla, tope } from './util.js';

const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Jirones de vapor que suben de la plaza y se deshacen a la altura de los tejados. `cuanto`, de 0 a 1. */
export function vapor(cuanto) {
  const n = 46, az = semilla(88), g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), en = [], k = [];
  for (let i = 0; i < n; i++) {
    // La mayoría sale de la plaza; unos pocos, del prado de delante.
    en.push(mezcla(-57, -17, (i + az()) / n), i % 6 ? PISO : 0.2, i % 6 ? 98.5 + az() * 15 : 115 + az() * 5);
    k.push(az(), az(), az());
  }
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(en), 3));
  g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k), 3));
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uCuanto: cuanto },
    vertexShader: `attribute vec3 en, k; uniform float uTiempo, uCuanto; varying vec2 vP; varying float vA, vF; void main(){
      float dura = 8. + k.x*5., t = uTiempo/dura + k.y*7., u = fract(t), v = floor(t); vP = position.xy*2.; vF = k.z*20. + v;
      vec3 p = en + vec3(sin(v*12.9 + k.x*40.)*1.6 + sin(uTiempo*.5 + k.z*6.)*.5*u, .2 + u*(2.6 + k.z*1.6), cos(v*7.7 + k.y*40.)*1.1);
      vA = uCuanto*smoothstep(0., .28, u)*smoothstep(1., .45, u)*(.55 + .45*k.z);
      vec4 q = viewMatrix*vec4(p, 1.); q.xy += position.xy*vec2(2.1 + u*2.3, 2.2 + u*3.2)*(1. + k.x*.6); gl_Position = projectionMatrix*q; }`,
    fragmentShader: `varying vec2 vP; varying float vA, vF; uniform float uTiempo, uNoche; uniform vec3 uLuz; void main(){
      vec2 q = vP; q.x += .30*sin(q.y*2.6 + vF + uTiempo*.7); float a = pow(max(1. - length(q*vec2(1.25, 1.)), 0.), 1.6);
      gl_FragColor = vec4(mix(mix(vec3(1.), uLuz, .35), vec3(.52, .60, .82), uNoche), a*vA*.80); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 23;
  return m;
}

/** Dónde se posa cada uno: dos en la cumbrera de la panadería y tres junto a los charcos; el último se baña. [x, y, z, hacia dónde, alto] */
const POSAN = [[...AL_SECARSE[0], 0.5, 1.35], [-46.9, PISO, 111.6, 0.7, 1.45], [...AL_SECARSE[1], -0.4, 1.35], [-23.6, PISO, 109.9, -0.5, 1.45], [-34.4, PISO, 111.2, 0.35, 1.45]];
const VIENE = 5.2, CADA = 4.2;
/** @returns el grupo y `mueve(t, dt, hay, { deUna, lleva })`; `lleva`, en una foto: los segundos desde que escampó. */
export function pajaros() {
  const G = new T.Group(), p = new T.Vector3(), q = new T.Vector3(), de = new T.Vector3(), cab = new T.Vector3();
  let aves = null, desde = 99, dentro = false, visto = false;
  /** El vuelo de `i`, de 0 (lejos) a 1 (posado): baja planeando desde detrás de los tejados y frena al final. */
  const vuelo = (i, u, o) => {
    const [x, y, z] = POSAN[i], f = 1 - u; // todos por la derecha: por la izquierda están la ceiba y la torre
    de.set(x + 30 + 5 * i, y + 17 + 2 * (i % 3), z - 34);
    // Una curva con un punto alto a medio camino; el último tramo cae casi en vertical.
    cab.set(x + 8 + i, y + 7.5, z - 7);
    o.set(f * f * de.x + 2 * f * u * cab.x + u * u * x, f * f * de.y + 2 * f * u * cab.y + u * u * y, f * f * de.z + 2 * f * u * cab.z + u * u * z);
    return o;
  };
  return Object.assign(G, {
    mueve(t, dt, hay, { deUna = false, lleva } = {}) {
      if (hay !== dentro) { dentro = hay; desde = deUna && lleva === undefined ? 99 : 0; visto ||= hay; } else desde += dt;
      if (lleva !== undefined) desde = lleva;
      G.visible = visto && (hay || desde < VIENE + CADA * POSAN.length * 0.5);
      if (!G.visible) return;
      aves ??= POSAN.map(([, , , , alto], i) => { const a = animal('zanate', { alto, fase: i * 1.9 }); G.add(a.obj); return a; });
      aves.forEach((a, i) => {
        // Vuelven de uno en uno; con la primera gota se van casi a la vez.
        const w = hay ? (desde - 3 - i * CADA) / VIENE : 1 - (desde - i * CADA * 0.35) / (VIENE * 0.8), u = tope(w), k = u * (2 - u), o = a.obj, vuela = 1 - paso(0.94, 1, u);
        o.visible = w > 0;
        if (!o.visible) return;
        vuelo(i, k, p);
        o.position.copy(p);
        vuelo(i, tope(k + 0.02), q).sub(p);
        if (!hay) q.negate();
        const rumbo = q.lengthSq() > 1e-6 ? Math.atan2(q.x, q.z) : POSAN[i][3], fin = paso(0.86, 1, u);
        let g = (POSAN[i][3] - rumbo) % 6.2832;
        if (g > Math.PI) g -= 6.2832; else if (g < -Math.PI) g += 6.2832;
        o.rotation.y = rumbo + g * fin;
        // El de la poza se baña cada tanto: se agacha y sacude las alas.
        const b = i === 4 && u === 1 ? (t % 13) - 4 : -1, bana = b > 0 && b < 3.4 ? paso(0, 0.3, b) * (1 - paso(2.9, 3.4, b)) : 0;
        a.anima(t, { vuela, frena: paso(0.78, 0.96, u) * vuela, bana });
      });
    },
    posados() { return aves ? aves.filter((a) => a.obj.visible).length : 0; },
  });
}
