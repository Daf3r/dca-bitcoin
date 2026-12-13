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

## 235 · Junto a la fuente

El mismo reloj de la portada decide lo que sucede al entrar al pueblo. Las costumbres desactivadas se respetan. La hora local y el día llegan de `cielo.js`. Las luces de la torre también encienden los adornos de la plaza.

| Cuándo | Detalle en la plaza |
| --- | --- |
| 1 de diciembre a 6 de enero | Pino con regalos, guirnaldas, corona y un puesto de chocolate. El tren trae paquetes. |
| Del 16 al 23 de diciembre, 18:30 a 20:00 | Un vecino lleva un farol. Otros cinco se reflejan en el pilón. |
| 24 de diciembre, 11:30, 17:45 y 21:00 | De las hojas de los tamales a la cena y a las velas del atrio. |
| Desde las 23:40 del 24 hasta la 1:00 del 25 | Dos osos se dan el abrazo de Navidad. Por la mañana estrenan el tren de madera. |
| 31 de diciembre y 1 de enero | El brindis, la espera junto al reloj, la medianoche y las visitas. |
| 6 de enero | Tres coronas y una estrella. El 7 vuelven el banco y el árbol de todos los días. |

También hay chocolate junto al café, estrellas de papel en el patio y juguetes en casa. El tren pequeño rueda junto al buzón. El panadero toma la curva por delante de la mesa de la plaza. Otra fiesta puntual puede ocupar el puesto del chocolate. La guía de voz cuenta la escena que se ve y el almanaque conserva las fechas que coinciden.

No se han añadido temporizadores. Los destellos y el juguete obedecen a la pausa del diálogo, el modo ligero, la discreción, la preferencia de movimiento reducido y los niveles de efectos. La decoración completa sigue dibujada cuando no hay movimiento.
