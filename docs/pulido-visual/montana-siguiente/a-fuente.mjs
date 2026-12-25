// Pasa una montaña de aquí al código del valle: `node a-fuente.mjs m-hoy [carpeta]`. Escribe los archivos ya cambiados en `carpeta` (sin ella, en valle3d/fuente, que es lo que toca el lote).
// Es el punto de partida, no el final: después se reparte lo que quedó pegado al final de cada archivo, se compila con `node compilar.mjs --app` y se prueba. Si la fuente cambió y no encuentra lo suyo, falla y no escribe nada.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), fuente = join(aqui, '../../../valle3d/fuente'), [, , vestido, carpeta] = process.argv, cambios = VESTIDOS[vestido];
if (!cambios) throw new Error(`No hay vestido «${vestido}». Están: ${Object.keys(VESTIDOS).join(', ')}`);
const salida = carpeta ? resolve(carpeta) : fuente, listos = [];
for (const [n, lista] of Object.entries(cambios)) {
  let t = await readFile(join(fuente, n), 'utf8'); const antes = t.length;
  for (const c of lista) {
    if (typeof c === 'function') { t = c(t); continue; }
    const [de, a, todos] = c;
    if (typeof de === 'string' ? !t.includes(de) : !de.test(t)) throw new Error(`${n}: no encuentro «${String(de).slice(0, 90)}»`);
    t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a);
  }
  listos.push([n, t, antes]);
}
await mkdir(salida, { recursive: true });
for (const [n, t, antes] of listos) { await writeFile(join(salida, n), t); console.log(n, `${(antes / 1024).toFixed(1)} → ${(t.length / 1024).toFixed(1)} KB`); }
console.log(`${listos.length} archivos en ${salida}`);
