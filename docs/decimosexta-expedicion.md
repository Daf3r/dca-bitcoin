# Decimosexta expedición · El valle desde la sala

## 356 · Abrir el paisaje con el saldo

La montaña y la plaza pueden aparecer mientras se descargan los interiores. El libro sigue decidiendo cuándo están listas la navegación y las tarjetas. Hay un solo ascenso. Una cuenta sin compras, una apertura discreta, una entrada por atajo o una sesión de TV conservan su ruta habitual.

- La portada confirma el rol al recibir la cuenta y respeta el espacio de «Anotar». Al llegar la hoja completa se mide el escenario y se aprovecha un turno libre si el navegador lo ofrece.
- El paisaje y el resto del libro comparten las consultas de banderas, cumpleaños, firmas y fiesta. Si falta una, la carga habitual conserva su último valor disponible. No se duplica la consulta.
- Para reutilizar el dibujo deben coincidir el día, la cuenta, el libro y las medidas. Si cambia la orientación o llega una corrección, manda el dibujo nuevo. Las acciones del paisaje se habilitan cuando ya tienen respuesta.
- Si Historia termina de cargar después de la montaña, recibe las medidas del relieve actual. Al activar las dos orillas desde el pueblo, la torre y el castillo aparecen aunque el primer dibujo ya haya terminado.
- La búsqueda de sitio para las estrellas omite las filas que quedan fuera de alcance. Entre el relieve y el cielo queda un turno para atender la entrada.

### Comprobación

`tests/dieciseis_apertura.mjs` retiene la Galería y comprueba que ya se ven el escalador y la plaza, que ambos se conservan al abrir el libro y que se entra a Piedras. Incluye el giro con una cuenta de lectura y movimiento reducido, una respuesta de error en firmas y la ruta discreta. También se ejecutaron las comprobaciones de los campamentos 305, 343 y 347 en Chromium y WebKit de Linux.

### Primera apertura con caché vacía

Se alternaron la base `e1a418f` y esta versión en Chromium de Linux, con 52 movimientos ficticios, ventana de 412 × 823 y escala 1,75. Se usó un contexto nuevo para cada apertura. Las cifras son medianas en milisegundos de seis aperturas por versión y perfil. La red limitada simula una latencia de 65 ms y una descarga de 260 kB/s. «Plaza» corresponde al primer cuadro tras dibujar en el lienzo y «Navegación» al momento en que el contenido principal sale de `inert`.

| Red | Versión | Saldo | Escalador | Plaza | Navegación | Tarjetas de Resumen |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Limitada | Base | 1206 | 5432 | 5926 | 5032 | 5492 |
| Limitada | 356 | 1202 | 4140 | 4310 | 5353 | 5500 |
| Local | Base | 552 | 1516 | 1829 | 1176 | 1567 |
| Local | 356 | 544 | 1521 | 1812 | 1318 | 1576 |

En la red limitada se ve el escalador 1,29 s antes y la plaza 1,62 s antes. El saldo y las tarjetas se mantienen a menos de 10 ms de sus medianas anteriores en ambos perfiles. La navegación se habilitó 321 ms más tarde con la red limitada y 142 ms más tarde en local. La diferencia de la plaza en local fue de 17 ms. Conviene comprobar en un dispositivo real el tiempo hasta el primer toque en «Anotar» y «Movimientos» tras actualizar la app. Estas medidas corresponden a la apertura y son independientes de los fps al deslizar.

### La silueta del cielo

La cumbre y el cielo usan los mismos cruces de la montaña con cada fila. Los osos se sientan con precisión de un píxel y los astros consultan su cuadrícula de tres píxeles. Al separar dos puntos, si un solo eje ya supera el margen, se evita calcular la distancia. Se conserva el orden de búsqueda. Ordenar las casillas por cercanía añadió trabajo sin una ventaja consistente.

En 16 geometrías de 320 a 2560 px se reprodujeron tres cielos por geometría (Orión, el Alacrán y cielo sin figura). Los 48 dibujos coincidieron con los anteriores. El control de la silueta compara 2750 puntos de ambas cuadrículas con la regla original, incluidos vértices y bordes horizontales.

Se alternaron 18 aperturas por versión en Chromium de Linux con seis tamaños entre 320 y 1920 px, distintas fechas y sin reutilizar la caché. La mediana de la búsqueda de posiciones pasó de 70,3 a 66,3 ms. La del primer dibujo de la plaza fue de 1793 y 1823 ms respectivamente. La variación entre aperturas fue grande, así que esta prueba no demuestra una mejora del tiempo total.

## 357 · La estación del valle

En pantalla grande el último bloque llega a un andén. El jefe de estación enciende el farol al recibir una altura mayor. Los diez pilotos cuentan minutos transcurridos hasta el décimo. La cifra de tiempo sigue avanzando después. El ajuste, el millón y el halving conservan sus estimaciones y su turno cada veinte segundos.

Un viaducto lleva los bloques de la última hora. La locomotora señala el último. El extremo del pueblo es ahora y los postes dividen la hora en seis tramos. Si coinciden varias llegadas, se separan los vagones y se mantienen las marcas en la hora observada. El contador y las marcas incluyen todas las llegadas aunque solo se dibujen quince vehículos. Una hora vacía deja libre la vía. Si el nodo lleva más de tres minutos desconectado, se retiran el andén y el tren.

- Al entrar desde Resumen o girar la pantalla, las tarjetas esperan a que la montaña tenga las dimensiones de TV. Se reprodujo una transición de 1920 × 880 a 1920 × 1080 en la que la estación tapaba el sol durante un fotograma.
- El viaducto evita el camino del escalador, la plaza, el lago y los mandos. Si falta espacio para el rótulo, el tablero incluye el total en su rotación. En los formatos más reducidos se da prioridad a la altura y el tiempo transcurrido.
- Se miden los recorridos del reloj, el apunte, el perfil y la estación juntos. Si un desplazamiento los cruza, pasan directamente al destino. Las piscuchas buscan sitio entre la columna izquierda y la falda.
- El oso, la bitácora y el tren comparten símbolos SVG descargados al entrar en TV. El farol responde una vez por llegada, con efectos completos y el valle a la vista. El reloj conserva las cifras y mueve las agujas con la hora de la sala.

## 358 · El precio durante la sesión

La gráfica aparece al recibir la segunda cotización. Usa el tiempo entre la primera y la última observación disponibles en la sesión, hasta seis horas. Al llegar la medianoche de El Salvador comienza otra serie. La cabecera indica la duración y el rango. Por debajo de un minuto muestra cuántas lecturas hay. Dos cotizaciones iguales dan una línea horizontal.

Al reducir una serie larga se mantienen los extremos locales en orden temporal, el primer valor y el último. Los valores mínimo y máximo se calculan sobre las muestras originales. La vista utiliza los precios que ya recibe la app.

`tests/dieciseis_sala.mjs` simula con un libro de muestra el movimiento de la cabecera, las fechas del nodo, diecinueve llegadas simultáneas, una hora vacía, la desconexión, el cambio de día y los efectos desactivados. La prueba se ejecuta en Chromium. También se ha comprobado en WebKit de Linux.

## 359 · El álbum desde el sofá

Las láminas tienen un horizonte de pinos, cumbres y luces en la orilla. En tema claro amanece. Al recorrer una pieza se conserva su paisaje propio y en alto contraste se retira el decorado. El paso automático comparte el fondo y la lectura breve del álbum.

- Una fila para las páginas y la pausa, otra para explorar, dar un paseo, cambiar el contraste y volver. Las pistas del mando indican la acción disponible y se apartan en formatos reducidos.
- Cada obra muestra un dato y la clave del dibujo. El nombre accesible de la imagen conserva la descripción completa. Al entrar en una pieza se lee su detalle y al salir se recupera la lámina.
- Al girar un teléfono o una tableta, el mando puede ocupar el ancho disponible. «Modo visitas» y «Salir» se mantienen a mano también en el formato más pequeño. La página 10 dispone de margen para el dígito adicional del contador.

`tests/dieciseis_album.mjs` revisa las once páginas del libro de muestra en 1280 × 720, 1024 × 576, 844 × 390, 568 × 320 y 320 × 568. Verifica las seis obras, sus textos accesibles, los márgenes y los cruces con los botones y la ayuda. El barrido local también incluyó formatos casi cuadrados, tema claro y pantallas hasta 3840 × 2160.

## 360 · Las caras del álbum

El Mayor lleva anteojos, el Pequeño una flor y Mameluco una estrella. Comparten retrato en el selector, el escritorio del anuario y las escenas que ya usaban al cronista. Se mueven las orejas, los ojos y el lápiz. La postal mantiene el pañuelo elegido y el clima del mes recordado. Cada versión del escritorio queda por debajo de cien elementos SVG.

La hora azul empieza con el pan en el mostrador. Se baja la persiana y se encienden los faroles. En el muelle, el caminante y el lector se turnan al cambiar la luz. El kiosco y la orilla consultan el calendario del valle, incluida la despedida de Reyes el 6 de enero. El modo de descanso muestra a los tres bajo una manta, sin añadir animaciones ni cambiar la deriva del reloj.

- `tests/dieciseis_album.mjs` comprueba las cuatro fechas que delimitan Navidad, la entrada en reposo y el tamaño de la manta.
- `tests/test_lib.mjs` prueba las cuatro épocas de cada cronista. Se revisaron las postales, los retratos y las preferencias en Historia, la vista del lector y el paseo de TV.

## 361 · El primer toque

«Anotar» y «Movimientos» se habilitan aunque aún falten el paseo por el pueblo, el interior de los refugios y el Observatorio. La fachada elegida se aplica con la primera montaña. El almanaque tiene su propio acceso desde Historia y la portada del Observatorio se puede dibujar en Gráficos sin abrir el informe.

- La preparación de los interiores queda para después del primer fotograma interactivo. Se omite en la tele, con la cubierta puesta, en segundo plano o si el navegador pide ahorrar datos. El botón siempre puede pedir su interior.
- La preparación y el botón comparten la misma petición versionada. Una espera larga se identifica en pantalla. Otro toque, una tecla o salir de la página descartan la apertura tardía. Una descarga fallida conserva el resto del libro disponible.
- `tests/dieciseis_toque.mjs` retiene los tres módulos. Comprueba la fachada, la privacidad, la navegación, el formulario, el foco de regreso al campamento y la apertura del informe. También simula el ahorro de datos con el paseo desconectado.

### Llegar a la meta desde la primera cifra

Si se toca «Faltan…» mientras se prepara el recorrido, el saldo comparte el aviso de espera del pueblo y los refugios. Tras 250 ms aparece «Abriendo la meta…». Al terminar de preparar las paradas se abre el detalle y el foco llega a «A este ritmo». Al cambiar de control, girar la rueda, ocultar el libro o salir de la página se cancela la espera. Una vez cargada la tarjeta el acceso es inmediato.

El saldo sigue arriba aunque la última pestaña abierta sea Gráficos, Historia o Movimientos. El atajo elige Resumen antes de enfocar el detalle, también si se pulsó mientras se cargaba el libro. En «Todo junto» respeta el modo y la pestaña guardada para después.

Si el detalle es más alto que la pantalla, se centra el control enfocado. En horizontal y con letra muy grande, centrar la tarjeta completa podía dejar ese control fuera de la pantalla o detrás de la cabecera. `tests/dieciseis_cifra.mjs` mantiene en pausa la descarga del módulo de cálculos, comprueba el toque y la cancelación, y verifica en vertical y horizontal que el centro del control se puede pulsar.

Si falla la descarga de la hoja de estilos completa, del módulo principal o de una dependencia, la espera termina. Sin los estilos se conserva la portada y se evita abrir las tarjetas con cifras superpuestas y dibujos sin color. WebKit puede emitir «load» con una hoja interrumpida. Se comprueba la última regla de `styles.css` antes de activarla. Las reglas nuevas van antes de `--fin-estilos`. «Recargar» pide de nuevo los archivos afectados antes de volver a abrir la página. En WebKit de Linux una recarga simple podía repetir el error anterior de una precarga sin volver a pedirla al servidor. Ante un segundo corte o tras ocho segundos sin respuesta, se conserva la pantalla y vuelve a ofrecerse el reintento. No hay reenvío de movimientos ni recargas automáticas.

`tests/dieciseis_cifra.mjs` cubre el fallo antes y después del toque, el uso de la cubierta, la unidad, el recuento de consultas y el regreso al libro. También se comprobó en WebKit de Linux un servidor de prueba que respondió una sola vez con HTTP 503 para `app.js`, `lib.js`, `red.js` o `styles.css`, y descargas incompletas de `lib.js`, `app.js` y `styles.css`. Al cortar la hoja por la mitad se recibieron 3 770 reglas. La portada conservó el botón «Recargar» y tras el reintento llegaron las 7 473 reglas y se pudo abrir «A este ritmo».

### La cubierta al medir

«Medir este aparato» usa la misma portada que Resumen. La marca `#discreto` se aplica en ambas entradas antes de pintar. Si se tapan los importes mientras el libro se recupera, siguen cubiertos al recargar. El panel espera a que se quite la cubierta. Una apertura con el saldo oculto no se guarda como una medida visible y se ofrece «Medir otra vez».

`tests/dieciseis_cifra.mjs` interrumpe la hoja completa, deja el reintento en espera, cubre el saldo y termina la descarga en `/medir`. Comprueba el título, la cifra, la lectura accesible, el regreso a una medición visible y que ningún resultado se envía por abrir el panel.

### Anotar antes de que lleguen los saldos

Si se abre la hoja durante la primera carga, el teclado y el borrador están disponibles desde el primer toque. Una lista de wallets todavía pendiente podía interpretarse como una lista vacía. Bastaba corregir el importe para que el borrador perdiese el destino elegido.

- La hoja conserva los identificadores del borrador y del método habitual. Al recibir compras, wallets y traslados, valida el destino, completa el recibo y permite guardar si los importes son válidos. Una lista vacía confirmada sigue permitiendo «Mi wallet».
- Si falla la lectura, «Reintentar» vuelve a consultar el libro. Dos toques seguidos comparten la misma consulta. Solo una confirmación posterior de la persona puede enviar el movimiento.
- Los traslados muestran las cuentas en las fichas y en el recibo. El título breve mantiene el campo de sats en su sitio y conserva el recorrido completo para los lectores de pantalla.

`tests/dieciseis_toque.mjs` demora la consulta inicial y comprueba la preferencia, el borrador, un traslado entre wallets, las respuestas incompletas, el foco y la compra guardada una sola vez en el destino elegido.

En Chromium de Linux se demoró la lista de wallets y se alternaron dos momentos para actualizar la ficha. En doce pares de 320 a 1920 px, con cero a cinco wallets adicionales, la mediana desde el final de la respuesta hasta el siguiente cuadro con las opciones pasó de 141 a 20,5 ms al usar el saldo antes de dibujar el resto de la portada. En los 24 casos se mantuvieron el importe, el foco, la posición del cursor y la altura del campo en pantalla. La medida corresponde a este paso del formulario en laboratorio.

### Comparación con las postales de la sala

En Chromium de Linux se alternaron doce aperturas por conexión con el mismo libro ficticio de 52 movimientos, caché vacía, 412 × 823 y escala 1,75. Cada celda indica la mediana en milisegundos de seis aperturas. En la red limitada se aplicaron 65 ms de latencia y 260 kB/s de bajada.

| Red | Versión | Saldo | Escalador | Plaza | Navegación | Tarjetas |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Limitada | `c802ae9` | 1182 | 4178 | 4357 | 5378 | 5564 |
| Limitada | 361 | 1192 | 4119 | 4312 | 5158 | 5335 |
| Local | `c802ae9` | 612 | 1545 | 1761 | 1347 | 1604 |
| Local | 361 | 607 | 1590 | 1883 | 1454 | 1696 |

En otras doce aperturas limitadas se tocó la pantalla al habilitarse los controles. La mediana hasta ver la hoja de compra pasó de 5664 a 5588 ms y hasta Movimientos de 5756 a 5625 ms, con tres intentos por destino y versión. Son tiempos desde el comienzo de la navegación, incluido el envío del gesto por Playwright.

La mejora se concentró en la conexión limitada. En local hubo dispersión y la mediana hasta la navegación aumentó 107 ms. Queda pendiente comparar la primera entrada y una reapertura en Safari instalado. Se descartó dar la misma prioridad de descarga a todos los módulos porque el primer dibujo de los vecinos pasó de unos 4,3 s a 5,6 s.

## 362 · Una primera cifra más ligera

Al abrir Resumen, `calculos-portada.js` basta para el saldo, la conversión a BTC, la racha, la próxima parada y la protección de la pantalla. `lib.js` reexporta esas funciones. Los informes, la montaña y el comprobante siguen usando la misma implementación. Las rutas de acceso, el modo ambiente y la app comparten la misma versión.

En la primera descarga, los cálculos que espera el saldo pasan de **42 901 a 5 003 bytes** con la compresión del servidor. Cuando se abre todo el libro, ambos archivos juntos pesan 44 182 bytes. El coste de separar las descargas es de 1 281 bytes y una solicitud adicional.

### Medición con caché vacía

Mismas condiciones que en el campamento 361. Se alternaron dos versiones en 12 aperturas con la red limitada a 260 kB/s y 65 ms de latencia. Medianas en milisegundos, seis por versión.

| Versión | Saldo | Escalador | Plaza | Navegación | Tarjetas |
| --- | ---: | ---: | ---: | ---: | ---: |
| `76e7db6` | 1193 | 4150 | 4364 | 5172 | 5368 |
| 362 | 1044 | 4129 | 4293 | 5173 | 5344 |

En otras doce aperturas con un toque real, la mediana desde el inicio hasta ver el formulario de Anotar pasó de 5617 a 5427 ms. Movimientos pasó de 5706 a 5445 ms. Tres intentos por destino y versión. Son pruebas de laboratorio en Chromium, sin extrapolarlas al iPhone ni al sitio desplegado.

En la primera serie local (seis aperturas por versión), la plaza tardó 143 ms más. Al repetir en una serie más larga (14 por versión) esa diferencia cambió de signo. La mediana del saldo pasó de 559 a 564 ms, la del escalador de 1522 a 1513 ms, la plaza de 1781 a 1719 ms, la navegación de 1254 a 1262 ms y las tarjetas de 1581 a 1574 ms. La ventaja reproducible es adelantar la primera cifra en una conexión limitada.

### El primer dibujo de los vecinos

En el primer fotograma de la calle, copiar la luz de una ventana al lienzo visible podía forzar el cálculo de estilos y posiciones de toda la escena. Ahora la calle recibe el dibujo completo en ese mismo cuadro, detrás del sendero. Conserva la resolución, las luces y el ritmo de paso. La prueba de apertura valida tanto el momento de la copia como el orden de las capas.

En 24 aperturas alternadas frente a `a3c9330`, el tiempo de la primera llamada a `drawImage` pasó de una mediana de 3 ms con red limitada y 6 ms en local a menos de 0,5 ms en ambos casos. Dos de las seis aperturas locales del control habían tardado 59 y 74 ms en esa llamada. El tiempo de aparición de la plaza pasó de 4282 a 4226 ms en red limitada y de 1796 a 1818 ms en local. La mejora comprobada es evitar la lectura de geometría durante la copia. El tiempo total de apertura sigue variando entre muestras.

### Si la TV ya está a oscuras

En una apertura directa de noche, el fundido de la pantalla podía terminar antes que el paseo de entrada. La niebla aún tenía un cuadro pendiente, la familia terminaba de aparecer y el lienzo de los paseantes seguía activo. Al apagarse la pantalla se cierra el recorrido en la altura correcta y se paran esas tres fuentes de trabajo. La transición visible conserva sus 2,6 segundos. Al despertar vuelve el movimiento.

`tests/dieciseis_reposo.mjs` comprueba el momento del apagado, fuerza una llegada tardía, cuenta los cuadros del pueblo y despierta la pantalla con el teclado. Antes de la corrección detectó el fundido de los osos a los 450 ms y una actualización del lienzo. Tras el cambio pasó en Chromium y WebKit de Linux.

Con la TV ya encendida, Chromium podía aplazar `animation: none` bajo `content-visibility: hidden` hasta el siguiente fotograma. Un observador vio 20 animaciones activas en el instante del apagado en tres intentos. Al cerrar las del propio paisaje en ese mismo turno quedaron cero en cuatro ciclos seguidos. La prueba cubre tanto la entrada nocturna como la sala ya encendida y comprueba el despertar en ambos casos.

`tests/dieciseis_cifra.mjs` detiene `lib.js` y prueba el primer toque, la voz de lectura, la entrada discreta y el acceso directo a TV. Al reanudar, verifica que sigue seleccionada la unidad, que se reutilizan las funciones y que se consulta una vez cada recurso. Comprobado en Chromium y WebKit de Linux.

## 363 · El correo del refugio

La compra corriente llega en una carta. Al cruzar una etapa el montañista levanta el banderín y, cuando se alcanza un hito grande, alza la medalla. La tarjeta enseña el importe exacto o la etapa con los sats añadidos. Las dos primeras duran 9 segundos y la medalla 12. Otra compra sustituye el aviso y reinicia su plazo. Al salir o al dormirse la sala se cancela el aviso y se retira la cifra.

Los tres dibujos comparten la misma lámina que el tren. Se descarga al entrar en TV. La cifra puede leerse antes de que llegue el dibujo, y sin animación si así se eligió. Si no cabe la tarjeta de tamaño normal se intenta primero el sello pequeño. La versión más estrecha da prioridad al texto. Tras un giro se vuelve a medir el espacio disponible para recuperar la ilustración.

- `tests/dieciseis_correo.mjs` prueba entrega tardía, tres tipos, cifras, giro, salida y reducción de efectos a seis tamaños entre 320 × 568 y 1920 × 1080.
- La prueba de accesibilidad activa la celebración por la misma función que una nueva compra y espera a que sea visible. Los ocho estados de esta sección pasaron en claro y oscuro.

## 364 · Una vía para cada pantalla

En horizontal el tren cruza el viaducto cuando hay sitio entre el pueblo y el lago. Durante las fiestas, el trazado y el texto del recorrido dejan libres los banderines. El rótulo del oso de hace un año también puede cambiar de lado para respetarlos. Si el puente no cabe, el tren y el total de la última hora pasan al cartel de la estación. En el teléfono apaisado se aprovecha el espacio entre la marca y el precio.

En Nochebuena, con un libro ficticio en Chromium, se observaron 22 tamaños entre 568 × 320 y 2560 × 1440. Once mostraron el puente a 8 px o más de la guirnalda y once la vía compacta. La prueba automática alterna seis tamaños, comprueba las figuras que se ven en pantalla y verifica que solo se muestre una vía.

Hasta 899 px en vertical, la vía cabe en el letrero del último bloque. Ambas vistas usan las mismas horas, las mismas marcas y la misma locomotora. Si llegan más de quince bloques en una hora se conserva el total y se limita el número de vehículos. Si el nodo deja de dar datos vigentes se retiran ambos recorridos.

El andén se mide antes de buscar el espacio libre. Cuando solo cabe una tarjeta, el último movimiento recibe uno de cada cinco turnos de veinte segundos. Una celebración siempre tiene prioridad. En una pantalla baja, el recuento de la última hora comparte fila con la vía. Con más altura también aparecen las fechas de la red.

`tests/dieciseis_anden.mjs` recorre ocho tamaños verticales, de 320 × 568 a 768 × 1024, y gira a 1280 × 720. Comprueba el camino y sus rótulos, el turno del movimiento, diecinueve llegadas simultáneas, una hora sin bloques, la desconexión y el regreso a una sola vía. Verificado en Chromium y WebKit de Linux.

La deriva para evitar marcas en la pantalla mueve el saldo hasta 12 px. En 320 × 568, tres de sus nueve posiciones dejaban sin sitio al andén y siete podían ocultar el apunte al llegar su turno. Si fallan las ubicaciones habituales, se prueba el espacio entre el saldo y los rótulos con separaciones de 10, 8 y 6 px. Se respetan el tamaño del texto, las demás tarjetas y la silueta. La prueba de la pantalla pequeña recorre las nueve posiciones y seis instantes por posición. En una comprobación adicional de los ocho tamaños, las 72 combinaciones mostraron tanto la estación como el apunte en su turno.

Al usar una fuente de reserva, «Último bloque» podía ocupar dos líneas y dejar sin sitio al tren en 30 de los 54 instantes de la pantalla pequeña. El título ahora dispone de todo el ancho. En 320 × 568 se recuperaron esos 30 turnos y el conjunto pasó de 77 a 67 px de alto con la letra habitual. La prueba repite las nueve posiciones con mayor espaciado, siete dígitos, diecinueve bloques por hora y tres antigüedades.

## 365 · Miel sube al refugio

Cuando alcanzas el primer campamento, Miel sigue la curva naranja hasta el porche. Lleva pan de la plaza y, del 1 de diciembre al 6 de enero, un regalo. Al anochecer enciende el farol. Al llegar saluda, el refugio le responde con una luz y vuelve con la cesta vacía. Se ve directamente en Resumen y en la TV. La visita se mantiene separada de las metas del libro.

El recorrido usa la distancia del sendero ya dibujado. Se detiene antes de los rótulos, del montañista y del eco de hace un año. A escala grande puede probar un tamaño un 10 % menor para pasar bajo un rótulo. El tamaño de los textos se conserva. La fecha del eco elige entre las posiciones legibles la que deja libre más camino. El oso de hace un año y la huella se mantienen en su sitio. Si ese oso ocupa la curva y la puerta queda lejos, Miel se detiene a saludarlo. Un corazón sube desde su manopla y regresa con la cesta. Si tampoco hay espacio para el encuentro, se omite el viaje. El trayecto de ida dura entre 8 y 22 segundos según la distancia, la entrega 2,9 segundos y la vuelta un 15 % menos que la ida. Después descansa 55 segundos sin dejar elementos en la escena.

El módulo espera cuatro segundos del reloj de la calle y la activación de los controles. Solo recibe geometría, tiempo y el turno de la plaza. Sin etapa alcanzada, con movimiento reducido o en el paisaje de visita se evita la descarga. Al ocultar la escena se retiran el personaje y la luz. Al volver o girar la pantalla se conserva la fase y se calcula otra vez el espacio libre.

El primer dibujo sumaba hasta 61 elementos mientras Miel caminaba. Al salir de la plaza se pintan una sola vez las botas, la cesta, el abrigo, la manopla, el farol, la cara, los ojos y la sombra en una tira fuera de pantalla. Se combinan en cada paso con sus propios giros. El árbol de la página gana tres elementos durante el viaje, un contenedor y dos lienzos para la marcha y la luz del porche o el corazón. Si el equipo no puede reservar otro lienzo, el resto de la plaza continúa y se reintenta en el próximo turno.

En dos muestras de 4,5 segundos en Chromium, la superficie móvil midió 38 × 33 px a 430 × 873 con densidad 3 y 56 × 49 px a 1440 × 900 con densidad 1. El frente completo de la montaña registró tres repintados y uno, respectivamente. Los contadores de capas no miden los FPS del dispositivo.

`tests/dieciseis_reparto.mjs` cubre el camino en ambos sentidos, la entrega, el encuentro, los obstáculos, los regalos, el farol, el cambio de orientación y el reposo. Lee la silueta y los colores del lienzo para detectar una capa vacía, una chaqueta de otra temporada o una cesta que falta o reaparece al volver. Con 36 578 sats y la plaza activa no se pidió el reparto. Con el reparto activo, mil compras ficticias y cohetes de Nochebuena, la escena de 1920 × 1080 bajó de 1084 a 1026 elementos sobre un límite de 1100. En TV, el rótulo de 100k impedía el saludo. Con el ajuste de tamaño, 192 muestras desde la salida hasta encender la puerta dejaron al menos 2 px libres frente a los rótulos, las tarjetas y los demás osos del camino. Pasaron también los controles de Navidad, lluvia y verano y el presupuesto de la escena del bloque 1000.

Con dos libros ficticios se recorrieron 18 tamaños por libro, nueve posiciones contra el quemado y seis turnos por posición. En los 1944 casos hubo una ruta y se mantuvieron más de 21 px de separación respecto de las tarjetas de la sala, el precio y el valor del saldo. En el libro de muestra de Nochebuena, 12 tamaños admitían la entrega y los otros seis permitían el encuentro. Antes quedaban siete tamaños sin salida. En el de mil compras se pudo entregar en los 18 tamaños.

Después de integrar la vía compacta se repitió el recorrido en 28 tamaños por libro. En las 3024 combinaciones se encontró un camino libre. La separación más pequeña entre la zona de paso y el valor del saldo fue de 5,9 px en 568 × 320. En Nochebuena hubo catorce tamaños con entrega y catorce con saludo. Con mil compras se pudo llegar al porche en los 28 tamaños. Son mediciones geométricas de Chromium en Linux.

## 366 · Un sitio para cada cifra

En Resumen, la tarjeta del cierre ya sabe cuánto reservar antes de recibir el importe. La cifra tiene línea propia cuando la columna es estrecha. Con la letra muy grande y poco espacio, la flecha pasa debajo del sello. El calendario conserva su área de toque.

El sendero de Constancia reserva el alto de sus filas antes de dibujar las huellas. La misma medida gobierna la reserva y cada casilla. Los datos, la semana elegida y el control de teclado están disponibles desde el principio. La impresión y los navegadores sin soporte de la reserva conservan el dibujo habitual.

### Comprobación

- En el cierre, el alto variaba hasta 7,8 px con letra normal. Se probaron dos meses, nueve estados del importe y 42 combinaciones de ancho y letra. El alto se mantuvo para cada mes y tamaño, incluso con una variación de ocho cifras enteras a 320 px y letra al 125 %. En 390 × 844 se recuperaron los 8 px que ocupaba la reserva al principio. El cierre mide 64 px y el Resumen vuelve a medir 3294 px, con el mismo botón de calendario.
- En Constancia se probaron entre una y 52 semanas en 11 anchos de 320 a 1920 px. La diferencia máxima entre la reserva y la cuadrícula visible fue de 0,047 px. Las 66 selecciones táctiles simuladas llegaron a la semana esperada.
- `tests/catorce_cierre.mjs` comprueba el cambio de importe, el calendario y la navegación mensual. `tests/undecima_constancia.mjs` compara las medidas con y sin dibujo, incluidas la letra ampliada y la selección de semana.

La prueba del marco automático de TV revisaba el primer identificador que empezaba por `h-`. Al llegar el turno de Piedras, los diez elementos de su paleta usan `tv-rio-`. Ahora se verifica que cada definición del dibujo se resuelve dentro del marco. La prueba del álbum recorre siempre las seis obras en cinco tamaños, independientemente de la hora.

### Trabajo al abrir y al deslizar

Se aisló el cambio de las huellas frente a `3f6cc8d`, antes de corregir el cierre. Chromium en Linux, 412 × 823 a escala 1,75, 52 movimientos ficticios y caché vacía. Se alternó el orden de las versiones. La columna de bloqueo suma el exceso sobre 50 ms de cada tarea larga desde la apertura hasta 670 ms después de ver saldo, plaza, navegación y tarjetas. Las cifras son medianas en milisegundos.

| Conexión | Aperturas por versión | Bloqueo antes → después | Entrada de las tarjetas antes → después |
| --- | ---: | ---: | ---: |
| Latencia de 65 ms y 260 kB/s | 12 | 100 → 74,5 | 5370 → 5440,5 |
| Local | 8 | 268 → 200,5 | 1687 → 1643,5 |

Bajó el bloqueo mediano en ambos casos. El tiempo hasta la entrada de las tarjetas varió en sentidos distintos. En diez recorridos por versión en cuatro tamaños móviles, la mediana del percentil 95 de los intervalos entre cuadros fue de 33 y 33,5 ms. Queda por medir en el iPhone instalado según la [guía de aparatos](pruebas-aparatos.md).

### Prueba de carga compartida

Se ensayó posponer la precarga de módulos en doce aperturas en total, seis por versión, con HTTP/2, 65 ms de latencia y 260 kB/s. La montaña apareció antes (mediana de 5195 a 3790 ms) y la plaza también (5428 a 3905 ms). El saldo pasó de 1080 a 1087,5 ms y la navegación de 4996 a 5076 ms. Al concentrar más trabajo, el bloqueo subió de 143 a 228 ms. Se conservó la estrategia de carga actual. Medidas de laboratorio en Linux con datos ficticios.

### Comprobación con la galería completa

En Chromium de Linux se alternaron `ce9e911` y `2c0e21b` sobre la misma conexión HTTP/2 simulada. Doce pares con caché vacía y otros doce al volver a abrir, 52 movimientos ficticios, 412 × 823 a escala 1,75. Medianas en milisegundos.

| Entrada | Versión | Saldo | Navegación | Plaza | Bloqueo |
| --- | --- | ---: | ---: | ---: | ---: |
| Primera | Antes de Mercado | 1038,5 | 4975,5 | 5350,5 | 128 |
| Primera | Con Mercado | 1052 | 5044,5 | 5404 | 124,5 |
| Reapertura | Antes de Mercado | 380,5 | 562 | 916 | 39 |
| Reapertura | Con Mercado | 379,5 | 567 | 897 | 37 |

La mediana de las diferencias de cada par en frío fue de −1,5 ms hasta el saldo y de +14 ms hasta la navegación. La ilustración del puesto quedó fuera de las cuatro series. No se aprecia una ventaja de velocidad por añadir Mercado.

En dos ensayos de doce pares se adelantó la descarga de `app.js`. La tarea más larga pasó de 102 a 111,5 ms. Al dejar pintar los estilos antes de activar los controles, la navegación se adelantó 82 ms pero el bloqueo pasó de 122 a 133,5 ms. En otros ocho pares por destino se envió un toque al habilitarse el libro. La hoja de Anotar apareció antes en siete pares, mientras que la primera fila de Movimientos apareció después en siete. Un intento de apertura se interrumpió antes del gesto y se repitió. Se mantuvo el orden de carga.

## 367 · Recuerdos del valle

Línea abre el último acontecimiento del libro. El renglón «Hoy» permanece en la cronología completa. Las postales cuentan las primeras compras, los campamentos, los tramos del camino, la constancia, las compras extra, los aniversarios del bosque y las cartas abiertas. Los osos, la cordillera y la luz se dibujan en SVG. Los gestos, el viento y la lluvia se animan por separado mientras la tarjeta está en pantalla y la configuración permite movimiento.

- Al deslizar la postal, tocar las flechas o mover el selector cambia el recuerdo. Los iconos señalan hasta ocho posiciones del recorrido. El selector permite llegar a todas las demás.
- El comprobante lleva a la compra que cruzó la meta, incluso si se anotaron dos ese día. Si se lee una carta se abre el lector habitual. En las fechas sin una compra concreta se abre el renglón correspondiente de la cronología.
- Al cerrar el comprobante se puede mover el selector enseguida. Si el navegador tarda en notificar el cierre, la primera flecha sigue actuando sobre el selector. Al cerrar sin cambiar de control se vuelve al botón de origen.
- Las cartas cerradas quedan fuera. El módulo de escenas recibe solo el motivo del dibujo. El contenido de las cartas, las notas y los nombres quedan fuera de los SVG.
- El dibujo se descarga al entrar en pantalla. Si la descarga falla, las medallas, los sellos, el pasaporte y la cronología siguen disponibles.

`node tests/dieciseis_recuerdos.mjs` cubre compra doble, venta, aniversario, lector, carga diferida, fallo de red, teclado, arrastre, regreso del comprobante y movimiento reducido. `node tests/cuarta_galeria.mjs` comprueba accesibilidad y anchura con un historial de mil movimientos.

## 368 · El viaje del río

Río ocupa el lugar de Estratos. Cada farol señala un mes, incluso si ese mes solo hubo salidas o no hubo movimientos. La barca recorre el valle y el oso rema mientras se elige un muelle con el dedo, el teclado o el selector. Se ven hasta cinco meses contiguos. Las flechas y el selector dan acceso a todo el libro.

- Entradas, salidas y saldo al cierre se calculan antes de dibujar. En el mes abierto, el saldo llega hasta hoy. El enlace a las compras se ofrece solo cuando las hay.
- Dos muelles comparten una escala para comparar compras de base, compras extra, salidas o saldo en el taller.
- Las claves internas de las siete vistas se conservan. Quien tenía guardados Estratos o Tronco abre Río o Cámara, respectivamente.

## 369 · La cámara del tiempo

Cámara permite elegir dos días desde la primera compra. El saldo de cada fecha incluye todos sus movimientos hasta el cierre del día, con las salidas ya normalizadas por el libro. Al comparar una fecha consigo misma la diferencia es cero. La compra inicial ya está incluida en el saldo de partida.

El sendero sube, baja o permanece a la misma altura según la diferencia en sats. El deslizador descubre el amanecer o la noche sobre el mismo relieve y no modifica las fechas ni los importes. El teclado también mueve la división. Una visita a Constelación desde el Resumen conserva la comparación al volver si el libro sigue igual.

### Dibujo y comprobaciones

- El río y la montaña se trazan en SVG con el mismo oso de las postales. El movimiento se limita a las escenas visibles con efectos completos y respeta la preferencia de movimiento reducido. Cada marco de Historia, portada y TV tiene sus propias definiciones.
- El módulo de ilustraciones se pide cuando hace falta. Cámara y Río comparten una única petición incluso al cambiar de escena con la descarga en curso. La vista anterior descarta el dibujo si ya no le corresponde. Los datos y los controles se pueden utilizar aunque no llegue la ilustración.
- Con el mismo libro de prueba y compresión gzip, el HTML, el CSS y el grafo de módulos inicial pasaron de 888 365 bytes en el campamento 367 a 884 811 bytes. Hay un módulo estático más. Es una medición de tamaño y queda por medir el tiempo de carga en el teléfono.
- `node tests/dieciseis_viajes.mjs` comprueba las fechas, el saldo, los meses sin compras, los muelles, la llegada tardía del dibujo, el arrastre, el teclado y el regreso desde Constancia. `node tests/dieciseis_album.mjs` recorre las once láminas de TV en cinco tamaños. `tests/cuarta_galeria.mjs`, `tests/septima_galeria.mjs` y `tests/octava_imprenta.mjs` cubren el lector, los talleres, los libros cortos y los de miles de movimientos.

## 370 · Una figura por mes

En Constelación, elegir un mes une sus estrellas con la menor longitud total de trazo. El calendario ofrece solo los meses con compras. Al avanzar entre estrellas del mismo mes se mueve el aro y se conserva la figura. «Ver conjunto» devuelve todo el cielo. Las estrellas admiten toque, flechas y lectura desde el control de recorrido.

Las compras de la misma fecha se distinguen hasta las 600 estrellas. Después se agrupan por semana. Una semana que cruza el día 1 puede aparecer en dos figuras si tuvo compras en ambos meses. Cada figura suma únicamente las compras de su mes. A partir de 301 estrellas, una sola superficie táctil busca la estrella más cercana para limitar el número de elementos del dibujo.

## 371 · El hilo de las semanas

En Manta, el hilo dorado une semanas con compras y las puntadas cortas distinguen las pausas. Un aro abierto reserva la semana actual hasta el domingo si aún no hay compras. La trama incluye las compras extra, como el resto de la Galería. Constancia mantiene su propio criterio de compras habituales.

El selector recorre rachas y pausas con su fecha de inicio. El resumen del tramo se mantiene a la vista al recorrer sus semanas. Las semanas sin compras se pueden consultar y el botón para abrir compras solo aparece cuando corresponde.

- `node tests/dieciseis_hilos.mjs` comprueba cambios de año, semanas entre dos meses, pausas, un domingo, cifras y hasta 5 000 compras. También comprueba que las flechas conserven su posición, que el toque alcance la estrella y que la figura permanezca al recorrer el mes. Pasó en Chromium y WebKit de Linux a 320, 430 y 1280 px, con letra muy grande, alto contraste y movimiento reducido en el ancho menor.
- Se volvieron a probar los seis talleres, el lector, la imprenta, la estrella guía y el recorrido de libros grandes. Con la misma medición gzip del campamento 369, el conjunto inicial pasa de 884 811 a 888 643 bytes. Las figuras y los hilos se calculan al abrir cada obra.

## 372 · El mercado del valle

En Gráficos, la balanza compara cuánto habrían rendido los mismos dólares en dos meses de compras. En móvil y en «Todo junto» aparece debajo de la serie diaria de sats por dólar. En escritorio con pestañas ocupa la columna lateral, debajo de Pulso de la red o de Año por año. Esta comparación funciona con el libro aunque falte el precio de hoy o el histórico del mercado.

- Arranca con los dos meses de compras más recientes. Elegir el mes del otro platillo intercambia las posiciones. Se puede cambiar el presupuesto entre $1 y $1,000, empezando por $50. No hay ventas simuladas, cambios en el libro ni preferencias guardadas.
- Se dividen los sats adquiridos en cada mes entre los dólares pagados ese mes. Entran compras habituales y extra. Las ventas y los gastos quedan fuera del cálculo. Las barras y la diferencia usan las tasas antes del redondeo. El segundo mes se compara con el primero. Pasar de 80 000 a 100 000 sats da un 25 % más. En el otro sentido, un 20 % menos.
- El cálculo reutiliza las fracciones de dólar de los cierres. Para comparar dos meses se llevan ambas tasas al mismo denominador. El redondeo se aplica una vez, a los sats del rótulo y a las décimas de porcentaje. Por ejemplo, comprar 33 374 sats por $17.60 da 94 812,5 sats por cada $50. Se muestran 94 813. Si se pagaron $17.60000001, se muestran 94 812.
- Con un solo mes, el billete de la izquierda representa el presupuesto y las monedas de la derecha, la estimación. Sin compras se oculta el puesto. Una nueva cuenta vuelve a los valores iniciales.
- La ilustración se pide al entrar en pantalla. El brazo de la balanza gira y los platillos compensan ese giro para mantenerse horizontales. El panadero saluda y el gorrión picotea. Al salir del encuadre o reducir el movimiento, se detienen los gestos y se mantiene la lectura. El HTML, CSS y los módulos iniciales pasan de 888 643 a 893 292 bytes con la misma compresión gzip. El dibujo del puesto ocupa 5 528 bytes comprimidos y reutiliza el relieve de las postales.

### Comprobación

`node tests/dieciseis_mercado.mjs` verifica los importes, el redondeo y el cambio de mes mientras el dibujo y los cierres están pendientes. También prueba el presupuesto mínimo y máximo, la falta de histórico, el mes único, los cambios de cuenta, el libro vacío y la salida de Gráficos. Pasó en Chromium y WebKit de Linux a 320, 430 y 1280 px. Se revisaron además los diseños a 1024, 1100, 1170 y 1250 px.

En la prueba local se cruzaron los saldos de Río y Cámara y las compras de Constelación, Manta y Mercado en 200 libros ficticios con 56 468 movimientos. Coincidieron 8 848 cierres mensuales y 29 400 comparaciones. Se comprobaron también 8 552 resultados que caen justo a medio sat y sus dos vecinos al variar el pago en una cienmillonésima de dólar. La división anterior daba un sat de menos en 323 de esas mitades. Pasaron los 25 656 casos tras corregirla.

Con los cierres diarios retenidos, el botón de presupuesto bajaba 305 px en una pantalla de 430 px y 403 px en una de 1250 px al llegar los datos. Ahora se compensa solo el movimiento que deja el navegador si el puesto está centrado o tiene el foco. Al repetir la medición en Chromium a 320, 430, 740 y 1250 px el desplazamiento fue menor de un píxel y se mantuvo el foco.

Al probar la primera versión con seis años de compras, la columna de la izquierda acababa 1 533 px más abajo que la derecha en el control de escritorio del CI. Tras pasar el puesto a la derecha, en el libro de mil compras de la prueba local la diferencia entre finales de columna bajó del 40 % al 12 % a 1440 px y del 49 % al 27 % a 1100 px. Con el libro de dos años del portafolio bajó del 30 % al 4 % a 1440 px. El control original sigue exigiendo menos del 35 % en su caso de 1440 px.

Si el nodo llegaba con retraso, el presupuesto saltaba 913 px al recolocar los años. En la prueba de 1280 px ahora se conserva su posición con un margen de un píxel. Se mide después de recolocar las tarjetas y antes de presentar el cuadro. Al cruzar 1100 y 1600 px se mantienen el selector, los meses, el presupuesto y el foco. «Qué hay de nuevo» reúne las postales, Río, Cámara, Constelación, Manta y el puesto en cuatro puntos.

### Mantener el puesto a la vista al leer

Al bajar con la rueda, el navegador podía dejar el foco en la pestaña Gráficos aunque el puntero estuviera sobre el puesto. Si el nodo respondía entonces, el puesto bajaba 802 px a 1100 px de ancho y 913 px a 1280 y 1440 px. También podía ocurrir lo contrario. Con el foco en el documento y el puntero sobre la gráfica, la página seguía al puesto y se perdía la posición de la curva.

Con dos columnas y ratón se conserva el puesto si está bajo el puntero y cruza el centro de la pantalla, o si se usa uno de sus controles. El foco del teclado en la barra o en otra tarjeta se respeta. Sin puntero se conserva la referencia del centro. Se comprueba la posición al actualizar los datos, sin observar cada movimiento del ratón.

La prueba de las dos columnas en `tests/dieciseis_mercado.mjs` retiene la respuesta del nodo a 1440 px. Verifica que se conserve el foco y que la posición que se está leyendo cambie como máximo un píxel. En Chromium de Linux se probaron también la rueda a 1100, 1280, 1600 y 1920 px, la barra con teclado y el foco en cada columna.

El dibujo del tren puede llegar después de las cifras del nodo. Antes, al terminar de descargarlo, se volvía a escribir la cola completa. En WebKit de Linux a 1280 × 940 px eso desplazaba 29 px el control de presupuesto. Ahora solo se completan los vagones según la ocupación ya visible. La prueba retiene el dibujo y comprueba que cada vagón se complete, que se conserve la descripción seleccionada y que el botón siga bajo el dedo. En cuatro repeticiones el botón pasó de moverse 29 px a mantenerse en su sitio.

En las ventanas altas el final de página limita el desplazamiento. En Chromium a 1599 × 1050 px, con el botón de presupuesto centrado antes de recibir el nodo, el botón se movió 49 px al alcanzar ese límite y quedó visible. Al repetir las desconexiones el cambio no se acumuló.

En los escenarios con un libro simulado distinto del que sirve la prueba, las cifras y la visibilidad se leen en el mismo turno en que se dibujan. Así un refresco del histórico no mezcla resultados de dos libros. Con el servidor de pruebas y un solo mes de compras, también se verificó que tres refrescos del histórico y una recarga del libro conservaran la estimación.

`tests/tren_de_carga.mjs` y `tests/lectura_del_libro.mjs` cubren la lista, los demás gráficos y la lectura. La revisión local con axe de Mercado, Constelación y Manta cubrió 18 estados. Sigue pendiente contrastar el rendimiento de esta entrega en dispositivos reales.

### Foco y fichas del ascenso

Al decidir si el desplazamiento tenía que ser inmediato, el navegador podía recorrer el libro entero aunque nadie tuviera el foco. Ahora se comprueba primero si hay foco y se busca la ficha abierta solo entre las banderas de la escena. `tests/catorce_agilidad.mjs` comprueba que el desplazamiento sea suave al entrar, inmediato con la ficha abierta o al tabular y suave de nuevo al salir.

Con 52 movimientos ficticios, el tiempo de recálculo de estilos bajó en 9 de 12 pares en Chromium de Linux con la CPU ralentizada al doble y en 9 de 14 sin ralentizar. La navegación tardó más en la primera de esas series. En otros 12 pares por HTTP/2 con caché fría y red limitada, la mediana del tiempo de bloqueo fue 193,5 ms con ambas reglas. Se conserva el cambio para evitar la búsqueda innecesaria. No se ha demostrado una reducción del tiempo de apertura del libro.

### El paisaje mientras llega la hoja completa

Había dos desplazamientos al abrir. En móvil, el degradado de la barra empezaba con una altura de 144 px y se encogía hasta 87 px a 430 × 873. En escritorio, una misma capa pasaba de dibujar la segunda sierra en el 30 % inferior a colocar la textura sobre todo el valle. A 1280 × 918 cambiaba de posición más de 550 px. La caja de cada capa conserva ahora su tamaño. En la sierra solo cambia la pintura y el degradado deja visible el suelo de la plaza desde el principio. El paisaje y las animaciones se mantienen.

En Chromium de Linux con la conexión HTTP/2 de la prueba de carga compartida, se comparó `d54a7b3` con una copia que cambiaba solo estas reglas. El desplazamiento acumulado de la página (CLS) pasó de 0,01084 a 0,00007 a 430 px y de 0,37108 a 0,00002 a 1280 px. A 320, 412, 1440 y 1920 px el resultado del ajuste también fue inferior a 0,0001. La actualización del tiempo desde la última cotización conserva su texto real.

`tests/catorce_agilidad.mjs` comprueba la geometría con la descarga de los estilos detenida y tras reanudarla. En la comparación visual de Chromium a 320, 390, 430, 844, 1280 y 1440 px, los seis controles medidos ocuparon las mismas posiciones en ambas versiones. Las dos capturas finales de escritorio coincidieron píxel por píxel.

En el primer ajuste, el degradado se hacía transparente 7 px por encima de la barra pero su caja todavía se prolongaba otros 15 px. `tests/catorce_al_aire.mjs` detectó que invadía el espacio de la plaza en 320 × 635. La caja termina ahora donde acaba el color. Mide 85 px desde la primera cifra y solo se alarga si el valle ya está fuera de la pantalla. La comprobación original del margen se conserva.

### La fecha de la semana y el rótulo de la cumbre

Al bajar por Resumen mientras llegaba la hoja completa, el recordatorio semanal pasaba de una a dos columnas. Entre 700 y 1099 px se reserva ahora el ancho definitivo con la primera cifra. «Todo junto» conserva una columna. En Chromium y WebKit de Linux, al desplazar la página 200 px, la fecha dejó de moverse 412 px a 844 × 390 y 384 px a 820 × 1180. En diez tamaños por modo y motor se mantuvieron el ancho de la tarjeta y la posición de la fecha. A 768, 820 y 844 px las capturas finales del recordatorio coincidieron con las anteriores en Chromium.

La cabecera y el rótulo de la cumbre compartían una clase. Si la montaña llegaba primero, el saludo podía acabar observando el texto SVG que se reemplaza al girar. WebKit avisaba de una notificación de tamaño que no se había podido entregar. Ahora el saludo sigue al elemento `header` y el rótulo conserva su propio trazo y su sombra. En TV, cuando la protección de pantalla movía la cabecera 12 px, también bajaba 12 px la cifra de la cima. La cifra se queda junto a la bandera.

`tests/catorce_agilidad.mjs` retiene la descarga, compara la semana antes y después y comprueba qué elemento mide el saludo. `tests/dieciseis_sala.mjs` compara las posiciones de los rótulos al mover la cabecera.
