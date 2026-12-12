# Campamento 84 · El álbum del valle

El álbum vive en Historia, entre la cinta de cifras y la cordillera. Al abrir el libro por primera vez con compras empieza por el año actual. Los botones de año admiten flechas, Inicio y Fin. Al volver a un año se recuerda la fecha elegida durante esa visita. Si una edición la quita se elige el último día de compra disponible. Al vaciar el libro se descartan las fechas. Una pausa anual tiene su propia página.

## Qué se guarda

El álbum se reconstruye a partir de los movimientos vigentes. `aniosTronco` proporciona los mismos totales que la cordillera. `diasDeCompra` suma las compras de un día, incluidas las extra, y deja las salidas fuera del total comprado. `bosqueDelAnio` agrupa los días hasta el mes actual. El bosque se monta al abrirlo y se desmonta al plegarlo. Un pino abre el último día de compra del mes. «Ver ese día» sitúa la película existente en esa fecha. Los años sin compras conservan su lugar y las salidas se indican por separado.

## Cómo se dibuja

El cronista usa las piezas del 77. El interior, borde y pelaje de cada oreja forman un grupo independiente. La mano lleva el lápiz sobre el cuaderno y al cambiar de mes se vuelve la hoja. La luz, las nubes, las aves, las gotas y el reflejo varían entre cuatro ambientes ilustrativos. La postal usa el mes del recuerdo y no intenta reconstruir el tiempo meteorológico de aquel día. El gorro y la guirnalda pertenecen a diciembre.

`arte-postal.js` solo recibe el año y el mes. El SVG decorativo tiene entre 90 y 95 elementos, independientemente de la cantidad de movimientos. No hay relojes de JavaScript, fotos externas ni solicitudes de datos adicionales. El cronista se detiene fuera de la pantalla y la postal sigue legible sin movimiento.

## Comprobaciones

- Con los datos de prueba de `largo`, recorrer 2021–2026. Revisar también la cuenta vacía, una compra, varias compras en un día y un año sin actividad.
- `BLOQUE='campamento 84:' node tests/test_ui.mjs` prueba ambos perfiles, el teclado, el regreso de la película, el bosque, una edición sin cambiar los sats, la retirada de compras y el lector a 320 px.
- Se probaron 24 combinaciones de dimensiones, temas y efectos. La revisión de noche reveló que se ocultaban los ojos de las poses sin expresión de sueño. Solo se esconden ahora cuando hay párpados para sustituirlos. En las cuatro revisiones del bosque abierto con axe se corrigió la coincidencia de los rótulos de mes con su nombre accesible.
- Queda por comparar el libro restaurado con el original en una base de prueba. La restauración física y el consumo de teléfonos reales requieren pruebas independientes.

## Medallas y cartas

La línea de tiempo admite filtros de etapas, constancia, compras extra y cartas abiertas. Mantiene el orden y señala el primer momento de cada año. Las cartas se sitúan en su fecha efectiva de apertura en El Salvador. El filtro solo se ofrece si hay alguna abierta y el cuerpo se consulta en el diálogo existente. Incluso cuando el administrador conoce el texto de una carta sellada, su fecha futura y contenido quedan fuera de la línea.

En Historia y Resumen, tocar una medalla ganada abre una lámina con la sierra y la familia. Los picos cobrizos cuentan compras y los abetos de esmalte verde distinguen tiempo. Se conservan las cantidades y criterios de `medallas`. La aportación que cruzó el hito y el saldo al final del día se muestran por separado. Si hay película, el botón lleva a la fecha y el foco vuelve a la insignia al cerrar. Las medallas futuras siguen siendo informativas.

En Chromium se revisaron las medallas a 320, 390 y 1080 px y las secciones de la línea a 320, 390, 1180 y 1440 px. El bloque 84 cubre aperturas y filtros, teclado y película. La suite de lógica incluye la apertura cerca de medianoche UTC y comprueba que el texto privado queda fuera de la cronología.
