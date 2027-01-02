# 936 · Los dos programas de la primera lluvia

En los cinco mapas, el primer aguacero estrenaba dos programas gráficos. Uno dibuja las gotas de los aleros en el lienzo. El otro dibuja el frente de tormenta en el reflejo del lago. En la prueba con el cambio, ninguno de los dos se estrenó al llover. Al retirarlo volvieron los dos.

## Qué se adelanta

En `clima.js` se marcan las gotas y las dos láminas del frente. `montar.js` sigue enseñando primero la portada. Su turno para las piezas ocultas empieza después de pintar y conserva las tandas de cinco. `prepara-ocultas.js` atiende las marcas en el turno de cada pieza.

- Las gotas reciben sus atributos de posición y movimiento antes de compilar. Se usa la misma función de los aleros y se conserva la semilla. Si ya llovía, esa función encuentra los atributos y termina.
- Solo las láminas que puede ver la cámara del lago piden también la variante del reflejo. Si ya hay otro destino activo, se respeta. El destino habitual se recupera en la misma llamada aunque la compilación falle.
- Se conserva la compilación habitual del lienzo. El primer dibujo sigue sin esperar al trabajo de las piezas ocultas.

## Prueba con vuelta atrás

Se compararon `541b44cc`, el cambio y de nuevo `541b44cc`. Las dos columnas de lluvia cuentan llamadas nuevas a `linkProgram` durante la entrada del agua. Las columnas de programas cuentan los que Three conserva en seco y al final del aguacero brusco. Al terminar el montaje se registran llamadas y triángulos del último dibujo, iguales en las tres pasadas.

| Mapa | Al montar | Puntos de gota | Programas en seco | De golpe | Gradual | Programas al final |
|---|---:|---:|---:|---:|---:|---:|
| Valle | 190 / 2 327 955 | 300 | 103 → 104 | 2 → 0 → 2 | 2 → 0 → 2 | 105 → 104 |
| Reino | 184 / 2 500 647 | 300 | 99 → 100 | 2 → 0 → 2 | 2 → 0 → 2 | 101 → 100 |
| Remiendo | 204 / 2 519 189 | 300 | 123 → 124 | 2 → 0 → 2 | 2 → 0 → 2 | 125 → 124 |
| Tortuga | 184 / 2 160 113 | 302 | 102 → 103 | 2 → 0 → 2 | 2 → 0 → 2 | 104 → 103 |
| Islas | 189 / 2 408 233 | 298 | 97 → 98 | 2 → 0 → 2 | 2 → 0 → 2 | 99 → 98 |

De golpe, la referencia pidió el programa del lienzo a los 0 ms y el programa del reflejo a los 50 ms. Con la entrada gradual, la referencia pidió el programa del reflejo a los 50 ms y el programa del lienzo a los 100 ms. La entrada gradual recorrió los plazos del clima, incluidos los cinco segundos de lluvia y los veinte del frente. En cada mapa se verificaron las dos entradas con el mismo calendario, la misma secuencia de entregas de detalle y un contexto nuevo por pasada.

Al terminar el montaje coincidieron también el número de cuadros, los programas, las geometrías y las texturas. En ese instante, con la portada ya visible y el cielo despejado, aún no se habían preparado los puntos de los aleros. Los dos atributos de esos puntos ocupan entre 7152 y 7248 bytes por mapa en arreglos de JavaScript, sin contar el contenedor. Se reservan en la tanda posterior de los aleros aunque siga seco. En seco queda un programa más en uso. Después de la lluvia queda uno menos, pues las gotas ya no generan una variante provisional sin posiciones.

El motor principal comprimido con `gzipSync` de Node 22 aumenta 127 bytes en el Valle, 174 en el Reino, 150 en Remiendo, 204 en Tortuga y 163 en las Islas. Los cinco pasan la comprobación de peso del proyecto.

## Qué se comprobó

En Chromium con WebGL 2 y llvmpipe, con cuatro muestras por píxel, se leyeron los cuatro canales de cada píxel a 960 × 475. Se usaron los cuadros 0, 1 y 23 al entrar de golpe, y 0, 1, 99 y 409 en la entrada gradual. Las 35 comparaciones con el cambio y las 35 de retirada sumaron 31 920 000 píxeles comparados, sin diferencias. También coincidieron los atributos de las gotas, la carga de datos al llover y el número de formas y texturas finales.

En el primer intento de Remiendo y Tortuga se agotó una espera del hilo de detalle. Se repitieron las seis pasadas de cada mapa con el mismo límite. Los cuatro registros ya completados en Remiendo y los dos de Tortuga coincidieron íntegramente con las lecturas de las repeticiones. La cuenta incluye una sola serie completa por mapa.

En una segunda serie con SwiftShader se encontraron diferencias de color. En el Valle se repitieron también al comparar la referencia consigo misma, en la misma zona. No se dio por pasada esa serie ni se admitió un margen por canal. Se contrastaron además las huellas de 2 341 envíos al dibujo del Valle en la prueba de entrada brusca. Coincidieron las posiciones de las gotas, sus atributos de movimiento y la secuencia de envíos registrada para las tres pasadas. La coincidencia de píxeles de los 70 pares corresponde a llvmpipe.

El reloj era simulado. Permite comparar el trabajo hasta el final del montaje y el momento en que se piden programas. La duración real de la espera y la mejora de fluidez en una tarjeta física requieren la medida en el equipo de destino. Si llueve antes de que llegue el turno de las marcas, el dibujo normal puede pedir los programas por primera vez. La caída de rendimiento al desplazar la página sigue abierta.

## Cómo comprobarlo

- `node tests/expediciones.mjs lluvia_preparada` falla si faltan las marcas, las posiciones o la selección del reflejo. También prueba el destino ocupado y la restauración tras un error.
- Para repetir la medición, iniciar en seco con los datos de ejemplo a las 11 de la mañana, avanzar 260 pasos de 250 ms, mantener el mismo orden de entregas del ayudante y contar `linkProgram` por destino. Repetir en un contexto nuevo con el cambio y luego sin él. Comparar la activación inmediata y la transición de `clima.js` con pasos de 50 ms.
- `node tests/la_malla.mjs` comprueba el peso. Los archivos del navegador se generan desde `valle3d/` con `node compilar.mjs --app`.
