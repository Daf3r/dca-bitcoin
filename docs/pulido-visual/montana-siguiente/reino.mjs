// El reino en la página: escribe en pagina/index.html la sección aprobada y la de los mapas que siguen. `node reino.mjs`. Las cifras salen de corre.mjs, bocetos.mjs (MIDE=1) y medir-tu.mjs, y están en reino.json.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url), c = JSON.parse(await readFile(new URL('reino.json', import.meta.url), 'utf8'));
const foto = (k, w, h, alt, pie = '', clase = '') => `<figure${clase ? ` class="${clase}"` : ''}><div class="foto"><img src="img/r-b-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const PASOS = [[12, 'Por el prado'], [30, 'Adentro de la primera puerta'], [45, 'La primera vuelta'], [60, 'La subida al arco'], [75, 'Rumbo a la capital'], [90, 'Junto a la torre de los libros']];
const mil = (n) => n.toLocaleString('es-SV', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fila = (n, q, f = (x) => x) => `<tr><th scope="row">${n}</th>${['1920', '390'].flatMap((t) => [`<td>${f(c.hoy[t][q])}</td>`, `<td>${f(c.reino[t][q])}</td>`]).join('')}</tr>`;
const reino = `<section id="reino" class="campo"><div class="ancha">
  <div class="pre"><h2>El reino: la primera montaña</h2>
  <p class="lead">Aprobado el 25 de diciembre. De 0 a 10 millones, el camino entra por la muralla, pasa por sus barrios y llega a la capital. Son bocetos: ya se construye, pero todavía no está en la app. El saldo de las fotos es de ejemplo.</p></div>
  <div class="reino-dia">${foto('app', 1920, 1080, 'La portada de la app con el reino, de día, en un monitor de 1920', 'De día, en tu monitor')}${foto('app-390', 780, 1688, 'La portada de la app con el reino, de día, en un teléfono', 'En el teléfono', 'tel')}</div>
  <div class="reino-dia">${foto('app-noche', 1920, 1080, 'La portada de la app con el reino, de noche, en un monitor de 1920', 'De noche: la luz llega hasta donde va «Tú»')}${foto('app-390-noche', 780, 1688, 'La portada de la app con el reino, de noche, en un teléfono', 'De noche, en el teléfono', 'tel')}</div>
  <div class="nueve"><h3>La subida, en seis alturas</h3><div class="hoja seis">${PASOS.map(([e, p]) => foto(`h${e}`, 640, 800, `«Tú» al ${e} por ciento del camino: ${p.toLowerCase()}`, `${e} %. ${p}`)).join('')}</div></div>
  <div class="nueve"><h3>Los tres campamentos</h3><div class="tres camp">${foto('puerta', 1400, 900, 'La puerta grande, con su casa de guardia, los braseros y quien la cuida', '<b>100 mil.</b> La reja sube y se encienden los braseros.')}${foto('millon', 1400, 900, '«Tú» bajo el arco de piedra, con el árbol en flor encima', '<b>Un millón.</b> El árbol del arco florece.')}${foto('castillo', 1400, 900, 'La capital, con su vitral, sus torres y la bandera de la meta', '<b>Diez millones.</b> Se enciende la capital. La bandera es la de siempre.')}</div></div>
  <div class="nueve"><h3>Antes y después</h3><div class="compara"><img src="img/r-hoy.webp" width="1920" height="1080" loading="lazy" alt="La montaña y el pueblo de hoy"><img class="des" src="img/r-b-dia.webp" width="1920" height="1080" loading="lazy" alt="El reino, desde el mismo sitio"><i></i><span>Hoy</span><span>El reino</span><input type="range" min="0" max="100" value="50" aria-label="Mueve para comparar la montaña de hoy con el reino"></div>
  <div class="critica"><article><h4>Lo que gana</h4><p>La montaña deja de estar vacía: ocho vecinos viven arriba, y cada campamento es un lugar y no una cabaña más.</p><p>La subida se entiende de un vistazo, y de noche el saldo se ve en la luz de los muros.</p></article><article><h4>Lo que todavía no me convence</h4><p>En el teléfono, la parte de en medio va apretada: muro, casas y camino quedan muy juntos.</p><p>Las casas del pueblo que crece ya llevan el techo nuevo, pero sus paredes y sus vecinos siguen como hoy. Eso lo hace el lote 20.</p></article></div></div>
  <div class="nueve"><h3>El pueblo entero, vestido</h3><div class="hoja dos">${foto('pueblo-lleno', 1600, 900, 'El pueblo lleno: techos de pizarra, la iglesia, el tren y el faro', 'Con todo lo que ha crecido')}${foto('arriba', 1280, 720, 'La vista desde el balcón, sentado con los tres amigos: el valle, el lago y la montaña que sigue', 'Sentado arriba con los tres')}</div></div>
  <div class="nueve"><h3>La versión ligera, lado a lado</h3><p class="mut">Los teléfonos dibujan menos pinos, menos vecinos lejanos y menos libros. El camino, los campamentos y la bandera no se tocan.</p><div class="ligeras">${foto('entera', 780, 1688, 'El reino completo a 390 puntos de ancho', 'Completa')}${foto('ligera', 780, 1688, 'El reino en su versión ligera a 390 puntos de ancho', 'Ligera')}</div></div>
  <div class="nueve"><h3>Lo que cuesta</h3><div class="rueda"><table class="fichas"><thead><tr><th></th><th>Monitor: hoy</th><th>el reino</th><th>Teléfono: hoy</th><th>el reino</th></tr></thead><tbody>
    ${fila('Dibujos por cuadro (tope, 320)', 'd')}
    ${fila('Triángulos, en millones', 't', mil)}
    ${fila('Memoria de las formas, en MB', 'mb', (x) => Math.round(x))}
  </tbody></table></div><p class="mut">Medido dentro de una copia de la app, un día corriente. Al abrir baja ${c.baja} KB más que hoy; en el teléfono, ${c.bajaTel}.</p></div>
  <div class="dos-listas"><div><h3>Lo que falta comprobar</h3><ul><li>La fluidez: aquí no hay tarjeta gráfica.</li><li>Tu iPhone y la tele.</li><li>El movimiento de principio a fin: solo lo he visto en fotos seguidas.</li><li>Sin 3D (con «Esenciales», con «Ninguno» o con ahorro de datos) hoy saldría la montaña vieja. Ahí irá una foto del reino.</li></ul></div>
  <div><h3>Cuando lo tengas en tu monitor y en tu iPhone</h3><ol><li>Desliza la portada: que no se trabe ni se caliente el teléfono.</li><li>Mira si a «Tú» se le ve la cara en tu altura de hoy.</li><li>Espera a la noche: la bandera de la cumbre se tiene que ver encendida.</li><li>Sube al teleférico y al globo.</li><li>Acuesta el teléfono y lee el saldo.</li></ol></div></div>
</div></section>
<section id="siguen"><div class="ancha">
  <div class="pre"><h2>Los mapas que siguen</h2><p class="lead">Es mi propuesta y no está decidida. Hacen falta diez para llegar a un bitcoin. A todos les falta lo que el reino ya tiene: pueblo, campamentos y vecinos propios.</p></div>
  <ol class="mapas">${[
    ['r-b-dia', 'El reino', 'En obra.'],
    ['m-islas', 'Las islas del cielo', 'Dejan de ser hielo: prado arriba y cristales que alumbran de noche. El río del valle sube hasta ellas. Yo empezaría por aquí.'],
    ['m-piedra', 'El volcán y el pueblo de teja', 'Vuelve el pueblo de hoy, en tierra de café, con baños en las pozas.'],
    ['m-ceiba', 'La ceiba', 'El pueblo vive en las ramas y el camino le da la vuelta al tronco.'],
    ['m-ola', 'La ola', 'Un puerto que se heló en plena tormenta, con casas hechas de barcos.'],
    ['m-pinar', 'Los pinares', 'La montaña se queda; le falta una aldea colgada y luz de noche.'],
    ['m-tortuga', 'La tortuga', 'Que se note que está viva, con casas y huertos entre las placas.'],
    ['p-luz', 'El corazón de luz', 'Una ciudad adentro de la montaña partida, que se llena de luz.'],
    ['m-arco', 'El acantilado', 'En reserva, si para entonces no hay una idea mejor.'],
    ['p-oso', 'El oso', 'El mapa del bitcoin entero: el gigante que siempre estuvo dormido.'],
  ].map(([k, n, q]) => `<li><div class="foto"><img src="img/${k === 'r-b-dia' ? '' : 'mini/'}${k}.webp"${k === 'r-b-dia' ? '' : ` data-g="img/${k}.webp"`} width="960" height="540" loading="lazy" alt="${n}, en boceto"></div><h3>${n}</h3><p>${q}</p></li>`).join('')}</ol>
  <p class="mut">Descartaría el río que sube, porque se ven piedras apiladas y su idea pasa a las islas, y el gran cuerno, que en negro es casi la montaña de hoy.</p>
</div></section>`;
let t = await readFile(P, 'utf8');
const a = '<!--reino-->', b = '<!--/reino-->';
if (!t.includes(a)) t = t.replace('<!--primera-->', `${a}\n${b}\n\n<!--primera-->`).replace('<a href="#primera">La primera</a>', '<a href="#reino">El reino</a><a href="#siguen">Los que siguen</a><a href="#primera">Los borradores</a>')
  .replace('<h2>¿Y si la primera se rediseña entera?</h2>', '<h2>Los cuatro borradores de antes del reino</h2>')
  .replace('  <ol class="hecho">\n', '  <ol class="hecho">\n    <li><b>La primera montaña es el reino,</b> con el pueblo vestido entero (25 de diciembre).</li>\n')
  .replace('@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}', `/* el reino */
.reino-dia{display:grid;gap:16px 20px;grid-template-columns:minmax(0,1fr) minmax(0,.262fr);align-items:start}.camp .foto,.ligeras .foto{border-radius:16px}.camp figcaption b{color:var(--ink)}
.hoja.seis{grid-template-columns:repeat(6,minmax(0,1fr))}.hoja.seis .foto img,.hoja.seis figure:first-child .foto img{aspect-ratio:4/5}.hoja.seis figure:first-child{grid-column:auto}
.ligeras{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,360px))}
.dos-listas{display:grid;gap:34px 48px;grid-template-columns:repeat(2,minmax(0,1fr))}.dos-listas>div{display:grid;gap:12px;align-content:start}.dos-listas ul,.dos-listas ol{margin:0;padding-left:1.3em;display:grid;gap:8px;max-width:64ch}
.mapas{list-style:none;margin:0;padding:0;counter-reset:m;display:grid;gap:30px 20px;grid-template-columns:repeat(5,minmax(0,1fr))}.mapas li{counter-increment:m;display:grid;gap:7px;align-content:start}.mapas .foto{border-radius:14px}.mapas .foto img{aspect-ratio:4/3;object-fit:cover;object-position:82% 50%}.mapas h3::before{content:counter(m) ". ";color:var(--acc)}
@media(max-width:1100px){.mapas{grid-template-columns:repeat(3,minmax(0,1fr))}.hoja.seis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.reino-dia,.dos-listas{grid-template-columns:minmax(0,1fr)}.reino-dia .foto{border-radius:0}.reino-dia .tel{width:min(74%,300px);margin-inline:auto}.reino-dia .tel .foto{border-radius:22px}.reino-dia figcaption,.dos-listas,.camp figcaption{padding-inline:16px}.camp .foto{border-radius:0}.ligeras{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.mapas{grid-template-columns:repeat(2,minmax(0,1fr));padding-inline:16px;gap:24px 12px}#siguen .ancha>.mut{padding-inline:16px}.hoja.seis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`);
const i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw new Error('Falta la marca de la sección');
await writeFile(P, `${t.slice(0, i + a.length)}\n${reino}\n${t.slice(j)}`);
