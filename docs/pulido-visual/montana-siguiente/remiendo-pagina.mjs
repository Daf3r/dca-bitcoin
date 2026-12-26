// «El mundo remendado» en la página: va arriba de todo. `node remiendo-pagina.mjs`, después de primera.mjs y reino.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url), foto = (k, w, h, alt, pie = '') => `<figure><div class="foto"><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const gris = `
<h3>La forma escogida, en barro gris</h3>
<p>Un rey sentado en su trono de hierro. <b>Su capa cae hasta el valle y cada remiendo es un mundo.</b> El camino va en naranja; en morado, lo que queda detrás de un pliegue: cruza la capa, sube a la rodilla y al regazo, pasa por el cinturón, trepa por la manga hasta la palma y llega a la capucha por un puente de hilo.</p>
${foto('gris-final', 2400, 2065, 'Barro gris del rey: de frente, de cerca, la cara, en el teléfono, en negro y por los ocho lados.')}`;
const seccion = `<!--remiendo--><section id="remiendo" class="campo"><div class="ancha">
<h2>El mundo remendado</h2>
<p>Bocetos. Un mapa hecho con pedazos de los demás, cosidos con hilo de luz.</p>${gris}
</div></section><!--/remiendo-->`;
let t = await readFile(P, 'utf8');
t = t.replace(/<!--remiendo-->[\s\S]*?<!--\/remiendo-->\n?/, '').replace('<main>\n', `<main>\n${seccion}\n`);
if (!t.includes('href="#remiendo"')) t = t.replace('<div class="w scroll">', '<div class="w scroll"><a href="#remiendo">El mundo remendado</a>');
await writeFile(P, t);
