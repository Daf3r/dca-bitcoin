# Refugios de altura

Continuación de la decimotercera expedición de Libro DCA. Este tramo tiene su propia rama. No requiere que la plaza de diciembre se integre primero.

## 237 · Una casa por cota

Antes, los hitos se dibujaban según el orden en la pantalla. Un mismo campamento podía tener otro tamaño al girar el dispositivo y todos los picos usaban el mismo mojón. Al tocar la bandera se veía una tienda. La visita decidía el tipo de casa con una segunda copia de los umbrales de la tarjeta de progreso.

Ahora `refugioDeHito` elige el lugar a partir de los sats del campamento y `nombreRefugio` le da el nombre que se ve y se escucha. El botón de entrada anuncia el destino. El mapa, las tres o cuatro banderas visibles, la parada intermedia del resumen y la visita comparten esas claves. La altura, la fecha de la primera llegada, las metas, el saldo y los permisos no intervienen en esa elección. El porche de 10.000 sats sigue siendo la primera parada del sendero inicial.

Para comprobarlo, hacer la primera subida con menos de 100.000 sats y luego pasar por 100.000, un millón y diez millones. Volver a abrir la misma bandera antes y después de rotar. La cabaña, el mirador y el observatorio conservan su identidad al pasar de cima a parada alcanzada. Los casos de `tests/test_lib.mjs` incluyen cotas exactas y la última unidad de cada tramo.
