// (663) La milpa del mundo remendado es un retazo de tierra cosido al prado: el doblez, las puntadas y un botón en cada esquina. El maíz y el calendario son los de siempre.
// Toma el lugar de ../milpa.js.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as comun from '../milpa.js';
import { BOTONES, boton } from './costurero.js';
import { aqui, MILPA } from './milpa-plano.js';
import { HUERTO } from './mundo.js';
import { altura } from './terreno.js';
import { mezcla, Modelo } from './util.js';

export { apero, CABE_LA_CARPA, cosecha, deOtraCosa, maiz, MATAS, SURCOS } from '../milpa.js';
/** El doblez alrededor de la tierra, por fuera de la última mata. */
export function doblez(m, W, D, en, cada = 1.15, sigueLadera = false) {
  const V = [[-W, -D], [W, -D], [W, D], [-W, D]];
  V.forEach(([a, b], i) => {
    const [c, d] = V[(i + 1) % 4], L = Math.hypot(c - a, d - b), n = Math.round(L / cada), nx = (d - b) / L, nz = -(c - a) / L;
    m.tubo(Array.from({ length: 13 }, (_, j) => en(mezcla(a, c, j / 12), mezcla(b, d, j / 12), 0.05)), 0.16, '#7ee8b8', { n: 6, tramos: 26 });
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, u = mezcla(a, c, t), w = mezcla(b, d, t);
      m.tubo([en(u - nx * 0.55, w - nz * 0.55, -0.1), en(u - nx * 0.2, w - nz * 0.2, 0.24), en(u + nx * 0.2 + nz * 0.12, w + nz * 0.2 - nx * 0.12, 0.24), en(u + nx * 0.55 + nz * 0.2, w + nz * 0.55 - nx * 0.2, -0.1)], 0.09, j % 2 ? '#c79a5e' : '#b0814c', { n: 5, tramos: 6 });
    }
    const [x, y, z] = en(a, b, sigueLadera ? .036 : .1);
    const giro = sigueLadera ? {
      rx: Math.atan(altura(x, z - .5) - altura(x, z + .5)),
      rz: Math.atan(altura(x + .5, z) - altura(x - .5, z)),
    } : { rx: .12 };
    boton(m, 0.55, BOTONES[[0, 1, 2, 4][i]], { x, y, z, ...giro });
  });
}
/** El huerto de la abuela va en otro retazo de tierra, cosido al lado: un paño que asoma alrededor de lo sembrado, con su doblez. */
function retazoDelHuerto(m) {
  const co = Math.cos(HUERTO.ry), se = Math.sin(HUERTO.ry), W = HUERTO.an / 2 + 0.85, D = HUERTO.al / 2 + 0.8, N = 16, en = (u, v, h = 0) => { const x = HUERTO.x + u * co + v * se, z = HUERTO.z - u * se + v * co; return [x, altura(x, z) + h, z]; };
  const P = [], I = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push(...en((i / N) * 2 * W - W, (j / N) * 2 * D - D, 0.035));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => ['#9a7148', '#a47b50', '#8f6741'][(i * 5 + (i >> 2)) % 3]);
  doblez(m, W, D, en, 0.95);
}
// (783) Dos paños, uno de arcilla y otro de cacao. El pespunte sube
// con cada lomo y se hunde al entrar y salir de la tierra.
const arcilla = ['#905939', '#995f3c', '#844c31'], cacao = ['#765435', '#805b40', '#67432e'];
const tonos = x => x < MILPA.x ? arcilla : cacao;
function costura(m) {
  const punta = (v, signo, h) => {
    const [x, z] = aqui(0, v);
    const lomo = .13 * Math.cos((v / MILPA.al + .5) * comun.SURCOS * 6.2832 + Math.PI) + .1;
    return [x + signo * .035, altura(x, z) + lomo + h, z];
  };
  for (let i = -8; i < 8; i++) {
    const v = (i + .5) * .28;
    m.tubo([punta(v - .102, -1, .004), punta(v - .068, -1, .113), punta(v + .068, 1, .113), punta(v + .102, 1, .004)], .023, '#f7d790', { n: 5, tramos: 8 });
  }
}
let orla = null;
export function tierra(etapa) {
  if (!orla) {
    const m = new Modelo();
    doblez(m, MILPA.an / 2 + 0.75, MILPA.al / 2 + 0.7, (u, v, h = 0) => { const [x, z] = aqui(u, v); return [x, altura(x, z) + h, z]; }, 1.15, true);
    costura(m);
    retazoDelHuerto(m);
    orla = m.geometria();
  }
  return mergeGeometries([comun.tierra(etapa, tonos), orla]);
}
