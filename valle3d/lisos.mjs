// Pinta en rojo lo que se ve liso en una foto, para no fiarse solo del ojo («nada liso», 869). No juzga: el cielo, las nubes, el agua quieta y la piel de los osos siempre salen en rojo.
//   primero, las fotos, con cualquiera de las herramientas que retratan un mapa (rincones, lugares, postales)
//   node lisos.mjs /tmp/fotos [--umbral 0.9] [--solo plaza]    y por cada una deja al lado su `-liso.png` y dice qué parte sale lisa
// Cómo lo mira: cuánto se aparta cada punto de sus vecinos (5 × 5), promediado en 13 × 13 y comparado con lo claro que es ahí. Con menos del umbral (en %), es liso.
// Las fotos, a su tamaño y de cerca: de lejos cualquier canto cuenta como detalle.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values: o, positionals: [carpeta] } = parseArgs({ allowPositionals: true, options: { umbral: { type: 'string', default: '0.9' }, solo: { type: 'string', default: '' } } });
if (!carpeta) throw new Error('Falta la carpeta de las fotos: node lisos.mjs <carpeta>');
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(dirname(fileURLToPath(import.meta.url)), '../tests/'))('playwright');
const fotos = (await readdir(carpeta)).filter((f) => /\.(png|jpg|webp)$/.test(f) && !/-liso\.png$/.test(f) && f.match(o.solo)).sort();
const b = await chromium.launch();
try {
  const p = await b.newPage();
  for (const f of fotos) {
    const tipo = f.split('.').pop() === 'jpg' ? 'jpeg' : f.split('.').pop(), url = `data:image/${tipo};base64,${(await readFile(join(carpeta, f))).toString('base64')}`;
    const { rojo, parte } = await p.evaluate(async ([url, umbral]) => {
      const i = new Image(); i.src = url; await i.decode();
      const W = i.width, H = i.height, n = W * H, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(i, 0, 0);
      const im = g.getImageData(0, 0, W, H), A = im.data, L = new Float32Array(n), lim = (v, m) => Math.min(m, Math.max(0, v));
      for (let k = 0; k < n; k++) L[k] = 0.3 * A[k * 4] + 0.59 * A[k * 4 + 1] + 0.11 * A[k * 4 + 2];
      /** El promedio de cada punto con los que tiene a `r` de distancia: primero por filas y después por columnas. */
      const media = (F, r) => {
        const pasa = (E, largo, cuantos, salto, fila) => { const s = new Float32Array(n); for (let a = 0; a < cuantos; a++) { let t = 0; for (let j = -r; j <= r; j++) t += E[a * fila + lim(j, largo - 1) * salto]; for (let j = 0; j < largo; j++) { s[a * fila + j * salto] = t / (2 * r + 1); t += E[a * fila + lim(j + r + 1, largo - 1) * salto] - E[a * fila + lim(j - r, largo - 1) * salto]; } } return s; };
        return pasa(pasa(F, W, H, 1, W), H, W, W, 1);
      };
      const M = media(L, 2), D = media(L.map((v, k) => Math.abs(v - M[k])), 6);
      let lisos = 0;
      for (let k = 0; k < n; k++) {
        const liso = (D[k] / (12 + L[k])) * 100 < umbral, gris = L[k] * 0.55;
        if (liso) lisos++;
        A[k * 4] = liso ? 255 : gris; A[k * 4 + 1] = liso ? 40 : gris; A[k * 4 + 2] = liso ? 60 : gris;
      }
      g.putImageData(im, 0, 0);
      return { rojo: c.toDataURL('image/png'), parte: lisos / n };
    }, [url, Number(o.umbral)]);
    await writeFile(join(carpeta, f.replace(/\.\w+$/, '-liso.png')), Buffer.from(rojo.split(',')[1], 'base64'));
    console.log(`${f.padEnd(48)} ${(parte * 100).toFixed(1).padStart(5)} % liso`);
  }
} finally { await b.close(); }
