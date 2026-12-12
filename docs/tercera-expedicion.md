# Tercera expedición · Del sendero al libro

Rama `rediseno/tercera-expedicion` a partir de la segunda expedición. El [PR 155](https://github.com/Daf3r/dca-bitcoin/pull/155) continúa separado de los cambios de las pestañas. Las ideas nuevas quedan al final con su propio criterio de prueba.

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

**121**. El gráfico separa en tres columnas el último precio, la variación del periodo y la cantidad de compras. Las líneas de costo y máximo se identifican encima del trazado con sus tramas. Si no caben, tienen renglones distintos. La voz completa se conserva en el texto accesible. `node tests/tercera_precio.mjs` prueba los cuatro rangos, escala logarítmica, selección de un punto con flechas y separación real de las etiquetas en 320, 390 y 1440 px. Incluye el libro de mil compras. También pasaron las 27 comprobaciones del campamento 64.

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

## Pendientes fuera del lote

Se mantienen [las propuestas originales](segunda-expedicion.md) de narración del valle (109), postales de estación (110), primeros pasos del sendero (111), transición entre cumbres (112), segundo toque (115), escrituras interrumpidas (116), dispositivos físicos (117) y mantenimiento de la imagen (119).
