# 895 · Qué tarda cada cuadro

Un clic ejecuta los mapas publicados, en el orden de `LISTOS`. Cada uno dura 90 segundos desde que se pide construir su escena, más la espera de las últimas consultas, de hasta 1,2 segundos. El tiempo de abrir el archivo y leer la biblioteca común queda fuera. En un navegador bloqueado, hasta el aviso de tiempo agotado puede tardar en llegar.

1. Para preparar la página, desde la raíz del proyecto con Node 24 y las dependencias de `valle3d`, ejecutar `node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895.html` con salida UTF-8. Regenerar al publicar un nuevo mapa. Si cambia el contrato de entrada del renderizador se interrumpe la compilación.
2. Abrir el HTML en el navegador que se quiere medir. Usa la misma portada de prueba, el mismo nivel 0 y datos ficticios de la [894](894-cuatro-mapas.md). Funciona sin consola ni instalación. La política de la página bloquea conexiones. No se identifica la tarjeta ni se abre el libro.
3. Pulsar **Medir los mapas**. Mantener la pestaña visible, sin mover la ventana, activar ahorro de energía ni cambiar escala. Evitar otras cargas pesadas y grabaciones. Si se oculta la página o se modifica el tamaño, repetir la tanda incompleta. Con reducción de movimiento, suspensión o WebGL bloqueado, el recorrido puede quedar incompleto.
4. **Copiar resultado** entrega un solo informe con los resúmenes y hasta 30 tirones por mapa, ordenados de mayor a menor. **Guardar texto** descarga un solo TXT con todos los tirones en orden, incluido el segundo exacto, además del desglose por pasada, los intervalos entre tandas y las pausas de página antes del primer dibujo. Los resultados se comparten en privado.

## Reloj del ensayo

| Segundo desde el inicio del mapa | Condición |
|---|---|
| 0 a 60 | Montaje, primer dibujo y movimiento en seco |
| 60 a 65, 70 a 75, 80 a 85 | Tres tramos despejados |
| 65 a 70, 75 a 80, 85 a 90 | Tres tramos de lluvia |

El tiempo cero precede a la creación del motor de cada mapa. Hasta que empieza la primera pintura se miden por separado la espera y los pulsos de página. El intervalo de un cuadro va desde su entrada hasta la entrada del siguiente que se dibuja. El comienzo del primer cuadro que alcance 90 s cierra el último intervalo. Se conserva cada intervalo mayor de 16 ms y se asigna al tramo en el que empezó. Un asterisco indica que cruzó el límite. En las medianas por clima se excluyen los cruces. Se incluyen en la cuenta de tirones y en el total de la corrida.

Los saltos de clima ocurren al entrar al primer cuadro del tramo. El cambio usa el clima común y actualiza la luz. Se mide lo que cuesta el cambio. El nivel de la aplicación y la política de presentación del teléfono se dejan intactos. Esta prueba usa el lienzo aislado del paisaje. El coste del resto de la página y del desplazamiento se investiga por separado.

## Tres medidas del mismo cuadro

- **JavaScript hasta la entrega** va desde la entrada de `unCuadro` hasta `alPintar`, incluidas la preparación de la escena, la llamada a Three y sus posibles esperas en el controlador. El primer dibujo síncrono se marca justo antes de llamar a `pinta`. Las marcas solo existen en el paquete de diagnóstico construido en memoria. Los contadores, las primeras observaciones de materiales y la emisión de consultas también tienen un coste. El valor es tiempo transcurrido en el hilo, no tiempo puro de CPU.
- **GPU** empieza justo antes del reflejo adelantado si existe (`reflejaAntes` en el lote 33), o de la llamada exterior a `r.render` en las versiones anteriores. Termina al salir de la pasada principal. Incluye las pasadas de sombra y espejo que se ejecutaron en ese dibujo. Se marca cada destino al enlazarlo y se coloca una sola consulta `TIME_ELAPSED_EXT` alrededor del conjunto. La consulta vuelve asociada al índice del cuadro que la creó, nunca al que recibe la respuesta. Hay 48 consultas reutilizables, lecturas asíncronas y ninguna espera con `finish` o lectura de píxeles durante la toma. Falta de extensión, pérdida de contexto, resultado nulo, discontinuidad del reloj o cola llena se hacen visibles. Una discontinuidad invalida la serie de GPU de ese mapa.
- **Intervalo** incluye también la espera hasta la siguiente pintura del motor. Puede incluir composición, espera de pantalla, tareas ajenas, preparación diferida y cola de GPU. No es un registro de la presentación física. La GPU y JavaScript pueden trabajar al mismo tiempo.

Las entradas se localizan en `valle3d/fuente/montar.js` de `decb32c2`, líneas 1712–1721 y 2038. La entrega y el alternado de pasadas están en 1949–1960. El límite móvil está en 1907–1909. El motor real, los niveles, el calendario y sus archivos generados no se modifican.

## Cómo leer un tirón

Primero se cuentan por tramo los intervalos mayores de 16 ms. Para cada uno, la etiqueta dice si JavaScript, la GPU, ambos o ninguno excedieron esos mismos 16 ms. Con una lectura ausente se escribe **sin dato**. Después se repite el reparto en porcentajes para el presupuesto de 10 ms, que corresponde a 100 cuadros/s. Se expresa sobre todos los cuadros y sobre el subconjunto tardío. El objetivo de PC no aplica a la cadencia móvil. Los cuadros estables se comparan con el mismo clima en las tres repeticiones.

Esas categorías describen qué mediciones cruzaron el umbral. Un tiempo de GPU alto puede ir acompañado de una espera en el hilo y las colas pueden trasladar el bloqueo a un cuadro posterior. Si ninguno supera el umbral, no se puede culpar automáticamente al compositor. Haría falta una traza o una comparación de intervención, retirada y vuelta.

| Señal anotada en el mismo intervalo | Interpretación |
|---|---|
| P | Solicitudes de enlace de un programa. El controlador puede completar la compilación después. |
| T | Envíos de datos de textura a WebGL. Una textura puede requerir varios envíos. Se excluye la mera reserva con datos nulos. |
| P fuera del dibujo | Desde el comienzo de ese intervalo, parte de P que se pidió sin la consulta de dibujo abierta. Incluye preparaciones entre cuadros. |
| T huesos | Coincidencia de la fuente con los datos de la textura de huesos del objeto enviado. |
| T fuentes nuevas | Primera vez que se ve ese objeto de datos (p. ej., un array, lienzo o imagen). Puede solaparse con huesos. No mide asignaciones físicas de la tarjeta. |
| G y M | Primera vez que una geometría o material de Three llega a un envío efectivo. Puede haberse creado antes. |
| GC | Solo aparece si el navegador proporciona la entrada de recolección. Sin esa API queda desconocida. |
| Tarea larga | Solapamiento con una entrada de la API Long Tasks, si el navegador la ofrece. |
| Sin señal registrada | No hubo coincidencias observables de las anteriores. No descarta un bloqueo del controlador, memoria o trabajo diferido. |

## Comparar dos revisiones con la misma sonda

Al generar, `VILLA_895` puede apuntar a otra copia local del proyecto, con sus dependencias de la misma versión. Por ejemplo, en una consola de desarrollo con bash, `VILLA_895=../copia-del-valle node docs/campamentos/895/sondas/generar.mjs > ../antes.html`. La ruta solo se usa al construir. Hay que generar ambos archivos con el mismo instrumento. El dueño abre cada HTML y guarda el TXT. Comparar a igualdad de resolución, nivel y reloj de la tarjeta. Comprobar también la demora de la primera imagen y las pausas anteriores. Mover el atasco fuera de la lista de cuadros no acredita una mejora.

**Corrección de las etiquetas.** En `8dd1d0b6`, `alArmar` buscaba el reflector antes de que la escena lo añadiera. En esa base el reflejo iba dentro de la consulta exterior y se conservan los tiempos totales, pero la etiqueta «principal» podía incluir reflejo y «sombra» podía incluir ambos. No usar ese desglose para atribuir un tirón. Se toma ahora el destino del lago al iniciar cada dibujo. Los resúmenes cuentan las coincidencias P y T del conjunto completo de tirones simultáneos, incluso con más de 30 por mapa.

[Generador](895/sondas/generar.mjs) · [Instrumentación](895/sondas/cuadros.mjs) · [Cálculo](895/sondas/pares.mjs) · [Recorrido](895/sondas/carrera.mjs)

La comprobación reproducible `node docs/campamentos/895/sondas/verifica.mjs` usa datos artificiales, genera las cinco clasificaciones, comprueba los límites de tanda, la correspondencia de las filas, el corte de 30 y la invalidación de resultados sin reloj fiable.

## Comparación del arranque

Si la copia que se va a medir trae el interruptor de arranque, el mismo HTML ofrece A, B1, B2 y las series en los dos sentidos. Sin el interruptor, conserva la prueba de una pasada. No se instala nada y no se usa la consola del navegador.

```bash
VILLA_895=../valle-preparado MARCA_895=b74d8ba6 node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895-arranque.html
```

`MARCA_895` identifica la **base de comparación** en la cabecera y en el nombre del TXT. La revisión del candidato y el archivo utilizado se deben conservar junto a la medida. Los tres modos ejecutan el mismo paquete. Cada mapa abre una copia nueva de Three y destruye el contexto y el ayudante anteriores. El navegador puede conservar su caché de programas.

| Opción | Qué se pide al motor | Qué se contrasta |
|---|---|---|
| A | `prepara=no` | Lógica de referencia. Termina de una vez cada vagón cercano y puede dibujar durante la preparación. |
| B1 | `prepara=tren` | Efecto de repartir el tren, comparado con A. |
| B2 | `prepara=si` | Efecto adicional de preparar programas antes de levantar la foto, comparado con B1. |

En **Serie de las tres pasadas** se recorren todos los mapas en A, después en B1 y por último en B2. Con cuatro mapas dura unos 18 minutos. **Serie en orden inverso** repite B2, B1 y A para detectar si ayuda simplemente salir después. En cada vuelta importa tener el mismo tamaño de ventana, escala, nivel, alimentación y pestaña en primer plano. Guardar el TXT completo.

- **Listo para quitar la foto** mide desde el comienzo del montaje local hasta la devolución del motor. No incluye la red, la foto real, la transición CSS ni una confirmación del monitor.
- **Dibujos detrás** cuenta los cuadros entregados hasta entonces, incluido el que permite revelar la portada. El primer dibujo puede ser anterior a la devolución del motor.
- **De listo a la siguiente entrega** mide el tiempo hasta terminar el primer dibujo iniciado después. Mirar también su intervalo, el peor del primer segundo y los tirones posteriores. Un valor bajo en una sola columna puede ocultar una espera más larga en otra.
- La comparación exige repetir la señal en el mismo mapa, sin retrasar el arranque. Si no hay datos del equipo de destino, si cambia el tamaño o si cambia el signo al invertir el orden, el resultado queda pendiente.

Para comprobar la clasificación y también la frontera de la consulta WebGL (incluido un reflejo que ocurre antes de pintar el lienzo), ejecutar `node docs/campamentos/895/sondas/verifica.mjs` y `node docs/campamentos/895/sondas/reloj.mjs`. Son pruebas con datos artificiales.

## Aislar la apertura sin repetir dos veces los 90 segundos

El ensayo completo conserva su minuto de apertura, el orden de seis tandas y el criterio de tanda incompleta. Para comparar dos árboles de fuentes hay además un recorrido **Arranque · ida y vuelta**. No cubre la lluvia ni representa la sesión larga. La primera comparación del tren y el reflejo sigue disponible con su revisión archivada `4028a300`.

El generador admite como referencia el árbol original en `ORIGEN_895` y como candidato el experimento de las uniones y la calle en `VILLA_895`. Exige el mismo ayudante de detalle, la misma biblioteca de Three y los mismos mapas en el mismo orden. El HTML empaqueta ambos motores. La referencia se construye desde su propio código, sin depender de que el candidato imite la versión anterior.

```bash
ORIGEN_895=../referencia VILLA_895=../candidato MARCA_895=3465d8c8 \
  node docs/campamentos/895/sondas/generar.mjs > ../cotejo-895.html
```

- A usa la referencia. B3 cambia cómo se juntan las piezas y los vecinos. B4 añade la construcción por pasos de la primera calle. La comparación incremental es A con B3 y B3 con B4. La comprobación final se hace contra A.
- Se hacen seis aperturas por mapa. Una permutación de las tres variantes va seguida por su inversa. Cada pareja ocupa posiciones simétricas para compensar una deriva lineal y la variante que sale primero cambia con el mapa. Las cachés, las pausas del navegador y los cambios de frecuencia pueden seguir influyendo. Dos pasadas no permiten calcular con precisión su dispersión.
- La duración medida de la apertura se informa aparte. Los ocho segundos posteriores se cuentan desde que vuelve `montar`, por lo que una portada que tarda más no gana por tener menos segundos a la vista. Se distingue el primer segundo, el intervalo del segundo 1 al 4 y del 4 al 8. Un intervalo se asigna por su inicio, incluso si termina al otro lado del corte.
- El exceso sobre 10 o 16 ms es la suma de `max(0, intervalo − umbral)`, en milisegundos. Un tirón muy largo puede ser peor que varios pequeños. Se revisan tanto esa suma como la primera entrega y el tiempo hasta retirar la foto. Aceptar una mejora de apertura exige que no traslade el coste al primer cuadro visible ni empeore la espera inicial.
- El menú permite volver a los 90 segundos completos con cada variante. En un cotejo corto se invalida la apertura si alcanzaría el cambio de clima, si faltan intervalos de algún tramo o si cambia el tamaño o la calidad. La ventana abreviada nunca se informa como una medición de las seis tandas.

### Tras la integración del lote A

La primera referencia de los ensayos de arranque fue `b74d8ba6`. La nueva comparación parte de `3465d8c8`, con el mismo código de la sonda en `43aed452`. El identificador que lleva el texto se pasa en `MARCA_895`. Para comparar, comprobar además los dos árboles de entrada. No se deben juntar en una misma serie bases diferentes o la ventana de ocho segundos con la de noventa.

El HTML de ida y vuelta con la referencia nueva se comprobó sin conexión, con reloj y consulta de GPU simulados. Hubo 24 altas y 24 cierres, 696 consultas cerradas, ninguna anidada y ningún lienzo al terminar. Se descargó el texto y se revisó que contiene las mismas 24 aperturas que el resumen. Se comprobó el selector a 390 px. Las duraciones de esta verificación no sirven para decidir sobre el rendimiento.
