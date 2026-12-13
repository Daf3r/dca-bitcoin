# Décima expedición · El valle para llevar

La base es la novena expedición integrada en el PR 160. El 13 de diciembre se confirmó su uso y prueba en producción. Su [seguimiento en equipos](pruebas-aparatos.md) queda separado de este lote. Los campamentos 117, 145, 149, 151 y 152 requieren sus propios resultados para atribuirles medidas de fluidez, escucha, GPU o memoria.

## Recorrido

| Campamento | Estado | Entrega y comprobación |
| --- | --- | --- |
| 193 · Láminas de bolsillo | En curso | Fondos en formato de teléfono y escritorio con composición propia y sin datos del libro. |
| 194 · Cuaderno del naturalista | En curso | Conservar la primera visita, la hora y la estación del valle solo en este aparato. |
| 195 · El mando desde el sofá | En curso | Alto contraste y foco visible en la sala y la proyección con teclado, mando y movimiento reducido. |
| 196 · Cartas de luz | En curso | Reunir las seis vistas del Paseo y guardar el arte sin mandos ni metadatos personales. |
| 197 · Mapa de pausas | En curso | Separar entrada, salida y tramos del valle en el diagnóstico. Comprobar el coste sin tocar el uso cotidiano. |
| 198 · Primera vista | En curso | Medir el saludo, la altura y los rótulos del valle. Exigir que se conserven el primer toque, el giro y la letra grande. |
| 199 · Pulso de la red | Implementado | Dar prioridad al bloque, las comisiones y la cola. Consultar emisión e hitos sin desplazar una fila lateral. |
| 200 · Gráficos | Implementado | Aclarar el periodo, contrastar la línea y hacer legibles los importes mensuales de cada año. |

## Criterios

Validar con libros ficticios en edición y lectura. Respetar modo discreto, efectos, reducción de movimiento y orden del foco. Separar siempre los resultados del navegador de las mediciones físicas. No adjuntar libros ni trazas privadas.

## 199 y 200 · Gráficos

La tarjeta conserva los datos del nodo sin recomendar cuándo operar. El campanario con el farolero se prepara al visitar Gráficos. Emisión y fechas empiezan cerradas por debajo de 720 px. Al abrirlas se pueden leer todos los hitos verticalmente en el teléfono. Los datos nuevos respetan la elección. La curva de precio conserva su gradiente con mayor contraste en las bajadas. Cada año se puede desplegar con teclado o toque para consultar importes en dólares.

Prueba con datos ficticios mediante `node tests/decima_graficos.mjs`. Cubre 320 px con letra grande, 390, 760 y 1280 px, lectura y edición, cuatro rangos, los doce meses y los dos temas.
