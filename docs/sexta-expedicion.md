# Sexta expedición · De una fecha al lago

12 de diciembre de 2026 · **4 de 5 campamentos terminados en la rama `rediseno/sexta-expedicion`.** La [cuarta](cuarta-expedicion.md) suma 16 de 17 y la [quinta](quinta-expedicion.md), 7 de 8. El [PR 157](https://github.com/Daf3r/dca-bitcoin/pull/157) de la cuarta ya está integrado. Antes de la integración pasó los [doce trabajos](https://github.com/Daf3r/dca-bitcoin/actions/runs/49031903319). Las otras dos ramas incluyen cambios posteriores. Quedan tres comprobaciones de las treinta de esta etapa. El [protocolo de aparatos](pruebas-aparatos.md) reúne la vuelta de suspensión, el mando y la GPU (117), el ahorro de batería (145) y los lectores de pantalla (149). Las pruebas en Chromium usan libros de muestra desechables.

## En la aplicación

- **146 · Atril horizontal.** Al girar el móvil con la partitura ampliada, los años pasan a la cabecera. Se mantiene el selector original, la posición, el año y la nota. La altura del papel descuenta espacio para la letra grande y los márgenes de pantalla. En 667 × 375 y 873 × 430 se probaron las flechas y las acciones a 48 px o más, también con letra al 125 % y contraste alto. El giro de regreso devuelve los años al cuerpo de la obra. `tests/quinta_pauta.mjs` cubre selección, reproducción, regreso, foco y axe.
- **147 · Portada de Historia.** Antes se componían la partitura y los estratos completos para decidir si se podían mostrar. Ahora se cuentan las condiciones necesarias al recorrer los movimientos. La portada, la manta y el pasaporte comparten las semanas durante ese dibujo. No se conserva una copia entre libros. `tests/sexta_portada.mjs` compara las decisiones con las obras completas en 756 series, incluyendo años bisiestos, compras desordenadas, ventas, semanas y precios ausentes.
- **148 · Línea.** En «Cómo llegaste hasta aquí», cada fecha subrayada abre su recuerdo. La entrada ilustrada «Visitar el lago» se prepara al desplegar la sección. El selector ofrece una vez cada día visible, incluso si hay varios eventos esa fecha. Al entrar por una fecha se conserva el título del momento elegido. Escape devuelve el foco a esa fecha y mantiene el filtro. El recuento adicional solo se muestra al filtrar. `tests/sexta_fechas.mjs` cubre teclado, contraste, lectura y axe a 320, 430 y 1280 px.
- **149 · Lectura pendiente de comprobación real.** `tests/sexta_lector.mjs` comprueba los nombres de la tabla, sus ocho encabezados de columna, 600 de fila, una nota larga, edición cancelada, vuelta al botón y reapertura con permisos de edición y lectura. No se enviaron cambios. Falta escuchar la secuencia en VoiceOver y NVDA.
- **150 · Tabla.** Se repitió el ensayo de apertura y cierre diez veces sin otros bancos concurrentes. Las tablas mantuvieron sus encabezados y no quedaron filas en el documento al cerrar.

## Historia con 5.000 compras

Chromium, altura de 873 px, tres contextos nuevos por ancho y revisión en orden alterno. La referencia es la quinta en `4408213` y la optimización corresponde a `c82f117`. Se indica la mediana de cada serie, en milisegundos.

| Ancho | Elegir dibujos | Redibujar Historia | Abrir por primera vez |
| --- | ---: | ---: | ---: |
| 430 px | 8,6 → 0,4 | 54,6 → 38,5 | 218 → 181 |
| 1440 px | 9,6 → 0,4 | 56,5 → 40,8 | 378 → 355 |

La apertura se mide desde activar Historia hasta que aparece la portada y pasan dos ciclos de animación. Después se miden por separado once selecciones de dibujos y cinco redibujos síncronos por contexto. Los tres tiempos se solapan y no se suman. A 1440 px una apertura de la sexta tardó 488 ms, por encima de las tres de la quinta. La ganancia de cálculo fue más estable que la de presentación.

## Diez aperturas por tamaño con traza del navegador

Se amplió la comprobación del 147 para investigar el 151. Se compararon la quinta (`4408213`, con los mismos recursos de la app que `0e0d733`) y la sexta (`687f62c`). Son 60 aperturas de Historia, con orden alterno, un contexto nuevo por pasada, 5000 compras ficticias y el motor SVG. La quinta y la sexta se midieron en el mismo entorno de Chromium con composición por software, sin otras pruebas en paralelo. Las dos dimensiones de teléfono se emularon con entrada táctil.

Cada celda indica la mediana en ms de la quinta y la sexta. La instrumentación y la carga de esta sesión son distintas de las del ensayo inicial. Conviene comparar las dos revisiones dentro de la misma tabla.

| Pantalla | Clic | Estilos | Disposición | Pintura | Píxeles | Compositor | Apertura |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 430 × 873 | 226,8 → 166,1 | 63,9 → 52,7 | 76,1 → 72,6 | 8,6 → 6,9 | 180,3 → 141,3 | 44,9 → 38,1 | **460,4 → 364,3** |
| 873 × 430 | 170,0 → 136,4 | 48,2 → 51,0 | 53,7 → 58,0 | 5,8 → 5,2 | 94,9 → 99,1 | 41,3 → 34,8 | **321,7 → 287,4** |
| 1440 × 873 | 204,1 → 155,3 | 34,8 → 29,6 | 70,3 → 59,4 | 8,7 → 6,1 | 179,2 → 163,5 | 26,0 → 20,9 | **587,0 → 485,4** |

La sexta llegó antes en 8, 7 y 9 de los 10 pares, respectivamente. En horizontal subieron las medianas de estilos, disposición y dibujo de píxeles. Los máximos fueron 678,3 → 894,3 ms en vertical, 986,1 → 398,6 ms en horizontal y 727,3 → 1361,1 ms en escritorio. En ese último pico la actividad de rasterización ocupó 727,65 ms del intervalo y el clic tardó 406,4 ms. La muestra no permite atribuirlo a una causa única. Para aislarlo conviene repetir en una GPU real, manteniendo las siete vistas y la animación.

El clic mide la llamada síncrona y la apertura termina tras aparecer el SVG y pasar dos ciclos de animación. Para estilos, disposición y pintura se observan `UpdateLayoutTree`, `Layout` y `Paint` en el hilo principal. Píxeles y compositor corresponden a `RasterTask` y `MainFrame.Draw` en el proceso de la página. Dentro de cada columna se cuentan una sola vez los intervalos simultáneos. Las columnas se pueden solapar y no se suman. La presentación final en pantalla queda fuera de esta medición. El script solo guarda las cifras, sin exportar la traza.

## Tabla con 5.000 compras

Chromium a 1100 × 720. Cada sesión comienza en un contexto nuevo, abre y cierra tres veces, cambia el perfil en la aplicación de prueba y repite en lectura. Se cuenta hasta el segundo ciclo de animación. La memoria indicada es la mediana del espacio usado por los objetos de JavaScript en Chromium. La prueba de la quinta conserva la etiqueta `quinta` en el CSV porque se reutiliza esa implementación de la tabla (`025e06d`), aquí en la rama de la sexta.

| Operación | Casos | Mínimo | Mediana | Máximo | Memoria JS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Primera apertura | 10 | 416 ms | 496 ms | 589 ms | 10,68 MiB |
| Reapertura | 20 | 325 ms | 405 ms | 656 ms | 10,81 MiB |
| Primer cierre | 10 | 144 ms | 222 ms | 360 ms | 10,69 MiB |
| Cierres siguientes | 20 | 168 ms | 246 ms | 756 ms | 10,81 MiB |
| Cambio de perfil | 10 | 692 ms | 815 ms | 1184 ms | 15,96 MiB |
| Apertura en lectura | 10 | 337 ms | 506 ms | 1183 ms | 11,23 MiB |
| Cierre en lectura | 10 | 182 ms | 252 ms | 315 ms | 11,25 MiB |

No reapareció el pico de 2247 ms de la serie corta. Esta muestra no descarta que vuelva a ocurrir. Las filas se conservan en un fragmento reutilizable mientras sigan siendo válidas. El recuento de filas en el documento no mide la memoria del proceso ni de la GPU.

## Arranque del resumen

La [primera medición de Lighthouse en la quinta](https://github.com/Daf3r/dca-bitcoin/actions/runs/49032487909/job/150819625887) registró una mediana de 85. La [siguiente](https://github.com/Daf3r/dca-bitcoin/actions/runs/49034802847/job/150826993444) dio 69 con los mismos recursos de la aplicación. En [la primera pasada tras integrar la cuarta](https://github.com/Daf3r/dca-bitcoin/actions/runs/49034927609/job/150827390250) dio 68. Se mantiene el mínimo de 70. La variación entre ejecuciones afecta especialmente al bloqueo total del navegador.

En móvil, la primera barra de tiempo del aviso se crea sin medir su ancho y solo se fuerza su reinicio si ya había otra barra en curso. El índice lateral omite la medición de los gráficos si está oculto y se actualiza al pasar a «Todo junto» o cruzar los 1500 px. `tests/sexta_inicio.mjs` comprueba avisos consecutivos, el cambio de tamaño de pantalla, el índice y la navegación a Movimientos.

Para aislar estas dos modificaciones se compararon dos copias de `7a39e5a`, una sin cambios y otra con los ajustes de `avisar.js` e `indice.js`. Se alternaron seis contextos nuevos de Chromium por variante, 412 × 823 px, densidad 1,75 y el escenario `anio` de pruebas. Cuatro rondas por variante fueron el 12 de diciembre, con aviso de calendario, y dos el 3 de febrero, sin él. Las marcas se añadieron solo a las copias de medición.

| Mediana en ms | Referencia | Con los dos ajustes |
| --- | ---: | ---: |
| Trabajo síncrono de `pintarTarjetas` | 97,16 | 23,86 |
| Desde el final de `pintarTarjetas` hasta terminar `entradaTarjetas` | 27,05 | 54,14 |
| Desde que empiezan las tarjetas hasta dos ciclos de animación después de `entradaTarjetas` | 202,31 | 131,37 |
| Mismo intervalo con aviso de calendario | 263,48 | 134,49 |
| Mismo intervalo sin aviso de calendario | 126,74 | 122,65 |

Parte del trabajo pasó a la entrada animada de las tarjetas. En las seis pasadas modificadas, las marcas antes y después de `pintarDelDia` y `actualizarIndice` dejaron de encerrar recálculos de estilo y disposición en el teléfono simulado. Se conservaron las animaciones y los tiempos de la barra de aviso. Este ensayo abarca solo el montaje de las tarjetas. El tiempo hasta el saldo y la puntuación de Lighthouse se miden aparte.

## Qué falló durante la comprobación

- **Lighthouse.** Sin cambiar el código integrado, la [repetición en main](https://github.com/Daf3r/dca-bitcoin/actions/runs/49034927609/job/150834523046) dio una mediana de 83. En [la quinta](https://github.com/Daf3r/dca-bitcoin/actions/runs/49037047495/job/150834286224) dio 80. En [la sexta con la mejora de arranque](https://github.com/Daf3r/dca-bitcoin/actions/runs/49036061290/job/150831087082) dio 87, 91 y 81, con mediana de 87. Los tres trabajos dieron 100 en accesibilidad y buenas prácticas. La comparación local de las tarjetas permite aislar el cambio mejor que restar dos puntuaciones de máquinas distintas.
- **Estratos.** La prueba del 13C forzaba un clic sobre una capa estrecha y comprobaba que hubiera una seleccionada. Ahora espera a que la pieza reciba el puntero y confirma el mes exacto. En la repetición local pasaron las 42 comprobaciones del bloque.
- **Lago.** Al desconectar la red, el servidor podía estar rellenando todavía los precios del arranque. El segundo GET se lanzaba por temporizador tres segundos después. La prueba espera a que se reciba la respuesta completa antes de cortar la red. Se conservó la comprobación de cero consultas de precios durante la visita. Pasó con demora añadida de 1600 ms en la consulta de arranque a 320, 430 y 1280 px.
- **Contraste.** En la entrada de Historia, axe llegó a medir el título y el certificado mientras se fundían con el fondo. La prueba espera a que termine la transición, exige opacidad completa y aplica las mismas reglas de contraste. Conserva los efectos completos en móvil de 430 px y escritorio, y cubre 320 px en lectura con letra muy grande y contraste alto.
- **Montaña de entrada.** En [la prueba de altura](https://github.com/Daf3r/dca-bitcoin/actions/runs/49038771203/job/150839875348), la red terminó de cargar antes de que el navegador montara la escena. Se reprodujo el fallo en una copia local al retrasar 1450 ms la primera pausa entre planos. La prueba ahora espera al SVG principal visible, identificado por su papel de imagen, y exige que el cambio de altura deje el dibujo a dos píxeles o menos del tamaño de su caja. Con el mismo retraso pasaron las seis comprobaciones. La prueba de banderas también espera al dibujo antes de comprobar la ausencia de botones.
- **Cabeceras de Historia.** El detector de accesibilidad llegó a anunciar dos cabeceras principales al abrir una postal. En las postales, la comparación de años y la película, el contenedor del título es local al diálogo y conserva su encabezado de nivel dos. El pie de la postal también queda dentro del diálogo. `tests/cuarta_historia.mjs` comprueba los nombres, la ausencia de regiones de página añadidas, las dos imágenes exportadas y el regreso al mes.

## Repetir desde la raíz del repositorio

Con el entorno de pruebas y Chromium instalados, ejecutar las mediciones de forma secuencial.

```sh
node tests/quinta_pauta.mjs
node tests/sexta_portada.mjs
node tests/sexta_fechas.mjs
node tests/sexta_lector.mjs
node tests/sexta_inicio.mjs
base=$(mktemp -d)
git archive 4408213 app tests/servidor_prueba.py | tar -x -C "$base"
REFERENCIA="$base" node tests/sexta_historia.mjs > historia.csv
REFERENCIA="$base" RONDAS=10 node tests/sexta_traza.mjs > historia-diez-sesiones.csv
RONDAS=10 node tests/quinta_tabla.mjs > tabla-repeticiones.csv
```

## Propuestas por valorar para la próxima expedición

Estas ideas quedan fuera del recuento de la sexta.

| N.º | Pregunta | Criterio para decidir |
| --- | --- | --- |
| 151 | ¿Qué explica los casos lentos al abrir la portada? | Repetir con GPU real la separación de costes ya medida en Chromium y revisar los picos de dibujo de píxeles. Conservar la animación y las siete vistas. |
| 152 | ¿Conviene soltar la tabla al pasar a segundo plano? | En un Android de poca memoria, contrastar las recargas y la memoria del proceso con el coste de reconstruir la tabla y recuperar el foco. |
| 153 | ¿Se pueden recorrer los cambios de luz del lago con el mando? | Probar un recuerdo en TV desde el álbum, con regreso al mismo punto, sin revelar importes ni mover el reloj del libro. |

La [séptima expedición](septima-expedicion.md) retoma la partitura, abre las seis obras a la exploración y añade el recorrido por las banderas.
