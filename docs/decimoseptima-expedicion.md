# Decimoséptima expedición · Anotar y compartir

La revisión del 19 de diciembre se reproduce con datos inventados en bases temporales. No se modifica el libro de producción. La referencia de partida está en la [decimosexta expedición](decimosexta-expedicion.md).

## 373 · Una cifra conserva su significado

La hoja mantiene a la vista el signo y los separadores erróneos. Solo agrupa en miles una cifra válida. Si los sats, la comisión, el dinero, el precio, la fecha o el TXID son inválidos, muestra el motivo junto al campo y bloquea Guardar. El TXID es opcional. Un enlace del explorador con un identificador válido se reduce a sus 64 dígitos hexadecimales.

- Una compra, venta o traslado debe haber ocurrido entre el 3 de enero de 2009 y el día actual en El Salvador. Una carta, en cambio, puede abrirse a partir de mañana.
- Cuando todo el movimiento vale menos de un centavo se conservan hasta ocho decimales. A 50 000 USD por BTC, 1 sat vale 0.0005 USD. Una edición que conserva el importe lo envía sin volver a redondearlo. El cambio no recalcula compras existentes.
- En el libro y en cada wallet se revisan los cierres del día de la operación y de los días posteriores. No se puede crear o agravar un faltante en una wallet. Una edición excluye el movimiento anterior de la simulación. Dos ventas simultáneas se validan una detrás de otra en la base, incluso con clientes sin clave de reintento.
- El exchange puede tener retiros históricos sin conciliar. Si el saldo global alcanza pero una venta en el exchange descuadra el reparto, la hoja muestra el cierre y pide confirmación. La API mantiene la compatibilidad con esos libros y exige siempre saldo global suficiente. El bloqueo por wallet se aplica tanto en la hoja como en el servidor.

La hoja identifica el tipo y enumera los campos recuperados sin copiar sus valores en el aviso. «Descartar borrador» afecta solo a esa ficha en este navegador. Los borradores duran hasta siete días. Ante un envío sin confirmar se conserva la comprobación del recibo para evitar duplicados.

Las metas piden un entero positivo. En Cartas solo se actualiza el aviso del campo que se está corrigiendo. Elegir una etapa retira el aviso de fecha. Los mensajes de red siguen visibles.

### Anular, conservar y limpiar

**Anular** deja el movimiento fuera del saldo, el conteo y el CSV de movimientos vigentes. La fila permanece marcada como anulada y la auditoría conserva las acciones y los valores anteriores y posteriores, visibles para administración. El listado se pagina de cien en cien. Esa paginación no limita la retención. El libro no ofrece una purga por movimiento. Las copias existentes también pueden contener la fila. Descartar un borrador no anula una operación ya enviada.

Para probar la limpieza completa, usar un libro de prueba independiente y credenciales ficticias. Nunca reutilizar una base o una carpeta de respaldos de producción.

1. Registrar el saldo y el número de compras del libro temporal.
2. Guardar una compra, recargar, abrir su comprobante, editarla y confirmar el nuevo saldo.
3. Anularla y volver a cargar. El saldo y el conteo deben coincidir con los iniciales. En Historial deben quedar el alta, la edición y la anulación.
4. Cerrar la sesión de prueba y detener el servidor temporal. Eliminar solo el entorno desechable completo, incluidos base SQLite, WAL, archivos auxiliares, copias, perfil y descargas. Una prueba en producción conserva el rastro aunque se anule.

### Pruebas reproducibles

Con el entorno de [operación](operacion.md) y Chromium de Playwright preparados, ejecutar desde la raíz del repositorio.

```sh
node tests/diecisiete_movimientos.mjs
node tests/cuarta_saldo.mjs
node tests/segunda_formularios.mjs
node tests/segunda_libro.mjs
BLOQUE="campamento 15A" node tests/test_ui.mjs
BLOQUE="(23) compras y ventas" node tests/test_ui.mjs
node tests/test_lib.mjs
python tests/test_api.py
python tests/test_envios.py
python tests/test_aleatorio.py
```

La API comprueba roles, rechazo de escrituras inválidas y restauración de copias de prueba. La restauración se realiza en un destino temporal. Esto no certifica el contenido ni la antigüedad de una copia real del servidor.

## 374 · La vuelta de Visitas

La TV enseña los datos del libro. Visitas abre el paisaje sin saldo, compras ni objetivos personales. Al salir del paisaje se vuelve a «Importes ocultos». Para descubrir las cifras hay que elegir «Mostrar el libro». El modo discreto cubre también el título de la pestaña, el icono y el primer fotograma al recargar.

El navegador termina la pantalla completa al navegar a otro documento. Por eso, solo cuando ya está a pantalla completa, la cubierta mantiene el paisaje en un marco del propio sitio. La ruta `/ambiente/tv` sirve la misma página de paisaje para la sesión autenticada. Únicamente ese documento con respuesta 200 admite un marco de su propio origen. El libro y las demás rutas siguen rechazando que se las enmarque. La cubierta permite cancelar una descarga lenta. En una ventana normal el paisaje sigue abriéndose como una página independiente.

El modo discreto protege la vista de quien mira la pantalla. Quien tenga el dispositivo desbloqueado puede elegir «Mostrar el libro». Para prestar acceso desde otro dispositivo hay que usar el pase temporal al valle.

## 375 · Un mando que se queda en su sitio

- Al entrar en TV se pide el dibujo de la estación y se conserva el cielo hasta que el relieve mide lo mismo que la ventana. La salida y las cifras siguen disponibles. Se omite el fundido con movimiento reducido.
- La postal y las obras comparten dos columnas en escritorio. El pie reserva sitio para los mandos. En vertical el dibujo dispone del espacio que dejan la leyenda y los botones. En la prueba de 1280 × 720, al pasar de la primera página a la segunda, Pausa se desplazaba 188 px hacia la izquierda. Ahora conserva su posición en las once páginas y la leyenda pasa de 20,8 a 23,8 px.
- Intro activa el botón que tiene el foco. Las flechas horizontales cambian de página. Las verticales eligen acciones. P pausa o continúa aunque esté enfocada una flecha. V vuelve al valle. Esc sigue disponible, pero el navegador puede usarlo primero para salir de pantalla completa. «Salir de TV» cambia con la pantalla real.
- El reloj del álbum permite 10, 18, 30 o 60 segundos por página. Se conservan los 18 segundos iniciales. El botón reinicia el tiempo de la página actual sin levantar una pausa. La elección queda en ese navegador. Los marcos automáticos y el descanso nocturno conservan su horario.

### Pruebas de sala

`node tests/diecisiete_visitas.mjs` verifica la pantalla completa de Chromium, una descarga detenida, el regreso discreto, la recarga y el título de la pestaña. Un analizador de Web Audio conectado solo a la salida del documento detecta la señal tras activar el sonido y comprueba el cierre al silenciar. No se usa el micrófono ni se comprueba el altavoz físico.

`node tests/diecisiete_album.mjs` comprueba los tiempos con un reloj controlado, el foco y las coordenadas a 1154, 1280, 1366 y 1920 px. La franja de atajos reserva un sitio para las flechas verticales. «P o Intro» aparece solo cuando las dos teclas hacen lo mismo. `node tests/dieciseis_album.mjs` comprueba las áreas seguras, los giros y los marcos automáticos. En el bloque «campamento 83: mapa» de `tests/test_ui.mjs` se descarga la postal PNG de 1600 × 1000. Las pruebas se hicieron en Linux. Queda la lectura a distancia con mando físico y la comprobación en el teléfono según la [guía de aparatos](pruebas-aparatos.md).

## 376 · Un solo tren en la sierra

Al ajustar la ventana de 1440 a 1439 px durante el cruce, la locomotora volvía al inicio del recorrido. La punta retrocedió 237 px en el caso reproducido con datos de muestra. Al reconstruir el dibujo se conserva ahora la fracción del viaje, incluida la espera. Cambia la perspectiva en los puntos donde el paisaje pasa a otra distribución.

La vía, las ruedas y el arco comparten las mismas coordenadas en SVG y WebGL. La pared tapa cada vagón dentro del túnel. En el puente quedan despejadas las vías por encima de los árboles. Se conserva un árbol por compra hasta el límite de la escena. El semáforo respeta los turnos de silencio. La señal de un bloque solo adelanta al tren que ya espera.

- `node tests/diecisiete_tren.mjs` recorre el ciclo, mide el recorte y el contacto de las ruedas y cambia el encuadre durante el cruce y la espera.
- `PIXI=1 node tests/diecisiete_tren.mjs` comprueba el ancho de la textura, el último penacho y el regreso al SVG al perder el contexto WebGL2. En Linux se probó con SwiftShader.
- `node tests/travesia_estacion.mjs` comprueba el relevo entre la sierra y la plaza. Con `PIXI=1` cubre la misma parada con el tren del lienzo.

## 377 · Letreros en la montaña

Con el libro de muestra, al coincidir la próxima parada con una marca de 4M, aparecía la misma cifra dos veces alrededor del escalador. Ahora el cartel de madera lleva la cifra con su unidad. La marca conserva su muesca. En TV, donde se guarda el cartel, la muesca recupera su cifra.

«Tú» tiene margen propio y una placa de contraste fijo. El cartel reserva espacio para el oso, el puente y las banderolas del calendario. Si falta sitio se conserva la cifra completa sin unidad o se usa el nombre del lugar. El nombre accesible y la ayuda dan siempre la cantidad exacta. La cima en sats lleva su unidad y los rótulos en BTC conservan la suya. Las pequeñas vetas de la roca comparten un único trazo en SVG y WebGL.

`node tests/diecisiete_cumbre.mjs` mide separación, contraste del texto con su halo o placa, ancho del cartel, superficie de toque y coincidencia de las etiquetas en nueve encuadres. También abre el modo TV. `node tests/refugios_de_altura.mjs` revisa las demás cotas, las banderas y el acceso al interior de cada refugio.

## 378 · Un saludo desde la otra orilla

Al parar ante el kiosco, un vecino se sienta y otro responde. Si el tren está cruzando, miran hacia el puente y saludan por turnos. Conservan el recorrido de las entregas. El horario de descanso, la lluvia, la procesión y los encargos de pan tienen preferencia.

Del 1 de diciembre al 6 de enero, un osezno polar prepara su muñeco junto al agua. Se ve directamente en la montaña. Cuando destella el lazo del árbol, levanta la manopla. Más tarde lanza una bola y el árbol responde. Son dos gestos de menos de tres segundos cada 91 segundos visibles. El reloj de la calle se detiene al ocultar la escena. El oso descansa mientras pesca la familia o pasa una ráfaga. Con movimiento reducido o equipo ligero queda la ilustración fija.

El borde del lago reserva sitio al muñeco, la garza de la tarde, el pez que salta y los juncos. El pequeño pescador tiene la caña al lado de los patitos. La pareja que baja al muelle deja sitio al ave de primer plano y a la zona de toque del cuaderno de fauna.

`node tests/diecisiete_ensenada.mjs` comprueba el saludo en el navegador, las fechas de entrada y salida, la pausa, el cruce de la manopla y el pez en seis encuadres y los turnos de la plaza con y sin tren. Para revisar las actividades y la resolución del lienzo al girar la pantalla se usan también `tests/catorce_recreo.mjs`, `tests/catorce_continuidad.mjs` y `tests/catorce_sin_tocar.mjs`.

## 379 · La edad de cada dato

En Gráficos, junto al precio de BTC y al ampliar, la señal muestra la fuente y el tiempo transcurrido desde la cotización. El reloj de la página actualiza el texto cada cinco segundos. La lectura de precio sigue siendo cada treinta. Si la cifra se repite cambian la hora y la señal, conservando el intervalo y el foco. La aplicación espera una respuesta al reconectar. Una cotización que el servidor considera vieja, una petición fallida o tres periodos sin recibir respuesta se marcan «Sin actualizar». La disponibilidad de los cierres históricos se indica aparte.

La vía cuenta bloques de los últimos 60 minutos. El horario del nodo determina cuáles entran. Un vagón puede llevar varios. Si se interrumpe la conexión se marca el último dato. Pasados tres minutos de antigüedad, la estación cede su hueco y el detalle de la red conserva la última altura conocida.

En TV, reloj, gráfica y último movimiento respetan la plaza, el lago, la vía y el escalador. En una pantalla estrecha la estación y el apunte se turnan si solo cabe uno. La deriva de la pantalla conserva su recorrido. El control temporal de salida sigue disponible con teclado y puntero.

`node tests/diecisiete_pulso.mjs` corta y restablece la red del navegador de prueba. Comprueba una respuesta con el mismo precio, retraso, cierre parcial, fallo de histórico, vencimiento del nodo, diecinueve bloques juntos y las tarjetas en nueve tamaños. Se complementa con las pruebas de la gráfica ampliada, la sala y el andén. Los tamaños de TV se simulan en Chromium.

Al llegar el oso se reponen los rótulos de la cima. El reloj comprueba su sitio en ese mismo fotograma. La prueba reproduce el hueco ocupado y revisa también la TV a 1280 × 720.

## 380 · La pausa del valle

El paisaje de Visitas y las invitaciones comparten la pausa. El botón junto al sol o la tecla P detienen el tren, los vecinos, los animales, los gestos y la vista que sigue el puntero. Al reanudar, el viaje continúa desde donde se dejó. El reloj de la sala, la vigencia de una invitación y el altavoz siguen siendo independientes. La pausa dura lo que dure la vista. Si el sistema pide reducir movimiento, el paisaje se queda quieto aunque el libro tenga guardados todos los efectos.

- Con el teclado o un mando que envíe teclas, pulsar ↓ para entrar en la barra, ← o → para elegir e Intro para activar. ↑ devuelve a las flechas el control de la luz. Tab conserva su recorrido habitual.
- En equipos con todos los efectos, al rato llega una bandada de golondrinas, o unas luciérnagas de noche. El reflejo del agua ocupa el turno siguiente. Hay entre 43 y 63 segundos de paisaje activo entre inicios. Se aprovecha la actualización del reloj cada cinco segundos. Una pestaña en segundo plano no acumula turnos. En equipos marcados como ligeros y con menos efectos se omiten estas tres apariciones.
- En pantallas estrechas la barra baja del reloj. En las más pequeñas, Salir tiene sitio junto a la hora. Con el paisaje en vertical la familia deja libre la calle de la plaza.

### Comprobación

Con el servidor de pruebas y compras de muestra, ejecutar `node tests/diecisiete_ambiente.mjs` y, en un equipo con WebGL2, `PIXI=1 node tests/diecisiete_ambiente.mjs`. Se cuentan los dibujos del pueblo y de la sierra, se observa la posición del tren SVG y se adelanta el reloj con la escena detenida. Comprobar el regreso, los tres turnos, diez tamaños y el cambio a movimiento reducido sin alterar lo guardado. `tests/catorce_ocaso_ui.mjs` comprueba la revocación durante la pausa. `tests/visitas_valle.mjs` revisa el acceso con otro perfil.

La prueba de mando en Chromium usa teclas y pantallas simuladas. Queda la verificación física de distancia de lectura, recorte de los bordes, botón Atrás y sonido en la sala. Para probarlo sin cifras personales, empezar en la página de Visitas. Si se ensaya también el paso desde TV, usar un libro de prueba porque TV sí muestra los datos.

## 381 · Un sat en el historial

Con BTC a 47 309 USD, un sat se muestra como $0.00047309. La unidad acompaña la cifra en la hoja, la lista, la ficha de compra y el último movimiento de TV. El comprobante conserva las fracciones de centavo incluso al actualizar el valor actual. Si solo se corrigen los dólares, el historial muestra ambos importes. El aviso de TXID sustituye a la ayuda del campo mientras el identificador es inválido.

En `node tests/diecisiete_movimientos.mjs` se guarda un sat, se corrige dos veces la compra y se anula. La primera edición mantiene la cantidad de sats y cambia el importe entre dos valores inferiores al centavo. Al recargar se comprueban el saldo, el conteo y las cuatro acciones en la auditoría. `node tests/test_lib.mjs` cubre el singular y los dos lados del centavo.

## 382 · El espacio del saldo

El primer dibujo reserva una línea con la altura del odómetro y deja sitio para la cotización. Hasta que hay una cifra se oculta la unidad y el cambio de unidad queda inactivo. Así se evita adelantar «sats» a quien eligió BTC o dólares. El saldo se sigue calculando con las lecturas actuales. No se guarda una cifra para preparar la siguiente apertura.

`node tests/diecisiete_apertura.mjs` detiene por separado el módulo del saldo y la hoja completa. Comprueba la silueta, la unidad elegida, el uso de Intro antes de que termine la carga y la continuidad al entrar en el valle. Con las siete cifras del libro de muestra, la línea inferior bajaba 26, 36 y 38 px en ventanas de 320, 412 y 1440 px. En las tres conservó su altura tras el ajuste. Otros importes y unidades se adaptan al espacio disponible. La prueba mide la estabilidad visual. La velocidad de descarga se mide por separado.

## 383 · Dos equipos, una wallet

Si el saldo cambió mientras la hoja estaba abierta, el servidor puede rechazar el movimiento que antes cabía. En ese caso devuelve el motivo y la indicación `revisar_saldos`. La ficha conserva lo escrito y vuelve a consultar compras, traslados y wallets. Guardar queda bloqueado durante la consulta. Si la lectura queda incompleta, «Reintentar» repite solo la lectura. El usuario puede corregir la cantidad cuando recibe los nuevos saldos. No se reenvía el movimiento. La comprobación del recibo tras perder una respuesta sigue un camino separado.

`node tests/diecisiete_movimientos.mjs` abre una venta de 6000 sats en una wallet con 7500. Otra sesión gasta 4300. La primera conserva la venta, indica que faltan 2800 y permite corregir a 3200. Se repite con otra salida y una interrupción de red al leer los traslados. `python tests/test_api.py` comprueba la indicación en ventas, ediciones y retiros, y que un error en los campos no la active.

En `python tests/test_aleatorio.py` se suman por fecha los ingresos, las salidas y las comisiones de cada wallet incluso después de una corrección del total. Para reproducir las series adicionales, ejecutar con `SEMILLA=20261219` y con `SEMILLA=20261220`. Cada serie parte de una base temporal sin descuadres y prueba 60 secuencias de 45 operaciones.

## 384 · La wallet de un borrador

La hoja conserva el origen y el destino de cada borrador. Si una wallet dejó de estar disponible, la cantidad permanece escrita, la fila queda sin selección y la hoja pide elegir otra wallet antes de guardar. Si se archivó en otro equipo con la ficha abierta, la respuesta del servidor actualiza la lista y también deja la decisión en manos de quien anota. Descartar sigue afectando solo al borrador actual.

Una preferencia para empezar una ficha en blanco puede volver a «Mi wallet». Al editar un movimiento registrado en una wallet ahora archivada, sigue disponible su destino histórico.

`node tests/diecisiete_movimientos.mjs` archiva una wallet desde otra sesión y vuelve a abrir tres borradores. Comprueba el aviso de origen o destino, las cifras, el bloqueo y la elección manual. `node tests/dieciseis_toque.mjs` retrasa la lista de wallets al abrir. El bloque `(23) compras y ventas` de `tests/test_ui.mjs` comprueba también la edición de una venta anterior al archivo.

## 385 · El mando en pantallas cortas

En el álbum manual, la leyenda y el selector de duración pueden ocupar una fila más. El mando conserva su posición al pasar por las once láminas, incluso en 920 × 550 y 1024 × 768. La franja de atajos respeta el borde inferior que comunica el navegador. La ilustración conserva margen para su acercamiento cuando la ayuda ocupa dos líneas.

`node tests/diecisiete_album.mjs` comprueba la posición de los botones, el tamaño de las leyendas y la separación de la ayuda con márgenes simulados en los cuatro lados. Se revisó además la preferencia automática de movimiento reducido hasta 3840 × 2160. Un recorte físico que el televisor no comunique al navegador requiere verlo en ese aparato.

## 386 · Recuperar la lectura de Cartas

Una conexión puede cortarse después de que el navegador haya recibido un estado de éxito. Se reprodujo el fallo de Cartas interrumpiendo el cuerpo de la respuesta justo después de abrir el libro. Si falla una colección opcional, la vista conserva los últimos datos válidos de esa página. En la primera carga parte de una lista vacía. Una colección vacía recibida correctamente sí actualiza la vista.

El transporte descarta las lecturas incompletas antes de guardar su etiqueta de versión. Las respuestas sin cuerpo al borrar siguen siendo válidas. Ante una escritura sin confirmar se mantiene el procedimiento de consulta del recibo. No se repite la escritura automáticamente.

`node tests/diecisiete_apertura.mjs` simula el corte al abrir y al volver, una colección nula, una respuesta de otro tipo, la recuperación y una lectura 304 de traslados. `node tests/cuarta_envios.mjs` y `node tests/duodecima_confirmacion.mjs` comprueban las escrituras cuya confirmación se pierde.

## 387 · Qué pasaría al anular

Una compra puede sostener una venta, un gasto o un traslado ya anotado. Antes de ofrecer «Anular», la hoja simula quitar la compra registrada, aunque se hayan cambiado los campos de edición. Si una wallet o el libro quedarían en negativo, muestra la fecha y el faltante. «Volver» conserva la edición. En la wallet también se puede desplegar el cierre del día. Se probó el nombre más largo permitido, 24 letras seguidas, en 320 px de ancho. Para quitar la comisión de un traslado entre wallets se anula el traslado.

Otra persona puede gastar mientras la confirmación está abierta. El servidor vuelve a comprobar el saldo dentro de la transacción. Ante un conflicto devuelve 409 con la indicación de volver a leer los saldos. La hoja conserva los campos y consulta el libro sin repetir la anulación. El aviso identifica la fecha y, cuando corresponde, la wallet. Una venta desde esa wallet puede impedir la anulación sin que haya un solo traslado.

Para reproducirlo, `node tests/diecisiete_movimientos.mjs` comprueba una compra en una wallet de la que ya salieron 4800 sats. Después abre una anulación válida y gasta desde la otra sesión. El primer intento recibe el conflicto y la ficha actualizada avisa que faltarían 2100 sats. Se comprueba que solo salió una petición de anulación y que la compra sigue contando. `python tests/test_api.py` comprueba las restricciones incluso sin la hoja.

## 388 · La cubierta al volver sin el tema

Al salir de Visitas se vuelve a `#discreto`. El archivo del tema adelanta la cubierta al primer dibujo. Si esa descarga se corta, el propio módulo de privacidad comprueba la dirección antes de que se escriba el saldo. Puede aparecer la silueta vacía de la portada. La cifra, el precio y el título con importes siguen cubiertos. Abrir esa dirección en el mismo documento también activa la cubierta.

`node tests/diecisiete_visitas.mjs` interrumpe la petición de `tema.js` al recargar después de salir de Visitas. Mientras llega el resto del libro revisa la cifra y el título en cada fotograma. Luego elige «Mostrar el libro» y vuelve a la dirección protegida. Para prestar el equipo hay que cerrar la sesión.
