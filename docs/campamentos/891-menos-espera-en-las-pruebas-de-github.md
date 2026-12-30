# 891 · Menos espera en las pruebas de GitHub

## Qué se midió

| Ejecución | Trabajos en verde | Total con la cola | Trabajo más largo | Mayor de Expediciones | Suma del tiempo de las máquinas |
|---|---:|---:|---:|---:|---:|
| [Referencia](https://github.com/Daf3r/dca-bitcoin/actions/runs/52588611414) | 30/30 | 27 min 50 s | 17 min 39 s | 17 min 39 s | 324 min 08 s |
| [Expediciones en parejas](https://github.com/Daf3r/dca-bitcoin/actions/runs/52601856300) | 24/26 | 20 min 32 s | 19 min 03 s | 19 min 03 s | 257 min 23 s |
| [Aislar las largas](https://github.com/Daf3r/dca-bitcoin/actions/runs/52605910049) | 25/26 | 19 min 07 s | 16 min 38 s | 16 min 38 s | 249 min 39 s |
| [Más partes de Expediciones, cinco navegadores por máquina](https://github.com/Daf3r/dca-bitcoin/actions/runs/52611552231) | 24/26 | 15 min 28 s | 15 min 23 s | 15 min 23 s | 246 min 11 s |
| [Pruebas gráficas solas, tres navegadores por máquina](https://github.com/Daf3r/dca-bitcoin/actions/runs/52614988651) | 41/41 | 17 min 40 s | 12 min 17 s | 9 min 54 s | 277 min 31 s |

La última ejecución tardó **17 min 41 s** según GitHub. La tabla mide hasta el último trabajo terminado, un segundo antes del cierre. Incluye la espera desde la creación de la ejecución. El tiempo de cada trabajo abarca la descarga del código, la preparación, las pruebas y la subida de registros. Los tiempos de máquina se solapan. Su suma bajó en 46 min 37 s.

El primer ensayo juntó dos escenas que necesitaban la máquina entera. Fallaron los osos y la maqueta. En el segundo apareció un fallo de sonido del molino y dos partes tardaron más de 15 minutos. En el tercero, con cinco navegadores a la vez, falló la comprobación de una pulsación a los 250 ms y la prueba de luz no pudo abrir Pixi a tiempo. Los tres ensayos fallidos se conservan para explicar por qué se eligió el último reparto.

En la referencia, [Expediciones 3/12](https://github.com/Daf3r/dca-bitcoin/actions/runs/52588611414/job/162723934413) esperó 10 min 11 s y duró 17 min 39 s. En total, 27 min 50 s. El paso de pruebas ocupó 15 min 22 s de esos 17 min 39 s. Había 24 trabajos largos para 20 máquinas simultáneas y, además, seis trabajos cortos. Varios de los largos tenían que esperar a que acabara otro largo.

## Dónde se ganó tiempo

- **Navegador.** Un título había cambiado. El bloque de la tele de la sala, que duró 382 y 383 s en dos ejecuciones, entraba en el reparto con el peso de un bloque nuevo, 60 s. Se usa la parte estable del título. También se midieron los demás bloques sin peso y los que se apartaban más de 25 s. La referencia es la media de [main](https://github.com/Daf3r/dca-bitcoin/actions/runs/52527574587) y [la rama antes del reparto](https://github.com/Daf3r/dca-bitcoin/actions/runs/52588611414). Se asignan 15 partes a cinco máquinas. Cada máquina ejecuta tres partes a la vez. Cada parte abre un solo navegador.
- **Expediciones.** Van solas las pruebas de 110 segundos o más y los archivos que piden un motor con `--use-angle`, `--use-gl` o `motor=pixi`. También se dejan solas las que comprueban `data-tresd` sin usar el sustituto de `sin_tarjeta.mjs`. Se aprovecha la lectura que ya se hacía para buscar archivos sin registrar. Con el listado medido van solas 53 de las 253 órdenes. Las otras 200 pueden ir de tres en tres. Se reparten las 253 en 24 partes. Para asignar cada prueba a la máquina con menos trabajo pendiente, las que van en paralelo pesan la mitad de sus segundos en serie. Se empieza por las que van solas. Cada vez que un proceso acaba se toma la siguiente de la misma cola. Se conservan el archivo de registro por prueba, los parámetros y las variantes por mapa. Si una falla, se corren las demás y la parte falla al final. Sin `--ci` la parte se ejecuta en serie. Para registrar una prueba nueva basta la lista de siempre.
- **Preparación.** Solo Lighthouse necesita la ruta del Chrome completo. Los demás trabajos de navegador instalan el ejecutable sin interfaz de la misma versión de Playwright. Se mantiene la comprobación de las dependencias del sistema. Antes se preparaba Poppler en cada parte de Expediciones. Ahora se consulta la lista de esa parte y se instala solo en la que lleva `novena_diploma`. Si la prueba cambia de parte, la instalación la sigue.
- **Orden de salida.** Los trabajos de navegador, accesibilidad y rendimiento arrancan sin esperar. Las partes cortas de Expediciones se ponen en cola al terminar la revisión de JavaScript. La condición `!cancelled()` deja que se ejecuten aunque esa revisión falle. Cada parte tiene su copia y su propio registro. El criterio es aprovechar el límite observado de veinte máquinas simultáneas.
- **Aislamiento.** Al levantar dos libros a la vez, entre pedir un puerto libre y abrir Flask puede adelantarse otra prueba. Ahora `segunda_base.mjs` comprueba el identificador que devuelve `/healthz`, como ya hacía `test_ui`. En una prueba de control, antes se aceptó el primer 200 de otro libro y ahora se esperó al correcto.

Un ejemplo de las esperas que se pueden solapar es el bloque de la pulsación. En una ejecución local aislada pasó sus 24 comprobaciones en 53 s. Con `ESPERAS=1` registró 43 pausas fijas que suman 22,9 s. En cinco entradas en la app se invirtieron 31,5 s y el arranque del servidor llevó 3,7 s. Los tiempos se solapan porque las entradas incluyen pausas.

Los bloques de una misma parte del navegador ya comparten Chromium. El banco de la escena reutiliza también el servidor. Los contextos siguen separados para que no se hereden cookies, tema, datos ni permisos. Las expediciones abren libros de distintos tamaños, escriben en ellos, simulan distintos estados de red y a veces cambian cómo se abre WebGL. Compartir un único libro o un único navegador entre esos procesos los haría depender del orden.

Cuando una prueba espera a que termine una animación, otras pueden avanzar en la misma máquina. Se mantienen las comprobaciones de las fuentes, la espera de 1250 ms de `abrir`, la del fin de los envíos y los márgenes para medir las animaciones. Lighthouse y cada parte del banco corren solos en su máquina. El límite por expedición sigue en 15 minutos y el paso de GitHub conserva sus 21 minutos. No se cambiaron los mínimos de Lighthouse, los presupuestos de la escena ni la política ante un error.

## Cómo comprobar el reparto

Comparé las listas de los registros, con sus repeticiones, en las ejecuciones completas que pasaron. Comprobé también que se mantienen las condiciones de cada paso, las acciones y los topes del flujo. Estas son las mismas entradas de la referencia, antes de las pruebas nuevas de la revisión del libro.

| Grupo | Qué se cotejó |
|---|---|
| Navegador | 124 títulos distintos y el número de comprobaciones de cada bloque, 3888 en total |
| Expediciones | 253 órdenes con sus parámetros de mapa, parte y escenario |
| Cálculos | Las 81 órdenes, incluidas las de los animales |
| Banco de la escena | Los 194 casos por nombre y parte |
| Accesibilidad | Mismo código de axe, 112 + 74 estados en claro y otros tantos en oscuro, 372 en total |
| API, push y reglas aleatorias | 2850, 19 y 23 024 comprobaciones, respectivamente |
| Lighthouse | Misma comprobación de entrada y tres cargas de la app con los mismos umbrales |

En la comparación inicial se conservaron los bloques de `test_ui`, las listas de pruebas repartidas y de cálculos y las pruebas de rendimiento y accesibilidad. Las comprobaciones añadidas después se detallan abajo. En un ensayo aparte se simuló un error en la segunda orden de cada parte y en la primera cuando era la única. Cada parte terminó las demás y devolvió el error.

El flujo mantiene la comparación visual para los PR y el guardado de la referencia para los cambios en `main`. Un lanzamiento manual permite comparar el resto y carece de esas dos operaciones de imagen.

Con las dependencias de pruebas instaladas, desde la raíz se puede consultar el reparto y las órdenes de una parte sin abrir Chromium. Los minutos que muestra `reparto` son la suma en serie.

```sh
PARTE=reparto/15 node tests/test_ui.mjs
node tests/expediciones.mjs reparto/24
node tests/expediciones.mjs 3/24 --lista
```

Para reproducir el primer trabajo de cada grupo, ejecutar cada orden por separado en una máquina libre.

```sh
UI_PARTES=15 node tests/verificar_todo.mjs ui:1/15 ui:2/15 ui:3/15
node tests/expediciones.mjs 1/24 --ci
```

Los tiempos dependen de las máquinas y del servidor de paquetes. En la máquina local sin tarjeta física, las esperas de los osos, la luz y la maqueta se agotaron también en la referencia. El arranque 3D pasó una vez en la referencia y aquí alcanzó el límite al esperar el lienzo. Las cuatro pruebas pasaron en la corrida final de GitHub, sin tocar los plazos. La mediana de la app en Lighthouse fue de 82 puntos en la referencia de GitHub y 90 en la última corrida.

## Una escena vacía cabía bajo cualquier tope

En la pasada local de los 194 casos, «tele tarde, ánimo abrigo» y «tele Día del Niño, la piñata» terminaron con tres nodos de escena, cero de valle y cero de osos. El banco daba por buenos los dos resultados. El navegador ya había dejado de pedir archivos, pero el dibujo todavía no estaba montado.

Se mantienen los cuatro segundos de asentamiento y todos los presupuestos. Al tomar la muestra, el banco busca la montaña con su grupo de osos. Si ya está, mide de inmediato. Si no llega en cuatro segundos, falla en vez de anotar ceros. La lectura también falla si no hay nodos de valle. Estos dos casos se pueden repetir sin recorrer el año entero.

```sh
SOLO='tele tarde, ánimo abrigo|tele Día del Niño, la piñata' node tests/banco_rendimiento.mjs
```

## Dos esperas por la misma tarjeta del mercado

El 30 de diciembre UTC, [Mercado y Tren de carga](https://github.com/Daf3r/dca-bitcoin/actions/runs/52667096020/job/162989581941) agotaron 12 y 45 segundos respectivamente a la espera de la tarjeta de sats por dólar. Los dos habían dejado en pausa la respuesta de la red para comprobar que el contenido no se mueve cuando llega.

El libro de prueba cierra el 12 de diciembre. En `segunda_base.mjs`, `new Date()` sigue el calendario del libro y `Date.now()` conserva los milisegundos reales para compararlos con el servidor. La tarjeta usaba estos últimos como fin de su ventana de 30 días. El día 29 todavía había 14 cierres válidos. El día 30 quedaron 13 y la tarjeta se ocultó, como corresponde cuando hay menos de 14.

`pintarSatsDolar` toma ahora el día UTC del mismo calendario que `serieSatsPorDolar`. Si el precio está desactualizado, el tramo sigue terminando en la fecha de la cotización, sin pasar del día actual. Con el reloj normal de la app ambas formas de obtener la fecha actual son equivalentes. En el escenario de prueba, Mercado comprueba también que el intervalo abarca los 30 días. Se mantienen la espera de la red, la comprobación de posición y el mínimo de 14 cierres.

## La película y el turno de la tele

[La película del ascenso](https://github.com/Daf3r/dca-bitcoin/actions/runs/52669536549/job/162997547611) abre Chromium sin parámetros de tarjeta y luego activa el 3D real. En serie tardaba 71 s. Al compartir máquina tardó 138 y 142 s en dos ejecuciones, y en la siguiente se agotaron los 90 s de espera del 3D. El reparto ahora reconoce también este caso. La prueba y su límite siguen intactos.

[La compra de noche](https://github.com/Daf3r/dca-bitcoin/actions/runs/52669536549/job/162997163209) falló a las 03:20:22 UTC. En ese minuto el letrero cambia de «Hoy valen» a «Compra +» en el segundo 20, aunque no se haya registrado nada. Si las lecturas caían a ambos lados del cambio, la prueba podía confundir un turno corriente con una fiesta. Si las dos leían «Compra +», podía pasar por alto una fiesta real.

En el tramo de la compra dejamos la fecha de la tele en el segundo uno del minuto. Primero exigimos que diga «Hoy valen». Después se hace la compra en la otra sesión y se comprueban el sueño y el texto con las mismas esperas. Los temporizadores siguen corriendo. Se devuelve la hora al reloj antes de comprobar el despertar a las cinco y el cambio del saldo.

## El mes se movía al recuperar la conexión

En [la primera pasada del PR](https://github.com/Daf3r/dca-bitcoin/actions/runs/52675130681/job/163015889077), «Mes» pasó de 378 a 376 px a 430 × 873. En «Todo junto», abre la tarjeta de la red antes de que lleguen sus datos, pon el foco en «Mes» y déjalo en medio de la pantalla. Desconecta la red hasta que quede el último dato y vuelve a conectarla.

El tren compensaba el movimiento midiendo el borde de la lista. La luna, que vuelve a pintarse después, medía el control con foco. Los bordes caían en fracciones de píxel distintas. Según el orden de pintura se alcanzaba a ver el salto antes de la segunda corrección.

Ahora los dos miden el control que se está usando. Sin foco en la lista, el tren conserva la referencia de la lista. `node tests/tren_de_carga.mjs` mide la posición al pintar la tarjeta y vuelve a comprobarla después. Se conservan el margen de un píxel, el foco, la zona táctil y la comprobación de la fila sin foco. La medición inmediata reprodujo los 376 px sin esperar a la luna.

## La primera nota del molino

La segunda corrida destapó un problema de la app. En [Expediciones 9/10](https://github.com/Daf3r/dca-bitcoin/actions/runs/52605910049/job/162783457768), el molino del Valle recibió «Do» con el altavoz encendido y quedó sin tono. Al abrir Web Audio, `sonido.activo()` ya era verdadero. Mientras se esperaba a `resume()` y a los módulos de ambiente, `instrumento()` devolvía el control sin haber tocado nada.

Para repetirlo en el navegador, abre **Recorrer el valle → Plaza → Juguetes → Molino**, con la red lenta, y toca el altavoz y una tecla seguidos. En la prueba de regresión se retiene la confirmación de Web Audio y se pulsa «La» antes de soltarla. Antes faltaba la frecuencia. Ahora se registra el tono de 440 Hz. Al apagar antes de que termine, el contexto se cierra y el altavoz sigue apagado. La comprobación original de «Do» a 261,63 Hz sigue siendo la primera, con las mismas esperas y sin carga previa de un contexto.

El recorrido trae el código de los instrumentos al entrar en el pueblo. La primera nota y el ambiente usan una sola orquesta y el mismo contexto de audio. Se mantienen el compresor, la entrada gradual del sonido, el silencio sin permiso o al ocultar la página y las reglas del calendario. Ni la portada ni el Modo ambiental necesitan descargar antes ese código.
