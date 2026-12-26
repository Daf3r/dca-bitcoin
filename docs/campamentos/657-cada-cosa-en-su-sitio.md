# 657 · Cada cosa en su sitio

El dueño probó el reino en su monitor: «se ven huecos y cosas mal colocadas en el mapa». Se revisó en varias pasadas, desde el monitor y el teléfono, por los ocho lados, de cerca, de noche y con lluvia. Y se buscó también con dos medidas: las piezas que no tocan nada y las caras vistas por detrás, que es lo que se ve cuando una malla tiene un hueco.

![El reino publicado, a la izquierda, y el de ahora, a la derecha](../pulido-visual/657/antes-y-despues.webp)

**Agujeros de verdad casi no había.** Lo que parecía un hueco era roca oscura entre la nieve, arcos con el borde roto y agua que se cortaba.

## Lo que estaba mal y cómo quedó
| Dónde | Qué pasaba | Ahora |
|---|---|---|
| El río | Se cortaba al salir de la muralla: corría de lado y la orilla lo tapaba | Va casi derecho hacia quien mira y se sigue con la vista del castillo a la laguna |
| La cascada | Un peñasco en punta tapaba la segunda caída y el mercado, y había piedras sobre un tejado | Sin peñasco ni piedras: se ven las dos caídas y el puesto entero |
| Los arcos de las subidas | El borde tallado quedaba mordido y las casas de atrás parecían cortadas | Cada arco lleva su rueda de piedras (`murallas.js: anillo`), también los dos puentes |
| La herrera | Asomaba media cara detrás de un pilar | Está en el centro de su arco |
| El mirador de tejas naranjas | Parecía un techo pegado a la casa morada | Se corrió a un lado y su techo es del color de la calle |
| La casa junto a la torre de la entrada | Sus costados atravesaban el tejado | Cerrada, y con otro techo que cabe en su sitio |
| La espalda | Manchas oscuras en la nieve que parecían huecos | La roca de arriba está escarchada |
| Lo que flotaba | Tres faroles entre almenas, uno del árbol, los de las puertas, los banderines del primer barrio, el asta de 1M, una mata sobre el lago, un pedazo de peña y pinos dentro o fuera de la roca | Todo se apoya en algo |

![El agua de la cima a la laguna, de día, de noche y con lluvia; abajo, dos caídas cada cuarto de segundo](../pulido-visual/657/el-agua.webp)

La forma de la montaña es la misma, salvo el peñasco y el cauce del río (`forma.js`).

## La luz del faro
El haz cruzaba la montaña y alumbraba por detrás. Ahora solo toca las caras que lo miran, y lo que queda detrás de la peña, del cerro o de la muralla está en sombra (`faro.js: sombra`, `materiales.js: TAPA`). Vale para los dos mapas.

![Una vuelta del faro, un cuadro por segundo: arriba el valle, abajo el reino](../pulido-visual/657/el-faro.webp)

## El gato, en la cumbrera
En el reino los tejados son más altos y el gato quedaba casi un metro metido en la panadería y en la casa rosada. La altura ya no es un número: sale del techo de esa casa (`pueblo.js: TECHOS`), y también el brinco con que baja. En el valle sale igual que antes.

## El saldo no toca la montaña
Desde 1100 px, el renglón de «valen…», la ganancia y «ya realizaste…» se acaba antes de la montaña con cualquier cifra: lo que no cabe baja entero. En el reino, de 1100 a 1799 px, también la cifra y su «sats», que tapaban la bandera de la torre. Para los estilos, la página dice qué mapa se ve en 3D (`data-mapa`).

## El paseo del gato bajo la lluvia
Al repartir a los vecinos con sus paraguas (656), la cámara del gato pasaba al final entre el cartero y el globero, y a uno le cortaba la cara hasta 3.4 segundos. El globero está ahora 1.2 m más a la derecha: en seis paseos medidos, un segundo como mucho.

- `los_paseos.mjs` empieza cada paseo en su propio instante. Antes, lo que tardaba el gato en volver de uno movía el siguiente, y la prueba pasaba o fallaba según cayera.
- **Queda anotado**: en un día corriente, con el gato en el tejado o en la banca, 5 de 26 paseos medidos cortan una cara entre 1.4 y 2.2 segundos. Ya pasaba antes de este lote. Apartar más la cámara no lo mejoró.

## Las fiestas, sobre lo nuevo
Con los arcos de piedra, unas guirnaldas y dos paños chocaban con el muro. Los paños están ahora a los dos lados de la puerta del agua, y las guirnaldas libran las piedras (`engalana.js`). Lo mide `la_subida.mjs`.

![Agosto, septiembre, Semana Santa y la noche de una meta](../pulido-visual/657/las-fiestas.webp)

## Cómo se comprueba
- `node tests/nada_flota.mjs`: arma los dos mapas y mide las mallas. El gato pisa en sus trece sitios y en cada brinco, y en el reino ninguna pieza queda en el aire. Con la altura de antes, el gato falla.
- `node tests/el_reino.mjs`: el renglón y la cifra, con tres importes y seis anchos, en los dos mapas.
- Lo que está mal puesto pero toca algo no lo ve ninguna prueba: **se mira**, por los ocho lados y de cerca.
