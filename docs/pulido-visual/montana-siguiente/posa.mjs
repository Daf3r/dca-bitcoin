// Dónde se posan el gato y los pájaros: qué hay debajo de cada sitio de la app, con un rayo desde arriba. `node posa.mjs hoy m-puerto`.
// Por cada sitio, la altura de la app, lo que encuentra el rayo y la diferencia. Más de 0.05 flota; menos de −0.05, se hunde.
import './lienzo.mjs';
import { monta } from './monta.mjs';
import { VESTIDOS } from './vestidos.mjs';

globalThis.MIDIENDO = true; VESTIDOS.hoy ??= {};
/** [nombre, x, y, z] con las cifras de la app: rutas.js, escondite.js y app/static/gato.js. */
export const SITIOS = [
  ['cumbrera 1', -30.4, 5.3, 91.95], ['cumbrera 2', -32, 5.28, 91.95], ['cumbrera 3', -28.9, 4.88, 91.95], ['zanate 1', -32.2, 5.28, 91.95], ['zanate 2', -30.2, 5.3, 91.95], ['zanate 3', -28.8, 4.9, 91.95], ['tecolote', -31, 5.3, 91.95],
  ['gato, panadería', -30.35, 5.5, 91.6], ['gato, baja 1', -30.35, 3.95, 89.6], ['gato, toldo', -29.55, 3.04, 97.42], ['gato, al fondo', -22.2, 5.8, 68.6], ['gato, al fondo, baja', -22.2, 4.2, 66.6], ['gato, kiosco', -45.3, 1.28, 97.6],
];
if (process.argv[1].endsWith('posa.mjs')) for (const k of process.argv.slice(2)) {
  const v = await monta(k, "export { pueblo } from './pueblo.js';"), { T } = v, mat = new T.MeshBasicMaterial({ side: T.DoubleSide }), mallas = [], P = v.pueblo();
  const mete = (o) => o?.traverse?.((q) => { if (q.isMesh && !q.isInstancedMesh && !q.material.transparent && q.geometry.attributes.position.count > 2) { q.updateWorldMatrix(true, false); const m = new T.Mesh(q.geometry, mat); m.applyMatrix4(q.matrixWorld); m.updateMatrixWorld(); mallas.push(m); } });
  for (const o of P.isObject3D ? [P] : Object.values(P)) mete(o);
  const ray = new T.Raycaster(), abajo = (x, y, z) => { ray.set(new T.Vector3(x, y, z), new T.Vector3(0, -1, 0)); return ray.intersectObjects(mallas, false)[0]?.point.y; };
  console.log(`\n${k}: ${mallas.length} mallas`);
  for (const [n, x, y, z] of SITIOS) { const h = abajo(x, n.includes('kiosco') ? 2.4 : 12, z); console.log(n.padEnd(22), 'app', y.toFixed(2), ' hay', h?.toFixed(2) ?? '—', ' diferencia', h === undefined ? '—' : (y - h).toFixed(2)); }
}
