# La estación y el calendario

Los siete [campamentos 219 a 225](219-decimotercera-expedicion.md) dieron pie a seis más durante el recorrido con el libro de muestra.

| Campamento | Qué se comprueba | Estado |
| --- | --- | --- |
| 226 · El retiro completo | Un corte de red entre el traslado y su comisión | Pruebas de API y de navegador |
| 227 · El calendario de la red | Una lectura más breve de la emisión, la dificultad, el millón y el halving | Probado de 320 a 1,920 px |
| 228 · El tren de carga | Comparar la ocupación y las comisiones, calcular los sats sin perder las unidades | Probado de 320 a 1,920 px |
| 229 · El día del hito | El halving y el millón en la plaza con sus propias señales y movimiento regulable | Probado con cuatro tamaños, teclado y tres niveles de efectos |
| 230 · La misma noche en todo el valle | La luna, los eclipses y las Gemínidas en las cuatro paradas del pueblo | Probado de 320 a 1,440 px |
| 231 · Mientras visitas el pueblo | Evitar el trabajo del paisaje de fondo y conservar el movimiento de la plaza | Medido en Chromium y probado en SVG y WebGL por software |

## 226 · El retiro completo

Se reprodujo el fallo al enviar un retiro a una wallet y cortar la respuesta después de que el servidor lo escribiera. Como el gasto se anotaba en una segunda petición, la comisión podía quedarse sin registrar. La previsión en la hoja tampoco la descontaba.

- Ahora el formulario calcula el saldo de Quantfury con los sats recibidos **más** la comisión. Si la suma se pasa o falta la cotización para calcular el gasto, el retiro con comisión permanece en el borrador.
- El servidor guarda el traslado, el gasto, la auditoría y el recibo en la misma transacción. Los clientes anteriores siguen admitidos. Un servidor anterior rechaza el retiro con comisión incluido en la petición nueva, evitando un guardado parcial.
- Con la hoja abierta, el reintento conserva el precio del primer intento. El servidor reconstruye la respuesta con las filas vigentes. No vuelve a crearlas.
- Una vez anotados, el retiro y su gasto conservan la independencia que ya tenían. Si después se anula solo una de las partes, el recibo pide revisar Movimientos. La comisión de un traslado **entre dos wallets** sigue vinculada al traslado y se anula con él.
- La migración 26 añade `recibos_retiro` con los dos identificadores necesarios para recuperar la respuesta. Nada se empareja por precio, fecha o importes. Los asientos anteriores, la representación de los traslados y los archivos CSV permanecen intactos.

### Pruebas con el libro de ejemplo

`tests/test_envios.py` cubre dos peticiones simultáneas, una clave de reintento con datos distintos, la anulación en los dos órdenes, el saldo exacto y el caso de un sat de más. `tests/test_api.py` comprueba la actualización de la base desde la versión 24, el arranque repetido y la restauración. `tests/recibo_retiro.mjs` corta la respuesta en Chromium, modifica el precio y reintenta. Comprueba además el saldo disponible y el aviso de una anulación parcial.

## 227 · El observatorio de la emisión

El sol del arco avanza con la emisión calculada a la altura del bloque. El telescopio y las estrellas solo se animan cuando el observatorio está a la vista, con efectos completos y sin preferencia de movimiento reducido. Si falla el archivo de ilustraciones, quedan el relieve de reserva, las cifras y todos los controles.

Tocar la era despliega una tabla con el primer bloque y el subsidio de cada era. Se calcula al abrirla, a partir de las reglas de emisión que ya usa el libro. La fila actual se distingue en pantalla y para lectores. Al llegar un halving se actualiza la tabla abierta sin cambiar el foco.

El engranaje indica el ajuste de dificultad, la bandera señala el millón y la moneda partida acompaña el halving. Las fechas son estimaciones. El porcentaje de cada hito se calcula a partir de los bloques que faltan. Así, en el bloque 999,999 figura **99 %** hasta que llegue el millón, aunque el dato redondeado del nodo ya sea 1. Los tres renglones se conservan cuando no cambian los datos ni las fechas.

### Medidas de la sección abierta

Altura en píxeles CSS con el mismo libro de muestra en Chromium. En ambos casos el primer nivel de detalle está abierto. La tabla histórica opcional queda plegada para esta comparación.

| Ancho de ventana | Antes | Con observatorio |
| --- | ---: | ---: |
| 320, letra muy grande y contraste alto | 1,076 | 977 |
| 390 | 756 | 574 |
| 768, sin el módulo de arte | 545 | 370 |
| 1,280 y 1,440, columna lateral | 714 | 605 |
| 1,920 | 545 | 369 |

`node tests/calendario_red.mjs` comprueba el teclado, el foco, las fechas ausentes, el cambio de era, los porcentajes límite, el movimiento y el ancho útil. Incluye axe con el historial desplegado.

## 228 · El tren de carga

La estación muestra los primeros cuatro bloques propuestos como máximo. La cifra del encabezado cuenta **toda** la cola estimada por el nodo. Cada vagón muestra la mediana en sat/vB y lleva lingotes hasta su fracción de ocupación. Al tocarlo o usar las flechas se consultan el porcentaje y las transacciones. La elección sigue esa posición de la cola al actualizar los datos.

Las tres tarifas por plazo de la calculadora son estimaciones distintas de esas medianas. Las barras se dibujan en proporción a la mayor, sin exagerar las más pequeñas. Hay tres tamaños de ejemplo y un campo para un valor exacto en bytes virtuales. El resultado se redondea al sat superior. La consulta permanece en la página, sin elegir transacciones ni escribir en el libro.

- Se conservan la selección y el foco si la cola cambia. Cuando desaparece una parte, el foco pasa a la opción disponible más próxima.
- Los controles y los números funcionan también si no llega la ilustración. El farol se mueve con todos los efectos mientras la vía se ve en pantalla.
- Se anima el enganche sobre la tarifa. El precio se mantiene opaco. El primer fotograma tenía un contraste de 4.21 a 1 y ahora los colores dan 11.32 a 1. La prueba congela la animación al inicio y pasa axe en ambos temas.
- La explicación del minutero se consulta al abrir el viaducto. Con el libro de ejemplo a 390 px, Pulso con sus detalles cerrados mide 776 px de alto.

`node tests/tren_de_carga.mjs` recorre 320, 390, 768, 1,440 y 1,920 px. Comprueba la altura de la carga y la posición de las ruedas, los identificadores de los dibujos, las flechas, el toque, el foco, la cola vacía y las cifras extremas con letra grande. Incluye axe en móvil. El control de ancho del panel mide también las fechas y distingue el marco visible del paisaje de carga de los trazos que se recortan en su interior. `node tests/pulso_valle.mjs` comprueba el conjunto con las tres tarifas y el cambio de conexión.

## 229 · El día del hito

En **Gráficos → Pulso de la red → Emisión y próximas fechas** se puede tocar cada fecha o abrirla con Intro o espacio. Solo la postal desplegada construye su SVG. Los números, los porcentajes y los avisos siguen en texto. Las ilustraciones tienen un prefijo distinto en el calendario, la sala y el almanaque para que sus degradados coexistan.

| Fecha | Qué cuenta la postal | En el valle |
| --- | --- | --- |
| Ajuste de dificultad | Un reloj con dos engranajes recuerda la media de diez minutos por bloque. | El reloj es ilustrativo. La estimación procede del nodo. |
| Bloque 1,000,000 | Un osezno pilota el globo del millón. | El globo llega a la plaza, el almanaque incorpora el día y la celebración estrena medalla. |
| Halving | Cuatro de ocho faroles se encienden sobre una montaña partida entre el día y la noche. | La plaza y el almanaque comparten ese cielo. El cartel de la fuente sigue disponible para las fiestas familiares. |

### Del nodo a la plaza

La consulta de una fecha futura es local y deja intactas las marcas de celebraciones vistas. El botón **Ir a la plaza** requiere que el nodo esté al día, que haya alcanzado la altura del hito y que su hora corresponda al día de El Salvador que se está viendo. Se descartan duplicados y horas futuras. Al cerrar se vuelve al aviso en Gráficos.

Si el hito se produjo a partir de las 18:00, el nodo puede enviarlo también a la mañana siguiente. La tarjeta, el aviso y la TV distinguen «ayer» de «hoy» y el almanaque conserva la fecha de origen mientras el nodo la suministre. El cambio de día no alarga el vuelo del globo.

Una misma comprobación de altura, hora y estado alimenta el aviso, la TV, la montaña, su farol, el almanaque y la plaza. Si el bloque lleva una hora adelantada, la fila puede mostrar que alcanzó la altura. Espera al reloj del nodo para anunciar la fecha. Cuando una fiesta espera detrás de un diálogo, se vuelve a verificar antes de marcarla como vista. Se conserva el respaldo manual del halving.

Durante el reparto de pan, la condecoración se coloca a la izquierda de la fuente. Así quedan a la vista el ciclista y su canasta. Las animaciones nuevas respetan la preferencia de movimiento reducido y los niveles de efectos.

### Que la fiesta se vea

Una regla compartida con el panel de la red cambiaba la posición fija de la tarjeta a relativa. A 390 px, el mensaje existía en el documento a 3,721 px del inicio de la página. Ahora la tarjeta tiene su propia clase y se coloca bajo el saldo, incluso después de girar el teléfono. La simulación se identifica con «Vista previa · No se guarda». En una pantalla de 568 × 320, el límite inferior medido fue 250 px y la navegación comenzó a 256 px.

En el calendario, cambiar de postal cierra la anterior y mantiene el título de la elegida a la vista. En horizontal, dibujo y explicación comparten una fila. La prueba gira la pantalla a 844 × 390 y abre cuatro veces las fechas para detectar cruces con la cabecera y el menú inferior.

### Comprobaciones con datos de muestra

- `node tests/pulso_valle.mjs` cambia la hora al mediodía, al ocaso y de noche. Comprueba la fase lunar de la montaña en el andén y la vía de carga. Al volver a Gráficos, la estación recupera la luz actual. Aprovecha el reloj del valle, sin temporizadores propios.
- `node tests/fiestas_red.mjs` comprueba las tres postales, el enfoque al cambiar la información, el acceso a la plaza, las marcas de lectura y la coincidencia con el panadero y el tren de Navidad. Incluye 320, 390, 768 y 1,440 px, los tres niveles de movimiento y axe.
- En la guía de estilo, **Día**, **Ocaso** y **Noche** recorren la estación y una postal diferente por turno. Cada dibujo usa los mismos módulos del libro, con cifras de ejemplo y sin consultas a la API. La guía solo está disponible para quien administra el libro.
- `node tests/test_lib.mjs` comprueba la fecha local, la medianoche de Año Nuevo, las alturas, los duplicados y la coincidencia con otras fiestas del calendario.
- `node tests/undecima_plaza.mjs` recorre la plaza y las celebraciones de muestra. Comprueba la posición del mensaje respecto al saldo y al menú, y la separación entre la medalla y el texto. Se puede repetir la experiencia desde **Tu cuenta → Estado del sistema → Probar la celebración**.

## 230 · La misma noche en todo el valle

En la plaza y las tres calles quedaba un sol amarillo al hacerse de noche. El pueblo y el andén ahora toman la franja del cielo de la montaña. El ocaso comienza a las 16:30. La misma función dibuja la fase de la luna, los mares y el conejo cuando corresponde. Durante los eclipses del calendario, la parte iluminada toma un tono cobrizo.

En la escuela, el sol y la luna se ven a la derecha del molino, fuera del recorrido de las aspas. Sobre el volcán aparecen Orión y las Pléyades de noviembre a marzo y el Alacrán de mayo a agosto. El resto del año queda libre ese claro del cielo.

Las noches del 13 y el 14 de diciembre, de 19:00 a 05:00, se ven las Gemínidas si el cielo lo permite. Dos estelas se alternan detrás de la sierra. Con movimiento reducido o menos efectos queda un trazo quieto. La guía incluye el fenómeno en el relato de la parada. Al consultar el tiempo se pausa la animación de la plaza.

El cambio de media hora actualiza solo la luna mientras se conserve la escena. El tren sigue su viaje y el foco permanece en la torre. Si se vuelve al día siguiente a la misma hora, la estación responde al cambio de fecha aunque el reloj marque la misma media hora. Se usan los avisos del valle y las animaciones de CSS, sin temporizadores nuevos.

### Comprobaciones con datos de muestra

- `node tests/cielo_pueblo.mjs` recorre las cuatro calles a 320, 390, 768 y 1,440 px. Cubre los cambios de estación, el eclipse, la madrugada del 15, la separación de las aspas, el foco de las luces y los modos de movimiento y privacidad.
- `node tests/pulso_valle.mjs` compara la fase en el andén y la montaña. Cambia de fecha sin salir de la misma media hora y comprueba el comienzo del ocaso.
- `CAPTURAS=/tmp/portafolio VISTA=04 node tests/portafolio.mjs` obtiene el Observatorio completo a 2,800 × 2,220 px y comprueba que la última línea cabe en la hoja.

## 231 · Mientras visitas el pueblo

Con la plaza abierta seguían corriendo las animaciones de la montaña que se ve al fondo. Al entrar al pueblo se pone en pausa la animación CSS de la montaña, del lago y del animal de acceso a Fauna. Los dos últimos tienen su propia capa fuera de la montaña. La sierra WebGL conserva el lienzo, las texturas y la posición del reloj. Si cambia la hora, el clima o el tren se actualiza la imagen, sin volver a arrancar el bucle hasta que se cierra el pueblo. La fuente, los habitantes, los vagones y las estelas de la calle siguen en movimiento.

En una ida rápida al mercado se podía repetir la llegada del tren. Al dejarlo en el límite exacto del túnel, Chromium devolvía un avance de `0.5999999999999999`. Se deja el convoy un milisegundo dentro del túnel. La vuelta conserva el viaje y el saludo.

### Medición local

`node tests/diagnostico_pueblo.mjs` abre la plaza con el libro de ejemplo y el motor SVG. Espera a que terminen las entradas, mide dos veces durante 3.2 s por estado y muestra también el percentil 90 del intervalo entre cuadros. La primera y la última pasada aplican la pausa. Las dos intermedias dejan correr el fondo para comparar el mismo dibujo, día y tamaño de pantalla.

| Ventana de Chromium y densidad | Animaciones activas en el fondo | Animaciones de la plaza | Sin pausa, fps | Con pausa, fps |
| --- | ---: | ---: | ---: | ---: |
| 430 × 873 a ×3, noche | 58 → 0 | 13 | 59.7 y 55.7 | 60 y 59.1 |
| 1,440 × 966 a ×1, ocaso | 52 → 0 | 11 | 8.1 y 8.4 | 29.7 y 29.2 |
| 1,440 × 966 a ×3, noche | 60 → 0 | 13 | 9.8 y 9.4 | 37.7 y 34.2 |

La diferencia se aprecia mejor en el escritorio emulado. En el teléfono emulado se sostiene el ritmo de la pantalla con menos animaciones de fondo. El banco cuenta los fotogramas que solicita el navegador. No mide el consumo de batería.

Prueba de laboratorio con dos núcleos y renderizado por software. Los resultados cambian con el equipo y la carga del sistema. La resolución se simula. Queda pendiente repetir en aparatos físicos, en particular con ahorro de batería.

- `node tests/travesia_estacion.mjs` comprueba seis tamaños entre 320 y 2,560 px, el paso por el mercado, la lluvia, las preferencias de efectos y el regreso a la montaña.
- `PIXI=1 node tests/travesia_estacion.mjs` verifica el mismo recorrido con WebGL por software. Se comprueban el reloj detenido de la sierra, el avance de la fuente y el regreso del tren al cerrar. Los fps no condicionan la prueba.

El recorrido continúa en [Vida en la plaza](232-vida-en-la-plaza.md).
