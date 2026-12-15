# Decimoquinta expedición · Una plaza con sitio para todos

23 campamentos a partir de `4152f5d`. Primero se comprueba lo que ve una persona que abre Resumen y se queda mirando el pueblo. Los ensayos usan un libro ficticio. Cada entrega lleva sus pruebas en la rama de trabajo.

## 1. Sitio para caminar

| N.º | Comprobación |
| --- | --- |
| 328 | Relevos de la escuela y regreso de las ocho posadas. Se distinguen las caras durante todo el ciclo. |
| 329 | Vecinos de la plaza. Separar al grupo del pino, el banco y la escuela, incluidos los que se quedan quietos. |
| 330 | Una misma calle para visitantes y vecinos. Dejar espacio a la fuente, los recados y los puestos. |
| 331 | Familia, animales y oficios. Cuidar la primera fila, los sombreros, la orilla y las ráfagas. |
| 332 | Volver a observar el pueblo en distintos anchos y horarios, con y sin movimiento, también en visita. |

## 2. Del saldo a la cumbre

| N.º | Comprobación |
| --- | --- |
| 333 | Medir y reducir el trabajo al abrir Resumen. Conservar el presupuesto de Lighthouse. |
| 334 | Comprobar el coste de dibujar con poca batería, el cambio de ritmo y la vuelta a la velocidad normal. |
| 335 | Separar carteles, hitos, meta próxima y escalador en los tramos estrechos. |
| 336 | Dar continuidad a la subida, al equipo de cada etapa y a la bienvenida en la cumbre. |
| 337 | Comparar la apertura, el desplazamiento y el regreso al valle en varias pantallas. |

## 3. Historias que se ven desde casa

| N.º | Comprobación |
| --- | --- |
| 338 | Pequeños encuentros espontáneos entre vecinos que se ven directamente en el paisaje. |
| 339 | Dar señales propias de cada oficio a los osos y hacer que respondan a sus compañeros. |
| 340 | Desde el 1 de diciembre hasta Reyes, distinguir los preparativos, la fiesta y la despedida. |
| 341 | Alternar escenas de días de escuela, descanso, celebraciones y lluvia. |
| 342 | Comprobar todos los turnos, la pausa, la visita y el movimiento reducido. |

## 4. Leer el libro de un vistazo

| N.º | Comprobación |
| --- | --- |
| 343 | Resumen. Cifras, unidades, signo y privacidad en espacio reducido. |
| 344 | Gráficos. Comprender las comparaciones, las fechas y los datos incompletos. |
| 345 | Anotar y Movimientos. Revisar el recorrido desde la entrada hasta el comprobante y la edición. |
| 346 | Historia. La torre del río, desde la primera piedra hasta las compras agrupadas. Verificar controles, álbum y taller. |
| 347 | Recorrer la app con datos de prueba, revisar los cambios y registrar resultados y límites. |
| 348 | Remodelar las dos filas de casas, integrar los letreros y separar el nacimiento, las puertas y los puestos. |
| 349 | La gallina y sus pollitos junto al horno. Separar las aves del farol y conservar la visita y la mejenga. |
| 350 | Devolver a los osos su nitidez al terminar cada lance. Conservar la pesca y un único lienzo. |

**346 · La torre del río.** Se adelantó a petición del usuario. Las mismas piedras se reconocen en la galería, el taller y la sala. El agua, la cascada y el pescador mantienen su ritmo al elegir otra compra. En los accesos de los extremos aparecen las piedras correspondientes. Las vetas doradas identifican compras extra. La estrella de la galería señala la selección y la del taller indica dónde se alcanzó cada porcentaje. El taller permite tocar también una piedra anterior. Sin importes ni nombres en el dibujo.

`quince_piedras.mjs` comprueba los apoyos, la coincidencia entre las tres vistas y el límite de nodos con hasta 10.000 compras. En el navegador, recorre una sola piedra, el libro de muestra y 5.000 compras con letra grande y movimiento reducido.

## Bitácora de pruebas

- **328.** En 320 px el libro y el regalo coincidían al segundo 5,3. El tercer vecino cruza mientras se relevan los otros dos. En la posada, la distancia que queda hasta la puerta determina el orden de llegada. `node tests/quince_calles.mjs` recorre los 62 segundos de cada turno en pasos de una décima, con margen propio para el abrazo. También comprueba que todos aparezcan.
- **329.** Los seis lugares del corro aprovechan también el extremo del kiosco. Se deja sitio para las manitas alzadas y para la pelota delante de los zapatos. Al comprobar la lona y los demás objetos se cuenta la altura y el avance del bote.
- **330.** La acera, los adoquines centrales y el borde de la calle se reparten entre vecinos, recados y el gato. El agua queda detrás de la fila próxima. En 320 px se comprobó por separado el sitio de la torre, el aula y el horno. El ensayo superpone el reparto de cada turno a los paseantes e incluye la salida de clases, la venta de pan y la posada.
- **331.** La familia, los oficios, las historias y las ráfagas comparten el mismo primer plano, también al limitar el movimiento. `node tests/quince_planos.mjs` comprueba la altura de las mesas y el sitio que ocupan manos, pies y cabezas. Las casas priorizan la luz de la ventana libre. El cauce pasa por el costado de la pareja de pescadores.
- **332.** `node tests/quince_plaza.mjs` abre Resumen en Chromium a 320, 430, 1360 y 1440 px. Revisa la salida de agua, el lienzo único, el orden de las capas y las fachadas. Revisión visual complementaria en seis tamaños, incluido el móvil horizontal, con la escuela, el horno y la posada en marcha. Las pruebas de visita y postura quieta se ejecutan por separado.
- **Revisión de 332.** La fila de las pupusas del viernes y el brindis caben entre los árboles al mover el grupo completo. El grabado tiene una segunda ubicación en pantallas bajas. Si el eco de hace un año y el escalador están muy cerca, el eco se aparta y deja una línea hasta su huella en la altitud original. Se comprobaron los gestos de medianoche después del estiramiento o del saludo. El álbum de prueba conserva las compras ficticias durante el refresco periódico.
- **Nochebuena y cumbre.** Comprobados los siete cambios entre noviembre, diciembre y Año Nuevo. La pareja de la misa se aparta junta del árbol. En la escena anual de 320 × 568 caben tres osos sobre la cornisa. Se revisan las tres caras por separado, el pie de cada figura, la distancia al sendero, los rótulos y la zona de toque.
- **Cambios de escala.** En 320 × 568 la calle más ancha dejaba a la familia sin cornisa al pasar de millón a millón. Cuando el rótulo del refugio ocupa su asiento, la repisa se prolonga hacia fuera. El control del macizo recorre 26 saldos por ancho, incluidos los dos lados de cada salto de escala. El libro de mil movimientos recupera un vigía. La prueba de la compra simulada conserva también el alta nueva al refrescar la lista.
- **333.** Una ronda de geometría sirve a la montaña y la plaza. En `catorce_agilidad.mjs` se pasó de 66 escrituras en el dibujo entre lecturas a cero. La consulta mensual reutiliza el máximo de las fechas vigentes. `quince_ritmo.mjs` compara 325 cierres con huecos, correcciones y año bisiesto. El trabajo de fechas bajó de 7.575 a 650 operaciones.
  - Al abrir un año ficticio de 52 movimientos, la cabecera y el libro hacían dos recorridos completos. Ahora se aprovecha el primer informe una vez. Si hay otra lectura, cambia el precio o pasa la medianoche, se vuelve a calcular. La precarga de las demás pantallas comienza en el cuadro siguiente al del saldo y conserva su salida de emergencia al ocultar la pestaña.
- **Medidas del reparto.** Antes se construían las piezas de los 121 tipos de personaje y objeto durante la importación para calcular su tamaño. Ahora la primera aparición de cada tipo deja la medida en memoria. En el libro ficticio de 430 px se midieron 10 tipos el 13 de diciembre a mediodía, 7 en la cena de Nochebuena y 8 el 6 de febrero por la mañana. Las 726 cajas del reparto completo coincidieron con las anteriores al probar tres tamaños en ambos sentidos.
- **Giro con letra muy grande.** A 568 × 320, una meta de dos líneas sumaba dos veces el relleno de un renglón. Pasaba 4,4 px por debajo de la barra de navegación. Conserva sus 56 px de toque y deja espacio tanto a la ganancia como al botón de compra, en sats, BTC y USD. En la columna lateral del escritorio, las medallas crecen de 48 a 72 px para aprovechar la altura del Diario.
- **334.** En navegadores compatibles el desplazamiento nativo mueve las tres distancias y el velo. La variante por fotograma conserva el mismo trazo. `octava_desplazamiento.mjs` recorre diez posiciones y revisa el giro, la vuelta y los cambios de efectos. En Chromium fueron 24 escrituras de estilo antes y cero con la línea de tiempo. Se probó también en WebKit 26.6 de Linux con un servidor HTTPS local. La prueba de reloj simulado en WebGL pasó de 645 × 659 a 516 × 527 píxeles de salida y volvió al tamaño original. La plaza permaneció animada a su resolución. Es una prueba de funcionamiento. Los 224 fps de PC y 60 o 25 fps del iPhone corresponden a la referencia anterior `475a0900af6e`.
  - Al pasar a Movimientos quedaban tres animaciones activas detrás de la cabecera. El velo y las tres sierras ahora se pausan también cuando los tapa la cabecera o se oculta la pestaña. `quinta_energia` comprobó cero animaciones activas en la montaña tanto detrás de la cabecera como al final de la página, con lluvia, farolitos y Nochebuena. `octava_desplazamiento` comprueba el regreso a otra posición de la página después de girar.
- **335.** El aviso breve queda junto al saldo en móvil. En horizontal comparte línea con el título. La frase completa se anuncia en la región de estado y sigue visible en escritorio. Comprobados los avisos de 2025 a 2028 y ocho combinaciones de pantalla, tema y letra con `quince_cielo.mjs`. Los carteles respetan la franja del tren, el eco y el papel picado. Al pasar a la siguiente escala, las cotas intermedias buscan sitio bajo la cornisa. El ensayo de 26 saldos por ancho comprueba las caras además de la nieve.
- **336.** El vigía levanta el catalejo y el pequeño agita la bandera. De noche los refugios alcanzados se pasan la luz, del farol a la estrella. El guía contesta en el último turno con el distintivo de su traje o un farol. Son 3,9 segundos sobre los mismos trazos. `quince_faroles.mjs` comprueba la respuesta, la cancelación y el reposo en móvil y escritorio. `trajes_del_valle.mjs` comprueba los siete distintivos. Se revisó la escena del tren de día y de noche.
- **337.** En «Todo junto», el pueblo y el botón de compra compartían el pie en horizontal. Se reservó la altura del botón y se comprobó en 568 × 320, 667 × 375 y 844 × 390. El importe flotante se cruzaba con el guía o el destino en cuatro de las cinco pantallas del ensayo. Ahora se mide una vez y se deja sitio para todo el movimiento. En Chromium y WebKit de Linux se verificaron tres importes por pantalla, incluidos 390 px con letra grande. Para probar un aparato, comparar `/medir?sin=` y `/medir?sin=nativo` y restaurar la primera variante al terminar. La guía de rendimiento explica qué compara cada una.
- **338.** Los recados cruzaban el hocico aunque los dos osos estuvieran separados. Ahora uno extiende las patas, el otro se inclina para recibir el encargo y ambos agradecen. Un solo libro, flor, farol o plato cambia de manos. Se conserva el recorrido de la panadera, los juegos, el abrazo y la lluvia. En `quince_recados.mjs` se comprueban 15.000 instantes entre las dos aceras y los dos sentidos del intercambio.
- **339.** Se separaron los bancos, los postes y las dos filas de la posada después de elegir el reparto. Se corrigieron los ojos de los oseznos sentados, la altura de las sillas y el libro abierto. En el segundo encuentro del paseo un vecino toca la guitarra y otro lleva el ritmo con las patas. En otros turnos hojean el cuento, prueban la merienda o agradecen el regalo. Las poses reutilizan el reloj y la caché de la calle. `quince_banco` conserva el grupo y comprueba el espacio entre caras y faroles en 392 combinaciones. `quince_recados` verifica los gestos y la vuelta a la ruta.
- **340.** La fuente sigue la fiesta durante 37 días. El barquito lleva una vela, los faroles con los colores de las ocho casas, una candela, un regalo, un tren, el lucero o la corona de Reyes. Las figuras del nacimiento pasan al plano del portal para que no cubran las caras y se vean en pausa. Se revisaron Nochebuena, Navidad, fin de año y Reyes. `quince_fuente` comprueba los dos sentidos de luz, las nueve etapas del portal y 1.110 instantes sobre el agua.
- **341.** Al salir de clase el hilo de la piscucha parte del carrete y pasa detrás de las caras. En la mejenga los osos se devuelven el balón con la punta del zapato. La altura del pase se ajusta al espacio entre los dos y el balón se despide con los jugadores. En los aguaceros los paraguas tienen paños de colores y cada pisada levanta agua. El domingo queda libre el espacio de la guitarra. En `quince_juegos` se verificaron 26.240 pases, 45.888 pares bajo la lluvia o junto a los charcos y 31.680 instantes de vuelo. Son muestras del recorrido, tomadas cada 50 ms.
- **342.** El ensayo del calendario de 2026 y 2027 toma una muestra de cada uno de los 84 turnos. Comprueba los grupos fijos y, en los 81 turnos con animación, 1.458 recorridos en nueve tamaños y dos sentidos de luz. En la fila del aula caben ahora el gorro de Alba y la flor de la maestra. El 25 por la mañana los juguetes de arrastre tienen sitio propio. De la caja sale la locomotora, se despliegan los vagones y el gato espera fuera de la vía. La prueba de navegador espera a que el SVG esté en pantalla antes de contar a los vecinos. Se probaron también el reposo, el movimiento reducido y una invitación revocada con dos perfiles de prueba.
- **343.** Sin una cotización, pasar de sats a BTC funciona al primer toque aunque la preferencia guardada fuese USD. La alternativa bajo el saldo y la ayuda de voz siguen la unidad visible. Al perder la conexión desaparecen el pulso y la comparación con ayer. Esa comparación exige el cierre UTC de ayer y conserva el mismo icono entre dos lecturas iguales. La tinta de los importes sigue los centavos visibles y en la vista estrecha dos centavos siguen siendo dos centavos. Probado en Chromium y WebKit de Linux con servicio caído, último precio guardado, recuperación, laguna de dos días, teclado, cubierta y recarga en 320 px con letra máxima. También se revisaron cinco tamaños en Chromium, el odómetro y el saldo por fecha.
- **344.** El teleférico recorre hasta 30 días de calendario. Antes, con trece huecos, tomar treinta cierres llevaba el inicio 43 días atrás. Ahora se señalan las interrupciones, se puede consultar una fecha sin dato y se leen los sats de diferencia frente a hoy. La cabina saluda en el atardecer del lago. Una cotización de reserva conserva su fecha y las curvas Precio y Valor acaban en los cierres disponibles, sin pulso de directo. La vista Valor requiere dos puntos distintos desde la primera compra.
  - Se comprobaron los huecos y el retorno a hoy con teclado y tacto, la versión ampliada y el precio guardado en Chromium y WebKit de Linux. La suite de cálculo suma 2.203 comprobaciones. En WebKit con letra máxima, el saludo causaba un aviso al cambiar la altura de su propia cabecera. El ajuste se hace ahora al cuadro siguiente.
  - Durante la entrada del diálogo de cuenta, Chromium devolvió 47,999996 px para un botón de 48 px. La prueba comprueba la caja de 48 px de inmediato y la zona visible al terminar la animación. Se conservan el tamaño mínimo y el movimiento.
- **345.** El oso abre su cuaderno al anotar, lleva la cartera para una salida y prepara una carta para un traslado. Los atajos distinguen el importe y los sats estimados. Al cambiar el día o el precio, se conserva el importe. Si se corrigen los sats a mano se respetan. Una confirmación anterior no cubre un cambio de cantidad.
  - Con una cotización caducada o sin servicio se pueden copiar los dólares y completar la compra con el comprobante. Los días con cierre conservan esa referencia. La cabecera, la lista, el comprobante y la tabla distinguen el último precio. Al actualizar la tabla se mantienen los botones y el foco de edición.
  - En 390 × 844, los botones del comprobante tapaban 47 px del sello de la compra de muestra. Con filas separadas y una referencia más breve quedan 29 px libres. En 320 × 568 se desplaza el papel y se puede leer hasta el borde inferior.
  - `quince_anotar.mjs` comprueba el alta y la edición con el servidor temporal, el cambio de precio durante la confirmación, la selección de texto y la tabla en Chromium y WebKit de Linux. Las pruebas de reintentos, borradores separados y lectura de 600 filas se ejecutaron con datos ficticios.
- **348.** El alero de la primera casa y el nacimiento se cruzaban en el teléfono. El barrio reserva el espacio de las dos figuras y las varas que llegan con el sexto aporte. El cartel de retratos usa la altura de los tejados del fondo para que sus postes queden libres. Las placas de pan y escuela caben entre alero, cumbrera y chimenea. Los puestos abren bajo la placa del oficio. El colegio y la panadería conservan su lugar al cambiar la luz.
  - Las puertas de arco, los tiestos y la escalera del jardín comparten trazos. La ceiba, el maquilishuat y el árbol de fuego conservan sus tonos de temporada. Las casas del fondo se apoyan en la loma y el árbol del final da sombra detrás de la última fachada. La ropa tendida busca primero un hueco entre las casas de arriba.
  - El segundo farol pasaba por delante de la puerta del fondo. Los remates quedan ahora bajo la terraza, con 1 px libre en la muestra de 390 px y 1,05 px en la de 430 px. Se comprobaron los seis anchos en Chromium y WebKit de Linux. Las tres bocanadas del horno toman la escala de su casa y se disipan con el viento. La ropa deja libre todo el recorrido del humo. El comal tiene pies de barro y la olla, asas y hojas de tamal.
  - En las posadas del 16 al 23 la estrella se encendía encima del pan o del libro. Ahora ilumina el respiradero lateral de la casa anfitriona, sube por encima de las placas y viaja hasta el portal. Cuando hay dos casas, Celia abre la escuela y Alba el horno. La prueba recorre 192 posadas en pasos de 50 ms.
  - A 1360 × 768 la copa del conacaste ocultaba la última tienda. Ahora se reserva su anchura en cada etapa de crecimiento, con espacio para la marca de salida. En la pantalla de 1120 × 880 vuelven el horno y la escuela, también sin compras. La copa comparte el follaje de la ceiba y conserva el cambio de estación. La prueba de geometría cubre 168 distribuciones, desde el retoño hasta el árbol adulto.
  - Las gradas entre las casas unen la calle con la terraza y cubren los cortes de los troncos del fondo. Las ramas del mango nacen de un solo pie. Al ampliar la escuela se veían rayas que atravesaban el respiradero. De 752 reflejos, 40 se salían del tejado. Ahora cada uno se calcula dentro de su teja y los 752 quedan en su sitio.
  - El toldo se adapta a la altura de la puerta y reserva sitio para los lazos. En siete escenas de Navidad entre 320 y 1360 px, los focos entraban de 0,5 a 1,875 px en la lona. Ahora quedan entre 0,5 y 0,875 px libres. La prueba del navegador recorre el borde superior del puesto contra el relleno real del cordón de luces en cuatro escenas de diciembre.
  - `quince_fachadas.mjs` comprueba los límites de 26 nacimientos y 96 placas, las puertas y la ropa. En el navegador, `quince_plaza.mjs` proyecta las cuatro esquinas de cada placa sobre el relleno real del tejado y compara el nacimiento con la primera casa. `quince_turnos.mjs` suma 988 recorridos navideños a los 1.458 originales. Encontró dos oseznos que coincidían en la posada junto al lago. Ahora también ellos reservan sitio en la fila.
- **349.** Las aves se confundían con la base del farol. Una gallina y dos pollitos picotean en direcciones opuestas delante del poste. El perro mira la mejenga un poco más adelante para dejarles espacio. En las fiestas, el portal queda despejado y se conserva la pausa de los cohetes.
  - Las tres aves comparten un único símbolo de `tiendas.svg` cuando están quietas. De 8 a 10, si les toca salir, cada una usa su capa de siempre. El plano de los animales da las posiciones del perro y las aves sin insertar cuatro siluetas temporales para medirlas. La muestra del teléfono mantiene 120 nodos en el pueblo.
  - Se revisaron 50 instantes del picoteo en cada uno de seis anchos entre 320 y 1440 px. En Chromium quedaron al menos 1,46 px entre las aves y el pie del farol. `quince_plaza.mjs` comprueba el relevo de la estampa, el giro y los bordes en el navegador. `cuarta_gestos.mjs` retrasa la llegada del dibujo para comprobar el botón de visita, con los efectos encendidos y apagados. Ambos pasaron en Chromium y WebKit de Linux. `quince_calles.mjs` recorre también el partido con el perro y los encargos.
- **350.** El lago seguía ocupando el lienzo de los osos durante toda la hora de pesca. Ahora solo entra en el dibujo de los paseantes mientras están en el muelle. El lago del paisaje permanece a la vista. La calle, los cuentos y el taller recuperan su resolución sin cambiar el reloj, la ruta ni la caché de figuras.
  - Se comparó el mismo turno de las 8 del 10 de marzo con `4d54017` en Chromium de Linux. En 430 × 873 a 3×, el lienzo de la plaza pasó de 1074 × 344 a 852 × 381 píxeles. Cada punto de la pantalla usa 3 píxeles en lugar de 2,55. En 1360 × 768 a 2× pasó de 1,42 a 2. También se probaron anchos de 320, 390, 768 y 1440 px. La superficie dibujada en el teléfono pasó de 369.456 a 324.612 píxeles. Queda por medir la fluidez en un aparato físico.
  - `catorce_continuidad.mjs` sigue al pescador al girar el teléfono. La prueba pasó en Chromium y WebKit de Linux. El cuento recupera el ancho de la plaza antes del cambio de hora y las figuras reutilizan sus moldes al volver del muelle. Se reduce primero la dimensión que se encoge para respetar el límite de píxeles también entre escrituras.
  - El giro también podía dejar un segundo redibujado en espera. Al pasar de 430 a 398 px, el espacio del saldo cambió de 290 a 284 px. El observador del saldo esperaba al final de la subida, aunque el de la montaña ya había ajustado las dos medidas. En `69be6db`, con 5,5 o 7,8 segundos reservados a la escena, ese aviso sustituía el lienzo durante el cuento. El dibujo que toma las medidas nuevas ahora cancela el aviso pendiente. Chromium conservó el lienzo en las tres pruebas (sin reserva, 5,5 y 7,8 segundos). La prueba de los 5,5 segundos quedó en `catorce_continuidad.mjs` y pasó también en WebKit.

## 347 · Del saldo a la plaza

Cuando la cubierta entrega el libro, la aplicación ya sabe si necesita los paseantes o la ilustración fija. La descarga comparte el turno con la entrada del libro y se comprueba otra vez la preferencia al montar el valle. Durante la espera ya se ven los vecinos de las fachadas. La calle conserva el mismo reloj, la misma escala y las mismas animaciones.

En WebKit se reprodujeron dos solicitudes del módulo al empezar el dibujo con la primera petición pendiente. La cubierta y el valle ahora comparten esa petición. `node tests/quince_arranque.mjs` retiene por separado la entrada del libro y el reparto. Comprueba la apertura de la montaña, el cambio a movimiento reducido antes de recibir los paseantes, la vuelta a un único lienzo y una descarga por archivo. Se ejecutó en Chromium y WebKit de Linux.

### Comparación local

Se alternaron doce aperturas, seis por versión, con 52 movimientos ficticios en Chromium de Linux a 412 × 823, con 65 ms de latencia y un límite de 260 kB/s. Se fijó el paisaje al 15 de diciembre a las 15 h. Los tiempos desde la navegación son medianas. El intervalo de la última fila se calculó en cada apertura antes de obtener su mediana.

| Hito | Antes, `4e9f961` | Con la carga compartida |
| --- | ---: | ---: |
| Marca del saldo | 1199 ms | 1218 ms |
| Escalador en la montaña | 5408 ms | 5457 ms |
| Primer dibujo en el lienzo de la calle | 6391 ms | 5956 ms |
| De la montaña al primer dibujo | 958 ms | 480 ms |

El beneficio se concentró en la espera de los paseantes. La diferencia de 19 ms en el saldo y 49 ms en la montaña queda dentro de la variación entre corridas. Esta comparación cuenta la primera llamada a `drawImage` en el lienzo de los paseantes. El seguimiento de la pantalla de un teléfono físico queda aparte.

### El regreso al campamento

Al volver de un interior en 390 px, el navegador llegó a mover el paisaje 10 px de lado. El desplazamiento suave hacia el botón de visita también podía terminar después de cerrar la ficha y dejar la bandera bajo la cabecera. Ahora el paisaje conserva el encuadre y el foco se desplaza al instante mientras se visita la ficha. El recorrido de la página, los gestos de los osos y las animaciones del pueblo se mantienen.

`refugios_de_altura.mjs` recorre los 12 refugios, vuelve con Escape y comprueba el foco, el centro de la zona de toque y la posición del paisaje. La prueba también revalida el libro a mitad del recorrido. En una ejecución larga, el refresco del minuto sustituía las compras ficticias de esa cota por las del escenario inicial. Se corrigió el servidor simulado de la prueba. Comprobado en Chromium y WebKit de Linux a 320, 390 y 1360 px.

### Recorrido de entrega

- **Resumen y visita.** Comprobar el ascenso, la plaza al aire libre, los recados, la reducción de movimiento, la pausa tras el álbum y el regreso. Revisar en un segundo perfil que la invitación solo muestra el paisaje.
- **Gráficos e Historia.** Recorrer los días sin cierre, el precio anterior, la ampliación y la torre del río. Verificar que la piedra elegida y la compra coinciden al pasar al taller.
- **Anotar y Movimientos.** Probar alta, cambio de cotización, edición y comprobante. Revisar la tabla abierta con letra grande, la lectura sin permiso de edición y la privacidad.
- **Prueba física pendiente.** Con la versión integrada, repetir el recorrido en iPhone con y sin ahorro y en PC, anotando la versión de Archivos. Las cifras de `475a0900af6e` sirven solo de referencia.
