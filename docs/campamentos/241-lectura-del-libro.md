# Del gráfico al comprobante

Campamentos 241 a 246 de Libro DCA. El punto de partida son los gráficos de la versión `28619be` y una copia local de la aplicación con operaciones ficticias.

## 241 · Año por año

La sierra sirve de fondo a los doce meses. Una raya marca un mes sin compras y un punto identifica un aporte que se perdería a la escala del dibujo. La bandera señala el máximo mensual del libro cuando es único. Enero, junio y julio tienen etiquetas distintas incluso en la pantalla estrecha.

- USD y Sats usan las mismas compras, incluidas las extra. El máximo de todos los años fija la escala para poder comparar dos diciembres. Al cambiar la unidad puede cambiar el mes de la bandera.
- Al abrir un año aparecen sus doce meses. Cada mes con aportes muestra ambas cantidades exactas y enlaza las compras de ese periodo en Movimientos. El detalle solo se construye mientras se lee.
- Las ventas, los gastos y los traslados se quedan fuera de las barras. El cálculo anual acumula las dos series y el conteo mensual en la misma pasada.
- Una actualización de la cotización conserva el año y el enlace con foco. Con menos de dos meses con compras se conserva la regla de ocultar la comparación.

Las pruebas cruzan un cambio de año, dos compras en enero, una extra en marzo, una venta sola en abril y una compra de un centavo en octubre. El teclado cambia la unidad, abre el detalle y vuelve al mes tras consultar Movimientos.

## 242 · El teleférico y las dos postales

La cabina recorre una línea con un lugar por día. Los cierres anteriores son UTC y la última estación usa la cotización de la app. El teleférico se corta si falta un día. Tocar ese hueco indica «Sin cierre», deja el dato vacío y guarda el lugar en el eje temporal.

- El control nativo permite tocar, arrastrar o cambiar de día con las flechas. El botón del extremo derecho vuelve al último dato. Al refrescar se conserva la fecha elegida mientras siga en el intervalo.
- Una cotización atrasada se identifica como tal. Sin precio, la tarjeta desaparece y se conservan los extremos de compra sin rombo de hoy.
- El lago al amanecer y la cima al atardecer abren los dos comprobantes. El porcentaje compara el precio de BTC con el de la compra. La regla incluye el precio actual aunque esté fuera del intervalo. Si todas las compras fueron al mismo precio aparece una sola postal.

Se prueban dieciocho días, dos huecos, la posición exacta al tocar el centro, el cambio de precio con el foco en el selector, la vuelta desde el comprobante y una serie demasiado corta. La cabina usa el mismo dibujo con movimiento reducido.

## 243 · El oso contable

El libro nombra el resultado según el signo de su total. Las ventas y los gastos están realizados. El cambio de valor del saldo sigue dependiendo del precio de BTC. Las barras parten del mismo cero y comparten una única escala. En caso de duda se pueden abrir las notas del oso, que anota en su libreta al desplegarlas con todos los efectos.

- El costo del saldo es el costo promedio ponderado de los sats que quedan. Se compara con su valor actual. La ayuda explica el tratamiento de los gastos y el redondeo.
- Los tres importes salen del cálculo existente. Se redondean por separado al presentar cada uno. Las fracciones menores que medio centavo que se muestran como cero no llevan signo ni color.
- Sin cotización se ve el resultado realizado y se marcan los datos desconocidos. Las últimas cifras disponibles se identifican cuando hay un problema de actualización.
- El texto de lectura compartida conserva la voz del libro. Se comprueban los dos signos, el cero, los importes largos, el teclado y el caso de un libro sin ventas.

La prueba de escritorio con seis años señaló una diferencia de altura entre las columnas de Gráficos. Cuando hay varios años y al menos 35 rem disponibles, el año y sus totales se colocan ahora a la izquierda de la sierra, en la misma línea. Las barras de cada mes se alinean con las de los otros años.

## 244 · Los movimientos del mes

Un pequeño cayuco marca la entrada al mes. La cabecera muestra el cambio neto en sats e incluye todas las filas del mes aunque todavía no se hayan desplegado. Al abrirla se ven las entradas y salidas a la misma escala, las comisiones ya incluidas, los traslados y el saldo al cierre. La vista filtrada rotula expresamente el cambio de la selección y retira el saldo del mes completo.

- La lista y la tabla comparten el cálculo de la última columna. BTC indica variación del precio desde una compra. Realizado es el resultado en dólares de una salida.
- Una comisión se distingue por el identificador de gasto de un traslado vigente entre wallets. El importe del traslado no cambia el saldo, su comisión cuenta una vez como salida. No se infieren vínculos a partir de la nota o el precio. Una comisión de retiro anotada aparte continúa siendo una salida independiente.
- Se puede ir del traslado al comprobante del gasto y volver en el mismo diálogo. Al cerrar se vuelve a la primera fila. La lectura no habilita ni edición ni anulación.
- En un libro de prueba coinciden dos salidas con la misma fecha, anotación e importe. Solo una lleva al traslado. Se prueba además que el saldo del mes no se acorta al paginar, que el subtotal sigue al buscador, que las notas se tratan como texto y que actualizar la cotización conserva el desglose abierto y el foco.

## 245 · La brújula de la bufanda

- Dos dibujos con la misma silueta. El de la pestaña se reconoce a 16 px y conserva las ocho fases de la luna. La cumbre y la bufanda doradas vuelven al color habitual al ocultar el saldo.
- El dibujo instalado lleva un amanecer en el bosque, el pañuelo de la ruta y una brújula. El recorte adaptable de Android y el icono de iOS son opacos hasta las esquinas. Las notificaciones tienen su propia silueta monocroma, sin datos del libro.
- Anotar, Historia y La red llevan lápiz, libro y nodos. Se conservan las rutas de inicio y de los atajos.
- La fuente de los 17 SVG y ocho PNG está en `scripts/generar-favicons.mjs`. Para regenerar desde la raíz se usa `node scripts/generar-favicons.mjs` con las dependencias y Chromium de las pruebas. Ninguna generación se ejecuta al abrir la aplicación.
- `node tests/iconos_del_valle.mjs` pide los PNG al servidor sin iniciar sesión y comprueba tipo, píxeles, dimensiones, transparencia, la zona segura circular al 80 % del ancho y las variantes de la luna con ambos temas. La actualización de un icono ya instalado depende del sistema y su caché.

## 246 · Pruebas de lectura

`node tests/lectura_del_libro.mjs` recorre las tres secciones en Chromium con un libro ficticio. Comprueba el teclado y el foco al volver, los estados sin cotización, los intervalos sin cierres, las dos unidades, las notas con caracteres especiales, las restricciones del lector y la accesibilidad de cada vista con axe. A 320 px se prueba además con la letra muy grande, sin animación y en claro.

La primera prueba del mes dejó la primera fila demasiado abajo en el teléfono. Se redujo el espacio duplicado encima de la búsqueda y se compactó el resumen cerrado. En la prueba de `tercera_meses.mjs` la distancia entre el título y la primera fila pasó a 177 px en 390, 154 px en 320 y 188 px a 1,440. En el escritorio de 2,560 se corrigió la distancia de 203 px sin reducir el área de toque por debajo de 60 px. Se mantienen los límites originales de 180 y 200 px. La cuenta de cada tipo queda unida a la palabra que la describe.

- Los bloques 39b y 63 de `tests/test_ui.mjs` cubren las dos animaciones del desglose y verifican el espacio hasta la primera fila, también a 2,560 px y con tipografía ampliada. La curva de salida se incluye en la tabla sin cambiar la duración.
- `node tests/test_lib.mjs` incluye 34 comprobaciones nuevas sobre años, cierres, precios, resultado y filas de entrada y salida.
- `node tests/undecima_periodos.mjs`, `node tests/decima_graficos.mjs` y `node tests/recibo_retiro.mjs` comprueban los recorridos anteriores.
- `node tests/quinta_tabla.mjs` abre y cierra tres veces una tabla de 600 filas y verifica que los editores no sobreviven al cierre ni aparecen al consultar como lector.
- `node tests/sexta_lector.mjs` comprueba en ambos perfiles la nota de lectura y los ocho encabezados con sus unidades actuales. Las compras muestran el cambio de precio en porcentaje, las salidas el resultado realizado en dólares y los traslados no muestran resultado. Se comprobó también el valor de la columna en cada tipo de fila.
- La entrada del mirador puede medir 47.9999847 px durante un fotograma, aun con botón de 48 px. `travesia_estrella.mjs` comprueba sus dimensiones de diseño y su área táctil real al quedar estable. Pasaron los seis tamaños, incluido 844 × 390 con el libro largo.
- GitHub ejecuta las pruebas de lectura y las de iconos en partes distintas. Los recortes visuales en el navegador no comprueban el tiempo de actualización de una instalación física.
