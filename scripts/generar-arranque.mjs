// Genera las imágenes de arranque del iPhone (`apple-touch-startup-image`, idea 40) y su bloque de <link> en index.html y login.html.
// Uso (desde la raíz; necesita Playwright de tests/): node scripts/generar-arranque.mjs CARPETA
// Cuando salga un iPhone con otra pantalla, añádelo a DISPOSITIVOS y vuelve a correrlo. iOS elige la imagen por el tamaño exacto de la
// pantalla, así que cada modelo nuevo necesita su entrada. La foto es el valle en 3D de noche (499), la que sale de `node postales.mjs arranque.json CARPETA` en valle3d/.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ESTATICOS = path.join(AQUI, '..', 'app', 'static');
const require = createRequire(path.join(AQUI, '..', 'tests', 'package.json'));
const { chromium } = require('playwright');

// [ancho, alto, factor de pantalla] en puntos CSS (portrait) y los modelos que lo usan
export const DISPOSITIVOS = [
  [440, 956, 3], // iPhone 16 Pro Max
  [430, 932, 3], // 15 Pro Max, 15 Plus, 14 Pro Max
  [428, 926, 3], // 14 Plus, 13 Pro Max, 12 Pro Max
  [402, 874, 3], // 16 Pro
  [393, 852, 3], // 16, 15, 15 Pro, 14 Pro
  [390, 844, 3], // 14, 13, 13 Pro, 12, 12 Pro
  [414, 896, 3], // 11 Pro Max, XS Max
  [414, 896, 2], // 11, XR
  [375, 812, 3], // X, XS, 11 Pro, 13 mini, 12 mini
  [414, 736, 3], // 8 Plus, 7 Plus, 6s Plus
  [375, 667, 2], // 8, 7, 6s, SE (2.ª y 3.ª)
  [320, 568, 2], // SE (1.ª)
];

const carpeta = process.argv[2];
if (!carpeta) throw new Error('Falta la carpeta con arranque.png: node valle3d/postales.mjs valle3d/arranque.json CARPETA');
const enBase64 = (ruta) => fs.readFileSync(ruta).toString('base64');
const fuente = enBase64(path.join(ESTATICOS, 'fonts', 'fraunces.woff2')), foto = enBase64(path.join(carpeta, 'arranque.png'));
/** El valle de noche a pantalla completa y, en su cielo, el nombre de la app. */
const escena = (W, H) => `<img src="data:image/png;base64,${foto}" style="position:absolute;width:${W}px;height:${H}px;object-fit:cover"><p style="position:absolute;left:0;right:0;top:${H * 0.155}px;margin:0;text-align:center;font:500 ${W * 0.105}px/1.2 Fraunces;color:#f6eddb">Libro <b style="color:#ff9a3c">DCA</b></p>`;

const navegador = await chromium.launch();
const bloque = [];
try {
  for (const [w, h, d] of DISPOSITIVOS) {
    const W = w * d, H = h * d;
    const pagina = await navegador.newPage({ viewport: { width: W, height: H } });
    await pagina.setContent(`<style>@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fuente}) format("woff2");font-weight:100 900}html,body{margin:0;background:#0a1322}svg{display:block}</style>${escena(W, H)}`);
    await pagina.evaluate(() => document.fonts.ready);
    const nombre = `arranque-${W}x${H}.jpg`;
    await pagina.screenshot({ path: path.join(ESTATICOS, nombre), type: 'jpeg', quality: 80 });
    await pagina.close();
    bloque.push(`<link rel="apple-touch-startup-image" href="/${nombre}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)">`);
    console.log(nombre, `${(fs.statSync(path.join(ESTATICOS, nombre)).size / 1024).toFixed(0)} KB`);
  }
} finally {
  await navegador.close();
}
// Reescribe el bloque entre marcas en las dos páginas.
for (const f of ['index.html', 'login.html']) {
  const ruta = path.join(ESTATICOS, f);
  const html = fs.readFileSync(ruta, 'utf8');
  const marca = /<!-- arranque:inicio[^>]*-->[\s\S]*?<!-- arranque:fin -->/;
  const nuevo = `<!-- arranque:inicio (generado por scripts/generar-arranque.mjs) -->\n${bloque.join('\n')}\n<!-- arranque:fin -->`;
  fs.writeFileSync(ruta, marca.test(html) ? html.replace(marca, nuevo) : html.replace('<link rel="apple-touch-icon" href="/apple-touch-icon.png">', `<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n${nuevo}`));
}
