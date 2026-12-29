// La curva del patio. El dibujo y la pisada parten del mismo retazo.
import * as T from 'three';
import { ajustaAltura, suelasDe } from './suelas.js';
import { paso } from './util.js';

const { hypot, max, min } = Math;
/** El paso de cebra: de este lado y del de la plaza. */
export const CEBRA = [[-3.6, 73.4], [-8, 76.4]];
// (783) El retazo de la acera. d va hacia la plaza, u a través de la tela.
// El labio pasa por encima del hilo sin hundir la puntada. Se abre más
// por la izquierda y vuelve a doblar al tomar la curva hacia el patio.
const [[X, Z], [AX, AZ]] = CEBRA, largo = hypot(AX - X, AZ - Z), vx = (AX - X) / largo, vz = (AZ - Z) / largo;
const DOBLA = 4.41, bajada = d => max(0, d - DOBLA);
export const VADO = {
  borde: 4.05, dobla: DOBLA, fin: 8.72,
  izq: d => -1.65 - .87 * bajada(d), der: d => 1.24 - .48 * bajada(d),
  en: (d, u = 0) => [X + vx * d + vz * u, Z + vz * d - vx * u],
  alto: (d, u) => max(.08, 1.565 - .067 * u - .269 * bajada(d) - .193 * max(0, -1.65 - u)),
};
// El último paño desciende con la ladera. Bajo la patita de Puppy
// la tierra asomaba a través del borde si se acentuaba más el doblez.
const dentro = (d, u) => d >= VADO.borde && d <= VADO.fin && u >= VADO.izq(d) && u <= VADO.der(d);
export function rasante(x, z) {
  const d = (x - X) * vx + (z - Z) * vz, u = (x - X) * vz - (z - Z) * vx;
  return dentro(d, u) ? VADO.alto(d, u) + .031 : null;
}

// El centro sigue la curva suavizada del camino. La puntera puede ir casi
// un metro por delante, sobre otra de las cuatro pendientes de la lona.
function margen(d, u, y) {
  return dentro(d, u) ? y - VADO.alto(d, u) : Infinity;
}
function pisaLona(pie, { puntos: a, ahora: p, aristas }) {
  pie.updateWorldMatrix(true, false);
  const m = pie.matrixWorld.elements;
  let libre = Infinity, borde = Infinity, d0 = Infinity, d1 = -Infinity, u0 = Infinity, u1 = -Infinity;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i], y = a[i + 1], z = a[i + 2];
    const nx = m[0] * x + m[4] * y + m[8] * z + m[12] - X, nz = m[2] * x + m[6] * y + m[10] * z + m[14] - Z;
    const d = p[i] = nx * vx + nz * vz, u = p[i + 2] = nx * vz - nz * vx;
    const h = p[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    libre = min(libre, margen(d, u, h));
    borde = min(borde, d - VADO.borde, VADO.fin - d, u - VADO.izq(d), VADO.der(d) - u);
    d0 = min(d0, d); d1 = max(d1, d); u0 = min(u0, u); u1 = max(u1, u);
  }
  // El canto de la acera y los dos dobleces pueden caer entre los vértices.
  if (d1 >= VADO.borde && d0 <= VADO.fin && (d0 < DOBLA || (u0 < -1.65 && u1 > -1.65))) {
    for (let i = 0; i < aristas.length; i += 2) {
      const j = aristas[i], k = aristas[i + 1], d = p[j], u = p[j + 2], y = p[j + 1];
      const dd = p[k] - d, du = p[k + 2] - u, dy = p[k + 1] - y;
      const s = (VADO.borde - d) / dd, t = (DOBLA - d) / dd, w = (-1.65 - u) / du;
      if (s > 0 && s < 1) libre = min(libre, margen(VADO.borde, u + du * s, y + dy * s));
      if (t > 0 && t < 1) libre = min(libre, margen(DOBLA, u + du * t, y + dy * t));
      if (w > 0 && w < 1) libre = min(libre, margen(d + dd * w, -1.65, y + dy * w));
    }
  }
  return { libre, borde };
}

// La bota, la pernera y el puño no dependen del mismo hueso. En la curva
// la manga y el bajo de la camisa pueden rozar el vivo antes que la bota.
// Solo tomamos la franja inferior de esos paños y el borde de cada pernera.
const bajos = new WeakMap(), punto = new T.Vector3();
function otrasPiezas(s) {
  const piel = s.obj.children.find(q => q.isSkinnedMesh && q.geometry.attributes.color);
  const g = piel.geometry;
  if (!bajos.has(g)) {
    const lados = [[], [], []], { position, skinIndex } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const h = skinIndex.getX(i);
      if (position.getY(i) >= 16) continue;
      if (h === 5 || h === 6) lados[h - 5].push(i);
      if (h === 1 || h === 11 || h === 12) lados[2].push(i);
    }
    bajos.set(g, lados);
  }
  // En el dobladillo dos huesos se reparten cada vértice.
  for (const i of [11, 12, 17]) s.huesos[i].updateWorldMatrix(true, false);
  piel.updateMatrixWorld(true);
  const [a, b, c] = bajos.get(g);
  function libre(indices) {
    let r = Infinity;
    for (const i of indices) {
      piel.getVertexPosition(i, punto).applyMatrix4(piel.matrixWorld);
      const x = punto.x - X, z = punto.z - Z;
      r = min(r, margen(x * vx + z * vz, x * vz - z * vx, punto.y));
    }
    return r;
  }
  return [libre(a), libre(b), libre(c)];
}

export function enLaAcera(s) {
  const { x, y, z } = s.obj.position;
  if (x < -13 || x > -5 || z < 73 || z > 79 || y > 2.8) return;
  const par = suelasDe(s.obj);
  if (!par) return;
  const izq = s.huesos[13], der = s.huesos[14], a = pisaLona(izq, par[0]), b = pisaLona(der, par[1]);
  if (a.libre === Infinity && b.libre === Infinity) return;
  const [i, j, tela] = otrasPiezas(s);
  a.libre = min(a.libre, i);
  b.libre = min(b.libre, j);
  // Se levanta solo la pata que tropieza. Si la cuesta deja ambas sin
  // apoyo, acompañan el descenso conservando la diferencia de la zancada.
  // Al salir a la calle se devuelve el apoyo al movimiento habitual.
  const toca = .0002, aire = min(a.libre, b.libre) - toca;
  const baja = aire > 0 && aire < .16 ? aire * paso(0, .15, min(a.borde, b.borde)) * (1 - paso(.12, .16, aire)) : 0;
  if (tela < toca) ajustaAltura(s.huesos[1], toca - tela);
  if (baja || a.libre < toca) ajustaAltura(izq.parent, max(-baja, toca - a.libre));
  if (baja || b.libre < toca) ajustaAltura(der.parent, max(-baja, toca - b.libre));
}
