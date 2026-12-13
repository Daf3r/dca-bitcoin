# Décima expedición · El valle para llevar

La base es la novena expedición integrada en el PR 160. El 13 de diciembre se confirmó su uso y prueba en producción. Su [seguimiento en equipos](pruebas-aparatos.md) queda separado de este lote. Los campamentos 117, 145, 149, 151 y 152 requieren sus propios resultados para atribuirles medidas de fluidez, escucha, GPU o memoria.

## Recorrido

| Campamento | Estado | Entrega y comprobación |
| --- | --- | --- |
| 193 · Láminas de bolsillo | En curso | Fondos en formato de teléfono y escritorio con composición propia y sin datos del libro. |
| 194 · Cuaderno del naturalista | Implementado | Conservar la primera visita, la hora y la estación del valle solo en este aparato. |
| 195 · El mando desde el sofá | Implementado | Alto contraste y foco visible en la sala y la proyección con teclado, mando y movimiento reducido. |
| 196 · Cartas de luz | En curso | Reunir las seis vistas del Paseo y guardar el arte sin mandos ni metadatos personales. |
| 197 · Mapa de pausas | Implementado | Separar entrada, salida y tramos del valle en el diagnóstico. Comprobar el coste sin tocar el uso cotidiano. |
| 198 · Primera vista | En curso | Medir el saludo, la altura y los rótulos del valle. Exigir que se conserven el primer toque, el giro y la letra grande. |
| 199 · Pulso de la red | Implementado | Dar prioridad al bloque, las comisiones y la cola. Consultar emisión e hitos sin desplazar una fila lateral. |
| 200 · Gráficos | Implementado | Aclarar el periodo, contrastar la línea y hacer legibles los importes mensuales de cada año. |

## Criterios

Validar con libros ficticios en edición y lectura. Respetar modo discreto, efectos, reducción de movimiento y orden del foco. Separar siempre los resultados del navegador de las mediciones físicas. No adjuntar libros ni trazas privadas.

## 199 y 200 · Gráficos

La tarjeta conserva los datos del nodo sin recomendar cuándo operar. El campanario con el farolero se prepara al visitar Gráficos. Emisión y fechas empiezan cerradas por debajo de 720 px. Al abrirlas se pueden leer todos los hitos verticalmente en el teléfono. Los datos nuevos respetan la elección. La curva de precio conserva su gradiente con mayor contraste en las bajadas. Cada año se puede desplegar con teclado o toque para consultar importes en dólares.

Prueba con datos ficticios mediante `node tests/decima_graficos.mjs`. Cubre 320 px con letra grande, 390, 760 y 1280 px, lectura y edición, cuatro rangos, los doce meses y los dos temas.

## 194 · Cuaderno del naturalista

La época se calcula con la fecha anotada y el calendario del valle. El cuaderno conserva el minuto únicamente cuando se anota una visita. Las fechas antiguas siguen siendo válidas y se muestran sin hora. El pequeño paisaje de la ficha cambia entre sol y luna. Probar con `node tests/decima_cuaderno.mjs`, que también cubre un almacenamiento bloqueado y la retirada del apunte.

## 195 · El mando desde el sofá

Desde Pausa, ↓ lleva al Paseo y un segundo ↓ a Contraste. ↑ regresa. La elección se recuerda en el aparato y también se aplica a la proyección. Los contornos distinguen selección y foco. `node tests/novena_sala.mjs` recorre el álbum y el Paseo a 1280 y 1920 px, con teclado simulado, pausa, cambio de luz, comprobación de privacidad y axe. El mando físico se sigue por separado.

## 197 · Mapa de pausas

En Medir, desplegar el detalle del aparato para ver los cuatro recuentos. Se clasifican los intervalos superiores a 50 ms por sus dos extremos, con el borde inferior del valle como límite. Una salida cuenta en el valle y un regreso fuera en el formato anterior, que agrupa por la posición inicial. El mapa describe dónde ocurrió la pausa. Identificar su causa requiere otras pruebas.

Se reutilizan las alturas ya recogidas. La clasificación se hace una vez al terminar y sustituye al filtro que contaba las pausas visibles. Se conservan el envío al servidor y el informe copiable de siete líneas. `node tests/tercera_medidas.mjs` valida la suma, el envío y la accesibilidad a 320, 430 y 1440 px. Los casos sintéticos están en `tests/test_lib.mjs`.

## Siguientes campamentos propuestos · Resumen y Anotar

Inspección del libro ficticio en 390 × 852 y 1280 × 860. Son propuestas fuera del recuento de ocho. La posición cambia con el tamaño de letra, los avisos y el contenido del libro.

- **201 · La meta junto al saldo.** En móvil el título de Próxima etapa empezó a 894 px. Mostrar en el espacio del encabezado una línea que lleve al detalle, por ejemplo «Faltan 38,231 sats para 1.25 M». Conservar el valle a tamaño completo y ocultar importes en modo discreto. Distinguir el porcentaje del tramo de la distancia a la meta total.
- **202 · Una semana de un vistazo.** Agrupar última compra, próxima fecha y constancia. En escritorio la misma semana se cuenta en el aviso, el anillo y el texto. Hacer que cada semana abra sus movimientos. Dar prioridad al próximo hito. Mantener Diario, medallas y cartas con sus ilustraciones. Retirar el aviso flotante del paisaje al bajar al Diario.
- **203 · Lo que pagué y lo que recibí.** El primer campo empezó a 304 px. Probar sats arriba y USD pagados al lado o debajo, con valor estimado claramente separado del confirmado. Seguir con destino y fecha, después la nota familiar y los datos técnicos opcionales. Con teclado visible deben caber el importe y la acción principal. En escritorio probar una vista previa del comprobante.
- **204 · Repetir con precisión.** En la muestra se ofrecían $25 y al repetir se estimaron $24.82. Se copian los 31,985 sats y se vuelve a hoy. Nombrar los atajos por lo que conservan, proteger una fecha ya elegida y diferenciar «Usar estos sats» de «Usar estos dólares». Comprobar precios ausentes, decimales y edición retroactiva.
- **205 · Borradores por operación.** Al pasar de Compra a Traslado se conservaron 31,985 sats. Aislar los borradores y ofrecer reutilizar el importe explícitamente. Mostrar origen → destino y comisión en un traslado. Revisar el resumen justo antes de guardar y probar duplicados, saldo insuficiente, volver atrás y recuperación sin conexión.
