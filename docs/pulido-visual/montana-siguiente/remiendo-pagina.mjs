// «El mundo remendado» en la página: va arriba de todo. `node remiendo-pagina.mjs`, después de primera.mjs y reino.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url), foto = (k, w, h, alt, pie = '') => `<figure><div class="foto"><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const gris = `
<h3>Dos formas, en barro gris</h3>
<p>Aquí solo se juzga la forma. El camino va en naranja; en morado, los tramos que quedan detrás de un pliegue.</p>
<div class="sitios">
<article>${foto('gris-a', 1200, 675, 'Barro gris de un rey oso enorme, con capucha y máscara, sentado en su trono; la capa cae hasta el valle y una mano abierta apunta al cielo.')}<h4>A · La capa</h4><p>Un rey de piedra en su trono de hierro. <b>Su capa cae hasta el valle y cada remiendo es un mundo.</b> El camino da dos vueltas por la tela y sube por la manga hasta la mano. De la mano a la capucha se cruza por un puente de hilo.</p></article>
<article>${foto('gris-b', 1200, 675, 'Barro gris de un disco de tierra que flota, con un castillo de agujas en el centro.')}<h4>B · La ciudadela</h4><p>Un disco cosido con pedazos de los demás mapas, que flota. En el centro, un castillo de hierro. El camino rodea el disco y sube en zigzag por la fachada.</p></article>
<article>${foto('gris-a-cerca', 1200, 675, 'La A de cerca: la máscara con hocico y ojos hondos, la mano en el brazo del trono y los pliegues de la capa.')}</article>
<article>${foto('gris-b-cerca', 1200, 675, 'La B de cerca: el castillo de ocho caras con sus agujas sobre los pedazos del disco.')}</article>
</div>
${foto('gris-negro', 2160, 520, 'Tres siluetas en negro: la capa, la ciudadela y el reino.', 'En negro, de izquierda a derecha: la capa, la ciudadela y el reino.')}
<h4>En el teléfono, encuadre aproximado</h4><div class="dos-tel">${foto('gris-a-tel', 462, 739, 'La capa en el formato alto del teléfono.')}${foto('gris-b-tel', 462, 739, 'La ciudadela en el formato alto del teléfono.')}</div>
<p><b>Mi crítica.</b> La A se entiende de un golpe: es un rey, está cansado y recibe algo del cielo. Le falta aire a la mano en el teléfono, y la manga sube empinada, así que ese tramo lleva gradas. La B impone menos: es un castillo, y castillo ya tenemos uno; además, el disco enseña los mundos de canto y casi no se ven. <b>Yo haría la A.</b></p>`;
const seccion = `<!--remiendo--><section id="remiendo" class="campo"><div class="ancha">
<h2>El mundo remendado</h2>
<p>Bocetos. Un mapa hecho con pedazos de los demás, cosidos con hilo de luz.</p>${gris}
</div></section><!--/remiendo-->`;
let t = await readFile(P, 'utf8');
t = t.replace(/<!--remiendo-->[\s\S]*?<!--\/remiendo-->\n?/, '').replace('<main>\n', `<main>\n${seccion}\n`);
if (!t.includes('href="#remiendo"')) t = t.replace('<div class="w scroll">', '<div class="w scroll"><a href="#remiendo">El mundo remendado</a>');
await writeFile(P, t);
