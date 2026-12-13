# Quinta expedición · Recuerdos y controles del valle

12 de diciembre de 2026 · **7 de 8 campamentos implementados.** La [cuarta](cuarta-expedicion.md) se integró mediante el [PR 157](https://github.com/Daf3r/dca-bitcoin/pull/157). La rama `rediseno/quinta-expedicion` parte de ese trabajo. Las cifras siguientes se obtuvieron con libros desechables y datos ficticios. El 145 y el 117 siguen abiertos para aparatos físicos.

## Lo que se puede probar

| N.º | Resultado | Prueba en Chromium |
| --- | --- | --- |
| 138 | En Historia → Partitura, «Ampliar» lleva la pauta seleccionada al atril. Comparte el mismo SVG y conserva la nota al girar la pantalla o volver desde una compra. | `tests/quinta_pauta.mjs` a 320, 430 y 1440 px, giro a 873 × 430, letra muy grande, contraste, teclado y axe |
| 139 | «Tocar desde aquí» comienza con la figura elegida. Salir o cambiar de año detiene la reproducción. | El mismo ensayo comprueba la primera nota emitida, la última, la salida y el movimiento reducido |
| 140 | Con la galería de TV, subir hasta «Explorar» y aceptar. Las flechas recorren la pieza. En Partitura se amplía la pauta actual. Al salir se recupera la pausa o el avance automático del álbum. | `tests/quinta_sala.mjs`, seis ilustraciones a 720p y 1080p con teclado, modo discreto y axe. Pendiente el mando físico del 117 |
| 141 | Línea → «Ver el valle de esos días» abre el lago de una fecha de la selección. La época seca o lluviosa, las luces de diciembre y la fase lunar se calculan en el equipo. Las cuatro luces son una recreación artística. No se consulta la cotización. | `tests/quinta_recuerdo.mjs`, doce fechas disponibles en el ejemplo, cuatro luces en dos épocas, dos perfiles, tres anchos, sin conexión y sin alterar el reloj del valle |
| 142 | Al volver desde Movimientos, el libro recupera la búsqueda y los filtros anteriores si se mantuvo la consulta temporal. Una edición manual tiene prioridad. Un cambio de perfil o usuario descarta los filtros anteriores. | `tests/quinta_filtros.mjs`, administrador y lector, libro de cinco compras y de un año |
| 143 | En la hoja o al confirmar una anulación, «Ver el cierre de ese día» separa saldo inicial, movimientos, comisión y cierre con o sin el cambio. Se aplica al primer día donde aparece o empeora una diferencia. | `tests/quinta_cierre.mjs` y `tests/cuarta_saldo.mjs`, incluidas una comisión vinculada y la cancelación sin escrituras |
| 144 | Se separan las filas del documento al cerrar la tabla. Se reutilizan al volver si coinciden el libro, el perfil, el precio y los filtros. | `tests/quinta_tabla.mjs` y `tests/cuarta_integridad.mjs` |
| 145 | Al bajar a otra sección la cabecera tapaba hasta 56 px de la escena. Ese pequeño borde mantenía activo todo el paisaje. Ahora el observador descuenta los 60 px reservados para la cabecera y su margen. Sin cabecera el margen sigue en cero. | `tests/quinta_energia.mjs` cubre las tres escenas. Queda medir el ahorro del sistema en móvil real |

El 143 conserva la decisión del 135. El aviso **permite guardar**. Un traslado de 80.000 sats con 1.200 de comisión descuenta 81.200 de la billetera de origen. La venta vinculada cubre la misma comisión al calcular el saldo total. No se añade otro gasto al exchange.

## Tabla de 600 filas

Misma máquina, Chromium sin interfaz, 1.100 × 720 px, libro de 5.000 compras, tres sesiones por versión, orden alternado. Cada sesión abrió y cerró tres veces como administrador y una vez como lector. La medida total incluye dos fotogramas tras la acción. El cambio de rol se simuló en el cliente. El ensayo cuenta los ocho encabezados de columna y los 600 de fila y verifica que desaparecen los editores.

| Mediana | Cuarta · 0fe8715 | Quinta · 025e06d |
| --- | ---: | ---: |
| Abrir como administrador, 9 casos | 579 ms | 520 ms |
| Solo primera apertura, 3 casos | 696 ms | 599 ms |
| Reaperturas, 6 casos | 519 ms | 497,5 ms |
| Cerrar como administrador, 9 casos | 186 ms | 189 ms |
| Cambiar el perfil, 3 casos | 1.064 ms | 817 ms |
| Abrir como lector, 3 casos | 432 ms | 463 ms |
| Memoria JS al cerrar como administrador | 10,78 MiB | 10,80 MiB |
| Memoria JS tras cambiar el perfil | 17,74 MiB | 14,52 MiB |

El cierre y la apertura como lector no mejoraron en esta serie. La primera apertura de la quinta tuvo un máximo de 2.247 ms. Los 6.612 nodos que salen del documento al cerrar pueden seguir en memoria en un fragmento. La muestra de memoria de JavaScript no mide la memoria de todo el proceso ni permite demostrar una reducción sostenida. En la cuarta seguían 600 filas en el documento tras cerrar y en la quinta quedaron cero.

Para repetir desde la raíz con las dependencias habituales de las pruebas y Chromium instalado, extraer una copia del servidor y sus recursos de la cuarta.

```sh
base=$(mktemp -d)
git archive 0fe8715 app tests/servidor_prueba.py | tar -x -C "$base"
REFERENCIA="$base" RONDAS=3 node tests/quinta_tabla.mjs
node tests/quinta_energia.mjs
node tests/quinta_comparador.mjs
```

## Animaciones del valle

En la prueba a 430 × 873 y densidad 3, con el motor SVG y todos los efectos, el oso cambió de posición al abrir, las banderas respondieron al toque y el ambiente se reanudó al regresar. La tabla cuenta animaciones en ejecución en el árbol de la montaña, sin inferir los fps ni el consumo.

| Escena en hora de El Salvador | En pantalla | Bajo la cabecera | Al salir de pantalla |
| --- | ---: | ---: | ---: |
| Lluvia · 10 de julio de 2026, 15:00 | 44 | 0 | 0 |
| Farolitos · 14 de septiembre, 19:00 | 66 | 0 | 0 |
| Nochebuena · 24 de diciembre, 23:55 | 63 | 0 | 0 |

Al entrar en Historia o Movimientos con los farolitos, a 320 y 430 px se pasó de 66 a cero. A 1.440 px aún se veían 359 px de paisaje y se mantuvieron 68 animaciones. Con efectos esenciales se mantuvieron el ascenso y la interacción con la bandera en las tres escenas. El modo de efectos esenciales de la app y el ahorro de batería del sistema son controles distintos.

El [comparador de informes](comparar-medidas.html) funciona localmente con el texto de «Copiar informe sin cifras del libro». Sus pruebas comprueban un informe real de un libro de muestra, las medianas con series conocidas, datos ausentes, el rechazo de muestras parciales y los campos del CSV. El [protocolo en aparatos](pruebas-aparatos.md) detalla lo pendiente.

La [corrida de la quinta](https://github.com/Daf3r/dca-bitcoin/actions/runs/49032487909) evalúa `2767429`. Lighthouse obtuvo 85, 75 y 86 en rendimiento. La mediana fue 85, con 100 en accesibilidad y buenas prácticas. La [corrida del PR 157](https://github.com/Daf3r/dca-bitcoin/actions/runs/49031903319) dio 83, 78 y 80, con mediana 80. Son resultados de laboratorio.

## Ruta siguiente

[Resultados de la sexta y mediciones](sexta-expedicion.md).

| N.º | Siguiente mejora | Criterio de cierre |
| --- | --- | --- |
| 146 | Aprovechar la altura del atril en un teléfono horizontal | Mantener la nota y las acciones a la vista a 873 × 430. Revisar 667 × 375, el giro y la letra grande sin reducir los blancos táctiles. |
| 147 | Reducir el trabajo al abrir Historia con años de compras | Comprobar que se eligen los mismos dibujos, meses y semanas en libros ordenados y desordenados. Separar cálculo, dibujo y fotogramas en la medición. |
| 148 | Recorrer el lago desde una fecha concreta de la Línea | Llevar al recuerdo de una fila con el teclado, volver al mismo punto y respetar el filtro de momentos. |
| 149 | Verificar la lectura de la tabla con un lector de pantalla real | Probar VoiceOver y NVDA con encabezados, notas largas, edición y regreso. El árbol de accesibilidad automatizado es solo una comprobación previa. |
| 150 | Revisar los picos de apertura de la tabla | Comparar diez aperturas en frío y las reaperturas en el mismo equipo sin mezclar su carga con otros ensayos. Conservar todos los encabezados. |
