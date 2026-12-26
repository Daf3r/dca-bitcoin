// «El mundo remendado» en la página: va arriba de todo. `node remiendo-pagina.mjs`, después de primera.mjs y reino.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url);
const foto = (k, w, h, alt, pie = '', clase = '') => `<figure${clase ? ` class="${clase}"` : ''}><div class="foto"><img src="img/m-${k}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const CSS = `<style>#remiendo .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none}#remiendo .foto{border-radius:16px}
#remiendo .r-dos,#remiendo .r-tres,#remiendo .r-cuatro,#remiendo .r-app{display:grid;gap:22px 20px;align-items:start}#remiendo .r-dos{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-tres{grid-template-columns:repeat(3,minmax(0,1fr))}#remiendo .r-cuatro{grid-template-columns:repeat(4,minmax(0,1fr))}#remiendo .r-app{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.26fr) minmax(0,.26fr)}
#remiendo figcaption{max-width:62ch;font-size:clamp(15px,1.05vw,17px)}#remiendo figcaption b{color:var(--ink);font:560 clamp(18px,1.3vw,22px)/1.25 Fraunces,Georgia,serif;display:block;margin-bottom:2px}#remiendo .r-bloque{display:grid;gap:18px}#remiendo .r-bloque>p{color:var(--mut)}
#remiendo .r-lista{margin:0;padding-left:1.15em;display:grid;gap:8px;max-width:75ch}#remiendo summary{cursor:pointer;min-height:48px;padding:12px 0;font:560 clamp(20px,1.7vw,25px)/1.2 Fraunces,Georgia,serif}
@media(max-width:900px){#remiendo .r-tres{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-app{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .r-app>:nth-child(-n+2){grid-column:1/-1}}
@media(max-width:700px){#remiendo .ancha{width:calc(100% - 24px)}#remiendo .r-dos,#remiendo .r-tres{grid-template-columns:minmax(0,1fr)}#remiendo .r-cuatro{grid-template-columns:repeat(2,minmax(0,1fr))}#remiendo .foto{border-radius:12px}}</style>`;
const bloque = (titulo, intro, dentro) => `<div class="r-bloque"><h3>${titulo}</h3>${intro ? `<p>${intro}</p>` : ''}${dentro}</div>`;
const par = (k, nombre, texto) => foto(`s-${k}`, 1808, 506, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);
const orilla = (k, nombre, texto) => foto(`o-${k}`, 1808, 692, `${nombre}: de día a la izquierda, de noche a la derecha.`, `<b>${nombre}</b>${texto}`);

const seccion = `<!--remiendo-->${CSS}<section id="remiendo" class="campo"><div class="ancha">
<div class="pre"><h2>El mundo remendado</h2>
<p class="lead">Bocetos. Un rey sentado en su trono: su capa cae hasta el valle y <b>cada remiendo es un mundo</b>, cosido a los otros con hilo de luz. Detrás, por un cielo descosido, asoma el que viene.</p></div>
${foto('dia', 1920, 1080, 'La portada de día: el pueblo a la izquierda y, a la derecha, el rey con su capa de mundos y el otro mundo en el cielo.', '<b>De día</b>Lo mejor: se lee de un vistazo y nada tapa la cara del rey. Lo que le critico: es el mapa más lleno; el ojo tarda un poco en encontrar a «Tú».')}
<div class="r-tres">
${foto('noche', 1920, 1080, 'La misma portada de noche.', '<b>De noche</b>Es la mejor de las cuatro: las costuras se encienden y el camino se sigue solo.')}
${foto('tarde', 1920, 1080, 'La misma portada al atardecer.', '<b>Al atardecer</b>El verde de la capa se apaga un poco contra el cielo naranja.')}
${foto('lluvia', 1920, 1080, 'La misma portada con lluvia.', '<b>Con lluvia</b>El otro mundo casi se borra. Me gusta: con mal tiempo no se ve lejos.')}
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
${bloque('La subida', '«Tú» se ve en todo el camino. Va de espaldas cuando el camino se va para atrás, y al detenerse mira al frente.', `
<figure><div class="foto"><video src="img/m-subida.mp4" poster="img/m-subida.webp" width="1280" height="720" controls muted playsinline loop preload="none" aria-label="Clip de veinte segundos: «Tú» sube desde el pueblo hasta la punta de la capucha, y la cámara lo acompaña."></video></div><figcaption>Veinte segundos, del pueblo a la cumbre. Va mucho más rápido que en la app, para que quepa.</figcaption></figure>
${foto('giro', 1938, 822, 'Doce cuadros seguidos: «Tú» da la vuelta en la manga y cruza la cadena bajo la cara del rey.', '<b>La curva de la manga y la cadena</b>Antes daba un salto en la curva; ahora gira parejo. En la cadena no se detiene nunca.')}
${foto('llega', 1938, 822, 'Doce cuadros seguidos: de la palma al puente de luz, y de ahí a la punta de la capucha, donde se voltea y mira al frente.', '<b>De la palma a la cumbre</b>Sube por el pliegue y arriba se voltea.')}
<div class="r-tres">
${foto('camp-1', 1600, 900, '100k: «Tú» junto al taller de costura, en el cinturón del rey.', '<b>100k · El taller de costura</b>En la hebilla del cinturón. Lo corrí a un lado, porque tapaba el taller.')}
${foto('camp-2', 1600, 900, '1M: «Tú» en la palma del rey, con la esfera y el otro mundo detrás.', '<b>1M · La palma</b>El lugar más bonito del camino.')}
${foto('camp-3', 1600, 900, '10M: «Tú» en la punta de la capucha, junto a la bandera, y los tres en el hombro.', '<b>10M · La punta de la capucha</b>La bandera va en un botón cosido, y se ve entera a su lado.')}
</div>`)}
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
${bloque('La orilla', 'Los ocho lugares de siempre, con el mismo nombre. Las seis paradas propias están escritas, no modeladas.', `<div class="r-dos">
${orilla('faro', 'Mirador del faro', 'Un broche de oro que se le cayó a la capa.')}
${orilla('molino', 'Molino del río', 'Hila la luz.')}
${orilla('embarcadero', 'El embarcadero', 'La vela llega de otro mundo por el aro.')}
${orilla('garzas', 'La isla de las garzas', 'Flota, amarrada a la orilla.')}
${orilla('vado', 'El vado', 'El agua cae de una rasgadura del cielo.')}
${orilla('ninfas', 'Las ninfas', 'Son botones de costurera.')}
${orilla('arco', 'El arco de las campanas', 'De lejos parece de tablas, no de piedra. Es el que más pesa.')}
${orilla('escalinata', 'La gran escalinata', 'La colcha, en escalones.')}
</div>`)}
${bloque('Por los ocho lados', 'Por detrás, el trono es una catedral de hierro con su vitral. La espalda se pasa un poco del tope de peso; bajarla es condición para mezclar.', foto('lados', 1930, 1088, 'El mapa visto por los ocho lados.'))}
${bloque('Lo que falta', '', `<ul class="r-lista">
<li>Que los campamentos se enciendan al llegar, y el gesto de «Tú» en cada uno. Hoy son propuesta.</li>
<li>Las seis paradas propias y los dos hitos de etapa.</li>
<li>Bajar de peso el arco, la maqueta por tres lados y tres fiestas.</li>
<li>Verlo en un iPhone, en la tele y en tu monitor: aquí no hay tarjeta gráfica, así que la fluidez no la he medido.</li></ul>`)}
<details><summary>La forma escogida, en barro gris</summary>${foto('gris-final', 2400, 2065, 'Barro gris del rey: de frente, de cerca, la cara, en el teléfono, en negro y por los ocho lados.')}</details>
</div></section><!--/remiendo-->`;
let t = await readFile(P, 'utf8');
t = t.replace(/<!--remiendo-->[\s\S]*?<!--\/remiendo-->\n?/, '').replace('<main>\n', `<main>\n${seccion}\n`);
if (!t.includes('href="#remiendo"')) t = t.replace('<div class="w scroll">', '<div class="w scroll"><a href="#remiendo">El mundo remendado</a>');
await writeFile(P, t);
