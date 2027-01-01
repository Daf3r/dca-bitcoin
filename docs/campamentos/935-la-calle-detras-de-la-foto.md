# 935 · Armar la primera calle antes de retirar la foto

B4 añade el reparto de la calle a las [uniones](934-las-piezas-en-su-destino.md). En la referencia, el barrio ya se podía armar por partes al recibir el paquete de otro mapa. Al abrir, un bucle agotaba el generador sin devolver el turno. Después se creaban los vecinos y su malla en la misma tarea.

## Qué se reparte

- En `barrio.js` la construcción usa el generador de las casas y las obras. Si hay un estado anterior y toca ver subir una obra, se arman los dos estados en el orden original.
- En `vecindad.js` se puede ceder después de vestir a cada nuevo vecino. Se conservan su lugar en la lista, la hora de salida y los preparativos de quien se muda. La malla conjunta se hace al final.
- `abre-calle.js` devuelve el turno después de tres pasos o cuando se alcanza el presupuesto de 7 ms en escritorio o de 4 ms en la ruta ligera. Una casa o una unión indivisible puede excederlo. Usa `scheduler.yield()` cuando existe y en su ausencia la espera de montaje que tiene el mapa. No depende de que el navegador conceda tiempo ocioso.
- `montar.js` espera esa primera construcción antes de medir la cámara y solicitar el primer cuadro. Pasa al cambio de día los dos indicadores que antes devolvían las llamadas síncronas, para actualizar las capas y despejar la vegetación una vez. La cámara conserva su primer dibujo automático y la secuencia de sombras y reflejos de la referencia. El modo de producción de postales y los cambios de día posteriores agotan el mismo generador de forma síncrona.

## Cómo repetir

Con `?prepara=no` se desactiva el reparto de la calle y se conservan las uniones. Para comparar también las uniones se necesita la base original. La 895 en modo de cotejo usa los dos árboles y comprueba que coincidan Three, el ayudante y la lista de mapas.

```bash
ANTES=../referencia node docs/campamentos/935/sondas/calle.mjs
FIJO=1 MODO=si node docs/campamentos/933/sondas/pasos.mjs valle
FIJO=1 MODO=si SIN_COLA=1 node docs/campamentos/933/sondas/pasos.mjs valle
ANTES=../referencia PAR=no,uniones,si node docs/campamentos/932/sondas/portadas.mjs valle pc
```

La [prueba de calle](935/sondas/calle.mjs) coteja el barrio y los vecinos al abrir, al repetir exactamente el mismo estado y al cambiar de día. Compara matrices de enlace, materiales, índices y atributos por contenido. Los seis escenarios coincidieron, incluido el barrio vacío, obras en curso, barrio completo con estado anterior, apertura inmediata y movimiento reducido. Se repitieron los seis contra `3465d8c8`. La ruta sin `scheduler.yield()` cedió 0, 7, 9, 39, 61 y 34 veces respectivamente en esa ejecución y dio el mismo resultado en cada caso. El número de pausas depende del tiempo invertido en las piezas. Para el dibujo hay una [prueba independiente](932-antes-de-levantar-la-foto.md). La pantalla de un teléfono real y el rendimiento de la computadora no se deducen de estas pruebas.

## Cambio de pestaña en plena apertura

La primera versión leía la visibilidad antes de la calle e instalaba el oyente de la página al terminar. Si la pestaña cambiaba en una de las pausas, ese cambio se perdía. La prueba de ocultar la pestaña falló con esa versión. Ahora el bucle queda desactivado mientras se instala la calle y lee el estado al terminar, justo antes de conectar los avisos. El aviso de pérdida del contexto se instala antes de la primera pausa de la calle.

```bash
VISIBILIDAD_933=oculta CUADROS=15 FIJO=1 MODO=si node docs/campamentos/933/sondas/pasos.mjs valle
VISIBILIDAD_933=vuelve CUADROS=15 FIJO=1 MODO=si node docs/campamentos/933/sondas/pasos.mjs valle
```

Se simula el cambio en la primera cesión de `scheduler.yield`. Tras el dibujo de presentación, con la pestaña oculta hubo 0 entregas automáticas en 15 avances. Al empezar con la pestaña oculta y volver mientras se armaba, hubo 15 en 15. Las dos corridas comprueban además una vuelta y una salida una vez montado el paisaje. La prueba usa el reloj de cine y un contexto de conteo. No mide batería ni reproduce la suspensión del sistema operativo.

## Peso de las dos intervenciones juntas

Cotejo con `3465d8c8`, una vez integrado el lote A, usando Node 22.24.0, `node compilar.mjs --app` desde `valle3d` y `node tests/la_malla.mjs` desde la raíz. Bytes comprimidos según el criterio de esa prueba, incluido el binario en Reino y Remiendo. La diferencia de la cuarta columna se calcula en el mismo mapa. El margen de la última se calcula sobre el exceso respecto al Valle de la misma versión, con 1024 bytes por KB.

| Mapa | Referencia | Con las dos intervenciones | Aumento | Diferencia con el Valle | Margen hasta el tope |
|---|---:|---:|---:|---:|---:|
| Valle | 860 406 | 860 689 | 283 | 0 | Base |
| Reino | 1 023 658 | 1 024 071 | 413 | 163 382 | 8 650 |
| Remiendo | 982 773 | 983 200 | 427 | 122 511 | 369 |
| Tortuga | 973 034 | 973 513 | 479 | 112 824 | 10 056 |

En el primer cotejo con `b74d8ba6`, antes de actualizar la base, el margen de Remiendo era de 357 bytes. Al reconstruir desde cero, importa la versión del compilador y de Node. Con Node 24.22.3 la primera pieza de `reino.bin` salió con 10 556 triángulos, 16 menos que el original. En esa misma versión los datos de entrada de los tres moldes coincidían entre el código anterior y el candidato. Se reconstruyó en limpio con la rama 22 de Node que usa el flujo de GitHub. Ambos binarios coincidieron byte por byte con los originales, incluida la pieza de 10 572 triángulos. Se regeneraron las huellas de `cocidos.json`. No se editó ningún archivo generado a mano.

Los márgenes anteriores sirven para decidir sobre el ensayo. Al cambiar el conjunto de intervenciones o la base hay que volver a compilarlas y medirlas.

## Qué mide la 895 de ida y vuelta

Se usó el generador de [la investigación de rendimiento](https://github.com/Daf3r/dca-bitcoin/blob/43aed45281941893e205cd636e2bf258e57656d0/docs/campamentos/895-cuadro-a-cuadro.md). La referencia y el candidato se generaron sobre `3465d8c8`. Se cotejaron los 794 archivos de la copia de referencia con los objetos de Git.

El HTML de prueba, con SHA-256 `24082bfc596f617c05c6358776818e8376c13c46922797afd86d9d15db09fd4a`, reúne los cuatro mapas. Por cada uno abre dos veces A, dos veces B3 y dos veces B4. La segunda mitad invierte el orden de la primera. El reloj del ensayo corto comprende el montaje y ocho segundos visibles, divididos en tres tramos. El reloj de 90 segundos sigue disponible por separado.

En una prueba automática sin red con reloj y temporizador gráfico simulados se abrieron y cerraron 24 contextos. Quedaron cero lienzos. Las 696 consultas se cerraron sin solaparse. El texto guardado y el abreviado contienen las 24 aperturas y se comprobó que el selector cabe a 390 px. Este control comprueba el recorrido del instrumento. Sus duraciones son artificiales.

Para decidir hay que cotejar por mapa y por dirección la espera para ver la escena, la mayor pausa con la foto puesta, la primera entrega, el peor intervalo del primer segundo, el número de intervalos por encima de 10 y 16 ms y el exceso acumulado sobre cada umbral. Si la intervención no mejora la experiencia en la máquina con tarjeta, se deja fuera. Tampoco se acepta si amplía la primera pausa. Hacer menos copias o recuperar antes el control de JavaScript son mecanismos posibles. La ganancia real sigue pendiente de esa comparación.


## Comprobaciones del repositorio

Con la compilación de ambas intervenciones sobre `3465d8c8` se ejecutó la selección habitual de `tests/cuentas_del_valle.mjs` por separado en cada mundo. La comprobación cuenta piezas y huesos, contrasta el movimiento al recorrer distintos momentos y exige respetar los topes del repositorio.

```bash
for m in valle reino remiendo tortuga; do
  MUNDO="$m" DICE=1 node tests/cuentas_del_valle.mjs || exit 1
done
```

| Mapa | Momentos | Cuadros | Máximo de piezas y huesos por cuadro | Comprobaciones de movimiento | Fallos de movimiento |
|---|---:|---:|---:|---:|---:|
| Valle | 7 | 131 | 1 752 | 307 | 0 |
| Reino | 8 | 144 | 2 580 | 484 | 0 |
| Remiendo | 8 | 147 | 2 303 | 398 | 0 |
| Tortuga | 8 | 146 | 2 031 | 368 | 0 |

Son 568 cuadros y 1 557 comprobaciones de movimiento. También coincidieron los 126 cuadros de la película en el Valle y los 149 del modo ambiental en Tortuga. La cuenta total es de 843 cuadros. Se usó la selección predeterminada de 31 momentos. Esta prueba comprueba el movimiento con el sustituto de WebGL del repositorio. La comparación de píxeles se hace aparte.

Varios intentos se detuvieron antes de abrir el libro ficticio con el equipo ocupado por las sesiones de televisión. Se preparó la caché de Python y se reservó capacidad de procesador durante el arranque repitiendo las ejecuciones afectadas. Las cuatro terminaron correctamente con la prueba y sus plazos originales. Los tiempos del equipo compartido no se usan para valorar el arranque.

## Repetir los ensayos

Se mantienen [las uniones](934/sondas/uniones.patch) y [la calle](935/sondas/calle.patch) en dos parches de laboratorio. La aplicación de la rama de referencia no los carga. Se comprobó que al aplicarlos se recuperan los siete archivos ensayados byte por byte y, al invertirlos en orden inverso, el árbol de fuentes original.

Se necesitan dos copias para comparar sin cambiar la de trabajo. Desde la raíz de esta rama, con Node 22 y dos nombres de directorio disponibles, se puede hacer lo siguiente.

```bash
base=3465d8c8d7ecb3c1738b8a74fcc8371d89dc77b1
origen="$PWD/docs/campamentos"
git worktree add --detach ../antes-935 "$base"
git worktree add --detach ../despues-935 "$base"
for ruta in ../antes-935 ../despues-935; do
  npm ci --prefix "$ruta/valle3d" || exit 1
done
npm ci --prefix ../despues-935/tests
for n in 932 933 934 935; do
  cp -R "$origen/$n" ../despues-935/docs/campamentos/
done
(
  cd ../despues-935 || exit 1
  git apply --check "$origen/934/sondas/uniones.patch" &&
    git apply "$origen/934/sondas/uniones.patch" || exit 1
  git apply --check "$origen/935/sondas/calle.patch" &&
    git apply "$origen/935/sondas/calle.patch" || exit 1
  export ANTES="$PWD/../antes-935"
  node docs/campamentos/934/sondas/uniones.mjs || exit 1
  node docs/campamentos/935/sondas/calle.mjs || exit 1
  (cd valle3d && node compilar.mjs --app) || exit 1
  node tests/la_malla.mjs
)
```

Para la [comparación de imágenes](932-antes-de-levantar-la-foto.md) se usa la copia `despues-935` con `ANTES` definido como arriba y `PAR=no,uniones,si`. Requiere el Chromium de Playwright. Para obtener el HTML de medición desde una copia de `codex/investigacion-rendimiento` en el mismo directorio padre, con sus dependencias, se ejecuta allí

```bash
ORIGEN_895=../antes-935 VILLA_895=../despues-935 MARCA_895=3465d8c8 \
  node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895.html
```

La copia de la referencia no incluye los cambios del ensayo. La variante B3 de este HTML usa el mismo motor que B4 con las pausas de la calle desactivadas. Por eso la medición separa el trabajo al abrir y la cifra de descarga corresponde al conjunto. Si se elige una variante por separado, hay que regenerar los archivos y medirla de nuevo en las condiciones de publicación.

## Qué decidió la prueba en la computadora de destino

Se recibieron las 24 aperturas de la 895 de ida y vuelta para la revisión indicada. Todas tenían el mismo nivel y resolución. Hubo lectura de GPU para todos los intervalos visibles. Los informes y los tiempos del equipo se conservan fuera del repositorio.

**B3 y B4 quedan fuera de la aplicación.** En Remiendo, B3 redujo los tirones de más de 16 ms en ambas mitades del recorrido, pero en Reino los aumentó en ambas. La reducción del trabajo de copia del [934](934-las-piezas-en-su-destino.md) es reproducible. La mejora de apertura para todos los mapas no se confirmó.

B4 aumentó el máximo intervalo del primer segundo visible respecto a A en siete de los ocho pares. En la segunda mitad, donde todos los mapas ya se habían abierto, mejoró la espera media bajo la foto y empeoraron ese máximo y el exceso acumulado sobre 16 ms. El cambio no cumple la condición de acortar la apertura sin perjudicar la entrega.

La primera ejecución de cada mapa tardó más en entregar el control que las cinco siguientes, independientemente de la variante inicial. La mayor parte de la diferencia se concentró en un intervalo oculto que incluía el reflejo y solicitudes de programa. La 895 mide el cuadro entero. La marca del reflejo indica que hubo una pasada por el lago y no localiza en ella todo el coste. Tampoco verifica que la caché estuviese vacía. La siguiente comparación debe separar esa primera apertura, indicar qué trabajo se hace por primera vez en cada pasada y repetir todos los candidatos después de una preparación común.
