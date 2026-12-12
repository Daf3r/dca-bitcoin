# Tercera expedición · Del sendero al libro

Rama `rediseno/tercera-expedicion` a partir de la segunda expedición. El [PR 155](https://github.com/Daf3r/dca-bitcoin/pull/155) se fusionó el 12 de diciembre de 2026. El árbol de `10fb8f9` coincide con el de partida, `2e741b2`. Los cambios posteriores de las pestañas siguen en esta rama.

Se cerraron los **ocho campamentos del lote y cinco adicionales** (124, 129, 130, 132 y 133). Quedan **16 propuestas** con sus pruebas de cierre. El [informe del recorrido](tercera-revision.md) contiene las mediciones y el orden recomendado.

## Lote de ocho campamentos

| N.º | Objetivo | Cómo comprobarlo |
| --- | --- | --- |
| 120 | Menos trabajo durante la subida inicial | Conservar la silueta, las pausas, la familia, las huellas, el giro del teléfono y la película. Medir la primera interacción. |
| 113 | Lectura rápida desde Resumen | Una activación para cada destino. Probar ambos perfiles, el foco al volver y la última página leída. |
| 121 | Leer el gráfico de precio de un vistazo | Separar precio, variación y compras. Respetar el rango, la leyenda y los puntos al cambiar de escala. |
| 122 | Llegar a un mes de Movimientos | Saltar a meses con actividad sin teclear fechas. Combinar búsquedas y conservar la paginación. |
| 123 | Portada y navegación de Historia | Dar sitio a la ilustración y a las acciones del álbum, incluida la lectura con texto grande. |
| 108 | Dos años en el mismo bosque | Comparar meses con una escala común y una alternativa de texto. Admitir años sin compras y una vista sin importes. |
| 118 | Primera visita a las pestañas | Medir, evitar trabajo duplicado y verificar la vigencia de los datos. |
| 114 | Portafolio reproducible | Capturar cinco pantallas reales con datos sintéticos, sin red externa ni metadatos que identifiquen a nadie. |

## Cierres

**120** se adelantó al [PR 155](https://github.com/Daf3r/dca-bitcoin/pull/155) en `b58b32f`. [Detalle de la corrección](segunda-revision.md#seguimiento-del-pr-155). En [GitHub Actions](https://github.com/Daf3r/dca-bitcoin/actions/runs/49010555429), Lighthouse móvil registró 78, 78 y 75 en el libro y 95 en la entrada. Accesibilidad y buenas prácticas en 100. En el entorno local de dos CPU, el libro registró 65. Son mediciones de laboratorio distintas.

**113**. Desde la tarjeta de próxima etapa, tanto la persona que anota como quien solo lee pasa de dos activaciones a una para abrir el comprobante más reciente o el anuario. Metas conserva el acceso directo. Se cuenta desde Resumen en modo pestañas, sin contar desplazamiento ni el cierre. La última compra, venta o traslado se elige con el mismo criterio que en Movimientos, independientemente del filtro de la lista. Un traslado no lleva signo. La fecha del anuario respeta la marca de lectura en memoria. `node tests/tercera_pasos.mjs` comprueba los tres recorridos con teclado, la vuelta del foco y la ausencia de edición para el lector. `node tests/test_lib.mjs` incluye empates y libros vacíos.

**121**. El gráfico separa en tres columnas el último precio, la variación del periodo y la cantidad de compras. Las líneas de costo y máximo se identifican encima del trazado con sus tramas. Si no caben, tienen renglones distintos. La voz completa se conserva en el texto accesible. `node tests/tercera_precio.mjs` prueba los cuatro rangos, escala logarítmica, selección de un punto con flechas y separación real de las etiquetas en 320, 390 y 1440 px. Incluye el libro de mil compras. También pasaron las 27 comprobaciones del campamento 64. En el barrido de 320 px se detectaron fragmentos de la frase accesible que quedaban fuera de la caja visual. Ahora es texto corrido. La cabecera fija respeta las áreas táctiles de 48 a 56 px y, con letra grande en un teléfono estrecho, los cuatro tipos de gráfico comparten dos filas junto al telescopio.

**122**. El selector de Movimientos se llena con los meses en los que hay actividad. Se conecta a las fechas inclusivas del filtro habitual y respeta tipo, orden, texto y etiqueta. Las viñetas indican la estación del calendario sin codificar rendimiento ni identidad. En `node tests/tercera_meses.mjs` la primera fila quedó a 171 px del título en 320, 173 px en 390 y 167 px en 1440. Se comprobó buscar sin coincidencias, limpiar y volver a la primera fila.

**123**. La postal y el año abren Historia. Las cifras generales quedan después del álbum. El retrato de «Elegir oso» sigue al cronista y al pañuelo guardados. `node tests/tercera_pasos.mjs` comprueba el cambio con ambos perfiles. Las 54 comprobaciones de «campamento 84» pasaron al repetirlo aislado. En la primera ejecución, con varios navegadores en paralelo, aparecieron los doce meses de la muestra durante la prueba de los tres pinos. Coincidió con el refresco del libro al minuto.

**108**. En Historia, abrir el bosque y elegir «Comparar años». Se necesita un álbum con al menos dos años. Cada pino corresponde a un mes con compras, con la misma escala para ambos años. La construcción conserva la última fase alcanzada hacia la cumbre actual del libro. No consulta las metas personales. La tabla distingue los meses por venir de los meses sin compras. «Sin cifras» oculta las fechas, los importes y el fondo del libro. Las siluetas siguen reflejando actividad relativa, por lo que esta opción no sustituye al modo discreto. El separador, los tres botones y la tabla dan tres formas de leerlo. `node tests/tercera_bosques.mjs` verifica el teclado, la limpieza al cerrar y nueve estados con axe.

**118**. Por cada serie se convierte una vez cada fecha de cierre a milisegundos UTC. Se agrupan las compras antes de buscar su posición en el gráfico. Si no hay datos suficientes se retiran la lectura y el anuncio anteriores. Movimientos conserva el orden por fecha que ya recibe, cuenta el último mes visible completo y localiza las filas que se van a animar en una pasada. El último comprobante se actualiza con el libro, fuera del bucle de búsqueda.

La referencia es `3560240`. En Node 24, para 2,200 precios diarios, la mediana del cálculo de caídas pasó de 4.946 a 0.430 ms. Agrupar los meses necesarios para mostrar ocho filas de mil pasó de 0.162 a 0.003 ms. Son 21 tandas alternadas de 20 repeticiones después de calentar. La prueba exige coincidencia de resultados.

En Chromium a 390 × 844 se alternaron diez contextos por versión con mil compras y efectos activados. Medianas en ms desde el clic hasta el segundo `requestAnimationFrame`, como aproximación a la primera pintura. La variabilidad entre tandas impide afirmar una mejora global de la navegación.

| Pestaña | Primera, antes | Primera, después | Segunda, antes | Segunda, después |
| --- | ---: | ---: | ---: | ---: |
| Gráficos | 127.5 | 131.5 | 46.5 | 44.5 |
| Movimientos | 61.5 | 56.5 | 37.5 | 43 |

```sh
export REFERENCIA="$(mktemp -d)"
git archive 3560240 app tests/servidor_prueba.py | tar -xf - -C "$REFERENCIA"
node tests/tercera_ritmo.mjs --calculos
VUELTAS=10 node tests/tercera_ritmo.mjs
```

**114**. Desde la raíz, con las dependencias de prueba, Chromium de Playwright y el entorno de Python activo, ejecutar `CAPTURAS=/tmp/libro-dca node tests/portafolio.mjs`. Añadir `--pestanas` para incluir la tarjeta de Resumen, Gráficos, Historia, Movimientos y el comparador. El escenario `portafolio` fija la fecha del libro en el 12 de diciembre de 2026, crea 52 compras y dos perfiles ficticios, simula los precios y restringe el navegador al servidor temporal. La herramienta está fuera de la imagen de producción.

Las cinco vistas iniciales son el panel diurno de escritorio, el resumen móvil de noche, el mapa, el Observatorio y el anuario. El Observatorio se captura en un formato apaisado de 1400 × 960 para ver la gráfica y la tabla a la vez. El resto sigue [las dimensiones previstas](segunda-expedicion.md#referencia-de-captura-para-el-114). Se valida el saldo entre portada y anuario, la ausencia de avisos, identificadores y metadatos de texto o EXIF, el desbordamiento horizontal y las dimensiones en píxeles. Son capturas del navegador con efectos activos. La posición de los animales y las partículas puede cambiar entre sesiones. En un ensayo bajo carga, el escritorio mostró el camino sin la roca. La portada usa SVG con los efectos activos. Antes de guardar el PNG diurno se comprueban la zona central del macizo y el contraste del río y los pinos en la ladera derecha. Si la ladera no aparece, descarta el fotograma y repite hasta dos veces. Se puede repetir una sola vista indicando, por ejemplo, `VISTA=01`.

**124 · El álbum al refrescar.** El escenario de los tres pinos de `tests/test_ui.mjs` devuelve las mismas compras y cápsulas sintéticas en memoria y en las lecturas del servidor. La prueba fuerza `actualizarSuave()`, cambia el año, comprueba el bosque, retira ambas respuestas de prueba y vuelve a cargar el libro largo. Las 56 comprobaciones del bloque «campamento 84» pasaron incluso al cruzar el minuto del refresco. En la app se cancela la transición anterior al salir de la postal y se procesa la última notificación de visibilidad. Al hojear con la postal a la vista se conserva la animación.

**129 · Medición en el aparato.** Ampliación del lote a partir de la revisión en teléfono y PC. En «Estado del sistema» abrir «Medir este aparato». La pantalla final compara los fps con la montaña visible, los del recorrido y el peor medio segundo. Las tres barras parten de cero y se dibujan tras terminar. El límite superior es el mayor valor entre los fps que se muestran y la frecuencia de referencia. Si no hay suficientes intervalos de la montaña se omite esa fila. Se indica el motor al comenzar el desplazamiento y se explica el veredicto al abrir el detalle. El servidor conserva el mismo formato de registro. No se envía el motor.

Para comparar con otra versión conviene usar el mismo aparato, modo de energía, ventana, nivel de efectos y orientación. Dejar tres segundos de cuenta atrás y siete de recorrido automático, sin tocar la pantalla. Repetir tres veces y guardar la mediana y el intervalo. Anotar si fue la primera carga o una repetición. Los Hz en reposo se estiman a partir de la mediana de los intervalos del navegador. Si faltan muestras, el panel avisa que usa la referencia de 60 Hz. La cifra principal se obtiene con el menor promedio entre montaña y recorrido y se mantienen los umbrales del libro. El ritmo de la capa acelerada de WebGL, limitado a 30 actualizaciones por segundo, es independiente de los cuadros que recibe el desplazamiento de la página. Lighthouse mide la carga inicial en un entorno simulado.

`node tests/tercera_medidas.mjs` realiza el recorrido en una base temporal, coteja los valores con la petición existente, verifica que el motor se quede en la pantalla y revisa el panel con axe. `node tests/test_lib.mjs` incluye una serie regular de 232 fps. No es una medición de hardware.

**130 · Recorrido por el libro y modo TV.** Se revisaron las cuatro pestañas, los diálogos más usados, los controles de la lista y dos escenas de TV. La prueba de letra ampliada comprueba que los tipos de gráfico se oculten al cambiar de pestaña a 320 px. La primera lectura de la red en TV se pide al terminar de cargar el libro, manteniendo el descanso nocturno. Antes, bajo carga simultánea, el camino apareció a los 8.38 y 14.78 s. La comprobación del camino conserva la espera inicial y comprueba que llegaron los nodos del trazado. Véanse el [recorrido y sus límites](tercera-revision.md) para repetirlo.

**132 · Una sola capa de desenfoque en Anotar.** El fondo conserva su desenfoque de 5 px y la hoja su opacidad del 94 %. Antes, otra regla calculaba un segundo desenfoque de 18 px bajo la hoja. Se mantiene el fondo difuminado en el modo normal y se respeta el modo ligero. La mediana de tres muestras de 1.5 s pasó de 20.6 a 30.3 fps con 430 × 873 y la hoja abierta en el mismo contexto de Chromium. Se conservan los gestos, la animación de entrada y los personajes. El comprobante conserva su filtro hasta comprobar su efecto en dispositivos reales.

**133 · La curva ampliada.** El margen negativo de la tarjeta se heredaba en el diálogo y ocultaba 6 px por lado. En 430 px, el lienzo pasa de 442 a 402 px y respeta los márgenes de 14 px. El fondo opaco ya cubre la pantalla. Se omite el desenfoque que quedaba debajo y se comprueban las dos dimensiones antes de repetir el dibujo al redimensionar. Se repinta siempre si cambian los datos o el rango. En 320 con letra grande se mantiene el segundo cálculo cuando el texto cambia de altura. Se probaron también 390, 430, 844 horizontal y 1440 px.

## Continuidad

La [cuarta expedición](cuarta-expedicion.md) recoge el estado de estas propuestas, la galería de Historia y las comprobaciones en equipos físicos.

## Pendientes fuera del lote

Se mantienen [las propuestas originales](segunda-expedicion.md) de narración del valle (109), postales de estación (110), primeros pasos del sendero (111), transición entre cumbres (112), segundo toque (115), escrituras interrumpidas (116), dispositivos físicos (117) y mantenimiento de la imagen (119).

## Siguientes ideas

Estas ocho propuestas se suman a las ocho de la lista original. Conviene revisar primero la imagen del contenedor (119) y el aviso de coherencia de las billeteras (135).

| N.º | Trabajo | Prueba de cierre |
| --- | --- | --- |
| 125 | Verificar la composición de la sierra con un arranque lento | Alternar SVG, WebGL y pérdida de contexto durante la subida. Comprobar que la familia y el sendero coinciden al girar. |
| 126 | Abrir el detalle de un mes desde la comparación de bosques | Saltar a Movimientos con las fechas aplicadas y recuperar año, separación y posición al volver. |
| 127 | Ofrecer una postal de los dos bosques para compartir | Previsualizar localmente sin nombres, fechas, cartas ni importes. Comprobar el archivo y su descripción accesible sin publicar nada. |
| 128 | Desglosar la variación del arranque en Lighthouse | Contrastar en el mismo equipo las tareas largas, pintura del saldo, carga de fuentes y primera interacción sin cambiar los mínimos del CI. Con el 117, separar en una traza de escritorio con GPU la captura, la composición de la transición y la aparición del gráfico ampliado. |
| 131 | Separar la cadencia estimada en reposo de los tirones reales | Repetir a 60, 120 y 240 Hz y con ahorro de energía. Mostrar cuándo hay poca confianza y contrastar los intervalos de más de 50 ms con la referencia relativa. |
| 134 | Medir la actividad con libros de varios años | Empezar por Historia, seguida de la tabla. Usar el filtro de mes como referencia con 52, 1,000 y 5,000 compras. Distinguir primera visita y regreso, tiempo de cálculo y pintura. Probar edición, borrado y cambio de perfil antes de reutilizar resultados. |
| 135 | Anticipar traslados incoherentes al editar el total | Reproducir con la semilla 20261107 el caso de `tests/test_aleatorio.py`. Conectar el chequeo del campamento 8 a la vista previa, nombrar fecha y billetera afectadas y verificar que cancelar no escriba nada. Acordar la regla de guardado antes de cambiarla. |
| 136 | Revisar el regreso al libro instalado | Medir arranque en frío, reapertura y vuelta después de bloquear el teléfono. Comparar modo instalado y pestaña del mismo navegador. Verificar el foco, la hora local, el saldo actualizado, la privacidad y que no se dupliquen relojes ni animaciones. |
