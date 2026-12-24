// Las fotos de los seis lugares de «Próxima parada»: `node lugares.mjs <carpeta> [horas] [lugares]` (con `NAVIDAD=1`, sus luces). Cada una mide un tramo de la franja
// (fuente/lugares.js) y encaja con la siguiente. Salen en PNG con nombre `foto-lugar-<lugar>-<hora>.png`; `fotos.py` las pasa a WebP.
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LUGARES = ['faro', 'molino', 'tren', 'cristal', 'nido', 'cabina'], HORAS = { amanecer: 'amanecer', dia: 'dia', atardecer: 'tarde', noche: 'noche' };
const aqui = dirname(fileURLToPath(import.meta.url)), [, , carpeta, horas = Object.keys(HORAS).join(), cuales = LUGARES.join()] = process.argv;
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const K = Number(process.env.ESCALA ?? 2), AN = 440, AL = 415;
const entrada = `import * as T from 'three';
import { UC } from './cielo.js';
import { AG, CI, franja, NU, RECORRIDO, suelo, W } from './lugares.js';
import { LISTAS } from './horas.js';
import { LAMPARAS, U } from './materiales.js';
import { calidad, grosor, oso } from './osos.js';
import { TOMA } from './gestos.js';
calidad.detalle = 1.2;
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.CustomToneMapping;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
document.body.append(r.domElement);
const NAVIDAD = ${process.env.NAVIDAD ? 'true' : 'false'}, { E, LAMP } = franja(NAVIDAD), PASO = 0.2, cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 160);
cam.layers.enable(1);
const sol = new T.DirectionalLight(), cen = new T.HemisphereLight(), rel = new T.DirectionalLight();
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 5, far: 140 });
sol.shadow.normalBias = 0.05;
sol.shadow.bias = -0.0006;
sol.shadow.radius = 3;
E.add(sol, sol.target, cen, rel);
window.saca = (k, hora, an, al, x0 = 0, x1 = 1) => {
  const h = LISTAS[hora], cx = (k + (x0 + x1) / 2) * W, ancho = (x1 - x0) * W, alto = (ancho * al) / an, noche = h.noche;
  sol.color.copy(h.luz); sol.intensity = h.luzF; cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF;
  sol.target.position.set(cx, 1, 0); sol.position.set(cx, 1, 0).addScaledVector(h.luzDe.clone().setZ(h.luzDe.z + 0.18).normalize(), 70);
  rel.position.set(-0.7, 0.35, 0.6);
  U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.niebla); U.uNieblaD.value = noche > 0.6 ? 0.012 : 0.0145; U.uSolVista.value.set(0, -1, 0); U.uNoche.value = noche; U.uFaroles.value = h.faroles;
  U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); if (h.tinte) U.uTinte.value.copy(h.tinte);
  AG.a.value.copy(h.agua); AG.b.value.copy(h.aguaBaja); AG.luz.value.copy(h.brillo);
  NU.nube.value.copy(h.nube); NU.nubeS.value.copy(h.nubeS); NU.haciaSol.value.copy(h.luzDe);
  h.cielo.forEach((c, i) => CI.c.value[i].copy(c));
  CI.astro.value.copy(h.astro); CI.halo.value.copy(h.halo); CI.estrellas.value = h.estrellas;
  CI.sol.value.set(...{ amanecer: [39.4, 10.9, 0.95, 0.5], dia: [0, 0, 0, 0], tarde: [39.4, 10.7, 1.05, 0.6], noche: [39.4, 11.9, 0.74, 0.42] }[hora]);
  LAMPARAS.forEach((l) => l.set(0, -99, 0, 1));
  (LAMP[((k % 6) + 6) % 6] ?? []).slice(0, 8).forEach((l, i) => LAMPARAS[i + 8].set(...l));
  // La cámara mira un poco hacia abajo y sin perspectiva: así los bordes de una foto son los de la siguiente.
  const c = Math.cos(PASO), s = Math.sin(PASO), abajo = -12.4 * s, medio = abajo + alto / 2;
  cam.left = -ancho / 2; cam.right = ancho / 2; cam.top = alto / 2; cam.bottom = -alto / 2; cam.updateProjectionMatrix();
  cam.position.set(cx, medio * c + 62 * s, -medio * s + 62 * c);
  cam.lookAt(cx, medio * c, -medio * s);
  E.children[0].material.uniforms.uX.value.set(cx - ancho / 2, cx + ancho / 2); CI.y0.value = 0; CI.y1.value = alto;
  r.setPixelRatio(1); r.setSize(an, al);
  r.render(E, cam);
  return r.domElement.toDataURL('image/png');
};
// «Vivo»: lo que se mueve en cada lugar, aparte. Tres capas con la misma cámara: el fondo sin el actor, el actor solo y lo que pasa por delante
// de él (lo que está más cerca que \`corte\`). \`quien\` = { actor, corte }; con \`giro\`, la rueda en esa vuelta.
const partes = [];
E.traverse((o) => partes.push(o));
window.capa = (que, { actor, corte }, args) => {
  const antes = partes.map((o) => o.visible), esActor = (o) => { for (let q = o; q; q = q.parent) if (q.userData.actor === actor) return true; return false; };
  const cielo = E.children[0];
  for (const o of partes) if (o.isMesh || o.isInstancedMesh) {
    if (que === 'fondo' && (esActor(o) || o.userData.actor === 'haz')) o.visible = false;
    if (que === 'actor' && !esActor(o)) o.visible = false;
    if (que === 'frente' && (o === cielo || o.material.isShaderMaterial || esActor(o))) o.visible = false;
  }
  r.clippingPlanes = que === 'frente' ? [new T.Plane(new T.Vector3(0, 0, 1), -corte)] : [];
  const url = window.saca(...args);
  r.clippingPlanes = [];
  partes.forEach((o, i) => { o.visible = antes[i]; });
  return url;
};
window.gira = (a, args) => { for (const o of partes) if (o.userData.actor === 'rueda') o.rotation.z = a; return window.saca(...args); };
// «Visita»: el grupo que acaba de llegar, saludando desde el sendero, para la postal. \`quienes\` = [quien, x, z, alto, giro, t, pose].
window.visita = (k, quienes, args) => {
  grosor.value = 0.0008;
  const osos = quienes.map(([quien, x, z, alto, ry, t, pose = {}], i) => {
    const o = oso(quien, { alto, fase: i * 1.7 }), X = (k + 0.5) * W + x, { manos, ...q } = pose;
    o.obj.position.set(X, suelo(X, z) - 0.03, z); o.obj.rotation.y = ry;
    o.anima(t, { ...q, ...(manos && { manos: manos.map((m) => TOMA[m]) }) });
    E.add(o.obj);
    return o.obj;
  });
  const url = window.saca(...args);
  E.remove(...osos);
  return url;
};
window.recorrido = () => { const s = Math.sin(PASO), c = Math.cos(PASO); return RECORRIDO.map(([x, y, z]) => [x / W, -(y * c - z * s) / W]); };
void UC;
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1200)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  const VIVO = { faro: { actor: 'velero', corte: -8 }, tren: { actor: 'tren', corte: -1.9 }, nido: { actor: 'nubes', corte: -4.2 }, cabina: { actor: 'cabina', corte: 0 } }, FRAMES = 16;
  const grupo = (x, alto = 3.2, gira = 0, z = 10, t = 2.2) => (l) => { const s = alto / 3; return [[`caminante-${l}`, x, z, alto, gira - 0.12, t, { saluda: 1 }], ['camisita', x - 2.05 * s, z + 0.35, 2.7 * s, gira + 0.2, t, {}], ['chiquitin', x + 1.9 * s, z + 0.45, 2.2 * s, gira - 0.32, 3.1, { saluda: 1 }]]; };
  // Dónde empieza y cuánto abarca la vista (1 = un tramo de la franja), a qué hora y dónde se paran los tres.
  const VISITA = {
    faro: ['noche', -0.12, 1.34, grupo(6.6, 3.9)], molino: ['dia', -0.08, 1.12, grupo(-4.6, 3.4, 0.1)], tren: ['amanecer', -0.1, 1.2, grupo(-5.5, 3.6, 0.1)],
    cristal: ['atardecer', -0.05, 1.12, grupo(4.6, 3.4)], nido: ['noche', -0.21, 1.38, grupo(-5.6, 4.1, 0.1)], cabina: ['dia', -0.06, 1.16, grupo(2.7, 3.5)],
  };
  const guarda = async (n, url) => writeFile(resolve(carpeta, `${n}.png`), Buffer.from(url.split(',')[1], 'base64'));
  if (process.env.VISITA) {
    for (const l of cuales.split(',')) {
      const [suya, x, ancho, trio] = VISITA[l], h = process.env.HORA || suya;
      await guarda(`foto-visita-${l}${process.env.HORA ? `-${h}` : ''}`, await p.evaluate(([k, t, a]) => window.visita(k, t, a), [LUGARES.indexOf(l), trio(l), [LUGARES.indexOf(l), HORAS[h], 772 * K, 394 * K, x, x + ancho]]));
    }
  } else for (const h of horas.split(',')) {
    // «franja»: las seis seguidas en una sola imagen, para revisarlas.
    if (cuales === 'franja') { for (const k of [0, 3]) await guarda(`franja-${h}-${k}${process.env.NAVIDAD ? '-navidad' : ''}`, await p.evaluate(([k, q, an, al]) => window.saca(k, q, an, al, 0, 3), [k, HORAS[h], AN * 3, AL])); continue; }
    // «vivo»: las capas de lo que se mueve; `fotos.py` las junta en `vivo-<lugar>-<hora>.webp`.
    if (process.env.VIVO) {
      const x = process.env.NAVIDAD ? '-navidad' : '';
      for (const l of cuales.split(',')) {
        const args = [LUGARES.indexOf(l), HORAS[h], AN * K, AL * K];
        if (VIVO[l]) for (const que of l === 'cabina' ? ['fondo', 'actor'] : ['fondo', 'actor', 'frente']) await guarda(`vivo-${l}-${h}${x}-${que}`, await p.evaluate(([q, v, a]) => window.capa(q, v, a), [que, VIVO[l], args]));
        if (l === 'molino') for (let i = 0; i < FRAMES; i++) await guarda(`vivo-${l}-${h}${x}-${i}`, await p.evaluate(([g, a]) => window.gira(g, a), [(-Math.PI / 4) * (i / FRAMES), args]));
        if (l === 'cabina') console.log('recorrido', JSON.stringify(await p.evaluate(() => window.recorrido())));
      }
      continue;
    }
    for (const l of cuales.split(',')) await guarda(`foto-lugar-${l}-${h}${process.env.NAVIDAD ? '-navidad' : ''}`, await p.evaluate(([k, q, an, al]) => window.saca(k, q, an, al), [LUGARES.indexOf(l), HORAS[h], AN * K, AL * K]));
  }
} finally { await b.close(); }
