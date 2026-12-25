// Dónde cae cada cosa del río de los meses (493) en su lámina de 640 × 480: `node puertos.mjs <tomas.json>` escribe, con la cámara de la toma
// `foto-gal-rio`, la luz de cada farol, el centro de cada letrero, por dónde baja el agua y en qué parte del recorrido queda cada muelle. Es lo
// que lleva `app/static/arte-viajes.js`; con `--canoas` da las doce tomas de la canoa, una por muelle.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), toma = JSON.parse(await readFile(process.argv[2], 'utf8')).find((t) => t.nombre === 'foto-gal-rio').vista;
const { outputFiles } = await build({ stdin: { contents: "export * from './galeria.js'; export * as T from 'three';", resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'esm', platform: 'node', logLevel: 'warning' });
const { puerto, letrero, LINEA, T } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const { an, al, x, y, d, sube, lente, lugar } = toma, { s, z: dz } = lugar[0], cam = new T.PerspectiveCamera(lente, an / al, 1, 9000);
cam.position.set(x, y + d * sube, d);
cam.lookAt(x, y, 0);
cam.updateMatrixWorld();
/** De metros del río a la lámina. */
const en = (a, b, c) => { const v = new T.Vector3(a * s, b * s, c * s + dz).project(cam); return [v.x * an / 2 + an / 2, al / 2 - v.y * al / 2].map((n) => Math.round(n * 10) / 10); };
// En la vuelta de abajo la canoa va más al centro del río y un poco antes del muelle: así no tapa los faroles, que ahí quedan delante.
const muelles = Array.from({ length: 12 }, (_, i) => {
  const { p, n, t, k, giro } = puerto(i), abajo = i > 7, ry = Math.atan2(n.x, n.z), C = Math.cos(ry), S = Math.sin(ry), bx = p.x + n.x * 5.1, bz = p.z + n.z * 5.1, [lx, lz] = letrero(i);
  return { i, k, giro, p, n, bote: abajo ? { x: p.x - 1.7 * n.x - 2.4 * t.x, z: p.z - 1.7 * n.z - 2.4 * t.z } : p, farol: en(bx + 2.5 * C + 1.4 * S, 6.35, bz - 2.5 * S + 1.4 * C), pie: en(bx, 0.5, bz), letrero: en(lx, 2.7, lz) };
});
if (process.argv.includes('--canoas')) {
  console.log(JSON.stringify(muelles.map(({ i, bote, giro }) => ({ i, x: bote.x * s, z: bote.z * s + dz, y: -0.34 * s, ry: giro }))));
} else {
  console.log(JSON.stringify({ faroles: muelles.map((m) => m.farol), letreros: muelles.map((m) => m.letrero), pies: muelles.map((m) => m.pie), agua: LINEA.filter((_, i) => i % 6 === 0).map((q) => en(q.x, -0.34, q.z)), canoas: muelles.map(({ bote }) => en(bote.x, 1.2, bote.z)), en: muelles.map((m) => Math.round((m.k / 420) * 1000) / 1000) }));
}
