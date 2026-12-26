// El último paso de la página: `node primera.mjs && node reino.mjs && node remiendo-pagina.mjs && node cierra.mjs`.
// Mete los contornos dentro del HTML. Son trece dibujos de 8 KB, y la página en línea admite 512 archivos.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('./pagina/', import.meta.url);
let t = await readFile(new URL('archivo.html', P), 'utf8');
for (const [, u] of [...t.matchAll(/src="(img\/contorno\/[^"]+\.webp)"/g)]) t = t.replaceAll(`src="${u}"`, `src="data:image/webp;base64,${(await readFile(new URL(u, P))).toString('base64')}"`);
await writeFile(new URL('archivo.html', P), t);
