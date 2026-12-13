# Undécima expedición · Del sendero al libro

Continuación de la [décima expedición](decima-expedicion.md). La revisión se hizo con compras inventadas, un servidor desechable y sesiones de administración y lectura. La única escritura en GitHub se dirige a las ramas de la expedición. La decisión de integrar y desplegar queda aparte.

## Recorrido

| Campamento | Entrega | Cómo comprobarlo |
| --- | --- | --- |
| 201 · Meta junto al saldo | El espacio bajo el saldo indica cuánto queda para la etapa. Abre el detalle sin ocultar más paisaje. La lectura familiar conserva la atribución del libro. | En la muestra faltan 38,231 sats. Al pulsar se abre Progreso y el foco pasa a Ritmo. |
| 202 · Semana | La última compra acompaña al próximo plazo. Desde Constancia se llega a los movimientos de la semana. El aviso de efemérides se retira al dejar atrás la montaña. | Probar la vuelta con teclado y el aviso de una acción que se puede deshacer. Solo la efeméride depende de la visibilidad. |
| 203 · Sats y dólares | Los dos importes abren la ficha. El precio, TXID y otros detalles siguen disponibles. El resumen sobre Guardar muestra lo que va a cambiar. | En 390 × 852 el campo de sats pasó de unos 304 a 179 px desde el borde superior con el libro de muestra. En traslados se ven origen, destino y comisión. |
| 204 · Fecha y precisión | Repetir convierte los dólares al precio de la fecha elegida y marca los sats como estimación. El usuario puede corregirlos. Un importe escrito de cero requiere corrección antes de guardar. | Elegir Ayer, repetir y revisar la fecha. Comprobar el aviso antes de aceptar una estimación y los centavos al escribir la cifra real. |
| 205 · Borradores | Compra, venta y traslado conservan sus datos por separado. Se mantiene la lectura del formato anterior, con caducidad individual de siete días. El nombre de una wallet nueva solo se conserva con la hoja abierta. | Alternar las tres fichas, volver a abrir y descartar una. Probar una respuesta atrasada y una confirmación perdida. |
| 206 · Rótulos y nieve | Comparación de dos formas de medir los rótulos. Se conserva el dibujo actual del valle. | Véase el experimento de geometría. |
| 207 · Del mes a las compras | Un mes con compras enlaza a la lista filtrada. Volver recupera posición, foco, año y rango. Los importes se crean al desplegar el año y se retiran al cerrarlo. Los meses sin compras quedan sin enlace. | Abrir un mes con teclado, verificar ambos límites y volver. Incluye rol lector y letra muy grande. |
| 208 · Halving | Un medallón partido y los faroles acompañan la reducción a la mitad. En Gráficos, el cambio de subsidio se calcula a partir de la altura. | Vista previa desde Estado del sistema, salida con Escape y comprobación de 3.125 → 1.5625 BTC por bloque para el siguiente halving de la muestra. |
| 209 · Plaza de la ceiba | Luces en la torre, guirnaldas, barquito en la fuente y movimiento según la hora y la lluvia. La elección se conserva durante el paseo. | Probar de día, al anochecer, con teclado y sin animación. Al salir se retiran los controles y la escena. |
| 210 · El mirador de Constancia | El oso saluda desde una loma iluminada por el cielo del valle. La racha aparece una vez. Las huellas muestran compras habituales, los rombos indican semanas con compras exclusivamente extra y los círculos vacíos marcan pausas. | Elegir una semana, consultar sus compras y volver. Verificar 7 y 52 semanas, teclado, texto ampliado, modo claro, oscuro y movimiento reducido. |

## Cómo leer el sendero

La racha sigue el ritmo semanal o quincenal calculado por el libro. El sendero muestra semanas de lunes a domingo, con un máximo de 52. En una semana con ambos tipos de compra, la huella indica que se cubrió el ritmo habitual y el detalle suma todas las compras. Una compra extra de la semana en curso también se puede abrir aunque no se haya registrado la habitual.

Las flechas, Inicio y Fin permiten recorrer la ventana. Los botones a ambos lados del detalle evitan tener que acertar en una marca pequeña con el dedo. El foco de teclado recorre las dos flechas antes del enlace a las compras. Al volver de Movimientos se recupera el foco. Las dos barras inferiores muestran cuántas compras y cuántos meses van camino de la siguiente medalla. El reloj del valle cambia la luz de la ilustración. El movimiento del oso y de su bandera se limita a la tarjeta visible y respeta las preferencias de efectos.

## Una corrección que desaparecía al volver al comprobante

Una actualización iniciada antes de editar podía devolver la versión anterior cuando el servidor ya había confirmado la nueva. Ahora la lectura comprueba que siguen vigentes el usuario, su rol y las colecciones con las que comenzó. La próxima sincronización vuelve a pedir el libro. La prueba retiene la lectura antigua hasta guardar una corrección de $25.13 y verifica el comprobante al liberarla.

También se simula una compra aceptada por el servidor cuya respuesta se pierde. Reintentar en la misma hoja reutiliza la clave del primer envío y deja una sola compra. Cerrar la hoja termina esa intención. Las claves permanecen solo en memoria.

## Experimento de geometría

En Chromium local se alternaron dos aperturas por variante y tamaño. El navegador de la prueba inyecta un mapa de cajas de texto por dibujo. Se comparan los rótulos, sus fondos, las banderas, la placa y los osos. La prueba mide el tiempo acumulado al etiquetar en milisegundos, con los efectos desactivados para comparar la posición final.

| Ancho | Inicio actual | Inicio con mapa | Giro actual | Giro con mapa |
| --- | ---: | ---: | ---: | ---: |
| 412 px | 122,55 | 82,60 | 389,20 | 424,70 |
| 320 px y letra muy grande | 122,90 | 79,95 | 432,30 | 349,20 |

En la apertura se pasó de 14 a 12 lecturas y en el giro de 32 a 28. La primera lectura costó 72,40 y 57,55 ms en el dibujo actual. La búsqueda de sitio para los osos costó 67,40 y 91 ms. Las muestras son pequeñas y la carga del entorno varía. La diferencia al girar no es consistente. El experimento queda en las pruebas. No se ha reducido la calidad de la escena ni se atribuyen estas cifras a un dispositivo físico.

## Navegación entre columnas

En un escritorio de 1280 px, el calendario mensual cambia de columna cuando llega la respuesta del nodo. Antes de la corrección, si se elegía un mes justo antes de recibirla, el foco terminaba en el cuerpo de la página y pulsar Intro dejaba de abrir los movimientos. Ahora el cambio de columna devuelve el foco al mismo control. `node tests/undecima_periodos.mjs` retiene la respuesta hasta enfocar diciembre y pulsa Intro sin volver a seleccionar el mes.

## Apertura de la montaña y llegada a Constancia

Al reemplazar el paisaje, las capas pedían de nuevo la altura de la escena. Ahora el observador de tamaño aporta la altura y el desplazamiento se actualiza al desplazarse la ventana. El dibujo nuevo recibe su transformación aunque la altura sea idéntica. Si el navegador no ofrece la medida, se mantiene la lectura directa.

Constancia reserva su espacio y ofrece las semanas, cifras y controles desde el inicio. El guardabosque y la entrada escalonada de las huellas esperan hasta que la tarjeta esté a 320 px de la ventana. También se prepara al imprimir. Sin observador se dibuja de inmediato. La bandera y el gesto del oso siguen dependiendo de la visibilidad.

En una comparación local con Chromium a 412 × 823 px y un año ficticio, antes de bajar había 99 elementos en el mirador y se habían iniciado 52 animaciones de huellas. Al diferir el dibujo quedó un solo elemento de reserva y ninguna huella había empezado a animarse. En pantalla se conservaron los 99 elementos, las 52 entradas y los 453 px de altura de la tarjeta. El tiempo de aplicar las capas al sustituir el paisaje pasó de 23,9 a 0,2 ms en ese par de aperturas. Es una observación aislada con otras pruebas en paralelo. El control reproducible comprueba posiciones, contenido y animaciones, sin fijar un tiempo de CPU.

Al abrir una ficha se sigue pausando la escena que queda detrás. Las reglas que empezaban por `body:has(...)` y terminaban en `*` provocaban recálculos de estilo en casi toda la página al añadir dibujos. Ahora la pausa se indica en la raíz de cada escena afectada. También se evita medir la barra de navegación para la invitación a anotar cuando el libro ya tiene compras.

En seis aperturas de la rama de Pulso con el año ficticio, alternando solo los estilos, se contaron los eventos `UpdateLayoutTree` de Chromium a partir de `libro:saldo` con `args.elementCount` de al menos 1,000. Hubo 8, 7 y 6 con los estilos anteriores y 0, 0 y 0 con el ajuste. La traza se tomó con `devtools.timeline`, 412 × 823 px, escala 1.75, efectos completos a las 9 y sin GPU. La carga de la máquina varió entre aperturas. Esta medida describe el tamaño de los recálculos y no permite deducir una tasa de fotogramas.

Para comprobar las pausas de la plaza, la laguna y el taller, la entrada del mirador y el movimiento del fondo se pueden ejecutar estas pruebas.

```sh
node tests/undecima_plaza.mjs
node tests/segunda_valle.mjs
node tests/novena_cielo.mjs
node tests/undecima_constancia.mjs
BLOQUE='atmósfera: parallax' node tests/test_ui.mjs
```

## Reproducción

Con las dependencias de pruebas y Chromium instalados, desde la raíz del repositorio.

```sh
node tests/undecima_constancia.mjs
node tests/undecima_periodos.mjs
node tests/undecima_hoja.mjs
node tests/undecima_confirmacion.mjs
node tests/undecima_plaza.mjs
RONDAS=2 node tests/diagnostico_undecima.mjs
```

`CAPTURAS` permite indicar un directorio privado para inspeccionar las pantallas del libro de muestra. La comparación de tiempos es manual. Las pruebas funcionales se ejecutan en la integración continua. Los resultados que requieren equipos reales siguen en [el registro de los campamentos 117, 145, 149, 151 y 152](pruebas-aparatos.md).

## Continuación

Estas propuestas se trabajaron en la [duodécima expedición](duodecima-expedicion.md). Se añadió la revisión de luces del campamento 215. La elección manual de la torre permanece hasta el siguiente relevo de luz y los borradores pasan a separarse también por autor.

- **211 · El tren de las estaciones.** Probar en la plaza una visita breve del tren de la montaña con pasajeros y mercancía distinta según la estación. Reutilizar el reloj de la escena. Evitar bucles mientras queda fuera de la vista.
- **212 · Cartas de la ruta.** Ofrecer el mirador de Constancia como postal guardable con el oso del mes y sin cifras, notas, fechas ni nombres. Comprobar que el archivo se genera localmente y se oculta en modo discreto.
- **213 · El coste de buscar sitio.** Medir candidatos y descartes al colocar los osos en la nieve y repetir giros con fuentes cargadas. Exigir la misma composición antes de plantear un cambio.
- **214 · Confirmación al volver.** Estudiar cómo reconocer una operación ya aceptada si se perdió la respuesta y se cerró la hoja. Evitar envíos automáticos y distinguirla de dos compras legítimas iguales, también al cambiar de cuenta.
