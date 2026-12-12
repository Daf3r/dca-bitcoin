# Segunda expedición · Pruebas de los campamentos 93–107

## 93 · Trabajo al abrir el libro

Chromium 156 en Linux, servidor de prueba en localhost, 390 × 844 a escala 3, SVG con todos los efectos. Tres aperturas por combinación y versión, intercaladas, con caché de navegador vacía y el mismo servidor por combinación. La referencia es el PR #154, `2a3a6b1`. Se mantuvieron el presupuesto de la escena y los cálculos de saldo.

| Libro y versión | Datos | Último JS | Evaluación | Saldo (mín–máx) | Menú | Valle | Tarjetas | Nodos en gráficos | Gráficos | Historia |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 52, PR | 547 | 1149 | 106 | 642 (616–679) | 1191 | 1485 | 1554 | 123 | 68 | 128 |
| 52, 93 | 488 | 1130 | 112 | 547 (528–597) | 1185 | 1483 | 1553 | 0 | 61 | 141 |
| 1000, PR | 554 | 1175 | 80 | 650 (650–709) | 1248 | 1541 | 1639 | 141 | 75 | 178 |
| 1000, 93 | 584 | 1103 | 93 | 640 (616–794) | 1160 | 1455 | 1553 | 0 | 88 | 152 |
| Todo junto, PR | 588 | 1196 | 95 | 645 (637–650) | 1242 | 1548 | 1643 | 123 | — | — |
| Todo junto, 93 | 549 | 1081 | 97 | 612 (583–638) | 1199 | 1577 | 1664 | 71 | — | — |

Medianas en ms desde la navegación para datos, descarga y apariciones en el DOM. La evaluación suma las duraciones de `v8.evaluateModule` en la traza. Las dos últimas columnas cuentan el tiempo desde el clic hasta el segundo fotograma, incluida la comprobación de que se abrió la vista. Las fases se solapan. En Todo junto los gráficos están en la página y se comprueba el acceso a Historia desde la cuenta.

Al recibir datos con Gráficos cerrado queda pendiente un repintado. Se usa el estado actual al entrar. Las curvas de costo y sats se construyen al elegirlas. Al cerrar el gráfico ampliado se sueltan los puntos, el SVG y la lectura. La reducción verificable es el trabajo de dibujo evitado. Hay dispersión en los tiempos y la primera apertura de Gráficos con 1000 movimientos subió 13 ms. La traza introduce sobrecarga. Para repetir, usar `REFERENCIA="$referencia" node tests/arranque_segunda.mjs` con el archivo temporal de la bitácora.

La prueba separada sin traza dio 445, 439, 604 ms para la primera cifra en la referencia y 477, 524, 424 en la rama. Tras la recolección quedaron 6.6, 6.5 y 6.5 MiB de memoria JS en SVG, frente a 6.4 MiB en las tres aperturas del cambio. El valle tuvo 790 nodos en ambos. Pixi se midió con SwiftShader, con 791 nodos. La carga real varía por equipo.

La prueba rápida de ampliar, cerrar y cambiar de curva descubrió el rechazo de `ready` cuando dos transiciones nativas se interrumpen. Se trata únicamente la cancelación por el navegador. Se repitió en Chromium sin excepciones y se verificó el regreso al resumen.

## 94 · Personajes

La familia de la plaza usa la misma geometría que las ilustraciones del libro. El grande lleva el compás más largo, el pequeño da pasos cortos y el del mameluco tarda tres ciclos en llegar. Con la mano levantada se ven las almohadillas. Los pies alternan el apoyo y la sombra se traslada sin saltar. Bajo el alero se usa una escala menor. En la cumbre el saludo usa el mismo espacio reservado para estirarse. Los ojos se orientan hacia el mayor cuando están juntos. El bastón y los accesorios quedan fuera del giro de la mano.

Revisión de las tres siluetas en la plaza y de la familia sobre la nieve a 390 × 844. El ensayo de navegador busca dos pies por oso, tres cadencias, sombra y brazo articulado, y comprueba que la versión quieta conserva a los tres sin animación.

## 95 · La ladera y el agua

`node tests/segunda_paisaje.mjs` recorre amanecer, mediodía, tarde y noche en SVG y Pixi. El marcador del mismo libro quedó en (224.7, 426.1) a 390 × 844, (579.8, 172.9) en horizontal a 844 × 390 y (853.6, 319.8) a 1440 × 940. Coincidieron también las 5, 4 y 11 marcas, respectivamente. Se comprobaron el recorte contra la orilla y los cantos del cauce. La primera revisión señaló una niebla demasiado blanca en Pixi al amanecer. Se ajustó el velo en ese motor y se repitieron las diez vistas. La escala se toma como 1 si falta en los ejemplos de geometría.

## 96 · Un día en el pueblo

Con el libro de prueba del martes se siguió el horno a las 5, la bicicleta a las 6:30 y la entrega en la plaza a las 8. La primera revisión detectó el pelaje sin color fuera de la montaña y dos siluetas superpuestas. Se ajustaron la paleta y el trayecto hacia el primer plano. Al volver a la pestaña se consulta el turno de la plaza o del mercado, sin tocar el formulario de casa. El lunes el panadero descansa. El tren usa el aviso de un nuevo bloque verificado por la misma lógica que la campana, sin consultas adicionales. Si ya está cruzando conserva su marcha. La prueba de navegador simuló el aviso durante la espera y durante el cruce SVG.

## 97 · Los vecinos del bosque

En la orilla, si hay margen de movimiento, la sombra de los pericos sustituye al anillo del agua y separa las dos siluetas del banco. En el cuaderno queda una ilustración quieta equivalente. El colibrí, la abeja y la mariposa levantan polen. Con la hora fija en 13:00 del 10 de marzo, se anotó la bandada y se volvió a abrir la ficha. Quedó una sola entrada en el dispositivo. Se comprobó la pausa del agua con el cuaderno abierto y el relevo por el tecolote a las 21:00.

## 98 · De la niebla al sol

Al simular el aguacero de las 16 se midió un ciclo de 5.6 s en los brotes, el impermeable y el reflejo. Empiezan a 0, 0.48 y 0.94 s. La primera medición descubrió que dos reglas CSS anulaban la diferencia entre el reflejo y el cafetal. Se corrigieron y se midieron de nuevo. La plaza muestra el refugio, gotas sobre las tejas y charcos. Se comprobó la luz húmeda a las 18 y que desaparezca a las 21:30. Los signos del clima se mantienen sin movimiento.

## 99 · Refugios por año

Se abrió un libro de mil movimientos, se celebró una cumbre familiar, se omitió la llegada y se volvió al primer año. El historial se crea al desplegarlo. Se contrastaron el saldo tras una venta el mismo día, el máximo previo y las cuatro fases. El bloque «83: cumbres compartidas» pasó 19 comprobaciones de navegador sobre creación, venta, corrección, anulación, relectura, alcance personal y permisos de la familiar. El máximo se calcula sobre las operaciones vigentes. No se añade una copia de metas o nombres al dispositivo.

## 100 · Museo familiar

En el anuario móvil se abrió la colección de 2026, con quince firmas de prueba, y se pasó de doce a quince recuerdos. Al seleccionar otro año cambió el árbol y desaparecieron las firmas del año anterior. Una carta cerrada permaneció fuera del texto y el museo interactivo quedó fuera de impresión. Al salir del anuario se vació la vitrina. Se comprobó el aniversario del 29 de febrero en los años sin día 29.

## 101 · Medallas ilustradas

Se abrió un libro con varias medallas desbloqueadas. En «10 compras» se saltó la entrada, se contrastó el año grabado con la fecha y se volvió desde la película al control original. «6 meses» se abrió por el anverso con movimiento reducido. La descripción accesible del diálogo conserva el motivo y el saldo de la fecha. La comprobación cubre el árbol de accesibilidad del navegador, sin afirmar una prueba con lector físico.

## 102 · Del recuerdo al comprobante

En Chromium a 320 × 710, texto al 120 %, se navegó por teclado desde una firma a febrero y desde la tabla de enero a la primera compra. Se volvió con el mismo foco, mismo mes y menos de 2 px de diferencia en el desplazamiento. Se generó el PDF A4 de una página al tamaño de letra normal. El detalle de movimientos y el museo no se imprimen. En un caso aislado el saldo anterior de 73 sats pasó a 61 por una única salida de 12 y en febrero vacío siguió en 61. También se ejecutó el bloque 91 de las primeras huellas (22 comprobaciones). El museo omite nombres de personas incluso al desplegar los recuerdos.

## 103 · El mirador en la sala

Con cuenta lectora a 1280 × 720 se probaron las cuatro franjas, los márgenes, la pausa de la barca y el cambio de Nochebuena a Año Nuevo mientras se mantenía una página en pausa. El cambio se refleja al reanudar. Se recorrió el álbum con flechas, Intro y Escape. Pasaron además los bloques 89 (22) y 87 (35), incluidos reposo, vuelta, silencio inicial y ninguna petición de la API del libro en visitas. Se revisaron las vistas de la tarde, la noche y el mercado navideño. La comprobación corresponde a Chromium con teclado, sin un televisor físico.

## 104 · Menús y formularios

Se simularon dos envíos casi simultáneos con 450 ms de espera en acceso por código, contraseña y cambio de clave. En cada caso salió una sola petición. Con una fecha futura se recibió el foco en la fecha. Se interrumpió la primera petición de compra, se mantuvo el borrador y se comprobó el mismo recuento de compras en el servidor de prueba. Tras reintentar hubo un único registro adicional. La cuenta de lectura no pudo anotar. Las pantallas se revisaron a 375 × 740. El fallo se simuló antes de llegar al servidor. Esta prueba no afirma idempotencia si se pierde la respuesta después de escribir.

## 105 · Comparar dos periodos

Se compararon 30 días con el periodo previo y después con dos días elegidos. A 320 px con texto al 120 % la tabla se mantuvo dentro del diálogo. Inicio, flechas y Fin recorrieron totales y días. Donde se acaba una serie se lee «Fuera del periodo». El CSV descargado contuvo 60 filas de datos y se cotejaron sus entradas, salidas y comisiones con la tabla. Caso conocido de 200,000 + 100,000 − 500 = 299,500 sats con una sola comisión de 500. El precio pasó de 82,000 a 85,900 USD entre extremos y el día sin cierre quedó en blanco, igual que la variación del día siguiente. La variación corresponde a 1 BTC. Se verificó un intervalo sin operaciones, la separación del simulador y las 21 comprobaciones del bloque 85.

## 106 · Paseo nocturno

Se llegó al tecolote desde el animal del valle con toque y desde el cuaderno de la plaza con teclado, con una cuenta administradora y otra de lectura. El recorrido volvió al mismo paso tras cerrar y reabrir. Se revisaron el arroyo, la cabaña, el farol y la rama. A 320 px y movimiento reducido la ilustración no tuvo animaciones activas y las pistas se pudieron leer. El encuentro no modificó las fechas de avistamientos y no utiliza audio. El bloque 80 conservó sus 16 comprobaciones.

## 107 · Revisión completa

La referencia es `2a3a6b1`, el contenido del [PR 154](https://github.com/Daf3r/dca-bitcoin/pull/154). Su árbol de Git coincide con el de `0291241` en `main`. El código de cierre de la segunda expedición es `650f5d9`, en su propia rama. Las mediciones de arranque y resistencia corresponden a `cbcd9c6`. Después cambiaron el paso al anotar y la sincronización de la plaza. Todas las cuentas, movimientos, precios y datos de red de la revisión son de prueba.

### Qué cambió al probar

- Las tres consultas iniciales comparten el módulo de red y avanzan mientras se descargan las fórmulas. Se detuvo `lib.js` en el navegador y se comprobó que cada lectura se hace una vez, que no aparecen cifras antes del cálculo y que el menú permanece inerte hasta que está listo.
- La composición inicial de la montaña cede el hilo entre grupos de trabajo. Si cambia la orientación, el dibujo antiguo ya no puede reemplazar al nuevo. Las medidas del pueblo se toman juntas. Se conservan las animaciones de llegada, los turnos y las preferencias de movimiento.
- La luna usa el contorno de su fase para recortar los mares. Se invierte el barrido de ambos arcos al menguar. Con una parada redundante menos en el cielo se ahorran tres nodos en total. La prueba específica del osezno de capa dio 878 nodos, la de las tazas de diciembre 876 y la celebración de Nochebuena 983.
- Movimientos espera a que lleguen también las billeteras y los traslados. La primera lista se arma al abrirla si está fuera de vista. Se mantienen la verificación temprana de transacciones y el resalte de un movimiento recién guardado. Las piedritas se agrupan una sola vez por lista. El atajo `/` abre la pestaña y enfoca el buscador.
- Las etiquetas de costo y sats usan la voz de lectura desde la primera pantalla. Para la prueba con el ratón se espera a que ambos gráficos terminen de desplazarse antes de medir la posición. Se conservaron las verificaciones del texto de cada compra, la lectura por teclado y los presupuestos originales.
- La prueba histórica del ritmo detectó que el paso al anotar se había alargado a 440 ms. Se recuperaron los 320 ms con la nueva curva de balanceo. Al abrir el libro se mantiene el paso tranquilo. Pasaron las diez comprobaciones del bloque 39b.
- El texto de la plaza ya no habla de la tarde al amanecer. Con la plaza abierta de 7:15 a 7:30, antes faltaba la entrega del pan. El paseo observa las medias horas del mismo reloj del valle mientras está abierto. A las 7:00 conserva el saludo en curso y a las 7:30 llega el pan sin cambiar el foco ni volver al principio de la hoja.

### Matriz de revisión

| Entorno simulado | Recorrido | Qué se comprobó |
| --- | --- | --- |
| 320 × 710 y 320 × 680, texto al 120 % | Anuario, mes, comprobante y comparación | Lectura, retorno de foco, desplazamiento, impresión de una página y CSV |
| 360 × 640 y 375 × 740 | Acceso, cambio de clave y alta | Envío único, foco en el error y recuperación de los campos al perder la red |
| 390 × 844 y 844 × 390 | Saldo, sendero y pueblo, con SVG y Pixi | Giro a mitad del dibujo, posición de etapas, tres formas de andar, hora, clima, reflejos y descanso |
| 390 × 844, 768 × 1024 y 1280 × 800 | Libro con una, tres y muchas compras | Temas claro y oscuro, cuenta de lectura, acceso, cuenta y hoja de compra |
| 1440 × 940 | Ladera, río y laguna | Geometría de la meta en ambos motores, recorte de los reflejos y ausencia de desborde |
| 1280 × 720 y 1920 × 1080 | Modo TV | Mando por teclado, pausa de la barca, cambio de fecha, márgenes y presupuesto de animaciones |

La revisión independiente con axe-core 4.14.0 recorrió ocho estados por tema en Chromium. Los 16 pasaron sin infracciones detectadas. Incluye el tecolote, la comparación, el museo, los movimientos del mes, el comprobante, la medalla, el error de contraseña y la vista de TV en pausa. La revisión automática cubre reglas WCAG 2.1 A y AA y buenas prácticas. Queda pendiente contrastar la experiencia con lectores de pantalla y aparatos físicos.

### Apertura medida en el mismo equipo

Playwright 1.63.0 en Chromium 156 para Linux. Servidor local y contexto de navegador nuevo para cada carga. Las cifras son medianas de tres aperturas alternas por versión, en milisegundos. El tamaño fue de 390 × 844 con densidad 3 y todos los efectos en SVG. La traza añade trabajo. En las columnas de datos, saldo, menú, valle y tarjetas se mide desde la navegación hasta la última respuesta inicial o la aparición del elemento en el DOM. En Gráficos e Historia se mide desde el clic hasta el segundo fotograma de la nueva pestaña.

| Libro y versión | Datos | Saldo | Menú | Valle | Tarjetas | Nodos de curvas al abrir | Gráficos | Historia |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Un año · referencia | 533 | 611 | 1181 | 1471 | 1541 | 123 | 77 | 109 |
| Un año · rama | 390 | 540 | 1347 | 1671 | 1797 | 0 | 92 | 150 |
| Mil compras · referencia | 601 | 654 | 1260 | 1561 | 1670 | 141 | 71 | 172 |
| Mil compras · rama | 427 | 598 | 1145 | 1459 | 1554 | 0 | 159 | 187 |
| Un año, todo junto · referencia | 517 | 551 | 1176 | 1477 | 1567 | 123 | — | — |
| Un año, todo junto · rama | 410 | 586 | 1224 | 1541 | 1644 | 71 | — | — |

En el libro de mil compras el saldo apareció 56 ms antes y las tarjetas 116 ms antes. El primer acceso a Gráficos pasó de 71 a 159 ms. Con el libro de un año por pestañas el saldo apareció 71 ms antes y las tarjetas 256 ms después. En la vista continua el saldo tardó 35 ms más. La entrega del último módulo y la evaluación acumulada de JavaScript fueron 1203 y 124 ms en la referencia de mil compras y 1043 y 99 ms en la rama. Se descargaron unos 14 kB más de JavaScript comprimido. Las muestras son pequeñas y el coste de abrir cada vista varía según el equipo.

El ensayo independiente de resistencia hizo tres aperturas por combinación sin traza de módulos. El reloj cuenta callbacks de `requestAnimationFrame` durante 2,4 segundos y la memoria corresponde al montón de JavaScript después de la recolección. Los GB son la memoria simulada comunicada al navegador.

| Motor | Primer saldo, ms | Nodos de la escena | Memoria JS, MiB | Reloj, Hz | Píxeles de WebGL |
| --- | ---: | ---: | ---: | ---: | ---: |
| SVG de referencia | 462 | 790 | 6,5 | 59,6 | — |
| SVG de la rama | 413 | 789 | 6,4 | 58,8 | — |
| Pixi con 8 GB | 438 | 790 | 8,3 | 11,4 | 373 230 |
| Pixi con 1 GB | 468 | 790 | 8,3 | 16,1 | 259 128 |

Se forzó Pixi sobre SwiftShader para probar las dos densidades. La selección automática evita ese renderizador por software y conserva SVG. El reloj del navegador no mide los fotogramas que llegan a una pantalla física.

Se completaron 36 cambios de escena con Pixi en tres sesiones sucesivas de administración, lectura y administración. El ciclo incluyó giro, pausa y reanudación. Al comparar la tercera vuelta con la segunda de cada sesión no se observó crecimiento de texturas, búferes, programas, búferes de fotogramas ni objetos de matrices de vértices. Se terminó con 9, 10 y 10 texturas respectivamente y el dibujo activo.

### Regresión visual y rendimiento

De las 15 comparaciones locales frente al mismo contenido de `main`, dos pasaron el umbral informativo del 0,4 % de píxeles. En tema claro se marcaron escritorio y tableta con tres compras. En la comparación de cierre el escritorio dio 2,07 % y la tableta 0,66 %. El mapa de escritorio incluía el aviso del 12 de diciembre y el cambio de cotización de las últimas 24 horas, que aparecían a destiempo. Se repitió la vista a 1280 × 800 con el aviso cerrado, la variación cargada y las fuentes listas en ambas versiones. Quedó un 0,51 %, la misma diferencia que en la comparación inicial. En ambos tamaños se revisaron los cambios de luz en la ladera y el detalle de la orilla. Las hojas de compra y cuenta dieron 0,00 % en ambos temas. El comparador detiene el movimiento para alinear las imágenes. Los recorridos de interacción y de resistencia se ejecutaron con animaciones.

| Lighthouse 13.6 · perfil móvil | Acceso | Libro, mediana de tres | Accesibilidad y buenas prácticas |
| --- | ---: | ---: | ---: |
| Local · referencia inicial | 74 | 65 (66, 65, 62) | 100 y 100 |
| Local · `cbcd9c6` | 80 | 65 (64, 66, 65) | 100 y 100 |
| Local · `650f5d9` | 82 | 62 (62, 65, 59) | 100 y 100 |
| Local · referencia de cierre | 74 | 67 (66, 67, 67) | 100 y 100 |
| Local · repetición de `650f5d9` | 82 | 65 (65, 65, 60) | 100 y 100 |
| [GitHub · `cbcd9c6`](https://github.com/Daf3r/dca-bitcoin/actions/runs/49003689890/job/150726230702) | 100 | 86 (86, 86, 80) | 100 y 100 |
| [GitHub · `7fade06`](https://github.com/Daf3r/dca-bitcoin/actions/runs/49005983801/job/150733565149) | 97 | 73 (73, 68, 80) | 100 y 100 |
| [GitHub · `650f5d9`](https://github.com/Daf3r/dca-bitcoin/actions/runs/49006553506/job/150735502664) | 92 | 66 (70, 65, 66) | 100 y 100 |
| [GitHub · repetición de `650f5d9`](https://github.com/Daf3r/dca-bitcoin/actions/runs/49006553506/job/150742623878) | 93 | 70 (70, 66, 70) | 100 y 100 |

La prueba local de dos CPU **quedó por debajo del mínimo de 70 en el libro en las dos versiones**. La primera comparación dio 65 en ambas. En el cierre se alternaron la rama, la referencia y la rama, con tres cargas del libro en cada caso. El tiempo total de bloqueo de la carga central fue de 6810, 1340 y 1890 ms, respectivamente. La pintura del elemento principal tardó entre 2,9 y 3,0 s. El bloqueo varió mucho incluso sin tocar el código. En estas pruebas mejoró el acceso y no se demostró una mejora general del rendimiento del libro.

En GitHub, la primera medición de `650f5d9` quedó por debajo del mínimo, con 1810 ms de bloqueo, 2,9 s de pintura del elemento principal y 500 ms de retraso potencial máximo en la primera interacción. Se volvió a ejecutar únicamente Lighthouse sobre el mismo código. Dio 70, justo el mínimo. Se conservan las mediciones y los umbrales originales. La [propuesta 120](segunda-expedicion.md#ideas-para-después-del-107) detalla el seguimiento en teléfonos modestos.

### Datos, roles y entregas

Pasaron 1745 comprobaciones de API, 1792 de funciones puras, 19 de avisos y 9036 de operaciones aleatorias. La semilla 20261107 volvió a producir una de 60 secuencias en la que, al cambiar el total, los traslados previos pueden exceder el saldo. Es el caso documentado en la [revisión del reparto](campamentos/92-revision-del-reparto.md). Se conserva el aviso para revisar las billeteras. El rediseño no corrige asientos automáticamente ni cambia las reglas de la API.

La auditoría general de axe recorrió 182 estados por tema sin detectar infracciones. Los 16 estados adicionales se ejecutaron por separado. Se revisaron los menús de cuenta, el recorrido con lectura y administración, la impresión del anuario, el regreso a una medalla, los huecos de las series y la exportación de datos.

### Revisión de la imagen

La imagen de Docker se construyó y respondió en la prueba de arranque. El paso informativo de Trivy devolvió código 1 con 10 hallazgos altos y ninguno crítico en paquetes del sistema. Coinciden los resultados de [main](https://github.com/Daf3r/dca-bitcoin/actions/runs/48997304818/job/150705464722) y de la [segunda expedición](https://github.com/Daf3r/dca-bitcoin/actions/runs/49006553506/job/150735502736). El flujo permite continuar cuando falla este paso. Se recomienda revisar la imagen base antes de desplegar. El Dockerfile, las dependencias de producción y el flujo de pruebas se mantienen sin cambios.

### Resultado de la revisión

Los [12 trabajos de GitHub Actions](https://github.com/Daf3r/dca-bitcoin/actions/runs/49006553506) de `650f5d9` terminaron en verde después de repetir Lighthouse. El resultado incluye 3782 comprobaciones de navegador (1123, 1322 y 1337 por grupo), 188 escenas dentro de los topes de nodos y animaciones (95 y 93 por grupo), 133 archivos revisados por Biome y 111 archivos equivalentes tras el recorte de comentarios. La regresión visual se comparó localmente con `main`. Siguen vigentes las observaciones sobre rendimiento, reparto entre billeteras e imagen de Docker.

Pasaron los ocho recorridos específicos de la segunda expedición en `650f5d9`. Además de las comprobaciones de las escenas, se verificaron la recuperación de un formulario tras una interrupción de red, el envío único, las series con días sin precio, la comisión en el CSV, el regreso desde un comprobante y la impresión del anuario en una sola página. Se comprobó el cambio de orientación durante el dibujo y el uso de las tres respuestas iniciales una sola vez aunque se retrase el módulo de cálculo.

### Cómo repetir la revisión

Usar un entorno de Python con los requisitos de la aplicación y de pruebas, las [dependencias del navegador](../README.md#pruebas) y un clon que contenga la referencia. Los recorridos específicos se ejecutan aparte de los trabajos generales de GitHub. Cada uno crea su servidor y su base temporal. Para medir tiempos, cerrar las otras pruebas y grabaciones.

```bash
set -e
for prueba in valle paisaje libro sala formularios comparar noche auditoria
do
  node "tests/segunda_${prueba}.mjs"
done

referencia=$(mktemp -d)
git archive 2a3a6b1 app tests/servidor_prueba.py tests/regresion_visual.mjs | tar -x -C "$referencia"
ln -s "$PWD/tests/node_modules" "$referencia/tests/node_modules"
node "$referencia/tests/regresion_visual.mjs" --guardar "$referencia/capturas"
node tests/regresion_visual.mjs --comparar "$referencia/capturas"
REFERENCIA="$referencia" node tests/arranque_segunda.mjs
REFERENCIA="$referencia" node tests/resistencia_expedicion.mjs
node tests/rendimiento_lighthouse.mjs
```

El comparador escribe los mapas de diferencias en `tests/regresion/`. Las capturas de referencia quedan en el directorio temporal. Revisar cada diferencia antes de decidir si se acepta.

### Estado de las ramas

El [PR 154](https://github.com/Daf3r/dca-bitcoin/pull/154) está fusionado. Pasaron [las pruebas de main](https://github.com/Daf3r/dca-bitcoin/actions/runs/48997304818) y el [flujo de versión](https://github.com/Daf3r/dca-bitcoin/actions/runs/48997304967) creó `v2026.12.12-1` en `0291241`. El procedimiento de producción usa Docker Compose en Vultr y requiere un paso manual. El estado del servidor no se comprobó en esta revisión. La segunda expedición se mantiene en `rediseno/segunda-expedicion`, separada de `main`.

## Seguimiento del PR 155

En la primera ejecución del [PR 155](https://github.com/Daf3r/dca-bitcoin/pull/155) el contenedor dejó de responder antes de la prueba de salud. El log de ese trabajo no muestra la excepción del proceso. Al probar la inicialización concurrente sobre diez bases vacías, con cinco participantes en cada una, aparecieron 14 versiones duplicadas y una columna repetida. Se protege la creación del esquema en el directorio local de datos desde antes de activar WAL hasta cerrar la conexión en sistemas POSIX. El bloqueo solo afecta al arranque. Las migraciones y los importes siguen iguales. La misma prueba pasó 50 de 50 tras el cambio. Seis arranques del contenedor endurecido respondieron con HTTP 200 en salud y estado. La API ahora prueba seis arranques concurrentes y la integridad de la base.

La mediana móvil de la primera ejecución fue 69. El campamento 120 se adelantó a esta corrección. El sendero, las terrazas y los refugios se componen en la plantilla cuando el navegador admite medir el trazo desconectado. Se puede atender la entrada antes de presentar el conjunto. Se conservan la alternativa conectada, la posición final para colocar a la familia y el fotograma inicial de la película. Al animar la subida se evita medir rótulos de salida que se retirarían en ese mismo turno. La medición local de dos CPU dio 65 en el libro y 81 en la entrada, con 100 en accesibilidad y buenas prácticas. Los umbrales siguen vigentes.

La [siguiente ejecución](https://github.com/Daf3r/dca-bitcoin/actions/runs/49010555429) verificó Docker y el rendimiento (78 de mediana), pero reveló que el inicio explícito de Pixi podía preceder a la inserción de la capa intermedia. Se reprodujo la espera agotada del campamento 72. La activación del motor pasa al final de la composición, cuando la capa ya existe. Pasaron sus 28 comprobaciones, entre ellas los cambios de tamaño y efectos, perder el contexto, ahorrar datos y la igualdad de la geometría de ambos motores.
