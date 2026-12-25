// La sierra de los años de Historia (488): `node cerros.mjs <carpeta> [horas] [formas]`. Cada cerro sale en PNG sin fondo (`foto-cerro-<forma>-<hora>.png`),
// con su base en la misma línea, y el llano aparte (`foto-llano-<hora>.png`). Después, `python3 cerros.py <carpeta>`. Necesita Playwright (o CHROME).
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const HORAS = { dia: 'dia', tarde: 'tarde', noche: 'noche' }, FORMAS = ['loma-a', 'loma-b', 'cerro-a', 'cerro-b', 'pico-a', 'pico-b', 'llano'];
const aqui = dirname(fileURLToPath(import.meta.url)), [, , carpeta, horas = Object.keys(HORAS).join(), cuales = FORMAS.join()] = process.argv, K = Number(process.env.ESCALA ?? 2);
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const entrada = `import * as T from 'three';
import { cerro, FORMAS, llano } from './cerros.js';
import { LISTAS } from './horas.js';
import { LAMPARAS, U } from './materiales.js';
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
document.body.append(r.domElement);
const E = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400), sol = new T.DirectionalLight(), cen = new T.HemisphereLight(), rel = new T.DirectionalLight(), hechos = {}, PASO = 0.13;
sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.normalBias = 0.08; sol.shadow.bias = -0.0005; sol.shadow.radius = 3;
Object.assign(sol.shadow.camera, { left: -52, right: 52, top: 46, bottom: -46, near: 5, far: 220 });
E.add(sol, sol.target, cen, rel);
window.saca = (que, hora, k) => {
  const h = LISTAS[hora], esLlano = que === 'llano', f = FORMAS[que], ancho = esLlano ? 200 : f.an * 2.5, arriba = esLlano ? 24 : f.alto + (f.alto > 12 ? 1.5 : 5.5), abajo = esLlano ? 7 : 6.5, px = esLlano ? 1500 : Math.round(ancho * 7.4);
  for (const o of Object.values(hechos)) o.visible = false;
  hechos[que] ??= (() => { const o = esLlano ? llano(130) : cerro(que).obj; E.add(o); return o; })();
  hechos[que].visible = true;
  sol.color.copy(h.luz); sol.intensity = h.luzF; cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF;
  sol.target.position.set(0, 8, 0); sol.position.set(0, 8, 0).addScaledVector(h.luzDe.clone().setX(-h.luzDe.x).setZ(h.luzDe.z + 0.25).normalize(), 110); rel.position.set(0.7, 0.35, 0.6);
  U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.niebla); U.uNieblaD.value = esLlano ? 0.0042 : 0.0004; U.uSolVista.value.set(0, -1, 0); U.uNoche.value = h.noche; U.uFaroles.value = h.faroles;
  U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); if (h.tinte) U.uTinte.value.copy(h.tinte);
  LAMPARAS.forEach((l) => l.set(0, -99, 0, 1));
  // La brasa del sendero, del mismo ámbar a cualquier hora (cerros.py aclara la tarde y la noche).
  hechos[que].traverse((o) => { if (o.material?.isMeshBasicMaterial) o.material.color.set({ dia: '#ffb347', tarde: '#eea03e', noche: '#d98a33' }[hora]); });
  r.toneMappingExposure = h.exp;
  // Sin perspectiva y un poco desde arriba: la altura del dibujo es la del cerro.
  const paso = esLlano ? 0.045 : PASO, c = Math.cos(paso), s = Math.sin(paso), lejos = esLlano ? 45 : 120, alto = arriba + abajo, medio = (arriba - abajo) / 2;
  cam.left = -ancho / 2; cam.right = ancho / 2; cam.top = alto / 2; cam.bottom = -alto / 2; cam.updateProjectionMatrix();
  cam.position.set(0, medio * c + lejos * s, -medio * s + lejos * c); cam.lookAt(0, medio * c, -medio * s);
  r.setPixelRatio(k); r.setSize(px, Math.round((px * alto) / ancho)); r.render(E, cam);
  return r.domElement.toDataURL('image/png');
};
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1200)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  for (const q of cuales.split(',')) for (const h of horas.split(',')) {
    const url = await p.evaluate((a) => window.saca(...a), [q, HORAS[h], K]);
    await writeFile(resolve(carpeta, `foto-${q === 'llano' ? q : `cerro-${q}`}-${h}.png`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(q, h);
  }
} finally { await b.close(); }
