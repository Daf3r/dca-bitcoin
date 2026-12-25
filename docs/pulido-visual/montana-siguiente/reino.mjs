// El reino en la página: escribe en pagina/index.html el reino, sus fiestas, las islas y los mapas que siguen. `node reino.mjs`. Las cifras salen de corre.mjs, bocetos.mjs (MIDE=1) y medir-tu.mjs, y están en reino.json.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url), c = JSON.parse(await readFile(new URL('reino.json', import.meta.url), 'utf8'));
const foto = (k, w, h, alt, pie = '', clase = '') => `<figure${clase ? ` class="${clase}"` : ''}><div class="foto"><img src="img/${/^([fi]-|puerto|islas-)/.test(k) ? k : `r-b-${k}`}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const PASOS = [[12, 'Por el prado'], [30, 'Adentro de la primera puerta'], [45, 'La primera vuelta'], [60, 'La subida al arco'], [75, 'Rumbo a la capital'], [90, 'Junto a la torre de los libros']];
const mil = (n) => n.toLocaleString('es-SV', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fila = (n, q, f = (x) => x) => `<tr><th scope="row">${n}</th>${['1920', '390'].flatMap((t) => [`<td>${f(c.hoy[t][q])}</td>`, `<td>${f(c.reino[t][q])}</td>`]).join('')}</tr>`;
const reino = `<section id="reino" class="campo"><div class="ancha">
  <div class="pre"><h2>El reino: la primera montaña</h2>
  <p class="lead">Aprobado el 25 de diciembre. De 0 a 10 millones, el camino entra por la muralla, pasa por sus barrios y llega a la capital. Son bocetos: ya se construye, pero todavía no está en la app. El saldo de las fotos es de ejemplo.</p></div>
  <div class="reino-dia">${foto('app', 1920, 1080, 'La portada de la app con el reino, de día, en un monitor de 1920', 'De día, en tu monitor')}${foto('app-390', 780, 1688, 'La portada de la app con el reino, de día, en un teléfono', 'En el teléfono', 'tel')}</div>
  <div class="reino-dia">${foto('app-noche', 1920, 1080, 'La portada de la app con el reino, de noche, en un monitor de 1920', 'De noche: la luz llega hasta donde va «Tú»')}${foto('app-390-noche', 780, 1688, 'La portada de la app con el reino, de noche, en un teléfono', 'De noche, en el teléfono', 'tel')}</div>
  <div class="nueve"><h3>La subida, en seis alturas</h3><div class="hoja seis">${PASOS.map(([e, p]) => foto(`h${e}`, 640, 800, `«Tú» al ${e} por ciento del camino: ${p.toLowerCase()}`, `${e} %. ${p}`)).join('')}</div></div>
  <div class="nueve"><h3>Los tres campamentos</h3><div class="camp">${foto('puerta', 1400, 900, 'La puerta grande, con su casa de guardia, los braseros y quien la cuida', '<b>100 mil.</b> La reja sube y se encienden los braseros.')}${foto('millon', 1400, 900, '«Tú» bajo el arco de piedra, con el árbol en flor encima', '<b>Un millón.</b> El árbol del arco florece.')}${foto('castillo', 1400, 900, 'La capital, con su vitral, sus torres y la bandera de la meta', '<b>Diez millones.</b> Se enciende la capital. La bandera es la de siempre.')}</div></div>
  <div class="nueve"><h3>Antes y después</h3><div class="compara"><img src="img/r-hoy.webp" width="1920" height="1080" loading="lazy" alt="La montaña y el pueblo de hoy"><img class="des" src="img/r-b-dia.webp" width="1920" height="1080" loading="lazy" alt="El reino, desde el mismo sitio"><i></i><span>Hoy</span><span>El reino</span><input type="range" min="0" max="100" value="50" aria-label="Mueve para comparar la montaña de hoy con el reino"></div>
  <div class="critica"><article><h4>Lo que gana</h4><p>La montaña deja de estar vacía: ocho vecinos viven arriba, y cada campamento es un lugar y no una cabaña más.</p><p>La subida se entiende de un vistazo, y de noche el saldo se ve en la luz de los muros.</p></article><article><h4>Lo que todavía no me convence</h4><p>En el teléfono, la parte de en medio va apretada: muro, casas y camino quedan muy juntos.</p><p>Las casas del pueblo que crece ya llevan el techo nuevo, pero sus paredes y sus vecinos siguen como hoy. Eso lo hace el lote 20.</p><p>Al llover, las cabezas de piedra que escupen agua se ven algo oscuras.</p></article></div></div>
  <div class="nueve"><h3>El pueblo entero, vestido</h3><div class="hoja dos">${foto('pueblo-lleno', 1600, 900, 'El pueblo lleno: techos de pizarra, la iglesia, el tren y el faro', 'Con todo lo que ha crecido')}${foto('arriba', 1280, 720, 'La vista desde el balcón, sentado con los tres amigos: el valle, el lago y la montaña que sigue', 'Sentado arriba con los tres')}</div></div>
  <div class="nueve"><h3>La versión ligera, lado a lado</h3><p class="mut">Los teléfonos dibujan menos pinos, menos vecinos lejanos y menos libros. El camino, los campamentos y la bandera no se tocan.</p><div class="ligeras">${foto('entera', 780, 1688, 'El reino completo a 390 puntos de ancho', 'Completa')}${foto('ligera', 780, 1688, 'El reino en su versión ligera a 390 puntos de ancho', 'Ligera')}</div></div>
  <div class="nueve"><h3>Lo que cuesta</h3><div class="rueda"><table class="fichas corta-f"><thead><tr><th></th><th>Monitor: hoy</th><th>el reino</th><th>Teléfono: hoy</th><th>el reino</th></tr></thead><tbody>
    ${fila('Dibujos por cuadro (tope, 320)', 'd')}
    ${fila('Triángulos, en millones', 't', mil)}
    ${fila('Memoria de las formas, en MB', 'mb', (x) => Math.round(x))}
  </tbody></table></div><p class="mut"><b>Medido</b> dentro de una copia de la app, un día corriente: los dibujos, los triángulos, la memoria y los ${c.baja} KB de más que baja al abrir. <b>Calculado:</b> en el teléfono, unos ${c.bajaTel} KB. <b>Sin medir:</b> la fluidez.</p></div>
  <div class="dos-listas"><div><h3>Lo que falta comprobar</h3><ul><li>La fluidez: aquí no hay tarjeta gráfica.</li><li>Tu iPhone y la tele.</li><li>El movimiento de principio a fin: solo lo he visto en fotos seguidas.</li><li>Sin 3D (con «Esenciales», con «Ninguno» o con ahorro de datos) hoy saldría la montaña vieja. Ahí irá una foto del reino.</li></ul></div>
  <div><h3>Cuando lo tengas en tu monitor y en tu iPhone</h3><ol><li>Desliza la portada: que no se trabe ni se caliente el teléfono.</li><li>Mira si a «Tú» se le ve la cara en tu altura de hoy.</li><li>Espera a la noche: la bandera de la cumbre se tiene que ver encendida.</li><li>Sube al teleférico y al globo.</li><li>Acuesta el teléfono y lee el saldo.</li></ol></div></div>
</div></section>
<section id="fiestas" class="claro"><div class="ancha">
  <div class="pre"><h2>El reino en sus fiestas</h2>
  <p class="lead">Las tradiciones, sus fechas y los trajes son los de siempre. Cambia dónde se celebran. Bocetos.</p></div>
  <div class="reino-dia">${foto('f-app-navidad', 1920, 1080, 'La portada de la app en Nochebuena, con el reino lleno de luces', 'Nochebuena, en tu monitor')}${foto('f-app-navidad-tel', 780, 1688, 'La portada de la app en Nochebuena, en un teléfono', 'En el teléfono', 'tel')}</div>
  <div class="hoja tres-f">${[
    ['f-doce', 'Las doce', 'El pueblo a medianoche, con cohetes'],
    ['f-santo', 'Semana Santa', 'Mantos morados y una alfombra de aserrín de la plaza a la puerta grande'],
    ['f-agosto', 'Fiestas de agosto', 'Papel picado y gallardetes de colores en las torres'],
    ['f-farolitos', '14 de septiembre', 'Un río de farolitos de la plaza a la puerta'],
    ['f-difuntos', 'Los difuntos', 'Una vela en cada ventana y arcos de flores'],
    ['f-meta', 'Al cruzar una meta', 'Luces de oro, farolitos por la izquierda y los libros en vuelo'],
    ['f-lluvia', 'Una tarde de lluvia', 'La muralla escupe el agua'],
    ['f-piezas-dia', 'Las piezas para las demás fiestas', 'Doce muebles y adornos con el estilo del reino'],
    ['f-piezas-noche', 'Las mismas, de noche', 'Los doce muebles y adornos, encendidos'],
  ].map(([k, n, alt]) => foto(k, 1920, 1080, `${n}: ${alt}`, n)).join('')}</div>
  <div class="nueve"><h3>La noche más cargada del año</h3><div class="rueda"><table class="fichas corta-f"><thead><tr><th>Dibujos por cuadro (tope, 320)</th><th>El valle de hoy</th><th>El reino</th></tr></thead><tbody>
    <tr><th scope="row">La cena, en el monitor</th><td>261</td><td>257</td></tr><tr><th scope="row">Las doce, en el monitor</th><td>258</td><td>254</td></tr><tr><th scope="row">La cena, en el teléfono</th><td>240</td><td>234</td></tr>
  </tbody></table></div><p class="mut">Tiene entre 2 y 5 % más de triángulos que hoy. Falta verlo en movimiento y en un aparato de verdad.</p></div>
</div></section>
<section id="islas" class="campo"><div class="ancha">
  <div class="pre"><h2>La segunda: las islas del cielo</h2>
  <p class="lead">Escogiste seguir con la primera de las dos versiones. La isla mayor es un barco, con su mástil y sus velas, y abajo está el puerto de donde salen los demás. Es un boceto: nadie lo construye hasta que tú lo digas.</p></div>
  <div class="reino-dia">${foto('puerto-app', 1600, 900, 'La portada de la app con las islas del cielo y su puerto, de día, en un monitor de 1920', 'De día, en tu monitor')}${foto('puerto-tel', 780, 1688, 'Las islas del cielo y su puerto, de día, en un teléfono', 'En el teléfono', 'tel')}</div>
  <div class="reino-dia">${foto('puerto-noche', 1600, 900, 'Las islas y el puerto de noche: faroles de barco, ventanas en el casco y las velas iluminadas', 'De noche')}${foto('puerto-tel-noche', 780, 1688, 'Las islas y el puerto de noche, en un teléfono', 'De noche, en el teléfono', 'tel')}</div>
  <div class="nueve"><h3>El puerto, abajo</h3><p class="mut">Las mismas casas y los mismos vecinos. Los techos son cascos volteados y velas; la plaza, una cubierta de barco. Junto a la estación hay un barco que cuelga de un globo.</p>${foto('puerto-cerca', 2010, 667, 'El pueblo de cerca: techos hechos de cascos y lonas, y el barco amarrado a su torre', 'De cerca', 'entera')}${foto('puerto-ropa', 1920, 1344, 'Los trece vecinos con su ropa de aire, por seis lados', 'La ropa de los vecinos', 'entera')}${foto('puerto-gato', 1608, 1208, 'El gato en cuatro sitios: dos techos, la casa de las amarras y el andén de los globos', 'Dónde se esconde el gato', 'entera')}${foto('puerto-canastas', 1808, 640, 'Los globos que suben al islote: quien viaja va asomado, con las patitas en el borde', 'Al islote de los tres amigos se sube en globo', 'entera')}</div>
  <div class="nueve"><h3>En cada fiesta, el barco cambia de velas</h3><div class="reino-dia">${foto('islas-fiesta-app', 1600, 900, 'La portada de la app en Nochebuena con las islas del cielo: velas verdes, blancas y rojas, luces en los cabos y una estrella en la proa', 'Nochebuena, en tu monitor')}${foto('islas-fiesta-app-tel', 780, 1688, 'La portada de la app en Nochebuena con las islas del cielo, en un teléfono', 'En el teléfono', 'tel')}</div>
  <div class="hoja tres-f">${[
    ['santo', 'Semana Santa', 'Velas moradas y una alfombra de aserrín de la plaza al muelle. El molino se para'],
    ['agosto', 'Fiestas de agosto', 'Velas de todos los colores, banderas de señales y rehiletes'],
    ['farolitos', '14 de septiembre', 'Velas azules y blancas, y farolitos flotando en la laguna'],
    ['difuntos', 'Los difuntos', 'Velas moradas y naranja, y ayotes en el camino'],
    ['meta', 'Al cruzar una meta', 'Velas naranja y oro, faroles dorados en el camino y farolitos que suben'],
    ['pascua', 'Domingo de Pascua', 'Todo blanco, con flores'],
  ].map(([k, n, alt]) => foto(`islas-fiesta-${k}`, 1600, 900, `${n}: ${alt}`, `<b>${n}.</b> ${alt}.`)).join('')}</div>
  ${foto('islas-fiesta-nuevo-tira', 2002, 656, 'Ocho momentos de la medianoche del 31: con cada campanada una franja de las velas pasa del verde y el rojo al dorado y el blanco', 'Fin de Año: una franja de oro con cada campanada', 'entera')}<div class="reino-dia">${foto('islas-fiesta-nuevo', 1600, 900, 'Fin de Año en las islas del cielo: velas doradas y blancas, cohetes y el árbol encendido en la plaza', 'Después de las doce')}${foto('islas-fiesta-nuevo-tel', 780, 1688, 'Fin de Año en las islas del cielo, en un teléfono', 'En el teléfono', 'tel')}</div>
  ${foto('islas-fiesta-navidad-tira', 2002, 656, 'Ocho momentos de Navidad: el barco baja un regalo en su canasta y la sube vacía', 'Navidad: el barco baja un regalo en su canasta', 'entera')}
  ${foto('islas-fiesta-agosto-tira', 2002, 656, 'Ocho momentos de agosto: el globo pequeño sube y baja junto al barco', 'Agosto: el globo pequeño da paseos', 'entera')}</div>
  <div class="nueve"><h3>Cuando llueve, tienden las lonas</h3><p class="mut">Bajan las cometas, se recoge la ropa y cada vecino queda bajo su lona. Si la lluvia arrecia, el casco echa el agua por cuatro caños.</p><div class="reino-dia">${foto('islas-lluvia-app', 1600, 900, 'La portada de la app una tarde de lluvia con las islas del cielo: lonas de franjas sobre los vecinos e hilos de agua que caen del casco', 'Una tarde de lluvia, en tu monitor')}${foto('islas-lluvia-app-tel', 780, 1688, 'La portada de la app una tarde de lluvia con las islas del cielo, en un teléfono', 'En el teléfono', 'tel')}</div>${foto('islas-lluvia-tira', 2002, 656, 'Ocho momentos: empieza a nublarse, bajan las cometas, suben los palos, se corren las lonas y el casco echa agua', 'De la primera gota al aguacero', 'entera')}${foto('islas-lluvia-lonas', 1806, 700, 'De cerca: los tres amigos bajo su lona amarilla y quien vigila la popa bajo la suya', 'De cerca', 'entera')}</div>
  <div class="nueve"><h3>La subida, en ocho alturas</h3>${foto('i-a3-alturas', 2578, 826, '«Tú» en ocho alturas: por el prado, en la amarra, en la primera isla, en el puente, en los escalones, en la popa, en la loma y en la cumbre', 'Por la amarra a la primera isla, por el puente y los escalones a la grande, y de la popa a la cumbre', 'entera')}</div>
  <div class="nueve"><h3>La primera vuelta y la de ahora</h3><div class="compara"><img src="img/i-a.webp" width="1920" height="1080" loading="lazy" alt="La primera versión de las islas"><img class="des" src="img/i-a3.webp" width="1920" height="1080" loading="lazy" alt="Las islas de ahora, con velas"><i></i><span>Antes</span><span>Ahora</span><input type="range" min="0" max="100" value="50" aria-label="Mueve para comparar la primera versión de las islas con la de ahora"></div>
  <div class="critica"><article><h4>Lo que gana</h4><p>De lejos se entiende que se mueve con el viento, y en negro ya no parece un hongo.</p><p>La bandera del millón va sola en la popa, la cascada sale de un arroyo de la cubierta y dos globos suben al islote de los tres amigos.</p><p>Viven cinco vecinos arriba. En un día corriente pesa un poco menos que el valle de hoy, y en Nochebuena casi lo mismo: 264 dibujos contra 261, de 320.</p></article><article><h4>Lo que todavía no me convence</h4><p>En ventanas bajas, la tarjeta del saldo tapa el globo del barco. En el teléfono el barco no sale.</p><p>Faltan los lugares de la orilla. Y por comprobar: la fluidez, un iPhone y la tele.</p></article></div></div>
</div></section>
<section id="siguen"><div class="ancha">
  <div class="pre"><h2>Los mapas que siguen</h2><p class="lead">Este es el orden aprobado. Hacen falta diez para llegar a un bitcoin. Del tercero en adelante todavía les falta lo que el reino ya tiene: pueblo, campamentos y vecinos propios.</p></div>
  <ol class="mapas">${[
    ['r-b-dia', 'El reino', 'En obra.'],
    ['puerto', 'Las islas del cielo', 'En boceto: es la de aquí arriba.'],
    ['m-piedra', 'El volcán y el pueblo de teja', 'Vuelve el pueblo de hoy, en tierra de café, con baños en las pozas.'],
    ['m-ceiba', 'La ceiba', 'El pueblo vive en las ramas y el camino le da la vuelta al tronco.'],
    ['m-ola', 'La ola', 'Un puerto que se heló en plena tormenta, con casas hechas de barcos.'],
    ['m-pinar', 'Los pinares', 'La montaña se queda; le falta una aldea colgada y luz de noche.'],
    ['m-tortuga', 'La tortuga', 'Que se note que está viva, con casas y huertos entre las placas.'],
    ['p-luz', 'El corazón de luz', 'Una ciudad adentro de la montaña partida, que se llena de luz.'],
    ['m-arco', 'El acantilado', 'En reserva, si para entonces no hay una idea mejor.'],
    ['p-oso', 'El oso', 'El mapa del bitcoin entero: el gigante que siempre estuvo dormido.'],
  ].map(([k, n, q]) => `<li><div class="foto"><img src="img/${/^([ri]-|puerto)/.test(k) ? '' : 'mini/'}${k}.webp"${/^([ri]-|puerto)/.test(k) ? '' : ` data-g="img/${k}.webp"`} width="960" height="540" loading="lazy" alt="${n}, en boceto"></div><h3>${n}</h3><p>${q}</p></li>`).join('')}</ol>
  <p class="mut">Descartaría el río que sube, porque se ven piedras apiladas y su idea pasa a las islas, y el gran cuerno, que en negro es casi la montaña de hoy.</p>
</div></section>`;
let t = await readFile(P, 'utf8');
const a = '<!--reino-->', b = '<!--/reino-->';
if (!t.includes(a)) t = t.replace('<!--primera-->', `${a}\n${b}\n\n<!--primera-->`).replace('<a href="#primera">La primera</a>', '<a href="#reino">El reino</a><a href="#fiestas">Sus fiestas</a><a href="#islas">Las islas</a><a href="#siguen">Los que siguen</a><a href="#primera">Los borradores</a>')
  .replace('<h2>¿Y si la primera se rediseña entera?</h2>', '<h2>Los cuatro borradores de antes del reino</h2>')
  .replace('  <ol class="hecho">\n', '  <ol class="hecho">\n    <li><b>La primera montaña es el reino,</b> con el pueblo vestido entero (25 de diciembre).</li>\n    <li><b>La segunda son las islas del cielo,</b> en la versión de la isla que navega (25 de diciembre).</li>\n')
  .replace('@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}', `/* el reino */
.reino-dia{display:grid;gap:16px 20px;grid-template-columns:minmax(0,1fr) minmax(0,.262fr);align-items:start}.reino-dia .foto img,.camp .foto img,.ligeras .foto img,.entera .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none}.camp{display:grid;gap:20px;grid-template-columns:repeat(3,minmax(0,1fr))}.camp .foto,.ligeras .foto,.entera .foto{border-radius:16px}.camp figcaption b{color:var(--ink)}
.hoja.seis{grid-template-columns:repeat(6,minmax(0,1fr))}.hoja.seis .foto img,.hoja.seis figure:first-child .foto img{aspect-ratio:4/5}.hoja.seis figure:first-child{grid-column:auto}
.hoja.tres-f .foto img,.hoja.tres-f figure:first-child .foto img{aspect-ratio:16/9;object-position:50% 50%}.hoja.tres-f figure:first-child{grid-column:auto}.fichas.corta-f{min-width:0;max-width:900px}
.ligeras{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,360px))}
.dos-listas{display:grid;gap:34px 48px;grid-template-columns:repeat(2,minmax(0,1fr))}.dos-listas>div{display:grid;gap:12px;align-content:start}.dos-listas ul,.dos-listas ol{margin:0;padding-left:1.3em;display:grid;gap:8px;max-width:64ch}
.mapas{list-style:none;margin:0;padding:0;counter-reset:m;display:grid;gap:30px 20px;grid-template-columns:repeat(5,minmax(0,1fr))}.mapas li{counter-increment:m;display:grid;gap:7px;align-content:start}.mapas .foto{border-radius:14px}.mapas .foto img{width:100%;max-width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;object-position:82% 50%}.mapas h3::before{content:counter(m) ". ";color:var(--acc)}
@media(max-width:1100px){.mapas{grid-template-columns:repeat(3,minmax(0,1fr))}.hoja.seis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.reino-dia,.dos-listas{grid-template-columns:minmax(0,1fr)}.reino-dia .foto{border-radius:0}.reino-dia .tel{width:min(74%,300px);margin-inline:auto}.reino-dia .tel .foto{border-radius:22px}.reino-dia figcaption,.dos-listas{padding-inline:16px}.camp{grid-template-columns:minmax(0,1fr)}.camp .foto,.entera .foto{border-radius:10px}.camp figcaption{padding-inline:0}.fichas.corta-f{font-size:14px}.fichas.corta-f th,.fichas.corta-f td{padding:11px 5px 11px 0}.ligeras{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.mapas{grid-template-columns:repeat(2,minmax(0,1fr));padding-inline:16px;gap:24px 12px}#siguen .ancha>.mut{padding-inline:16px}.hoja.tres-f{padding-inline:16px}.hoja.tres-f .foto img,.hoja.tres-f figure:first-child .foto img{aspect-ratio:4/3;object-position:70% 50%}.hoja.seis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`);
const i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw new Error('Falta la marca de la sección');
await writeFile(P, `${t.slice(0, i + a.length)}\n${reino}\n${t.slice(j)}`);
