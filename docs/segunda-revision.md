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
