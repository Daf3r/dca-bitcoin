# Cuarta expedición · De la primera huella al regreso

La rama `rediseno/cuarta-expedicion` parte de `f802ccb`, publicado en el [PR 156](https://github.com/Daf3r/dca-bitcoin/pull/156). El lote reúne las 16 propuestas de la [segunda](segunda-expedicion.md) y [tercera](tercera-expedicion.md) expediciones. El PR de la tercera se revisa por separado.

## Libro y servidor

**119 · Reconstrucción verificada.** El índice oficial de Python 3.12.16 del 24 de noviembre redujo de 10 a 9 los avisos altos. Las correcciones de glibc, OpenSSL y zstd proceden de la instantánea de seguridad de Debian del 12 de diciembre. Se verifica la firma con el llavero de Debian. La excepción de caducidad solo se aplica al índice histórico en ese paso. Eliminar ese paso cuando una nueva base contenga las correcciones. [Prueba de la imagen](https://github.com/Daf3r/dca-bitcoin/actions/runs/49024193592/job/150792827700) con Trivy en la misma configuración del repositorio, cero altos o críticos con solución publicada. Gunicorn, salud y avisos pasan. El trabajo cifra, verifica y restaura una compra ficticia en otra ruta del contenedor. La primera construcción local se quedó sin espacio, el resultado corresponde a GitHub Actions.

**135 · Revisión de billeteras.** En la secuencia 55, operación 13 de la semilla 20261107, una venta del 24 de octubre deja 9,352 sats de diferencia el 11 de diciembre. La vista previa compara los cierres por día antes y después de una modificación, incluidos movimientos virtuales y comisiones. Se muestra el primer faltante nuevo o agravado. No se cambian los criterios de aceptación del servidor. Pruebas en `tests/cuarta_saldo.mjs` y las 9,036 comprobaciones de `test_aleatorio.py`.

**116 · Recuperar un envío.** Con el esquema 24 cada alta con clave guarda, en la misma transacción, la cuenta, la clave aleatoria, la huella del envío y el identificador. No se repiten los avisos ni el alta. La clave se conserva en memoria para un segundo toque manual con el mismo contenido mientras siga abierta la hoja. Recargar o cerrar la hoja inicia otra intención. El cliente anterior sigue funcionando. Pruebas en `tests/test_envios.py` y `tests/cuarta_envios.mjs`, con dos trabajadores, cuentas distintas, lector, anulación y tres respuestas perdidas después de escribir. Se mantienen dos compras iguales intencionales.

## La montaña y el paisaje

**111 y 112 · Del refugio a la próxima cima.** El primer quinto del tramo inicial se reserva para los primeros 10,000 sats. El refugio se ilumina al llegar. Las banderas superiores conservan su altitud y la película usa la misma transformación inversa. Al cruzar una potencia de diez, el banderín bordado baja hasta la repisa que acaba de alcanzarse. Con movimiento reducido se ve directamente en su lugar. `tests/cuarta_montana.mjs` comprueba desde un sat hasta el regreso a cero y cuatro cambios de escala.

**125 · Dos motores.** La montaña conserva el SVG hasta que el primer render de Pixi termina con un contexto válido. La misma prueba retiene la descarga, gira la pantalla, la libera, gira otra vez y provoca la pérdida de contexto con WEBGL_lose_context. Se comparan las coordenadas de osos, campamentos y camino. Chromium usa renderizado por software en esta verificación.

**115 · El segundo toque.** En el mirador de visitas se puede llamar al tren desde el puente, tocar la campana, saludar al perro y llamar a las gallinas cuando están a la vista. Se reinicia el gesto de cada lugar sin cortar un cruce en curso. Al ocultar la página se limpia el efecto. Con movimiento reducido queda el mensaje y el audio sigue sujeto al altavoz. Prueba en `tests/cuarta_gestos.mjs`.

## Visitas e Historia

**109 · Escuchar el pueblo.** En cada parada se ofrece la descripción si el dispositivo declara una voz local en español. La guía nombra el lugar, los personajes y lo que ocurre en ese momento. Cambiar de escena, cerrar, ocultar la pestaña o pulsar Detener interrumpe la voz. No se envía texto.

**110 y 127 · Estampas locales.** Desde el bosque del álbum se puede guardar una tira de cuatro escenas de 1600 × 3292 px. En la comparación, Postal ofrece un díptico de 1504 × 1416 px. El díptico conserva la actividad relativa de los meses, algo que conviene tener presente al compartirlo. Ambas vistas ofrecen una descripción accesible. La descarga explícita genera un PNG local sin fechas, importes, nombres, notas o metadatos del libro.

**126 · El detalle de un mes.** En la tabla de los dos bosques, cada importe abre las compras de ese mes. Volver recupera ambos años, la posición del separador, el desplazamiento y el foco. Sin cifras se eliminan los enlaces. En `tests/cuarta_historia.mjs` se prueban la guía con voz simulada, los archivos y el regreso como lector y como administrador. Verificado a 320, 390 y 1440 px.

## Medición

**131 · Fluidez.** Se distinguen los intervalos relativos de los superiores a 50 ms, que pueden coincidir. Menos de 20 muestras en reposo o menos del 80 % agrupado alrededor de la mediana producen una estimación incierta. Los fps y el umbral de fluidez se conservan. La información adicional es local. Se probaron señales sintéticas a 30, 60, 120 y 240 Hz, cadencia irregular y ausencia de referencia, además de las tres vistas de `tests/tercera_medidas.mjs`.
