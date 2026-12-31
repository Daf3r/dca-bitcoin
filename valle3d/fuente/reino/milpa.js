// (659) El trigal del reino, en el sitio de la milpa y con su mismo calendario: brota en mayo, espiga en julio, se dora en agosto, se siega en noviembre y queda el rastrojo con
// sus gavillas. Las matas van en los mismos sitios y el mismo oso las trabaja; cambia lo sembrado, y un muro bajo de piedra lo cierra por delante.
import * as T from 'three';
import { muro } from './campo.js';
import { mate } from './materiales.js';
import { aqui, MILPA } from './milpa-plano.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';

export const SURCOS = 4, MATAS = 10;
/** Con el muro y las gavillas, la carpa no cabe: esos días de enero el trigal ya se levantó y queda el prado. */
export const CABE_LA_CARPA = false;
export { apero, deOtraCosa } from '../milpa.js';
const { PI, sin, cos, abs } = Math;
/** De qué color va en cada etapa: la caña y la espiga, de abajo a arriba. */
const TONO = {
  siembra: [['#4d9440', '#93c95a'], ['#4d9440', '#93c95a']],
  jilote: [['#6f9f3c', '#cdbf46'], ['#d6a92c', '#ffd75a']],
  doblada: [['#c98a22', '#efb236'], ['#e39a1c', '#ffcb3e']],
  tapisca: [['#bd8628', '#e0aa40'], ['#d7921f', '#f9c548']],
};
const CANA = new T.ConeGeometry(0.02, 1, 3, 1, true).translate(0, 0.5, 0), GRANO = new T.OctahedronGeometry(1, 0);
/** Una espiga: el grano, apretado, y las barbas que le salen por arriba. */
function espiga(m, x, y, z, a, cae, s, tono) {
  m.en({ x, y, z, ry: a }, () => m.en({ rz: -cae }, () => {
    m.pon(GRANO, tono, { y: 0.17 * s, sx: 0.062 * s, sy: 0.2 * s, sz: 0.05 * s });
    for (const [r, l] of [[-0.3, 0.27], [0.02, 0.32], [0.32, 0.27]]) m.pon(CANA, tono[1], { y: 0.28 * s, rz: r, sx: 0.36, sz: 0.36, sy: l * s });
  }));
}
/** Una mata de trigo: un manojo de cañas que llena su pedazo de surco. Mide metro y medio cuando espiga. */
export function maiz(etapa) {
  const m = new Modelo(), az = semilla(12), [cana, grano] = TONO[etapa] ?? TONO.doblada, brote = etapa === 'siembra', N = brote ? 16 : 24, madura = etapa === 'doblada' || etapa === 'tapisca';
  for (let i = 0; i < N; i++) {
    const a = i * 2.4 + az() * 0.6, r = Math.sqrt((i + 0.5) / N), x = cos(a) * r * 0.52, z = sin(a) * r * 0.5, h = (brote ? 0.62 : madura ? 1.36 : 1.42) * (0.88 + az() * 0.22), cae = 0.1 + r * 0.12;
    m.pon(CANA, cana, { x, y: -0.05, z, sx: brote ? 1.5 : 1, sz: brote ? 1.5 : 1, sy: h, rz: -cos(a) * cae, rx: sin(a) * cae });
    if (!brote) espiga(m, x + cos(a) * sin(cae) * h, h * cos(cae) - 0.1, z + sin(a) * sin(cae) * h, madura ? 0.35 + (az() - 0.5) * 1.1 : az() * 6, madura ? 0.62 + az() * 0.4 : 0.12 + az() * 0.2, 1.12, grano);
    // Una hoja larga que se dobla, cada tres cañas.
    if (i % 3 === 0) m.pon(new T.ConeGeometry(0.045, brote ? 0.6 : 0.72, 3, 1, true), cana, { x: x + cos(a) * 0.12, y: h * 0.38, z: z + sin(a) * 0.12, rz: -cos(a) * 0.75, rx: sin(a) * 0.75 });
  }
  return m.geometria();
}
/** Una gavilla: el haz atado por la cintura, con las espigas abiertas arriba. */
export function gavilla(m, az, s = 1) {
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = Math.sqrt((i + 0.5) / 26), c = ['#b98d42', '#e3bd62'];
    m.tubo([[cos(a) * r * 0.44 * s, 0, sin(a) * r * 0.44 * s], [cos(a) * r * 0.17 * s, 0.72 * s, sin(a) * r * 0.17 * s], [cos(a) * r * 0.42 * s, 1.34 * s, sin(a) * r * 0.42 * s]], 0.034 * s, i % 3 ? c : ['#a67c38', '#d3ab54'], { n: 3, tramos: 4, tapas: false });
    if (r > 0.3) espiga(m, cos(a) * r * 0.42 * s, 1.3 * s, sin(a) * r * 0.42 * s, -a, 0.25 + r * 0.55 + az() * 0.2, 1.05 * s, TONO.doblada[1]);
  }
  m.torno([[0.19 * s, -0.07 * s], [0.24 * s, 0], [0.19 * s, 0.07 * s]], '#8a5a2c', { y: 0.72 * s, n: 12 });
}
/** La tierra arada, el zacate y las amapolas de la orilla, y el muro que la cierra por delante y por la derecha. En el rastrojo, los tocones y las gavillas paradas. */
export function tierra(etapa) {
  const m = new Modelo(), az = semilla(77), NX = 40, NZ = 24, p = [], ix = [], { an, al } = MILPA, lomo = (v) => 0.12 * cos((v / al + 0.5) * SURCOS * 2 * PI + PI) + 0.1;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const u = (i / NX - 0.5) * (an + 0.9), v = (j / NZ - 0.5) * (al + 0.7), borde = Math.min(1, (0.97 + 0.035 * sin(u * 2.3 + v) - (abs(u / (an / 2 + 0.45)) ** 5 + abs(v / (al / 2 + 0.35)) ** 5) ** 0.2) * 7), [x, z] = aqui(u, v);
    p.push(x, altura(x, z) + (borde <= 0.02 ? -0.14 : 0.05 * borde + lomo(v) * borde + (az() - 0.5) * 0.04), z);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(), seco = etapa === 'rastrojo' || etapa === 'tapisca';
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => (seco ? ['#a07d4a', '#94703f', '#ab8854'] : ['#86603d', '#7a5536', '#926b45'])[(i * 7 + (i >> 3)) % 3]);
  const pon = (u, v, f) => { const [x, z] = aqui(u, v); m.en({ x, y: altura(x, z), z, ry: MILPA.ry }, f); };
  for (let i = 0; i < 40; i++) {
    const a = i * 0.157 + az() * 0.1, c = cos(a), n = sin(a), r = (abs(c / (an / 2 + 0.35)) ** 5 + abs(n / (al / 2 + 0.25)) ** 5) ** -0.2;
    pon(c * r, n * r, () => {
      for (let k = 0; k < 4; k++) m.pon(new T.ConeGeometry(0.045, 0.34 + az() * 0.26, 3, 1, true), k % 2 ? ['#4a8a3c', '#8dbf58'] : ['#5b9a45', '#a4cc66'], { x: (az() - 0.5) * 0.34, y: 0.12, z: (az() - 0.5) * 0.2, ry: az() * 6, rx: (az() - 0.5) * 0.6, rz: (az() - 0.5) * 0.6 });
      // Entre mayo y agosto, las amapolas se meten por la orilla.
      if (!seco && i % 3 === 0) { const h = 0.52 + az() * 0.3; m.pon(CANA, '#5b9a45', { y: 0, sy: h, sx: 0.9, sz: 0.9 }); for (let k = 0; k < 4; k++) m.pon(new T.CircleGeometry(0.11, 6).translate(0, 0.08, 0), k % 2 ? '#e8432e' : '#f2593c', { y: h, ry: k * 1.571, rx: 0.75 }); m.pon(GRANO, '#3a2a28', { y: h + 0.03, s: 0.04 }); }
    });
  }
  if (seco) {
    const S3 = [[-2.9, -0.5, 1], [0.7, 0.35, 1.1], [3.4, -0.6, 0.95]];
    if (etapa === 'rastrojo') {
      for (let s = 0; s < SURCOS; s++) for (let i = 0; i < MATAS * 2; i++) {
        const u = (i - (MATAS * 2 - 1) / 2) * 0.47 + (az() - 0.5) * 0.16, v = (s + 0.5 - SURCOS / 2) * (al / SURCOS) + (az() - 0.5) * 0.14;
        if (S3.some(([a, b]) => Math.hypot(a - u, b - v) < 0.9)) continue;
        pon(u, v, () => { for (let k = 0; k < 5; k++) m.pon(CANA, ['#b98d42', '#e6c678'], { x: (az() - 0.5) * 0.24, y: 0.1, z: (az() - 0.5) * 0.24, sx: 1.5, sz: 1.5, sy: 0.2 + az() * 0.16, rz: (az() - 0.5) * 0.4 }); });
      }
      // De a tres, recostadas una contra otra.
      for (const [u, v, k] of S3) pon(u, v, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; m.en({ x: cos(a) * 0.42 * k, y: 0.1, z: sin(a) * 0.42 * k, ry: -a }, () => m.en({ rz: 0.2 }, () => gavilla(m, az, 1.12 * k))); } });
    } else for (const [u, v] of [[-3.9, 2.15], [2.2, 2.25]]) pon(u, v, () => gavilla(m, az, 1));
  }
  // El muro: por delante, con el paso libre a la izquierda, por donde entra quien la trabaja.
  muro(m, { p: [aqui(-2.7, 3.05), aqui(1.4, 3.2), aqui(5.15, 3.1), aqui(5.62, 2.5), aqui(5.7, -0.4), aqui(5.5, -3)], alto: 0.62 }, az);
  return m.geometria();
}
/** Lo segado, en el suelo: tres gavillas acostadas, una sobre dos, y una parada al lado. */
export const cosecha = () => {
  const m = new Modelo(), az = semilla(5);
  for (const [x, y, z, r] of [[-0.35, 0.26, 0.2, 0.1], [-0.3, 0.26, -0.42, -0.12], [-0.42, 0.66, -0.1, 0.02]]) m.en({ x, y, z, ry: r }, () => m.en({ rz: -PI / 2 }, () => m.en({ y: -0.65 }, () => gavilla(m, az, 0.86))));
  m.en({ x: 1.15, z: -0.1 }, () => gavilla(m, az, 0.95));
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  return o;
};
