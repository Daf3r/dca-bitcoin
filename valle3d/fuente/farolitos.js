// Los farolitos del lago (idea 78, 592): un farolito de vidrio en su estaca, que sale del agua, y la orillita desde donde los miran dos osos.
// No entra en la app: son las fotos de `farolitos.json`, que corta `farolitos.py`. En el lago los reparte farolitos.js, uno por compra.
// No son los farolitos de papel de la plaza (faroles.js): estos son de vidrio y latón, y todos del mismo color.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { mezclaColor, Modelo, semilla } from './util.js';

const { PI, sin, cos } = Math;
const LATON = '#d79a45', LATON2 = '#a8692a', MAD = '#9a643d', MAD2 = '#7a4a2b';
const junta = (m, l) => {
  const g = new T.Group(), o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  if (l) g.add(new T.Mesh(l.geometria(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  return g;
};
/** El farolito, con el centro de su luz en el origen y, con `cuello`, el comienzo de la estaca debajo. */
function farolito(cuello = true) {
  const m = new Modelo(), l = new Modelo();
  // El vidrio: una pera de luz, más clara donde arde la mecha.
  l.torno([[0, -9.5], [6.4, -9.2], [9.2, -5], [9.8, 0], [8.6, 5.4], [6, 9.2], [0, 9.4]], (x, y, z) => mezclaColor('#ffb545', '#fff3c4', Math.max(0, 1 - Math.hypot(x * 0.55, y + 2.5, 0) / 9.5) ** 0.8), { n: 40 });
  m.torno([[0, 9], [8.4, 9], [11.6, 10.4], [11, 12.4], [6, 16], [2.6, 19.4], [0, 19.8]], LATON, { n: 40 }).pon(new T.TorusGeometry(3, 0.95, 10, 26), LATON2, { y: 22.4 });
  m.torno([[0, -13.6], [5.4, -13.6], [9.6, -12.4], [10, -10.2], [8, -9.2], [0, -9]], LATON, { n: 40 });
  for (let k = 0; k < 4; k++) { const a = (k * PI) / 2 + PI / 4; m.tubo([[cos(a) * 8.6, -10, sin(a) * 8.6], [cos(a) * 11.2, -4, sin(a) * 11.2], [cos(a) * 11.2, 3, sin(a) * 11.2], [cos(a) * 9.2, 10, sin(a) * 9.2]], 0.72, LATON2, { n: 8, tramos: 16 }); }
  if (cuello) m.cil(2.5, 2.7, 26, MAD, { y: -26.4, n: 20 }).torno([[2.6, -2], [4, -1.4], [4, 1.4], [2.6, 2]], LATON2, { y: -15.4, n: 24 });
  return junta(m, l);
}
/** Un tramo de estaca: la app lo estira hasta el agua. */
function estaca() {
  const m = new Modelo();
  m.cil(2.6, 2.6, 80, (x) => mezclaColor(MAD2, MAD, 0.5 + x * 0.16), { n: 24 });
  return junta(m);
}
/** La orillita: un pedazo de zacate con flores que baja hasta el agua, y su farolito en el suelo. */
function orillita() {
  const m = new Modelo(), l = new Modelo(), az = semilla(592);
  const g = new T.PlaneGeometry(420, 190, 140, 60).rotateX(-PI / 2), p = g.attributes.position;
  const alto = (x, z) => { const d = Math.hypot(x / 136, (z + 6) / 62) + 0.03 * sin(x * 0.09) + 0.03 * sin(z * 0.13 + x * 0.05); return d < 1 ? 7 * (1 - d * d) ** 0.7 - 4 : -4 - 60 * (d - 1); };
  for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  m.pon(g, (x, y, z) => (y < -3.4 ? '#5d6b62' : mezclaColor('#3f8a4f', '#7fb857', 0.5 + 0.5 * sin(x * 0.07 + 2 * sin(z * 0.08)))));
  for (let i = 0; i < 90; i++) {
    const a = az() * 2 * PI, r = 0.92 * Math.sqrt(az()), x = cos(a) * r * 132, z = -6 + sin(a) * r * 58, y = alto(x, z);
    if (x > -78 && x < 96 && Math.abs(z) < 34) continue; // donde se sientan
    if (i % 3) for (const k of [-1, 0, 1]) m.pon(new T.ConeGeometry(1, 8 + 5 * az(), 6), mezclaColor('#3f8a4f', '#8ec25f', az()), { x: x + k * 2, y: y + 3, z, rz: -k * 0.3 });
    else m.cil(0.4, 0.45, 7, '#4d9a58', { x, y: y + 3, z, n: 6 }).esfera(2.3, ['#fff3dc', '#ffc56b', '#e88a7c'][i % 9 / 3 | 0], { x, y: y + 7, z, sy: 0.7, n: 12 });
  }
  // La lamparita que trajeron, igual que las del lago pero sin estaca.
  const f = farolito(false);
  const G = junta(m, l);
  f.scale.setScalar(1.1);
  f.position.set(82, alto(82, -4) + 15, -4);
  G.add(f);
  return G;
}
export const FAROLITOS = { farolito, estaca, orillita };
