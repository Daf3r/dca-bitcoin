# 766 · Los cinco juntos: el camino y dos juegos

Lote 28, tercera entrega, primera parte. El dueño vio el almuerzo y pidió «más movilidad para los 4 hermanos y Puppy». Ahora **van en grupo de un lugar a otro y juegan corriendo en el prado**.

![La lleva, en el valle](../pulido-visual/lote-28/la-lleva.webp)

## El camino
Los tres mayores van igual que antes. **Puppy y el más chico los siguen** (`juntos-plan.js`): lee el plan de los tres y busca, para cada viaje, cuándo salir para no toparse con nadie.

- **Puppy va y viene**: se adelanta, se para a ver y se regresa por su amigo.
- **El más chico va de último**, con sus pasitos, y cada tanto da una carrerita para alcanzarlos.
- Si los tres se van a la cumbre, ellos dos se adelantan y suben primero: por la trampilla se pasa de uno en uno.
- Van a la pesca, a la escuela, a los juegos y a la siesta. Donde no tienen sitio todavía, se quedan en su tablado.
- Al prado se entra por atrás, sin cruzar la plaza. En el reino pasan por detrás de las casas.

![De camino, en los tres mapas](../pulido-visual/lote-28/de-camino.webp)

## Los juegos
De 9:18 a 10:06 y de 14:24 a 15:12, los días corrientes (`hermanos-3d.js: RATOS`, `juegan`). Cuál toca lo dice la fecha, y ninguno se repite el mismo día. En la semana del circo el prado es del circo, y si llueve no juegan.

En el valle, del 8 al 14 de enero, la carpa está encima de uno de los cruces por donde se va a la laguna (`milpa`). Esa semana los cinco van a la pesca, y vuelven, por delante de la pista (`tres-lugares.js: CON_CIRCO`), y las matas de ahí se quitan esos días (`TALA_CIRCO`). Si a Puppy y al más chico les falta un camino, ese día se quedan arriba, en su tablado, y el valle sigue (`peque-dia.js: planDe`).

| Juego | Cómo va | Dura |
|---|---|---|
| **La lleva** | Uno cuenta con los ojos tapados, corre y alcanza al de adelante; ahora la lleva ese. En cada vuelta le toca una vez a cada uno | 74 s, y otra vez |
| **La pelota** | De trapo, de seis gajos. Se la pasan entre los cuatro; al último se le va, y Puppy corre por ella y la trae de vuelta. Después todos cambian de esquina | 86 s, y otra vez |

![La pelota, en el reino y en el remendado](../pulido-visual/lote-28/la-pelota.webp)

Todo se cuenta en `juegos.js`, sin dibujar nada: dónde está cada quien en cada segundo, hacia dónde mira y qué hacen sus manos. Los pasos salen de lo que camina cada uno y de su tamaño, así que no resbalan.

## Quién les hace lugar
- **El pescador** va del muelle a la plaza por la orilla de adelante mientras juegan (`camina.js: ORILLA`): si se cruzaba una meta a esa hora, pasaba por encima del de la camisita.
- **Los vecinos rodean** a Puppy y al más chico cuando están parados en la plaza.
- **La fiesta de una meta en el remendado.** A la hora de la siesta, el hechicero le tapaba la cara a la abuela y el globero al del martillo. Si los hermanos están en la plaza viene solo el hechicero, y se puso donde no le tapa la cara a nadie. En el almuerzo ya no viene el pescador, que llegaba cuando la fiesta se acababa y tapaba a la maestra; en la siesta ya era así.
- **Las matas del camino.** Atravesaban árboles y piedras: en el remendado, dos arbolitos de detrás del telar, y en los tres mapas, varias matas del prado y de la ruta al muelle. Ya no están (`vegetacion.js: DE_PASO`; en el remendado, `posa.js: FUERA`), y la prueba dice cuáles quitar si cambia un camino.
- **Un solo Puppy.** Mientras anda con ellos no corre con los oseznos. En el reino tenía además un asiento en la guardia y en el domingo real, y salía dos veces.

## Va aparte
Los juegos y el día de los dos van en `valle-3d-los-juegos*.js`: 24 KB por mapa sin comprimir, 11 comprimidos, que se piden después de abrir. Si no bajan, los tres hermanos hacen lo de siempre y Puppy corre con los oseznos. `con-ellos.js` es el único puente entre ese archivo y lo común.

## Lo que se midió
- **`tests/los_cinco_juntos.mjs`**, nueva, sin dibujar, en 75 días (con el circo y el portal en sus fechas) y los tres mapas: que lleguen andando a donde empieza cada juego, que ninguno se repita en el día, que de camino nadie se tope con nadie, que ni caminando ni jugando atraviesen una planta y cuánto se ve a Puppy.

| De 7:00 a 22:00 | Valle | Reino | Remendado |
|---|---|---|---|
| Antes de este lote, en horas al día | 4.3 | 3.5 | 3.7 |
| Ahora, en parte del tiempo | 90 % | 92 % | 85 % |
| El día que menos | 12.8 h | 13 h | 12.1 h |

- **`tests/los_tres_hermanos.mjs`** sigue ahora a los cinco en cada viaje, cuadro a cuadro: nadie encima de nadie, sin saltos, y que nadie aparezca a la vista. Encontró de paso dos roces de los tres mayores que ya estaban: el guía con el cartero al irse de la siesta y, en el remendado, con el de la camisita al cruzar la calle.
- `hermanos.mjs --roces` en los dos ratos de juego completos, en los tres mapas: nadie se toca.
- `hermanos.mjs --gente` dice dónde está cada quien a una hora, sin dibujar.

## Lo que se sabe
- **Falta movimiento.** Los días de dos juegos caminan o juegan el 19 % del tiempo de 7:00 a 18:00. Lo pedido es la mitad: es lo que trae la segunda parte.
- En el teléfono el prado queda fuera de la portada, a la derecha: los juegos se ven al pasear la vista o desde la escena que los sigue.
- Si se cruza una meta justo cuando Puppy va a la cocina por más comida, él y la abuela pueden coincidir un par de segundos en el callejón.
- En la siesta Puppy todavía se queda de pie.
