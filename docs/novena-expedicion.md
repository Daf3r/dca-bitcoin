# Novena expedición · Las luces del valle

La rama `rediseno/novena-expedicion` parte de la [octava expedición](octava-expedicion.md). Son veinte campamentos. El estado **En equipo** necesita una observación en hardware o con un lector de pantalla real. Las pruebas de Chromium sirven para detectar errores antes de esa visita.

**Avance · 15 de 20.** Los quince cambios de aplicación tienen pruebas en esta rama. Los cinco recorridos que necesitan aparatos siguen abiertos. Para retomarlos, usa la [hoja de pruebas](pruebas-aparatos.md#novena-expedición--cinco-recorridos-en-equipo) y el [comparador local](comparar-medidas.html).

## Ruta de trabajo

| N.º | Estado | Para darlo por terminado |
| --- | --- | --- |
| 185 | Hecho | Dar a cada cronista su gesto y oficio. Visitar a Reed Richards y Victor von Doom desde el valle y desde Historia. Activar y quitar el cielo de Doomsday sin cambiar la hora ni las metas. Los retratos completos solo se descargan al abrir las estampas. |
| 180 | Hecho | Vista previa privada del certificado. Imprimir una hoja en A4 y carta con opción de omitir nombres y cantidades. |
| 181 | Hecho | Recorrer los sellos por trimestre, abrir un comprobante y conservar la semana al volver. |
| 182 | Hecho | Consultar el archivo del Diario por fechas con registros, sin fabricar noticias ni cotizaciones. |
| 190 | Hecho | Organizar las medallas por colección, con fecha y acceso al reverso de las ganadas. |
| 191 | Hecho | Visitar el álbum de la familia sin exportar nombres, iniciales ni cifras. |
| 164 | Hecho | Desde la bandera, comparar la estación de la llegada con la de hoy, distinguiendo el paisaje ilustrado de los datos del libro. |
| 186 | Hecho | Dar vida al interior de cada refugio al abrirlo. Parar al salir y respetar el movimiento reducido. |
| 187 | Hecho | Variar la fauna por hora y temporada. Comprobar apariciones y pausas al ocultar la escena. |
| 188 | Hecho | Reflejos de agua coordinados con las luces, con un dibujo legible también en reposo. |
| 189 | Hecho | Reflejar metas alcanzadas en el camino. Distinguir el progreso actual del recuerdo de una llegada. |
| 153 | Hecho | Cambiar la luz del lago con el mando desde el álbum, volver al mismo punto y conservar el reloj real. |
| 163 | Hecho | Recorrer la constelación elegida en la tele sin cifras. Comprobar ampliación, pausa, salida y descarte del trazo. |
| 192 | Hecho | Paseo automático de TV con pausa y salida manual. Sin importes, sonidos imprevistos ni relojes duplicados. |
| 183 | Hecho | Distinguir motores de inicio y fin, separar pausas del valle y del resto, comparar a igual cadencia. |
| 151 | En equipo | Contrastar los picos de pintura de Historia en GPU física, con las siete vistas y sus animaciones. |
| 152 | En equipo | Medir en Android de poca memoria el coste de reconstruir la tabla, el regreso del foco y las recargas. |
| 117 | En equipo | Repetir el [recorrido de aparatos](pruebas-aparatos.md) en iPhone, Android, PC de alta frecuencia y tele con mando. |
| 145 | En equipo | Comparar tres pasadas con y sin ahorro en iPhone, con iguales datos, clima y efectos. |
| 149 | En equipo | Escuchar con VoiceOver y NVDA la tabla de 600 filas, encabezados, notas y regreso tras editar. |

## Cómo se prueba

Los trabajos de navegador de `pruebas.yml` reparten los doce archivos `tests/novena_*.mjs` en tres grupos. Para la prueba de impresión hacen falta `pdftotext` y `pdfinfo` de Poppler. Para comprobar los dos motores, ejecuta `novena_orillas.mjs` también con `WEBGL=1`.

Solo con libros ficticios. Separar comprobación de código, captura en navegador y resultado en dispositivo. Las mediciones de versiones anteriores se conservan como referencia histórica. No contar una comprobación en otro motor o aparato como validación de esta revisión.

En la revisión local de archivos `81e0f6e8ed85` pasaron 1,825 comprobaciones de lógica y 1,761 de la API. Se validaron los 118 archivos que recorta el servidor, Biome y Ruff. También pasaron los bloques de navegador de los campamentos 80 y 89, las seis obras de Historia con libros de una compra y de hasta 5,000 movimientos y las pruebas de teclado de la tabla con 600 filas en ambas clases de cuenta. Los resultados de la rama en Chromium no certifican un televisor ni una GPU física.

### 185 · Dos mentes, un cielo

El tablón está entre el pueblo y el lago. Si no cabe, las estampas pasan a la plaza del pueblo. En Historia también están en la Galería del valle. Las dos láminas son estáticas. Se pueden ampliar, guardar o visitar con teclado. Escape cierra primero la ampliación. Se cargan dos miniaturas de 108 px y las ilustraciones de 1254 px se piden al abrir.

**Activar Doomsday** ilumina el observatorio de la torre Baxter, el castillo de Latveria y una grieta en el cielo. Se guarda solo la preferencia `libro.incursion` en el dispositivo. **Volver al valle habitual** la borra. Las luces usan las pausas del paisaje y respetan el movimiento reducido. En el selector del anuario, los tres cronistas tienen accesorios distintos.

- `node tests/novena_retrato.mjs` comprueba la apertura, la descarga, el foco, la navegación y la vuelta al mismo sendero en tres tamaños.
- `node tests/novena_orillas.mjs` y `WEBGL=1 node tests/novena_orillas.mjs` prueban giro, áreas de toque y composición en cinco encuadres. Chromium usó SwiftShader en la pasada con Pixi. La prueba también detectó y permitió corregir que las cifras giraran al redimensionar la pantalla.
- En pantallas bajas se revisa desde la plaza. Al abrir por ese camino se debe cerrar tanto la lámina como la plaza al aplicar el cambio.

#### Coste de Doomsday en fechas con muchos elementos

La torre, el castillo y el portal comparten `orillas.svg` entre la montaña y la TV. El navegador lo pide con la versión de los archivos al activar la ambientación. Las seis agujas usan el mismo dibujo y los ocho pisos de la torre se agrupan por color. El andén se sigue ajustando a la vía. La órbita, las ventanas y los reflejos siguen animados.

En el escenario de 1,000 compras, el primer dibujo superaba el límite de 1,100 elementos en Nochebuena. Con los archivos `275a5c6f6c19` se repitió el recorrido local con todos los efectos. El banco cuenta los elementos dentro de la montaña. La memoria del navegador, el consumo de batería y los fotogramas en un aparato real se miden por separado.

| Pantalla | Antes a las 20 h | Ahora a las 20 h | Ahora con fuegos artificiales |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 1,194 | 1,012 | 1,042 |
| 1920 × 1080 | 1,201 | 1,019 | 1,057 |
| 2560 × 1440 | 1,190 | 1,016 | 1,046 |

Para repetir los seis casos en Bash, ejecuta `SOLO=Doomsday node tests/banco_rendimiento.mjs --rapido`. Las pruebas de las estampas y el Paseo verifican que el navegador dibuja las tres piezas. En una comprobación local del arte a tres escalas, las diferencias frente al dibujo anterior quedaron por debajo de 11 niveles por canal de color sobre 255.

#### La órbita de la torre Baxter

El punto que recorre la órbita mantiene un halo de un píxel. Antes, el navegador tenía que corregir el grosor del borde mientras el punto giraba sobre la antena. Ahora la torre calcula el tamaño del punto al colocarse. Dos giros opuestos mantienen su orientación durante los seis segundos de la vuelta. Con movimiento reducido queda fijo en la pista. Las luces del castillo conservan su propio ritmo.

Se compararon los archivos `dc55677f87a4` y `2076a194848d` con Doomsday activo en Chromium para Linux, sin GPU física. Se usó el libro de prueba `portafolio`, con SVG, todos los efectos, tema oscuro y las 21 h del 12 de diciembre de 2026. Tras cinco segundos de carga, se midieron 4,5 segundos de valle en reposo. Se alternó el orden y se descartó un calentamiento por pantalla y versión. El tiempo de CPU corresponde a `TaskDuration` en el reloj de hilo de Chromium, dividido por el tiempo transcurrido.

| Pantalla y escala | Antes, ms de CPU por segundo | Ahora, ms de CPU por segundo | Animaciones activas antes y después |
| --- | ---: | ---: | ---: |
| 430 × 873 a ×3 | 403 | 227,5 | 57 |
| 1440 × 900 a ×1 | 111 | 62 | 59 |

Son medianas de seis pasadas por versión y tamaño. La prueba de la órbita verifica cuatro posiciones y la posición fija al reducir el movimiento. El consumo de batería y la cadencia real en el iPhone siguen pendientes en el campamento 145.

### 180 · Un diploma para compartir

En Historia, abre **Certificado de altitud** y pulsa **Preparar impresión**. El papel se genera sin nombre personal, montaña personalizada, saldo, racha ni recuento de compras. También cambian el lacre, el marco y el rosetón para que sus trazos no revelen el progreso. El título del PDF solo identifica el documento. El lector puede incluir las cifras. Quien administra el libro también puede incluir nombres.

Cada visita comienza sin permisos marcados. Imprimir con el teclado desde el original produce la copia reservada. `node tests/novena_diploma.mjs` usa Chromium y Poppler para leer el texto, el título y el número de páginas en A4 y carta. Se comprobaron las dos clases de cuenta y la letra grande a 320 px.

### 181 · Pasaporte por trimestres

En Historia, abre **Línea → Pasaporte de semanas**. La vista inicial conserva los 24 sellos más recientes. El selector salta a trimestres con compras. Cada sello abre una postal con las compras de esa semana y sus comprobantes. Escape vuelve primero a la compra y después al sello, dentro del mismo trimestre.

La primera compra de la semana determina el trimestre. Una semana que cruza de año conserva un único sello. Las ventas quedan fuera. `node tests/novena_pasaporte.mjs` cubre ese límite, la paginación, el teclado y el acceso de lectura a 320, 390 y 1180 px.

Con los archivos `e4366096f4a4`, el nombre accesible del botón coincide con el texto visible de la semana y los sats. La descripción incluye el número de sello, el número de compras y el saldo de cierre. La prueba comprueba ambos al abrir el pasaporte y al cambiar de trimestre. Se auditó Historia con las secciones abiertas en claro y oscuro con ambas clases de cuenta en Chromium. La escucha en equipos reales sigue pendiente.

### 182 · Archivo del Diario

En Resumen, abre el Diario y toca **Archivo**. Solo aparecen meses y días con compras o salidas. La ficha se reconstruye desde los movimientos en orden y muestra las entradas, salidas y el saldo de cierre. Si ese día se llegó por primera vez a una etapa, figura en el titular. La ilustración representa la altitud de cierre. La ficha no conserva copias de los movimientos al cerrar.

`node tests/novena_archivo.mjs` cubre una venta después de una primera llegada, días sin operaciones, exclusión de fechas futuras y tres tamaños de pantalla con regreso al Diario de hoy.

### 190 · Dos colecciones

En Historia, **Medallas** agrupa las de compras y las de tiempo. El canto redondo de las de compras y el octogonal de las de tiempo permiten distinguirlas también sin color. Las ganadas muestran la fecha y abren la celebración con su reverso y el acceso a la película. Se conserva una única próxima medalla inactiva por colección.

`node tests/novena_colecciones.mjs` recorre ambos reversos desde Resumen a 1152, 390 y 320 px, comprueba la fecha y vuelve al botón de origen.

### 191 · Tres postales de familia

En **Historia → Anuario → Familia → Postales de familia** hay tres escenas. Floración, Arcoíris y Luciérnagas usan las mismas figuras que saludan en el pueblo. La descarga es un SVG independiente, sin hojas de estilo de la app. La función de dibujo solo recibe el motivo. No lee el árbol de la familia ni el contenido del libro.

`node tests/novena_postales.mjs` comprueba la validez del SVG, la ausencia de textos y recursos externos y la igualdad de los archivos entre dos cuentas y dos tamaños de pantalla. El enlace temporal se libera al cambiar de escena o cerrar las postales.

### 164 y 186 · Al otro lado de la bandera

Pulsa una bandera y **Entrar al refugio**. Por debajo de un millón de sats abre la cabaña con su chimenea. A partir del millón abre el mirador con las plantas, y desde los diez millones el observatorio con el telescopio. Cada escena incluye un oso, vapor en la taza y un farol. Las animaciones solo se montan al entrar y se retiran al salir.

Cuando se conoce una primera llegada anterior a hoy, los dos botones cambian el paisaje de la ventana manteniendo la misma hora. Las fechas proceden del libro. El dibujo representa la época seca o lluviosa según el calendario de El Salvador. No se guardan condiciones meteorológicas pasadas.

`node tests/novena_refugios.mjs` comprueba tres alturas, tres anchos, navegación, regreso a la bandera, pausas al salir, movimiento reducido y reglas automáticas de accesibilidad. La escucha de lectores de pantalla sigue en el 149.

### 189 · La vuelta a una meta

El tramo naranja marca el saldo actual. En el mapa de cumbres, las rayas señalan la distancia ya recorrida por encima del saldo, hasta el máximo de la meta. El banderín usa el diseño elegido. En la montaña, una bandera verde agua con insignia recuerda una llegada anterior cuando el saldo ha bajado. Su ficha conserva la primera fecha y explica cuánto falta hoy. El saldo y el caminante siguen en su posición actual.

`node tests/novena_metas.mjs` crea una meta de un millón en un libro ficticio, registra una salida, consulta la llegada desde la bandera y anula la salida. Al regresar del mapa se conserva la tarjeta abierta incluso si se vuelve a dibujar la montaña.

### 183 · Dónde se detuvo el recorrido

Desde la revisión `337fbc230647`, el informe copiado identifica también la versión de los archivos en uso. Lee los doce caracteres hexadecimales del módulo de medición. No incluye la URL del libro ni los parámetros de la página. El informe identifica el motor al empezar y al terminar, señala si estaba activo Doomsday y separa las pausas de más de 50 ms. Cada intervalo se atribuye a lo que se veía al comienzo del mismo. Una pausa con la montaña a la vista no demuestra qué la causó. El servidor sigue recibiendo los mismos campos.

El [comparador local](comparar-medidas.html) admite también informes anteriores y avisa si faltan datos de versión. «Antes y después» admite una revisión distinta por grupo. Las comparaciones de ahorro o de motor requieren los mismos archivos cuando se conoce su versión. Descarta cambios de motor, sumas incoherentes y ambientes mezclados. Conserva las medianas y evita restar resultados de fluidez con frecuencias distintas o inciertas. La tolerancia es de un hercio o el 3.5 % del mínimo, lo que sea mayor. Es un criterio de comparación, sin inferir el estado de la batería.

Pruebas con libros de muestra en `node tests/quinta_comparador.mjs` y `node tests/tercera_medidas.mjs`. Las mediciones de equipos reales siguen aparte.

### 187 · La orilla en dos épocas

El cortés florece durante la época seca. Al llegar las lluvias aparecen hojas de bijao con gotas. El turno de la mañana cambia y en las tardes húmedas la rana llega antes. El cuaderno conserva las quince especies y las observaciones locales. Las fiestas de silencio y la lluvia tienen prioridad.

`node tests/novena_ribera.mjs` verifica las quince visitas en ambas épocas, la ficha del animal, el reposo fuera de la pantalla y el movimiento reducido en SVG y WebGL de software.

### 188 · Los reflejos vuelven al agua

El recorte en CSS podía dejar los reflejos fuera del lago aunque el inspector mostrara colores y tamaños correctos. El recorte SVG comparte ahora el contorno exacto del agua, incluida la bajada de nivel en la seca. Al amanecer se ven tonos de durazno, al atardecer coral y en la noche plata y ámbar. En Doomsday quedan dos estelas de luz, azul y esmeralda. Usan el viento de la ribera, se atenúan con lluvia y se mantienen visibles con movimiento reducido.

`node tests/novena_ribera.mjs` compara dos capturas del mismo recorte, con y sin reflejos. `node tests/segunda_paisaje.mjs` contrasta el contorno, la posición del oso y las marcas en cinco situaciones, tanto en SVG como en WebGL de software.

#### Campos y vegetación en pantallas bajas

Los archivos `dc55677f87a4` omiten los trazos vacíos cuando no hay espacio para un cultivo o un árbol. Se compararon 448 composiciones de campos y primer plano. Todos los trazos que sí tenían dibujo conservaron sus coordenadas y su orden. En el banco con 1,000 compras y la fecha de referencia del proyecto, la tarde del 8 de diciembre bajó de 882 a 879 elementos y el mediodía del 10 con las tazas bajó de 880 a 877. Pasaron ambos casos con los límites originales. Se añadieron pruebas para un campo de poca altura y una orilla sin árboles.

### 153 · Cuatro luces en la tele

En el álbum, al llegar al **Mirador del lago**, pulsa ↑ y acepta **Cambiar luz**. Las flechas recorren el amanecer, el día, el atardecer y la noche. La vista usa la fecha de la lámina para calcular la floración y la fase lunar. Volver devuelve la ilustración y la pausa del álbum. El reloj del libro conserva la hora.

`node tests/novena_sala.mjs` recorre las luces con teclado a 1280 y 1920 px, contrasta el contenido al volver y revisa los controles con axe. `node tests/segunda_sala.mjs` cubre el cambio de día y la pausa del álbum.

### 163 · La constelación en pantalla grande

Desde **Historia → Constelación → Dibujar una constelación**, une varias estrellas y pulsa **Ver en TV**. La proyección ocupa la pantalla del navegador actual. El mando usa ← y → para recorrer el trazo, ↑ y ↓ para acercar y alejar e Intro sobre el control central para pausar. Escape regresa al taller. Cerrar el taller descarta el dibujo.

La proyección recibe solo los puntos elegidos con el mismo brillo. Se sigue viendo la forma y cuántos puntos tiene. No se transmite a otro dispositivo. La vista y su temporizador se retiran al salir. `node tests/novena_cielo.mjs` comprueba el trazo exacto, el aumento, la pausa, los controles, el foco y el descarte a 320, 844 y 1280 px.

### 192 · Paseo del valle y horizonte de Doomsday

En **TV → Álbum**, lleva el foco a **Paseo** con ↓ y pulsa Intro. Verás cuatro luces del lago y el cierre del kiosco. Si has activado Doomsday en el valle, hay una sexta lámina panorámica con la torre Baxter, el castillo de Latveria y el puente de los faroles. La flecha izquierda desde el amanecer lleva directo al final. Una vuelta completa vuelve al amanecer.

El paseo se carga al pedirlo y sustituye el avance del álbum. Cambia de lámina cada doce segundos. Con movimiento reducido empieza en pausa. La pantalla se puede detener, recorrer a mano y cerrar con Escape. La llegada de una compra durante la proyección conserva el paseo y silencia la celebración. Al salir de una página que ya ha cambiado, se vuelve al mirador para evitar mostrar el dato anterior. Fuera del paseo, el álbum normal sí puede contener cifras.

`node tests/novena_sala.mjs` contrasta cinco y seis láminas, adelanta el reloj de prueba y simula una actualización en pausa a 1280 y 1920 px. `node tests/quinta_sala.mjs` recorre las seis obras del álbum y comprueba el acceso con flechas y el modo discreto.

### Preparación de los campamentos 117, 145, 149, 151 y 152

Con los archivos `337fbc230647` se comprobó el informe de rendimiento en tres tamaños de pantalla y el comparador en dos. El escenario de lectura incluye una nota larga en la primera fila, disponible también al abrirlo fuera de Playwright. Las pruebas con teclado pasaron en edición y lectura. Queda escuchar los dos lectores de pantalla.

En una sesión local con 5,000 compras ficticias y composición por software, el diagnóstico recorrió las siete vistas de Historia dos veces. La primera apertura tardó 780 ms y la vuelta 155 ms hasta dos cuadros tras mostrar la portada. Al ocultar la página de prueba con la tabla cerrada, Chromium dejó de retener entre 9,040 y 9,042 nodos en cada uno de tres ciclos. Se simuló `pagehide` y se solicitó recolección de memoria. Los números describen este entorno. La velocidad en una GPU física y la memoria del proceso de Android siguen pendientes. El [protocolo](pruebas-aparatos.md) explica cómo repetir la prueba sin registrar contenido del libro.

## Ideas para la siguiente salida

- **193. Láminas de bolsillo.** Ofrecer las ilustraciones del álbum como fondos de pantalla, sin texto de cuenta ni metadatos del libro.
- **194. Cuaderno del naturalista.** Fichas ilustradas de los animales observados, con la estación y la hora del valle. Conservar las visitas solo en el dispositivo.
- **195. Señales de accesibilidad.** Probar un recorrido de TV con alto contraste y foco ampliado a distancia de sofá.
- **196. Cartas de luz.** Elegir una de las seis vistas del paseo y guardarla sin botones, fecha, posición ni cifras del libro. Conservar la versión de noche y la de amanecer.
- **197. Mapa de pausas.** Separar los intervalos que ocurren al entrar o salir de la montaña para identificar cambios de capa en pantallas de frecuencia variable. Validar primero que el propio registro no altere los tiempos del iPhone.
- **198. Primera vista del valle.** Medir por separado el encaje del saludo, el cálculo de la altura de la escena y la posición de los rótulos junto a los osos. Verificar el primer toque, el giro de pantalla y la letra grande antes de cambiar el orden de dibujo.

En una prueba local del campamento 198 se aplazó la primera medición del saludo y se reutilizó la altura de la escena. Frente a los archivos `2076a194848d`, con doce aperturas alternadas por versión en Chromium a 412 × 823 px, la mediana del exceso de las tareas de más de 50 ms durante los primeros cinco segundos bajó de 230 a 208 ms. El tiempo hasta el saldo pasó de 549 a 589,5 ms y el de pintura del contenido principal de 600 a 634 ms. Se descartó ese cambio conjunto.
