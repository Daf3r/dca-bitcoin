// (Boceto 56) ¿Se atraviesa algo en los caminos de los vecinos? `node cruces.mjs m-ola-c …`: anda cada ramal de camina.js y el de A_HUERTO, y dice qué pieza de la montaña queda a menos de 0.9 m, a la altura del cuerpo;
// y a cuánto pasa el sendero de la biblioteca, del huerto y de la milpa.
import { monta } from './monta.mjs';
globalThis.MIDIENDO = true;
const PRADO = [[-16.6, 105.2], [-10, 106], [0, 105.4], [10, 104.9], [20, 105.4], [32, 104], [41, 103], [43.4, 101.7]];
const RUTAS = { prado: PRADO, loma: [[-16, 105.9], [-10, 106], [0, 104.4], [5.4, 99], [7.6, 94], [11.4, 90], [14.2, 86], [14.9, 81]], mural: [[11.4, 90], [15.4, 87], [20, 84], [21, 79.8], [21.4, 75.4]], obra: [[-17.1, 101.6], [-14.9, 99.2], [-12, 95.6], [-10.2, 92.6], [-9.6, 89.8]],
  circo: [[-16.6, 105.2], [-10, 106], [0, 107], [8, 111], [13, 114.8], [25, 114.8], [31, 110], [41, 103]], quebrada: [[10, 104.9], [18.5, 104.4], [21.8, 101], [22.6, 97], [23.7, 92.8], [24.3, 90.4], [26.7, 87.9], [28.1, 86.6], [28.45, 85.5]], laguna: [[20, 105.4], [35.9, 101.4], [34.4, 97]], poniente: [[10, 104.9], [23.4, 99], [24.4, 96]], huerto: [[-16, 105.9], [-10, 106], [-4.4, 104.8], [-0.1, 103.2], [1.2, 99.5]] };
const SITIOS = { biblioteca: [-10.8, 81, 0.1, 8.6, 5.4], huerto: [-2.2, 97.2, 0.04, 6, 4.8], milpa: [13.2, 98.6, -0.12, 9.6, 5] };
for (const k of process.argv.slice(2)) {
  if (k === 'm-ola-c') RUTAS.obra = [[-17.1, 101.6], [-15.6, 101.1], [-13.2, 99], [-10.6, 96.4], [-11.6, 93.4], [-9.8, 89.8]]; // la ola sale del sendero por su abertura
  const v = await monta(k), { T } = v, pts = [], r = v.refugios(), w = new T.Vector3(), L = v.largos.at(-1);
  for (const o of r.isObject3D ? [r] : Object.values(r)) o?.traverse?.((q) => { if (!q.isMesh || !q.geometry.attributes.position) return; q.updateWorldMatrix(true, false); const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { w.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld); if (w.z > 72 && w.x > -20 && w.x < 48) { const h = w.y - v.altura(w.x, w.z); if (h > 0.45 && h < 3.2) pts.push([w.x, w.z, w.y]); } } });
  console.log(`— ${k}`);
  for (const [n, ruta] of Object.entries(RUTAS)) { const mal = []; for (let i = 1; i < ruta.length; i++) { const [a, b] = ruta[i - 1], [c, d] = ruta[i], l = Math.hypot(c - a, d - b); for (let s = 0; s < l; s += 0.4) { const x = a + ((c - a) * s) / l, z = b + ((d - b) * s) / l, m = pts.reduce((q, p) => Math.min(q, Math.hypot(p[0] - x, p[1] - z)), 9); if (m < 0.9) mal.push([x, z, m]); } } if (mal.length) console.log(`  ${n}: algo atravesado en ${mal.length} puntos, de (${mal[0][0].toFixed(1)}, ${mal[0][1].toFixed(1)}) a (${mal.at(-1)[0].toFixed(1)}, ${mal.at(-1)[1].toFixed(1)}); lo más cerca, ${Math.min(...mal.map((q) => q[2])).toFixed(2)} m`); else console.log(`  ${n}: libre`); }
  for (const [n, [X, Z, ry, W, D]] of Object.entries(SITIOS)) { let m = [99]; for (let s = 0; s < L * 0.5; s += 0.4) { const p = v.enLargo(s).p, a = p.x - X, b = p.z - Z, d = Math.max(Math.abs(a * Math.cos(ry) - b * Math.sin(ry)) - W / 2, Math.abs(a * Math.sin(ry) + b * Math.cos(ry)) - D / 2); if (d < m[0]) m = [d, p.x, p.z]; } console.log(`  el sendero pasa a ${m[0].toFixed(1)} m de: ${n}`); }
}
