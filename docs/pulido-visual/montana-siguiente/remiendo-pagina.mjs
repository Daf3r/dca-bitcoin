// «El mundo remendado» en la página: va arriba de todo. `node remiendo-pagina.mjs`, después de primera.mjs y reino.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url);
const LARGAS = /^(l-|p-|giro|llega|lados|b-obras-partes)/;
const foto = (k, w, h, alt, pie = '', clase = '') => `<figure${clase || LARGAS.test(k) ? ` class="${[clase, LARGAS.test(k) ? 'larga' : ''].filter(Boolean).join(' ')}"` : ''}><div class="foto"${LARGAS.test(k) ? ` tabindex="0" role="group" aria-label="${alt.split(':')[0].replace(/\.$/, '')}: lámina ancha, se desliza de lado"` : ''}><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const CSS = `<style>#remiendo .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none}#remiendo .foto{border-radius:16px}
#remiendo .r-dos,#remiendo .r-tres,#remiendo .r-cuatro,#remiendo .r-app{display:grid;gap:22px 20px;align-items:start}#remiendo .r-dos{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-tres{grid-template-columns:repeat(3,minmax(0,1fr))}#remiendo .r-cuatro{grid-template-columns:repeat(4,minmax(0,1fr))}#remiendo .r-app{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.26fr) minmax(0,.26fr)}
#remiendo figcaption{max-width:62ch;font-size:clamp(15px,1.05vw,17px)}#remiendo figcaption b{color:var(--ink);font:560 clamp(18px,1.3vw,22px)/1.25 Fraunces,Georgia,serif;display:block;margin-bottom:2px}#remiendo .r-bloque{display:grid;gap:18px}#remiendo .r-bloque>p{color:var(--mut)}
#remiendo .r-lista{margin:0;padding-left:1.15em;display:grid;gap:8px;max-width:75ch}#remiendo summary{cursor:pointer;min-height:48px;padding:12px 0;font:560 clamp(20px,1.7vw,25px)/1.2 Fraunces,Georgia,serif}
@media(max-width:900px){#remiendo .r-tres{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-app{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-app>:nth-child(-n+2){grid-column:1/-1}}
@media(max-width:700px){#remiendo .ancha{width:calc(100% - 24px)}#remiendo .r-dos,#remiendo .r-tres{grid-template-columns:minmax(0,1fr)}#remiendo .r-cuatro{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .foto{border-radius:12px}#remiendo .larga .foto{overflow-x:auto;-webkit-overflow-scrolling:touch}#remiendo .larga .foto img{width:860px!important;max-width:none!important}#remiendo .larga figcaption::after{content:"Desliza la imagen de lado.";display:block;font-size:13px;color:var(--mut)}}</style>`;
const bloque = (titulo, intro, dentro) => `<div class="r-bloque"><h3>${titulo}</h3>${intro ? `<p>${intro}</p>` : ''}${dentro}</div>`;
const par = (k, nombre, texto) => foto(`s-${k}`, 1808, 506, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);
const orilla = (k, nombre, texto) => foto(`o-${k}`, 1808, 692, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);

const parada = (k, h, nombre, texto) => foto(`p-${k}`, 1806, h, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);

const seccion = `<!--remiendo-->${CSS}<section id="remiendo" class="campo"><div class="ancha">
<div class="pre"><h2>El mundo remendado</h2>
<p class="lead">Bocetos. Un rey sentado en su trono: su capa cae hasta el valle y <b>cada remiendo es un mundo</b>, cosido a los otros con hilo de luz. Detrás, por un cielo descosido, asoma el que viene.</p></div>
${foto('dia', 1920, 1080, 'La portada de día: el pueblo a la izquierda y, a la derecha, el rey con su capa de mundos y el otro mundo en el cielo.', '<b>De día</b>Lo mejor: se lee de un vistazo y nada tapa la cara del rey. Lo que le critico: es el mapa más lleno, y el ojo tarda un poco en encontrar a «Tú».')}
${foto('noche', 1920, 1080, 'La misma portada de noche.', '<b>De noche</b>Es la mejor de todas: las costuras se encienden y el camino se sigue solo.')}
<div class="r-dos">
${foto('tarde', 1920, 1080, 'La misma portada al atardecer.', '<b>Al atardecer</b>El cielo queda precioso, pero el prado de abajo se pone café y muy oscuro. Hay que aclararlo.')}
${foto('lluvia', 1920, 1080, 'La misma portada con lluvia.', '<b>Con lluvia</b>Llueve en el valle, y por la rasgadura no: allá es otro cielo.')}
</div>
${bloque('Dentro de la app', 'Con un saldo inventado. El número nunca toca la montaña.', `<div class="r-app">
${foto('app-dia', 1920, 1080, 'La app a 1920, de día.', '<b>El monitor y el teléfono</b>Corrí las etiquetas: la de 100k tapaba su bandera y la de 1M, a «Tú».')}
${foto('app-noche', 1920, 1080, 'La app a 1920, de noche.')}
${foto('app-tel', 780, 1688, 'La app en el teléfono, de día.')}
${foto('app-tel-n', 780, 1688, 'La app en el teléfono, de noche.')}
</div>`)}
${bloque('En el teléfono', '', `<div class="r-cuatro">
${foto('tel-dia', 780, 1688, 'El teléfono, de día.', '<b>Día</b>')}${foto('tel-tarde', 780, 1688, 'El teléfono, al atardecer.', '<b>Tarde</b>')}${foto('tel-lluvia', 780, 1688, 'El teléfono, con lluvia.', '<b>Lluvia</b>')}${foto('tel-noche', 780, 1688, 'El teléfono, de noche.', '<b>Noche</b>')}
</div><p>Cabe entero, con la cara del rey en el centro. Lo que se pierde es lo chiquito: el taller y la esfera se adivinan más que verse.</p>`)}
${bloque('Por los ocho lados', 'Por detrás, el trono es una catedral de hierro con su vitral. Lo que le critico: el lado del reino es el más pelado, y dando la vuelta se pasa un poco del tope de peso.', foto('lados', 2400, 676, 'El mapa visto por los ocho lados.'))}
${bloque('La subida', '«Tú» se ve en todo el camino.', `
<figure><div class="foto"><video src="img/m-subida.mp4" poster="img/m-subida.webp" width="1280" height="720" controls muted playsinline loop preload="none" aria-label="Clip de veinte segundos: «Tú» sube desde el pueblo hasta la punta de la capucha, y la cámara se abre al final."></video></div><figcaption><b>Veinte segundos, del pueblo a la cumbre</b>Va mucho más rápido que en la app, para que quepa. Lo que le critico: en los tramos de abajo la aguja que lleva le cruza la barriga; el lote lo corrige.</figcaption></figure>
${foto('giro', 1938, 822, 'Doce cuadros seguidos: «Tú» da la vuelta en la manga y cruza la cadena bajo la cara del rey.', '<b>La curva de la manga y la cadena</b>Gira parejo y en la cadena no se detiene.')}
${foto('llega', 1938, 822, 'Doce cuadros seguidos: de la palma al puente de luz, y de ahí a la punta de la capucha, donde se voltea y mira al frente.', '<b>De la palma a la cumbre</b>Sube por el pliegue y arriba se voltea.')}`)}
${bloque('Los tres campamentos', 'Nuevo. En cada lámina, de izquierda a derecha: de día sin llegar y ya ahí; de noche sin llegar y ya ahí. Si el saldo baja, se apaga como se prendió, sin aviso.', `
${foto('l-taller', 1938, 360, 'El taller de costura con la cortina abajo, y después abierto y con luz, con «Tú» jalando el hilo; de día y de noche.', '<b>100k · El taller de costura</b>Sube la cortina, se prende la luz y el hilo pasa por la hebilla. «Tú» jala hilo.')}
${foto('l-palma', 1938, 360, 'La esfera en la palma del rey, apagada y encendida, con «Tú» mirando el otro mundo; de día y de noche.', '<b>1M · La palma</b>Se prende la esfera y «Tú» mira el otro mundo. El lugar más bonito del camino.')}
${foto('l-cumbre', 1938, 360, 'La capucha sin su costura de luz y con ella, con «Tú» junto a la bandera; de día y de noche.', '<b>10M · La punta de la capucha</b>El hilo le cose el borde a la capucha. De día se nota poco; de noche, mucho.')}`)}
${bloque('Las fiestas, con su gente', 'Las tradiciones, las horas y los guiones son los de hoy; aquí cambia el adorno, y se acercan algunos de los vecinos disfrazados.', `<div class="r-dos">
${foto('f-tamales', 1920, 1080, 'El 24 de diciembre de día: la capucha con ribete blanco, la estrella en la aguja más alta y la olla de tamales en la plaza.', '<b>24 de diciembre, los tamales</b>La figura se pone su ribete, y la estrella va en la aguja más alta. Es de las que más me gustan.')}
${foto('f-cena', 1920, 1080, 'La Nochebuena: el camino y las costuras con foquitos de colores.', '<b>Nochebuena</b>Un foquito en cada puntada de la capa. El rey llega a cenar con un regalo y no dice de quién es.')}
${foto('f-limpia', 1920, 1080, 'El 31 de diciembre de día: el pueblo limpia la plaza.', '<b>31 de diciembre, la limpieza</b>Uno junta las hojas con las garras y otro le saca brillo al farol.')}
${foto('f-doce', 1920, 1080, 'El 31 de diciembre a la medianoche, con cohetes.', '<b>A las doce</b>Las doce uvas llegan servidas en un escudo. Los cohetes tapan poco y la cara queda libre.')}
</div><p>Las cuatro pasan un poco del tope de peso. En las demás fechas la figura ya tiene su adorno, pero la gente todavía es propuesta.</p>`)}
${bloque('Los once lugares del Modo ambiental', 'De día a la izquierda, de noche a la derecha.', `<div class="r-dos">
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
${bloque('Seis paradas nuevas y dos hitos', 'Solo existen en este mundo, y en cada una «Tú» hace algo distinto. De día a la izquierda, de noche a la derecha.', `<div class="r-bloque">
${parada('alfiletero', 344, 'El alfiletero', '«Tú» se recuesta en el cojín. Las puntas van todas hacia adentro.')}
${parada('telar', 344, 'El telar', '«Tú» y el carpintero se pasan la lanzadera. De noche es el más oscuro.')}
${parada('relojes', 344, 'El jardín de relojes', '«Tú» mete la mano por el aro y la saca con nieve.')}
${parada('gata', 344, 'La gata de retazos', 'Respira y no despierta; un gatito se le sube al lado a «Tú». Es la que menos se entiende de lejos.')}
${parada('cierre', 344, 'El puente de cierre', '«Tú» lleva el tirador con las dos manos y el puente se cierra a su paso.')}
${parada('jardin', 344, 'El jardín de dos mundos', 'En una mano le cae un copo de nieve; en la otra, un pétalo.')}
${parada('dedal', 505, 'Hito · El dedal', '«Tú» sube por dentro, se le ve por las ventanas y saluda desde el balcón.')}
${parada('puntada', 505, 'Hito · La gran puntada', '«Tú» jala la punta y una luz recorre el arco. De día, el verde es muy parejo.')}
</div>`)}
${bloque('La calle nueva', 'Las casas de quienes van llegando y las seis obras, cada una de un mundo. El plano y las puertas son los de hoy.', `
${foto('b-calle', 1920, 1080, 'La calle nueva completa, de día.', '<b>Con todos ya en casa</b>De día es muy llena de color. De noche se ve mejor.')}
${foto('b-calle-noche', 1920, 1080, 'La calle nueva completa, de noche.')}
<div class="r-dos">
${foto('b-casas-frente', 1808, 562, 'La relojería y la floristería, de día y de noche.', '<b>El hierro y la selva</b>La relojería da la hora.')}
${foto('b-casas-fondo', 1808, 562, 'La casa de la costurera, el taller del carpintero y la fila de arriba, de día y de noche.', '<b>Los retazos, la nieve, el mar, el reino y las islas</b>')}
${foto('b-casas-torre', 1808, 562, 'La torre de la ciudad, la casa del árbol y la radio, de día y de noche.', '<b>La ciudad</b>La torre compite un poco con el reloj de la plaza.')}
${foto('b-casas-cuartel', 1808, 562, 'El cuartel de la bombera y la última casa, de día y de noche.', '<b>El cuartel y la última casa</b>El techo de la última tiene un cuadro de cada mundo.')}
${foto('b-obras', 1932, 1030, 'Las seis obras terminadas, de día.', '<b>Las seis obras</b>Palomar, horno, pozo, juegos, pérgola y caballitos.')}
${foto('b-obras-noche', 1932, 1030, 'Las seis obras terminadas, de noche.')}
</div>
${foto('b-obras-partes', 2430, 610, 'Las seis obras a medio hacer.', 'A medio hacer: desde la primera parte se nota de qué mundo es cada una.')}`)}
${bloque('Lo que falta', '', `<ul class="r-lista">
<li>Ya se está construyendo, en su propio lote. Ahí se corrigen la aguja, los triángulos naranja de la cueva, el arco, los pinos repetidos de la orilla, y la milpa y la playa oscuras de noche.</li>
<li>Bajar de peso la calle completa, la vuelta por detrás y las fiestas.</li>
<li>Verlo en un iPhone, en la tele y en el monitor: aquí no hay tarjeta gráfica, así que no he medido si se mueve fluido.</li></ul>`)}
<details><summary>La forma escogida, en barro gris</summary>${foto('gris-final', 2400, 2065, 'Barro gris del rey: de frente, de cerca, la cara, en el teléfono, en negro y por los ocho lados.')}</details>
</div></section><!--/remiendo-->`;
let t = await readFile(P, 'utf8');
t = t.replace(/<!--remiendo-->[\s\S]*?<!--\/remiendo-->\n?/, '').replace('<main>\n', `<main>\n${seccion}\n`);
if (!t.includes('href="#remiendo"')) t = t.replace('<div class="w scroll">', '<div class="w scroll"><a href="#remiendo">El mundo remendado</a>');
await writeFile(P, t);
