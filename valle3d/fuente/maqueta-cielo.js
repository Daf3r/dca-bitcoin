// (622) El cielo de la maqueta: unas nubes de algodón que dan vueltas despacio alrededor de la cumbre y la lluvia que cae de ellas, solo sobre la mesa.
import * as T from 'three';
import { alBorde, BORDE } from './maqueta-corte.js';
import { mate, U } from './materiales.js';
import { AGUA, altura } from './terreno.js';
import { mezcla, paso, semilla } from './util.js';

const { cos, max, PI, sin } = Math;

/** Cada nube: a qué distancia de la cumbre, a qué altura, dónde empieza en la vuelta, su talla y si solo sale cuando llueve. */
const NUBES = [[50, 84, 2.5, 1, 0], [58, 90, 4.3, 0.82, 0], [44, 94, 0.4, 0.68, 0], [62, 85, 5.6, 1.05, 1], [55, 92, 3.4, 0.95, 1], [48, 87, 1.4, 0.85, 1]], EJE = [22, 6];
/** @returns {T.InstancedMesh & { va: (t: number, cam: T.Camera) => void }} todas en una sola llamada de dibujo */
export function algodon() {
  const az = semilla(623), bolas = [];
  NUBES.forEach((_, n) => { for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5, r = (1 - (2 * u) ** 2 * 0.62) * (4.6 + az() * 1.6); bolas.push([n, u * 20 + (az() - 0.5) * 2, r * 0.36, (az() - 0.5) * 6, r]); } });
  const g = new T.IcosahedronGeometry(1, 3).deleteAttribute('uv'), p = g.attributes.position;
  // Por debajo es casi plana, como las del cielo.
  for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.25) p.setY(i, -0.25 + (p.getY(i) + 0.25) * 0.2);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  const m = new T.InstancedMesh(g, mate({}, { seco: true, brillo: 'outgoingLight = mix(outgoingLight, vec3(1., .985, .96)*mix(.86, .20, uNoche)*(1. - .34*uLluvia), .45);', cabeza: 'uniform float uLluvia;' }), bolas.length), M = new T.Matrix4(), V = new T.Vector3();
  m.frustumCulled = false;
  m.va = (t, cam) => {
    const llueve = U.uLluvia.value, sitio = NUBES.map(([r, y, a, s, agua]) => {
      const b = a + t * 0.011, x = EJE[0] + cos(b) * r, z = EJE[1] + sin(b) * r, yy = y + sin(t * 0.21 + a) * 0.6;
      // Si la cámara llega a ellas se apartan, encogiéndose: nadie ve una nube por dentro.
      return { x, y: yy, z, b, s: s * (agua ? llueve : 1 + llueve * 0.25) * paso(16, 46, cam.position.distanceTo(V.set(x, yy, z))) };
    });
    bolas.forEach(([n, x, y, z, r], i) => {
      const q = sitio[n], k = r * q.s, c = cos(-q.b - PI / 2), s = sin(-q.b - PI / 2);
      M.makeScale(k * 1.12, k * 0.86, k).setPosition(q.x + (x * c + z * s) * q.s, q.y + y * q.s, q.z + (z * c - x * s) * q.s);
      m.setMatrixAt(i, M);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
/** La lluvia que cae dentro de la maqueta: hilitos que bajan hasta el suelo, y nada fuera del borde. */
export function aguacero() {
  const n = 1500, p = new Float32Array(n * 6), k = new Float32Array(n * 6), g = new T.BufferGeometry();
  let s = 7;
  const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    let x, z;
    do { x = mezcla(BORDE.x0, BORDE.x1, az()); z = mezcla(BORDE.z0, BORDE.z1, az()); } while (alBorde(x, z) < 1.5);
    const y = max(AGUA, altura(x, z)), a = az(), b = az();
    p.set([x, y, z, x, y, z], i * 6);
    k.set([0, a, b, 1, a, b], i * 6);
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 3));
  const m = new T.LineSegments(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: `attribute vec3 k; uniform float uTiempo, uLluvia; varying float vA; void main(){
      float alto = 84. - position.y, u = fract(uTiempo*(.62 + k.y*.22) + k.z), y = position.y + alto*(1. - u) + k.x*4.6; vA = step(k.y, uLluvia*.9 + .1)*uLluvia*smoothstep(0., .1, u)*(.35 + .65*k.x);
      gl_Position = projectionMatrix*viewMatrix*vec4(position.x + (y - position.y)*.05, y, position.z, 1.); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(.86, .93, 1., vA*.8);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 40;
  return m;
}
