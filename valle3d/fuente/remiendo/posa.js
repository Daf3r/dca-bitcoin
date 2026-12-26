// (663) Junto al río la malla del suelo corta la curva de la orilla y queda hasta medio metro más abajo que la cuenta (`altura`): lo sembrado ahí se baja hasta ella, que si no las piedras quedan en el
// aire con su sombra aparte. Y lo que cayó dentro de un edificio, de una casa o de otra planta no se ve. Toma el lugar de ../posa.js.
import * as T from 'three';
import { EDIFICIOS } from './retazos.js';
import { altura, lejosDelRio } from './terreno.js';

const M = new T.Matrix4(), CERO = new T.Vector3(0, 0, 0), L = 3;
/** Sembrado que estorba: detrás de la casa azul, junto a las dos matas grandes del prado, y donde ya hay un árbol, una columna o una puntada. */
const FUERA = [[-23.8, 65.4], [26.2, 113], [51.9, 48.6], [50.3, 52.2], [44, 48.4], [-20.1, 118.7]], sobra = (x, z, alto) => FUERA.some(([a, b]) => Math.hypot(a - x, b - z) < 0.12) || (alto && EDIFICIOS.some(([a, b]) => Math.hypot(a - x, b - z) < 2.7));
/** El árbol de la librería, un paso más allá de su techo. */
const CORRE = [[-17.2, 92.4, 1.5, 0.3]];
/** @param {T.BufferGeometry} suelo @param {T.Object3D} sembrado */
export function posa(suelo, sembrado) {
  const celdas = new Map(), p = suelo.attributes.position, ix = suelo.index, tocadas = new Set();
  sembrado.traverse((/** @type {any} */ o) => {
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M); const x = M.elements[12], z = M.elements[14], corre = CORRE.find(([a, b]) => Math.hypot(a - x, b - z) < 0.12);
      if (corre || sobra(x, z, M.getMaxScaleOnAxis() > 0.5 && o.geometry.attributes.position.count > 60)) { if (corre) { M.elements[12] += corre[2]; M.elements[14] += corre[3]; } else M.scale(CERO); o.setMatrixAt(i, M); tocadas.add(o); continue; }
      if (z < 40 || lejosDelRio(x, z) > 3.4) continue;
      const k = `${Math.floor(x / L)},${Math.floor(z / L)}`; if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push({ o, i, x, z });
    }
  });
  for (let q = 0; q < ix.count; q += 3) {
    const [a, b, c] = [ix.getX(q), ix.getX(q + 1), ix.getX(q + 2)], ax = p.getX(a), az = p.getZ(a), bx = p.getX(b), bz = p.getZ(b), cx = p.getX(c), cz = p.getZ(c), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.max(az, bz, cz) < 40 || Math.abs(d) < 1e-9) continue;
    for (let i = Math.floor(Math.min(ax, bx, cx) / L); i <= Math.floor(Math.max(ax, bx, cx) / L); i++) for (let j = Math.floor(Math.min(az, bz, cz) / L); j <= Math.floor(Math.max(az, bz, cz) / L); j++) for (const s of celdas.get(`${i},${j}`) ?? []) {
      const u = ((bz - cz) * (s.x - cx) + (cx - bx) * (s.z - cz)) / d, v = ((cz - az) * (s.x - cx) + (ax - cx) * (s.z - cz)) / d;
      if (s.hecho || u < 0 || v < 0 || u + v > 1) continue;
      s.hecho = true; const baja = u * p.getY(a) + v * p.getY(b) + (1 - u - v) * p.getY(c) - altura(s.x, s.z); if (baja > -0.06 || baja < -1.4) continue;
      s.o.getMatrixAt(s.i, M); M.elements[13] += baja; s.o.setMatrixAt(s.i, M); tocadas.add(s.o);
    }
  }
  for (const o of tocadas) o.instanceMatrix.needsUpdate = true;
}
