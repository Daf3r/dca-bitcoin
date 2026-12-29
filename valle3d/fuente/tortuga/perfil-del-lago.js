// (830) Al otro lado del agua, donde el valle tiene su sierra: dos islotes con palmeras, un arco de piedra por donde pasa el mar y tres aves que le dan la vuelta. Toma el lugar de
// ../perfil-del-lago.js. Se mide en píxeles del lienzo de la portada, con el agua en y = 0.
import * as T from 'three';
import { HORIZONTE, F, OJO } from './encuadre.js';
import { mezcla, paso, ruido } from './util.js';

const { cos, sin, PI, abs, max } = Math, D = 520, ARO = PI * 2;
export const perfil = {
  nombre: 'Los islotes del arco',
  x: 96,
  y: HORIZONTE + ((OJO.y + 1.4) * F) / D,
  d: D,
  margen: 70,
  // Las aves (bloques 2 a 4) planean alrededor del arco: baten un rato y luego se dejan llevar. De noche duermen entre las palmeras.
  movimiento: `
    if (bloque > 1.5) {
      float j = bloque - 2., a = uTiempo*(.21 + j*.02) + j*2.1, bate = sin(uTiempo*9. + j*2.)*smoothstep(.1, .7, sin(a*2.3 + j));
      vec3 p = q; p.y += abs(p.z)*(.22 + .5*bate); float g = atan(-cos(a), -sin(a)*.6);
      p.xz = mat2(cos(g), sin(g), -sin(g), cos(g))*p.xz;
      q = p + vec3(8. + (70. + j*14.)*cos(a), 74. + j*13. + 6.*sin(a*2.), 46.*sin(a));
      q = mix(q, vec3(-34. + j*9., 40., 0.), smoothstep(.4, .85, uNoche));
    }
  `,
  arma({ m, az, parte }) {
    const color = (y, x, z, alto) => { const n = ruido(x * 0.12 + 7, z * 0.12 + y * 0.05), f = ((y * 0.13 + n * 0.9) % 1 + 1) % 1; return y > alto ? (n > 0.5 ? '#7fae62' : '#6b9c58') : y < 2.4 ? '#8d7a68' : f > 0.72 ? '#f7dfbd' : f > 0.36 ? '#e6b48c' : '#cf8f74'; };
    /** Un peñón: paredes casi a plomo, comidas por el agua al pie, y encima su copete verde. */
    const penon = (cx, cz, rx, rz, h, s) => {
      const g = new T.CylinderGeometry(1, 1, 1, 30, 12).toNonIndexed(), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), u = p.getY(i) + 0.5, a = Math.atan2(z, x), r = Math.hypot(x, z), k = (0.94 + 0.16 * sin(a * 3 + s) + 0.09 * sin(a * 7 + s * 2)) * (0.8 + 0.24 * paso(0.04, 0.2, u) - 0.13 * paso(0.5, 0.98, u)) * (1 + 0.1 * (ruido(u * 9 + s, a * 2.2) - 0.5));
        p.setXYZ(i, cx + x * rx * k, u * h * (1 + 0.14 * sin(a * 2 + s) * paso(0.6, 1, u)) + (u > 0.99 ? (1 - r) * h * 0.2 : 0) - 3, cz + z * rz * k);
      }
      g.computeVertexNormals();
      m.pon(g, (x, y, z) => color(y, x, z, h * 0.78 - 2 + 4 * sin(x * 0.4)));
    };
    /** Una palmera: el tronco se va de lado y arriba abre su corona. */
    const palma = (x, y, z, h, ladea) => {
      const P = [[x, y, z], [x + ladea * h * 0.12, y + h * 0.5, z], [x + ladea * h * 0.42, y + h, z]], [px, py] = P[2];
      m.tubo(P, (u) => mezcla(1.5, 0.75, u), '#9a7450', { n: 5, tramos: 5, tapas: false });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO + az() * 0.5, L = h * (0.42 + az() * 0.12), g = new T.PlaneGeometry(L, 5.4, 4, 2).translate(L / 2, 0, 0).rotateX(-PI / 2), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const u = q.getX(k) / L, w = q.getZ(k); q.setXYZ(k, q.getX(k) * (1 - 0.16 * u), L * (0.34 * u - 0.86 * u * u) - abs(w) * 0.42, w * (1.05 - 0.95 * abs(u - 0.25))); } g.computeVertexNormals(); for (const v of [1, -1]) m.pon(v > 0 ? g : vuelta(g), ['#4d8f4d', '#9cc25e'], { x: px, y: py, z, ry: a }); }
      m.esfera(1.5, '#8a5a35', { x: px, y: py - 1.6, z, n: 6 });
    };
    penon(-30, 0, 40, 25, 46, 1.2); penon(56, 4, 15, 13, 36, 3.4); penon(104, -26, 11, 9, 17, 5.1); penon(-86, 16, 12, 10, 14, 2.6);
    // El arco: sale del islote grande y se apoya en el pequeño; por debajo pasa el mar.
    m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mezcla(-6, 53, t), 24 + 13 * sin(PI * t * 0.94), mezcla(2, 4, t)]; }), (u) => 7.6 + 3.4 * abs(u - 0.5) ** 1.4 * 2 + 0.7 * sin(u * 17), (x, y, z) => color(y, x, z, 36), { n: 12, tramos: 20 });
    palma(-44, 45, 2, 30, -0.7); palma(-32, 48, -4, 36, 0.25); palma(-20, 46, 6, 27, 0.9); palma(54, 35, 2, 24, 0.7); palma(-58, 40, 6, 21, -1); palma(-86, 11, 16, 17, -0.6);
    // Lo que rompe la ola al pie de cada peñón.
    for (const [x, z, r] of [[-30, 0, 43], [56, 4, 18], [104, -26, 13.5], [-86, 16, 14.5]]) m.pon(new T.TorusGeometry(r, 1.5, 4, 34).rotateX(-PI / 2), '#eafaf4', { x, y: 0.2, z, sz: max(0.62, 0.7), sy: 0.5 });
    for (let j = 0; j < 3; j++) parte(2 + j, () => {
      m.pon(new T.OctahedronGeometry(1, 0), '#fffaf0', { sx: 3.4, sy: 0.9, sz: 0.9 }).pon(new T.ConeGeometry(0.5, 1.8, 4), '#f0a040', { x: 3.7, rz: -PI / 2 });
      for (const l of [-1, 1]) for (const [a, b, c] of [['#ffffff', '#dfe6ea', 1], ['#dfe6ea', '#ffffff', -1]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([1.2, 0.2, 0, -1, 0.2, 0, 0.7, 0.2, 5 * l, -1, 0.2, 0, -0.5, 0.2, 5 * l, 0.7, 0.2, 5 * l, 0.7, 0.2, 5 * l, -0.5, 0.2, 5 * l, -1.6, 0.2, 9.6 * l], 3)); g.setIndex(c * l > 0 ? [0, 2, 1, 3, 5, 4, 6, 8, 7] : [0, 1, 2, 3, 4, 5, 6, 7, 8]); g.computeVertexNormals(); m.pon(g, a); void b; }
    });
  },
};
/** La misma hoja, por el otro lado. */
function vuelta(g) {
  const o = g.clone(), i = o.index.array;
  for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]];
  o.computeVertexNormals();
  return o;
}
