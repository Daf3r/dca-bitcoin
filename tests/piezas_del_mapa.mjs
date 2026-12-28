// (776, 778) Probar la fuente de cada mapa en Node, con los nombres de los
// archivos y las líneas legibles si una pieza se cae al ejecutar el ensayo.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../valle3d/mundos.mjs';

export async function piezasDelMapa(mundo, fuentes) {
  const antes = process.env.MUNDO;
  const carpeta = await mkdtemp(join(tmpdir(), 'piezas-'));
  try {
    process.env.MUNDO = mundo;
    const { outputFiles } = await build({
      stdin: { contents: fuentes, resolveDir: fileURLToPath(new URL('../valle3d/fuente/', import.meta.url)) },
      write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
    });
    const archivo = join(carpeta, (mundo || 'valle') + '.mjs');
    await writeFile(archivo, outputFiles[0].text);
    return await import(pathToFileURL(archivo).href);
  } finally {
    if (antes == null) delete process.env.MUNDO;
    else process.env.MUNDO = antes;
    await rm(carpeta, { recursive: true });
  }
}
