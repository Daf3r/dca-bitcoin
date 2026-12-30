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

## Cambiado en las pruebas, porque el mapa cambió a propósito
- `hermanos_tele` espera a que la tele esté lista: desde el [871](871-lo-que-se-baja-despues.md) las tomas del vuelo bajan al entrar en ella.
- `nada_flota` acepta el mirador en vuelo del reino desde los 34 metros y no desde los 40: desde el [878](878-lo-que-seguia-liso.md) baja un poco para dejar libre el precio, y más en una pantalla tan baja como la de la prueba.
- `paisajes_de_la_villa` mide el fondo del paisaje contra su distancia. El del remendado se acercó de 555 a 480 metros con el mismo tamaño a la vista, así que en metros todo mide menos. Con la regla nueva, al valle y al reino se les pide un poco más que antes.
- `caminan_igual` guarda otra vez cuatro pasos, los de la misa, en los dos mapas donde se mide. Se acomodó la fila de la iglesia para que nadie le tape la cara a otro. Se miró en una tira de cuadros y con `movimiento.mjs --pares`: nadie se encima ni salta.

## Los pies, medidos
`node valle3d/pies.mjs` mide cuánto recorre por el suelo cada pie mientras pisa, en doce cambios de escena de un día corriente. En el valle:

| Momento | Apoyos | Lo normal | Uno de cada veinte pasa de |
|---|---|---|---|
| Marcha pareja | 711 | 3.0 cm | 12 cm |
| Al frenar | 184 | 7.2 cm | 59 cm |
| Al girar | 589 | 16.3 cm | 66 cm |
| Al arrancar | 544 | 18.5 cm | 60 cm |

El reino y el remendado dan casi lo mismo, porque el paso es de los tres. No se corrigió: es el motor de los osos, que también tocan las ramas de la tele y de la tortuga, y se hará con las tres juntas. Está apuntado en [pendientes.md](../pendientes.md).
