// Lo común: arma la página con el valle y los planos.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { lanza, RAIZ } from './navegador.mjs';
const V3 = `${RAIZ}valle3d/`, aqui = new URL('.', import.meta.url).pathname;
const { build } = createRequire(V3)('esbuild');
export async function abre(an, al) {
  const { outputFiles } = await build({ stdin: { contents: await readFile(aqui + 'escena.js', 'utf8'), resolveDir: V3 + 'fuente' }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
  const b = await lanza(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']);
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(600000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' ? console.error(m.text().slice(0, 900)) : m.text().startsWith('·') && console.log(m.text()));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  const quienes = await p.evaluate(([a, b]) => window.abre(a, b), [an, al]);
  await p.addScriptTag({ content: await readFile(aqui + 'planos.js', 'utf8') });
  return { b, p, quienes };
}
