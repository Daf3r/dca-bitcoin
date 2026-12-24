# 79 · Paseo por el pueblo

> Desde el [494](494-metas-y-pueblo-en-3d.md) las cuatro vistas son fotos del valle en 3D, por capas. Lo que hace cada una sigue igual.

Tocar la calle del valle o elegir «El pueblo y mi casa» en la cuenta abre cuatro vistas ilustradas. También se puede fijar como acceso rápido. Solo se dibuja la parada activa y al cerrar se libera la lámina.

- En la plaza hay una fuente, la banca, los faroles y la iglesia. Al llover por la tarde, los osos se reúnen bajo el alero (N7). La plaza tiene sus propias visitas, sin alterar el calendario de los vecinos de la portada.
- En el mercado hay una pupusería con el comal caliente, un café y una tienda de fruta.
- En la escuela hay una biblioteca de patio y un molino que acompaña la lectura.
- En «Mi casa» se pueden probar cuatro pinturas, tres tejados, dos jardines y dos mascotas. Los cambios solo se aplican con «Guardar casa». «Restablecer» quita la personalización. La elección se guarda en el dispositivo, sin consultar ni escribir en el servidor. En la portada cambian la pintura y las tejas de la primera casa. Los detalles pequeños del patio, el buzón y la mascota se ven en la visita. Cada cierto tiempo aparecen tejados al fondo y crece el jardín. Las casas del fondo corresponden al primer mes y a los meses 3, 6, 12 y 24 desde la primera compra. Al compartir el libro aparece una pareja de adornos.

## Prueba de salida

Se conservaron los planos de las casas y los lugares de sus vecinos. Los balcones, las cortinas y la pintura parten de las medidas del marco. La prueba de geometría comprueba la distancia de cada edificio al sendero y coteja las esquinas de la casa elegida con el cálculo original. En el navegador se compararon las puertas, ventanas, tejado, fachada y sendero antes y después de pintar.

Se usó el libro ficticio de un año en Chromium. Se revisaron las cuatro paradas a 320, 390, 622, 844 y 1280 px, con letra muy grande en los extremos, sin desbordamiento horizontal. Las seis revisiones de plaza y casa con axe pasaron. Se comprobó el movimiento reducido, el regreso por teclado, cierre, apertura desde la cuenta, recarga y restauración. En teléfonos cortos se desplaza el formulario completo para que las acciones no oculten las opciones.

Resultados de las pruebas de lógica y del servidor en esta entrega, 1715 y 1707 comprobaciones. La primera prueba del 62 encontró que la cuenta de escritorio alcanzaba 1002 px de alto. Se redujo el espacio entre las secciones y se conservó el tamaño de cada control durante la entrada del diálogo.

La repetición del 62 pasó sus 22 comprobaciones. También pasaron las 14 del 79, las 29 del 68, las 14 del 86, las 21 del 22C y las 23 del 76. Suman 123 comprobaciones de navegador en estos bloques.
