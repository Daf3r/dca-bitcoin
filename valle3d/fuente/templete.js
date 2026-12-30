// El techo del quiosco. El festón y sus costuras siguen los dos planos de cada gajo,
// también por debajo cuando se mira desde el banco. Todo va en la malla del pueblo.
import * as T from 'three';
import { KIOSCO } from './aldea.js';
import { mezclaColor } from './util.js';

const GAJOS = 16, A = Math.PI / GAJOS;

/** Dos hileras o más de puntos, del borde superior al inferior. Se comparte el molde de los dieciséis paños. */
function cinta(filas) {
  const g = new T.BufferGeometry(), indices = [], n = filas[0].length;
  for (let j = 1; j < filas.length; j++) for (let i = 1; i < n; i++) {
    const k = (j - 1) * n + i - 1;
    indices.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(filas.flat(2), 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function feston(r) {
  // Las esquinas cierran exactamente sobre las aristas del tejado y las dos caras se unen por la orla.
  const arco = (radio, cae, alto) => Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * i / 10, u = -Math.cos(a);
    return [radio * Math.sin(A) * u, -alto - cae * Math.sin(a), radio * (1 - Math.abs(u) * (1 - Math.cos(A)))];
  });
  const dentro = r - 0.06, frente = arco(r, 0.252, 0.04), vuelta = arco(dentro, 0.252, 0.04);
  return [cinta([arco(r, 0, 0), frente]), cinta([frente, arco(r, 0.252, 0.09), arco(dentro, 0.252, 0.09), vuelta]), cinta([vuelta, arco(dentro, 0, 0)])];
}

/** La varilla va de la orla al remate, sin suavizar los quiebros de la cubierta. */
function varilla(perfil) {
  return cinta(perfil.slice().reverse().map(([r, y]) => {
    const w = Math.min(0.025, r * 0.12);
    return [[-w, y, r - w * Math.tan(A / 2)], [0, y, r + w], [w, y, r - w * Math.tan(A / 2)]];
  }));
}

export function templete(m, R, tono, oscuro, naranja) {
  const perfil = KIOSCO.perfil(R), [[r], [s, h]] = perfil, metal = KIOSCO.borde;
  const [frente, orla, forro] = feston(r), nervio = varilla(perfil);
  const panel = new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), 2, -A, 2 * A);
  // (878) La lona cede un poco entre varilla y varilla, y junto a la costura le queda sombra.
  { const p = panel.attributes.position, n = perfil.length; for (let j = 1; j < n - 1; j++) p.setZ(n + j, p.getZ(n + j) - 0.05); panel.computeVertexNormals(); }
  for (let i = 0; i < GAJOS; i++) {
    const color = KIOSCO.gajo?.(i) ?? (i % 2 ? '#fff3dc' : i % 4 ? oscuro : tono), ry = (i + 1) * 2 * A, costura = mezclaColor(m.tinte?.(color) ?? color, '#3f3a58', 0.24);
    m.pon(panel, (x) => (Math.abs(x) > 0.01 ? costura : color), { ry, de: 'tela' }).pon(frente, color, { ry }).pon(orla, metal, { ry, sinSombra: true }).pon(forro, color, { ry });
    m.pon(nervio, metal, { ry: ry - A, sinSombra: true });
    if (!(i % 2)) m.en({ ry }, () => m.en({ y: h / 2, z: (r + s) / 2, rx: -Math.atan2(r - s, h) }, () => KIOSCO.sello(m, i / 2)));
  }
  m.pon(new T.CylinderGeometry(0.1, R + 0.66, 0.4, 16), '#8a6b4a', { y: 0.16 });
  // El entablado llega hasta el forro. Sin este canto, desde abajo se vería el cielo entre el faldón y el techo.
  m.pon(new T.LatheGeometry([new T.Vector2(r - 0.16, -0.035), new T.Vector2(r - 0.06, 0)], GAJOS * 2), '#8a6b4a');
  // El collar cierra el encuentro con la aguja, más alta en el Reino.
  const y = 2.58 + KIOSCO.punta;
  m.cil(0.32, 0.26, 0.32, naranja, { y, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: y + 0.52, n: 12 });
  m.cil(0.36, 0.35, 0.08, metal, { y: y - 0.1, n: 16 }).cil(0.29, 0.29, 0.055, metal, { y: y + 0.14, n: 16 });
}
