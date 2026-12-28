# 769 · Integridad del libro

## Dos personas ante el mismo movimiento

Una nota rápida puede estar abierta mientras otra persona corrige la compra. La hoja manda solo la nota y el texto que se veía al abrirla mediante `PATCH /api/compras/<id>`, con `nota` y `nota_anterior`. Si cambió únicamente el importe, se conserva la corrección. Si también cambió el texto, el servidor responde 409 y mantiene el valor más reciente.

Cada compra o venta lleva una `revision` entera. El formulario de edición y la confirmación de anulación envían la que leyeron al abrirse. El servidor reserva la escritura, compara la revisión y guarda el cambio junto con su historial. Un 409 pide abrir de nuevo el movimiento. Las aplicaciones antiguas que aún omiten la revisión en PUT o DELETE conservan la compatibilidad, con la limitación de que el servidor desconoce qué versión vieron.

**Deshacer** una anulación envía `reponer_de` con el id de la fila anulada. Se comprueban los datos y se guarda el origen de la nueva alta en el libro y en la auditoría. Dos pantallas que intenten deshacer lo mismo solo pueden generar una reposición. Una compra normal del mismo importe sigue siendo válida. Al reponer un envío entre wallets, su comisión se recupera con él, incluida la nota corregida. Un gasto de retiro del exchange mantiene su historial independiente.

Una corrección que reduce el máximo histórico retira los hitos que el libro ya no llegó a alcanzar. Cuando una compra posterior cruce de verdad el umbral, podrá celebrarlo. Una venta posterior deja intacto el máximo anterior.

## Cuánto hay en cada lugar

Al sacar todo de Quantfury y después enviar una parte a otra wallet, el gasto de red sale de la wallet de origen en el momento del envío. Por ejemplo, al retirar 50 000 sats y enviar 20 000 con 500 de comisión quedan 29 500 en Mi wallet, 20 000 en la otra y cero en Quantfury. La wallet de origen siempre debe cubrir el envío más el gasto.

El chequeo de **Estado del sistema** informa de cuánto falta en Quantfury y desde qué día cuando se ha confirmado una venta pendiente de conciliar. El aviso desaparece al cuadrar los saldos. El nombre de cada wallet se reserva antes de crearla o renombrarla, incluso si se escribe con espacios de más, mayúsculas o acentos compuestos de otra forma.

Archivar exige saldo cero. Una anulación o corrección que devolvería fondos a una wallet archivada pide reactivarla primero. `PATCH /api/wallets/<id>` con `archivada` en falso conserva su id y toda su historia. Si ya hay cinco wallets adicionales activas, hay que dejar vacía y archivar una antes de reactivar otra.

## Llevar una copia a otro libro

**Descargar todo** lee ambos CSV en la misma transacción. La compresión del ZIP empieza después de cerrar esa lectura. Un traslado y su gasto aparecen juntos incluso si se guarda una operación en otro aparato durante la descarga.

1. Carga `compras.csv`. Conserva los encabezados y las referencias tal como viajan en el archivo.
2. Carga `traslados.csv`. Si faltan salidas, las wallets pendientes de archivo continúan visibles mientras tengan saldo. El resumen incluye `pendientes_archivo` y, cuando quedan vacías, `wallets_archivadas`.
3. Comprueba las filas omitidas y el saldo. En una copia de una versión anterior, dos gastos del mismo día e importe pueden resultar ambiguos. El aviso indica qué línea revisar. Recupera el vínculo desde el libro original o revisa manualmente el gasto antes de volver a cargar la fila.

Cada movimiento tiene una `referencia` estable. Las columnas `wallet_ref`, `wallet_destino_ref` y sus estados de archivo mantienen separadas las wallets históricas. Si dos referencias traen el mismo nombre, el resumen muestra el sufijo numérico que distingue la segunda. `comision_ref` y `comision_de` relacionan el traslado y el gasto en ambos sentidos.

Cada archivo se importa bajo una única reserva de escritura. Omitir una línea revierte también cualquier wallet que esa línea intentó crear. Una incoherencia final del saldo revierte el archivo. El formato anterior sin referencias se admite por sus datos, con las coincidencias previas contadas una a una. Dos líneas idénticas del mismo archivo antiguo se consideran repetidas. Las filas anuladas conservan su historia y pueden recuperarse con una copia vigente.

## Sesiones y avisos

La cookie de una sesión normal, también de tele, se ajusta a la renovación del servidor. El límite desde la entrada son 180 días. En un equipo compartido solo las peticiones autenticadas con `X-Libro-Actividad: 1` registran actividad deliberada, como máximo una escritura cada cinco minutos. Leer automáticamente el libro no extiende la sesión. En ese equipo `/api/yo` devuelve además `compartida`, `caduca` y `restante` en segundos. Sigue vigente el cierre por una hora de inactividad o cuatro horas desde la entrada.

Los identificadores de transacción pendientes rotan en tandas de hasta veinte. Se libera la escritura de SQLite antes de preguntar al nodo. Una respuesta tardía solo se aplica si la revisión sigue vigente. La primera entrega tras una pausa descarta los avisos de más de siete días antes de agruparlos y cuenta los descartados.

## Copias y restauración

Las copias del mismo segundo usan un contador creciente en el nombre. La retención sigue contando juntas las cifradas y las guardadas en claro. La verificación termina antes de publicar cada archivo.

Mantén el procedimiento de [operación](../operacion.md). Para reemplazar la base real se detienen antes la app y los avisos. La restauración conserva una copia verificada con sufijo `.antes-` y sus auxiliares, integra el WAL en la base anterior y sustituye la ruta habitual con una sola operación. Si se interrumpe, verifica el archivo de esa ruta y la copia anterior antes de reintentar. Si falta la base y existen indicios de restauración, el arranque se detiene para evitar crear un libro vacío.

## Verificación local

Las migraciones 29 a 32 añaden las revisiones y el origen de la reposición, la clave de nombre de wallet, las referencias de los CSV y el turno del vigilante. Las pruebas de `tests/test_api.py` ejecutan también `tests/integridad.py` con dos cuentas de edición y una de lectura en bases temporales. Incluyen importaciones y anulaciones simultáneas, una descarga intercalada con un envío, un nodo ficticio retenido mientras se anota una compra, copias simultáneas y cortes de proceso con cambios pendientes en el WAL. Las pruebas de `tests/test_envios.py` comprueban además la conservación de recibos anteriores.
