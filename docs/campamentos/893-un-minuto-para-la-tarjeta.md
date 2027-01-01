# 893 · Un minuto para medir el dibujo 3D

**Nota para interpretar los resultados.** Este ensayo histórico podía ejecutar el simplificador en el hilo de la página si el navegador rechazaba el módulo al abrir el archivo desde disco. No guardaba las respuestas del ayudante. Para medir el ritmo de la app con ese dato confirmado, usar [la 895 revisada](895-cuadro-a-cuadro.md). La limitación afecta también a las comparaciones locales con página en blanco.

La [sonda de la tarjeta](893/sondas/tarjeta.js) corre en el navegador de la PC. No instala nada. Solo necesita la portada 3D de la app ya abierta. Probada con el código de `decb32c2` y Three.js r188.

## Opción sin consola

Si ya tienes **Valle-893.html**, ábrelo con doble clic en Brave. Si llegó en un ZIP, extráelo primero. Elige **Con lluvia** o **Despejado**, espera a **Listo** y pulsa **Medir la tarjeta**. Tendrás el mismo botón para copiar el texto. No cambies de pestaña durante la medición.

El archivo local incluye el Valle y un pueblo ficticio. La preparación queda fuera de los 54 segundos. Usa el tamaño de la ventana, cámara de portada, resolución de nivel 0 y módulos incluidos de antemano. La portada de la app puede usar otra altura, otra resolución, letreros y una programación distinta. Compara A y B **dentro** del mismo archivo. Este modo no mide la composición con las tarjetas de la app.

Para volver a crear el archivo con Node 24 y las dependencias de desarrollo de `valle3d`, desde la raíz en una terminal con salida UTF-8, usa `node docs/campamentos/893/sondas/preparar.mjs > ../Valle-893.html`. Solo se versiona la sonda. La página generada no necesita Internet, tiene las conexiones deshabilitadas por su propia política y no tiene acceso al libro.

## Opción sobre la portada de Brave

1. Abre el archivo enlazado, revisa el código y usa **Copiar archivo** en GitHub. Solo ejecuta código revisado. Si el navegador impide pegar, respeta el aviso.
2. Vuelve al principio de la portada, con el mapa 3D en movimiento. Abre **F12 → Consola**, mejor en una ventana separada. Deja el tamaño fijo, cierra los diálogos de la app y espera a que el mapa y la calidad se estabilicen.
3. Ejecuta el contenido entero una sola vez. Deja la portada a la vista, sin mover el ratón, cambiar pestañas, grabar ni desplazar la página. Aparece un panel oscuro y el mapa queda quieto durante la comparación. **Esc** la interrumpe.
4. Pulsa **Copiar resultado** y luego **Cerrar**. Si el portapapeles está bloqueado, selecciona el texto y pulsa Ctrl+C. Comparte el texto en privado. No hace falta una foto, un archivo de red ni una traza.

El panel se retira con **Cerrar**. La prueba usa la escena y el contexto existentes. No cambia preferencias, no pide la marca de la tarjeta, no recoge cifras del libro y no envía el informe. Al terminar o cancelar devuelve el dibujo al bucle de la app. Si se cambia de mapa o de tamaño, varía el nivel de calidad o se pierde el contexto, la tanda se invalida. En un navegador que se queda sin responder el reloj de seguridad también puede retrasarse.

Para la lluvia o una chimenea apagada, repite cuando esté a la vista. La prueba no cambia el tiempo del pueblo. Para investigar una diferencia pequeña, conserva tres resultados del mismo encuadre y compara si se repite el signo.

## Qué significa el texto

- **En vivo** observa primero la app durante unos segundos. Separa el cuadro normal de los que piden renovar la sombra o dibujan la cámara del espejo. El intervalo se mide entre entradas al renderizador. No cuenta presentaciones físicas del monitor.
- **Toma fija** repite la misma cámara sin avanzar la simulación. En cada línea se dibuja A, luego B dos veces y otra vez A. Se descarta el primer intervalo de cada bloque. Si hay muy pocas muestras, se conserva su consulta de GPU, marcada como exploratoria. A y B conservan las últimas texturas de sombra y reflejo. Solo la fila de cada renovación la pide en A. La sombra en reposo puede usar la copia de partes quietas. El coste en movimiento puede ser distinto.
- **Agua** retira el plano del lago. **Reflejo** mide por separado el coste de repintar su textura. **Mitad de píxeles** reduce cada lado del área de dibujo por un factor de √½. Mantiene el tamaño del lienzo y sus buffers, el borrado y la composición. Es una prueba de sensibilidad al área.
- **Nubes** separa los cuerpos opacos de los velos. **Humo** reconoce el tren y las chimeneas del pueblo. **Lluvia** abarca la cortina, salpicaduras y goteras. Quedan fuera los charcos y el cambio de luz. Las etiquetas se basan en el código de esta versión. La línea conjunta de transparencias se solapa con varios grupos.
- **M1, M2…** son instancias del material realmente enviadas a la cámara principal, ordenadas por triángulos y llamadas dentro de esta toma. Una instancia compartida se apaga entera. Los identificadores no son estables entre tomas. Las familias agrupan por clase de Three. Entre corchetes van los envíos y triángulos del censo, incluso cuando se agotó el tiempo para el contraste. La numeración no incluye materiales exclusivos de las pasadas auxiliares.
- **GPU** usa `EXT_disjoint_timer_query_webgl2` de WebGL 2. Las consultas son asíncronas. Se descartan los tiempos si se señala una discontinuidad. Si Brave no ofrece el contador, quedan las llamadas, triángulos y la cadencia de las solicitudes de cuadro. Conserva las protecciones del navegador. Un guion indica que no hubo medida.
- **Ahorro** es la mediana de GPU en A menos la de B. **Deriva** es la diferencia absoluta entre los dos controles A. El signo de interrogación indica pocas muestras o un cambio que no supera la deriva. Las líneas por material son especialmente breves. Un resultado negativo es posible, por ruido o por dejar que se dibuje lo que estaba tapado. No sumes filas. No atribuyas el tiempo del navegador a la GPU ni interpretes una omisión visual como una mejora que ya se pueda aplicar.

## Para repetir en el código

Se usa el módulo ya precargado de la página (`app/static/tresd.js`, `orilla3d`) y el acceso de las pruebas en `valle3d/fuente/montar.js`, líneas 1291–1295 y 2204–2205. La alternancia real está en 1949–1958, la pausa en 1989–1998 y 2479. Se cuentan las órdenes que llegan a Three después de `visible.js`. No se llama a `finish`, no se leen píxeles en el tramo cronometrado y el ensayo no cambia el código de la app.
