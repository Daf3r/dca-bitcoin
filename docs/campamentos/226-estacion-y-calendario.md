# La estación y el calendario

Los siete [campamentos 219 a 225](219-decimotercera-expedicion.md) dieron pie a cuatro más durante el recorrido con el libro de muestra.

| Campamento | Qué se comprueba | Estado |
| --- | --- | --- |
| 226 · El retiro completo | Un corte de red entre el traslado y su comisión | Pruebas de API y de navegador |
| 227 · El calendario de la red | Una lectura más breve de la emisión, la dificultad, el millón y el halving | Probado de 320 a 1,920 px |
| 228 · El tren de carga | Comparar la ocupación y las comisiones, calcular los sats sin perder las unidades | Probado de 320 a 1,920 px |
| 229 · El día del hito | El halving y el millón en la plaza con sus propias señales y movimiento regulable | En diseño |

## 226 · El retiro completo

Se reprodujo el fallo al enviar un retiro a una wallet y cortar la respuesta después de que el servidor lo escribiera. Como el gasto se anotaba en una segunda petición, la comisión podía quedarse sin registrar. La previsión en la hoja tampoco la descontaba.

- Ahora el formulario calcula el saldo de Quantfury con los sats recibidos **más** la comisión. Si la suma se pasa o falta la cotización para calcular el gasto, el retiro con comisión permanece en el borrador.
- El servidor guarda el traslado, el gasto, la auditoría y el recibo en la misma transacción. Los clientes anteriores siguen admitidos. Un servidor anterior rechaza el retiro con comisión incluido en la petición nueva, evitando un guardado parcial.
- Con la hoja abierta, el reintento conserva el precio del primer intento. El servidor reconstruye la respuesta con las filas vigentes. No vuelve a crearlas.
- Una vez anotados, el retiro y su gasto conservan la independencia que ya tenían. Si después se anula solo una de las partes, el recibo pide revisar Movimientos. La comisión de un traslado **entre dos wallets** sigue vinculada al traslado y se anula con él.
- La migración 26 añade `recibos_retiro` con los dos identificadores necesarios para recuperar la respuesta. Nada se empareja por precio, fecha o importes. Los asientos anteriores, la representación de los traslados y los archivos CSV permanecen intactos.

### Pruebas con el libro de ejemplo

`tests/test_envios.py` cubre dos peticiones simultáneas, una clave de reintento con datos distintos, la anulación en los dos órdenes, el saldo exacto y el caso de un sat de más. `tests/test_api.py` comprueba la actualización de la base desde la versión 24, el arranque repetido y la restauración. `tests/recibo_retiro.mjs` corta la respuesta en Chromium, modifica el precio y reintenta. Comprueba además el saldo disponible y el aviso de una anulación parcial.

## 227 · El observatorio de la emisión

El sol del arco avanza con la emisión calculada a la altura del bloque. El telescopio y las estrellas solo se animan cuando el observatorio está a la vista, con efectos completos y sin preferencia de movimiento reducido. Si falla el archivo de ilustraciones, quedan el relieve de reserva, las cifras y todos los controles.

Tocar la era despliega una tabla con el primer bloque y el subsidio de cada era. Se calcula al abrirla, a partir de las reglas de emisión que ya usa el libro. La fila actual se distingue en pantalla y para lectores. Al llegar un halving se actualiza la tabla abierta sin cambiar el foco.

El engranaje indica el ajuste de dificultad, la bandera señala el millón y la moneda partida acompaña el halving. Las fechas son estimaciones. El porcentaje de cada hito se calcula a partir de los bloques que faltan. Así, en el bloque 999,999 figura **99 %** hasta que llegue el millón, aunque el dato redondeado del nodo ya sea 1. Los tres renglones se conservan cuando no cambian los datos ni las fechas.

### Medidas de la sección abierta

Altura en píxeles CSS con el mismo libro de muestra en Chromium. En ambos casos el primer nivel de detalle está abierto. La tabla histórica opcional queda plegada para esta comparación.

| Ancho de ventana | Antes | Con observatorio |
| --- | ---: | ---: |
| 320, letra muy grande y contraste alto | 1,076 | 977 |
| 390 | 756 | 574 |
| 768, sin el módulo de arte | 545 | 370 |
| 1,280 y 1,440, columna lateral | 714 | 605 |
| 1,920 | 545 | 369 |

`node tests/calendario_red.mjs` comprueba el teclado, el foco, las fechas ausentes, el cambio de era, los porcentajes límite, el movimiento y el ancho útil. Incluye axe con el historial desplegado.

## 228 · El tren de carga

La estación muestra los primeros cuatro bloques propuestos como máximo. La cifra del encabezado cuenta **toda** la cola estimada por el nodo. Cada vagón muestra la mediana en sat/vB y lleva lingotes hasta su fracción de ocupación. Al tocarlo o usar las flechas se consultan el porcentaje y las transacciones. La elección sigue esa posición de la cola al actualizar los datos.

Las tres tarifas por plazo de la calculadora son estimaciones distintas de esas medianas. Las barras se dibujan en proporción a la mayor, sin exagerar las más pequeñas. Hay tres tamaños de ejemplo y un campo para un valor exacto en bytes virtuales. El resultado se redondea al sat superior. La consulta permanece en la página, sin elegir transacciones ni escribir en el libro.

- Se conservan la selección y el foco si la cola cambia. Cuando desaparece una parte, el foco pasa a la opción disponible más próxima.
- Los controles y los números funcionan también si no llega la ilustración. El farol se mueve con todos los efectos mientras la vía se ve en pantalla.
- La explicación del minutero se consulta al abrir el viaducto. Con el libro de ejemplo a 390 px, Pulso con sus detalles cerrados mide 776 px de alto.

`node tests/tren_de_carga.mjs` recorre 320, 390, 768, 1,440 y 1,920 px. Comprueba la altura de la carga y la posición de las ruedas, los identificadores de los dibujos, las flechas, el toque, el foco, la cola vacía y las cifras extremas con letra grande. Incluye axe en móvil. `node tests/pulso_valle.mjs` comprueba el conjunto con las tres tarifas y el cambio de conexión.
