# Paradas a tu ritmo

Los campamentos 258 a 262 añaden refugios para las próximas semanas. Las banderas grandes, las primeras llegadas y las metas elegidas a mano permanecen en el libro.

## 258 · Cómo se elige una parada

El recorrido se calcula en el navegador a partir de las compras, ventas y gastos ya leídos por la cuenta. No hay solicitudes nuevas ni cambios en los datos guardados. Cambiar el precio del día no mueve una bandera. La cuenta de lectura usa el mismo libro.

1. Cada semana del calendario comienza el lunes. Los pagos habituales de una semana se suman. Se observan hasta 26 semanas, incluyendo las vacías entre compras. Hace falta actividad habitual en al menos tres semanas distintas. Para un libro corto cuenta el intervalo que ya cubren sus compras. Una quincena o un mes dejan sitio al periodo de la última compra.
2. Para estimar lo habitual se toma el menor entre el total comprado sin extras y la mediana semanal de las semanas activas multiplicada por su número. Se restan las salidas una sola vez y se divide por las semanas observadas. Un traslado mantiene el saldo. Su gasto de red se descuenta como cualquier salida.
3. Las extras cuentan en el saldo y cruzan paradas. No fijan el ritmo. Se busca un destino a unas dos semanas de avance neto, con una cifra redonda a la escala del paso. Si una etapa permanente queda a tres semanas o menos se aprovecha esa etapa. La previsión cubre tres destinos seguidos y respeta el límite de emisión.
4. La siguiente parada se reconstruye recorriendo las llegadas en orden. Avanzar no la desplaza. Después de una caída sostenida del ritmo se puede añadir otra antes. Se exige que la distancia restante supere seis semanas en tres semanas activas. Hay un atajo si el presupuesto cae de forma clara. Con al menos seis semanas de compras habituales, cuando tres de las últimas cinco aportan menos de dos tercios de la mediana, se toma la mediana de esas cinco para calcular lo habitual. Si faltan más de tres semanas con ese paso, se intercala una parada más cercana. Se siguen descontando las mismas salidas. Tras una pausa de al menos 26 semanas se aprende en el nuevo ciclo. Volver a una cota que ya se pasó no da otro sello.
5. Al empezar hay señales en 10, 25, 50, 75 y 100 mil sats. Si todavía faltan datos, hubo una pausa larga o las salidas anulan el ritmo, se puede consultar la distancia sin presentar una fecha como si se supiera.

El cálculo es una orientación en sats. La cotización de mañana, los gastos y la decisión de volver a comprar son desconocidos. No se programan compras ni se cambia la frecuencia de los avisos.

### Comprobaciones

- `node tests/rumbo_del_libro.mjs` cubre compras divididas, semanas sin actividad, frecuencias, extras, cambios de presupuesto, salida y regreso, saldos en ambos extremos, recálculo y 220 operaciones reproducibles. La prueba usa datos ficticios.
- La ruta se comparte entre las vistas del libro. La caché se invalida al cambiar fecha, sats, importe, tipo u origen habitual de una fila y al cambiar de día. Un nuevo precio no obliga a reconstruir el recorrido.
- Las reglas se comprueban en las pruebas de cálculos y de tipos en GitHub. Las cartas, avisos y la cronología de hitos permanentes conservan su propio calendario.

## 259 · Una extra, una vez

El simulador propone el importe habitual de una semana activa y la frecuencia del libro. Con precio de BTC vigente comienza en dólares si se conoce ese importe. Si el precio falta o está atrasado, propone sats. Sin suficientes compras, deja el importe libre. La extra empieza en cero. Puede escribirse cualquier importe válido, usar el mismo del aporte o el doble. Al cambiar de unidad se vacían ambos campos.

- El ensayo suma la extra una sola vez hoy y sitúa el primer aporte regular al final del periodo elegido. En dólares mantiene la cotización indicada, avisa si quedó desactualizada y trunca cada operación por separado a sats enteros. No presupone comisiones ni ventas futuras.
- El resultado muestra si la extra cubriría la distancia por sí sola. Un plazo de más de cinco años se presenta sin una fecha precisa. No se compra, guarda ni programa nada al simular.
- Prueba ficticia con 2,972,307 sats y BTC fijo en $65,000. Para llegar a 3.5 millones hacen falta siete aportes semanales de $50. Si se ensaya una extra de $100 hoy, quedarían cinco. El cálculo en sats funciona con el precio ausente.
- `node tests/paradas_del_valle.mjs` comprueba la lectura y la administración a 320, 390 y 1,360 px, cierre y reapertura, controles de teclado, contraste y anchos del diálogo, cambios de precio y ausencia de escrituras.

## 260 · Tres lugares a la vista

En Metas se puede elegir una de las próximas paradas o seguir hasta una de las etapas grandes. Cada parada tiene una estampa y un paisaje animado. Seis destinos se turnan conforme avanza el recorrido. El faro tiene un velero, el molino gira, el tren pasa sobre el río, el invernadero florece, un ave ronda el mirador y una cabina sube al teleférico. De noche cambia la luz y en Navidad se encienden los farolitos.

- El plazo expresa semanas completas aproximadas, redondeadas hacia arriba. Más allá de doce semanas se expresa en meses. Si no hay ritmo fiable se muestra la distancia. La siguiente parada personal se mide desde el inicio del tramo. Las metas permanentes y las elegidas a mano siguen mostrando el total desde cero en el mapa.
- Al simular, cada botón indica los aportes necesarios desde el saldo actual. Una extra cambia los tres cálculos, siempre como una sola compra de hoy para cada destino. Las columnas son alternativas, no se suman. La frecuencia y la unidad se conservan al pasar de una a otra.
- Una nueva cumbre personal o familiar propone el primer destino. Las cumbres ya guardadas conservan su nombre e importe. La carta voluntaria recuerda los sats elegidos aunque la ruta cambie después. Su selector, la carta y el registro usan el mismo formato sin redondear a otra cota. Se conservan los permisos existentes.
- Se probaron los tres tamaños, los seis lugares, día y noche, el tema claro, teclado, cuenta de lectura con letra ampliada y el regreso desde las postales. Los bloques de mapa y cumbres de `tests/test_ui.mjs` conservan las comprobaciones de accesos, distancias, cartas, creación de metas y corrección del libro.

## 261 · Del saldo a la montaña

La línea bajo el saldo de administración y la tarjeta de Resumen usan la misma parada cercana. El anillo mide el tramo desde la salida. Al desplegarlo, las dos barras distinguen ese avance del porcentaje sobre la meta completa y se conserva como referencia la etapa permanente. La voz de lectura y la privacidad se mantienen.

- Las tres estampas de la orilla se pueden tocar, igual que los importes de debajo. Se abre el mapa en esa parada y al cerrar se vuelve al botón que la abrió. La primera tiene una actividad propia con todos los efectos. Se detiene fuera de pantalla y se respeta la reducción de movimiento.
- **Ver montaña** conserva las etapas entre refugios con su escena, su actividad a cada hora y su mochila sobre el segmento correspondiente. **Ver paradas** vuelve al recorrido corto. El cambio de precio conserva la elección mientras se está leyendo.
- La señal con el edificio de la próxima parada marca su altura real. Se coloca al trazar el relieve y deja espacio para las banderas, la familia, el caminante y la cabecera. Si no encuentra sitio se conserva el acceso desde Resumen y Metas. El cartel responde a toque y a teclado. Se oculta durante la subida, salvo al navegar hasta él con teclado, y en TV.
- La regla de **Anotar compra** usa el mismo origen y destino. Al guardar, el aviso se refiere al tramo que queda. La primera compra nueva que alcanza la parada recibe una estampa del lugar. Si el salto cruza más de una, sale la más alta. La celebración de una etapa permanente tiene prioridad. No reaparece la estampa al recuperar un saldo, reclasificar una entrada o registrar una fecha antigua.

### Los recuerdos del recorrido corto

En **Metas → Llegadas** se pueden alternar las primeras etapas y las visitas a los seis lugares. Al abrir el mapa se reconstruye la última altura estrenada en cada uno. Una bajada no lo borra y recuperar la misma altura tampoco da un sello nuevo. Se conserva como máximo una visita por lugar en memoria. Los datos de origen siguen siendo los movimientos del libro. Si una compra se corrige o anula, se vuelve a calcular el álbum.

Las postales de 1600 × 1000 dibujan el lugar visitado junto al trío del valle. No llevan datos financieros ni fecha de forma predeterminada. Cambiar de colección o cerrar la vista desmarca la casilla de inclusión. La descarga no necesita enviar imágenes ni cantidades a un servidor.

## 262 · Pruebas con libros ficticios

- `node tests/rumbo_del_libro.mjs` cubre compras divididas, altas y bajas de presupuesto, aportes semanales y espaciados, gastos, pausas, entradas atrasadas, límites, fechas y la reconstrucción de los recuerdos. Incluye 220 pasos de un recorrido reproducible.
- En la prueba de nueve semanas a $50 con BTC a $65,000, se agregan 76,923 sats por semana. Con un saldo de 3,055,607 faltan 94,393 para 3,150,000 y los siguientes destinos están en 3,300,000 y 3,500,000. Al probar una extra única de $100 se suman 153,846 sats solo al escenario. Al empezar otra simulación la extra queda vacía.
- Se ensayó un cambio de veinte semanas de $50 a compras de $5. A la tercera semana de menor aporte, la primera parada pasó de 4,650,000 a 4,637,500 sats. Se mantuvo un destino a tres aportes o menos en las siguientes catorce semanas.
- `node tests/paradas_del_valle.mjs` recorre el cartel, Resumen, la previsión de la hoja, las tres visitas, las cartas, el simulador y el álbum. El caso de guardado intercepta el envío en el navegador y comprueba la estampa. Los recorridos de consulta y simulación comprueban que no hay escrituras.
- Los bloques 16, 21 y 83 de `tests/test_ui.mjs` verifican la regla de la compra, las etapas permanentes, las cartas, las cumbres personales y familiares y el mapa. `node tests/undecima_periodos.mjs` comprueba los dos destinos y el regreso desde el saldo.

### Prueba de la señal

En Chromium se alternaron 26 saldos de prueba a 320, 390, 430, 768, 844, 1,100, 1,440 y 2,560 px de ancho. La comprobación recorrió los puntos del sendero y los límites de los rótulos, la cabecera y los osos. En la primera pasada, a 320 px, la cifra más larga no cabía. La etiqueta corta usa el nombre del lugar y conserva el dato exacto en el nombre accesible y el destino. Se repitieron los seis saldos mayores en los ocho tamaños. También se comprobaron los accesos de escritorio, los tiempos de las animaciones y la tarjeta con letra ampliada.

### Foco, unidades y presupuesto de escena

- La tecla Tab pasa por la parada y las banderas según su altura en pantalla. El regreso del diálogo conserva el foco en el cartel. En la tarjeta del itinerario, «Ver montaña» vuelve a mostrar la próxima etapa.
- Si la meta está en BTC, la distancia indica la unidad, incluso por debajo del bitcoin. En el caso extremo de prueba, el teléfono de 320 px muestra «73M sats» hasta la parada y «209 BTC» hasta la etapa. A 390 px se leen los sats completos.
- El farol aprovecha el grupo de la fachada y la nieve se recorta sobre su trazo. Con la misma animación y sin subir topes, la escena de día pasó de 843 a 839 elementos en la prueba local. Se verificaron siete escenas con las tazas, la cena, los cohetes y la TV.

- En la muestra anual del bloque 17 (390 × 844), al incluir los destinos la página medía 3.348 px en local. Reducir los huecos entre tarjetas y aprovechar los márgenes de teléfono la dejó en 3.222 px. Las tres señales, el plazo, los atajos y el recibo siguen a la vista y conservan objetivos de al menos 44 px.

Las pruebas de software no miden la respuesta táctil de un teléfono físico. Queda para la revisión en equipos reales la fluidez con el modo de ahorro, el mando de TV y la lectura de los destinos con VoiceOver y NVDA.
