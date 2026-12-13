# Cuarta expedición · De la primera huella al regreso

La tercera expedición quedó integrada en `main` por el [PR 156](https://github.com/Daf3r/dca-bitcoin/pull/156). Las [12 verificaciones de la integración](https://github.com/Daf3r/dca-bitcoin/actions/runs/49027116680) pasaron. La rama `rediseno/cuarta-expedicion` partió de `f802ccb`, con el mismo contenido que `5dbd381`. El [PR 157](https://github.com/Daf3r/dca-bitcoin/pull/157) integró la cuarta en `main`. Pasaron las [12 comprobaciones posteriores a la integración](https://github.com/Daf3r/dca-bitcoin/actions/runs/49034927609) tras repetir Lighthouse.

**12 de diciembre de 2026 · 16 de 17 campamentos implementados.** A las ocho propuestas de la [segunda expedición](segunda-expedicion.md) y las ocho de la [tercera](tercera-expedicion.md) se sumó el 137, dedicado a Historia. El 117 reúne las pruebas físicas pendientes, incluidas las que completan la medición de los campamentos 128, 131 y 136. La emulación cubre los flujos de uso y permite detectar problemas de diseño y regresiones. No acredita la fluidez de un aparato físico.

| Tema | Campamentos | Resultado |
| --- | --- | --- |
| Historia y postales | 110, 126, 127, 137 | Dos exportaciones locales, navegación entre vistas y partitura interactiva |
| Montaña y valle | 109, 111, 112, 115, 125 | Guía de voz, primer tramo, banderas, gestos y continuidad del paisaje |
| Libro y servidor | 116, 119, 135 | Reintentos de guardado, contenedor y aviso de saldo por billetera |
| Rendimiento y regreso | 128, 131, 134, 136 | Medición por fases, intervalos, libros grandes y regreso con la pantalla protegida |
| Equipos físicos | 117 | En curso. Quedan Safari en iPhone, Android con poca memoria, TV con mando y traza de escritorio con GPU |

El [informe de verificación](revision-cuarta.md) recoge las 252 mediciones de actividad, los tiempos de apertura, las regresiones observadas y los pasos para repetirlas.

## Libro y servidor

**119 · Reconstrucción verificada.** El índice oficial de Python 3.12.16 del 24 de noviembre redujo de 10 a 9 los avisos altos. Las correcciones de glibc, OpenSSL y zstd proceden de la instantánea de seguridad de Debian del 12 de diciembre. Se verifica la firma con el llavero de Debian. La excepción de caducidad solo se aplica al índice histórico en ese paso. Eliminar ese paso cuando una nueva base contenga las correcciones. [Prueba de la imagen](https://github.com/Daf3r/dca-bitcoin/actions/runs/49024193592/job/150792827700) con Trivy en la misma configuración del repositorio, cero altos o críticos con solución publicada. Gunicorn, salud y avisos pasan. El trabajo cifra, verifica y restaura una compra ficticia en otra ruta del contenedor. La primera construcción local se quedó sin espacio, el resultado corresponde a GitHub Actions.

**135 · Revisión de billeteras.** En la secuencia 55, operación 13 de la semilla 20261107, una venta del 24 de octubre deja 9,352 sats de diferencia el 11 de diciembre. La vista previa compara los cierres por día antes y después de una modificación, incluidos movimientos virtuales y comisiones. Se muestra el primer faltante nuevo o agravado. No se cambian los criterios de aceptación del servidor. Pruebas en `tests/cuarta_saldo.mjs` y las 9,036 comprobaciones de `test_aleatorio.py`.

**116 · Recuperar un envío.** Con el esquema 24 cada alta con clave guarda, en la misma transacción, la cuenta, la clave aleatoria, la huella del envío y el identificador. No se repiten los avisos ni el alta. La clave se conserva en memoria para un segundo toque manual con el mismo contenido mientras siga abierta la hoja. Recargar o cerrar la hoja inicia otra intención. El cliente anterior sigue funcionando. Pruebas en `tests/test_envios.py` y `tests/cuarta_envios.mjs`, con dos trabajadores, cuentas distintas, lector, anulación y tres respuestas perdidas después de escribir. Se mantienen dos compras iguales intencionales. Una respuesta truncada o sin identificador cuenta como confirmación perdida. Si cambia el precio entre los dos toques, el segundo conserva la estimación original mientras se mantenga el resto del envío.

## La montaña y el paisaje

**111 y 112 · Del refugio a la próxima cima.** El primer quinto del tramo inicial se reserva para los primeros 10,000 sats. El refugio se ilumina al llegar. Las banderas superiores conservan su altitud y la película usa la misma transformación inversa. Al cruzar una potencia de diez, el banderín bordado baja hasta la repisa que acaba de alcanzarse. Con movimiento reducido se ve directamente en su lugar. `tests/cuarta_montana.mjs` comprueba desde un sat hasta el regreso a cero y cuatro cambios de escala.

**125 · Dos motores.** La montaña conserva el SVG hasta que el primer render de Pixi termina con un contexto válido. La misma prueba retiene la descarga, gira la pantalla, la libera, gira otra vez y provoca la pérdida de contexto con WEBGL_lose_context. Se comparan las coordenadas de osos, campamentos y camino. Chromium usa renderizado por software en esta verificación.

**115 · El segundo toque.** En el mirador de visitas se puede llamar al tren desde el puente, tocar la campana, saludar al perro y llamar a las gallinas cuando están a la vista. Se reinicia el gesto de cada lugar sin cortar un cruce en curso. Al ocultar la página se limpia el efecto. Con movimiento reducido queda el mensaje y el audio sigue sujeto al altavoz. Prueba en `tests/cuarta_gestos.mjs`.

## Visitas e Historia

**109 · Escuchar el pueblo.** En cada parada se ofrece la descripción si el dispositivo declara una voz local en español. La guía nombra el lugar, los personajes y lo que ocurre en ese momento. Cambiar de escena, cerrar, ocultar la pestaña o pulsar Detener interrumpe la voz. No se envía texto.

**110 y 127 · Estampas locales.** Desde el bosque del álbum se puede guardar una tira de cuatro escenas de 1600 × 3292 px. En la comparación, Postal ofrece un díptico de 1504 × 1416 px. El díptico conserva la actividad relativa de los meses, algo que conviene tener presente al compartirlo. Ambas vistas ofrecen una descripción accesible. La descarga explícita genera un PNG local sin fechas, importes, nombres, notas o metadatos del libro.

**126 · El detalle de un mes.** En la tabla de los dos bosques, cada importe abre las compras de ese mes. Volver recupera ambos años, la posición del separador, el desplazamiento y el foco. Sin cifras se eliminan los enlaces. En `tests/cuarta_historia.mjs` se prueban la guía con voz simulada, los archivos y el regreso como lector y como administrador. Verificado a 320, 390 y 1440 px.

**137 · Galería del valle.** En Historia, después del álbum y la película, se puede elegir entre Línea, Tronco, Constelación, Piedras, Manta, Estratos y Partitura. El certificado tiene su lugar junto al título. La Línea identifica medallas, sellos, pasaporte y cronología con sus propios dibujos. El resto de las vistas tiene un oso que sostiene la pieza en estudio. La partitura tiene un intérprete con guitarra.

Se conserva el dibujo SVG para que cada figura siga respondiendo al tacto. El carácter de la pieza cambia con los datos del libro. En el primer año, el tronco se lee por meses. Al cumplir el año se lee por anillos anuales. Las estrellas se agrupan por semana en libros grandes. La partitura pasa de días a semanas cuando el año supera las 60 compras. Con varios años se puede tocar el conjunto por meses. En ese modo se toca la altura representativa del grupo, con el intervalo de precios disponible en el detalle.

El selector recuerda la vista, centra la elegida en el teléfono y acepta flechas, Inicio y Fin. En cada pieza, el control de recorrido, los botones y el propio dibujo comparten la selección. La posición inicial deja ver el conjunto. En una semana sin compras se puede leer el detalle sin saltar a un listado vacío. En los intervalos con compras se puede ir a Movimientos, ver el período aplicado y volver con el foco y la posición restaurados. El enlace abre el período de la pieza, que puede incluir varias compras del mismo día.

La música empieza al pulsar Tocar. El avance, el resaltado de la nota y el gesto del oso siguen la reproducción. Salir de Historia, ocultar el documento o cambiar la pieza detiene la secuencia. Se conserva la información para lector de pantalla y se respetan las preferencias de movimiento. La forma del sonido usa un único trazado de hasta 72 barras. El recorrido reutiliza las agrupaciones de la pieza. Un cambio de vista, de año o de libro vuelve a calcularlas. La portada y la galería tienen identificadores de degradados y recortes distintos.

`tests/cuarta_galeria.mjs` prueba las siete vistas con 1,000 compras, teclado, controles de al menos 48 px, audio, apertura y regreso, axe, permisos y desbordes a 320, 430 y 1440 px. Incluye una lectora con contraste alto, letra muy grande y movimiento desactivado. En las pruebas anteriores de los campamentos 57 y 58 se mantienen los límites de nodos y la posición de los botones al abrir una semana.

## Medición

**131 · Fluidez.** Se distinguen los intervalos relativos de los superiores a 50 ms, que pueden coincidir. Menos de 20 muestras en reposo o menos del 80 % agrupado alrededor de la mediana producen una estimación incierta. Los fps y el umbral de fluidez se conservan. La información adicional es local. Se probaron señales sintéticas a 30, 60, 120 y 240 Hz, cadencia irregular y ausencia de referencia, además de las tres vistas de `tests/tercera_medidas.mjs`.

**128 · Apertura y ampliación.** `tests/rendimiento_lighthouse.mjs` informa las fases de las tres cargas. Se mantienen los mínimos de 70 en rendimiento, 95 en accesibilidad y 90 en buenas prácticas. `tests/cuarta_inicio.mjs` mide el saldo, las fuentes, las tareas largas y el primer menú, y separa los tiempos de la ampliación del gráfico. Dos cuadros del navegador aproximan una oportunidad de presentación. La traza de la GPU queda en el 117. Al mover al oso se consulta la geometría antes de modificar la nieve y se conservan las referencias de la escena hasta el siguiente montaje.

**134 · Movimientos de varios años.** Los cierres sucesivos de los meses, años y semanas avanzan sobre una serie ordenada por fecha. Si llega desordenada, se ordena una copia. La tabla conserva hasta 600 filas al cerrarla y verifica perfil, permisos, voz del libro, listas, precio y filtros al abrirla otra vez. `tests/cuarta_integridad.mjs` comprueba el filtrado, la corrección de una nota, la anulación y el cambio de administrador a lector. `tests/cuarta_historial.mjs` separa primera visita y regreso a Historia, Movimientos, tabla y filtro por mes.

**136 · Volver al libro.** Al recuperar la visibilidad se verifica la cuenta antes de actualizar. Si cambian usuario, permisos o mantenimiento, se recarga. Las señales simultáneas de vuelta se agrupan. Si ya se pidieron los movimientos y vuelve a cambiar la visibilidad, se reserva una lectura posterior. Una cotización en reintento no retiene las compras. La consulta de regreso se hace incluso durante una celebración. Sin cambios, la fiesta continúa. Se mantienen los relojes, la hora local, el foco y la cortina de privacidad.

`tests/cuarta_regreso.mjs` compara pestaña e instalación simulada a 430 × 873, incluye tres regresos con nuevas compras por modo y comprueba una segunda lectura con el precio detenido. El caso de reconexión de `tests/test_ui.mjs` verifica la respuesta 304 del servidor cuando los datos siguen iguales. Los eventos de visibilidad y de restauración son sintéticos.

**117 · Verificación en aparatos.** En la prueba del televisor, la regla que ocultaba los elementos ajenos a la escena también ocultaba los degradados. El sol perdía la luz y el dato del bloque coincidía con el paso del tren. Ahora se conservan las tintas y se reserva el espacio del tren y su vapor. El bordado se reutiliza en cada bandera y se quitaron grupos redundantes de los faroles. `tests/cuarta_aparatos.mjs` comprueba el área libre, el disco solar y el mando con teclado a 1920 × 1080. También revisa teléfonos simulados a 360 × 800 y 430 × 873, con 2 GB declarados o sin dato de memoria, y densidades 2 y 3.

En el aparato real, abrir **Estado del sistema → Medir este aparato**. El informe técnico se copia únicamente tras una acción explícita. Si falla el portapapeles, queda el texto seleccionable. El informe indica pantalla, motor, efectos, arranque, cadencia, confianza y pausas. Omite el usuario, la URL, los importes y las notas. Copiarlo no hace otra petición al servidor. Ver el [protocolo de campo](pruebas-aparatos.md).

## Propuestas para la siguiente expedición

[Resultados y pruebas de la quinta expedición](quinta-expedicion.md).

Estas ideas quedan fuera del cómputo de 17. Las prioridades se pueden ajustar al tener datos físicos del 117.

| N.º | Propuesta | Cómo comprobarla |
| --- | --- | --- |
| 138 | Abrir una pauta a pantalla completa | Leer cada nota en horizontal y en vertical con letra grande. Volver a la misma posición sin volver a sonar. |
| 139 | Reproducir desde la selección | Elegir una semana, iniciar allí y detener. Verificar el foco, la última figura y el cambio de año con movimiento reducido. |
| 140 | Navegar la galería con el mando del TV | Flechas para cambiar de pieza, aceptar para explorar y volver para salir. Conservar la pausa de la sala y el modo discreto. |
| 141 | Ver el paisaje de una fecha desde la Línea | Vincular el recuerdo con su estación y su cielo. Distinguir reconstrucción histórica de precio actual incluso sin conexión. |
| 142 | Proteger el contexto de Movimientos | Conservar los filtros que había antes de consultar una pieza y restaurarlos si el usuario no los cambió. Probar roles y cambio de libro. |
| 143 | Explicar una diferencia de billetera por movimiento | Ver el primer cierre afectado con los traslados y comisiones que lo causan. Cancelar debe conservar todos los importes. |
| 144 | Evaluar el costo de la tabla en equipos pequeños | Comparar tres aperturas y cierres de 600 filas y el uso de memoria después de un cambio de perfil. Conservar la navegación por encabezados. |
| 145 | Revisar las animaciones más densas en ahorro de batería | Medir con los mismos datos la lluvia, los faroles y la noche de diciembre en un móvil real. Verificar que la respuesta a un gesto y el movimiento del oso se conservan. |
