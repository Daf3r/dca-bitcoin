# 936 · Llegar a tiempo con la lluvia

Ensayo de la parte C, independiente de la apertura. La referencia es `3465d8c8`. Los cambios solo entran en el paquete que la sonda construye en memoria. Ningún archivo servido por la app se modifica al correrla.

## Qué cambia desde el 930

En [la primera lluvia](930-la-primera-lluvia.md) se detuvo el reloj justo antes del cambio y se prepararon recursos que acababan de identificarse en una corrida de referencia. Aquello permite aislar una causa. Aquí se comprueba también si el motor puede adelantar los dos programas sin adivinar cuándo empezará a llover.

1. El motor ya recorre los objetos ocultos después de enseñar la escena, en grupos de cinco. Se aprovecha el turno que recibe cada objeto. No se retrasa la primera imagen.
2. El objeto de las gotas tiene una función que coloca los puntos de sus aleros. Se llama antes de su compilación oculta. Si las gotas ya tienen su posición, la función termina sin repetir el trabajo. En la carga normal se compila una variante sin posición que no sirve para la lluvia.
3. Las dos láminas del frente de tormenta indican que además se verán en el espejo. Para ellas se pide la variante de la cámara reflejada en el destino del lago, se repone el destino y se pide la variante del lienzo. La selección se hace por capacidad del objeto y capa de la cámara. Se evitó decidir por el nombre del mundo, por material o por el orden de los hijos de la escena.
4. Como contraste, un ensayo amplía la preparación a todo lo que tiene material y comparte capa con la cámara del espejo. Interesa el número de programas que pide sin necesidad y cuántas veces cambia de destino.

La petición de la compilación no prueba que el controlador haya terminado de ejecutar cada tarea. Three r188 consulta `currentProgram` en `compileAsync`. Al preparar otra variante de un mismo material, ese campo puede cambiar. Se mide cuándo se solicita el enlace, sin suponer que la espera de la tarjeta sea cero.

## Primera serie

En el Valle a las 11, con el paso brusco del segundo 65 y la portada ya a la vista, los cuatro recorridos dieron 85 programas al acabar el montaje. Las cuatro cargas del aguacero ocuparon 1 458 568 bytes de `bufferData` en sus primeros 24 pasos. Son cargas solicitadas, no bytes físicos de memoria de vídeo.

| Variante | Programas al terminar el tramo seco | Enlaces nuevos al llover, lienzo | Enlaces nuevos al llover, espejo | Veces que se prepara el espejo de antemano | Programas al acabar |
|---|---:|---:|---:|---:|---:|
| Funcionamiento original | 104 | 1 | 1 | 0 | 106 |
| Atributos de las gotas al compilar | 104 | 0 | 1 | 0 | 105 |
| Lo anterior y solo los objetos marcados | 105 | 0 | 0 | 1 | 105 |
| Lo anterior y todos los objetos con capa compatible | 109 | 0 | 0 | 4 | 109 |

En las cuatro variantes se hicieron 303 dibujos de la aplicación en el recorrido. Al terminar en seco, Three contaba 181 geometrías y 38 texturas. Tras la lluvia, 192 y 38. En los 24 pasos de lluvia hubo 516 actualizaciones de texturas de huesos y ninguna fuente de textura nueva. La sombra no pidió ningún enlace nuevo al entrar la lluvia. La variante selectiva evita cuatro enlaces frente a preparar indiscriminadamente. Para juzgar si la diferencia se siente hay que cotejar los tiempos de la misma tarjeta en ambos órdenes.

## Cómo repetirlo

Instalar las dependencias de `tests` y `valle3d` en la referencia y disponer de Chromium de Playwright. Poner este documento y su carpeta `936` en `docs/campamentos/`. Desde la raíz del proyecto, guardar los datos fuera del árbol de trabajo.

```bash
sonda=docs/campamentos/936/sondas
OPCIONES=base,gotas,marcados,todos ENTRADAS=golpe CASOS=A \
  node "$sonda/ensayo.mjs" valle > /tmp/936-programas.jsonl
OPCIONES=marcados ENTRADAS=golpe CASOS=AXYA \
  node "$sonda/ensayo.mjs" valle > /tmp/936-formas.jsonl
python3 "$sonda/resumen.py" /tmp/936-programas.jsonl /tmp/936-formas.jsonl
```

El nombre del mapa se lee de `mundos.mjs`. Se pueden pedir otras entradas con `ENTRADAS=gradual` o `ENTRADAS=seco`. Se puede comparar la huella del JavaScript que se ejecutará mediante `HUELLA_936=1`. Esto sirve para detectar que una prueba ha pasado a usar otro motor aunque el nombre sea el mismo. La sonda se detiene si no encuentra los puntos de integración de la versión revisada.

La prueba se hizo en Chromium con el reloj de cine y sin conexión exterior. Se dejan pasar la creación de recursos, la selección de programas y los envíos de los datos. Se intercepta el dibujo físico. El número de comandos solicitados se cuenta antes de la interceptación. Los tiempos del equipo del laboratorio no se usan para hacer promesas de rendimiento.


## Adelantar las geometrías

Este segundo ensayo mantiene la preparación selectiva de los programas en todas las pasadas. La A identifica las geometrías usadas al principio y sus rutas dentro de **esa** escena. La ventana de selección toma como máximo dos segundos. En esta entrada brusca cubre los 24 pasos de 50 ms, o 1,2 s. X e Y reproducen la lista justo antes del aguacero, con el reloj parado. La A final omite esa ayuda. Las rutas son un control experimental que requiere dos escenas idénticas. En producción habría que registrar las piezas al crearlas y cancelar el trabajo si se retiran o si ya se necesita verlas.

| Paso | Qué se prepara | Bytes justo antes | Bytes durante la lluvia | Enlaces extra antes | Órdenes de dibujo extra antes |
|---|---|---:|---:|---:|---:|
| A | Nada de geometría | 0 | 1 458 568 | 0 | 0 |
| X | Atributos de las piezas | 1 009 048 | 449 520 | 0 | 0 |
| Y | Atributos e índices | 1 321 000 | 137 568 | 1 | 0 |
| A | Se retira la ayuda | 0 | 1 458 568 | 0 | 0 |

En X se adelantó el 69,2 % de las cargas y en Y el 90,6 %. Cada fila suma exactamente 1 458 568 bytes. El total de datos transferidos se mantuvo. Las 516 actualizaciones de texturas de huesos también permanecieron. Las cuatro filas terminaron con 105 programas, 192 geometrías y 38 texturas. Se comprobó que no faltaban piezas de la lista ni hubo errores de WebGL.

- **X** presta la geometría a una malla sin materiales en una escena temporal. En Three r188, `WebGLRenderer.projectObject` llama primero a `objects.update` y después recorre los materiales. Se suben los atributos y no se encola ningún dibujo. Los índices todavía esperan. Se reservaron por anticipado 26 búferes netos.
- **Y** presta la misma geometría a una malla con cero instancias. La preparación del índice pasa por `WebGLBindingStates.setup`. El dibujante de instancias acaba antes de llamar a WebGL si el número de instancias es cero. Hay 33 búferes netos adelantados y se devuelve el programa provisional. Aun así se pidió un enlace nuevo. Una cuenta solo al final no lo detectaría.

Ambas técnicas hicieron una pasada auxiliar sin borrado ni actualización de la sombra. La pasada tiene coste incluso con cero llamadas de dibujo. Ambas dependen del orden interno de trabajo de r188. Adelantar todo de golpe puede crear el mismo tirón mientras está despejado. También puede dejar reservas sin utilizar si no llueve. No se incorpora ninguna de las dos técnicas al motor con esta evidencia.

## Qué ensayar en la aplicación antes de decidir

- Elegir objetos concretos que anuncian su segunda pasada. Hacer el trabajo de las gotas en su turno de compilación. La marca solo actúa cuando la capa y la cámara coinciden. Comprobar en la 895 el tiempo hasta la foto, los primeros ocho segundos, la primera lluvia y una apertura que ya empiece con lluvia.
- Para una prueba de atributos, prestar solo objetos de uso inminente que ya existan. Detener el trabajo al perder el contexto, cambiar la visibilidad de la página, desmontar el mapa o empezar una carga más urgente. Interrumpir entre geometrías. La carga final debe poder terminar aunque el navegador no conceda nunca tiempo libre.
- Cotejar antes y después las imágenes con el mismo reloj, el peso por mapa, las reservas máximas y su recuperación después de la retirada. Exigir que el tiempo de la PC mejore sin coste visible al abrir o al terminar la preparación. El coste de una variante en un equipo sin tarjeta no predice esa mejora.


## Repetición en los cinco mapas con el proceso auxiliar verificado

Se usó la revisión `019ad21a` en una página de prueba sin red, con [origen para el módulo del detalle](932-antes-de-levantar-la-foto.md#qué-proceso-hizo-el-detalle). Se repitió una referencia, la preparación selectiva y la retirada con cada tipo de lluvia. En la intervención solo se ensayó en la sonda cuándo preparar las gotas del tejado y cuándo pedir el programa del reflejo. No se cambiaron las partículas, el nivel, las reglas del tiempo, los materiales ni la imagen de la aplicación.

Una primera prueba de la retirada gradual en Remiendo no recuperó el control. En dos montajes se contaron 223 y 222 geometrías y la diferencia alcanzó 3 931 píxeles. Esa prueba no sirve para atribuir una diferencia a preparar la lluvia. Repetir sin verificar que el proceso auxiliar respondía tampoco permitía distinguir las dos rutas de construcción. La serie siguiente mantiene una respuesta real por turno, el mismo origen del reloj y la misma secuencia de cámara. El ensayo completo abarca 30 aperturas y 3 300 respuestas del ayudante.

| Momento | Referencia | Preparación selectiva | Retirada |
|---|---|---|---|
| Primer dibujo | Mismos enlaces y reservas | Idéntico | Idéntico |
| Día seco | Referencia | Un enlace adicional en el reflejo | Referencia |
| Entrada brusca | Lienzo a 0 ms, reflejo a 50 ms | Sin enlaces al entrar | Lienzo a 0 ms, reflejo a 50 ms |
| Entrada gradual | Reflejo a 50 ms, lienzo a 100 ms | Sin enlaces al entrar | Reflejo a 50 ms, lienzo a 100 ms |
| Tras la lluvia | Dos enlaces desde el estado seco | Cero desde el estado seco, uno menos en total | Dos enlaces desde el estado seco |

Los tiempos son posiciones del ensayo con pasos de 50 ms, no duraciones de compilación. En los diez grupos, la referencia y la retirada recuperaron el registro completo, salvo la etiqueta de orden. El resto del trabajo de subida sigue presente.

| Mapa | Enlaces acumulados en la variante al acabar | Bytes de búfer durante la entrada gradual, en las tres pasadas | Actualizaciones de huesos | Texturas nuevas |
|---|---:|---:|---:|---:|
| Valle | 105 | 3 850 970 | 9 675 | 4 |
| Reino | 101 | 7 709 390 | 10 676 | 6 |
| Remiendo | 125 | 4 111 966 | 10 918 | 4 |
| Tortuga | 104 | 3 842 870 | 9 675 | 4 |
| Islas | 99 | 3 717 106 | 12 545 | 4 |

Se cotejaron tres vistas de la entrada brusca y cuatro de la gradual contra la intervención y contra la retirada. Coincidieron los 70 pares de 960 × 475 (31 920 000 píxeles en total), las llamadas y los triángulos de cada uno. La lluvia y el frente alcanzaron su valor final. Preparar el reflejo no prueba por sí solo que se haya eliminado una pausa perceptible. La [895 del día](938-un-ritmo-que-divida-la-pantalla.md#895--comparar-un-solo-cambio-en-la-computadora) permite medir el coste completo en la PC.

El [control de cada serie](936/sondas/compara-lluvia.py) falla si falta un mapa solicitado, una pasada o su respuesta, si se altera el orden de los enlaces o si la retirada no recupera la referencia. Se exige un archivo por mapa.

```sh
p=docs/campamentos/936/sondas
tmp=$(mktemp -d)
for m in valle reino remiendo tortuga islas; do
  VISTAS_936=1 COLA_936=1 node "$p/ensayo.mjs" "$m" > "$tmp/$m.jsonl" || exit 1
done
python3 "$p/compara-lluvia.py" "$tmp"/*.jsonl || exit 1
python3 "$p/resumen.py" "$tmp"/*.jsonl
```
