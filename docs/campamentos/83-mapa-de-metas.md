# Campamento 83 · Mapa de metas

En Resumen, «Próxima etapa» mantiene el anillo y las divisiones del tramo. «Explorar metas» abre un mapa de objetivos para ambas clases de cuenta. La ruta usa dos escalas.

- El anillo mide el avance entre la etapa anterior y la siguiente. Al pasar una etapa vuelve a comenzar.
- La estrella sobre la ruta mide el saldo del libro respecto al destino completo. Por ejemplo, con 532,702 sats rumbo a 750,000 el anillo marca el 13 % de la etapa que empieza en 500,000. El mapa lleva el 71 % del objetivo total. Se mantienen todos los decimales en BTC y los sats exactos junto al marcador.

El selector recorre las siguientes etapas, la cumbre y el primer escalón después de esa cumbre, incluso a partir de un bitcoin. Elegir otra vista no cambia el libro ni altera la celebración de una compra. La sierra se dibuja al abrir y se desmonta al salir. En el mapa de bosque, tarde o cumbre, el pequeño levanta los binoculares para reconocer el camino. La bandera ondea y las golondrinas cruzan el cielo. La posición de la estrella viene de la longitud real de la curva SVG. Los movimientos decorativos se detienen al perder de vista la ilustración o al reducir efectos.

## Distancia y ritmo

`distanciaMeta` calcula lo que falta en sats, BTC y dólares. Solo se calcula el equivalente en dólares si hay un precio válido. Se indica su procedencia, antigüedad y si se dejó de actualizar. El ritmo habitual proviene de `resumen`, con la misma ventana de 182 días, mínimo de tres compras habituales, ventas y gastos descontados y las compras extra excluidas.

«Simular aportes» permite escribir una cantidad en sats o dólares y elegir una vez a la semana, cada 14 días o una vez al mes. Es un ensayo temporal. Con dólares se usa la cotización mostrada, fija en el escenario, y se redondea hacia abajo cada aporte a sats completos. Se supone el primer aporte al final del primer periodo, sin ventas ni comisiones. El día 31 se limita al último día del mes de llegada. A más de cinco años se omite la fecha. Cambiar de unidad vacía el campo. Cerrar el mapa borra el ensayo.

Con la cuenta que anota, «Escribir para esta meta» abre el formulario existente con el destino elegido, incluso si está más lejos que sus opciones habituales. Cancelar devuelve el foco al mapa. Continúan vigentes la confirmación, permisos y validaciones del servidor de cartas.

## Comprobaciones

`BLOQUE='campamento 83:' node tests/test_ui.mjs` cubre el saldo inicial del escenario `medio`, la estrella, la carta cancelada, una meta de 1.25 BTC, la cuenta de lectura, movimiento reducido, el modo sin precio y la simulación sin escrituras. `node tests/test_lib.mjs` incluye cálculos manuales de equivalencias, último aporte parcial, ritmos, límite temporal y año bisiesto. La inspección inicial en Chromium y axe abarcó 320, 390, 768, 844, 1200 y 2560 px con ambos temas y distintos tamaños de letra.

La prueba de salida del 83 requiere todavía el recorrido completo de creación, edición, anulación y salto de la ceremonia de varios hitos.

## Llegadas y postal

En el mapa, «Llegadas» aparece cuando hay al menos una etapa cruzada. `primerasLlegadas` recorre los movimientos vigentes en el orden del libro y conserva el primer día en que se cruzó cada marca. Agrupa las alcanzadas en una misma fecha y enseña las cifras de cierre por separado. Una venta posterior conserva la llegada. Una edición o anulación puede cambiarla o retirarla. La columna de pasos, los controles de fecha y el acceso a la película permiten reconstruir la subida.

Se dibuja un único lienzo de 1600 × 1000 al abrir el recuerdo. Los polígonos del saludo de la familia pasan al lienzo mediante `Path2D`. Hay tres tintas para las postales, con un velero en el lago, flores, una bandera y matasellos de huella. Al volver al mapa o cerrar, se suelta el lienzo. «Guardar PNG» descarga localmente la vista previa. El archivo se llama `postal-del-valle.png` y por defecto excluye fechas, cantidades, nombres y notas. Se puede añadir la etapa más alta de esa jornada y la fecha. Al salir del registro vuelve a ser una postal sin cifras.

El atajo R2 del 91 conecta los destinos futuros de la lista «Etapas» en «Todo junto» con el mapa, y permite volver a la lista al cerrar. Desde una llegada se puede consultar la distancia a la meta siguiente sin abandonar el diálogo.

Las 35 comprobaciones del bloque 83 incluyen la descarga, la igualdad de sus bytes con la vista previa, el regreso de la película y el foco del atajo. Se probaron seis tamaños en Chromium con axe, los dos temas y letra ampliada. Pasaron también las 135 comprobaciones del bloque de etapas del 21 y 43 de Diario y cartas del 15A para el mapa. La suite de lógica lleva 1.674 comprobaciones.
