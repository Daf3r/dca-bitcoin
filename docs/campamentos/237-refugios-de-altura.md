# Refugios de altura

Continuación de la decimotercera expedición de Libro DCA. Este tramo tiene su propia rama. No requiere que la plaza de diciembre se integre primero.

## 237 · Una casa por cota

Antes, los hitos se dibujaban según el orden en la pantalla. Un mismo campamento podía tener otro tamaño al girar el dispositivo y todos los picos usaban el mismo mojón. Al tocar la bandera se veía una tienda. La visita decidía el tipo de casa con una segunda copia de los umbrales de la tarjeta de progreso.

Ahora `refugioDeHito` elige el lugar a partir de los sats del campamento y `nombreRefugio` le da el nombre que se ve y se escucha. El botón de entrada anuncia el destino. El mapa, las tres o cuatro banderas visibles, la parada intermedia del resumen y la visita comparten esas claves. La altura, la fecha de la primera llegada, las metas, el saldo y los permisos no intervienen en esa elección. El porche de 10.000 sats sigue siendo la primera parada del sendero inicial.

Para comprobarlo, hacer la primera subida con menos de 100.000 sats y luego pasar por 100.000, un millón y diez millones. Volver a abrir la misma bandera antes y después de rotar. La cabaña, el mirador y el observatorio conservan su identidad al pasar de cima a parada alcanzada. Los casos de `tests/test_lib.mjs` incluyen cotas exactas y la última unidad de cada tramo.

## 238 · El refugio que sube contigo

A los 10 mil sats se ilumina un puesto de paso con porche verde y una flecha de madera. La primera bandera se reserva para la cabaña de tejas a los 100 mil. El balcón en pilotes aparece al millón y la cúpula con telescopio a los diez millones. La repisa de la cima deja sitio al oso al final del recorrido. Las fachadas tienen cinco trazos, orientan la cara clara hacia el astro y comparten las luces del farol. El mástil continúa hasta el edificio y la corona de diciembre se cuelga en un punto distinto según el tejado.

Al tocar una bandera se ve la misma silueta en la postal, en el botón de entrada y en la placa de la primera llegada. El equipo del guía cambia desde un farol hasta unos binoculares y un telescopio. Antes de llegar se ve el tramo recorrido. Al volver a una cota que ya se visitó, cambian el atardecer, la luz y el saludo. El guía se queda donde corresponde al saldo actual. La fecha sigue siendo la primera. Las animaciones del equipo y la tela se limitan a la tarjeta visible, con efectos completos y cuando el sistema admite movimiento.

La prueba de luz y relieve detectó tres fachadas de la misma altura en los tramos altos. El frente ahora crece por repisa visible, con un límite independiente para que la cima no toque la tela. Pasaron sus 29 comprobaciones. Otras 42 cubren la placa, la fecha accesible, el cierre y el recorrido de Historia. Revisé el puesto a ambos lados de los 10 mil, la última parte de la subida y el regreso tras una salida con datos de prueba.

## 239 · De la chimenea al reloj

El viaje sigue las potencias de diez que ya traza la montaña. El mismo objeto acompaña al guía en la tarjeta y en el interior. Las primeras tres visitas conservan al lector, al caminante y al mensajero, y añaden el control de luz. La lista recoge también los niveles de prueba. El último solo puede ser un horizonte de la escala matemática. No existen 100 millones de BTC.

| Cota | Lugar | Dentro |
| --- | --- | --- |
| 100 mil sats | Cabaña del bosque | Lectura junto a la chimenea |
| 1 millón de sats | Mirador del lago | Mochila y hojas que se mecen |
| 10 millones de sats | Observatorio | Telescopio de latón |
| 1 BTC | Faro de ámbar | Salvavidas y haz de luz |
| 10 BTC | Estación aérea | Billete y cabina roja sobre el cable |
| 100 BTC | Jardín de cristal | Brote y tres macetas en flor |
| 1.000 BTC | Biblioteca | Ejemplar abierto y estantes de colores |
| 10.000 BTC | Molino de viento | Espiga y aspas |
| 100.000 BTC | Torre del reloj | Péndulo y agujas que siguen la hora elegida |
| 1 millón de BTC | Puente de las nubes | Brújula y velero bajo el puente |
| 10 millones de BTC | Planetario | Planeta azul y órbitas |
| 100 millones de BTC | Casa del sol | Emblema de latón al amanecer |

El deslizador recorre las 24 horas en cuartos de hora. Alternar «Primera llegada» y «Hoy» conserva la hora elegida. La ventana ilustra el calendario del valle y la fase lunar, sin afirmar que reconstruye el tiempo meteorológico de un día. Con el botón del reloj se vuelve a la hora propia de la visita. La visita no escribe en el libro, el reloj de la app ni las preferencias.

Solo cambia la ventana, como máximo una vez por fotograma. El guía de la sala y el de la ventana ya no se dibujan a la vez. Los mecanismos de cada oficio funcionan mientras su sala está abierta y se respetan el movimiento reducido, el modo ligero y el nivel de efectos. Al cerrar se cancela el fotograma pendiente y se libera el dibujo.

Las abreviaturas que ya usaba el navegador de la postal también se ven en la ladera para las cotas de miles y millones de BTC. El título y el nombre accesible conservan los importes completos. La bandera y la puerta comparten la misma zona táctil.

## 240 · Puertas a la vista

La primera prueba de puntería encontró tres problemas. A 1360 px el espacio junto al aviso de la próxima compra detenía el toque sobre la bandera del mirador. A 1440 × 780 ocurría lo mismo en el hueco de la cabecera. Y a 820 × 540 el saldo y la montaña usaban dos orientaciones distintas. La navegación inferior resta altura al paisaje. Ahora el saldo consulta el tamaño del paisaje y los huecos entre los controles dejan pasar el toque.

- La revisión local con Playwright probó 11 saldos ficticios por tamaño, con 21 tamaños desde 320 × 567 hasta 1920 × 920. En cada escena se consultó el primer elemento bajo el centro del botón, la puerta y la bandera visibles en pantalla. Ninguna intercepción en la segunda pasada.
- `tests/refugios_de_altura.mjs` recorre los doce interiores en la app y comprueba los límites exactos, el retorno tras una venta, los textos y las zonas de toque. Incluye el paso por las tres resoluciones problemáticas, los dos botones del saldo y las agujas a las 06:15 y 06:30. El saldo máximo que usa la prueba permanece dentro del rango entero seguro. Cada movimiento se simula en memoria.
- `tests/novena_refugios.mjs` verifica las fechas y el reloj con teclado, los efectos, la reducción de movimiento, la cuenta de lectura con tipografía muy grande, la devolución del foco y el desmontaje al cerrar. La sala del mirador y la del reloj pasan la auditoría automática de accesibilidad.
- Se mantienen los topes de escena y los umbrales de las metas. Las 53 comprobaciones del bloque «teléfono acostado y pantallas muy anchas» pasaron sin ajustes.

El banco detectó tres nodos de más en el día normal y al tomar chocolate en la cumbre. Cada marca llevaba una línea de sombra, aunque muchas estuvieran ocultas. Ahora hay un solo trazo común y otro para la etapa activa, con el grosor que ya tenía. El estado de las marcas solo cambia al cruzar un umbral, incluida la reproducción en ambos sentidos. La prueba nueva compara las coordenadas de todas las sombras con sus líneas.

| Escena en Chromium | Antes de compartir sombras | Después | Tope del caso |
| --- | ---: | ---: | ---: |
| Día normal | 844 | 840 | 841 |
| Tazas en la nieve | 880 | 876 | 877 |
| Nochebuena | 906 | 902 | 910 |
| Cena | 917 | 913 | 920 |
| Cohetes | 947 | 943 | 951 |

El recuento de cada caso usa el nivel de efectos del control de nodos del banco. En la tele de prueba, con todos los efectos, pasamos de 999 a 989 nodos, con 12 animaciones a la vista y un tope de 24. También pasó la prueba de las tazas diurnas. Son controles de regresión en Linux, no mediciones de fluidez en los aparatos de la familia.

Estos comandos repiten las pruebas locales con las dependencias del repositorio. El último amplía el recorrido a los demás casos navideños.

```sh
node tests/test_lib.mjs
node tests/novena_refugios.mjs
node tests/refugios_de_altura.mjs
BLOQUE='teléfono acostado y pantallas muy anchas' node tests/test_ui.mjs
SOLO='día normal|Nochebuena|cumbre: las tazas' node tests/banco_rendimiento.mjs --rapido
```

## Ajustes de la prueba de integración

- El centro de cada marca principal debe seguir dentro del trazo de su sombra aunque varias marcas compartan un solo elemento SVG.
- La Luna llena recupera su grabado en las pantallas estrechas. Se probó una posición intermedia sin reducir la separación respecto a la montaña.
- Las siluetas de las fachadas y sus banderas se comprueban también contra los tres osos. Hay un banderín corto en las repisas muy cercanas a la cima. Donde cabe el largo se respeta la altura del símbolo. El asiento en la nieve vuelve a quedar libre.
- Pasaron las 116 comprobaciones de los osos, incluida la película. En los ocho fondos de noviembre y diciembre la legibilidad del contorno va del 98 al 100 %. El límite se mantiene en 95 %.

La ampliación de los refugios también cambió el sitio libre junto a la cima. Se ensayaron 26 saldos en cuatro tamaños de pantalla. En 320 px la cifra de la etapa baja para ceder la nieve a los tres osos. En apaisado se ensaya otra posición para la placa del escalador. En las celebraciones se comprueba el contorno completo del vapor y de la sombra antes de apoyar las tazas, incluidos los escritorios de 1440, 1920 y 2560 px. Pasaron las 13 comprobaciones del macizo y las 25 del baúl de la cumbre sin cambiar sus umbrales.

- A 844 × 390, «Tú» también puede ocupar el borde inferior cuando deja la repisa libre. Comprobé las dos tallas de la familia, los rótulos y el sendero con saldos de distinta magnitud.

## Para la siguiente expedición

Estas ideas quedan abiertas. El orden permite reutilizar los dibujos y horarios del pueblo.

| Propuesta | Cómo reconocerla si se construye |
| --- | --- |
| 247 · Seguir a un vecino | Desde el horno se sigue la misma canasta hasta su entrega. Salir devuelve al lugar de partida y a la hora real. |
| 248 · Ocho casas para las posadas | Cada hogar del 16 al 23 tiene su anfitrión y un detalle que suma al nacimiento, también cuando se vuelve otro día. |
| 249 · El tren de madera | Se ve cómo lo construyen los oseznos, desde el primer eje hasta que lo llevan a la escuela en Reyes. |
| 250 · Un año en un minuto | Un paseo continuo para la pantalla grande con pausa, recorrido manual y sin cifras del libro. |
| 251 · Escuchar las calles | Un control voluntario mezcla campana, comal, tren y lluvia por distancia. En reposo y al salir se apaga. |
| 252 · Postales en movimiento | Exportar una escena por fecha sin alias, saldo, texto privado ni metadatos de cuenta. |
