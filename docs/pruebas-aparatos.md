# Verificación en aparatos · Libro DCA

**Estado al 15 de diciembre de 2026** — El campamento 117 está abierto. Los tamaños, límites de memoria, modos de presentación y eventos de regreso de Chromium son emulados. El 145 comparará el ahorro de batería en los mismos equipos. El 149 está pendiente de una prueba de escucha con VoiceOver y NVDA.

## Antes de medir

1. Usar una copia desechable del libro de muestra en la versión que se va a verificar. Anotar la revisión, el tipo de aparato, la versión del sistema y del navegador, el tamaño de pantalla y la densidad. Omitir cuentas, números de serie, URL privadas, notas y saldos.
2. Comparar la misma hora del valle, datos, red, orientación, tamaño de letra y nivel de efectos. Anotar la frecuencia real que permita el modelo. Con una pantalla variable, indicar si el sistema limita la frecuencia.
3. En **Estado del sistema → Medir este aparato**, elegir **Empezar la prueba** y dejar que termine sin desplazar la página. Usar **Copiar informe sin cifras del libro**. Si el sistema bloquea el portapapeles, se puede seleccionar el texto. Verificar si indica prueba parcial o estimación incierta.
4. Mantener separadas tres aperturas en frío y tres reaperturas. Repetir con ahorro de batería cuando exista, sin cambiar el nivel de efectos. Conservar los valores de cada pasada y la mediana. Las pausas mayores de 50 ms también pueden contar como tirones. Sumar ambos valores duplicaría algunas pausas.
5. En la novena expedición, el informe identifica la versión de los archivos cargados, los motores al inicio y al final, la ambientación y las pausas con el valle a la vista y fuera de pantalla. El [comparador](comparar-medidas.html) conserva las medianas cuando cambia la cadencia y omite las diferencias de fluidez que podrían inducir a error. Repetir la pasada si cambia el motor.

## Recorrido de comprobación

| Equipo | Acción | Qué registrar |
| --- | --- | --- |
| iPhone con Safari | Abrir en pestaña y desde la pantalla de inicio. Activar la cortina, bloquear 30 s, cambiar un movimiento ficticio desde otra sesión del mismo libro y desbloquear. Repetir tres veces. | Tiempo hasta el saldo y el primer menú, foco protegido, hora local, saldo nuevo y un único reloj. Repetir con movimiento reducido. |
| Android con poca memoria | Repetir el recorrido con otra app en primer plano y regresar. Girar mientras carga la sierra. Abrir y cerrar la tabla tres veces y regresar a la montaña. | Motor usado, presencia de la familia durante el giro, recarga completa si el sistema cerró la app, pausas y memoria antes y después de cerrar la tabla. |
| TV con mando físico | Ver el atardecer con el tren circulando. Abrir el álbum, detener, avanzar, retroceder y salir solo con el mando. Probar el modo discreto. | A distancia de uso, verificar texto, luz del sol, vía libre, comportamiento de Atrás y retorno al foco correcto. Registrar resolución y distancia aproximada. |
| PC con GPU y teléfono, con el valle en 3D | Encenderlo en «Tu cuenta» → Apariencia. Abrir la app tres veces, dejarla diez minutos en Resumen, recorrer los siete lugares a pantalla completa, pasar a Historia y volver. Repetir a las 10, a las 18:10 (cambia la luz con la página abierta) y a las 20. | Segundos hasta que el 3D releva al dibujo, si la imagen va seguida, si el teléfono se calienta, batería gastada en los diez minutos y si algún oso tapa la cara de otro. Con «Esenciales» debe volver el dibujo. |
| PC con GPU | Medir a las frecuencias compatibles. Grabar la pestaña Rendimiento del navegador durante la ampliación del gráfico con el mismo conjunto de datos. | Separar espera de captura, actualización del documento, composición y aparición del gráfico. Comprobar el cuadro presentado y señalar si se usó renderizado por software. |
| iPhone y Android, y PC con Windows, lote 16 | **El clip** (602): en Modo foto, grabar uno, abrirlo y mandarlo por WhatsApp. **Un sticker** (605): en Historia → Para llevar, mandarlo, copiarlo y guardarlo; en WhatsApp, abrir los stickers, tocar «Crear» y elegirlo. **El libro de Historia** (604): tocarlo y ver cómo saludan. | Si el video se abre en el teléfono y en Windows, si el sticker llega con el fondo transparente por cada camino, si la frase del aviso de la ventana es la que toca y si algo da tirones. |

En Historia elegir Partitura, escuchar, cambiar de vista y volver. Detener la secuencia al salir. Con la cuenta de lectura, repetir el salto de una semana a las compras y volver a la galería. Con letra grande, comprobar las dos flechas y el nombre de cada vista.

## Registro por pasada

| Revisión y equipo | Pestaña o instalada | Efectos y energía | Saldo y menú en ms | Hz y confianza | fps de montaña, recorrido y peor 0.5 s | Tirones y pausas >50 ms | Resultado del regreso |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pendiente | | | | | | | |

Los antecedentes comunicados antes de esta rama fueron 0.33 s hasta el saldo, 0.11 s de respuesta, 59 fps en la montaña, 60 durante el recorrido, 57 en el peor medio segundo y dos tirones en un móvil de 430 × 873 con densidad 3. En PC se comunicaron 232 fps. Falta repetir el protocolo sobre la revisión de este lote para atribuirle resultados. Un único valor no permite comparar consumo de batería, cambios de motor o el efecto de una frecuencia variable.

### Resultados comunicados de la sexta

Con la misma revisión de archivos, las mediciones comunicadas fueron 59 fps en iPhone, Pixel 9 y Panasonic, y 240 fps en el PC. En el iPhone con ahorro se observó una pasada a 25 fps con 30 Hz de reposo, 21 fps en el peor medio segundo y 11 pausas de más de 50 ms. Al volver al modo normal se comunicaron 59 fps. Son observaciones previas, sin una serie de pasadas emparejadas. No atribuirlas a la [octava expedición](octava-expedicion.md).

### Referencia de la decimocuarta expedición

Con los archivos `475a0900af6e` del #179 se comunicaron 224 fps en PC y 60 fps en iPhone 15 Pro Max. Al activar el ahorro de batería en el iPhone se comunicaron 25 fps. Son lecturas de referencia previas al #180 y al #181. Faltan los Hz de reposo, el peor medio segundo y las pausas de esta pasada para distinguir un cambio de frecuencia de una caída de fluidez.

### Apertura de la decimosexta expedición

Tras publicar la decimoquinta expedición se comunicaron 227 fps en PC y 60 fps en iPhone. Quedaron sin registrar la versión de archivos en cada equipo y el estado del ahorro de batería. Se observó una demora de varios segundos al abrir por primera vez. Los fps describen la fluidez durante el recorrido, así que falta medir esa demora por separado.

En la [decimosexta expedición](decimosexta-expedicion.md) conviene distinguir cuándo aparece la cifra, cuándo llega el escalador y cuándo se ve la plaza. Anotar «Archivos» y el tiempo hasta el saldo del informe sin cifras. Al deslizar hasta Constancia, comprobar que se ven las huellas, que la primera y la última semana responden y que el contenido de debajo mantiene su sitio al regresar. En TV, comprobar que al girar se conserva una sola vía y que el tren no cruza las banderas del año.

### Decimoséptima expedición

El [procedimiento de prueba y limpieza](decimoseptima-expedicion.md) usa un libro temporal. En el teléfono, pegar una cantidad con signo, cerrar la hoja y volver a abrirla. El texto y su aviso deben conservarse. Descartar ese borrador y comprobar que los de otras fichas siguen disponibles.

## 145 · Ahorro de batería y continuidad

1. Usar el mismo móvil, libro de muestra, brillo, motor y efectos. Registrar por separado la app instalada y la pestaña. En el entorno de prueba elegir las fechas y horas de [las tres escenas](quinta-expedicion.md#animaciones-del-valle). Mantener la misma escena en cada par.
2. Hacer tres pasadas normales y tres con el ahorro de batería del sistema. Alternar el orden. Anotar si cambia la frecuencia de pantalla o si el dispositivo está caliente. Iniciar con el valle visible y dejar terminar el ensayo automático antes de tocar.
3. Entre pasadas, observar el ascenso del oso, tocar una bandera y comprobar que se abre su ficha. Ir a Historia, volver arriba, suspender treinta segundos y comprobar que regresa un solo oso y que la escena se mueve.
4. Descargar [Comparar medidas](comparar-medidas.html) y abrirlo en el navegador. Elegir «Consumo normal y ahorro de batería» y la escena. Pegar en cada grupo los informes de «Copiar informe sin cifras del libro». Comparar y guardar el CSV si hace falta. El archivo funciona sin conexión. El CSV no incluye nombres, fechas de compras, notas ni importes.
5. El comparador admite informes anteriores y avisa si falta la versión. Para comparar la batería o los motores, usar los mismos archivos en los dos grupos. «Antes y después» acepta una revisión diferente por grupo. Guardar junto a las cifras el modelo y la versión del sistema. Las condiciones de energía y la escena se indican a mano. Registrar cualquier cambio de frecuencia. El comparador no determina el gasto de la batería.

En el televisor, repetir el recorrido del 117 y probar flecha arriba, «Explorar», las dos direcciones y «Álbum» con la sala pausada y con avance automático.

## 149 · Tabla con VoiceOver y NVDA

**Pendiente.** Las comprobaciones automáticas de la [sexta expedición](sexta-expedicion.md) cubren los encabezados y el foco en Chromium. Hace falta comprobar lo que se escucha. Usar la tabla de escritorio de Movimientos a partir de 1100 px, un libro de prueba de al menos 600 movimientos y una nota larga sin datos personales.

1. Hacer una pasada en Safari con VoiceOver en macOS y otra en Windows con NVDA. Registrar versión de sistema, navegador y lector. En cada entorno repetir con permisos de edición y de lectura.
2. Desde «Ver como tabla», abrir con el teclado. Comprobar el anuncio del diálogo y el foco en «Cerrar». Ir a la tabla con el lector. Verificar que da su nombre y que los ocho encabezados de columna se asocian con las celdas.
3. Con los comandos de navegación de tablas, ir de la primera a la siguiente fila, pasar a «Nota», leer el texto largo y avanzar a «TXID». Confirmar que se distinguen la fecha de la fila, la columna y el valor, sin que se anuncie otra fila al cambiar de columna.
4. Con permisos de edición, abrir una compra y cancelar sin guardar. Verificar el regreso al botón que abrió la tabla. Reabrir, recorrer la última fila y cerrar con Escape. La tabla cerrada debe desaparecer del recorrido del lector.
5. En lectura, comprobar que el nombre de la tabla corresponde al libro y que no se anuncian botones para editar. Cambiar de perfil con la tabla cerrada y comprobar que no se escucha la nota del perfil anterior cuando el libro cambia.

| Equipo y lector | Versión y navegador | Permisos | Nombre y encabezados | Nota y última fila | Apertura y regreso |
| --- | --- | --- | --- | --- | --- |
| macOS · VoiceOver | Pendiente | Edición y lectura | | | |
| Windows · NVDA | Pendiente | Edición y lectura | | | |

## Novena expedición · Cinco recorridos en equipo

Estos recorridos necesitan una instalación de la novena. En **Estado del sistema → Versión**, copia el identificador de **Archivos** antes de empezar. Usa un libro ficticio y registra solo lo que se observó. No hace falta grabar la pantalla ni enviar cifras, notas, nombres ni direcciones. Toda anotación se conserva aparte del repositorio.

| Campamento | Con qué probar | Qué comprobar | Qué anotar |
| --- | --- | --- | --- |
| 117 | iPhone, Android, PC y TV | Repetir el recorrido general. Alternar el valle habitual y Doomsday, girar, ampliar una estampa y volver. En la tele abrir el álbum, usar **Cambiar luz** y encender **Paseo**. | Versión, aparato, rotación, foco, posición de las banderas, pausa y regreso con el mando. |
| 145 | iPhone | Repetir tres pasadas por modo según el apartado de ahorro. Mantener una misma ambientación. | Los informes sin cifras con batería normal y con ahorro. Separar las dos cadencias y los motores. |
| 149 | VoiceOver en macOS y NVDA en Windows | Recorrer las ocho columnas y las 600 filas según el apartado de lectores. | Encabezados que se oyen, foco y diferencias entre edición y lectura. |
| 151 | PC con GPU física | Con aceleración activa, grabar en el panel de rendimiento una apertura en frío de Historia y otra en caliente. Activar las siete vistas en el mismo orden y abrir el taller de cada obra. | Tiempo de apertura, vista y acción de cada pausa larga, motor y aceleración. Conservar las trazas en el equipo. |
| 152 | Android de poca memoria | Entrar a Movimientos, abrir la tabla si el ancho lo permite, recorrerla, cerrar y volver a la montaña tres veces. Si la vista estrecha solo ofrece tarjetas, registrar ese límite. | Memoria al inicio y tras cada cierre si el equipo permite medirla, pérdida de foco, recarga y regreso a la montaña. |

Para 117, en la tele deben verse cinco láminas con el valle habitual y seis con Doomsday. Pausa y espera más de doce segundos. Cambia de lámina con el mando y sal con Atrás. No se deben ver importes durante la proyección. El álbum normal sí muestra información del libro. Para 151 y 152, separar la primera carga de las repeticiones. Una simulación de pantalla o de CPU no mide la GPU ni la memoria física del equipo.

### Libro temporal para la escucha

Desde la raíz del proyecto, con las dependencias de Python de la app instaladas, ejecuta `python tests/servidor_prueba.py 5055 lectura600`. Abre `http://127.0.0.1:5055` en ese mismo equipo. El servidor crea un libro ficticio. Mantenlo en la interfaz local y ciérralo con Ctrl+C al terminar.

Entra primero con Luna (edición) y luego con Ana (lectura). Usa las claves de prueba de cada rol indicadas al principio de `tests/servidor_prueba.py`. Abre **Movimientos → Tabla** con al menos 1100 px de ancho. La primera nota empieza por «Prueba de lectura del movimiento» y termina con «Fin de la nota». Sigue el recorrido del campamento 149 y comprueba de oído que se anuncian ambos extremos. La prueba de teclado `node tests/sexta_lector.mjs` prepara ese mismo caso.

### Diagnóstico local de Historia y la tabla

Con las dependencias de Playwright y su Chromium instalados, ejecuta `node tests/diagnostico_novena.mjs`. Para tres rondas con ventana, en una terminal compatible con Bash, usa `VENTANA=1 RONDAS=3 node tests/diagnostico_novena.mjs`. Cada ronda abre un contexto nuevo con 5,000 compras ficticias, cuenta de lectura y pantalla de 1440 × 900. Produce una línea JSON por ronda. Las trazas se procesan en memoria.

- En `historia`, compara la apertura y las siete vistas de la primera vuelta con las de la segunda. El total en milisegundos llega hasta dos llamadas de animación tras aparecer la vista. El momento en que se enciende cada píxel depende de la pantalla. Los tiempos de pintura, rasterizado y composición pueden coincidir, así que evita sumarlos. Comprueba qué aceleración detectó Chromium antes de interpretar los resultados.
- En `memoria.ciclos`, compara `cerrada` (tabla cerrada) con `apartada` (tras simular que se abandona la página). Los nodos y los MiB de memoria de JavaScript se miden después de solicitar la recolección de basura. Para 152 sigue haciendo falta medir el proceso completo y el regreso en Android.
