# Campamento 69 · Los osos hacen que la app se sienta pro

Encargo del dueño (3 dic 2026): aprobó toda la lista de 74 ideas y pidió que la app se vea pro, moderna y creativa, con los osos polares
como hilo. Libertad para ordenar, rehacer, descartar lo que no funcione al verlo y reabrir reglas con su motivo. Rama `claude/diseno-69`
(desde `main` con el 68 ya mezclado). **Este documento es el registro vivo**: la tabla se pone al día en el mismo commit que cada idea.

## Registro de las 74 ideas
Estados: **pendiente** · **hecho** · **ya existía** (se dice dónde y, si se pulió, qué) · **descartado** (con su motivo).
⭐ = las que más se notan (van primero).

### A · Osos en la interfaz
| # | Idea | Estado | Nota |
|---|---|---|---|
| 1⭐ | El farol del dock es un osito con linterna que camina a la pestaña | **hecho** | El farolero: un osito con su farol que **se asoma** por detrás del dock (cabeza y farol, 24 px, recortado en el canto) y va a la pestaña que tocas. Tras dos críticas: primero iba de pie en una loma (tapaba cifras), después de pie sin loma (seguía tapando lo que pasaba detrás); ahora solo pisa la franja del suelo del dock, que a esa altura ya es fondo liso. |
| 2⭐ | Al guardar, el oso sella el libro con su huella (lacre) | **hecho** | El aviso de lo recién anotado llega con el oso del libro y su sello de lacre con la huella, que cae y se asienta (`avisar(…, { sello })`, `osito('sella')`). Solo lo nuevo; corregir o deshacer no lleva sello. Lacre granate (el de los sellos del 13B), no un rojo de aviso. En el teléfono, en la esquina junto a «Deshacer»; el aviso queda por encima del farolero. |
| 3 | El oso señala «Anotar» la primera vez | **hecho** | Con el libro sin compras, a quien anota el farolero lo espera junto a «Anotar» alzando el farol (`osito('invita')`, `pestanas.js: invitarAnotar`); a quien solo mira, no. Prueba a 320 px con «nada encima». |
| 4 | Cargas con un osito caminando | **hecho** | Mientras carga, el farolero del dock da pasitos en su sitio (`html[data-carga]`, solo «todos»); en escritorio, el mismo osito sobre «Cargando compras…», que aparece a los 0.45 s para no parpadear. |
| 5 | Jalar para actualizar: el oso tira de la cuerda de la campana | **descartado** | Pelea con el desplazamiento nativo (y con el rebote de iOS); los datos ya se refrescan solos al volver a la app. |
| 6 | Sin conexión: el oso con bufanda lo dice | **hecho** | «Reconectando… el libro sigue aquí.» con el osito arropado en su cobija y el farol apagado (`osito('cobija')`); el del dock se quita mientras tanto (`data-guia-fuera`): un solo guía a la vez. |
| 7 | Mes sin compras: el oso se asoma, sin presión | sin hacer | |
| 8 | Estados vacíos de cada pestaña con su pose | **ya existía** | La lista y «Tu historia» sin compras ya tienen su oso (campamento 26) y su texto amable; «Gráficos» enseña el precio. Repasado a 390 con admin y lectora: nada que añadir sin duplicar al guía. |
| 9 | El oso cuenta sats con piedritas al abrir Historia | sin hacer | |
| 10 | «Deshacer» tras guardar | ya existía | `hoja.js: conDeshacer` (8 s, anula con auditoría). |
| 11 | Teclado numérico propio para el monto | **descartado** | Mucho riesgo para la lógica del dinero del 24 y poca ganancia frente al teclado del sistema (que ya sale numérico). |
| 12 | La hoja de anotar con agarre, arrastrable para cerrar | sin hacer | |
| 13 | Un oso por tipo de movimiento en la lista | sin hacer | |
| 14 | Tu osito con lo ganado, visible en «Tu cuenta» | sin hacer | `lib.llevaTu` (48) ya dice qué lleva. |
| 15 | Los osos de la familia con nombre | sin hacer | Solo nombres que la familia ya ve en otra parte. |

### B · Escena y ambiente
| # | Idea | Estado | Nota |
|---|---|---|---|
| 16⭐ | Planetas de verdad (Júpiter, Saturno, Marte), quietos | **hecho** | Marte, Júpiter y Saturno **calculados** (`cielo.js: elongaciones`, con los elementos medios de las órbitas; oposiciones y conjunciones publicadas de 2025 a 2028 fijadas en `test_lib`, a menos de 1°): un punto quieto cada uno (no titilan), solo los que se ven esa noche y a su hora (`html[data-planetas]`); +1 nodo cada uno, tres como mucho; `COSTUMBRES.planetas`. |
| 17⭐ | El cielo gira despacio alrededor de la polar | **descartado** | Las figuras del cielo del 46 están colocadas sobre la silueta; al girar se esconderían tras la montaña y dejarían esquinas vacías. Visto bueno del coordinador. |
| 18 | Solsticios y equinoccios | sin hacer | |
| 19 | Luna de cosecha y luna azul en la línea de hoy | sin hacer | |
| 20 | Un trineo baja por la ladera al cruzar una etapa | sin hacer | |
| 21 | Témpanos pequeños en el lago de noche | sin hacer | |
| 22 | La cabaña del rellano enciende su luz con una compra nueva | sin hacer | Sin decir de quién (precedente: el farol del hito). |
| 23 | Fugaces con estela de color por temporada | sin hacer | |
| 24 | Reflejo de la montaña en el lago | sin hacer | |
| 25 | Humo de fogata más largo con frío | sin hacer | |
| 26 | El oso de nieve cambia de sombrero según la fecha | sin hacer | |
| 27 | Cuarto de luna con su sombra real | sin hacer | |

### C · Gestos y movimiento
| # | Idea | Estado | Nota |
|---|---|---|---|
| 28⭐ | La tarjeta se expande a pantalla completa (transición compartida) | **hecho** | «Ampliar» abre la tarjeta del gráfico a pantalla completa como una sola pieza (la transición del navegador: `html[data-amplia]` pasa el nombre de la tarjeta al diálogo) y vuelve igual, también con Escape; sin la API o con «ninguno», directo. |
| 29⭐ | Deslizar entre pestañas con el dedo | **hecho** | En el dock, con escuchas táctiles pasivas (el desplazamiento vertical sigue nativo): lo que hay a la vista acompaña al dedo con resistencia (`--arr`) y al soltar se cambia; nunca dos pestañas pintadas a la vez. No empieza en los bordes, sobre un campo, sobre una fila que ya se desliza ni sobre el gráfico (`pestanas.js`). |
| 30 | Filas de «Movimientos» con gesto de editar o anular | sin hacer | Solo para quien anota; con su botón equivalente. |
| 31 | El saldo cuenta hacia arriba al guardar | **ya existía** | El saldo ya rueda del valor de antes al nuevo al guardar (`odometro.js`). |
| 32 | Rebote suave al final de una lista | **descartado** | iOS ya rebota solo; imitarlo en JS cuesta fluidez al desplazar. |
| 33 | Foco con luz al pasar el dedo por las pestañas | sin hacer | |
| 34 | Respuesta al toque con una sola lógica | sin hacer | |
| 35 | Entrada distinta para cada pestaña | sin hacer | |

### D · Anotar
| # | Idea | Estado | Nota |
|---|---|---|---|
| 36⭐ | «Repetir la última compra» | **hecho** | `#h-repetir` en la hoja: «Repetir la última: $N ≈ M sats · etiquetas»: los dólares de tu última compra a sats de hoy, con sus etiquetas y su marca de extra. Solo rellena (queda como estimación, pide confirmar o escribir lo real); no sugiere comprar. Si es la misma cifra que la «Compra de siempre» y no trae nada más, sale solo una. |
| 37⭐ | Atajos al mantener pulsado el icono (`shortcuts`) | **hecho** | `shortcuts` en el manifiesto (Anotar, Historia, La red) y `?ir=` en `app.js`: abre donde toca y limpia la dirección. A quien solo mira, «Anotar» le abre la app de siempre; sin nodo, «La red» se queda en «Gráficos». **El iPhone hoy no enseña los atajos del manifiesto** (sí Android y el escritorio). |
| 38 | Recordar la última wallet y etiquetas | **hecho** | La wallet del último traslado, si sigue activa, es la que se propone en el siguiente (`hoja.js: walletDeSiempre`). Las etiquetas llegan con «Repetir la última» (ponerlas solas en cada compra nueva etiquetaría mal). Todo sale del libro, nada del aparato. |
| 39 | Sugerir etiquetas ya usadas | ya existía | `#h-etq-lista` (idea 56 del roadmap viejo). |
| 40 | Comprobante con tu osito leyendo el recibo | sin hacer | |
| 41 | «Intro» guarda | ya existía | `hoja.js` (Enter en un campo pulsa «Guardar»). |
| 42 | Dictado del monto | **descartado** | El dictado del navegador manda el audio a servidores de fuera: rompe «cero llamadas a terceros». El teclado del teléfono ya trae su micrófono. |

### E · Historia y datos
| # | Idea | Estado | Nota |
|---|---|---|---|
| 43⭐ | Cada etapa con su historia (la compra que la cruzó, los días que tardó) | **hecho** | Cada sello de etapa dice cuánto costó llegar («142 días de subida»; el primero, «a 30 días de empezar») y su texto nombra la compra que lo cruzó (`lib.sellos`: `dias`, `compra`; `lib.textoSubida`). Solo cuenta lo que pasó. |
| 44 | «El tiempo entre etapas» como escalera | **descartado** | Fundida en la 43: los días entre etapas van en cada sello; otra escalera al lado repetiría el dato. |
| 45 | Los picos de la cordillera se tocan y abren ese año | sin hacer | |
| 46 | «Tal día como hoy» con tu compra de hace un año | **ya existía** | «Tal día como hoy» (campamento 23, `lib.talDiaComoHoy`) ya trae la compra de hace un año con su nota. |
| 47 | Tus compras como banderines sobre la línea del precio | sin hacer | |
| 48 | Comparar dos rangos lado a lado | sin hacer | |
| 49 | Línea del tiempo de la familia junto a las compras | sin hacer | Sin textos sellados ni nada que no se vea ya. |
| 50 | Medallas nuevas con dibujo y fecha | sin hacer | |
| 51 | Un álbum de tu montaña de cada fin de año | sin hacer | |
| 52 | Pellizcar para ampliar el gráfico en el teléfono | sin hacer | |

### F · El nodo (solo desde `MEMPOOL_URL`; la dirección real, nunca en el repo)
| # | Idea | Estado | Nota |
|---|---|---|---|
| 53⭐ | Cada compra con su bloque, confirmaciones y fecha del bloque | **hecho** | El comprobante dice «Bloque» y «Minado» (la hora del bloque, en la de El Salvador) bajo el estado del TXID; solo con lo que respondió el nodo (`lista.js: datoDeTx`). Las confirmaciones ya iban en el estado. |
| 54⭐ | Seguir una transacción en vivo al mover sats | **hecho** | Un movimiento con TXID que aún no entra en un bloque se **sigue en vivo** en su comprobante: tres pasos (Enviada · En la cola · En un bloque) y una frase; se le pregunta al nodo cada medio minuto y con cada novedad suya, solo lecturas y solo con el comprobante abierto; al confirmarse salen el bloque y su hora, y la fila de la lista queda al día (`lista.js: seguirTx`). |
| 55⭐ | Los próximos bloques del mempool como cubos con su comisión | **hecho** | «Lo que espera» en «Pulso de la red»: hasta cuatro cubos de bronce (los próximos bloques que el nodo ya tiene armados), llenos hasta donde van, con su comisión mediana. `/api/red` trae `cola` (del nodo, `/v1/fees/mempool-blocks`, validada pieza a pieza; basura o fallo = null y lo demás sigue). Solo informa. |
| 56 | Osito vigía en la torre de la campana | sin hacer | |
| 57 | Campana distinta en el millón y el halving | sin hacer | |
| 58 | Cuenta regresiva del ajuste con el aro | sin hacer | |
| 59 | Tamaño del mempool en bloques por llenar | **hecho** | Con la 55: «En la cola hay para unos 3 bloques. El próximo va lleno, con 3,120 transacciones» (`red.js: textoCola`). |
| 60 | Historial de los últimos bloques con hora y tamaño | sin hacer | |

### G · La tele
| # | Idea | Estado | Nota |
|---|---|---|---|
| 61 | «Tal día como hoy» como lámina | sin hacer | |
| 62 | Cuenta regresiva hasta la siguiente etapa, sin presión | sin hacer | |
| 63 | Modo fogata mientras duerme (solo brasas) | sin hacer | |
| 64 | Los osos saludan al entrar alguien | sin hacer | «Al encenderse la tele», nunca «quién entró». |
| 65 | Reloj grande con la fase de luna | sin hacer | |

### H · Confianza y detalles pro
| # | Idea | Estado | Nota |
|---|---|---|---|
| 66⭐ | Bandeja de avisos dentro de la app | **hecho** | En «Tu cuenta → Avisos», «Lo último que te llegó»: los últimos avisos enviados a la cuenta (tipo, hace cuánto y el mismo texto), del servidor (`GET /api/avisos`, **migración 20** `avisos_enviados`, 30 por cuenta, una fila por cuenta y no por aparato; cada quien solo lo suyo; nada de quién abrió). El aparato no guarda nada. |
| 67 | Historial de «Qué hay de nuevo» | **hecho** | «Qué hay de nuevo» se abre desde «Tu cuenta» (fila nueva en «El libro») y trae plegadas las cinco entradas anteriores (`#cam-antes`). |
| 68 | Modo demostración con datos de ejemplo | **descartado** | Un modo demostración no puede garantizar que nunca enseñe datos reales sin una segunda base aparte; eso no cabe aquí. |
| 69 | Invitación única a instalar la app en iPhone | sin hacer | |
| 70 | Sello de «Revisado» en cada compra verificada | sin hacer | La lista ya dice «comprobado con tu nodo». |
| 71 | Descarga de la montaña como imagen | **descartado** | Una imagen del resumen para pasar es «compartir resumen», ya descartado por el dueño. |
| 72 | «Escuchar» en más pantallas | sin hacer | |
| 73 | Paleta de comandos en escritorio (Ctrl+K) | sin hacer | |
| 74 | Estados de error con camino claro | **hecho en parte** | Sin señal ya no es un «Reconectando…» seco: tranquiliza y lleva al guía (6). Los demás errores (no cargan las compras, el nodo sin conexión) ya tenían su camino desde el 27 y el 60. |

## Lo que entró y lo que no (dicho claro)
De las 74: **16 hechas** (1, 2, 3, 4, 6, 29, 36, 37, 38, 43, 53, 55, 59, 66, 67 y, en parte, la 74; más el pase de rareza), **6 que ya existían**
(8, 10, 31, 39, 41 y la 46, que es el «tal día como hoy» del 23), **8 descartadas con motivo** (5, 11, 17, 32, 42, 44, 71 y la 68: un modo
demostración no puede garantizar que nunca enseñe datos reales sin una segunda base, y eso no cabe aquí) y **44 sin hacer**: no
dio el tiempo y se prefirió acabar bien lo empezado. Quedan anotadas en la tabla como «sin hacer», en este orden de valor para una
segunda pasada: **16** (planetas, calculados), **28** (la tarjeta a pantalla completa), **54** (seguir una transacción en vivo), **45**
(los picos de la cordillera se tocan), **13** y **40** (un oso por tipo de movimiento; el osito leyendo el recibo), **12** (la hoja con
agarre), **69** (invitación a instalar en iPhone), **61–65** (la tele) y lo de la escena (18–27).

## Decidido (campamento 69: no se vuelve a preguntar)
- **Criterio de todo el campamento (pedido del dueño): «oso polar friendly»**. La app es cálida, amable y de la familia, con los osos como compañía. Microtextos breves y con cariño en errores, vacíos, cargas y confirmaciones, siempre informando, nunca recomendando ni presionando, sin colores de alarma; gestos suaves (guiño, saludo, bufanda, cobija), sin burlarse ni celebrar de más; nada frío ni técnico para quien solo mira (la voz del lector sigue); cada pieza nueva, de la misma familia (mismos osos, misma paleta cálida, mismas esquinas suaves). Lo «pro» viene de la limpieza y el cuidado, no de la frialdad.
- **Un solo guía**: el osito del farol es el mismo personaje en toda la interfaz (el dock, la primera vez de «Anotar», las cargas, sin conexión). El oso grande, el del libro, es el que sella.
- **El farolero no tapa contenido: se asoma**. Vive detrás de la barra y solo se ven la cabeza y el farol (`--asoma: 24px`, recortado con `clip-path` en el canto del dock); el suelo del dock (`body::after`) es fondo liso hasta 28 px por encima de la barra, así que lo que pisa ya es del dock. Un osito nuevo en el dock sigue esta regla.
- **Un solo guía a la vez**: mientras el osito está en el aviso de «Reconectando…», el del dock no se ve (`html[data-guia-fuera]`); mientras carga, en el teléfono da pasitos el del dock y el de la lista no sale (`html[data-carga]`).
- **En escritorio el aviso nunca tapa la barra de pestañas ni «Anotar compra»**: si la barra anda por la parte baja de la ventana, el aviso sube encima (`avisar.js`, `--aviso-abajo`).
- **El motivo de los avisos bloqueados va en tinta**, con su raya a la izquierda: no es una alarma.
- **«Lo que espera» solo informa**: cubos y comisión mediana, sin «caro» ni «barato», sin aconsejar cuándo mover nada.
- **La 68 (modo demostración), descartada**; la **17**, descartada (visto bueno del coordinador); la **44**, fundida en la 43.
- **El lacre es granate** (el de los sellos de «Tu historia»), no un rojo de aviso.
- **Deslizar entre pestañas** no pinta dos pestañas a la vez, usa escuchas pasivas y cede ante cualquier gesto horizontal que ya exista (filas deslizables, el gráfico, los campos) y ante los bordes de la pantalla.
- **La bandeja no dice quién anotó**: el push de un movimiento sigue diciendo lo de siempre («… anotó una compra…», no se tocó), pero en la bandeja queda «Se anotó una compra…» (`push.notificar(…, bandeja=)`). Las piedritas y las firmas del libro de cumbre sí llevan su nombre: son gestos firmados que la app ya enseña con nombre. La fila se escribe **una vez por cuenta, al avisar** (también para el aparato que duerme: lo guardado no la repite al salir).
- **«Lo que espera» cuenta la cola entera**: el nodo arma ocho bloques y en el último junta lo que sobra; el total sale del tamaño de ese último.
- **En el gráfico, la caída que llega hasta hoy se dibuja siempre**, por fina que sea (las demás de menos de 4 px se omiten cuando hay más de tres).
- **La bandeja de avisos (66) guarda en el servidor** (visto bueno del coordinador): los últimos avisos enviados a cada cuenta, texto y fecha, sin secretos, cada cuenta solo los suyos; migración 20.
- **Descartados** (visto bueno del coordinador): 11, 5, 32, 42 y 71, con su motivo en la tabla.

## Reabierto
- **Deslizar entre pestañas con el dedo** (el 68 lo dejó sin reabrir): aprobado por el dueño. Cuesta cero nodos y cero animaciones; solo `transform` en los bloques a la vista mientras dura el gesto.
- **El farol del dock (68)** pasa a ser la luz del farolero; el viaje dura 0.52 s (antes 0.46 s con resorte) para que se lea como un paso y no como un salto.

## Pase de rareza (encargo del dueño: «que no se vean cosas raras»)
Se hace tras las fases A–C y otra vez al final. Lista del coordinador sobre la app tal como quedó en el 68:

| # | Cosa rara | Estado |
|---|---|---|
| R1 | Gráficos 390: puntos amontonados sobre la línea del costo, la etiqueta «Tu costo» pisa puntos, rombos sin rótulo, barras grises a la izquierda, «Escala logarítmica» suelta | **hecho en parte**: «Escala logarítmica» ya se lee como un interruptor (píldora con filo y casilla). Los puntos por mes, los rombos de las etapas y las franjas de caída son del gráfico del 20 y su leyenda los explica: no se tocan aquí. |
| R2 | Movimientos 390: el texto de ejemplo del buscador se corta; «DESDE ENTONCES» sin ancla; hueco de ~100 px bajo la mini-cabecera (todas las pestañas) | **hecho**: el buscador dice «Buscar nota, mes, monto…» (y si no cabe, puntos suspensivos); «desde entonces» es la cabecera de su columna, con «movimiento» a la izquierda y su raya. El «hueco» bajo la mini-cabecera era la escena a medio pasar en la captura: no hay hueco. |
| R3 | «Tu cuenta» 1440: «Salir en todos los dispositivos» cortado por su columna; columnas desequilibradas | **hecho**: «Salir en todos los dispositivos» salía con solo la raya de arriba (ganaba la regla de las filas agrupadas); ahora las dos son píldoras enteras. Prueba. |
| R4 | Gráficos 1100–1599: la tarjeta del nodo en una columna estrecha, el resto vacío | **hecho**: de 1100 a 1599 px «Pulso de la red» baja a la columna derecha, bajo «Año por año» (`pestanas.js: colocarRed`, `html[data-red-lado]`); la página pasa de 3,464 a 3,117 px a 1440. Desde 1600, donde siempre. Prueba. |
| R5 | Resumen 390: mucho texto antes de la escena; la montaña baja | **revisado**: con la cabecera del 68 la montaña ya asoma entera a 390×844; no se toca. |
| R6 | Rótulos en mayúsculas muy pequeños (nodo en escritorio): contraste y ≥ 12 px | **hecho en parte**: la cabecera de la lista sube a 12 px; los rótulos del nodo ya están a 12 px (`.red-k`) con `--txt3`, que pasa axe. |

Protocolo por cada pieza nueva: **nada se tapa** (con cifras reales detrás; prueba de «nada encima»), **nada cortado** (320 y letra muy
grande), **nada a medias** (capturas con animaciones acabadas y también con efectos «ninguno»), **un solo personaje coherente** (dos osos
no se tapan), cada color con su contraste y sin colores de alarma (rojo, solo el granate del sello), y siempre 320, 390, 844×390, 1440 y
2560, claro y oscuro, día y noche, letra grande, alto contraste y lectora.

Ideas de más del coordinador (si encajan): cifras tabulares en todas partes; la compra aparece ya en la lista al guardar; la hoja se
ajusta al teclado sin saltos; hover y foco consistentes en escritorio y atajos con «?»; transición suave de tema; tocar un punto del
gráfico abre la compra y rombos con rótulo directo.

## Medido
*(línea base: `main` en `c8a77d8`)*

MEDIDO_AQUI

## Defectos conocidos
- A 1600 px o más, «Pulso de la red» sigue en la columna ancha con su composición de dos columnas (la del 60): no se tocó.
- En el gráfico «Todo» con mil compras, la etiqueta «Tu costo» sigue pisando los primeros puntos del mes (va encima, se lee): moverla es rehacer el gráfico del 20.
- El aviso es un cartel flotante: en el teléfono va sobre el dock y tapa, mientras dura, lo que hay detrás (como siempre).
- Los atajos del icono (37) no salen en iPhone: iOS no enseña los `shortcuts` del manifiesto.
- `tests/test_api.py` fallaba en una máquina con menos del 5 % de disco libre (el aviso de disco de la app saltaba antes de su prueba): la prueba ya limpia su marca; no era del 69.

## Sin probar aquí
- iPhone real, Safari, la tele de verdad y el nodo del dueño (las pruebas simulan sus respuestas).
- Deslizar entre pestañas con un dedo de verdad (aquí, toques sintéticos): que no pelee con el gesto de «atrás» de iOS (se dejan libres 24 px en cada borde).
- La bandeja con avisos reales (aquí, filas sembradas y el envío simulado) y el osito del dock en un iPhone con la barra de inicio.
- «Lo que espera» con el nodo de la casa: la forma de `/v1/fees/mempool-blocks` sale de la documentación de la API; si el nodo responde otra cosa, esa parte no se enseña (y lo demás sigue).
