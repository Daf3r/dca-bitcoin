# Todo en 3D: lo que falta y en qué va

Encargo del dueño (23 dic 2026): **toda la app usa el estilo 3D**. Está hecho cuando ninguna pantalla enseña un dibujo SVG viejo, salvo como respaldo. No se tocan los cálculos ni los datos.

La lista sale de abrir las cuatro pestañas, todas las ventanas y las páginas sueltas, con un libro lleno y con uno vacío, y de cruzarlo con cada función de `arte-*.js` que dibuja algo.

**Qué no cuenta como dibujo viejo**: los iconos de un solo trazo de los botones, las líneas y los ejes de los gráficos, y los textos que van en SVG encima de una foto. El respaldo (la escena SVG) sale solo cuando el aparato no puede con el 3D.

## 1. La escena y el arranque (499)
- [x] El valle en 3D, encendido de entrada; el dibujo SVG, solo de respaldo.
- [x] Mientras carga: una foto del valle en 3D, no la montaña SVG.
- [x] La entrada (`/login`): el osito del formulario y el del correo.
- [x] La montañita de la cabecera pequeña al bajar (`#minicab-alt`).
- [x] Los iconos de la app (192, 512, recortable, Apple, accesos directos) y las doce pantallas de arranque del iPhone.
- [x] El Modo ambiental sin 3D: el osito del prado.
- [x] La página de visita y la de medir.

## 2. Modo TV (495)
- [x] La montaña, las tarjetas, el paseo de la cámara, el marco y el álbum.
- [x] El osito dormido de la noche y la apertura del álbum.
- [x] Las veladas de fiesta y la parada del tren.

## 3. Objetos pequeños de las tarjetas (496)
- [x] Resumen: moneda del precio, mochila del equipo, estampilla del recibo, sobre del aviso, el tiempo del Diario, medallita de la racha, billetera, calendario, huella y mosaico.
- [x] Constancia: las casitas de las semanas (`#bp-pueblo`) y el marco del osito que lee.
- [x] Cartas: el sobre abierto y el sellado.
- [x] Gráficos: billete, calculadora, moneda, rueda de la dificultad, montaña del millón y moneda partida.
- [x] Historia: pinos, cámara, cuadro, diploma, libro abierto y pasaporte.
- [x] Brújula de las metas, sello de la incursión y cabecera del Diario.
- [x] Movimientos y Gráficos sin compras: la escena de «Aún no hay nada».
- **El letrero de la portada**, con el precio y la próxima parada, está plantado en el prado; donde no hay 3D, es su foto. [697, 698]
- **«Resultado»**, en Gráficos, es un lago con su poste y su barca, en fotos del valle. [515]

## 4. Pulso de la red y Observatorio (497)
- [x] El tren de los bloques, el reloj de los diez minutos y el arco de la emisión.
- [x] La lámina de cada día señalado (`arte-almanaque.js: ilustracionDia`).
- [x] La cabecera del Observatorio y el fondo de sus curvas; la ventana del precio.
- [x] La guía (`guia.html`): postal, medalla del millón y arco.

## 5. Anuario, sellos y calendario (498)
- [x] «Las cumbres del año», la medalla de la familia, las postales y las huellas del Anuario.
- [x] Los sellos de lacre, el sello de cada semana y el certificado.
- [x] Los dibujos del calendario de fiestas (`#ca-lista`).
- [x] La celebración: medallas del halving y del millón; las firmas y las piedritas.

## 6. Galería del valle (493)
- [x] El cuadro de hoy, los siete dibujos, sus miniaturas y el fondo de la sala.

## 7. Metas y El pueblo (494)
- [x] La parada, las etapas y las cumbres, con su lámina.
- [x] El equipo del guía.
- [x] Las cuatro vistas de El pueblo y su botón en la escena.

## 8. Dibujos escondidos en ventanas (500)
- [x] El osito que escribe en la hoja de anotar y en «Ganancia»; la primera página de un libro vacío.
- [x] El cartero de la hoja, la estampilla de «Qué hay de nuevo» y el banderín del mensaje.
- [x] La postal (`postal-valle.js`), el mapa de bolsillo de Constancia y la ventana de «Viajar en el tiempo».
- [x] Los interiores (`interiores.js`), la sala (`sala.js`) y el viaje de la tele (`viaje-tv.js`).
- [x] «Hace un año», la revisión de la ubicación y los botones con dibujito de Historia.
- [x] «Doomsday»: el botón no hacía nada con el 3D, y su portal seguía dibujado en los fondos y en la tele (501).
- [x] El panorama de «Explorar el valle» (`lente.js`): con el 3D, ese botón y «Un día en familia» llevan al valle de verdad; «Guardarropa de temporada» no sale, porque cada quien ya va vestido según el día (501).

## Lo que sigue en SVG, y por qué
- **La escena de respaldo** (montaña, pueblo, osos y panorama): solo en un aparato sin tarjeta gráfica, con ahorro de datos o si se apaga el 3D en «Tu cuenta».
- **Lo que sale de los datos**: líneas y ejes de los gráficos, el sendero y los puntos sobre una foto, el grabado y la roseta del certificado, el tejido de la galería.
- **Iconos de un trazo** de los botones, matasellos y huellas de tinta.
