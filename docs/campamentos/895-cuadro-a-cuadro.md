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

- **JavaScript hasta la entrega** va desde la entrada de `unCuadro` hasta `alPintar`, incluidas la preparación de la escena, la llamada a Three y sus posibles esperas en el controlador. El primer dibujo síncrono se marca justo antes de llamar a `pinta`. Las dos marcas solo existen en el paquete de diagnóstico construido en memoria. Los contadores, las primeras observaciones de materiales y la emisión de consultas también tienen un coste. El valor es tiempo transcurrido en el hilo, no tiempo puro de CPU.
- **GPU** cubre la llamada exterior a `r.render` con la cámara principal, incluidas las pasadas de sombra y espejo que efectivamente ocurrieron dentro de ella. Se marca cada destino al enlazarlo y se coloca una sola consulta `TIME_ELAPSED_EXT` alrededor del conjunto. La consulta vuelve asociada al índice del cuadro que la creó, nunca al que recibe la respuesta. Hay 48 consultas reutilizables, lecturas asíncronas y ninguna espera con `finish` o lectura de píxeles durante la toma. Falta de extensión, pérdida de contexto, resultado nulo, discontinuidad del reloj o cola llena se hacen visibles. Una discontinuidad invalida la serie de GPU de ese mapa.
- **Intervalo** incluye también la espera hasta la siguiente pintura del motor. Puede incluir composición, espera de pantalla, tareas ajenas, preparación diferida y cola de GPU. No es un registro de la presentación física. La GPU y JavaScript pueden trabajar al mismo tiempo.

Las entradas se localizan en `valle3d/fuente/montar.js` de `decb32c2`, líneas 1712–1721 y 2038. La entrega y el alternado de pasadas están en 1949–1960. El límite móvil está en 1907–1909. El motor real, los niveles, el calendario y sus archivos generados no se modifican.

## Cómo leer un tirón

Primero se cuentan por tramo los intervalos mayores de 16 ms. Para cada uno, la etiqueta dice si JavaScript, la GPU, ambos o ninguno excedieron esos mismos 16 ms. Con una lectura ausente se escribe **sin dato**. Después se repite el reparto en porcentajes para el presupuesto de 10 ms, que corresponde a 100 cuadros/s. Se expresa sobre todos los cuadros y sobre el subconjunto tardío. El objetivo de PC no aplica a la cadencia móvil. Los cuadros estables se comparan con el mismo clima en las tres repeticiones.

Esas categorías describen qué mediciones cruzaron el umbral. Un tiempo de GPU alto puede ir acompañado de una espera en el hilo y las colas pueden trasladar el bloqueo a un cuadro posterior. Si ninguno supera el umbral, no se puede culpar automáticamente al compositor. Haría falta una traza o una comparación de intervención, retirada y vuelta.

| Señal anotada en el mismo intervalo | Interpretación |
|---|---|
| P | Solicitudes de enlace de un programa. El controlador puede completar la compilación después. |
| T | Envíos de datos de textura a WebGL. Una textura puede requerir varios envíos. Se excluye la mera reserva con datos nulos. |
| G y M | Primera vez que una geometría o material de Three llega a un envío efectivo. Puede haberse creado antes. |
| GC | Solo aparece si el navegador proporciona la entrada de recolección. Sin esa API queda desconocida. |
| Tarea larga | Solapamiento con una entrada de la API Long Tasks, si el navegador la ofrece. |
| Sin señal registrada | No hubo coincidencias observables de las anteriores. No descarta un bloqueo del controlador, memoria o trabajo diferido. |

[Generador](895/sondas/generar.mjs) · [Instrumentación](895/sondas/cuadros.mjs) · [Cálculo](895/sondas/pares.mjs) · [Recorrido](895/sondas/carrera.mjs)

La comprobación reproducible `node docs/campamentos/895/sondas/verifica.mjs` usa datos artificiales, genera las cinco clasificaciones, comprueba los límites de tanda, la correspondencia de las filas, el corte de 30 y la invalidación de resultados sin reloj fiable.
