// El servidor entrega el módulo ya construido. Node solo hace falta para actualizar Pixi.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
// El adaptador "unsafe-eval" de Pixi sustituye la compilación dinámica para
// CSP estricta. Evitar plantillas multilínea mantiene intactos los shaders
// frente al recorte de comentarios que aplica Flask.
const resultado = await build({
  stdin: {
    contents: `import 'pixi.js/unsafe-eval';
      import 'pixi.js/filters';
      export { Container, WebGLRenderer, Texture, Sprite, Filter, GlProgram, defaultFilterVert } from 'pixi.js';`,
    resolveDir: process.cwd(),
  },
  write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, metafile: true,
  legalComments: 'inline', supported: { 'template-literal': false },
});
const paquetes = new Set(Object.keys(resultado.metafile.inputs).map((ruta) => ruta.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean));
const avisos = [];
for (const nombre of [...paquetes].sort()) {
  const dir = 'node_modules/' + nombre;
  const { version } = JSON.parse(await readFile(dir + '/package.json'));
  const licencia = await readFile(dir + (nombre === 'colord' ? '/LICENSE.md' : '/LICENSE'), 'utf8');
  avisos.push(nombre + ' ' + version + '\n' + licencia.trimEnd().replace(/[ \t]+$/gm, ''));
}
await writeFile('../app/static/pixi-valle.js', ';/*!\n' + avisos.join('\n') + '\n*/\n' + resultado.outputFiles[0].text);
