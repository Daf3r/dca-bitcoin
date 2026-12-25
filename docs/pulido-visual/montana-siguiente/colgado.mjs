// Si lo que se cuelga en las fiestas del reino roza el muro: por cada paño y cada guirnalda, cuánto aire le queda detrás. `node colgado.mjs m-reino-b`.
// Un paño cuelga bien con 0.05 m o más en todo su largo, también al mecerse (se aparta del muro, nunca se le mete); con más de 1.5, flota.
import { monta } from './monta.mjs';

globalThis.MIDIENDO = true;
const v = await monta(process.argv[2] ?? 'm-reino-b', "export { colgaderos, sitiosDePano } from './navidad.js'; export { ANCLAS } from './camino.js';"), { T } = v, mat = new T.MeshBasicMaterial({ side: T.DoubleSide }), mallas = [new T.Mesh(v.mallaTerreno(), mat)];
const mete = (o) => o?.traverse?.((q) => { if (q.isMesh && !q.isInstancedMesh && !q.material.transparent) { q.updateWorldMatrix(true, false); const m = new T.Mesh(q.geometry, mat); m.applyMatrix4(q.matrixWorld); m.updateMatrixWorld(); mallas.push(m); } });
const r = v.refugios(); for (const o of r.isObject3D ? [r] : Object.values(r)) mete(o); mete(v.rio());
const ray = new T.Raycaster(), aire = (x, y, z, nx, nz) => { ray.set(new T.Vector3(x + nx * 3, y, z + nz * 3), new T.Vector3(-nx, 0, -nz)); const h = ray.intersectObjects(mallas, false)[0]; return h ? h.distance - 3 : 99; };
const separa = []; // lo que le falta a cada uno para quedar a 0.12; lo que está más de 0.9 por delante no es el muro (una antorcha, un pino)
for (const [i, [x, y, z, ry, w, h]] of v.sitiosDePano(true).entries()) {
  const nx = Math.sin(ry), nz = Math.cos(ry), f = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.min(...[-0.5, 0, 0.5].map((u) => aire(x + nz * u * w, y - 0.1 - t * h, z - nx * u * w, nx, nz)))), hasta = [0, 0.5, 1].map((t) => Math.max(...[-0.5, 0, 0.5].map((u) => aire(x + nz * u * w, y - 0.1 - t * h, z - nx * u * w, nx, nz))));
  { let p = 9; for (let t = 0; t <= 1; t += 0.05) for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) { const q = aire(x + nz * u * w, y - 0.1 - t * (h + (1 - Math.abs(u) * 2) * w * 0.42), z - nx * u * w, nx, nz); if (q > -0.9) p = Math.min(p, q); } separa.push(+Math.max(0, 0.12 - p).toFixed(2)); }
  console.log(`paño ${i} en ${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}: menos aire, de arriba abajo, ${f.map((q) => q.toFixed(2)).join(' ')}; más aire, ${hasta.map((q) => q.toFixed(1)).join(' ')}${Math.min(...f) < 0.05 ? '  << se mete' : ''}`);
}
console.log('SEPARA, sumar:', JSON.stringify(separa));
// Las guirnaldas: el punto más hundido de cada tramo, y cuánto hay que hacer salir la panza para librarlo.
const G = v.colgaderos(), mal = []; for (const [i, [a, b]] of G.entries()) { let p = 9; for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) { const k = 4 * t * (1 - t), s = (a.panza ?? 0) * k, n = Math.hypot(a[3] + b[3], a[4] + b[4]) || 1, nx = (a[3] + b[3]) / n, nz = (a[4] + b[4]) / n, q = aire(a[0] + (b[0] - a[0]) * t + s * nx, a[1] + (b[1] - a[1]) * t - 0.42 * k, a[2] + (b[2] - a[2]) * t + s * nz, nx, nz); if (q > -1.4) p = Math.min(p, q / k); } if (p < 0.12) mal.push([i, +(0.14 - p).toFixed(2)]); }
console.log(`guirnaldas: ${G.length}; rozan el muro: ${mal.length}. PANZAS, sumar:`, JSON.stringify(mal));
