# Cuarta expedición · Verificación
12 de diciembre de 2026 · [Campamentos y decisiones](cuarta-expedicion.md) · [Pruebas en aparatos](pruebas-aparatos.md)

La [corrida de la rama](https://github.com/Daf3r/dca-bitcoin/actions/runs/49029510111) corresponde a `1466579`. Las referencias de tiempo del navegador emulado proceden de una máquina de dos CPU virtuales y composición por software. Se usaron libros de prueba y precios simulados.

## Qué mejoró y qué requiere más mediciones

Con 5,000 compras la primera visita a Historia bajó de 403 a 376 ms en escritorio y subió de 179 a 254 ms en el móvil simulado. Reabrir la tabla de escritorio subió de 374 a 437 ms. La ventaja en los cálculos aislados no garantiza una mejora al dibujar todos los elementos de la página.

## Arranque en GitHub Actions
[Lighthouse](https://github.com/Daf3r/dca-bitcoin/actions/runs/49029510111/job/150809984729) dio una mediana de 75 en rendimiento, 100 en accesibilidad y 100 en buenas prácticas para la aplicación. Los mínimos siguen en 70, 95 y 90. Las dos fuentes se pidieron en las tres cargas. LCP mide el contenido más grande, que puede aparecer después de la cifra del saldo. Los tiempos de las marcas internas y de la simulación de Lighthouse usan metodologías distintas.

| Carga | Rendimiento | Saldo (ms) | Última fuente (ms) | LCP (ms) | Bloqueo total (ms) | Tareas largas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 71 | 233 | 116 | 3,624 | 685 | 18 |
| 2 | 75 | 246 | 125 | 2,886 | 783 | 20 |
| 3 | 76 | 253 | 114 | 2,921 | 718 | 18 |

En corridas anteriores se observaron medianas de [83](https://github.com/Daf3r/dca-bitcoin/actions/runs/49026685828/job/150800764336) y [70](https://github.com/Daf3r/dca-bitcoin/actions/runs/49026964646/job/150801757314) en GitHub. En local, dos pruebas de 65 quedaron por debajo del mínimo y una posterior obtuvo 73. La variación de la carga y del bloqueo entre ejecuciones impide atribuir la diferencia completa a un solo cambio.

## Apertura y gráfico en local
Medianas de tres sesiones nuevas por anchura. Los valores de la segunda tabla son tiempos acumulados a partir de la solicitud de ampliación. La captura es el instante en que empieza la función de actualización. La fecha de fin de la transición incluye la duración de la animación. No se suman las columnas.

| Anchura | Saldo (ms) | Última fuente (ms) | Primer menú (ms) | Tareas largas |
| --- | ---: | ---: | ---: | ---: |
| 430 px | 574 | 237 | 221 | 7 |
| 1440 px | 664 | 259 | 725 | 10 |

| Anchura | Captura (ms) | Actualización (ms) | Lista (ms) | Dos cuadros (ms) | Fin (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 430 px | 15 | 90 | 96 | 153 | 455 |
| 1440 px | 59 | 157 | 352 | 581 | 1054 |

## Actividad y tabla
Se alternaron `537b1ed` y `1466579` con tres contextos nuevos por versión, tamaño y anchura. El orden de los tres tamaños varió en cada vuelta. Las 36 sesiones generaron 252 medidas. El escritorio es de 1440 × 873 y el teléfono simulado de 430 × 873. La tabla solo se ofrece en ventanas anchas y enseña hasta 600 filas. El primer contexto de escritorio coincidió unos segundos con el final de otra prueba. Las pruebas no establecen una garantía de duración.
Cada celda indica milisegundos **antes → después**, con la mediana del controlador y, en la columna siguiente, la mediana hasta dos cuadros con la pantalla abierta. El controlador forma parte del total. Las pausas de red, la carga compartida y el dibujo por software pueden modificar los resultados.

### 430 px

| Compras | Acción | Primera, controlador | Primera, total | Vuelta, controlador | Vuelta, total |
| ---: | --- | ---: | ---: | ---: | ---: |
| 52 | Historia | 88 → 110 | 160 → 196 | 31 → 37 | 43 → 52 |
| 52 | Movimientos | 40 → 42 | 54 → 59 | 31 → 31 | 43 → 40 |
| 52 | Filtro mensual | 4 → 3 | 61 → 61 | 2 → 2 | 30 → 36 |
| 1,000 | Historia | 135 → 110 | 239 → 158 | 33 → 34 | 46 → 45 |
| 1,000 | Movimientos | 42 → 42 | 53 → 90 | 33 → 31 | 43 → 42 |
| 1,000 | Filtro mensual | 5 → 4 | 53 → 48 | 3 → 3 | 37 → 37 |
| 5,000 | Historia | 151 → 209 | 179 → 254 | 40 → 43 | 51 → 56 |
| 5,000 | Movimientos | 43 → 46 | 91 → 58 | 33 → 33 | 46 → 45 |
| 5,000 | Filtro mensual | 7 → 9 | 43 → 44 | 5 → 5 | 42 → 41 |

### 1440 px

| Compras | Acción | Primera, controlador | Primera, total | Vuelta, controlador | Vuelta, total |
| ---: | --- | ---: | ---: | ---: | ---: |
| 52 | Historia | 93 → 96 | 380 → 337 | 30 → 47 | 282 → 388 |
| 52 | Movimientos | 49 → 47 | 281 → 328 | 37 → 38 | 240 → 255 |
| 52 | Tabla | 53 → 58 | 276 → 350 | 74 → 72 | 306 → 481 |
| 52 | Filtro mensual | 4 → 7 | 209 → 284 | 3 → 3 | 262 → 373 |
| 1,000 | Historia | 104 → 118 | 358 → 429 | 42 → 45 | 298 → 194 |
| 1,000 | Movimientos | 47 → 50 | 361 → 239 | 32 → 35 | 302 → 217 |
| 1,000 | Tabla | 252 → 305 | 589 → 525 | 193 → 225 | 445 → 450 |
| 1,000 | Filtro mensual | 5 → 10 | 315 → 312 | 8 → 5 | 307 → 275 |
| 5,000 | Historia | 200 → 185 | 403 → 376 | 40 → 55 | 242 → 257 |
| 5,000 | Movimientos | 73 → 64 | 199 → 283 | 34 → 39 | 201 → 193 |
| 5,000 | Tabla | 288 → 307 | 551 → 528 | 156 → 248 | 374 → 437 |
| 5,000 | Filtro mensual | 16 → 21 | 398 → 295 | 12 → 8 | 307 → 441 |

### Cálculos aislados
En Node se midieron juntas las series `aniosTronco`, `mesesTronco`, `sellosSemana`, `estratosMes` y `semanasManta`. Se alternó el orden de las dos versiones y se tomó la mediana de once pasadas. Con las entradas ordenadas, invertidas y rotadas se comprobó por igualdad profunda que los resultados de ambas versiones coinciden. Se incluyeron ventas. Estas cifras excluyen todo el trabajo de presentación.

| Compras | Antes (ms) | Después (ms) |
| ---: | ---: | ---: |
| 52 | 3.21 | 2.58 |
| 1,000 | 12.97 | 6.62 |
| 5,000 | 45.82 | 16.06 |

## Regreso a 430 × 873
Una apertura y una recarga por modo, seguidas de tres regresos simulados. Cada regreso incorpora una compra del libro desechable. Las comprobaciones incluyen una solicitud de compras por ráfaga de señales, el saldo, el foco bajo cortina, el título, la fecha, los relojes y un solo oso en el sendero. También se retuvo una cotización y se comprobó que la siguiente lectura podía responder 304. Los tiempos son muestras individuales.

| Modo | Frío (ms) | Recarga (ms) | Regresos (ms) |
| --- | ---: | ---: | --- |
| Pestaña | 565 | 208 | 483 · 521 · 424 |
| Instalación emulada | 579 | 248 | 520 · 469 · 400 |

## Cómo repetir
Instalar las dependencias de los tests y Chromium según el flujo `pruebas.yml`. Usar la misma máquina y no ejecutar otras pruebas de navegador mientras se toman los tiempos. El primer bloque requiere Bash.
```bash
base=$(mktemp -d)
git archive 537b1ed app tests/servidor_prueba.py | tar -x -C "$base"
REFERENCIA="$base" ANCHO=1440 node tests/cuarta_historial.mjs
REFERENCIA="$base" ANCHO=430 node tests/cuarta_historial.mjs
node tests/cuarta_inicio.mjs
node tests/cuarta_regreso.mjs
node tests/cuarta_integridad.mjs
node tests/cuarta_galeria.mjs
node tests/cuarta_aparatos.mjs
```

La [prueba de API y cálculos](https://github.com/Daf3r/dca-bitcoin/actions/runs/49029510111/job/150809984885) incluye 1,747 comprobaciones de API, 1,825 de JavaScript y 9,036 con la semilla 20261107. Una de las 60 secuencias aleatorias termina con una diferencia entre traslados y saldo. El campamento 135 anticipa esa diferencia en la hoja, manteniendo la política de guardado del servidor.
