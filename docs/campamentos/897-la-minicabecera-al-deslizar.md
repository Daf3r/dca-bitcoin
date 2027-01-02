# 897 · Al deslizar la portada

Investigación en `decb32c2`. El primer tramo importante está donde el saldo sale por arriba. El navegador avisa a `app/static/minicab.js:10–13`. La cabecera pequeña entra con `data-minicab` en la raíz de la página y sale al volver. En una ventana de escritorio, `styles.css:3036–3043` cambia además `--pe-top`, una propiedad que se hereda. Cambiar una propiedad en la raíz puede obligar al navegador a recorrer gran parte de la página.

El resultado que se puede atribuir en este entorno es el trabajo de estilo observado en Chromium. **No pude comprobar** que ese coste explique por sí solo la caída de cuadros en la computadora del dueño. Un recuento de nodos no es un tiempo de composición. En esta prueba no hay una tarjeta dedicada.

## Cómo se aísla

[Recorrido](897/sondas/deslizar.mjs) · [Lectura de la traza](897/sondas/trazas.mjs)

Desde la raíz, con las dependencias de la app y las pruebas. Las pruebas levantan el servidor local con un año de datos ficticios. Los archivos de traza deben quedar fuera del repositorio.

```bash
export ZONA=arriba PASOS=24 NIVEL=3 CONTINUO=1 CALIENTA=1
CASOS=normal,sinviaje,normal,sinestilo,normal,sinfranja,normal,observadores,normal \
  TRAZAS=/tmp/897-general node docs/campamentos/897/sondas/deslizar.mjs valle
CASOS=normal,sinmini,normal \
  TRAZAS=/tmp/897-cabecera node docs/campamentos/897/sondas/deslizar.mjs valle
CASOS=normal,local,normal,local,normal \
  TRAZAS=/tmp/897-herencia node docs/campamentos/897/sondas/deslizar.mjs valle
```

- El recorrido calienta la página y vuelve arriba entre variantes. Hace una ida y una vuelta por los mismos 24 puntos. La posición máxima es de 940 px en la ventana de 1920 × 1080. Se comprueba la posición efectiva, el nivel y el lienzo. No se mezcla con salir de la portada, donde el motor puede pausarse a propósito.
- `CONTINUO=1` conserva el estado de deslizamiento durante el gesto. Solo se retiene la devolución de `soltar` de `efectos.js` y se la ejecuta antes del siguiente tramo. En este equipo un paso puede durar más que la pausa de 200 ms de la app. Dejar que venza cada vez introduce decenas de cambios artificiales. Para medir ese caso por separado se omite la opción.
- En `DIBUJO=logico` se ejecuta el motor con el sustituto de WebGL de las pruebas. En `superficie` se crea el contexto y se mantienen la superficie y sus borrados, sin rasterizar las mallas del valle. En `completo` se dibuja también la geometría. No se infieren tiempos de una PC de juego de ninguna de esas ejecuciones.
- La traza CDP marca los dos extremos del gesto. Se registra la cantidad de nodos recalculados en cada actualización de estilo, eventos de disposición, repintado, capas, rasterizado y composición, cambios de ancho y alto, avisos de visibilidad y tamaño y cuadros de la cámara principal. El JSON comprimido guarda solo una selección de intervalos con tiempos relativos e hilos renumerados, sin URL, imágenes ni valores de la interfaz.

## Qué separa cada variante

| Variante | Intervención solo en el navegador de prueba | Límite de la conclusión |
|---|---|---|
| `sinviaje` | Detiene el cambio de vista que pide la página. | Modifica el movimiento. Sirve para identificar trabajo de la cámara. |
| `sinestilo` y `sinfranja` | Retiran la marca de la franja o su oyente. | No equivalen a un ajuste aceptable si eliminan el viaje. |
| `observadores` | No entrega los avisos de tamaño y visibilidad a sus manejadores. | Al salir de la portada también impediría la pausa correcta. |
| `sinmini` | Solo retiene los avisos del módulo de la minicabecera. | Desaparece la cabecera. Se usa como diagnóstico. |
| `local` | Conserva los avisos y la cabecera. Impide cambiar la herencia de `--pe-top` en la portada de escritorio con menú inferior. | Se comprueban el espacio de anclaje y las posiciones de barra y pestañas en ambos estados. La regla no se ensaya en la tele ni en vistas sin pestañas. |

Los consumidores de la variable están en `styles.css:3138–3139,3197`. En escritorio con el menú inferior otras reglas fijan ya las posiciones y el espacio de anclaje (`styles.css:14002` en adelante). Los números de línea del JavaScript servido se pueden desplazar al quitar los comentarios. Para localizar al observador se conserva el nombre del módulo.

## Primer aislamiento

Con el motor lógico, sin dejar la portada y en una misma pestaña del Valle, se midieron **5 760 → 1 767 → 5 756** nodos recalculados al retirar y devolver solo los avisos de `minicab.js`. En los tres casos se hicieron 26 dibujos principales, 24 cambios de posición, cero escrituras de tamaño del lienzo y cero avisos de `ResizeObserver`. El total de entradas de visibilidad fue 10 → 8 → 10. Los dos cambios de la minicabecera explican casi cuatro mil recálculos en esta página.

El control anterior retiraba todos los observadores y pasaba de 5 762 a 1 717 y de vuelta a 5 746. Aislar el módulo explica casi toda esa diferencia sin culpar a todos los observadores. Quitar una cabecera funcional no sería un arreglo admisible. La prueba útil es conservar la cabecera y cambiar solo la propagación de la variable.

## Retirar la herencia y devolverla

Chromium 161.0.8219.4 en Linux, motor lógico, nivel 3 fijo. Secuencia en la misma página. «Estilo» acumula los nodos afectados, una vez por cada recálculo. Una misma tarjeta puede contar varias veces. «Disposición» y «Pintura» cuentan eventos del navegador.

| Paso | Regla | Estilo | Disposición | Pintura | RasterTask | Dibujos principales | Cambios de minicabecera | Cambios de lienzo |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| A | Original | 5 746 | 13 | 62 | 72 | 26 | 2 | 0 |
| B | Local | 1 806 | 12 | 61 | 66 | 26 | 2 | 0 |
| A | Original | 5 778 | 14 | 63 | 74 | 26 | 2 | 0 |
| B | Local | 1 820 | 11 | 56 | 61 | 26 | 2 | 0 |
| A | Original | 5 774 | 14 | 61 | 72 | 26 | 2 | 0 |

El primer B queda un 68,7 % por debajo de la media de los dos A que lo rodean. En los cinco tramos hubo 24 cambios de posición, diez avisos de visibilidad entregados y cero de tamaño. Se conservaron el desplazamiento y los dos cambios de cabecera. El segundo B tuvo una llamada adicional a pausa, por lo que se conserva como repetición con esa salvedad. La atribución principal se hace con los tres primeros pasos.

Se comprobaron los estilos calculados tanto con la cabecera como sin ella. En la regla original `--pe-top` pasa de 8 px a `calc(49px + 0px)`. En la prueba se queda en 8 px. En ambas, el margen superior del desplazamiento es 72 px, la barra está a 982 px y las pestañas a 0 px. El cambio en la raíz se propagaba incluso donde las reglas de escritorio ya fijaban los tres valores efectivos.

No se puede traducir el porcentaje a cuadros por segundo. El número de capas con contenido varió de 14 a 17 y los triángulos acumulados del motor variaron entre pasadas. La reducción de recálculos tiene una intervención y dos retiradas, pero esos dibujos no sirven para atribuirle una ganancia de GPU.

### Cómo contrastarlo en una pantalla rápida

1. Abrir la portada con datos de prueba. Mantener la ventana por encima de 1 100 × 560, el menú inferior, la misma calidad y hora. Desactivar en la grabación de rendimiento las capturas de pantalla para no guardar el libro.
2. En «Rendimiento» grabar la ida y vuelta que cruza la minicabecera. Contar cuadros tardíos y mirar en el hilo principal «Recalcular estilo» y «Disposición». En el compositor revisar los cuadros parcialmente presentados. Anotar resolución, escala y nivel.
3. En «Elementos» buscar la regla de escritorio `html[data-minicab]` que cambia `--pe-top`. Desmarcar temporalmente esa única propiedad. Repetir el gesto y volver a marcarla para una tercera grabación. La observación de visibilidad, el viaje y la minicabecera siguen funcionando.
4. Solo se atribuirían los tirones a la regla si bajan al retirarla y regresan al devolverla, sin cambio de calidad, tamaño ni viaje. Verificar enlaces internos, foco de teclado, zoom, la frontera de escritorio y vuelta desde la tele antes de proponer el cambio de estilo. El ajuste del laboratorio se deshace al terminar y no hay cambios en el CSS de la app.

## Repetición en los cuatro mapas

Se repitió el viaje con la minicabecera activa y dos cambios de estado por recorrido. A conserva la regla original. B restringe el selector en memoria para que la propiedad heredada se mantenga constante en el escritorio con el menú inferior. A de vuelta restaura el selector inicial antes de repetir el gesto. Cada columna de tres valores sigue ese orden. La reducción compara B con la media de las dos A.

| Paisaje | Nodos recalculados A → B → A | Reducción | Disposición | Pintura | RasterTask | Commit |
|---|---:|---:|---:|---:|---:|---:|
| Valle | 5 747 → 1 784 → 5 780 | 69,0 % | 13 → 11 → 14 | 63 → 56 → 62 | 73 → 57 → 73 | 50 → 51 → 50 |
| Reino | 5 755 → 1 832 → 5 772 | 68,2 % | 13 → 12 → 13 | 60 → 60 → 62 | 79 → 65 → 80 | 51 → 50 → 50 |
| Remiendo | 5 744 → 1 841 → 5 776 | 68,0 % | 13 → 13 → 13 | 62 → 57 → 64 | 67 → 56 → 71 | 51 → 50 → 50 |
| Tortuga | 5 782 → 1 824 → 5 760 | 68,4 % | 13 → 11 → 13 | 63 → 58 → 61 | 78 → 62 → 78 | 51 → 50 → 50 |

En las doce trazas hubo 24 pasos, 26 dibujos principales, 17 capas con contenido al inicio del gesto y diez avisos de visibilidad solicitados y entregados. No se redimensionó el lienzo de 1056 × 594 ni aparecieron avisos de tamaño. Se mantuvieron el relleno superior para desplazarse (72 px) y las posiciones de barra y pestañas (982 y 0 px). Dos controles, el inicial del Reino y el final de Remiendo, llamaron una vez al método que reevalúa la pausa. Esa versión del contador no distinguía entre activarla y quitarla. No se perdió un dibujo ni se marcó la escena como oculta. En Valle y Tortuga no hubo esas llamadas y el efecto se repitió.

La caída en los recálculos aparece en los cuatro mapas. La cantidad de eventos de composición varía poco y los eventos de rasterizado no miden cuántos píxeles pintó la GPU. En particular, el recorte de `Paint` puede representar una superficie sin límites. Se excluye de toda cuenta de píxeles. El navegador intervino el gesto en una ventana de escritorio con menú inferior. Las reglas de teléfono, tele o menús distintos quedan fuera de esa conclusión.

### Reproducir y comprobar cada traza

```bash
sitio=$(mktemp -d)
for m in valle reino remiendo tortuga; do
  ZONA=arriba PASOS=24 NIVEL=3 CONTINUO=1 CALIENTA=1 DIBUJO=logico \
    CASOS=normal,local,normal TRAZAS="$sitio/$m" \
    node docs/campamentos/897/sondas/deslizar.mjs "$m" > "$sitio/$m.jsonl" || exit 1
  node docs/campamentos/897/sondas/comparar.mjs "$sitio/$m.jsonl" "$sitio/$m" || exit 1
done
```

[El cotejo](897/sondas/comparar.mjs) vuelve a leer cada archivo comprimido, cuenta los eventos y revisa las posiciones, las dimensiones y las dos transiciones de la cabecera. Las doce trazas anteriores conservan la suma de nodos por recorrido en el JSONL. La versión actual añade el número de nodos de cada evento de estilo en la traza y separa las peticiones de detener la escena. Un intento con superficie WebGL no llegó a abrir el paisaje en 360 segundos con varias sesiones simultáneas. No se contó como un gesto ni como una medida de tiempo de arranque.


### Dónde cambia la regla

El escritorio con menú inferior fija el espacio superior y las posiciones en `app/static/styles.css:14002–14022`. La propiedad que se hereda solo se usa en `3138–3139` y `3197`. En `3039` la regla corresponde a escritorio. En `3042` ya hay una condición distinta para teléfono. Se cotejaron `styles.css`, `efectos.js` y `minicab.js` entre `decb32c2` y `3465d8c8` sin diferencias.

[La prueba de los bordes](897/sondas/bordes.mjs) usa toda la hoja de estilos, una estructura HTML mínima y datos ficticios. Se ejecuta con `node docs/campamentos/897/sondas/bordes.mjs` desde la raíz. Solo se interviene en una ventana de al menos 1100 × 560. En ese ámbito el selector de la prueba es `html[data-minicab]:is([data-tv],:not([data-pestanas]))`. Se conservan las reglas para la tele y las pantallas sin menú. El alcance del cambio propuesto debe seguir condicionado también por la altura.

En Chromium 161.0.8219.4 se compararon 13 tamaños de 320 a 1920 px, incluidos 1099, 1100 y 1101 de ancho y 559 y 560 de alto. Se cruzaron tres tamaños de letra con la presencia del menú, la tele y la cabecera. Las 312 combinaciones conservaron las medidas de los elementos, los márgenes de desplazamiento, el destino de foco y la posición al volver al CSS original. La variable cambió en los 15 casos previstos. En las cinco ventanas de escritorio se comprobó también el salto con Tab antes, durante y después, con la letra más grande.

El control negativo extendió por error deliberado el ajuste a la tele. La prueba detectó los 15 cambios de valores efectivos de la regla. Esto verifica que las comparaciones distinguen un ajuste con demasiado alcance. El HTML mínimo no reproduce el control remoto, el zoom real del navegador, el teclado de iOS ni un viaje de cámara. Esos comportamientos se deben comprobar en la app antes de integrar una propuesta.

## Control en los cinco mapas después del 305

**La caída a 104 en Brave sigue abierta.** Usé los estáticos y el servidor de prueba de `019ad21a14c427f992eae69061692918d4c7f101`. En el escritorio de este ensayo, la propiedad `--pe-top` se mantiene en 8 px al cruzar la minicabecera. El selector de `app/static/styles.css:3038–3041` conserva los casos especiales de la tele, el menú de arriba y las ventanas anchas de poca altura. La intervención de la tabla siguiente vuelve a introducir la herencia anterior en la hoja que tiene abierta el navegador. La última columna de cuentas corresponde a recuperar el selector del 305 dentro de la misma página. No se escribió CSS en la aplicación.

El servidor se inició con datos del escenario ficticio `anio`. En el laboratorio compartido se amplió únicamente la espera inicial de disponibilidad del servidor antes de abrir la página. El recorrido medido conservó los mismos 24 pasos. Se mantuvieron las dos transiciones de minicabecera, el nivel 3, el lienzo de 1 056 × 594 en una ventana de 1 920 × 1 080 y los 26 dibujos lógicos. Los tres valores efectivos que usan la propiedad conservaron 72, 982 y 0 px tanto con la minicabecera como sin ella. Las 15 trazas tuvieron 17 capas que dibujaban, sin redimensionar ni detener el lienzo.

| Mapa | Nodos con la regla actual | Con herencia anterior | Al volver a la actual | Reducción frente a la anterior |
|---|---:|---:|---:|---:|
| Valle | 1 860 | 5 697 | 1 835 | 67,6 % |
| Reino | 1 863 | 5 740 | 1 855 | 67,6 % |
| Remiendo | 1 844 | 5 733 | 1 851 | 67,8 % |
| Tortuga | 1 843 | 5 711 | 1 815 | 68,0 % |
| Islas | 1 851 | 5 715 | 1 825 | 67,8 % |

La reducción es uno menos el promedio de los extremos dividido por la cuenta central. Las capas siguieron siendo 17 incluso en el paso con más recálculos. El marcador del navegador contó entre 49 y 52 eventos `Commit`, sin una separación constante a favor de los extremos. Hubo una consulta de pausa en la vuelta del Reino y ninguna detención. El control verifica qué regla causa esos recálculos. Para conocer el efecto sobre los cuadros visibles, hay que repetir en Brave con la GPU, el gesto físico y el compositor de ese equipo. El tiempo de este Chromium sin rasterizar el 3D no da esa respuesta.

### Repetición de la intervención inversa

```bash
export VILLA_897=../referencia-305
sitio=$(mktemp -d)
for m in valle reino remiendo tortuga islas; do
  ZONA=arriba PASOS=24 NIVEL=3 CONTINUO=1 CALIENTA=1 DIBUJO=logico \
    CASOS=normal,hereda,normal TRAZAS="$sitio/$m" \
    node docs/campamentos/897/sondas/deslizar.mjs "$m" > "$sitio/$m.jsonl" || exit 1
  node docs/campamentos/897/sondas/comparar.mjs "$sitio/$m.jsonl" "$sitio/$m" || exit 1
done
```

La carpeta de referencia debe contener la aplicación, el servidor de pruebas y sus dependencias. Para comparar la base antigua, quitar `VILLA_897` y usar `normal,local,normal` como arriba. El verificador comprueba la dirección de la herencia en las dos variantes y vuelve a contar los eventos del archivo de cada traza.

## Dos cifras distintas que conviene comparar por separado

En `019ad21a`, `app/static/medir.js:236–261,311–325` calcula la referencia de frecuencia durante la parte final de la cuenta atrás. `app/static/lib.js:2901–2924` toma la inversa de la **mediana** de los intervalos positivos entre peticiones de animación. El recorrido de siete segundos, en cambio, informa cuántos intervalos se completaron por unidad de tiempo, la inversa de la **media** según `lib.js:2932–2951`. El campo de montaña toma los intervalos que empezaron con la escena a la vista. El peor medio segundo es otra magnitud.

[El control numérico](897/sondas/ritmos.mjs) usa directamente esas funciones con intervalos fabricados. La serie uniforme tiene 100 intervalos de 4,2 ms. En la otra se sustituyen 14 por intervalos de 37,5 ms y dos por intervalos de 41,7 ms. Ambas superan el criterio de estabilidad del 80 % de la prueba.

| Ventana inicial y final | Referencia inicial, Hz | Media inicial, cuadros/s | Media final, cuadros/s | Cambio entre medias |
|---|---:|---:|---:|---:|
| Ambas uniformes | 238 | 238,1 | 238,1 | 0 |
| La misma serie irregular repetida | 238 | 104,0 | 104,0 | 0 |
| Uniforme y después irregular | 238 | 238,1 | 104,0 | −134,1 |
| Ambas uniformes otra vez | 238 | 238,1 | 238,1 | 0 |

Es un contraejemplo reproducible con `VILLA_897=../referencia-305 node docs/campamentos/897/sondas/ritmos.mjs`. Las filas centrales darían la misma pareja de números si se leyera solo la referencia inicial y la media final. Una tiene una caída real de la media y la otra no. Los intervalos se eligieron para mostrar esa ambigüedad. No proceden de una traza del propietario. Si las dos cifras originales venían de un mismo contador externo de cuadros, la diferencia de fórmulas de esta pantalla ni siquiera interviene.

Por eso hace falta medir el mismo indicador durante el reposo y al desplazar. También hay que separar la frecuencia de los avisos del navegador, los envíos efectivos de WebGL y la presentación por el compositor. Este control aritmético no decide qué ocurrió en Brave.


## Contrastar dos medias con una captura de Brave

El [lector local](897/sondas/brave.mjs) permite buscar la diferencia en la propia computadora. Funciona sin instalación adicional en el navegador del dueño. Se puede generar en el directorio del proyecto.

```sh
p=docs/campamentos/897/sondas
node "$p/prueba-promedios.mjs"
node "$p/brave.mjs" > /tmp/Leer-897.html
```

1. En una copia con datos ficticios, abrir el recorrido de desplazamiento de `/medir`. Esperar a que esté listo el 3D. La página de la app puede guardar la medición en su propio servidor.
2. En Rendimiento, en una ventana aparte, dejar desactivadas las capturas, la limitación de procesador y la de red. Grabar desde antes de pulsar Empezar hasta que termine la vuelta. Una sola ejecución en el archivo. Guardar la traza localmente con los nombres de las funciones.
3. Abrir `Leer-897.html` y seleccionar el JSON o JSON comprimido con gzip. El límite de 240 MiB se comprueba también al descomprimir. El lector no abre conexiones. Para compartir algo, usar **Guardar resumen**. Conservar el archivo original en privado. Puede incluir direcciones, procesos, imágenes o datos ajenos al ensayo.
4. Repetir con la misma ventana, mapa, clima, zoom y ajustes. La grabación añade trabajo. Comparar pasadas hechas con la misma instrumentación.

[El cálculo](897/sondas/promedios.mjs) busca la entrada a `paso` de `medir.js` dentro de `FireAnimationFrame`. Exige un único hilo candidato, entre 9,75 y 11,25 s de registro útil y señales de desplazamiento en las dos mitades. Descarta desplazamientos durante el reposo. Para cada tramo pide al menos 20 intervalos y una cobertura temporal de al menos el 70 %. Si falta una señal, evita inventar el valor. Si faltan datos que validen el recorrido, rechaza el archivo.

| Ventana desde la primera llamada | Segundos |
|---|---:|
| Reposo | 1,50–2,95 |
| Recorrido | 3,05–9,95 |
| Bajada | 3,05–5,30 |
| Fondo | 5,35–7,65 |
| Vuelta | 7,70–9,95 |

Se comparan media con media e inversa de la mediana con inversa de la mediana. Los instantes son entradas en la función. Pueden diferir del tiempo que el navegador entrega al callback. Las duraciones de eventos anidados se unen dentro de cada categoría. Las categorías se pueden solapar. El tiempo de rasterización tampoco equivale a sumar el uso de todos los hilos. La pista `DrawFrame` solo se cuenta si aparece en un único hilo. Ni esa pista ni las llamadas garantizan presentación en pantalla.

Si solo se separan las dos formas de resumir el mismo tramo, revisar la etiqueta de la frecuencia. Si cae la media al bajar, buscar primero dónde se alargan los intervalos y qué trabajo coincide. Antes de atribuir la caída a un componente hay que quitar ese componente por separado y restituirlo en el mismo equipo. Siguen pendientes la traza física del caso y ese contraste en Brave.

## Cuántas llamadas recupera el lector en la aplicación

Se contrastó el lector de trazas con un segundo oyente en la página de prueba de `019ad21a` para cada uno de los cinco mapas. [El control](897/sondas/coteja-lector.mjs) comprueba que se pidió el paquete del mapa y que el 3D está activo, captura el recorrido de `/medir`, lee el GZIP en memoria y no guarda la traza. Usa la tarjeta simulada del repositorio, Chromium 161.0.8219.4, una vista de 1280 × 720 y escala 0,5. No se varió la espera normal del servidor de pruebas en estas cinco ejecuciones.

El segundo oyente se inscribe justo antes de `paso`. Anota dos tiempos por aviso. El primero es la marca del pulso que entrega `requestAnimationFrame` a todos los oyentes. El segundo es la lectura de `performance.now()` al entrar. La traza contiene la entrada posterior en `paso`. Se compara el número de intervalos por ventana, contando cada serie desde su primera muestra. La instrumentación añade una llamada y afecta al ritmo, por lo que aquí solo interesa cotejar el lector.

| Mapa | Llamadas de la traza / avisos contados | Reposo, traza / entrada del oyente / pulso | Desplazamiento, traza / entrada del oyente / pulso |
|---|---:|---:|---:|
| Valle | 380 / 380 | 72 / 72 / 73 | 229 / 229 / 228 |
| Reino | 390 / 390 | 69 / 69 / 70 | 229 / 229 / 229 |
| Remiendo | 374 / 374 | 87 / 87 / 86 | 192 / 192 / 191 |
| Tortuga | 377 / 377 | 75 / 75 / 77 | 219 / 219 / 219 |
| Islas | 405 / 405 | 66 / 66 / 67 | 249 / 249 / 248 |

El lector encontró las **1 926 llamadas**. En las 25 ventanas, incluidas bajada, fondo y vuelta, el número de intervalos coincidió con el testigo que lee el reloj al entrar. Al contar por la marca del pulso la discrepancia máxima fue de tres intervalos, en el fondo del Reino. El cambio de ventana basta para que no se deban exigir dos medias idénticas construidas con relojes distintos. Estas cuentas validan el método de lectura. El mecanismo que produjo la caída a 104 cuadros/s en el equipo del dueño **sigue sin comprobarse**.

```sh
p=docs/campamentos/897/sondas
for mapa in valle reino remiendo tortuga islas; do
  VILLA_897="$ANTES" node "$p/coteja-lector.mjs" "$mapa" || exit 1
done
```

`ANTES` es la raíz de la referencia del 305 con paquetes compilados y dependencias de prueba. El script usa datos ficticios del servidor local y comprueba que no se hicieron peticiones externas desde la página. El lector de Brave trabaja en el navegador del dueño. No hace falta publicar una grabación para comunicar su resumen.
