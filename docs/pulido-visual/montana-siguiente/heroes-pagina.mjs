// Envuelve la sección de los diez héroes (pagina/remendado-osos.html, de la rama claude/bocetos-remendado-osos: solo la sección, sin cabeza) en una página completa, con el estilo de pagina/archivo.html y un enlace de vuelta.
//   node heroes-pagina.mjs <sección.html> <salida.html> [imagen.webp…]     las imágenes que se nombren van dentro del archivo: una página privada admite 512 archivos como mucho
import { readFile, writeFile } from 'node:fs/promises';
const [, , de, a, ...dentro] = process.argv, P = new URL('pagina/archivo.html', import.meta.url);
const pagina = await readFile(P, 'utf8'), seccion = (await Promise.all(dentro.map(async (f) => [f.split('/').pop(), (await readFile(f)).toString('base64')]))).reduce((t, [n, b]) => t.replaceAll(`img/${n}`, `data:image/webp;base64,${b}`), await readFile(de, 'utf8'));
const estilo = pagina.match(/<style>[\s\S]*?<\/style>/)[0];
await writeFile(a, `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>La gente del mundo remendado</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
${estilo}
<style>.volver{display:inline-flex;align-items:center;min-height:48px;margin:12px 0 0 max(16px,env(safe-area-inset-left));color:#ffc873;font-weight:600}body{background:var(--campo)}#remendado-osos{padding-top:18px}</style>
</head>
<body>
<main>
<a class="volver" href="index.html#remiendo">← El mundo remendado</a>
${seccion}
</main>
</body>
</html>
`);
