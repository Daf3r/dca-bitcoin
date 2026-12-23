// La silueta de los avisos de Android (icon-insignia.png). Los demás iconos son el oso y el valle en 3D: valle3d/iconos.py (499).
// Desde la raíz, con Chromium de tests/: node scripts/generar-favicons.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../tests/package.json', import.meta.url));
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

// Android colorea por transparencia la silueta del aviso.
const insignia=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <path fill="white" fill-rule="evenodd" d="M5 12C-1 5 7-1 12 5Q16 4 20 5C25-1 33 5 27 12Q34 25 16 25T5 12
  M8 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0
  M12 17q4-2 8 0-1 4-4 4t-4-4M6 25q10 4 20 0l-1 3q-9 4-18 0Z"/>
</svg>`;

const navegador = await chromium.launch();
try {
  const p = await navegador.newPage();
  const datos = await p.evaluate(async (svg) => {
    const icono = new Image();
    icono.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await icono.decode();
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 96;
    lienzo.getContext('2d').drawImage(icono, 0, 0, 96, 96);
    return lienzo.toDataURL().split(',')[1];
  }, insignia);
  writeFileSync(new URL('../app/static/icon-insignia.png', import.meta.url), PNG.sync.write(PNG.sync.read(Buffer.from(datos, 'base64')), { deflateLevel: 9, deflateStrategy: 0, colorType: 6 }));
} finally { await navegador.close(); }
