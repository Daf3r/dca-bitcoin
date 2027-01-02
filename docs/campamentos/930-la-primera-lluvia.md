# 930 · La primera lluvia

El objetivo es distinguir tres trabajos que pueden coincidir en el mismo cuadro. Un programa se enlaza, las formas se envían a la tarjeta y los personajes actualizan sus huesos. Una coincidencia temporal por sí sola no demuestra qué trabajo detuvo a la página.

## Guía de revisión de las partes B y C

La referencia común a los cinco mapas es `019ad21a`, tras el PR 305. El experimento inicial que se documenta más abajo es anterior. Esta rama guarda las pruebas y las propuestas en documentos. **Nada se activa en la aplicación.** Las pruebas de origen, proceso auxiliar y reloj posteriores tienen prioridad sobre las primeras comprobaciones de cantidades y de imagen.

| Parte | Decisión y resultado que se puede repetir | Falta para integrar |
|---|---|---|
| B, primeros intentos | El [tren por pasos](931-el-tren-por-pasos.md) y la [apertura detrás de la foto](932-antes-de-levantar-la-foto.md) no demuestran una mejora. Las [uniones](934-las-piezas-en-su-destino.md) y el [barrio por partes](935-la-calle-detras-de-la-foto.md) se probaron también en orden inverso. Tampoco pasan. | Se descartan esas variantes. La 895 anterior no confirmaba qué proceso resolvía el detalle. No se atribuye la causa de los tirones a una sola función. |
| B, trabajo repetido | La [reutilización de las ruedas](939-las-ruedas-que-ya-estaban-listas.md#cinco-mapas-el-mismo-reloj-y-las-mismas-respuestas) evita cuatro reconstrucciones por mapa y 51 152 520 bytes de búfer en la suma de cinco recorridos. No equivale a ese ahorro en memoria simultánea ni en la descarga. Se descarta B5 por una diferencia en imagen. | Probar únicamente B6 con la 895 que reconoce al ayudante. Revisar foto, primer segundo y excesos de 16 ms en ambos órdenes por mapa. |
| B, trabajo repartido | Los [talleres de la orilla](933-donde-se-arman-las-formas.md) se pueden separar del recinto sin reducir el trabajo total. | Antes de considerarlo hay que medir la espera de la descarga diferida y el pico al terminarla. |
| C, llegadas | La [primera lluvia](936-llegar-a-tiempo-con-la-lluvia.md) pasó de dos enlaces al entrar a cero y recuperó los dos al retirar la reserva. [Visitas, nieve y fiestas](937-lo-que-aparece-en-la-plaza.md) tienen costes y tiempos de entrada distintos. | Probar por separado la anticipación, el primer dibujo y los siguientes. Vigilar que el aviso de los adornos no cambie su entrada. No se modifican los efectos. |
| C, salida | El [cierre tras una visita](937-lo-que-aparece-en-la-plaza.md#al-apagar-tras-una-visita-a-la-orilla) pasó de dos escenas anteriores vivas a cero y volvió a dos. Se observa al desmontar y volver a montar, incluso sin cambiar de mapa. | Confirmar en la PC con los testigos de recolección. Al apagar en Islas queda un enlace propio del puerto. Se indica su ubicación sin modificar el mapa. |
| C, rótulos | En Remiendo, las [dos sujeciones del rótulo de tela](937-lo-que-aparece-en-la-plaza.md#c5--las-dos-cuerdas-de-un-rótulo-de-remiendo) comparten una forma y un material. Tras ocho cierres, el contador sumaba ocho geometrías. En la prueba C5 volvió a cero en cada cierre. En cinco mapas y dos revisiones coincidieron los 160 pares de reaperturas. | La emisión real de la app con reloj simulado confirmó las seis bajas al retirar el rótulo. Revisar el cierre por separado. No se atribuye una mejora de tiempo al cambio. |
| C, ritmo | El [control de cadencia](938-un-ritmo-que-divida-la-pantalla.md) conserva los 30 cuadros por segundo del perfil de teléfono. | Valorar la opción en pantalla rápida, en portada y durante el viaje de la cámara. La caída al deslizar en Brave sigue abierta. |

Para la primera decisión solo se necesita el archivo del tren. La [895 de la investigación](https://github.com/Daf3r/dca-bitcoin/blob/e68e44b7c019d89c1fd7ae8db3a84d07b6d3a404/docs/campamentos/895-cuadro-a-cuadro.md) mide la computadora del dueño. El orden de preparación y la cantidad de datos que se ahorran en el laboratorio no sustituyen esa medición. Los resultados privados de la PC se mantienen fuera de este repositorio.

## Ensayo de intervención y retirada

[Ensayo](930/sondas/ensayo.mjs) · [Medidas](930/sondas/mide.mjs) · [Resumen](930/sondas/resume.mjs)

La referencia es `b74d8ba6`, con la preparación de fondo que ya tenía el motor. Para repetir la referencia, usar una copia del lote A con las dependencias de `valle3d` y el ayudante de las formas. También se puede omitir `VILLA_930` para probar el código de la rama actual. Hace falta el Chromium de las pruebas.

```bash
export VILLA_930=../copia-lote-a
for mapa in valle reino remiendo tortuga
do
  node docs/campamentos/930/sondas/ensayo.mjs "$mapa" > "/tmp/930-$mapa.jsonl" || exit 1
done
CON_HILO_930=1 node docs/campamentos/930/sondas/resume.mjs /tmp/930-*.jsonl > /tmp/930.tsv
```

Misma portada, hora, datos ficticios y nivel de detalle que la 895, con ventana de 960 × 475 y el reloj controlado. Cada serie usa el mismo navegador y una página con escena y contexto nuevos por condición. Así se puede retirar una intervención de verdad. Dejar de llamar a una función en la misma escena mantendría los recursos en caché.

1. Control seco. Se deja correr el mismo tiempo sin cambiar el clima, para distinguir otros trabajos que se activan solos.
2. Entrada instantánea, como en la 895. Se observan 24 cuadros de 50 ms.
3. Entrada normal. El motor aplica `PASO` en `clima.js`. La lluvia y el gris tardan 5 s y el frente, 20 s. Se observan 410 cuadros de 50 ms.

En cada entrada se sigue la serie **A → B → C → A → D → A**. Antes del cambio pasan 260 pasos de 250 ms del reloj de la página y ocho de 50 ms. El motor limita el avance de la animación por paso. Estos 65,4 segundos del reloj de la página no representan 65,4 segundos de movimiento a velocidad real. Cero es el primer cuadro del cambio, 50 es el siguiente. La serie de transiciones sirve para localizar solicitudes, no para adjudicar tiempos de una tarjeta dedicada.

| Condición | Único cambio respecto de la anterior |
|---|---|
| A, referencia y retiradas | Sin intervención de la sonda. Sigue activa la preparación habitual del motor. |
| B respecto a A | Se solicita la variante del frente para el destino del lago. Se repone el destino de inmediato y se espera a que el programa esté listo sin adelantar el reloj de la escena. |
| C respecto a B | Se preparan también las formas y las fuentes de textura identificadas en A. Se usa un material neutro desechable para no adelantar los programas que se intenta observar. El enlace de ese material se cuenta aparte. |
| D respecto a C | Las goteras tienen sus atributos antes de que el motor prepare los programas ocultos. El resto de la preparación es igual. |

En C y D se usa el listado de recursos que A pidió en los primeros dos segundos observados, con los moldes del cambio de ropa de «Tú». Pueden entrar piezas ajenas a la lluvia. Se contrastan con el control seco. La lista, las rutas de los objetos y el material neutro son instrumentos de laboratorio. No entran en el motor ni se descargan en la app.

### Qué se cuenta

- Las entradas `P` son llamadas a `linkProgram`. Se identifica el destino activo, el objeto y el material cuando están disponibles. Un enlace solicitado no equivale al tiempo de compilarlo.
- `bufferData` cuenta las primeras reservas o cargas y el tamaño solicitado. No incluye `bufferSubData` ni suma toda la memoria gráfica. El registro separa la preparación, el lienzo, el reflejo y la sombra.
- `T` incluye las actualizaciones de texturas. Se identifica una textura de huesos comparando el origen enviado con los datos del esqueleto activo. «Fuente nueva» se refiere a la identidad del origen y puede solaparse con los huesos.
- `G` y `M` registran el primer envío efectivo de una geometría o de un material. Un recurso compartido se cuenta una sola vez. `relojDeCine` suprime el rasterizado en esta prueba. Se conservan los enlaces, las cargas y la selección de los envíos en WebGL 2. El aspecto se revisa aparte con el rasterizado activo.

### Por qué importa el orden

En `clima.js:169–180` el frente también se refleja en el lago. Preparar los programas de la pantalla no asegura la variante para ese destino. `detalles.js:54–62` crea la geometría de las goteras sin atributos. La primera llamada a `cuelga` crea `position` y `k`. Three r188 incluye la presencia de `position` en la clave del programa (`WebGLPrograms.js`, `hasPositionAttribute`). Preparar el objeto con la geometría vacía no cubre el dibujo posterior. El cambio de ropa tiene además su propio calendario en `vida.js` y `tu-comun.js`.

El arreglo que se evalúe durante el día tiene que distinguir los recursos de una sola vez de los que cambian en cada cuadro. Preparar una textura de huesos no evita su actualización al moverse el personaje.

## Primer plano del Valle

Referencia del laboratorio, sin tiempos de GPU. En el cambio brusco, los tres A coincidieron. «Paso 0» es el primer dibujo con el cambio aplicado. Los intervalos son del reloj de la sonda.

| En qué momento | Lienzo | Sombra | Reflejo |
|---|---|---|---|
| Instante 0, brusco | Goteras, un enlace. 24 cargas, 109 084 bytes | Una carga de 10 980 bytes | Sin enlace |
| 50 ms, brusco | Sin enlace | Sin enlace | Frente, un enlace |
| 50 ms, gradual | 9 cargas, 28 120 bytes | Sin carga | Frente, un enlace y 12 bytes |
| 100 ms, gradual | Goteras, un enlace y 7 200 bytes | Sin carga | Sin carga |
| 350 y 400 ms, gradual | 76 y 73 676 bytes | 10 980 bytes a los 400 ms | Sin carga |
| 450 ms, también en seco | Sin carga | Sin carga | 137 568 bytes del rincón de la laguna |
| 500 ms brusco o 900 ms gradual | 1 040 868 bytes | 160 068 bytes | Sin carga |

La entrada brusca conservó **516 envíos de textura en 24 cuadros** en las seis mediciones. Las 516 fuentes eran los datos de huesos en uso y ninguna fue nueva. Los primeros 24 cuadros del control seco dieron el mismo total. Contar una T junto al tirón no separaría la preparación de la lluvia del movimiento habitual.

| Cambio brusco | Programas enlazados al llover | Bytes adelantados | Bytes en los 24 cuadros |
|---|---:|---:|---:|
| A inicial | 2 | 0 | 1 458 568 |
| B, solo programa del espejo | 1 | 0 | 1 458 568 |
| C, también formas | 1 | 1 321 000 | 137 568 |
| A retirando la preparación | 2 | 0 | 1 458 568 |
| D, además preparar con los atributos definitivos | 0 | 1 321 000 | 137 568 |
| A final | 2 | 0 | 1 458 568 |

No se evita transferir los 1 321 000 bytes. En C y D se adelantan. La única carga restante también ocurrió en el control sin cambio de clima. El enlace del reflejo pasó al tramo de preparación en B, C y D. C y D también pagan un enlace para el material neutro de la prueba. En D, las goteras se prepararon con `position` y `k` desde el principio.

## Los cuatro mapas

Se completaron los 52 recorridos en Chromium 161.0.8219.4 con Three r188. Fueron trece por mapa, sin piezas previstas ausentes, pérdida de contexto ni error de WebGL. El archivo de resumen distingue las filas `ventana`, que se pueden sumar, de los detalles `P` y `G`. Hay un detalle por enlace y otro por primera geometría observada en el tramo, con su instante, pasada, ruta del objeto y material si se conocen. La ruta es un identificador de laboratorio. No se debe usar para localizar una pieza desde la app.

**Programas.** En las ocho series se repitió el mismo resultado. La referencia enlazó dos programas al empezar a llover. B y C enlazaron uno. Al volver a A reaparecieron los dos. D enlazó cero y al retirarlo volvieron los dos otra vez.

| Entrada | Primer enlace de A | Segundo enlace de A | Lo que quedó con B y C | Con D |
|---|---|---|---|---|
| De golpe | 0 ms, goteras en el lienzo | 50 ms, frente en el reflejo | 0 ms, goteras | Ninguno |
| Por pasos | 50 ms, frente en el reflejo | 100 ms, goteras en el lienzo | 100 ms, goteras | Ninguno |

Ninguno de esos dos enlaces se pidió en la sombra. Sí se subieron formas en esa pasada. Los milisegundos son posiciones del reloj simulado de la prueba. No indican cuánto cuesta compilar ni en qué fotograma exacto ocurre en una pantalla de 240 Hz.

**Formas.** Bytes pedidos mediante `bufferData` durante los primeros 1200 ms del cambio. Las tres columnas de las pasadas corresponden a A, sumadas solo en esa ventana. Los valores en D coinciden con la cantidad que se observó en el mismo tramo del control seco de cada mapa. En B siguió el total de A. En C ocurrió lo mismo que en D para las formas.

| Mapa y entrada | Lienzo | Sombra | Reflejo | Total A | Adelantado en C y D | Queda en D |
|---|---:|---:|---:|---:|---:|---:|
| Valle, de golpe | 1 149 952 | 171 048 | 137 568 | 1 458 568 | 1 321 000 | 137 568 |
| Valle, por pasos | 1 287 508 | 171 048 | 12 | 1 458 568 | 1 321 000 | 137 568 |
| Reino, de golpe | 3 186 136 | 169 704 | 0 | 3 355 840 | 3 355 840 | 0 |
| Reino, por pasos | 3 186 124 | 169 704 | 12 | 3 355 840 | 3 355 840 | 0 |
| Remiendo, de golpe | 1 875 600 | 195 972 | 0 | 2 071 572 | 1 552 656 | 518 916 |
| Remiendo, por pasos | 1 875 588 | 195 972 | 12 | 2 071 572 | 1 552 656 | 518 916 |
| Tortuga, de golpe | 1 347 554 | 211 944 | 0 | 1 559 498 | 1 556 420 | 3 078 |
| Tortuga, por pasos | 1 347 542 | 211 944 | 12 | 1 559 498 | 1 556 420 | 3 078 |

Un primer envío `G` puede quedar después de adelantar los datos. Por ejemplo, en el Reino con D, de golpe, se vieron once primeras geometrías en el lienzo y cero bytes nuevos. Las piezas que comparten atributos pueden estrenar otra geometría o un material sin volver a transferir el contenido completo.

**Texturas.** En la primera referencia brusca se midieron 516 actualizaciones en el Valle, 588 en el Reino, 588 en Remiendo y 516 en Tortuga. Las 2208 pertenecían a los esqueletos. Los controles secos y la entrada gradual dieron las mismas cantidades en los primeros 1200 ms, sin fuentes nuevas. En los 20,5 segundos de lluvia gradual sí hubo fuentes nuevas de esqueletos, cuatro, seis, cuatro y cuatro, respectivamente. Separar esas dos ventanas evita confundir la primera subida de una imagen con una renovación normal de la pose.

**Decisión.** Hay evidencia para preparar el programa del reflejo y dar a las goteras sus atributos antes de preparar el programa del lienzo. Para las formas interesa escalonar el trabajo y reutilizar sus atributos. El experimento con el material neutro determinó qué se puede adelantar, a costa de una pasada adicional. No es una implementación para la app. Tampoco conviene adelantar todos los recursos que un recorrido concreto encontró en dos segundos. El control seco demuestra que se incluirían tareas independientes.

Falta medir el beneficio temporal en una tarjeta real con la 895, incluida la preparación que ocurre antes de llover. Cero enlaces durante la entrada no significa cero tirones. Los resultados anteriores no justifican modificar la lluvia, la espuma, el reflejo ni los movimientos de los osos.

## Repetición del experimento inicial con respuestas del ayudante

Se volvió a usar `b74d8ba6` con los cuatro mapas de aquel momento. En esta segunda serie se exigió una página de origen local, un ayudante de tipo módulo por apertura, al menos una respuesta, terminación del ayudante y cero errores. Hubo 52 aperturas. El [resumen](930/sondas/resume.mjs) con `CON_HILO_930=1` rechaza los archivos que no demuestren ese recorrido.

| Mapa | Respuestas / solicitudes | Enlaces en los primeros 200 ms de cada entrada, A B C A D A | Actualizaciones de textura en esos 200 ms, suma de ambas series |
|---|---:|---|---:|
| Valle | 898 / 923 | 2, 1, 1, 2, 0, 2 | 1 032 |
| Reino | 921 / 945 | 2, 1, 1, 2, 0, 2 | 1 176 |
| Remiendo | 902 / 927 | 2, 1, 1, 2, 0, 2 | 1 176 |
| Tortuga | 802 / 823 | 2, 1, 1, 2, 0, 2 | 1 032 |

Las 4 416 actualizaciones fueron de huesos. No se vio una fuente de textura nueva en los primeros 200 ms. En las 48 llegadas de lluvia se conservaron los instantes, destinos y piezas de los enlaces de la primera serie. Al entrar de golpe, la referencia volvió a pedir el lienzo a los 0 ms y el reflejo a los 50 ms. En la llegada gradual fue primero el reflejo a los 50 ms y luego el lienzo a los 100 ms.

En cambio, la cantidad de bytes que se envía en esa ventana depende de qué respuestas hayan llegado ya. Por ejemplo, en los tres controles A del Valle, con la lluvia de golpe, se enviaron 120 064, 234 064 y 183 322 bytes. Usar la diferencia entre dos de esas ventanas para atribuir un ahorro a la precarga daría un resultado incluso sin cambiar nada. Por eso se separa el diagnóstico de programas de la [comparación con respuestas sincronizadas](936-llegar-a-tiempo-con-la-lluvia.md) de los cinco mapas.
