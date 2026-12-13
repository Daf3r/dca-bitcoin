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
