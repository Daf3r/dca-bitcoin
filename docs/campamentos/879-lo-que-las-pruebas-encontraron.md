# 879 · Lo que las pruebas encontraron en el pulido

La primera corrida completa en GitHub con los tres mapas pulidos dejó once pruebas en rojo. La mayoría encontró algo de verdad, y se corrigió en el mapa o en su código. En las demás, lo que había cambiado a propósito era lo que la prueba esperaba. Ninguna se quitó ni se aflojó.

## Corregido en los mapas
- **Botones y piedras en el aire.** En el mundo remendado, los cinco botones que sujetan el río flotaban hasta un metro sobre la arena: la orilla que se dibuja va más abajo que la altura calculada. Ahora están hundidos en ella. En el arroyo alto del valle, una piedra asomaba al vacío en lo más empinado; ahora las de la cuesta se entierran más. (`nada_flota`)
- **El viñedo del reino casi sin sombra.** Solo la hacía la pared de hojas. Ahora también la estaca y los brotes de arriba. (`sombra_ligera`)
- **El tren de lejos casi sin sombra.** Las molduras largas y sencillas ya la hacen: lo que se queda sin sombra baja del 31 al 20 % en el reino, del 27 al 4 en el valle y del 21 al 8 en el remendado. (`sombra_ligera`)

## Corregido en el código
- **La versión ligera pesaba de más.** Desde el [869](869-nada-liso.md) cada punto lleva el dato de su textura, y dos puntos con distinto dato no se juntaban aunque fueran del mismo material. Ahora solo los separan el material y la veta (`detalle.js: deQueEs`). La portada ligera del valle baja de 1.80 a 1.57 millones de triángulos, y de cerca la imagen es la misma. (`valle_ligero`)
- **La textura cambiaba al juntar un oso en una sola pieza.** Al juntarlo, sus medidas pasan a metros y la tela se buscaba en otra escala. Cada pieza guarda ahora su `talla`, y se ve igual junta que suelta: entre 0 y 3 puntos de diferencia en todo el cuadro, contra unos 40 antes. El día más cargado del año pide 279 dibujos de los 320. (`un_dibujo`)
- **El tren sin armar** ya es una forma vacía de verdad, que no hace tropezar a quien recorre la escena. (`valle_3d`)
- **Las lomas de «Próxima parada»** en el remendado no cargaban solas: pedían el tren a un archivo que a su vez las esperaba. Ahora se lo da quien las llama. (`cerros_reino`)

## Lo que salía en las fotos y en la app no
Al compilar para la app se quitan los espacios de los sombreadores ([862](862-el-recodo-cosido.md)), pero no se quitaban de los textos que se buscan en ellos para cambiarles algo. El texto no aparecía, el cambio se perdía y nadie avisaba. Las fotos salen del código sin acortar, así que ahí se veía bien. Se perdían:

| Mapa | Lo que se ve ahora en la app |
|---|---|
| Los tres | La casa nueva del pueblo sube hilada por hilada, como se hizo en el [631](631-las-casas-y-la-calle-nueva.md). Aparecía entera, de golpe |
| Valle y reino | La otra montaña tiene la nieve más abajo, con su borde |
| Reino | Debajo de la poza, el agua baja por su canal de piedra |
| Remendado | Debajo de la poza, el agua es de hilos |

- `compilar.mjs: buscados` apunta todo texto que alguien busca y lo deja intacto en los dos lados. Quien escriba un cambio nuevo no tiene que hacer nada.
- **Una prueba que falla si vuelve a pasar** (`los_reemplazos`): cada texto que se busca aparece en lo compilado las mismas veces que en el código, y en los tres mapas armados, cuatro días del año, ninguno se queda sin encontrar. Con los archivos de antes, falla.
- De paso, mirando la cascada en la app: en el reino y en el remendado asomaba por encima de la poza un rectángulo del río de abajo. Ahora empieza debajo del agua.

## Dos retoques del agua

Los pidió quien organiza, al mirar lo compilado de cerca.

- **Remendado, la caída del regazo** (`remiendo/cascada.js: fleco`). Era una tira que se cortaba en la costura y acababa en un rectángulo blanco a media loma. Ahora son once cabos de lana que salen del mar tejido, bajan pegados a la tela y terminan cosidos a ella, cada uno a su altura, con puntadas crema. El alto se lee de la malla que se dibuja (`capa.js: MALLA`), no de la forma calculada: en el escalón de la costura las dos se separan hasta 0.6. Sustituye a `cascadaDelRegazo` y al remanso que quedaba debajo de la tela: una llamada de dibujo menos y el mismo peso.
- **Reino, la espuma al pie de las caídas** (`reino/espuma.js`). Eran trece bolas lisas. Ahora es un ruedo bajo con burbujas y huecos, como el de la cueva, y el último metro de la lámina también hierve. La caída del arco se estrechó para que no se salga de él. Al quitar las bolas se vio que la segunda caída acababa en el pasto, sin nada que la recibiera: tiene su pila de piedra, al borde de la calle. Con lluvia, el ruedo crece con el caudal.

Pesos: el reino, 159.0 de 168 KB; el remendado, 118.9 de 120. Ningún cuadro del año pasa de 279 llamadas (tope, 320).

## Cuatro retoques antes de las fotos
Se vieron al mirar los tres mapas con las cámaras de la app:

- **El sauce del valle** entraba cortado por abajo en la vista de la escuela, y se le veían las ramas por encima. Queda un metro más cerca de la laguna y es un poco más bajo. No se corrió más porque por ahí caminan los hermanos hacia el agua. En la vista de la laguna sigue completo.
- **El camino a la escuela, en el remendado**: una flor nacía encima de una losa y otra entre los lápices de la cerca. En las losas y en la cerca ya no nace nada, y lo demás del prado no se movió.
- **El arco del agua, en el reino**: su muro no llegaba al suelo y por la rendija se veía el fondo. Ahora baja hasta la tierra.
- **La poza de ese arco**: el terreno la atravesaba en una franja café, tres centímetros más alta que el agua. El agua sube nueve centímetros y la cubre.

## Las fotos de la app, hechas de nuevo
Todas las fotos y los retratos se repiten una sola vez, con los mapas ya terminados. **La que sale igual a la vista se queda como estaba**: `todas.py` compara la nueva con la guardada y no la cambia si difieren en menos de 0.35 % de los puntos. Al mirarlas una por una salió esto:

- **La luz de noche cortada en línea recta** en el mercado, la escuela y las casas de «El pueblo». Cada lámpara alumbra una zona, y esas vistas caen entre dos. En las fotos, cada lámpara va en las dos zonas, y `firmes: true` impide que el valle le cambie el sitio y el alcance.
- **Una baranda, un poste o una flor delante de alguien.** La lista de `borra` recoge lo que va fundido con lo demás; con un quinto número, `1`, también lo que no hace sombra. El astrónomo del mirador quedaba detrás de la cuerda nueva.
- **De noche, los osos de «El pueblo» salían partidos por la mitad**, y también la estación. Ya pasaba antes del pulido: cada capa trae tres luces apiladas y la de noche se leía a medio camino (84 % en vez de 100 %). `duodecima_plaza` lo comprueba.
- **Dos láminas del libro que se abre.** En «bosque» se colaba media escuela: en el valle mira ahora a los pinos de la ladera; los otros dos mapas siguen con su vista. En «tren», la estación tapaba la locomotora, y el tren va siete metros antes.
- **Los tres pericos.** Bajaron de lugar a comer hace unos lotes y la foto seguía mirando al anterior: en el remendado salía vacía. Al buscarlos apareció algo del mapa: un alfiletero del rincón (862) crecía justo donde comen, y dos quedaban metidos en él. Ya no nace ninguno ahí (`remiendo/rincon.js: dondeComen`), y la foto los ve de cerca en los tres mapas.
- **El borde del prado, delante de los osos.** Las flores, las piedras y los cristales que hay ahora en primer plano tapaban a los hermanos en seis fotos de fechas, y la puerta en las firmas del reino. `reparto.fuera` aparta de una toma, por su nombre, esa pieza entera; en el mapa sigue donde estaba.
- **La primera posada del reino** salía con los villancicos, sin los peregrinos: desde que el reino tiene sus diez vecinos, las tardes de diciembre sin posada son otra escena. La toma pide ahora la posada (`tp-posada`).
- **La tarima que flota junto al castillo** salía cortada en el borde de los fondos de la entrada, de la foto del selector y de la primera lámina del libro, o tapaba el título. Ahí se aparta (`quita`); en la app sigue en su sitio.
- **El quiosco nuevo del reino** cambió el escondite del gato, que quedaba cortado en su foto: esa toma mira ahora hacia él.
- **El icono de la app no cambia.** El nuevo se ve igual a su tamaño, y en Android cambiarlo saca un aviso. Las pantallas de arranque del iPhone sí llevan el valle nuevo (`scripts/generar-arranque.mjs`).
- **Un osezno en el aire, en el libro del reino.** En «bosque» se paraba más arriba que su amiga, porque esa ladera es más empinada. Ya venía así de antes. Los dos están ahora al mismo nivel, como en el remendado.
- **El peso.** Con textura, una foto pesa más. Las grandes (la de espera, los fondos, el mirador, la sala y tres de «La red») bajan un poco de calidad, sin que se note a su tamaño: la de espera, que es lo primero que se ve, casi vuelve a lo que pesaba.
- **El reino tiene su propia ropa.** Las demás piezas sueltas (la luna, los recuerdos, los sellos, los pinos) son las del valle en los tres mapas, y no se repiten. Tampoco las lomas de «Próxima parada» del reino, que son las mismas. Las del remendado sí son suyas: sus pinos son otros.

## Lo que se calculaba dos veces, o donde no se ve
- **La roca del castillo** (reino): las grietas de cada punto se buscaban para el color y otra vez para el relieve, y también en los muros, donde no se ven. Ahora se buscan una vez, y en un muro solo si está junto a la roca.
- **El prado del reino y el del remendado** buscaban en todas partes las grietas de una roca que esos suelos no tienen. Ahora, solo en la nieve y en la orilla del río.
- La imagen es la misma, punto por punto, en nueve vistas de cerca y en la portada. Pintando solo esa pieza, sin tarjeta gráfica, el suelo tarda un 12 % menos y la peña del reino, un 10 %. **Lo que gana el iPhone falta medirlo.**

## Cambiado en las pruebas, porque el mapa cambió a propósito
- `hermanos_tele` espera a que la tele esté lista: desde el [871](871-lo-que-se-baja-despues.md) las tomas del vuelo bajan al entrar en ella.
- `nada_flota` acepta el mirador en vuelo del reino desde los 34 metros y no desde los 40: desde el [878](878-lo-que-seguia-liso.md) baja un poco para dejar libre el precio, y más en una pantalla tan baja como la de la prueba.
- `paisajes_de_la_villa` mide el fondo del paisaje contra su distancia. El del remendado se acercó de 555 a 480 metros con el mismo tamaño a la vista, así que en metros todo mide menos. Con la regla nueva, al valle y al reino se les pide un poco más que antes.
- `cerros_reino` busca nieve por su blanco. El cielo del reino es ahora azul y, antes de llegar al crema, pasa por casi blanco. La prueba lo distingue porque el cielo es igual de lado a lado y la nieve no: en el valle cuenta la misma nieve que antes, y en el reino, menos de 90 puntos de 73,200.
- `postales_del_prado` mide el hueco entre la abeja y la flor. La pelusa nueva dejaba de 1 a 10 puntos de la panza dentro de lo que llamaba «rojo». Ahora pide además algo de azul, que el pétalo tiene y la panza no. El hueco es el mismo.
- `el_puppy_chef`, con la red lenta, retenía el archivo de Puppy cuatro segundos por reloj, y en una máquina lenta llegaba antes de tiempo. Ahora lo suelta cuando la prueba ya vio el valle sin él.
- `los_tres_hermanos` espera en el reino a que bajen los diez vecinos. Sin eso, unas veces miraba la plaza con ellos y otras sin ellos.
- `pelicula_visible` mira dónde queda la película y si se ve, no sus colores: con el valle en 3D ya no pinta los puntos, y baja de 151 a 12 segundos.
- En `test_ui`, la entrada se mira en otra hoja: al cerrarse la sesión la app también va sola a ella, y las dos idas se cortaban entre sí.
- `caminan_igual` guarda otra vez cuatro pasos, los de la misa, en los dos mapas donde se mide. Se acomodó la fila de la iglesia para que nadie le tape la cara a otro. Se miró en una tira de cuadros y con `movimiento.mjs --pares`: nadie se encima ni salta.

## La siesta de diciembre en el reino
En diciembre, el cantero dormía la siesta en medio del paso de los tres hermanos cuando se van a jugar, a las 14:11: desde el [878](878-lo-que-seguia-liso.md) rodean al cartero por ahí. Ahora duerme detrás de los dos trompos, en el claro de la plaza. Se buscó midiendo toda la plaza: nadie pasa por ahí, no le tapa la cara a nadie ni se la tapan, desde la portada y la plaza, en la computadora y en el teléfono. Junto al nacimiento, que parecía mejor, quedaba metido en el techo de paja. Se miró de frente, de cerca, por detrás y en una tira de cuadros.

## Las que pintan sin tarjeta gráfica
Con la textura, cada cuadro pintado por el procesador tarda casi el doble, y `tele_3d` se quedó una vez sin tiempo en GitHub. Las cinco que más se alargaron pintan ahora la misma ventana con la cuarta parte de los puntos (`segunda_base.mjs: PINTADA`), y comprueban lo mismo. Aquí, `tele_3d` baja de 92 a 78 segundos y `arranque_3d`, de 381 a 307. Lo que queda es armar el valle: cada vez que se abre son unos 25 segundos, y esa prueba lo abre ocho veces.

## Los pies, medidos
`node valle3d/pies.mjs` mide cuánto recorre por el suelo cada pie mientras pisa, en doce cambios de escena de un día corriente. En el valle:

| Momento | Apoyos | Lo normal | Uno de cada veinte pasa de |
|---|---|---|---|
| Marcha pareja | 711 | 3.0 cm | 12 cm |
| Al frenar | 184 | 7.2 cm | 59 cm |
| Al girar | 589 | 16.3 cm | 66 cm |
| Al arrancar | 544 | 18.5 cm | 60 cm |

El reino y el remendado dan casi lo mismo, porque el paso es de los tres. No se corrigió: es el motor de los osos, que también tocan las ramas de la tele y de la tortuga, y se hará con las tres juntas. Está apuntado en [pendientes.md](../pendientes.md).
