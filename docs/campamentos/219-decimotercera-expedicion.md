# Decimotercera expedición

La expedición retoma tres propuestas de [Pulso del valle](../pulso-del-valle.md) y cuatro de la [duodécima](../duodecima-expedicion.md). Las pruebas locales usan cuentas y compras de ejemplo. El recorrido continúa en [los campamentos 226 a 230](226-estacion-y-calendario.md).

| Campamento | Alcance | Estado |
| --- | --- | --- |
| 219 | Primera visita a Gráficos, incluidos los accesos desde el saldo | Medición local en Chromium. Falta comparar en teléfono real. |
| 220 | Billetes del viaducto en Pulso de la red | Probado con teclado y emulación de puntero táctil. Quedan el mando y la lectura en voz alta en equipo real. |
| 221 | Vuelta desde Costo, Racha y Compras | Probado con pestañas, vista continua y cambio de ancho. |
| 222 | El tren de la sierra y la estación de la plaza | Probado en SVG y en WebGL por software |
| 223 | La estrella del mirador y la constelación del libro | Probado en seis tamaños y en dos tamaños de libro |
| 224 | Apoyos en la nieve con geometría idéntica | 196 comparaciones y comprobación en Chromium al rotar |
| 225 | Consulta después de una anotación sin respuesta | Consulta por cuenta y prueba de desconexión en cuatro pantallas |

## 219 · Primer dibujo de Gráficos

En la revisión de partida, el atajo abría Gráficos con la curva anterior y solo entonces pedía Costo. Si era la primera visita, por lo general pagaba el dibujo de Precio. Ahora selecciona la curva antes de abrir la pestaña. El botón de vuelta sale de Gráficos antes de invalidar la vista temporal. El recorrido automático comprueba que el SVG de Precio no se haya creado en ninguno de los dos pasos. En «Todo junto» se conservan las curvas de apoyo.

El diagnóstico instrumenta el código servido al navegador de prueba. Los tiempos de cada función incluyen a las que llama, por lo que no se deben sumar. La curva, las marcas y el maquinista se observan en cuadros de animación a partir del segundo tras la pulsación. Se retrasa 600 ms solo el módulo de ilustración en la variante lenta, con los datos del nodo ya disponibles. Es una medición de disponibilidad del contenido en el navegador local. La pantalla, el equipo, la batería y la latencia del nodo real se comprueban aparte.

Al detectar un gráfico pendiente se usa su primera medición de ancho. Se evita volver a leer los cuatro anchos en el mismo cambio de pestaña. Al regresar con el gráfico ya preparado se verifica la curva que se va a ver. Los observadores de tamaño siguen activos al girar.

Medianas de tres aperturas por caso en Chromium sin GPU física, con animaciones, libro ficticio de un año y contextos nuevos. Tiempos en milisegundos de la primera serie en `848b893` y de la repetición tras ambos cambios de dibujo.

| Escenario | Curva antes | Curva después | Marcas después | Ilustración después | Calendario | Puente |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 390 px | 146,6 | 214,5 | 214,5 | 261,8 | 1,0 | 3,3 |
| 390 px con demora | 155,0 | 190,6 | 190,6 | 1036,2 | 0,9 | 3,6 |
| 1440 px | 340,4 | 428,6 | 428,7 | 428,7 | 1,8 | 4,6 |
| 1440 px con demora | 295,2 | 344,3 | 344,3 | 824,4 | 1,1 | 2,8 |
| 1440 px desde Costo | 306,3 | 400,7 | 400,8 | 400,8 | 1,1 | 1,4 |

En Costo la llamada de cambio de pestaña bajó de 85,1 a 59,3 ms. Precio pasó de 50,6 a 0 ms. El coste de calcular el ancho inicial pasó a Costo, que subió de 9,9 a 49,9 ms. El ahorro comprobable es un gráfico y una ronda de mediciones. Los tiempos hasta los cuadros subieron en esta serie y variaron mucho entre ejecuciones. En la pasada intermedia la curva tardó 107,8 ms a 390 px y 295,2 ms al entrar por Costo. Por eso queda abierta la comparación física de tiempos. En la prueba con demora la interfaz muestra las marcas sin depender de la descarga del tren.

### Repetición alternada

Se alternó el orden de las dos revisiones cuatro veces por escenario, con 40 aperturas de contextos nuevos en total. Se usó `CONTROL` para la copia de `848b893` y `CANDIDATA` para la de `fe8bcc3`. Cada carpeta contiene su propia aplicación y servidor de prueba. Se mantuvieron las animaciones. Las medianas siguientes son milisegundos del navegador de prueba, no velocidades de un teléfono.

| Escenario | Curva antes | Curva después | Cambio de pestaña antes | Cambio de pestaña después |
| --- | ---: | ---: | ---: | ---: |
| 390 px | 123,5 | 101,8 | 79,0 | 65,9 |
| 390 px con demora | 132,6 | 129,0 | 101,2 | 102,0 |
| 1440 px | 452,8 | 334,8 | 110,4 | 94,6 |
| 1440 px con demora | 322,1 | 319,0 | 94,0 | 105,6 |
| 1440 px desde Costo | 356,0 | 365,3 | 106,3 | 59,1 |

La llamada de Precio desde Costo vuelve a pasar de 64,1 a 0 ms. El primer cuadro no gana siempre. Con demora de la ilustración a 390 px las marcas estuvieron disponibles a los 129 ms y el tren a los 746 ms. Para repetir con dos directorios de código, definir `CONTROL` y `CANDIDATA` y ejecutar `RONDAS=4 MUESTRAS=1 node tests/diagnostico_graficos.mjs`.

## 220 · El billete de cada vagón

El puente sigue ocupando una hora. Al desplegarlo aparece el billete con su sello, fecha local, segundo, altura y posición en el conjunto. La flecha menta apunta al segundo y el borde ilumina el vagón. Dos bloques muy próximos pueden viajar juntos. Cuando la hora que puso quien minó supera el reloj del servidor, la muesca se queda en el extremo derecho y el billete dice «Hora adelantada». No se corrige la fecha del bloque.

- La respuesta de `GET /api/red` conserva `hora` y añade `alturas_hora`. La posición en la lista nunca sirve para calcular una altura. Una versión anterior del servidor sigue dando horas válidas.
- La primera apertura prepara los botones. Si falla el módulo artístico, la regla también se puede recorrer. Tab entra una sola vez. Las flechas laterales recorren las horas, las verticales cambian de fila e Inicio y Fin llevan a los extremos. Escape o Atrás desde la lista vuelven al puente.
- El foco y la selección siguen la altura aunque llegue otro bloque. Si sale del intervalo se toma la primera marca disponible. Al vaciarse la lista el foco vuelve a la cabecera. Cada botón tiene su propia lectura y el refresco periódico carece de anuncios automáticos.

## 221 · Volver al saldo

Los accesos de escritorio abren Costo promedio, Constancia y Movimientos filtrado por Compras. «Volver al saldo» restaura la pestaña, la posición, el control y la vista anterior. Las preferencias que se cambien expresamente se respetan. Una semana de Constancia permite ir a sus compras, volver a la semana y después al saldo. Si al girar ya no cabe el acceso, recibe el foco la cifra. La barra fija y la cabecera compacta tienen espacio reservado sobre el regreso. Si el desplazamiento anterior termina entre el salto y el siguiente cuadro, la app comprueba una vez que «Volver al saldo» permanezca visible. Solo corrige la posición si el mismo destino conserva el foco. La prueba a 1100 px reproduce una desviación de 204 px observada en Chromium.

La ida y el regreso comprueban una vez en el siguiente fotograma si queda un movimiento pendiente de la pestaña anterior. El regreso conserva también una posición intermedia. La prueba de lectura parte de 83 px y simula un último salto de 204 px al entrar y al salir. Se comprueban el foco, el ancho y la distancia después del regreso.

### Contraste al cambiar de opción

La auditoría de la hoja encontró un fallo en «Entre mis wallets» en tema claro. A los 60 ms de una transición de 200 ms, el texto y el fondo llegaban a tener un contraste de 1.22:1. Al cambiar de compra a traslado en el tema oscuro se midió 1.05:1.

La tinta y el fondo de cada selector ahora cambian en el mismo cuadro. La pulsación hunde la tecla un píxel y la sombra recupera el relieve al soltarla. También se aplica a las fechas, las fichas de wallet y los periodos de Gráficos. Con movimiento reducido se conserva la respuesta inmediata.

La prueba de la hoja congela cada transición al 30 % y pasa axe sobre el tipo de operación, el sentido del traslado y el día. Así comprueba el instante en que se perdía el contraste. Con los colores corregidos, el mínimo medido para los botones de dirección fue 6.85:1 en tema claro a 1,440 px y 8.10:1 en oscuro a 390 px.

## 222 · Una vía hasta la plaza

- Si hay servicio, abrir la plaza toma el avance del convoy de la sierra. El viaje incorpora hasta 360 ms de espera según lo que quedaba del cruce. En la sierra se ocultan el tren y su vapor. Los bloques que llegan durante la parada no lanzan otro tren.
- El andén tiene reloj con la hora del valle, señal articulada, luz y una pequeña marquesina. Las bielas giran al frenar. La familia deja a la vista al maquinista, incluso bajo el alero. La audioguía cuenta la carga y el saludo cuando se pulsa «Escuchar».
- Pasar a otra calle y volver en seguida retoma el mismo saludo. Al cerrar la plaza el tren queda en el túnel y el siguiente bloque puede adelantar su salida. Se reutilizan el reloj del cielo y el ciclo de dibujo de la sierra. El cambio de minuto no reconstruye la estación.
- Con efectos esenciales o sin ellos, el tren está parado. Recuperar todos los efectos no repite una llegada ya vista. Se conservan los horarios del pan, el refugio cuando llueve y las noches de silencio.

La comprobación cubre seis anchos de 320 a 2560 px en SVG y una pasada local con Pixi en Chromium y SwiftShader. La última inspecciona el estado del tren y del humo del lienzo. No mide la velocidad de una GPU física.

## 223 · La estrella del mirador

Al anochecer, junto a la cámara de Constancia se enciende una estrella de 48 px. Abre la constelación con la última compra de la semana elegida. Si son varias el mismo día se respeta el orden del libro. A partir de 601 compras las estrellas representan semanas. En una semana sin compras el nombre del botón indica que abre la última compra del libro. El mapa destaca la estrella y su cabecera indica la fecha o el intervalo.

«Volver a Constancia» recupera la semana, la posición y la estrella. Si ya amaneció, el foco vuelve al control de semanas. También se puede ir a los movimientos de la estrella, volver al dibujo, regresar a Constancia y desde ahí volver al saldo. «Todo junto» muestra Historia cuando se pide. La obra recordada se mantiene salvo que se elija otra.

El lucero no responde en la cubierta discreta ni en televisión. Solo pulsa con todos los efectos y a la vista. La postal se sigue componiendo por separado, sin la fecha, las compras ni los controles. Se verificaron las seis descargas de día, ocaso y noche en sus dos formatos. La galería usa dos columnas también en pantallas bajas de 720 a 899 px para mantener a la vista la fecha y el mapa.

## 224 · Apoyos en la nieve

El oso grande está en el centro de búsqueda de todas las disposiciones. Para las tres zonas posibles, los dos extremos de su asiento deben estar en la cara iluminada. La regla nueva omite los puntos que incumplen esa condición antes de asignar la lista de candidatos y ordenarla. Para comprobar un punto calcula los cruces con cada fila una sola vez. Conserva el redondeo, el orden de los empates, la prueba completa de los tres apoyos y los límites de cabeza, salto, gorro, textos, sendero y banderas. No se conserva una posición entre dibujos.

La comparación usa las cuatro escenas capturadas en `tests/osos_geo.json`. Con las variantes de texto, relieve, escala, camino, aurora, gorro y grupo se comparan 196 resultados completos frente a la regla del 213. Las salidas coinciden en todos los campos, incluidos los casos sin sitio. En Chromium se comprueba además la geometría recibida por el dibujo al abrir, girar y volver en tres pantallas. Por ejemplo, con letra muy grande a 320 px se ordenaron 1429 candidatos de 5402.

Medianas locales con Node 24, 15 tandas de ocho búsquedas por versión y escena, alternando el orden después de cuatro tandas de calentamiento. Los tiempos son de la función aislada. La comprobación continua exige igualdad exacta y reducción de candidatos en los cuatro ejemplos, sin un umbral de tiempo dependiente de la máquina.

| Escena | Candidatos antes | Candidatos después | Antes, ms | Después, ms |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 6000 | 1365 | 8,004 | 3,236 |
| 320 × 568 | 2703 | 891 | 1,669 | 0,811 |
| 844 × 390 | 2508 | 501 | 3,735 | 1,438 |
| 1440 × 900 | 9936 | 2182 | 6,916 | 3,241 |

## 225 · La estafeta

Cuando se pierde la respuesta, «Comprobar envío» abre el recibo del movimiento original. El sello de la carta y el texto cambian según la respuesta. Funciona en la hoja abierta y al recuperar el borrador, incluso después de recargar. Una consulta hace una sola lectura, sin reenvío automático.

- **Confirmado** bloquea Guardar. El borrador se conserva por si hay correcciones posteriores. Para registrar otro movimiento se requiere marcar esa intención. La cifra editada aparece en el resumen inferior solo después de elegirlo.
- **Anulado** significa que se guardó y alguien lo anuló después.
- **Sin confirmar** puede indicar que la escritura todavía está en curso. Un recibo vencido, un borrador antiguo o una conexión caída permiten revisar Movimientos sin dar por fallido el envío.
- «Ver Movimientos» abre la lista, pide una actualización y coloca el foco en el título. Cambiar de ficha, cerrar o descartar invalida la respuesta en curso. En la misma hoja todavía se puede reintentar la petición idéntica con su clave original.

El cliente genera dos valores aleatorios independientes. La clave de reintento y el cuerpo de la solicitud solo viven en memoria. El borrador de esa cuenta conserva el código de consulta y su vencimiento hasta siete días. Editar el borrador no prolonga el recibo. Ni la URL, ni el texto del error ni el dibujo contienen los códigos. El servidor solo conoce la huella SHA-256 del código de lectura. La [migración 25](../operacion.md#modelo-de-datos) no reconstruye ni modifica los envíos de la 24.

La prueba de navegador corta la respuesta después de una escritura real en un libro temporal. Incluye una venta con letra grande, un traslado anulado, dos compras iguales en el mismo día, una consulta sin red y otra que responde cuando ya se cambió de ficha. En la API se comprueban dos autores, una cuenta lectora, concurrencia, vencimiento y restauración.

## Cómo comprobarlo

Desde la raíz del proyecto, con las dependencias de pruebas y Chromium instalados. `CAPTURAS` permite guardar las vistas del servidor de prueba en una carpeta local.

```sh
RONDAS=3 MUESTRAS=1 node tests/diagnostico_graficos.mjs
node tests/travesia_saltos.mjs
node tests/travesia_viaducto.mjs
node tests/undecima_hoja.mjs
node tests/travesia_estacion.mjs
PIXI=1 node tests/travesia_estacion.mjs
node tests/duodecima_plaza.mjs
node tests/travesia_estrella.mjs
node tests/travesia_confirmacion.mjs
node tests/cuarta_envios.mjs
node tests/undecima_confirmacion.mjs
node tests/duodecima_confirmacion.mjs
python tests/test_envios.py
node tests/undecima_constancia.mjs
node tests/duodecima_postal.mjs
NIEVE_MEDIR=1 node tests/travesia_nieve.mjs
node tests/diagnostico_duodecima.mjs
node tests/pulso_valle.mjs
node tests/pulso_resumen.mjs
node tests/test_lib.mjs
python tests/test_api.py
```

Los recorridos de los accesos, el puente, la plaza en SVG, la estrella y la confirmación del envío forman parte de las comprobaciones de cada PR. El diagnóstico se ejecuta aparte para no mezclar las mediciones con el trabajo de los demás procesos.
