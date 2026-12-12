# Campamento 84 · El álbum del valle

El álbum vive en Historia, entre la cinta de cifras y la cordillera. Al abrir el libro por primera vez con compras empieza por el año actual. Los botones de año admiten flechas, Inicio y Fin. Al volver a un año se recuerda la fecha elegida durante esa visita. Si una edición la quita se elige el último día de compra disponible. Al vaciar el libro se descartan las fechas. Una pausa anual tiene su propia página.

## Qué se guarda

El álbum se reconstruye a partir de los movimientos vigentes. `aniosTronco` proporciona los mismos totales que la cordillera. `diasDeCompra` suma las compras de un día, incluidas las extra, y deja las salidas fuera del total comprado. `bosqueDelAnio` agrupa los días hasta el mes actual. El bosque se monta al abrirlo y se desmonta al plegarlo. Un pino abre el último día de compra del mes. «Ver ese día» sitúa la película existente en esa fecha. Los años sin compras conservan su lugar y las salidas se indican por separado.

## Cómo se dibuja

El cronista usa las piezas del 77. El interior, borde y pelaje de cada oreja forman un grupo independiente. La mano lleva el lápiz sobre el cuaderno y al cambiar de mes se vuelve la hoja. La luz, las nubes, las aves, las gotas y el reflejo varían entre cuatro ambientes ilustrativos. La postal usa el mes del recuerdo y no intenta reconstruir el tiempo meteorológico de aquel día. El gorro y la guirnalda pertenecen a diciembre.

La postal recibe el año, el mes y la elección de oso. El SVG decorativo tiene entre 90 y 95 elementos, independientemente de la cantidad de movimientos. No hay relojes de JavaScript, fotos externas ni solicitudes de datos adicionales. El cronista se detiene fuera de la pantalla y la postal sigue legible sin movimiento.

## Comprobaciones

- Con los datos de prueba de `largo`, recorrer 2021–2026. Revisar también la cuenta vacía, una compra, varias compras en un día y un año sin actividad.
- `BLOQUE='campamento 84:' node tests/test_ui.mjs` prueba ambos perfiles, el teclado, el regreso de la película, el bosque, una edición sin cambiar los sats, la retirada de compras y el lector a 320 px.
- Se probaron 24 combinaciones de dimensiones, temas y efectos. La revisión de noche reveló que se ocultaban los ojos de las poses sin expresión de sueño. Solo se esconden ahora cuando hay párpados para sustituirlos. En las cuatro revisiones del bosque abierto con axe se corrigió la coincidencia de los rótulos de mes con su nombre accesible.
- La [prueba de salida](#prueba-de-salida) incluye la restauración de la base temporal. Las mediciones en Chromium se recogen abajo y en el [88](88-rendimiento-del-valle.md).

## Medallas y cartas

La línea de tiempo admite filtros de etapas, constancia, compras extra y cartas abiertas. Mantiene el orden y señala el primer momento de cada año. Las cartas se sitúan en su fecha efectiva de apertura en El Salvador. El filtro solo se ofrece si hay alguna abierta y el cuerpo se consulta en el diálogo existente. Incluso cuando el administrador conoce el texto de una carta sellada, su fecha futura y contenido quedan fuera de la línea.

En Historia y Resumen, tocar una medalla ganada abre una lámina con la sierra y la familia. Los picos cobrizos cuentan compras y los abetos de esmalte verde distinguen tiempo. Se conservan las cantidades y criterios de `medallas`. La aportación que cruzó el hito y el saldo al final del día se muestran por separado. Si hay película, el botón lleva a la fecha y el foco vuelve a la insignia al cerrar. Las medallas futuras siguen siendo informativas.

En Chromium se revisaron las medallas a 320, 390 y 1080 px y las secciones de la línea a 320, 390, 1180 y 1440 px. El bloque 84 cubre aperturas y filtros, teclado y película. La suite de lógica incluye la apertura cerca de medianoche UTC y comprueba que el texto privado queda fuera de la cronología.

## Anuario y familia

En la portada se puede elegir Mayor, Pequeño o Mameluco y cuatro tonos de pañuelo. La clave local `libro.album.cronista` conserva únicamente esas dos opciones del dispositivo. Se validan al volver. Si se bloquea el almacenamiento, el cambio dura la visita.

En Historia se abre el anuario del año elegido. El menú admite flechas, Inicio, Fin y tabulación. Las opciones cambian la parte inferior sin perder la ilustración.

- **Resumen** destaca el saldo, su variación y los flujos en sats. La altura de las cumbres equivale a lo comprado cada mes, desde cero hasta el mayor del año. La selección inicial señala el máximo, o el último mes si el año no tuvo compras. Tocar un pico o usar las flechas revela mes, compras, salidas y saldo. El dibujo recibe proporciones y el número de años previos con compras. Cada uno de los primeros cinco deja huella en la arboleda, los tres primeros incorporan casas y con dos se conserva el puente. Esta primera aplicación de E1 es propia del anuario.
- **Familia** muestra hasta ocho iniciales de cuentas activas hoy en el maquilishuat, con el total de personas al pie. Las cartas abiertas en el año pueden releerse en su diálogo. Las firmas y piedritas se cuentan cuando existen. Las fechas se agrupan por el calendario de El Salvador. Nunca se dibujan nombres ni se incluye texto privado en la lámina.
- **Meses** muestra saldo inicial, cambio neto y una fila por mes transcurrido. En pantalla pequeña se reordenan las mismas celdas con sus rótulos. Las compras vigentes suman, las ventas y gastos restan. Una comisión registrada como gasto se descuenta una sola vez.
- **PDF** abre la impresión del navegador desde cualquiera de las secciones. Incluye las cifras financieras y todos los meses en papel, con un título limitado al año, sin iniciales, notas, nombres, cartas ni controles. Si el navegador añade encabezados o pie con la dirección, se pueden desactivar en la impresión. La preferencia del cronista no viaja con la copia de la base.

Las [primeras huellas y el marcapáginas](91-recuerdos-y-atajos.md) amplían Familia y permiten volver al último año leído desde el menú.

## Prueba de salida

`PRUEBA_RESTAURAR=1` en el servidor de pruebas crea una copia desde la base temporal de SQLite con `backup.run`, la restaura a otro archivo con `backup.restaurar` y arranca sobre ese archivo. Se compara la misma serie determinista de movimientos del escenario `largo` con la del servidor original. En el navegador se contrastan la lista de días, el SVG de la postal y la orilla, el árbol, las medallas, las cartas disponibles y las cifras mensuales. La prueba también reconstruye el 3 de junio de 2024 en la película, corrige una fecha y retira una compra.

Los PDF de prueba en Chromium a 320, 390 y 1120 px ocuparon una página A4. La extracción de texto y metadatos comprobó totales, doce meses y exclusión de los datos familiares. Se revisó la página renderizada y se ejecutó axe en los tres menús y el selector de cronista. Se ensayaron además las tres secciones en las 24 combinaciones de hora, tamaño y tema con 1 GB simulado y movimiento reducido. Sin desbordes laterales ni animaciones activas en esa configuración.

## Medición del anuario abierto

En Chromium sin pantalla a 1280 × 980, la muestra de cuadros con el libro de prueba `largo` dio 12,7 y 17,3 FPS con desenfoque. Solo pausar animaciones cubiertas dio 14,2. Retirar el filtro de desenfoque dio 61,5. Se sustituyó el filtro en Historia por un velo oscuro y se pausa la postal tras el diálogo. En una segunda pasada con el cambio aplicado, 46 cuadros por muestra, la página con SVG dio 61,1 FPS, 10,9 MiB de memoria JS usada y 833 ms de carga. Con el lienzo Pixi presente dio 60,2 FPS, 10,1 MiB y 567 ms. Se contaron 397 elementos en el anuario del escenario y cero animaciones activas al simular una pestaña oculta. El árbol y las nubes descansan también al desplazarlos fuera del anuario.

La medición corresponde al diálogo de Historia en el equipo de pruebas. La aceleración física de la montaña y el consumo sostenido de una pantalla de TV se miden aparte en el 88.
