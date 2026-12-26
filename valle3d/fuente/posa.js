// (663, 669) Junto al río la malla del suelo corta la curva de la orilla y queda hasta medio metro más abajo que la cuenta (`altura`): lo sembrado ahí se baja hasta ella, que si no las piedras quedan
// en el aire con su sombra aparte. `aparta(o, i, M)`, si el mundo la da, corre o quita antes lo que estorba (montar.js).
import * as T from 'three';
import { altura, lejosDelRio } from './terreno.js';

const M = new T.Matrix4(), L = 3;
/** @param {T.BufferGeometry} suelo @param {T.Object3D} sembrado @param {((o: any, i: number, M: T.Matrix4) => boolean) | null} [aparta] */
export function posa(suelo, sembrado, aparta = null) {
  const celdas = new Map(), p = suelo.attributes.position, ix = suelo.index, tocadas = new Set();
  sembrado.traverse((/** @type {any} */ o) => {
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M); const x = M.elements[12], z = M.elements[14];
      if (aparta?.(o, i, M)) { o.setMatrixAt(i, M); tocadas.add(o); continue; }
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
