// (801) Contra qué choca una mirada: todo lo que hay levantado en el valle y no se mueve, triángulo a triángulo, repartido en casillas. Solo lo usan las herramientas que miden tomas.
import * as T from 'three';

const { abs, floor, max, min, sign } = Math, LADO = 3, clave = (x, y, z) => ((x + 512) * 1024 + (y + 512)) * 1024 + z + 512;
/** Lo que cae en `caja`, menos `nadie`. Lo transparente (halos, humo, agua) no tapa. */
export function baldosas(e, caja, nadie) {
  const pos = [], V = [0, 1, 2].map(() => new T.Vector3()), mm = new T.Matrix4(), casillas = new Map(), en = (x) => floor(x / LADO);
  const mete = (o) => {
    if (!o.visible || nadie.has(o)) return;
    if (o.isMesh && !o.isSkinnedMesh && ![o.material].flat()[0].transparent && !o.userData.juntas) {
      const g = o.geometry, p = g.attributes.position, ix = g.index?.array, n = ix ? ix.length : p?.count ?? 0, copias = o.isInstancedMesh ? o.count : 1;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (p && g.boundingSphere.radius < 900) for (let c = 0; c < copias; c++) {
        if (o.isInstancedMesh) { o.getMatrixAt(c, mm); mm.premultiply(o.matrixWorld); } else mm.copy(o.matrixWorld);
        for (let i = 0; i < n; i += 3) {
          let dentro = false;
          for (let k = 0; k < 3; k++) { V[k].fromBufferAttribute(p, ix ? ix[i + k] : i + k).applyMatrix4(mm); dentro ||= caja.containsPoint(V[k]); }
          if (dentro) for (const q of V) pos.push(q.x, q.y, q.z);
        }
      }
    }
    for (const h of o.children) mete(h);
  };
  mete(e);
  const tri = new Float32Array(pos);
  for (let i = 0; i < tri.length; i += 9) {
    const r = [0, 1, 2].map((k) => [en(min(tri[i + k], tri[i + k + 3], tri[i + k + 6])), en(max(tri[i + k], tri[i + k + 3], tri[i + k + 6]))]);
    if ((r[0][1] - r[0][0]) * (r[1][1] - r[1][0]) * (r[2][1] - r[2][0]) > 4000) continue;
    for (let x = r[0][0]; x <= r[0][1]; x++) for (let y = r[1][0]; y <= r[1][1]; y++) for (let z = r[2][0]; z <= r[2][1]; z++) { const c = clave(x, y, z); (casillas.get(c) ?? casillas.set(c, []).get(c)).push(i); }
  }
  /** A cuántos metros choca un rayo, o Infinity. `d`, de largo uno. */
  function choca(o, d, hasta) {
    let x = en(o.x), y = en(o.y), z = en(o.z), s = 0, mejor = Infinity;
    const sx = sign(d.x) || 1, sy = sign(d.y) || 1, sz = sign(d.z) || 1, ax = abs(LADO / (d.x || 1e-9)), ay = abs(LADO / (d.y || 1e-9)), az = abs(LADO / (d.z || 1e-9));
    let tx = ((sx > 0 ? x + 1 : x) * LADO - o.x) / (d.x || 1e-9), ty = ((sy > 0 ? y + 1 : y) * LADO - o.y) / (d.y || 1e-9), tz = ((sz > 0 ? z + 1 : z) * LADO - o.z) / (d.z || 1e-9);
    while (s <= hasta) {
      const l = casillas.get(clave(x, y, z));
      if (l) for (const i of l) {
        const ux = tri[i + 3] - tri[i], uy = tri[i + 4] - tri[i + 1], uz = tri[i + 5] - tri[i + 2], wx = tri[i + 6] - tri[i], wy = tri[i + 7] - tri[i + 1], wz = tri[i + 8] - tri[i + 2];
        const px = d.y * wz - d.z * wy, py = d.z * wx - d.x * wz, pz = d.x * wy - d.y * wx, det = ux * px + uy * py + uz * pz;
        if (abs(det) < 1e-9) continue;
        const qx = o.x - tri[i], qy = o.y - tri[i + 1], qz = o.z - tri[i + 2], u = (qx * px + qy * py + qz * pz) / det;
        if (u < 0 || u > 1) continue;
        const rx = qy * uz - qz * uy, ry = qz * ux - qx * uz, rz = qx * uy - qy * ux, w = (d.x * rx + d.y * ry + d.z * rz) / det;
        if (w < 0 || u + w > 1) continue;
        const t = (wx * rx + wy * ry + wz * rz) / det;
        if (t > 0.02 && t < mejor) mejor = t;
      }
      s = min(tx, ty, tz);
      if (mejor <= s) return mejor <= hasta ? mejor : Infinity;
      if (tx <= ty && tx <= tz) { x += sx; tx += ax; } else if (ty <= tz) { y += sy; ty += ay; } else { z += sz; tz += az; }
    }
    return Infinity;
  }
  const d0 = new T.Vector3();
  return { cuantos: tri.length / 9, choca, libre: (o, q) => { d0.subVectors(q, o); const l = d0.length(); return choca(o, d0.divideScalar(l), l - 0.05) === Infinity; } };
}
