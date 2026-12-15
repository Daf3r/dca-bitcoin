# Decimoquinta expedición · Una plaza con sitio para todos

28 campamentos a partir de `4152f5d`. Primero se comprueba lo que ve una persona que abre Resumen y se queda mirando el pueblo. Los ensayos usan un libro ficticio. Cada entrega lleva sus pruebas en la rama de trabajo.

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
| 351 | Leer el informe y la custodia sin perder las partes pequeñas. Encuadrar el mapa, el Observatorio y el Anuario completos en el portafolio. |
| 352 | Separar las puertas de la terraza de los tejados y las chimeneas durante todo el año. |
| 353 | Distinguir las casas de la terraza por sus tejados, sus corredores y sus postigos, sin incorporar más letreros. |
| 354 | Ampliar los controles táctiles de Resumen, Gráficos y Movimientos. Mantener Anotar a la vista al girar el teléfono. |
| 355 | Conservar la posición de Movimientos al llegar los datos del nodo y la ilustración del tren. |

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
  - Al abrir un año ficticio de 52 movimientos, la cabecera y el libro hacían dos recorridos completos. Ahora se aprovecha el primer informe una vez. Si hay otra lectura, cambia el precio o pasa la medianoche, se vuelve a calcular. La hoja de estilos del libro se pide tras el primer cuadro del saldo. Las precargas de los módulos dejan al navegador presentar esa cifra. Al ocultar la pestaña, un temporizador permite continuar sin esperar al próximo cuadro.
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
- **351.** Al cerrar el informe de un año, el texto ocupaba 1.199 px en el Observatorio de escritorio y dejaba media página vacía bajo la curva. Ahora la curva y los movimientos comparten la primera fila. El cambio de valor y la custodia comparten la segunda. Con el mismo libro de 52 compras, a 1.400 px de ancho la hoja ocupa 1.031 px. Por debajo de 810 px se conserva una columna y el mismo orden de lectura.
  - Con 1 sat de 1.211.769 en una billetera, la ficha decía «0%» y atribuía el 100% al exchange. Ahora se ven «<1%» y «>99%». La voz del anillo y las barras del informe los anuncian como «menos del 1%» y «más del 99%». Sin saldo se omiten los porcentajes. Las cantidades, la conciliación y los CSV mantienen sus valores.
  - Se comprobó el informe con dos billeteras, nombre largo y exchange, con el comparador abierto y cerrado. Chromium y WebKit de Linux cubrieron 320, 390, 768, 810 y 1280 px, con letra grande y movimiento reducido a 320 y 810 px. Se revisaron con axe los diálogos a 320, 810 y 1280 px. `catorce_cierre.mjs` comprueba las dos filas y el sat suelto. `test_lib.mjs` cubre las partes pequeñas y el saldo cero.
  - La primera hoja del Anuario aprovecha hasta 76 rem en pantalla alta. `CAPTURAS=/tmp/portafolio node tests/portafolio.mjs` obtiene las cinco imágenes con datos de prueba. Antes de tomar las tres vistas con diálogo, comprueba que el mapa, el informe y el Anuario caben desde el principio de la hoja hasta el pie. El panel sale a 2880 × 1880 px, el móvil a 1170 × 2532, el mapa a 1290 × 3120, el Observatorio a 2800 × 2520 y el Anuario a 2560 × 2640.
  - La prueba de una compra, un traslado o un cambio de avisos espera la respuesta del servidor y el cambio en la pantalla. Con una demora de 2,6 s, leer el resultado a los 700 o 1.500 ms daba un falso fallo. Al repetir con y sin demora se recibió un único POST por acción. Los dos bloques completos sumaron 266 comprobaciones.
- **352.** Al guardar el nacimiento crecía la panadería. En marzo la chimenea se confundía con la puerta del vecino. La terraza ahora deja un peldaño sobre la salida de humo más alta y los cuatro modelos más bajos conservan la altura total con una pared más alta. El arco queda debajo de la cornisa.
  - Si el sendero desciende sobre una casa, esa casa conserva el centro de su solar y ajusta la escala. Los espacios para el maquilishuat y la ropa siguen libres. La sombra y la bruma se apoyan en la altura de la terraza. No se añaden capas, temporizadores ni trabajo por fotograma.
  - `node tests/quince_fachadas.mjs` comprueba 336 entradas con las dos orientaciones de luz, diciembre y el resto del año. En una franja de solo 24 unidades se mantienen seis casas en la calle y cinco arriba. `node tests/quince_plaza.mjs` mide en el navegador la separación respecto al farol y la chimenea, el origen de la sombra y las placas sobre las tejas.
  - A 390 × 844 el tablón desaparecía al subir la terraza. En escritorio llegaba a cortar la primera recta del sendero. Ahora la posición se calcula desde el inicio de la curva y deja 16 px libres. En un escritorio muy bajo el tablón y la fauna pueden compartir la orilla con zonas de toque de al menos 68 × 49 y 60 × 48 px. Se comprueban las distancias sobre el trazo de la app y la separación de los botones de las estampas, la fauna y el lago.
- **353.** Las viviendas de la terraza repetían la misma silueta. Ahora se alternan los tejados de cuatro aguas con los de dos, los corredores de arcos de cal y las casas con postigos de madera. La casa ocre tiene una maceta junto al muro. El barro más oscuro, las plantas y los arcos comparten los trazos de la fila. La altura de las cumbreras, las puertas y los apoyos de las guirnaldas se mantienen.
  - `node tests/quince_fachadas.mjs` compara los siete modelos al invertir la luz. Verifica las dos uniones del tejado, el hueco de las puertas y los reflejos sobre la teja. Se midieron 476 en la terraza y 752 en la calle.
  - En un barrido adicional de 3.412 distribuciones se conservaron las 13.180 casas del frente y las 22.324 de la terraza, 3.372 árboles y 8.908 tendederos. Se comprobó la separación de los tejados y las chimeneas con respecto a las puertas y al camino.
  - Para esas mismas distribuciones se alternó la construcción del SVG con `ae5f972`. Se mantuvieron el número y las clases de los elementos en cada caso. El dibujo incorporó de media 2.317 caracteres de coordenadas. La mediana de construcción en Node local pasó de 2,55 a 2,63 ms. Es el coste de montar el dibujo. El cambio no añade trabajo por fotograma.

## 354 · Tocar la cifra y girar el teléfono

La revisión semanal de `e04b9ec` señaló zonas de toque pequeñas en 92 de 140 combinaciones. El barrido compara los controles con el mínimo de 48 px del libro.

- En **Constancia**, las flechas se reducían a 40 px en las tarjetas estrechas. En **Año por año**, el selector de USD y sats medía 42 px de alto. En **Resultado**, «Cómo se calcula» se quedaba en 45 px con la letra normal. Los cinco controles respetan ahora el tamaño elegido para el libro, de 48, 52 o 56 px.
- En **Resumen de escritorio** ya se podía pulsar la tarjeta entera gracias a una capa que sobresalía del botón. El botón en sí solo contenía el título. Ahora el icono, el nombre y la cifra están juntos y el borde de foco rodea la acción completa. Las capturas de los tres atajos a 1.280 px con mil movimientos coincidieron con las anteriores tanto con letra normal como con letra muy grande y alto contraste.
- Al girar el teléfono en **Todo junto**, Anotar pasaba al nuevo borde mientras seguía desplazándose desde la posición anterior. En una pantalla de 390 px el botón llegaba a 405 px por la derecha. El centrado cambia ahora en el mismo cuadro que el anclaje. Se mantiene la animación al pulsar.
- Al entrar **Resultado**, un toque a 5 px del borde de «Cómo se calcula» empezó en el control y terminó en el fondo de la tarjeta. La tarjeta se desplazaba 10 px. Las siete entradas conservan sus 420 ms de movimiento en la ilustración o el título. Los botones se mantienen en su sitio.
- En WebKit de Linux, al volver a «Todos los meses» en **Movimientos**, el texto del selector nativo podía extender una página de 430 a 461 px. La etiqueta «Mes» contiene ahora ese texto y conserva el foco exterior y el selector completo. `tercera_meses.mjs` comprueba la anchura al entrar, filtrar y restablecer el mes.
- La prueba de lectura sirve los mismos movimientos ficticios al actualizar el precio y el libro a los 30 y 60 segundos. Antes, si el recorrido tardaba un minuto, el servidor de demostración podía sustituir las seis operaciones de la prueba por sus 52 compras iniciales. La prueba fuerza también una actualización en equipos rápidos.
- `pulso_resumen.mjs`, `undecima_constancia.mjs` y `lectura_del_libro.mjs` comprueban los ocho controles. `travesia_saltos.mjs` mide la posición de Anotar desde el primer instante del cambio de tamaño. Para repetir el recorrido semanal completo, ejecutar `node tests/barrido_ui.mjs` con el entorno de pruebas.

## 355 · Que el tren no mueva el libro

En «Todo junto», el Pulso de la red está justo encima de Movimientos. Con el filtro «Mes» enfocado en una pantalla de 430 × 873 px, una respuesta tardía del nodo lo bajaba de 377 a 1.140 px en WebKit. Después, el dibujo de los vagones añadía otros 63 px. El foco seguía en el selector aunque ya no se veía.

- La vía reserva su altura desde el principio. Si tarda la ilustración, se ven la sierra y el riel detrás de los vagones. Las tarifas se pueden consultar durante la espera.
- Cuando la persona ya está leyendo la lista, se corrige la diferencia que queda tras el ajuste del navegador. Al desconectar y reconectar, se conserva la fila incluso sin foco. El ajuste no interviene en la vista por pestañas, el modo TV ni al abrir el saldo al principio de la página.
- `node tests/tren_de_carga.mjs` retiene primero los datos y después el dibujo. Comprueba que la altura de la tarjeta se mantenga al llegar el arte, que el filtro reciba el toque y que la desconexión y la vuelta del nodo respeten la lectura. Usa 430 px y 320 px con letra muy grande y alto contraste.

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

### El saldo y los primeros módulos

Al revisar el 352 se volvió al 333. La hoja general y los primeros 20 módulos se pedían en el mismo turno. La hoja conserva su prioridad y los módulos esperan un fotograma cuando ya hay un saldo visible. La espera comparte el límite de 100 ms que usa el dibujo de la montaña. Se conservan los módulos, la calidad del dibujo y el movimiento.

Para aislar el cambio de orden de las precargas se alternaron 24 aperturas con 52 movimientos ficticios en Chromium de Linux a 412 × 823 px. Para cada perfil de red se hicieron seis por versión, a las 4 y las 13 h del 15 de diciembre. Estas son las medianas en milisegundos desde la navegación, redondeadas al entero más próximo.

| Red | Versión | Marca del saldo | Ganancia visible | Escalador | Lienzo de la calle |
| --- | --- | ---: | ---: | ---: | ---: |
| Local | `4c678ba` | 618 | 706 | 1.723 | 2.120 |
| Local | Precargas separadas | 594 | 642 | 1.697 | 2.086 |
| 65 ms y 260 kB/s | `4c678ba` | 1.210 | 1.222 | 5.442 | 6.300 |
| 65 ms y 260 kB/s | Precargas separadas | 1.204 | 1.216 | 5.440 | 6.296 |

El último elemento grande que detectó el navegador (LCP) fue la ganancia en las 24 aperturas. La mediana de recursos iniciados hasta ese instante pasó de 132 a 33 en la red local y de 56 a 30 con la red limitada. El contador incluye las peticiones de datos. Las diferencias de pocos milisegundos entran en la variación entre aperturas. Las dos últimas columnas registran la aparición de `#m-yo` y de `canvas.v-paseantes[data-escena]` en la página. Son medidas del navegador, independientes de la simulación de Lighthouse y de la prueba de fluidez en un teléfono.

En WebKit de Linux, quitar el atributo `media` del enlace volvía a disparar `load`. Con la caché desactivada se comprobó en el servidor una segunda descarga de 178.715 bytes de `styles.css`. Durante el relevo podía quedar un instante la página sin estilos. Ahora se activa la hoja que ya llegó, mediante `sheet.media.mediaText`, antes de retirar la cubierta.

`node tests/catorce_agilidad.mjs` mantiene la caché desactivada durante la apertura y comprueba una sola solicitud de la hoja completa, un solo relevo, las reglas activas y la primera tanda de módulos por separado. En una prueba adicional con Chromium, WebKit y Firefox de Linux se pasó de 430 × 873 a 873 × 430, 1.360 × 768 y 390 × 844. Se comprobó la hoja durante la impresión simulada y al volver a la pantalla. Al alternar la preferencia de movimiento, la lámina y los paseantes se relevaron sin volver a pedir los estilos. Cada recarga de la página hizo una sola solicitud de la hoja completa.

### El regreso al campamento

Al volver de un interior en 390 px, el navegador llegó a mover el paisaje 10 px de lado. El desplazamiento suave hacia el botón de visita también podía terminar después de cerrar la ficha y dejar la bandera bajo la cabecera. Ahora el paisaje conserva el encuadre y el foco se desplaza al instante mientras se visita la ficha. El recorrido de la página, los gestos de los osos y las animaciones del pueblo se mantienen.

`refugios_de_altura.mjs` recorre los 12 refugios, vuelve con Escape y comprueba el foco, el centro de la zona de toque y la posición del paisaje. La prueba también revalida el libro a mitad del recorrido. En una ejecución larga, el refresco del minuto sustituía las compras ficticias de esa cota por las del escenario inicial. Se corrigió el servidor simulado de la prueba. Comprobado en Chromium y WebKit de Linux a 320, 390 y 1360 px.

### Recorrido de entrega

- **Resumen y visita.** Comprobar el ascenso, la plaza al aire libre, los recados, la reducción de movimiento, la pausa tras el álbum y el regreso. Revisar en un segundo perfil que la invitación solo muestra el paisaje.
- **Gráficos e Historia.** Recorrer los días sin cierre, el precio anterior, la ampliación y la torre del río. Verificar que la piedra elegida y la compra coinciden al pasar al taller.
- **Anotar y Movimientos.** Probar alta, cambio de cotización, edición y comprobante. Revisar la tabla abierta con letra grande, la lectura sin permiso de edición y la privacidad.
- **Prueba física pendiente.** Con la versión integrada, repetir el recorrido en iPhone con y sin ahorro y en PC, anotando la versión de Archivos. Las cifras de `475a0900af6e` sirven solo de referencia.
