// (773, 777) Mallas reales de cada mapa. Solo se simula el lienzo que
// reciben las letras. Las aristas se prueban contra las caras en ambos sentidos.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../valle3d/mundos.mjs';

const fuente = fileURLToPath(new URL('../valle3d/fuente', import.meta.url));
const vacio = new Proxy(() => vacio, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : vacio });
globalThis.document = { createElement: () => vacio, createElementNS: () => vacio, hidden: false, fonts: { status: 'loaded' } };
export async function carga(mapa, otras = '') {
  process.env.MUNDO = mapa === 'valle' ? '' : mapa;
  const { outputFiles } = await build({
    stdin: { resolveDir: fuente, contents: `
      export * as T from 'three';
      export { obra, olvida } from './util.js';
      export { mallaTerreno } from './terreno.js';
      export { faroles } from './faroles.js';
      import './aparte.js'; // primero, como en montar.js: el tren lo pide mientras se arma lo demás (876)
      export { sitios } from './postes.js';
      export { refugios, caminoEncendido } from './ladera.js';
      export { enSolar, enObra } from './obra.js';
      export { mapa, ruta, paseo } from './camina.js';
      export { pueblo, PUERTAS } from './pueblo.js';
      export { navidad } from './navidad.js';
      export { vegetacion } from './vegetacion.js';
      export { posa } from './posa.js';
      ${otras}` },
    write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
  });
  const carpeta = await mkdtemp(join(tmpdir(), 'paisaje-'));
  try {
    const ruta = join(carpeta, 'modelo.mjs');
    await writeFile(ruta, outputFiles[0].text);
    return await import(pathToFileURL(ruta).href);
  } finally {
    await rm(carpeta, { recursive: true });
  }
}

export function medidas(T) {
  const vec = (...p) => new T.Vector3(...p), radio = new T.Ray(), punto = vec();
  const zona = (x, y, z, a, h = a, d = a) => new T.Box3(vec(x - a, y - h, z - d), vec(x + a, y + h, z + d));
  const muestra = (g, m) => ({ p: m ? g.attributes.position.clone().applyMatrix4(m) : g.attributes.position, ix: g.index?.array, dato: g.attributes.dato });
  function mallas(...grupos) {
    const res = [];
    for (const grupo of grupos) {
      grupo.updateMatrixWorld(true);
      grupo.traverseVisible(o => {
        if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) res.push(muestra(o.geometry, o.matrixWorld));
      });
    }
    return res;
  }
  function caras(todo, donde) {
    const { min: a, max: b } = donde, lista = [];
    for (const { p, ix } of todo) {
      for (let k = 0, n = ix?.length ?? p.count; k < n; k += 3) {
        const i = ix ? ix[k] : k, j = ix ? ix[k + 1] : k + 1, l = ix ? ix[k + 2] : k + 2;
        if (Math.min(p.getX(i), p.getX(j), p.getX(l)) > b.x || Math.max(p.getX(i), p.getX(j), p.getX(l)) < a.x ||
            Math.min(p.getZ(i), p.getZ(j), p.getZ(l)) > b.z || Math.max(p.getZ(i), p.getZ(j), p.getZ(l)) < a.z ||
            Math.min(p.getY(i), p.getY(j), p.getY(l)) > b.y || Math.max(p.getY(i), p.getY(j), p.getY(l)) < a.y) continue;
        const tri = [i, j, l].map(q => vec().fromBufferAttribute(p, q));
        lista.push({ tri, caja: new T.Box3().setFromPoints(tri) });
      }
    }
    return lista;
  }
  const caja = m => new T.Box3().setFromBufferAttribute(m.p);
  function cruces(m, alrededor, alTocar) {
    const todo = caja(m), cerca = alrededor.filter(t => todo.intersectsBox(t.caja)), hits = [];
    if (!cerca.length) return hits;
    const corta = (a, b) => {
      for (let i = 0; i < 3; i++) {
        radio.origin.copy(a[i]);
        const d = radio.direction.subVectors(a[(i + 1) % 3], a[i]).length();
        if (!d) continue;
        radio.direction.divideScalar(d);
        if (radio.intersectTriangle(b[0], b[1], b[2], false, punto) && punto.distanceTo(radio.origin) <= d + 1e-7) {
          hits.push(punto.y);
          alTocar?.(punto);
        }
      }
    };
    for (const a of caras([m], todo)) for (const b of cerca) if (a.caja.intersectsBox(b.caja)) { corta(a.tri, b.tri); corta(b.tri, a.tri); }
    return hits;
  }
  return { vec, radio, punto, zona, muestra, mallas, caras, caja, cruces };
}
