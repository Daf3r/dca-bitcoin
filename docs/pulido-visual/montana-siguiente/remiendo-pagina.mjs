// «El mundo remendado» en la página: va arriba de todo. `node remiendo-pagina.mjs`, después de primera.mjs y reino.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/archivo.html', import.meta.url);
const LARGAS = /^(giro|llega|lados|b-obras-partes)/;
const foto = (k, w, h, alt, pie = '', clase = '') => `<figure${clase || LARGAS.test(k) ? ` class="${[clase, LARGAS.test(k) ? 'larga' : ''].filter(Boolean).join(' ')}"` : ''}><div class="foto"${LARGAS.test(k) ? ` tabindex="0" role="group" aria-label="${alt.split(':')[0].replace(/\.$/, '')}: lámina ancha, se desliza de lado"` : ''}><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
/** Una lámina de dos mitades (de día, de noche): en el teléfono, una encima de la otra. Es la misma imagen, recortada dos veces. */
const mitades = (k, w, h, alt, pie = '') => `<figure><div class="foto mitades" style="--m:${((w / 2 - 4) / h).toFixed(3)}"><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"><img class="otra" src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="" aria-hidden="true"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
/** Una foto con su nombre tal cual, sin el «m-» de los bocetos. */
const foto2 = (k, w, h, alt, pie) => `<figure><div class="foto"><img src="img/${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div><figcaption>${pie}</figcaption></figure>`;
/** Un clip corto: no se baja hasta que alguien lo toca. */
const clip = (k, w, h, que, pie) => `<figure><div class="foto"><video src="img/${k}.mp4" poster="img/${k}.webp" width="${w}" height="${h}" controls muted playsinline loop preload="none" aria-label="${que}"></video></div><figcaption>${pie}</figcaption></figure>`;
const CSS = `<style>#remiendo .mitades .otra{display:none}#remiendo video{display:block;width:100%;height:auto}#remiendo .r-paradas{display:grid;gap:34px 24px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}#remiendo .r-parada{display:flex;flex-direction:column;gap:12px}#remiendo .r-parada figcaption{min-height:3.2em}#remiendo .r-lote{display:grid;gap:22px 28px;grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);align-items:start}#remiendo .r-lote>figure{grid-column:1}#remiendo .r-lote>.r-tel{grid-column:2;grid-row:1/3}#remiendo .r-apila .mitades{display:grid;gap:8px;background:none;border-radius:0}#remiendo .r-apila .mitades img{width:100%!important;aspect-ratio:var(--m)!important;object-fit:cover;object-position:left;border-radius:18px}#remiendo .r-apila .mitades .otra{display:block;object-position:right}#remiendo .r-ir{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;background:#ffc873;color:#0b343b;text-decoration:none;font-weight:600}
#remiendo .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none}#remiendo .foto{border-radius:16px}
#remiendo .r-dos,#remiendo .r-tres,#remiendo .r-cuatro{display:grid;gap:22px 20px;align-items:start}#remiendo .r-dos{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-tres{grid-template-columns:repeat(3,minmax(0,1fr))}#remiendo .r-cuatro{grid-template-columns:repeat(4,minmax(0,1fr))}
#remiendo figcaption{max-width:62ch;font-size:clamp(15px,1.05vw,17px)}#remiendo figcaption b{color:var(--ink);font:560 clamp(18px,1.3vw,22px)/1.25 Fraunces,Georgia,serif;display:block;margin-bottom:2px}#remiendo .r-bloque{display:grid;gap:18px}#remiendo .r-bloque>p{color:var(--mut)}
#remiendo .r-lista{margin:0;padding-left:1.15em;display:grid;gap:8px;max-width:75ch}#remiendo summary{cursor:pointer;min-height:48px;padding:12px 0;font:560 clamp(20px,1.7vw,25px)/1.2 Fraunces,Georgia,serif}
@media(max-width:900px){#remiendo .r-tres{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){#remiendo .r-lote{grid-template-columns:minmax(0,1fr)}#remiendo .r-lote>.r-tel{grid-column:1;grid-row:1}#remiendo .mitades{display:grid;gap:6px;background:none;border-radius:0;overflow:visible}#remiendo .mitades img{width:100%!important;aspect-ratio:var(--m)!important;object-fit:cover;object-position:left;border-radius:12px}#remiendo .mitades .otra{display:block;object-position:right}#remiendo .r-paradas{grid-template-columns:minmax(0,1fr)}#remiendo .ancha{width:calc(100% - 24px)}#remiendo .r-dos,#remiendo .r-tres{grid-template-columns:minmax(0,1fr)}#remiendo .r-cuatro{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .foto{border-radius:12px}#remiendo .larga .foto{overflow-x:auto;-webkit-overflow-scrolling:touch}#remiendo .larga .foto img{width:860px!important;max-width:none!important}#remiendo .larga figcaption::after{content:"Desliza la imagen de lado.";display:block;font-size:13px;color:var(--mut)}}</style>`;
const bloque = (titulo, intro, dentro) => `<div class="r-bloque"><h3>${titulo}</h3>${intro ? `<p>${intro}</p>` : ''}${dentro}</div>`;
const par = (k, nombre, texto) => mitades(`s-${k}`, 1808, 506, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);
const orilla = (k, nombre, texto) => mitades(`o-${k}`, 1808, 692, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);

const parada = (k, h, nombre, que, texto) => `<div class="r-parada">${clip(`m-c-${k}`, h > 400 ? 900 : 900, h > 400 ? 720 : 600, que, `<b>${nombre}</b>${texto}`)}${mitades(`p-${k}`, 1808, h, `${nombre}: de día y de noche.`)}</div>`;

const seccion = `<!--remiendo-->${CSS}<section id="remiendo" class="campo"><div class="ancha">
<div class="pre"><h2>El mundo remendado</h2>
<p class="lead">Un rey sentado en su trono. Su capa cae hasta el valle y <b>cada remiendo es un mundo</b>, cosido a los otros con hilo de luz.</p></div>
${bloque('Ya está dentro de la app', 'Capturas de la rama donde se construye, todavía sin mezclar. El saldo es de prueba.', `<div class="r-lote">
${foto('lote-dia', 1920, 1080, 'La app en el monitor, de día, con la montaña del mundo remendado: el saldo a la izquierda y el rey a la derecha, sin tocarse.', '<b>En el monitor, de día</b>El número no toca la montaña. El prado está dorado porque es diciembre. El pueblo todavía es el de siempre: lo que sigue es vestirlo.')}
${foto('lote-noche', 1920, 1080, 'La misma pantalla de noche.', '<b>De noche</b>La mejor. Lo que le critico: el «1M» quedó lejos de su bandera, que está detrás de «Tú».')}
${foto('lote-tel', 1580, 1688, 'La app en el teléfono, de día y de noche.', '<b>En el teléfono</b>Cabe entera, con la cara del rey libre.', 'r-tel')}
</div>`)}
${bloque('La cumbre se cose sola', '', `<div class="r-dos r-apila">
${clip('m-c-cumbre', 960, 720, 'Clip de seis segundos, de noche: al llegar «Tú» a la cumbre, un hilo de luz le cose el borde a la capucha, desde arriba y por los dos lados.', '<b>10M · Al llegar a la punta de la capucha</b>El hilo baja por los dos lados y se queda encendido. De día se nota menos.')}
${mitades('l-cumbre', 1938, 360, 'La capucha sin su costura y con ella: de día y de noche.', 'Antes y después, de día y de noche. Si el saldo baja, se apaga igual de suave, sin aviso.')}
</div>`)}
${bloque('Seis paradas nuevas y dos hitos', 'Solo existen en este mundo, y en cada una «Tú» hace algo distinto.', `<div class="r-paradas">
${parada('alfiletero', 344, 'El alfiletero', 'Clip de doce segundos: «Tú» se sienta en un cojín con forma de tomate, se recuesta y el sombrero se le resbala hacia atrás; al pararse se lo acomoda con las dos manos.', 'Se recuesta, y el sombrero le queda de almohada.')}
${parada('gata', 344, 'La gata de retazos', 'Clip de nueve segundos: «Tú» se sienta en un carrete junto a una gata gigante dormida, y un gatito se le sube al lado.', 'Respira y no despierta. Un gatito se le sube al lado.')}
${parada('telar', 344, 'El telar', 'Clip de siete segundos: «Tú» y el carpintero se pasan la lanzadera de mano a mano.', 'Lo que tejen entre los dos es una tabla del puente.')}
${parada('relojes', 344, 'El jardín de relojes', 'Clip de ocho segundos: «Tú» mete la mano por un aro de luz y la saca con nieve.', 'Mete la mano por el aro y la saca con nieve.')}
${parada('cierre', 344, 'El puente de cierre', 'Clip de catorce segundos: «Tú» camina con el tirador en las dos manos y el puente se va cerrando a su paso.', 'Lleva el tirador, y el puente se cierra a su paso.')}
${parada('jardin', 344, 'El jardín de dos mundos', 'Clip de ocho segundos: «Tú», parado en la costura entre dos mundos, abre las manos y le caen un copo de nieve y un pétalo.', 'En una mano, un copo de nieve; en la otra, un pétalo.')}
${parada('dedal', 505, 'Hito · El dedal', 'Clip de trece segundos: «Tú» entra en una torre con forma de dedal, se le ve subir por las ventanas y saluda desde el balcón.', 'Sube por dentro y saluda desde el balcón.')}
${parada('puntada', 505, 'Hito · La gran puntada', 'Clip de once segundos: «Tú» jala la punta del hilo y una luz recorre un arco enorme que entra y sale del lago.', 'Jala la punta y una luz recorre el arco. La menta, la esmeralda y el oro van trenzados.')}
</div>`)}
${bloque('Los héroes del pueblo', 'Diez vecinos disfrazados. Cada uno tiene un oficio y salen por turnos: en la plaza nunca hay más osos que hoy.', `
<div class="r-dos">
${foto2('ro-portada', 800, 612, 'La plaza de la portada, de día y de noche, con los diez a su tamaño real.', 'A su tamaño real en el monitor, ampliado.')}
${foto2('ro-garras-hace', 1600, 900, 'El de las garras poda dos setos con forma de osito.', '<b>El de las garras</b>El más gruñón tiene el oficio más delicado.')}
${clip('ro-clip-rey', 1280, 720, 'Clip de diez segundos: el rey toma café en su trono; el osezno le ofrece una flor y él la huele y asiente.', '<b>El rey y los oseznos</b>Nadie se atreve a acercarse, menos ellos.')}
${clip('ro-clip-hechicero', 1280, 720, 'Clip de diez segundos: se abre una rasgadura en la plaza y el hechicero la cose con hilo de luz.', '<b>El hechicero</b>Cierra las rasgaduras de la plaza.')}
${foto2('ro-escudo-hace', 1600, 900, 'El del escudo detiene la bicicleta del pan mientras cruzan tres oseznos.', '<b>El del escudo</b>Cuida el paso de los oseznos.')}
${foto2('ro-cuernos-hace', 1600, 900, 'Dos panaderas iguales; a una le salen cuernos dorados del gorro.', '<b>El bromista</b>Una de las dos no es la panadera.')}
</div><p><a class="r-ir" href="remendado-osos.html">Ver los diez, uno por uno</a></p>`)}
${bloque('Las fiestas, con su gente', 'Las tradiciones y las horas son las de hoy. Cambia el adorno, y se acercan algunos de los héroes.', `<div class="r-dos">
${foto('f-tamales', 1920, 1080, 'El 24 de diciembre de día: la capucha con ribete blanco, la estrella en la aguja más alta y la olla de tamales en la plaza.', '<b>24 de diciembre, los tamales</b>El rey de piedra se pone su ribete.')}
${foto('f-cena', 1920, 1080, 'La Nochebuena: el camino y las costuras con foquitos de colores.', '<b>Nochebuena</b>Un foquito en cada puntada de la capa.')}
${foto('f-limpia', 1920, 1080, 'El 31 de diciembre de día: el pueblo limpia la plaza.', '<b>31 de diciembre, la limpieza</b>Uno junta las hojas con las garras.')}
${foto('f-doce', 1920, 1080, 'El 31 de diciembre a la medianoche, con cohetes.', '<b>A las doce</b>Las uvas llegan servidas en un escudo.')}
${foto2('ro-fiesta-mananitas-plaza', 1110, 500, 'La plaza el 10 de mayo: el músico toca, la abuela llega y el de las garras le tiende una flor.', '<b>10 de mayo</b>El más gruñón le trajo una flor a la abuela.')}
${foto2('ro-fiesta-silencio-plaza', 1110, 500, 'El Jueves Santo: una alfombra de aserrín en la plaza y los vecinos quietos a su lado.', '<b>Jueves Santo</b>Dejó el escudo en casa. Manos juntas y cabeza baja, junto a la alfombra.')}
${foto2('ro-fiesta-baile-plaza', 1110, 500, 'Las fiestas de agosto, de noche: papel picado, músico y vecinos bailando; el rey mira.', '<b>Fiestas de agosto</b>El rey no baila, pero la bota lleva el compás.')}
${foto2('ro-fiesta-desfile-plaza', 1110, 500, 'El 15 de septiembre: la banda desfila con la bandera y banderines azul y blanco.', '<b>15 de septiembre</b>Pasa la banda, y él saluda desde la orilla.')}
${foto2('ro-fiesta-velitas-plaza', 1110, 500, 'El 2 de noviembre, de noche: una fila de velas en el suelo de la plaza.', '<b>2 de noviembre</b>El hechicero trae una vela de cera. Esa noche, nada de magia ni de música.')}
${foto2('ro-fiesta-boda-plaza', 1110, 500, 'La boda: los novios bajo el arco de flores, y caen pétalos.', '<b>La boda</b>Con el hechicero, los pétalos caen más despacio.')}
</div><p>En Semana Santa y en difuntos ninguno hace gracias. <a class="r-ir" href="remendado-osos.html">Ver cada gesto, cuadro por cuadro</a></p>`)}
${bloque('La portada, sola', 'Desde aquí, bocetos: así se pensó antes de construirla.', `<div class="r-dos">
${foto('dia', 1920, 1080, 'La portada de día: el pueblo a la izquierda y, a la derecha, el rey con su capa de mundos y el otro mundo en el cielo.', '<b>De día</b>Se lee de un vistazo. Lo que le critico: es el mapa más lleno, y el ojo tarda en encontrar a «Tú».')}
${foto('noche', 1920, 1080, 'La misma portada de noche.', '<b>De noche</b>Las costuras se encienden y el camino se sigue solo.')}
${foto('tarde', 1920, 1080, 'La misma portada al atardecer.', '<b>Al atardecer</b>El cielo queda precioso, pero el prado se pone café y muy oscuro. Hay que aclararlo.')}
${foto('lluvia', 1920, 1080, 'La misma portada con lluvia.', '<b>Con lluvia</b>Por la rasgadura no llueve: allá es otro cielo.')}
</div>`)}
${bloque('La subida', '«Tú» se ve en todo el camino.', `
${clip('m-subida', 1280, 720, 'Clip de veinte segundos: «Tú» sube desde el pueblo hasta la punta de la capucha, y la cámara se abre al final.', '<b>Del pueblo a la cumbre, en veinte segundos</b>Va mucho más rápido que en la app, para que quepa. Lo que le critico: abajo, la aguja que lleva le cruza la barriga; el lote ya lo corrige.')}
${foto('giro', 1938, 822, 'Doce cuadros seguidos: «Tú» da la vuelta en la manga y cruza la cadena bajo la cara del rey.', '<b>La curva de la manga y la cadena</b>Gira parejo y en la cadena no se detiene.')}
${foto('llega', 1938, 822, 'Doce cuadros seguidos: de la palma al puente de luz, y de ahí a la punta de la capucha.', '<b>De la palma a la cumbre</b>')}`)}
${bloque('Por los ocho lados', 'Por detrás, el trono es una catedral de hierro con su vitral. Lo que le critico: el lado del reino es el más pelado.', foto('lados', 2400, 676, 'El mapa visto por los ocho lados.'))}
${bloque('Los otros dos campamentos', 'Antes y después de llegar, de día y de noche.', `<div class="r-dos">
${mitades('l-taller', 1938, 360, 'El taller de costura con la cortina abajo, y después abierto y con luz: de día y de noche.', '<b>100k · El taller de costura</b>Sube la cortina, se prende la luz y «Tú» jala hilo.')}
${mitades('l-palma', 1938, 360, 'La esfera en la palma del rey, apagada y encendida: de día y de noche.', '<b>1M · La palma</b>Se prende la esfera y «Tú» mira el otro mundo. El lugar más bonito del camino.')}
</div>`)}
${bloque('Los once lugares del Modo ambiental', 'De día y de noche.', `<div class="r-dos">
${par('tu', '«Tú»', 'La mejor de las once.')}
${par('cumbre', 'La cumbre', '')}
${par('plaza', 'La plaza', 'El piso es de siete retazos. De día se parecen demasiado entre sí: se distinguen por la costura.')}
${par('escuela', 'La escuela', 'Tres portales a otros mundos y las capitas tendidas. El mural se lee un poco menos que hoy.')}
${par('cueva', 'La cueva', 'Es el forro de la capa. De día entra el sol; de noche, apenas la luna.')}
${par('playa', 'La playa', 'Se acaba en el cielo. De noche, los botones casi no se ven.')}
${par('laguna', 'La laguna', 'Las costuras pasan por debajo del agua.')}
${par('milpa', 'La milpa', 'Un remiendo de tierra. De noche queda oscura.')}
${par('tren', 'El tren', 'El túnel es un aro de luz.')}
${par('gira', 'La vuelta', 'Los ocho lados están vestidos.')}
${par('maqueta', 'La maqueta', 'Aquí es donde mejor se entiende la colcha.')}
</div>`)}
${bloque('La orilla', 'Los ocho lugares de siempre, con el mismo nombre.', `<div class="r-dos">
${orilla('faro', 'Mirador del faro', 'Un broche de oro que se le cayó a la capa.')}
${orilla('molino', 'Molino del río', 'Hila la luz.')}
${orilla('embarcadero', 'El embarcadero', 'La vela llega de otro mundo por el aro.')}
${orilla('garzas', 'La isla de las garzas', 'Flota, amarrada a la orilla.')}
${orilla('vado', 'El vado', 'El agua cae de una rasgadura del cielo.')}
${orilla('ninfas', 'Las ninfas', 'Son botones de costurera.')}
${orilla('arco', 'El arco de las campanas', 'De lejos parece de tablas, no de piedra. El lote lo corrige.')}
${orilla('escalinata', 'La gran escalinata', 'La colcha, en escalones.')}
</div>`)}
${bloque('La calle nueva', 'Las casas de quienes van llegando y las seis obras, cada una de un mundo. El plano y las puertas son los de hoy.', `
${foto('b-calle', 1920, 1080, 'La calle nueva completa, de día.', '<b>Con todos ya en casa</b>Es un pueblo hecho de retazos. Los vecinos no se tapan entre sí en todo el día.')}
${foto('b-calle-noche', 1920, 1080, 'La calle nueva completa, de noche.')}
<div class="r-dos">
${mitades('b-casas-frente', 1808, 562, 'La relojería y la floristería, de día y de noche.', '<b>El hierro y la selva</b>La relojería da la hora.')}
${mitades('b-casas-fondo', 1808, 562, 'La casa de la costurera, el taller del carpintero y la fila de arriba, de día y de noche.', '<b>Los retazos, la nieve, el mar, el reino y las islas</b>')}
${mitades('b-casas-torre', 1808, 562, 'La torre de la ciudad, la casa del árbol y la radio, de día y de noche.', '<b>La ciudad</b>La torre compite un poco con el reloj de la plaza.')}
${mitades('b-casas-cuartel', 1808, 562, 'El cuartel de la bombera y la última casa, de día y de noche.', '<b>El cuartel y la última casa</b>El techo de la última tiene un cuadro de cada mundo.')}
${foto('b-obras', 1932, 1030, 'Las seis obras terminadas, de día.', '<b>Las seis obras</b>Palomar, horno, pozo, juegos, pérgola y caballitos.')}
${foto('b-obras-noche', 1932, 1030, 'Las seis obras terminadas, de noche.')}
</div>
${foto('b-obras-partes', 2430, 610, 'Las seis obras a medio hacer.', 'A medio hacer: desde la primera parte se nota de qué mundo es cada una.')}`)}
${bloque('Lo que falta', '', `<ul class="r-lista">
<li>Vestir el pueblo, las paradas y las casas dentro de la app. Ya se está construyendo, por partes.</li>
<li>El prado café del atardecer, los pinos repetidos de la orilla, y la milpa y la playa, oscuras de noche.</li>
<li>Verlo en un iPhone, en la tele y en el monitor. Aquí no hay tarjeta gráfica: medí que la calle pesa lo mismo que la de hoy, pero no si se mueve fluido.</li></ul>`)}
<details><summary>La forma escogida, en barro gris</summary>${foto('gris-final', 2400, 2065, 'Barro gris del rey: de frente, de cerca, la cara, en el teléfono, en negro y por los ocho lados.')}</details>
</div></section>
<script>{const V=[...document.querySelectorAll('#remiendo video')];if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){const mira=new IntersectionObserver(l=>{for(const{target:v,isIntersecting:si}of l){if(si&&!v.dataset.alto){v.preload='auto';v.play().catch(()=>{})}else if(!v.paused){v.dataset.solo=1;v.pause();delete v.dataset.solo}}},{threshold:.6});for(const v of V)mira.observe(v)}}</script><!--/remiendo-->`;
let t = await readFile(P, 'utf8');
t = t.replace(/<!--remiendo-->[\s\S]*?<!--\/remiendo-->\n?/, '').replace('<main>\n', () => `<main>\n${seccion}\n`);
if (!t.includes('href="#remiendo"')) t = t.replace('<div class="w scroll">', '<div class="w scroll"><a href="#remiendo">El mundo remendado</a>');
await writeFile(P, t);
