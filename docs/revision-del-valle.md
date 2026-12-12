# Revisión del valle · 12 de diciembre de 2026

[Segunda expedición](segunda-expedicion.md) · [Entrega de la primera](https://github.com/Daf3r/dca-bitcoin/pull/154)

## Leer la subida de un vistazo

El paisaje, el anillo y el mapa responden a preguntas distintas. El anillo mide la distancia entre dos hitos. El mapa divide el saldo por la meta elegida. En la montaña el sendero usa una escala logarítmica y cambia de cumbre al alcanzar una potencia de diez. La posición vertical del oso por sí sola puede dar la impresión de haber perdido altura al llegar a una bandera.

Para leer el progreso dejo el objetivo y lo que falta junto al anillo. Al desplegar el ritmo se pueden comparar el tramo en naranja y el total en verde, con sus dos cifras de partida. Si ambos empiezan en cero se muestra una sola barra. Conviene probar cuatro puntos de un libro ficticio.

| Saldo en sats | Etapa entre hitos | Anillo | Total hacia el siguiente hito | Qué observar |
| ---: | --- | ---: | ---: | --- |
| 99,999 | 0 a 100,000 | 99% | 99% | Todavía falta 1 sat. |
| 100,000 | 100,000 a 250,000 | 0% | 40% | El mapa cambia de escala. El siguiente objetivo ya está activo. |
| 532,702 | 500,000 a 750,000 | 13% | 71% | El anillo solo cuenta los últimos 32,702 sats. |
| 1,211,769 | 1,000,000 a 1,250,000 | 84% | 96% | El oso con mochila está en la primera de seis etapas. |

### Siguientes mejoras propuestas

- **111 · Primeros pasos.** Bajo 10,000 sats la ladera todavía no muestra el avance. Probar un sendero corto junto al refugio que se llene con las primeras compras. Ensayar con 0, 1, 9,999 y 10,000 sats y con una venta hasta cero. Dejar el trazo final fijo al reducir el movimiento.
- **112 · La cumbre que se abre.** Al cruzar 100,000 o un millón, mantener la bandera conquistada en el encuadre mientras se descubre la nueva cima. Al saltar varios hitos, hacer un solo cambio de escala. Una corrección del libro o una venta deben colocar al oso directamente en el saldo reconstruido.
- **113 · Lectura rápida.** Comparar en el teléfono el recorrido de una lectora con el de quien anota. Medir cuántos toques toma localizar el último movimiento y su comprobante, volver al mismo mes del anuario y comparar una meta sin perder el punto de lectura. Conservar siempre visibles las unidades, las advertencias, los costes y el modo de solo lectura.

## Orden de trabajo de los campamentos aprobados

| Campamentos | Hallazgo | Próxima comprobación |
| --- | --- | --- |
| 93 | Un SVG vacío de la laguna ocupaba un rectángulo de 300 × 150 antes de colocarse en la orilla. Los rodillos dibujaban treinta filas por dígito incluso con movimiento reducido. La entrega corrige ambos y evita preparar tarjetas vacías mientras carga el saldo. | Aislar la descarga de módulos, el precio, la cuenta, el primer saldo y la montaña. Alternar referencia y candidato sin otras pruebas en paralelo. |
| 94–98 | En el teléfono la cara del oso ocupa muy pocos píxeles. Las reservas de toque del pueblo, la fauna y la laguna se acercan al girar el dispositivo. | Probar primero las siluetas a tamaño real sobre hielo, roca y tejado. Animar la transferencia de peso antes de añadir accesorios. Mantener cada zona táctil en 48 px o más. Revisar lluvia, canícula, fiestas, amanecer y madrugada. |
| 99–102 | La familia necesita distinguir saldo actual, máxima altura y primera llegada. Los tres pueden ser distintos después de una venta. | Enlazar desde cada medalla a su fecha y desde la fecha a su mes. Una meta privada debe seguir ausente de las vistas compartidas. Probar un año sin actividad y otro con entradas, salidas, firmas y cartas selladas. |
| 103–104 | En la sala manda la distancia de lectura. En el teléfono importan el pulgar y la posición del foco sobre la barra. | Probar un mando físico, volver desde el álbum, restaurar el foco del botón y cubrir el saldo al recibir una visita. Verificar móvil a 320 px, texto grande, teclado, alto contraste y movimiento reducido. |
| 105–107 | Una gráfica se entiende mejor si el cambio de periodo conserva la referencia seleccionada. Las pistas del valle compiten por el mismo espacio que las cifras. | Conservar el día seleccionado al cambiar de escala. Priorizar un solo encuentro a la vez. Verificar que el resumen alternativo da las mismas cifras y que las animaciones ocultas se detienen. |

Los números 111–113 son propuestas para revisar después de los quince campamentos. Las pruebas de navegador usan cuentas ficticias. Quedan por medir la batería, la fluidez con aceleración real y el comportamiento en Safari y televisores físicos.

## Qué se puede usar durante la apertura

La entrega del PR 154 permite ver y ocultar el saldo antes de que terminen de llegar las vistas del libro. En esta fase, la cubierta se puede abrir y cerrar, el rol determina el rótulo y la barra espera a tener controles funcionales. El primer plano de la cordillera usa la misma luz que el valle terminado. El detalle de implementación y la comparación con la apertura anterior están en [la medición del 88](campamentos/88-rendimiento-del-valle.md#apertura-del-libro--12-de-diciembre).

### Punto de partida del campamento 93

Medición de `9907036` en tres contextos nuevos de Chromium móvil emulado con el escenario de prueba de 52 compras, 390 × 844, densidad 3, SVG y todos los efectos. Cifras en milisegundos desde la navegación en localhost, con el mismo servidor temporal. La primera visita también incluye el calentamiento de la caché del servidor. Esta serie incorpora observación adicional de las mutaciones y del tráfico, distinta de la prueba de resistencia.

| Hito observado | Visita 1 | Visita 2 | Visita 3 |
| --- | ---: | ---: | ---: |
| Recibidos los estilos iniciales | 303 | 98 | 120 |
| Recibidas cuenta, precio y compras | 1,068 | 427 | 457 |
| Cifra real en el documento | 1,119 | 497 | 528 |
| Arranque de las demás vistas | 1,183 | 528 | 551 |
| Recibidos los estilos completos | 1,399 | 588 | 614 |
| Barra disponible | 1,782 | 1,133 | 1,054 |
| Primer marcador en el sendero | 2,060 | 1,486 | 1,351 |
| Tarjetas del resumen | 2,132 | 1,575 | 1,424 |

Un observador registró la primera cifra en `#s-sats`, la activación de `#principal`, la presencia de `#m-yo` y la ocultación de `#sk-cards`. Los tiempos de respuesta se obtuvieron de Resource Timing. Son hitos del documento, previos al final de las animaciones. Tras cargar, se activó Gráficos y después Historia. Hasta el segundo fotograma tras el clic transcurrieron 47, 63 y 49 ms en Gráficos y 102, 89 y 80 ms en Historia. La vista pedida tenía visible el selector de gráfico o el acceso al anuario.

En el 93 conviene empezar por el intervalo entre el saldo y los controles. Separar en la traza de rendimiento las descargas, la evaluación de módulos y el primer cálculo de tamaños. Revisar qué partes de Historia, el Observatorio y el editor de movimientos pueden esperar a su primera apertura. Repetir luego la medición de las dos pestañas con el mismo libro, con 1,000 compras y con el modo Todo junto. Una reducción en la apertura pierde valor si traslada la espera al primer toque.

Mantener como casos de prueba una cuenta de lectura que vuelve al dispositivo, una conexión con la segunda hoja detenida y la barra de administración en 320 px con letra muy grande. Conservar el chequeo de 36 paradas, dos cuentas, la pausa de la cubierta y la recuperación de la escena. Falta el contraste con Safari en dispositivo físico.
