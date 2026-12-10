# Campamento 71 · Pulido de las pestañas

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Antes de tocar estas piezas, lee también [«Pestañas»](14-pestanas.md), [«Un solo material»](64-un-solo-material.md), [«Diseño pro»](68-diseno-pro.md) y [«Los osos hacen de guía»](69-los-osos-pro.md) (su pase de rareza).

## El encargo (9 dic 2026)
Una pasada de diseño y experiencia de Fable, con libertad, sobre las cuatro pestañas: **Resumen, Gráficos, Historia y Movimientos**, en teléfono y en escritorio. Solo presentación: **sin servidor, sin base, sin reglas de dinero, sin módulos ni iconos nuevos, y sin tocar la escena** (montaña, valle, tele: 0 nodos y 0 animaciones nuevas). La entrada de «Qué hay de nuevo» es la `2026-12-zq`, en cuatro frases (con cinco no cabía entera en 360×640).

## Lo que se miró primero
Capturas reales de las cuatro pestañas **antes de cambiar nada**, con `mil` (mil compras, ventas y traslados), `anio`, `hoy`, `vacio`, la lectora, sin nodo, «todo junto» y efectos «ninguno» y «esenciales»; a 320, 390, 768, 1440 y 2560 px, claro y oscuro, de día y de noche, letra muy grande, alto contraste y acostado (844×390). De ahí salió esta lista, por orden de cuánto estorbaba:

| Dónde | Lo que se veía | Qué se hizo |
|---|---|---|
| Resumen, teléfono | En «Próxima etapa» el anillo ocupaba toda la altura de la tarjeta y el ritmo («a tu ritmo, hacia…») se partía en una columna estrecha a su lado | hecho |
| Resumen, teléfono | En «Constancia», con una racha larga, el anillo del año caía debajo de la cifra | hecho |
| Resumen | «Ganancia» era la única sin superficie entre tarjetas, con el total al final de la cuenta | hecho |
| Resumen, sin cartas | «Escribir una carta» salía entre el título y la explicación | hecho (hasta 1099 px) |
| Resumen, 1440 | La columna izquierda acababa unos 900 px más abajo que la derecha | hecho |
| Resumen, 768 | «Ganancia» sola en media fila, con un hueco al lado | hecho |
| Gráficos, teléfono | Con «Todo», «Escala logarítmica» ocupaba un renglón entre el rango y el dibujo (el «punto flojo» del 64) | hecho |
| Gráficos, teléfono y tablet | «Pulso de la red» (largo) iba antes que «Año por año» (lo tuyo) | hecho |
| Gráficos, 1100–1599 | La columna derecha (años + nodo) doblaba a la izquierda | hecho |
| Gráficos | «Tu mejor y tu peor precio» con un título más pequeño que el de las demás tarjetas | hecho |
| Movimientos, escritorio | Cada movimiento en dos pisos en una hoja de 1100 px: mucha altura y 8 filas a la vista | hecho |
| Movimientos | Con filtros, la cuenta y «Quitar filtros» en dos renglones | hecho |
| Historia | Nada que estorbe tras el 68 | no se tocó |

## Lo hecho
Un bloque nuevo al final de `styles.css` (**«Campamento 71 · pulido de las pestañas»**), un envoltorio en `index.html` y unas líneas en `pestanas.js` y `lista.js`.

### Resumen
- **«Próxima etapa»**: el anillo va junto a la cifra (ocupa las dos primeras filas de la rejilla) y el ritmo baja a su renglón, a todo el ancho de la tarjeta (`.tramo > .tr-anillo`, `.tramo > .tr-ritmo`). Nada cambia en el texto ni en el anillo.
- **«Constancia»**: la cabecera ya no se parte (`.const-cab { flex-wrap: nowrap }`); si la racha es larga, lo que se parte es su texto, y el anillo del año se queda al lado.
- **«Ganancia» es una tarjeta como las demás** (entra en «una sola tarjeta» y en la lista del material) y **el total va primero y en grande** (Fraunces, `order: -1` dentro de la lista: el documento no cambia, y un lector de pantalla sigue oyendo la cuenta y después el total); debajo, lo vendido y lo que aún se tiene, cada cifra en su renglón, con una raya fina. **Los tonos son los de siempre**: `.rep-ganancia` es el único sitio donde la regla de la ganancia neutra deja verde o rojo, y no se añadió ninguno. La lectora lee la voz del libro (no se tocó ningún texto).
- **Cartas sin ninguna** (hasta 1099 px): primero la explicación y después «Escribir una carta» (solo CSS: `display: contents` en la cabecera y `order`; con la primera carta, la cabecera vuelve a ser la de siempre).
- **Tablet (700–1099 px)**: «Dónde están tus sats» y «Ganancia» lado a lado y las cartas debajo, a lo ancho (solo `order`; solo cuando «Ganancia» se ve).
- **Escritorio por pestañas (≥ 1100 px)**: «Constancia» sube a la columna derecha, bajo «Dónde están tus sats» (`pestanas.js: colocarTarjetas`, `html[data-const-lado]`), y «Tus medallas» ocupa el ancho de la suya, en una fila.

### Gráficos
- **Nada entre el rango y el dibujo**: «Escala logarítmica» baja al pie del gráfico, en el renglón de «Leyenda y series», a la derecha (`index.html: .g-pie`, que envuelve la leyenda y el botón; `#g-log` sale de `.g-opciones`). Con la leyenda abierta, la leyenda ocupa todo el ancho y el botón se queda arriba a la derecha. El título de la leyenda mide lo que su texto (a todo el ancho quedaba debajo del botón y un toque en su centro caía en la escala; a 320 px quedan 6 px entre los dos). Con letra grande por debajo de 480 px, la escala baja a su propio renglón. El tabulador sigue lo que se ve: rango → Ampliar → dibujo → leyenda → escala.
- **«Año por año» va antes de «Pulso de la red»** en el teléfono y la tablet: lo tuyo primero, la red al final. El nodo sigue siendo lo último del documento.
- **Escritorio de 1100 a 1599 px**: «Año por año» baja a la columna de los gráficos, tras los reportes, y el nodo queda solo en la derecha, a la altura de las vistas (`html[data-red-lado] .col-lateral > .red { margin-top: 0 }`). **Solo si la tarjeta del nodo se ve**: sin `MEMPOOL_URL`, o sin conexión con el nodo, «Año por año» se queda a la derecha (si no, esa columna quedaría vacía); `colocarTarjetas` vuelve a mirar cuando la tarjeta aparece o se esconde (un `MutationObserver` sobre su `hidden`). Desde 1600 px, como antes: los años a la derecha y el nodo en la columna ancha.
- «Tu mejor y tu peor precio» lleva el título de las demás (Fraunces de 20 px).

### Movimientos
- **Escritorio por pestañas (≥ 1100 px): un renglón por movimiento** (fecha · sats · a qué precio · cómo va), de 48 px, con las mismas piezas y el mismo orden de lectura; solo cambia la rejilla de `.fila`. Y **el primer tramo trae 20** en vez de 8 (`lista.js: primerTramo`); «Ver 25 más» cuenta desde ahí. En el teléfono, la tablet y «todo junto», la bitácora de siempre, con 8.
- **Con filtros**, la cuenta («6 de 1,008 movimientos») y «Quitar filtros» van en un mismo renglón (`.l-ctl`: la columna de la cuenta es `fit-content(100% − 7.5rem)`, así una cuenta larga —la suma de una etiqueta— se parte ella y el enlace nunca se sale). Por debajo de 380 px, o con letra grande por debajo de 480, van uno debajo del otro, como antes.

### Historia
Se miró entera, dos veces (la segunda, a pedido del coordinador, antes de cerrar), y **no se tocó**: tras el 68 (el libro en cifras, el selector en una fila, los acordeones con su dato) es la pestaña mejor resuelta. Lo abierto en la segunda mirada, tira por tira: mil compras a 320 (oscuro), 390 (claro, con letra muy grande y con alto contraste), 768, 1440 y 2560 px (oscuro) y acostado; el libro vacío (el oso y «Tu historia empieza con tu primera compra») y una sola compra a 390; y la lectora a 390 en oscuro («La historia del libro», «Cómo llegó el libro hasta aquí»). No hay desbordes, nada pisa a nada y los títulos ya son los de «una sola tarjeta». Lo que se vio y se dejó, en «Lo que no entró».

### Cómo se mudan las tarjetas (`pestanas.js: colocarTarjetas`)
Igual que `colocarRed` y `colocarAnotar`: el nodo se mueve de verdad (así el tabulador y el lector de pantalla siguen lo que se ve) y deja un comentario como marca para volver a su sitio (`mudar`). Se decide con `matchMedia` (1100 y 1600 px) y solo por pestañas: en «todo junto» **nada se muda**. Al estrechar la ventana, cada tarjeta vuelve.

## Reglas que cambian (reabiertas aquí, con la libertad del encargo; el dueño las ve en el informe)
- **64 · «Ganancia no es una tarjeta»**: ahora lo es.
- **64 · 313, «la escala logarítmica baja a su renglón»** y su punto flojo (que quedó «para el dueño»): la escala va al pie del dibujo, también en escritorio.
- **69 · R4, «Pulso de la red bajo Año por año»**: de 1100 a 1599 px el nodo sigue en la columna derecha, pero solo; «Año por año» pasa a la izquierda.
- **04 · «arranca con 8 filas»**: en escritorio por pestañas arranca con 20.
- **El Resumen de escritorio**, que ponía «Tus medallas» y «Constancia» lado a lado en la columna ancha (`styles.css`, el bloque de las pestañas, desde 1100 px): «Constancia» pasa a la columna derecha y las medallas ocupan la fila.

## Lo que no entró y por qué
- **Los títulos de los acordeones de «Historia» en dos renglones en el teléfono**: es a propósito (título y dato), y apretarlos los corta con letra grande.
- **Los acordeones de «Historia» en escritorio, tres a la izquierda y uno a la derecha**: se vio (justo lo contrario de emparejar columnas) y se deja. Cerrados son cuatro renglones; abiertos, «Cómo llegaste hasta aquí» es con mucho el más largo y por eso tiene su columna: repartirlos dos y dos desequilibra en cuanto se abre uno.
- **«mar 2021» en dos renglones en la primera cifra de «Historia»** a 320 y a 768 px: la celda es estrecha y un mes largo («sept 2021») no cabe en uno ni bajando la letra sin romper la fila de cifras; con letra grande ya se parte a propósito.
- **«El dibujo de hoy» y «La película» lado a lado en escritorio**: toca la composición de los campamentos 23 y 29 y sus pruebas, por poca ganancia.
- **Un gráfico más alto en escritorio**: cambia el alto que miden varias pruebas y el observador que lo redibuja; el dibujo ya llena su columna.
- **Cabeceras de mes pegadas al desplazar la lista**: otra pieza pegada bajo la mini-cabecera, y el foco no debe quedar nunca debajo.
- **Una tarjeta para el gráfico del teléfono**: descartado ya («tarjetas para los gráficos»).
- **Una tarjeta fija arriba del Resumen** (69 · 75) y **un dibujo por fila de la lista** (69 · 13): ya decididos.
- **«Escribir una carta» después de la explicación también en escritorio**: allí la cabecera con el enlace a la derecha se lee bien.
- Nada del servidor hizo falta.

## Medidas (antes → después)
Con `mil` (mil compras, ventas y traslados), por pestañas, en Chromium, la base (`baa06bf`) contra este campamento en la misma máquina. Capturas en el scratchpad de la sesión (`c71/antes`, `c71/despues` y las tiras `c71/t/`).

**Composición**
- «Próxima etapa» en el teléfono: **312 → 264 px** a 390 y 365 → 301 a 320 (el ritmo ya no se parte en una columna estrecha). En tablet y escritorio, 228 → 240 (el ritmo en su renglón).
- Gráficos en el teléfono, de «Qué gráfico ver» al dibujo con «Todo»: **275 → 227 px** a 390 y 295 → 247 a 320; del rango al dibujo, **52 → 4 px**. Es la ganancia que el 64 medía sin la escala a la vista, ahora también con ella.
- El Resumen de escritorio (1440): la columna izquierda acababa a 1712 px y la derecha a 641; ahora **1544 y 1170**; la página, 2778 → 2610.
- Gráficos de escritorio (1440): izquierda 1142 y derecha 2217; ahora **1952 y 1389**; la página, 3284 → 3019. Desde 1600 px no cambia (2175 y 776: la composición del 69, con el nodo en la columna ancha).
- Movimientos de escritorio: **8 filas de 64 px → 20 filas de 48 px** de entrada (la página, 1904 → 2451: más lista a la vista, que es a lo que se viene).
- El Resumen entero en el teléfono casi no cambia: 3647 → 3670 a 390 («Ganancia» gana su tarjeta y su total grande; «Próxima etapa» baja) y 3634 → 3604 a 320. En tablet, 3488 → 3589 (las cartas a lo ancho).
- Ningún desborde horizontal en ninguna medida ni captura.

**Rendimiento** (la escena no se tocó)
Todo medido el 9 dic 2026 en la misma máquina del sandbox (4 núcleos, ese día lenta), la base (`baa06bf`, que es `origin/main`) y este campamento, a solas.
- **Banco de la escena** (`tests/banco_rendimiento.mjs`): **en verde**, dentro de los topes. Las 189 filas de lo duro (nodos de la escena, del valle y de los osos, y animaciones a la vista por capa) salen **iguales a la base**: día normal 832 / 207 / 30, Nochebuena 900, el pico del año (Nochebuena con cohetes) 941, la tele en la cena de Nochebuena 1017. Una sola fila baila, y baila igual en la base: «la noche del millón» cuenta 22 o 23 animaciones según el instante de la fiesta (repetida tres veces en cada árbol: 23, 23, 23 en la base y 22, 23, 23 aquí).
- **Lo blando** (crear la escena y fps con la CPU 4× más lenta; base → aquí, alternando): día normal 35.1 → 34.5 ms y 60 → 60 fps; noche normal 81.2 → 42.1 ms y 56.5 → 57.5; Nochebuena con cohetes 101.1 → 79 ms y 60 → 58.5; tarde de lluvia 44.9 → 35.1 ms y 51.1 → 60. Es ruido de la máquina: la escena no cambió.
- **Lighthouse móvil** (`tests/rendimiento_lighthouse.mjs`, tres veces cada árbol, alternando): la entrada 85, 89 y 87 en la base y 88, 92 y 87 aquí; **la app, mediana 67, 62 y 65 en la base y 65, 67 y 64 aquí** (las nueve corridas del A/B: 57–71 y 64–70; la corrida entera de las pruebas, hecha justo después del banco, dio aquí 65 · 55 · 63, mediana 63). Accesibilidad y buenas prácticas, 100 en los dos. **Los dos árboles quedan ese día por debajo del mínimo de 70** del CI (la comprobación sale en rojo aquí y en la base): es la máquina, no el cambio; no hay diferencia entre uno y otro. Queda para el CI, o para otra máquina, confirmar el 70.
- 0 nodos y 0 animaciones nuevas en la escena; 0 módulos, 0 iconos y 0 imágenes nuevas. `styles.css` crece con el bloque del campamento.

## Pruebas
`node tests/verificar_todo.mjs -j 3` entero sobre el código final (9 dic 2026), y repetido lo que tocó el último arreglo:
- `test_api`: **OK 1638**. `test_lib`: **OK 1598**. `test_aleatorio`: OK 9036. `test_push_real`: OK 19. ruff y mypy, limpios.
- `test_ui` completo, en seis partes: **OK 3277** (558 + 497 + 692 + 492 + 483 + 555). El bloque nuevo, «campamento 71: pulido de las pestañas», 42 comprobaciones. La parte 1 falló en la primera corrida entera, con razón: la entrada de `CAMBIOS` tenía cinco frases y no cabía en 360×640 («69·novedades»); se dejó en cuatro y la parte 1 se repitió entera, en verde.
- axe, claro y oscuro: **sin violaciones** en los 182 estados de cada tema (repetido después de acortar la entrada de novedades).
- Barrido normal (`rapido`, tres grupos) y por pestañas (`PESTANAS=1`, tres grupos): **todo en orden**.
- Banco: en verde. Lighthouse: **en rojo por el mínimo de 70 de la app, igual que la base ese día** (ver «Medidas»).
- Biome: 85 archivos, **0 avisos**. `tsc`: sin errores. `comprobar_recorte`: OK, 74 archivos.
- Lo que cazaron las pruebas por el camino: el desborde del renglón de los filtros (axe y «identidad»), el título de la leyenda bajo la escala a 320 px, la columna derecha vacía sin nodo y la tarjeta de novedades que no cabía. Las tres primeras tienen ya su comprobación en el bloque del 71; la cuarta la vigila el bloque del 69.

## Sin probar aquí
- **iPhone real y Safari**: todo se vio en Chromium. En especial: la escala logarítmica al pie del dibujo (una rejilla con dos piezas en la misma celda), «Escribir una carta» tras la explicación (`:has()` y `display: contents`; Safari los trae desde iOS 15.4), el total de «Ganancia» en Fraunces grande con cifras largas, el toque de la escala junto a «Leyenda y series» con el pulgar, y el renglón de la cuenta con «Quitar filtros» (una columna `fit-content()` con `calc()`).
- **Lo que se encontró por el camino** (y por qué importa mirar esos dos sitios): la primera versión del renglón de los filtros desbordaba la página con la suma de una etiqueta (lo cazó axe en «todo junto») y el título de la leyenda quedaba debajo de la escala a 320 px. Los dos tienen ya su prueba.
- La regresión visual cambia, a propósito, en el Resumen, en Gráficos y, en escritorio, en Movimientos.
