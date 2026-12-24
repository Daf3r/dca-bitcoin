// El lago de «Resultado» (515): el poste que mide el agua, el agua que sube y baja, y lo que vive en ella. No entra en la app: son
// las fotos de `marea.json`, que corta `fotos.py`. Se mide como un oso de 100; en el poste, el cero es la marca de lo que costó el saldo.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { mezcla, Modelo, paso, semilla } from './util.js';

const { PI, sin, cos } = Math;
const MAD = '#a4683e', MAD2 = '#7d4a2b', MAD3 = '#c98f5c', ORO = '#ffc24a', ORO2 = '#d9922c', CREMA = '#fff1d6', HIERRO = '#2b3f4c', TINTA = '#1d3140';
const junta = (m, l) => {
  const g = new T.Group(), o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  if (l) g.add(new T.Mesh(l.geometria(), brillo({ vertexColors: true })));
  return g;
};
/** Un farol colgado, con su vidrio encendido. */
const farol = (m, l, x, y, z, s = 1) => m.en({ x, y, z, s }, () => {
  m.torno([[0, 16.5], [2, 16.4], [2.6, 13.4], [8.6, 9], [8.8, 7.6], [0, 7.6]], HIERRO, { n: 24 }).torno([[0, -9.4], [7, -9.4], [7.4, -7.4], [6, -6.6], [0, -6.6]], HIERRO, { n: 24 });
  for (let k = 0; k < 4; k++) m.cil(0.7, 0.7, 15, HIERRO, { x: cos(k * PI / 2 + 0.6) * 6.4, y: 0.4, z: sin(k * PI / 2 + 0.6) * 6.4, n: 8 });
  m.pon(new T.TorusGeometry(2.6, 0.7, 8, 20), HIERRO, { y: 18.6 });
  l.en({ x, y, z, s }, () => l.torno([[0, -6.6], [4.6, -6.6], [5.7, 0], [4.8, 7.6], [0, 7.6]], '#ffe3a0', { n: 24 }));
});

/** El poste: la tabla crema con sus rayitas (diez a cada lado del cero; los números los pone la app), el aro de la marca y su farol. */
function poste() {
  const m = new Modelo(), l = new Modelo();
  m.cil(12, 14, 420, MAD2, { y: -72, z: -9, n: 32 });
  for (const y of [-196, -150, -122, 118]) m.torno([[12.6, -2.8], [14.8, -2], [14.8, 2], [12.6, 2.8]], ORO2, { y, z: -9, n: 32 });
  m.bloque(62, 224, 4.6, MAD, { z: 5, r: 2 }).bloque(57, 219, 2.4, CREMA, { z: 7.6, r: 1.2 });
  for (let k = -10; k <= 10; k++) if (k) { const w = k % 5 ? 5 : 8.5; m.bloque(w, k % 5 ? 1.7 : 2.6, 0.9, k % 5 ? '#5a7480' : TINTA, { x: 28 - w / 2, y: k * 10, z: 8.9, r: 0.3 }); }
  for (const x of [-25, 25]) for (const y of [-105.4, 105.4]) m.esfera(1.8, ORO2, { x, y, z: 9, sz: 0.5, n: 14 });
  // La marca de lo que costó: una abrazadera dorada; el cartel lo pone la app.
  m.bloque(67, 7.6, 7, ORO, { z: 7.4, r: 2.4 });
  // El farol, en su brazo.
  m.torno([[0, 6.4], [7.6, 3.6], [15, 0], [0, 0]], MAD3, { y: 138, z: -9, n: 30 }).tubo([[0, 140, -9], [0, 160, -9], [8, 172, -5], [23, 173, 0], [29, 166, 1]], 2.3, HIERRO, { n: 10, tramos: 30 });
  farol(m, l, 29, 145, 1, 1.05);
  return junta(m, l);
}

/** El balde de lo que ya salió del lago: duelas, dos aros, el asa y el agua. */
function balde() {
  const m = new Modelo();
  m.torno([[0, 0.6], [15.4, 0.6], [16, 0], [20.6, 34], [18.6, 34.4], [14.4, 3], [0, 3]], (x, y, z) => (Math.floor((Math.atan2(z, x) / (2 * PI) + 1) * 15) % 2 ? '#e0912f' : '#f0a63c'), { n: 60 });
  for (const [y, r] of [[8, 17.3], [27, 19.9]]) m.torno([[r - 0.6, -2.2], [r + 1, -1.8], [r + 1.5, 1.8], [r, 2.2]], HIERRO, { y, n: 48 });
  m.cil(18.6, 18.4, 1, '#4fc3d3', { y: 30, n: 44 }).cil(12, 12, 0.6, '#a9ecee', { x: -2, y: 30.6, z: 2, n: 36 }).cil(9.6, 9.6, 0.7, '#4fc3d3', { x: -1, y: 30.8, z: 1.4, n: 36 });
  m.tubo(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * PI; return [cos(a) * 21.2, 31 + sin(a) * 24, -sin(a) * 6]; }), 1.5, HIERRO, { n: 8, tramos: 40 }).cil(2.8, 2.8, 13, MAD2, { y: 55, z: -6, rz: PI / 2, n: 16 });
  for (const s of [-1, 1]) m.esfera(3, HIERRO, { x: 21.2 * s, y: 31, n: 16 });
  return junta(m);
}

/** El rincón del fondo: la arena que sube hacia la izquierda, unas piedras, las algas y un caracol. */
function rincon() {
  const m = new Modelo(), alto = (x) => 30 * Math.max(0, 1 - (x + 130) / 250) ** 1.5, az = semilla(515);
  const g = new T.PlaneGeometry(260, 60, 130, 20).rotateX(-PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, alto(x) + 1.3 * sin(x * 0.12 + z * 0.1) - 3 - (z > 24 ? (z - 24) * 6 : 0)); }
  g.computeVertexNormals();
  m.pon(g, '#d9b987');
  for (const [x, z, r, c] of [[-112, 6, 15, '#7f8fa0'], [-92, 16, 9, '#99a8b5'], [-44, 10, 7.4, '#8b9aa8'], [-128, 20, 11, '#8b9aa8'], [18, 14, 4.6, '#99a8b5']]) m.esfera(1, c, { x, y: alto(x) + r * 0.3, z, sx: r * 1.25, sy: r * 0.8, sz: r, ry: x, n: 22 });
  for (const [x, z, h, c] of [[-122, -10, 78, '#2f9a6c'], [-106, -14, 96, '#3bb07c'], [-90, -8, 62, '#2f9a6c'], [-74, -12, 74, '#48bd86'], [-60, -6, 44, '#2f9a6c'], [-28, -4, 30, '#3bb07c'], [-16, -8, 38, '#48bd86']]) {
    const f = az() * 6, hoja = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x + sin(u * 5.2 + f) * 5.4 * u, alto(x) - 4 + h * u, z]; });
    hoja.forEach(([a, b, d], i) => i && m.tubo([hoja[i - 1], [a, b, d]], 3.1 * (1 - (i / 13) ** 3) + 0.5, c, { n: 9, tramos: 3 }));
  }
  // El caracol, tomándose su tiempo.
  m.en({ x: -2, y: alto(-2) + 1, z: 14 }, () => {
    m.esfera(1, '#f0c79a', { y: 1.4, x: 2, sx: 13, sy: 3, sz: 5, n: 26 }).tubo([[11, 2, 0], [14.6, 6, 0], [15.6, 10.6, 0]], 2.5, '#f0c79a', { n: 12, tramos: 12 }).esfera(3.5, '#f0c79a', { x: 15.8, y: 12, n: 18 });
    for (const s of [-1, 1]) m.tubo([[16.4, 13, s * 1.6], [18.6, 18, s * 2.4]], 0.6, '#d9a777', { n: 7, tramos: 4 }).esfera(1.4, TINTA, { x: 18.8, y: 18.6, z: s * 2.4, n: 12 });
    const v = Array.from({ length: 46 }, (_, i) => { const a = i * 0.33, r = 8.4 * (1 - i / 50); return [-1 + cos(a) * r, 10.6 + sin(a) * r, 1.4 + i * 0.07]; });
    m.esfera(1, '#c9574a', { x: -1, y: 10.6, sx: 10, sy: 10, sz: 5.6, n: 30 }).tubo(v, 1.9, '#ffd59a', { n: 9, tramos: 120 });
  });
  return junta(m);
}

const LARGO = 400; // lo que mide una ola entera: la foto se repite a lo ancho
const ola = (x, z, f = 0) => { const a = (x / LARGO) * 2 * PI; return 3.4 * sin(a * 2 + z * 0.02 + f) + 1.8 * sin(a * 5 + z * 0.05 + 1 + f * 2) + 0.9 * sin(a * 9 - z * 0.04); };
// Los colores de cada hora: [superficie, veta, espuma] y [arriba, a media agua, lo hondo], de delante y de atrás.
const AGUAS = {
  dia: [[['#13a4b8', '#38c6cb', '#f4fffc'], ['#149db1', '#08647f', '#074462']], [['#1aa7b6', '#3cc0c6', '#c9f6f0'], ['#1593a8', '#0b6480', '#0a4a68']]],
  tarde: [[['#6d62a4', '#a383b4', '#ffeadd'], ['#6058a0', '#45407f', '#2d2a5e']], [['#7a69a8', '#b18cb6', '#ffd9c8'], ['#5f5598', '#413b78', '#2d2a5e']]],
  noche: [[['#215590', '#3f80b8', '#d6e8ff'], ['#1f5189', '#15366c', '#0c2149']], [['#24568c', '#3f78ac', '#a9c9ee'], ['#1b4778', '#133062', '#0c2149']]],
};
/** El agua, cortada como en una pecera: la superficie con sus olas y su espuma, y el frente que se va haciendo hondo. `v`: la de atrás (1) o la de delante. */
function marea(v = 0, hora = 'dia') {
  const f = v ? 2.1 : 0, W = 1200, D = 118, g = new T.PlaneGeometry(W, D, 900, 40).rotateX(-PI / 2).translate(0, 0, -D / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
  const [C, H] = AGUAS[hora][v].map((l) => l.map((q) => new T.Color(q)));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), a = (x / LARGO) * 2 * PI;
    p.setY(i, ola(x, z, f));
    c.copy(C[0]).lerp(C[1], 0.5 + 0.5 * sin(a * 4 + z * 0.12 + f));
    // Vetas de brillo, largas y pocas, y el filo de espuma del corte.
    c.lerp(C[2], 0.6 * paso(0.86, 0.97, sin(a * 3 + z * 0.16 + sin(a * 2 + f) * 1.7)) * paso(-112, -80, z));
    c.lerp(C[2], 0.95 * paso(-8, -3, z));
    c.toArray(col, i * 3);
  }
  const h = new T.PlaneGeometry(W, 1, 900, 60), q = h.attributes.position, cb = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), u = 0.5 - q.getY(i), y = mezcla(ola(x, 0, f), -330, u), k = -y, a = (x / LARGO) * 2 * PI;
    q.setXYZ(i, x, y, 0);
    c.copy(H[0]).lerp(H[1], Math.max(0, Math.min(1, k / 34)));
    if (k > 60) c.lerp(H[2], Math.min(1, (k - 60) / 150));
    // Los hilos de luz que entran desde arriba.
    if (k < 130) c.lerp(C[1], 0.17 * (1 - Math.max(0, k) / 130) * (0.5 + 0.5 * sin(a * 5 + k * 0.03 + f)));
    c.toArray(cb, i * 3);
  }
  // Sin sol: el agua lleva su color, y así una foto encaja con la siguiente.
  const o = new T.Group();
  for (const [q2, k] of [[g, col], [h, cb]]) o.add(new T.Mesh(new Modelo().pon(q2, k).geometria(), brillo({ vertexColors: true })));
  return o;
}
/** Un pez de la laguna, de perfil: mira a la derecha. */
function pez(c = '#ff9b3d', b = '#fff1d6') {
  const m = new Modelo();
  m.esfera(1, (x, y) => (y < -0.25 ? b : Math.abs(x + 0.1) < 0.14 || Math.abs(x - 0.42) < 0.1 ? b : c), { sx: 21, sy: 12.5, sz: 7, n: 40 });
  const cola = new T.Shape(); cola.moveTo(0, 0); cola.quadraticCurveTo(-9, 14, -19, 13); cola.quadraticCurveTo(-13, 0, -19, -13); cola.quadraticCurveTo(-9, -14, 0, 0);
  m.placa(cola, 1.6, c, { x: -17, z: -0.8, bisel: 0.8 });
  const aleta = new T.Shape(); aleta.moveTo(-9, 0); aleta.quadraticCurveTo(-8, 10, -13, 12); aleta.quadraticCurveTo(4, 12, 9, 0); aleta.lineTo(-9, 0);
  m.placa(aleta, 1.4, c, { y: 10, z: -0.7, bisel: 0.7 });
  for (const s of [-1, 1]) m.esfera(1, c, { x: 1, y: -3, z: 7 * s, sx: 5.4, sy: 3, sz: 1.3, rz: -0.5, n: 18 }).esfera(3.4, '#ffffff', { x: 12, y: 3, z: 5 * s, n: 20 }).esfera(2.3, '#20242c', { x: 13, y: 3.1, z: 6.7 * s, n: 18 }).esfera(0.8, '#ffffff', { x: 13.6, y: 4.2, z: 8.6 * s, n: 10 });
  return junta(m);
}
export const MUELLE = { poste, balde, rincon, marea, pez };
