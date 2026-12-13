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

## 236 · Una prueba con el pueblo abierto

Al irse el guitarrista bajo las Gemínidas, la nueva calle se reconstruía entera. La prueba del cielo lo detectó. Ahora, si solo cambia un vecino, se reemplaza el grupo de ese vecino, incluida su actividad. Se conserva el elemento de la estrella, igual que el reloj, el tren y el foco de la torre. La disposición sí se recalcula al cambiar el tiempo, la calle, la carga o el puesto que hay que dejar libre.

| Prueba reproducible | Qué cubre |
| --- | --- |
| `node tests/vida_plaza.mjs` | Cuatro calles a 320, 390, 1280 y 1920 px. Torre con teclado, dos colores del pino, cambios a medianoche, cambio de mes, guía de voz, relevo sin reiniciar el cielo, efectos, pausa, lectura y vuelta. |
| `node tests/cielo_pueblo.mjs` | Gemínidas, luna, sol y eclipse en las cuatro paradas. |
| `node tests/travesia_estacion.mjs` | Llegada, relevo y pausa del tren en seis tamaños entre 320 y 2560 px. |
| `node tests/undecima_plaza.mjs` y `node tests/fiestas_red.mjs` | Lámparas, cartel, celebración de la red junto al reparto y navegación. |
| `node tests/test_lib.mjs` y `python3 tests/test_api.py` | 1.956 y 1.785 comprobaciones, respectivamente. Incluyen los turnos, los horarios, las cuentas de lectura y el grafo de precarga. |

Los dos módulos nuevos son locales. En conjunto, el cambio desde `a38f41b` suma 15.646 bytes a los textos comprimidos por separado, con `sin_comentarios` y gzip de nivel 9 antes del sellado de las URL. Se cuenta también la precarga. La entrada y la pantalla de visitas conservan la misma lista de módulos. El paseo se dibuja al abrirlo. No hay nuevas consultas de datos.

### Coste de la Navidad

`SOLO='Nochebuena|la posada' node tests/banco_rendimiento.mjs --rapido` recorrió 13 combinaciones en Chromium. Todas quedaron dentro de los topes anteriores.

| Situación | Elementos SVG de la escena | Animaciones a la vista |
| --- | ---: | ---: |
| Posada | 871 | 50 |
| Nochebuena, cena | 915 | 45 |
| Nochebuena, 21 h | 903 | 40 |
| Nochebuena, cohetes | 945 | 57 |
| Hito, 23:55 | 985 | 57 |
| TV, cena | 1.020 | 15 |
| TV, 21 h | 1.007 | 12 |

En el teléfono de referencia el banco cuenta la geometría con efectos esenciales y el movimiento con todos los efectos. Las pantallas anchas de 1440 a 2560 px, incluida la ambientación especial, llegaron a 1.025 elementos. En TV se contaron hasta 15 animaciones de las 24 permitidas. Son límites de dibujo en un navegador de prueba. La fluidez, el consumo y los mandos físicos se comprueban en cada dispositivo.

### Lo que encontró la primera revisión en GitHub

- En la franja de valle de 390 × 664, el perfil de la torre entraba 1,7 px en la banda de salida del camino. El tamaño se adapta al alto disponible y la cruz deja tres píxeles de separación en ese formato. El último tejado podía desplazar al maquilishuat hasta el lago. Si falta espacio, se comprueba también el hueco entre tejados, con la misma reserva para el sendero. Hay casos de prueba con sol a cada lado.
- El botón de la hoja de registro cambiaba la tinta antes que el fondo. Al congelar la transición al completar un traslado se midió un contraste de 1,13 a 1 en el primer cuadro oscuro. Cambian juntos el fondo y la tinta al pasar de la instrucción a Guardar. Continúan la sombra y la respuesta al pulsar. Se probaron los dos temas y tanto la validación de un importe como un traslado entre dos wallets.
- Al pasar desde Resumen hasta Movimientos en modo lector, el resorte del indicador podía aumentar el ancho de la página durante el salto. A 1100 px, el extremo sobrepasaba la pantalla por 9–10 px. Se acortó el rebote de la placa conservando la duración, el desplazamiento y la animación de los iconos. La regresión toma once muestras del recorrido, también al volver de Constancia.
- La escena de las tazas en diciembre llegó a 878 elementos. Las cinco monedas del lago compartían el mismo dibujo, repetido cuatro veces de más. Un molde SVG deja diez elementos en lugar de veinte cuando hay cinco monedas. Cada una conserva la animación de caída y su sitio en el agua. Las tres series de luces alrededor del oso comparten un giro, con el desfase en cada color.

Con varias sesiones de Chromium a la vez, dos lecturas de la capa delantera en la cena y la noche alcanzaron 21 y 20 animaciones. En las mediciones aisladas previas a unir los giros se observaron 15 en ambos casos. La comprobación final se hizo con un solo banco y los mismos topes. Se contaron 13 de 16 en ambas escenas, 25 de 28 durante los cohetes y 12 animaciones en total en TV de noche. La misma captura del banco dio 910 elementos en la cena, 899 a las 21 h y 940 con cohetes. El recuento depende del instante y del clima. No mide la fluidez de un equipo real.
