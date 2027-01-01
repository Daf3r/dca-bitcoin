// (604) Las láminas del libro que cobran vida: `node vivas.mjs <carpeta> [escena,escena…]` y después `python3 vivas.py <carpeta>`.
// Cada lámina de `vivas.json` se retrata muchas veces, una décima después de otra, con la misma cámara de `libro.json`. El que ya saludaba da dos
// vueltas de mano (16 cuadros, que empalman); el que no, levanta el brazo, saluda y lo baja (28). `caja` es un trozo del fondo: la
// cascada lleva cuadros de más para fundir el final con el principio; una bandera (`ondea`) da una vuelta justa en 22.
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alModo } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , carpeta, solo] = process.argv;
const lee = async (n) => JSON.parse(await readFile(join(aqui, n), 'utf8'));
const libro = Object.fromEntries((await lee('libro.json')).map(alModo).map((x) => [x.nombre.replace('lamina-', ''), x]));
/** Una vuelta de mano dura 0.748 s (gestos.js): dos, en 16 cuadros. */
export const PASO = (2 * 0.748) / 16;
/** Lo que tarda el paño en volver a estar igual (camino.js: banderas). El de un mapa con otro ritmo va en `onda`. */
const ONDA = (2 * Math.PI) / 3.1;
const suave = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const lista = [], suyas = process.env.MUNDO ? await lee(`vivas-${process.env.MUNDO}.json`).catch(() => ({})) : {}; // (656) lo que en ese mapa ondea en otro sitio, o no
for (const { de, capas } of await lee('vivas.json')) {
  if (solo && !solo.split(',').includes(de)) continue;
  for (const [n, op] of Object.entries({ ...capas, ...suyas[de] })) {
    if (!op) continue;
    for (let k = 0; k < (op.saluda ? 16 : op.ondea ? 22 : op.caja ? 20 : 28); k++) {
      const x = structuredClone(libro[de]), f = x.foto;
      x.nombre = `viva-${de}-${n}-${String(k).padStart(2, '0')}`;
      f.capas = [f.capas[Number(n)]];
      if (op.ondea) { f.vuelta = f.t; f.t += (k * (op.onda ?? ONDA)) / 22; }
      else if (op.caja) f.t += k * PASO;
      f.reparto.osos.forEach((o, i) => {
        const j = k - (op.desde ?? 0);
        o.t = (o.t ?? 1) + k * PASO;
        o.pose = { ...o.pose };
        // Un parpadeo: se cierran y se abren en tres cuadros. Nunca en el primero, que es la lámina quieta.
        const cierra = { 5: 0.45, 6: 0.8, 7: 0.45 }[k - i * 2] ?? { 20: 0.45, 21: 0.8, 22: 0.45 }[k + i * 2];
        if (cierra) o.pose.duerme = cierra;
        if (!op.saluda && !op.caja && (op.quien ?? [i]).includes(i)) Object.assign(o.pose, { brazo: op.brazo, saluda: suave(j / 5) * (1 - suave((j - 15) / 6)) });
      });
      lista.push(x);
    }
  }
}
await mkdir(carpeta, { recursive: true });
const ruta = resolve(carpeta, `lista-${solo ?? 'todo'}.json`);
await writeFile(ruta, JSON.stringify(lista));
process.exit(spawnSync('node', [join(aqui, 'postales.mjs'), ruta, carpeta], { stdio: 'inherit' }).status ?? 1);
