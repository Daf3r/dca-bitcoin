# Vida en la plaza

Último tramo de la [decimotercera expedición](219-decimotercera-expedicion.md), tras [la estación, el calendario y el cielo del pueblo](226-estacion-y-calendario.md).

| Campamento | Qué revisar |
| --- | --- |
| 232 | La iglesia, el kiosco verde y el teleférico al pie de la montaña |
| 233 | La gente que trabaja, sale de paseo o se encuentra en la calle |
| 234 | El pino, el nacimiento y la iluminación del 1 de diciembre al 6 de enero |
| 235 | Las cuatro paradas del paseo y sus celebraciones |
| 236 | El ciclo del año, el movimiento y el coste de dibujarlo |

## 232 · Una calle entre el atrio y el kiosco

La iglesia tenía sitio para 30 unidades, aunque la nave llegaba hasta la 41. Al reflejarla, las once sobrantes podían salir por el borde izquierdo. Con la luz del otro lado, el techo verde del kiosco tapaba la nave. Sus ventanas se pintaban después y parecían agujeros en la cubierta verde. La línea de foquitos cruzaba el rosetón y el primer soporte de la cabina caía dentro del arco de la campana.

La torre, la fachada y la nave en perspectiva caben en la misma parcela de antes. Las dos orientaciones y el reparto del atrio usan el mismo plano. La iglesia tiene teja curva, tambor de piedra, linterna bajo la cruz, vitrales y portón de dos hojas. En la glorieta, los arcos dejan libre el centro para la banda. El primer tramo de las luces une la linterna del kiosco con el farol más próximo. En la loma, dos apoyos propios sostienen el cable y la cabina sigue haciendo su recorrido en una sola capa.

- `node tests/test_lib.mjs` compara los contornos dibujados con la parcela en teléfono, tableta y escritorio, incluidas las dos direcciones de la luz. En el teléfono de referencia se conservan las casas y el límite de 120 nodos para el pueblo.
- `BLOQUE='campamento 32:' node tests/test_ui.mjs` comprueba la separación de la torre, el sendero y el viaje de la cabina, de 390 a 2,560 px.
- Los bloques `pulido del pueblo:` y `pulido de la iglesia y el paisaje bajo:` comprueban los tejados, el contacto con el suelo y el primer farol en Nochebuena.

## 233 · ¿Quién anda por la calle?

La cara de un oso pequeño ocupa pocos píxeles. Cuando saluda, guiña un ojo o sonríe, cuando canta, abre la boca. Hay espacio para que se vean las dos caras en un abrazo. Los canastos, los instrumentos y la bicicleta siguen compartiendo un trazo por color en cada grupo de vecinos de la montaña.

Al entrar en el pueblo se distinguen la mirada, las costuras y las manos de cada vecino. La hora es la del valle. Las ilustraciones no consultan el saldo.

| Calle | Qué se ve |
| --- | --- |
| Plaza | Una florista por la mañana, un pintor al mediodía, un pequeño que sopla burbujas por la tarde y música al anochecer. El 15 de septiembre hay redobles de tambor. |
| Mercado | El panadero carga y reparte el pan. Por la mañana, la vendedora acomoda la fruta. Más tarde la cocinera voltea las pupusas. La taza y el horno se alternan en el mismo espacio. |
| Escuela | La maestra lee con el pequeño. La abuela comparte un cuento en el patio, también en la noche de cuentos. |
| Casa | El cartero lleva el bolso al buzón. Por la tarde otra vecina se ocupa de regar las plantas. La mascota que elige la familia conserva su sitio. |

El dibujo se conserva si la escena sigue igual al cambiar de turno. Con lluvia los visitantes se resguardan y solo queda la cocina bajo techo. Los oficios dejan sitio al silencio y al descanso. Los gestos se mueven con transformaciones locales y siguen la pausa del diálogo. Las poses también se entienden con los efectos desactivados. La descripción que usa la guía de voz se elige junto al dibujo.

Reproducir con `node tests/test_lib.mjs`, `node tests/segunda_valle.mjs` y los bloques `campamento 35:` y `campamento 79:` de `tests/test_ui.mjs`. Se conservan el saludo al cambiar la hora, la llegada a las 7:30, los controles de la casa y el foco.

## 234 · Desde el primer día de diciembre

La temporada comparte `data-navidad` con el valle. Se ve entera del 1 de diciembre al 6 de enero, ambos incluidos. La posición de las primeras casas y de la iglesia define dónde se sujetan las guirnaldas, incluso cuando la luz viene del otro lado. El encendido se conserva al pasar de un año al siguiente.

- En la plaza, las esferas usan las dos pinturas disponibles. Antes, seleccionar los índices 1, 5, 9… y después mirar si eran pares o impares dejaba sin usar el rojo. Los tres grupos de focos conservan su animación y sus desfases.
- El pino tiene cuatro pisos de ramas curvas, lazos, guirnaldas y regalos. Cabe en la silueta anterior. La luz del portal sale del pesebre y recorta las figuras bajo la cubierta de palma.
- La primera lámpara se aparta de las ramas en el teléfono. La segunda sube por encima del techo de palma. Los postes, las luces y los cordeles pasan por detrás del nacimiento y del pino.
- La corona respeta el rosetón. Las cintas y los adornos de la torre, el kiosco y ambas hileras de casas comparten los tres trazos de las luces de la plaza. Se mantiene el límite de 120 elementos en el teléfono de referencia.
