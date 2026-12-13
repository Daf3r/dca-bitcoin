# Octava expedición · La imprenta y el bosque

12 de diciembre de 2026 · La rama `rediseno/octava-expedicion` reúne los [talleres de la séptima](septima-expedicion.md) y 16 campamentos nuevos sobre la sexta. Comparar con la versión que se instaló desde el PR 158. La rama no cambia las cuentas, las reglas del saldo ni la base de datos.

## Recorrido por la app

En **Resumen**, despliega **El Diario del Libro**. La posición en la montaña sigue la altitud. En **Movimientos**, toca una compra y observa el tramo y el sello. El icono del oso cambia al abrir una venta o un traslado. Prueba también con una cuenta de lectura.

En **Historia**, abre **Certificado de altitud** y prueba **Leer en texto**. Entra en **Tronco** y elige el primer mes o el último. **Ver crecer el árbol** abre el taller. Desde ahí, usa **Otra obra** para ver la misma fecha en la constelación. El álbum de la tele también muestra las nuevas estampas al explorar la obra.

## Campamentos implementados

| N.º | Apartado | Cómo comprobarlo |
| --- | --- | --- |
| 165 | Desplazamiento | La capa del cielo, la sierra lejana y la intermedia mantienen sus velocidades. Baja, gira el teléfono y vuelve a subir. Las referencias se renuevan al redibujar y la altura se vuelve a leer al cambiar el tamaño. |
| 166 | Medición | Si hubo tirones, el detalle de «Medir este aparato» indica cuántos empezaron con la montaña visible. Se conserva el formato del informe copiable y el de la API. |
| 167 | Tabla | El diálogo anuncia el total y el límite. Una tabla cerrada libera el fragmento de hasta 600 filas al ocultar la página. La abierta se conserva. La prueba de memoria del 152 en un Android físico sigue pendiente. |
| 168 | Certificado | El oso de la medalla preside el diploma. La roseta se concentra en el lacre. El texto alternativo ofrece el saldo legible a tamaño normal. La cuenta de lectura no ve el nombre del titular. |
| 169 | Diario | Portada con el oso cronista, el sendero y el punto de altitud. La viñeta del pronóstico en dos columnas sigue el ciclo ficticio del Diario. Se conserva la lectura en voz alta. |
| 170 | Comprobantes | Tres cabeceras ilustradas con moneda, cartera o sobre. La fecha, el importe y el tipo siguen disponibles como texto. Solo las compras muestran el avance en la etapa. |
| 171 | Tronco | Corte en madera de miel con brotes y sotobosque. Siguen siendo seleccionables los meses del primer año y después los años. |
| 172 | Constelación | Astrolabio, nebulosa y estrellas con más espacio en libros cortos. El taller y el planisferio parten de las mismas posiciones normalizadas. |
| 173 | Piedras | Se apilan sobre una roca con musgo a la luz del atardecer. La marca sigue el contorno de cada piedra, incluidas las agrupadas. |
| 174 | Manta | Bastidor con bordados sobre cada semana activa y cruz para las extras. La primera hilera se amplía y los hilos cuelgan desde el final real de cada columna. |
| 175 | Estratos | La cabaña, los pinos y la cascada siguen la altura de las capas. La parte ilustrada deja pasar los toques a los meses. |
| 176 | Partitura | Clave de sol y papel con filetes. Se dibuja tanto por día como por semana y mes, incluida la semana ampliada. El sonido sigue los datos originales. |
| 177 | Primera y última pieza | Dos viñetas con fecha saltan directamente a los extremos de una obra. Desaparecen si solo hay una pieza. El teclado y la barra se mantienen sincronizados. |
| 178 | Película del ascenso | La familia tiene una cabina nueva con una ventana más alta. Conserva las expresiones de madrugada. |
| 179 | Pasaporte | El sello de la semana lleva una miniatura con cielo estacional, pinos y la altitud de esa semana. Se comparte con la celebración y el comprobante. |
| 184 | Diario y medallas | En escritorio, si hay constancia y faltan los paneles de ganancia y distribución, las medallas ocupan el espacio libre junto al Diario. El botón conserva el foco al pasar de una columna a otra. En móvil y «Todo junto» conservan su sitio. |

## Rendimiento y pruebas

En Chromium sobre Linux, con el libro ficticio de portafolio, 430 × 873 a densidad 3, motor SVG y efectos completos, se instrumentaron 104 eventos de ida y vuelta. Se midieron las consultas a `.par` del contenedor y los accesos a `offsetHeight` de la escena ya montada. Al comparar el código de la sexta con el cambio del 165, ambas cuentas pasaron de 104 a 0. Había 58 animaciones en ejecución al comenzar cada recorrido. La prueba automatizada breve repite la comprobación de operaciones y verifica la rotación y la reactivación de efectos.

Estas cifras cuentan operaciones en un navegador de prueba. Faltan mediciones de fotogramas y consumo en iOS. El ahorro de batería puede limitar la cadencia de la página incluso en reposo. Comparar pasadas con el mismo modo de energía y copiar también la frase de tirones del detalle, si aparece. Un intervalo puede contar como tirón y como pausa de más de 50 ms, por lo que no se suman.

En la entrada, el dibujo de montaña ya no importa las poses que solo se usan al abrir una bandera dentro del libro. El Diario conserva el punto de avance y el tamaño de la lámina mientras está plegado. El resto del dibujo se monta una sola vez al acercarse y se actualiza si cambian la altitud o el clima.

- `node tests/octava_imprenta.mjs` cambia entre 900, 1100, 1440 y 1240 píxeles para comprobar la posición de las medallas y el foco. También recorre las tres piezas, las seis obras y los atajos a 320, 430 y 1240 píxeles. Usa los dos temas, el ajuste de letra muy grande y la opción sin animaciones. Con `CAPTURAS` guarda imágenes de la muestra.
- `node tests/quinta_pauta.mjs` comprueba el atril ampliado en 873 × 430 y 667 × 375, con letra normal y muy grande. El margen de la ilustración se reduce al girar para dejar visibles las acciones de la nota. Las dos viñetas de fechas ocupan una fila propia debajo.
- `node tests/septima_galeria.mjs` cubre los talleres, la salida con teclado, las banderas y el mismo día entre obras con libros de una compra y de miles.
- `node tests/octava_desplazamiento.mjs`, `node tests/tercera_medidas.mjs` y `node tests/sexta_lector.mjs` comprueban las capas, el detalle local de tirones y el ciclo de la tabla.

Los [campamentos 117, 145 y 149](pruebas-aparatos.md) siguen abiertos para comprobar los equipos reales, el ahorro de batería y la navegación de tablas con VoiceOver y NVDA. La comprobación automática de etiquetas y foco solo cubre una parte del 149.

## Para la siguiente expedición

Se mantienen las propuestas 151–153 y 163–164. Estas ideas nuevas quedan fuera de esta entrega.

| N.º | Idea | Criterio para darla por hecha |
| --- | --- | --- |
| 180 | Imprimir el diploma | Verificar A4 y carta, con vista previa local, nombres largos y control para ocultar identidad y cantidades. |
| 181 | Calendario de sellos | Recorrer por trimestre y saltar al comprobante de la semana sin perder el foco al regresar. |
| 182 | Archivo del Diario | Permitir releer ediciones sin inventar precios ni sucesos para fechas sin datos. |
| 183 | La escena con ahorro de batería | Contrastar las pausas del valle y las del resto del recorrido a la misma cadencia. Vincular el resultado al motor real al inicio y al final de cada pasada. |
