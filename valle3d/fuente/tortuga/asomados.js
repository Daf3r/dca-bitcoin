// (842) Quién vive en las esponjas del arrecife: cangrejitos y pececitos que se asoman por la boca de un tubo, miran a los lados y se vuelven a esconder. Cada uno con su compás, y todo sale del
// reloj: a la misma hora, en todos los aparatos se asoman los mismos. Una sola malla; lo que se mueve lo hace la tarjeta gráfica. Va en el archivo que baja después (cria-tortuga.js).
import * as T from 'three';
import { mate } from './materiales.js';
import { MAR } from './piezas-mar.js';
import { Modelo } from './util.js';

const { PI, sin, cos } = Math;
/** [quién, el centro de la boca, hacia dónde apunta el tubo, su radio, hacia dónde mira, cada cuánto sale, en qué segundo, cuánto se queda]. Las bocas son las de arrecife.js y corales.js; si se mueve una esponja, se mueve su vecino. */
export const VECINOS = [
  ['cangrejo', [-1.5, 43.86, 0.64], [0.03, 1, 0.01], 0.89, 0.1, 40, 3, 11], ['cangrejo', [15.33, 46.67, 2.66], [0.07, 0.98, 0.2], 0.62, -0.1, 36, 20, 9], ['cangrejo', [6.48, 35.34, 8.46], [0.02, 1, 0.02], 0.68, 0.1, 45, 31, 10], ['cangrejo', [28.72, 33.01, 1.4], [0.03, 1, 0], 0.79, -0.3, 50, 12, 12],
  ['pez', [-20.52, 28.84, 9.84], [0.02, 1, 0.01], 0.69, 0.3, 30, 6, 6], ['pez', [-13.51, 44.29, -1.2], [0.03, 1, 0], 0.63, 0.2, 24, 14, 5], ['pez', [12.76, 50.17, 1.07], [-0.2, 0.98, 0.03], 0.77, 0, 36, 1, 6],
  ['cangrejo', [6.57, 40.97, -27.24], [-0.03, 0.91, -0.41], 0.83, PI, 40, 16, 11], ['pez', [8.79, 39.63, -27.68], [0.19, 0.85, -0.49], 0.77, PI, 30, 2, 6], ['cangrejo', [25.71, 39.21, -21.83], [0.22, 0.91, -0.35], 0.8, 2.6, 45, 5, 11],
];
/** Medio cangrejo: lo que se ve de él con las patas adentro. Las pinzas se apoyan en el labio. Mide 1 de la boca al centro. */
function cangrejo(m, C, C2) {
  const CLARO = '#ffe0c4';
  m.es('escama', () => {
    m.esfera(1, (_x, y) => (y > 0.1 ? C2 : C), { y: 0.02, sx: 0.6, sy: 0.4, sz: 0.44, n: 16 }).esfera(1, CLARO, { y: -0.08, z: 0.06, sx: 0.5, sy: 0.34, sz: 0.42, n: 12 });
    for (const l of [-1, 1]) { m.tubo([[0.44 * l, 0.02, 0.2], [0.78 * l, 0.12, 0.34], [0.86 * l, 0.26, 0.36]], 0.085, C, { n: 6, tramos: 5 }); m.en({ x: 0.88 * l, y: 0.36, z: 0.36, rz: -0.35 * l, rx: 0.2 }, () => { m.esfera(1, C2, { sx: 0.2, sy: 0.2, sz: 0.14, n: 9 }); for (const q of [-1, 1]) m.tubo([[0.1 * q, 0.1, 0], [0.18 * q, 0.27, 0.02], [0.03 * q, 0.42, 0.02]], (t) => 0.085 - 0.065 * t, C, { n: 6, tramos: 5 }); }); }
  });
  for (const l of [-1, 1]) m.cil(0.04, 0.05, 0.26, C, { x: 0.2 * l, y: 0.46, z: 0.2, n: 6 }).esfera(0.15, '#ffffff', { x: 0.2 * l, y: 0.66, z: 0.22, n: 11 }).esfera(0.088, MAR.tinta, { x: 0.19 * l, y: 0.665, z: 0.325, n: 9 }).esfera(0.03, '#ffffff', { x: 0.225 * l, y: 0.71, z: 0.4, n: 5 }).esfera(0.075, '#ff9d88', { x: 0.36 * l, y: 0.1, z: 0.36, sz: 0.4, ry: 0.6 * l, n: 8 });
  m.tubo([[-0.11, 0.1, 0.46], [0, 0.045, 0.485], [0.11, 0.1, 0.46]], 0.024, MAR.tinta, { n: 5, tramos: 5 });
}
/** Un pez de arrecife, de pie en su tubo: se le ven la cara, las aletas de los lados y la de arriba. */
function pez(m, C, C2) {
  m.es('escama', () => {
    m.torno([[0.02, 0.86], [0.2, 0.82], [0.36, 0.66], [0.44, 0.4], [0.43, 0.05], [0.36, -0.4], [0.2, -0.9]].reverse(), (_x, y, z) => (Math.abs(y - 0.12) < 0.1 || Math.abs(y + 0.36) < 0.1 ? C2 : z > 0.24 ? '#fff3dc' : C), { sz: 0.86, n: 16 });
    for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.42; m.tubo([[0.4 * l, 0.0, 0.05], [(0.4 + 0.22 * cos(a)) * l, 0.22 * sin(a), 0.02], [(0.4 + 0.4 * cos(a)) * l, 0.4 * sin(a), -0.04]], (t) => 0.05 + 0.035 * t, i % 2 ? C2 : C, { n: 5, tramos: 4 }); }
    for (let i = 0; i < 4; i++) m.tubo([[0, 0.52 - i * 0.24, -0.26], [0, 0.6 - i * 0.24, -0.5 - 0.06 * (i % 2)]], (t) => 0.07 - 0.03 * t, C2, { n: 5, tramos: 2 });
  });
  for (const l of [-1, 1]) m.esfera(0.17, '#ffffff', { x: 0.25 * l, y: 0.56, z: 0.22, n: 11 }).esfera(0.1, MAR.tinta, { x: 0.27 * l, y: 0.565, z: 0.335, n: 9 }).esfera(0.034, '#ffffff', { x: 0.3 * l, y: 0.615, z: 0.42, n: 5 });
  m.pon(new T.TorusGeometry(0.08, 0.036, 6, 12), '#ff9d88', { y: 0.36, z: 0.375, rx: -0.12 });
}
const PINTA = { cangrejo: [['#e2492f', '#ff8a5e'], ['#d9476b', '#ff9ab0'], ['#e07a1f', '#ffc06a']], pez: [['#ffc22e', '#2f86d6'], ['#2fa8d8', '#ffd35a'], ['#ff8a4c', '#fff3dc']] };
export function asomados() {
  const m = new Modelo(), de = [], sale = [], cuando = [];
  VECINOS.forEach(([q, boca, eje, r, ry, ciclo, fase, dura], i) => {
    // Escondido, va hundido en su tubo; al asomarse sube a lo largo de él.
    const s = r * (q === 'pez' ? 0.8 : 0.94), n = m.partes.length, o = boca.map((e, k) => e - eje[k] * r * 1.75), sube = r * (q === 'pez' ? 1.9 : 1.95), antes = m.m, Y = new T.Vector3(...eje).normalize(), Z = new T.Vector3(sin(ry), 0, cos(ry)).addScaledVector(Y, -Y.dot(new T.Vector3(sin(ry), 0, cos(ry)))).normalize();
    m.m = new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z).scale(new T.Vector3(s, s, s)).setPosition(...o); (q === 'pez' ? pez : cangrejo)(m, ...PINTA[q][i % 3]); m.m = antes;
    for (let k = n; k < m.partes.length; k++) { m.partes[k].sinSombra = true; for (let j = m.partes[k].attributes.position.count; j--; ) { de.push(...o); sale.push(...eje.map((e) => e * sube)); cuando.push(ciclo, fase, dura); } }
  });
  // `sinSombra` manda todo al mismo montón: el orden de los puntos no cambia.
  const g = m.geometria(); g.setAttribute('aDe', new T.Float32BufferAttribute(de, 3)).setAttribute('aSale', new T.Float32BufferAttribute(sale, 3)).setAttribute('aCuando', new T.Float32BufferAttribute(cuando, 3));
  const o = new T.Mesh(g, mate({}, {
    cabezaV: 'attribute vec3 aDe, aSale, aCuando; uniform float uReloj;',
    vertice: `{ float t = mod(uReloj - aCuando.y, aCuando.x), fin = aCuando.z, k = smoothstep(0., 1.1, t)*(1. - smoothstep(fin - .8, fin, t)), g = .55*sin((t - 1.)*1.15)*smoothstep(1., 2., t)*(1. - smoothstep(fin - 1.6, fin - .8, t));
      k -= .10*k*sin(t*2.3)*sin(t*2.3); vec3 p = transformed - aDe; float c = cos(g), s = sin(g); p.xz = vec2(p.x*c + p.z*s, p.z*c - p.x*s); vec3 nn = normal; nn.xz = vec2(nn.x*c + nn.z*s, nn.z*c - nn.x*s);
      transformed = aDe + p*mix(.55, 1., k) + aSale*k; vNormal = normalize(normalMatrix*nn); }`,
  }));
  o.receiveShadow = true; o.layers.set(1); o.frustumCulled = false;
  return o;
}
