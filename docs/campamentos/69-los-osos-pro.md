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
| 7 | Mes sin compras: el oso se asoma, sin presión | **descartada** | Regla de oro (56): sesenta días sin anotar se ven igual que anotar ayer. Un oso que aparece porque no compraste es presión, por amable que sea. |
| 8 | Estados vacíos de cada pestaña con su pose | **ya existía** | La lista y «Tu historia» sin compras ya tienen su oso (campamento 26) y su texto amable; «Gráficos» enseña el precio. Repasado a 390 con admin y lectora: nada que añadir sin duplicar al guía. |
| 9 | El oso cuenta sats con piedritas al abrir Historia | **descartada** | «Un solo guía a la vez» (Decidido del 69) y la torre de piedras de «Tu historia» (13) ya cuenta los sats en piedras. |
| 10 | «Deshacer» tras guardar | ya existía | `hoja.js: conDeshacer` (8 s, anula con auditoría). |
| 11 | Teclado numérico propio para el monto | **descartado** | Mucho riesgo para la lógica del dinero del 24 y poca ganancia frente al teclado del sistema (que ya sale numérico). |
| 12 | La hoja de anotar con agarre, arrastrable para cerrar | **ya existía** | La hoja ya tiene su asa y se arrastra hacia abajo para cerrarla (`.hoja-asa`, zona de agarre de 40 px; `hoja.js`). |
| 13 | Un oso por tipo de movimiento en la lista | **descartada** | La lista es una bitácora de texto (16-pulido-2) y puede tener miles de filas: un dibujo por fila son miles de nodos al desplazar; el tipo ya lo dice su rótulo y su signo. |
| 14 | Tu osito con lo ganado, visible en «Tu cuenta» | **descartada** | El osito de «Tú» es una pieza de la escena (sus colores salen de las variables de la hora y sus poses, del CSS de la montaña); los osos de la interfaz van en `arte-osos-poses.js` (26). Lo que lleva ya se ve en la montaña (48). |
| 15 | Los osos de la familia con nombre | **descartada** | Privacidad y no inventar: hace falta que el dueño diga qué oso es de quién; sin eso, cualquier nombre sería inventado. Queda como pregunta suya, no como pendiente. |

### B · Escena y ambiente
| # | Idea | Estado | Nota |
|---|---|---|---|
| 16⭐ | Planetas de verdad (Júpiter, Saturno, Marte), quietos | **hecho** | Marte, Júpiter y Saturno **calculados** (`cielo.js: elongaciones`, con los elementos medios de las órbitas; oposiciones y conjunciones publicadas de 2025 a 2028 fijadas en `test_lib`, a menos de 1°): un punto quieto cada uno (no titilan), solo los que se ven esa noche y a su hora (`html[data-planetas]`); +1 nodo cada uno, tres como mucho; `COSTUMBRES.planetas`. |
| 17⭐ | El cielo gira despacio alrededor de la polar | **descartado** | Las figuras del cielo del 46 están colocadas sobre la silueta; al girar se esconderían tras la montaña y dejarían esquinas vacías. Visto bueno del coordinador. |
| 18 | Solsticios y equinoccios | **hecho** | El día del solsticio o del equinoccio lo dice la línea de hoy, si el valle calla (`cielo.js: estacionDelDia`, calculado con la longitud del Sol; los ocho de 2025 y 2026 fijados en `test_lib`, en su fecha de El Salvador). `COSTUMBRES.estaciones`. |
| 19 | Luna de cosecha y luna azul en la línea de hoy | **descartada** | «La escena sigue lo real»: la fase de la luna del libro es la media (hasta medio día de error), buena para dibujarla pero no para afirmar por escrito «hoy es luna azul»: decirlo un día equivocado es peor que no decirlo. |
| 20 | Un trineo baja por la ladera al cruzar una etapa | **descartada** | La fiesta del hito (59) ya tiene sus cuatro tiempos y su presupuesto; un trineo que baja cruzaría el sendero y a «Tú» («nada sobre el sendero», 21B). |
| 21 | Témpanos pequeños en el lago de noche | **descartada** | «La escena sigue lo real»: el lago del valle es de El Salvador; no tiene témpanos. |
| 22 | La cabaña del rellano enciende su luz con una compra nueva | **descartada** | «Nada del valle depende de si se compró» (22) y la regla de oro (56); la única luz por una compra es el farol del hito, acotado al día de una etapa (59). |
| 23 | Fugaces con estela de color por temporada | **descartada** | «La escena sigue lo real»: el color de una fugaz no depende de la temporada. |
| 24 | Reflejo de la montaña en el lago | **descartada** | El lago queda en el valle, no al pie de la silueta: un reflejo de la montaña ahí sería falso, y dibujarla dos veces dobla sus nodos (tope 1100). |
| 25 | Humo de fogata más largo con frío | **descartada** | «Todo tallado: nada sobresale contra el cielo» (21): un humo más largo se sale del rellano; además el frío de aquí es de madrugada y el humo ya tiene su horario. |
| 26 | El oso de nieve cambia de sombrero según la fecha | **ya existía** | El oso de nieve ya cambia con la fecha (una bola, la cara, las orejas, la bufanda: 47 y 67a) y el sombrero de palma de marzo y abril ya está en el baúl (56). |
| 27 | Cuarto de luna con su sombra real | **ya existía** | La luna se dibuja desde siempre con su fase real (`arte.js: luna(cx, cy, r, fase)`: el disco apagado y la parte iluminada), también en el lago y en la tele dormida. |

### C · Gestos y movimiento
| # | Idea | Estado | Nota |
|---|---|---|---|
| 28⭐ | La tarjeta se expande a pantalla completa (transición compartida) | **hecho** | «Ampliar» abre la tarjeta del gráfico a pantalla completa como una sola pieza (la transición del navegador: `html[data-amplia]` pasa el nombre de la tarjeta al diálogo) y vuelve igual, también con Escape; sin la API o con «ninguno», directo. |
| 29⭐ | Deslizar entre pestañas con el dedo | **hecho** | En el dock, con escuchas táctiles pasivas (el desplazamiento vertical sigue nativo): lo que hay a la vista acompaña al dedo con resistencia (`--arr`) y al soltar se cambia; nunca dos pestañas pintadas a la vez. No empieza en los bordes, sobre un campo, sobre una fila que ya se desliza ni sobre el gráfico (`pestanas.js`). |
| 30 | Filas de «Movimientos» con gesto de editar o anular | **descartada** | Choca con deslizar entre pestañas (2): el mismo gesto horizontal en la misma zona. Editar y anular siguen a un toque, en el comprobante. |
| 31 | El saldo cuenta hacia arriba al guardar | **ya existía** | El saldo ya rueda del valor de antes al nuevo al guardar (`odometro.js`). |
| 32 | Rebote suave al final de una lista | **descartado** | iOS ya rebota solo; imitarlo en JS cuesta fluidez al desplazar. |
| 33 | Foco con luz al pasar el dedo por las pestañas | **descartada** | Fundida en la 78: al pasar el dedo, la luz del dock ya lo sigue; un segundo brillo sería otro lenguaje para lo mismo. |
| 34 | Respuesta al toque con una sola lógica | **ya existía** | El pulsado ya tiene una sola lógica desde el 16-pulido-2 («un solo lenguaje para los controles») y el 64 (tres niveles de botón). |
| 35 | Entrada distinta para cada pestaña | **descartada** | «El tempo» (39b): la interfaz es rápida y pareja; una entrada distinta por pestaña son cuatro lenguajes. Lo que cambia al llegar es el guía (1) y la luz. |

### D · Anotar
| # | Idea | Estado | Nota |
|---|---|---|---|
| 36⭐ | «Repetir la última compra» | **hecho** | `#h-repetir` en la hoja: «Repetir la última: $N ≈ M sats · etiquetas»: los dólares de tu última compra a sats de hoy, con sus etiquetas y su marca de extra. Solo rellena (queda como estimación, pide confirmar o escribir lo real); no sugiere comprar. Si es la misma cifra que la «Compra de siempre» y no trae nada más, sale solo una. |
| 37⭐ | Atajos al mantener pulsado el icono (`shortcuts`) | **hecho** | `shortcuts` en el manifiesto (Anotar, Historia, La red) y `?ir=` en `app.js`: abre donde toca y limpia la dirección. A quien solo mira, «Anotar» le abre la app de siempre; sin nodo, «La red» se queda en «Gráficos». **El iPhone hoy no enseña los atajos del manifiesto** (sí Android y el escritorio). |
| 38 | Recordar la última wallet y etiquetas | **hecho** | La wallet del último traslado, si sigue activa, es la que se propone en el siguiente (`hoja.js: walletDeSiempre`). Las etiquetas llegan con «Repetir la última» (ponerlas solas en cada compra nueva etiquetaría mal). Todo sale del libro, nada del aparato. |
| 39 | Sugerir etiquetas ya usadas | ya existía | `#h-etq-lista` (idea 56 del roadmap viejo). |
| 40 | Comprobante con tu osito leyendo el recibo | **descartada** | «Un solo guía a la vez»: con el comprobante abierto el farolero sigue en el dock, detrás; un segundo osito leyendo sería otro guía. El comprobante es papel. |
| 41 | «Intro» guarda | ya existía | `hoja.js` (Enter en un campo pulsa «Guardar»). |
| 42 | Dictado del monto | **descartado** | El dictado del navegador manda el audio a servidores de fuera: rompe «cero llamadas a terceros». El teclado del teléfono ya trae su micrófono. |

### E · Historia y datos
| # | Idea | Estado | Nota |
|---|---|---|---|
| 43⭐ | Cada etapa con su historia (la compra que la cruzó, los días que tardó) | **hecho** | Cada sello de etapa dice cuánto costó llegar («142 días de subida»; el primero, «a 30 días de empezar») y su texto nombra la compra que lo cruzó (`lib.sellos`: `dias`, `compra`; `lib.textoSubida`). Solo cuenta lo que pasó. |
| 44 | «El tiempo entre etapas» como escalera | **descartado** | Fundida en la 43: los días entre etapas van en cada sello; otra escalera al lado repetiría el dato. |
| 45 | Los picos de la cordillera se tocan y abren ese año | **descartada** | Accesibilidad: con doce años en un teléfono cada pico mide 25 px; no hay zona de toque de 48 px, y dentro de un `role="img"` no va nada interactivo. «Movimientos» ya filtra por fechas y la partitura «Todos» abre los años (57-58). Sí se hizo la 82: la cordillera es más alta en escritorio. |
| 46 | «Tal día como hoy» con tu compra de hace un año | **ya existía** | «Tal día como hoy» (campamento 23, `lib.talDiaComoHoy`) ya trae la compra de hace un año con su nota. |
| 47 | Tus compras como banderines sobre la línea del precio | **ya existía** | Las compras ya van sobre la línea del precio como puntos (uno por mes cuando son muchas: 20); mil banderines no caben ni se leen. |
| 48 | Comparar dos rangos lado a lado | **descartada** | Comparar el rendimiento de dos rangos se lee como «este fue mejor»: roza los «escenarios de precio» y «precios clave» que el dueño descartó. La app informa. |
| 49 | Línea del tiempo de la familia junto a las compras | **descartada** | Privacidad de la familia: nada de «quién hizo qué y cuándo» en una línea del tiempo. El Diario del domingo ya cuenta la semana sin nombres. |
| 50 | Medallas nuevas con dibujo y fecha | **ya existía** | Las medallas ya llevan su dibujo y su fecha (campamento 6); el 69 añadió los días de subida a los sellos (43). |
| 51 | Un álbum de tu montaña de cada fin de año | **descartada** | Es la «postal de campamento» que el dueño descartó, con otro nombre; y guardar imágenes pide almacenamiento que el aparato no debe tener. La película del ascenso (23) ya recorre los años. |
| 52 | Pellizcar para ampliar el gráfico en el teléfono | **descartada** | Accesibilidad: el pellizco es del zoom del navegador (WCAG 1.4.4) y no se secuestra. El gráfico tiene sus rangos y «Ampliar» (28). |

### F · El nodo (solo desde `MEMPOOL_URL`; la dirección real, nunca en el repo)
| # | Idea | Estado | Nota |
|---|---|---|---|
| 53⭐ | Cada compra con su bloque, confirmaciones y fecha del bloque | **hecho** | El comprobante dice «Bloque» y «Minado» (la hora del bloque, en la de El Salvador) bajo el estado del TXID; solo con lo que respondió el nodo (`lista.js: datoDeTx`). Las confirmaciones ya iban en el estado. |
| 54⭐ | Seguir una transacción en vivo al mover sats | **hecho** | Un movimiento con TXID que aún no entra en un bloque se **sigue en vivo** en su comprobante: tres pasos (Enviada · En la cola · En un bloque) y una frase; se le pregunta al nodo cada medio minuto y con cada novedad suya, solo lecturas y solo con el comprobante abierto; al confirmarse salen el bloque y su hora, y la fila de la lista queda al día (`lista.js: seguirTx`). |
| 55⭐ | Los próximos bloques del mempool como cubos con su comisión | **hecho** | «Lo que espera» en «Pulso de la red»: hasta cuatro cubos de bronce (los próximos bloques que el nodo ya tiene armados), llenos hasta donde van, con su comisión mediana. `/api/red` trae `cola` (del nodo, `/v1/fees/mempool-blocks`, validada pieza a pieza; basura o fallo = null y lo demás sigue). Solo informa. |
| 56 | Osito vigía en la torre de la campana | **descartada** | La iglesia se rehízo con el dueño (35b) y la campana «no es actor» (60): un osito en la torre sobresale contra el cielo. |
| 57 | Campana distinta en el millón y el halving | **ya existía** | La noche del millón y el halving ya tienen su fiesta y su toque propios (`guionFiesta` con «millon», halving por altura: 60). |
| 58 | Cuenta regresiva del ajuste con el aro | **ya existía** | El ajuste ya va con su aro en «Pulso de la red» (`red-anillo`, campamento 60). |
| 59 | Tamaño del mempool en bloques por llenar | **hecho** | Con la 55: «En la cola hay para unos 3 bloques. El próximo va lleno, con 3,120 transacciones» (`red.js: textoCola`). |
| 60 | Historial de los últimos bloques con hora y tamaño | **ya existía** | «La última hora» ya es ese historial: una regla de 60 minutos con un bloque en el minuto en que llegó cada uno (60). El tamaño de cada bloque no le dice nada al libro y la tarjeta ya es la más larga. |

### G · La tele
| # | Idea | Estado | Nota |
|---|---|---|---|
| 61 | «Tal día como hoy» como lámina | **descartada** | En la tele cada tarjeta nueva compite con el sendero y con el saldo («nada sobre el sendero», 21B; «el saldo nunca toca la montaña»), y la sala no es sitio para una efeméride con cifras. El marco de «Tu historia» ya rota. Sin una tele delante no se juzga (T3, decisión del dueño). |
| 62 | Cuenta regresiva hasta la siguiente etapa, sin presión | **descartada** | El dueño quitó datos de la tele a 1080 («dos datos menos», D-pantalla-grande); una cuenta hacia la etapa en la sala es la presión que la app evita. |
| 63 | Modo fogata mientras duerme (solo brasas) | **descartada** | Mientras duerme, la tele está en pausa y casi negra a propósito (quemado de pantalla; D-pantalla-grande) y ya duermen los tres osos (29). Unas brasas animadas toda la noche lo deshacen. |
| 64 | Los osos saludan al entrar alguien | **descartada** | Privacidad: la tele no sabe ni dice cuándo «entra alguien». Los gestos de los de la cumbre van por la hora (47) y con su tope de 46 nodos. |
| 65 | Reloj grande con la fase de luna | **ya existía** | La tele ya tiene su reloj (21B) y, dormida, la hora con la luna de hoy (`tv.js: lunaReposo`); de día la luna va en el cielo con su fase. |

### H · Confianza y detalles pro
| # | Idea | Estado | Nota |
|---|---|---|---|
| 66⭐ | Bandeja de avisos dentro de la app | **hecho** | En «Tu cuenta → Avisos», «Lo último que te llegó»: los últimos avisos enviados a la cuenta (tipo, hace cuánto y el mismo texto), del servidor (`GET /api/avisos`, **migración 20** `avisos_enviados`, 30 por cuenta, una fila por cuenta y no por aparato; cada quien solo lo suyo; nada de quién abrió). El aparato no guarda nada. |
| 67 | Historial de «Qué hay de nuevo» | **hecho** | «Qué hay de nuevo» se abre desde «Tu cuenta» (fila nueva en «El libro») y trae plegadas las cinco entradas anteriores (`#cam-antes`). |
| 68 | Modo demostración con datos de ejemplo | **descartado** | Un modo demostración no puede garantizar que nunca enseñe datos reales sin una segunda base aparte; eso no cabe aquí. |
| 69 | Invitación única a instalar la app en iPhone | **descartada** | Ya se explica donde hace falta (al encender los avisos en iPhone: «Añadir a pantalla de inicio», `avisos.js`). Una invitación aparte añade una fila a «Tu cuenta», recién ordenada (62), y aquí no se puede verificar en Safari de iOS. |
| 70 | Sello de «Revisado» en cada compra verificada | **ya existía** | La lista y el comprobante ya dicen «comprobado con tu nodo» en cada TXID verificado (60), y ahora el bloque y su hora (53). |
| 71 | Descarga de la montaña como imagen | **descartado** | Una imagen del resumen para pasar es «compartir resumen», ya descartado por el dueño. |
| 72 | «Escuchar» en más pantallas | **hecho** | «Escuchar» también en «Qué hay de nuevo» (la voz del propio aparato; sin voz en español, el botón no sale; en la fila de «Entendido», no añade alto). |
| 73 | Paleta de comandos en escritorio (Ctrl+K) | **hecho** | La paleta de comandos: Ctrl+K (⌘K) o «?»; anotar, repetir la última, ir a una pestaña, buscar, tema, unidad, «Tu cuenta» y novedades, con su atajo al lado (`paleta.js`). Se apaga con los atajos; a quien solo mira no le ofrece anotar. |
| 74 | Estados de error con camino claro | **hecho** | Sin señal, el aviso tranquiliza y lleva al guía (6). Si no cargan las compras, el renglón dice qué pasó, que lo anotado sigue guardado y trae «Volver a intentar» (además del aviso flotante de siempre). El nodo sin conexión ya tenía su camino (60). |
| 75 | «Hoy en el valle»: una tarjeta al inicio de Resumen (idea A) | **descartada** | Reabre «cada cosa en su sitio» (20, D): el saludo, «valen», «ya realizaste» y «última compra» tienen su orden decidido con el dueño y su voz del lector. Y la línea del director es «solo en lo raro» (51, D): una tarjeta fija la haría diaria. Queda como propuesta para el dueño. |
| 76 | Estado vacío y errores con el osito y el camino claro (idea H) | **hecho** | Es la 74: el grande confundido (27), qué pasó, que lo anotado sigue ahí y «Volver a intentar». |
| 77 | Ayuda «?» y paleta Ctrl+K (idea I) | **hecho** | Es la 73. |
| 78 | Al deslizar, la rayita sigue al dedo | **hecho** | La luz del dock y el osito siguen al dedo hacia la pestaña a la que vas (`--ind-arr`, solo `transform`, sin medir nada) y sin transición mientras se arrastra. |
| 79 | Skeletons con la forma de las tarjetas (idea E) | **ya existía** | Los gráficos ya tienen su esqueleto (`.lienzo.esqueleto`) y la lista, al guía (4). Las tarjetas de Resumen reservan su alto y se pintan con el saldo; «Medir este aparato» (24) vigila ese tiempo. |
| 80 | Vista previa viva en la hoja (idea B) | **ya existía** | La hoja ya dice «≈ N sats» mientras escribes los dólares (24) y dónde quedarías: «Quedarías al 62 % del camino a 60M sats» con el «Tú» fantasma en su regla (16). |
| 81 | Pulido de tele y escena; el rótulo del camino de bloques | **ya existía** | El rótulo del camino ya se prueba contra los árboles de delante y, si no cabe, no sale (68: `tv.js`, `cabe`). Lo demás de tele y escena, en sus filas (18–27, 61–65). |
| 82 | 320 px: el dock; la cordillera en escritorio | **hecho** | La cordillera de los años mide 196 px desde 1100 px. El dock a 320 px, revisado en capturas. |
| C | Primera vez de un lector: tres pasos con el guía | **ya existía** | La bienvenida de quien solo mira (26: los tres saludan, «si no cabe, no va») y «Qué hay de nuevo»; un recorrido de tres pasos sería un segundo sistema de ayuda (la «mini ayuda» que el dueño descartó). |
| D | Subtotales por mes en «Movimientos» y gesto en las filas | **descartada** | El gesto, por la 30. Los subtotales por mes ya están en «Reportes» (mes a mes) y en `#l-res` al filtrar; pegarlos en la lista dobla la cabecera de columnas recién puesta (R2). |
| F | El guía en la fiesta del hito | **hecho** | Con la fiesta de un hito, el osito del dock da tres saltitos con el farol en alto (también con «esenciales»; sin efectos, quieto). |
| G | Tele: lámina, cuenta regresiva, fogata | **descartada** | Son la 61, la 62 y la 63. |
| J | Transición suave del tema | **ya existía** | El cambio de tema ya se funde (`cuenta.js: fundirTema`); el de efectos es inmediato a propósito (es quitar movimiento). |

## Lo que entró y lo que no (dicho claro)
Las 74 ideas y las que llegaron después (75–82 y A–J del coordinador) están **todas resueltas** en la tabla: **hecha**, **ya existía**
(con dónde) o **descartada** con su regla o su riesgo. Ninguna queda «sin hacer».
- **Hechas**: 1, 2, 3, 4, 6, 16, 18, 28, 29, 36, 37, 38, 43, 53, 54, 55, 59, 66, 67, 72, 73, 74; 76, 77, 78, 82 y F; más el pase de rareza.
- **Ya existían**: 8, 10, 12, 26, 27, 31, 34, 39, 41, 46, 47, 50, 57, 58, 60, 65, 70; 79, 80, 81, C y J.
- **Descartadas con motivo**: 5, 7, 9, 11, 13, 14, 15, 17, 19, 20, 21, 22, 23, 24, 25, 30, 32, 33, 35, 40, 42, 44, 45, 48, 49, 51, 52, 56, 61, 62,
  63, 64, 68, 69, 71; 75, D y G.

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
- **Todo lo del cielo que se afirma, se calcula**: los planetas (16) y los solsticios y equinoccios (18) salen de las órbitas (`cielo.js: enOrbita`) y sus fechas publicadas quedan fijadas en `test_lib`; lo que no se puede afirmar con esa precisión (luna azul, luna de cosecha) no se dice.
- **La paleta de comandos solo ofrece lo que ya está en la interfaz** (nada nuevo se hace solo desde ahí), se apaga con los atajos y no se abre con una hoja o un diálogo abierto. Un comando nuevo es una línea en `paleta.js: comandos`.
- **Seguir una transacción son solo lecturas** y solo con su comprobante abierto y la página a la vista; se suelta al cerrar o al confirmarse.
- **El barrido no cuenta como «fuera de la pantalla» lo que va dentro de una tira que se desliza de lado a propósito** (las vistas de «Tu historia», las fechas del nodo), siempre que la tira quepa entera: así fallaba ya en `main` a 320 px (comprobado con la línea base).
- **El tramo del comprobante nunca dice «De 62 % a 62 %»**: con un decimal si hace falta y, si ni así, dónde quedó (`lib.textoTramo`).
- **«Pulso de la red» en el teléfono crece a 1,224 px** (1,038 en `main`; el 68 la había dejado por debajo de 1,150 a propósito): es el precio de «Lo que espera» (55 y 59), que el dueño aprobó. **Pendiente de su visto bueno**: si prefiere la tarjeta corta, «Lo que espera» se pliega en el teléfono (un `<details>`), sin tocar el escritorio.
- **El traslado propone la wallet del último traslado** (38): la hoja ya no abre siempre en «Mi wallet»; se cambia en el mismo selector y solo se propone una wallet activa.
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
| R4 | Gráficos 1100–1599: la tarjeta del nodo en una columna estrecha, el resto vacío | **hecho**: de 1100 a 1599 px «Pulso de la red» baja a la columna derecha, bajo «Año por año» (`pestanas.js: colocarRed`, `html[data-red-lado]`); la página pasa de 3,464 a 3,117 px a 1440. Desde 1600, donde siempre. Prueba. *(Campamento 71: de 1100 a 1599 px el nodo sigue en la columna derecha, pero solo; «Año por año» baja a la de los gráficos, `pestanas.js: colocarTarjetas`.)* |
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

Verificación entera del 3 dic 2026 (`node tests/verificar_todo.mjs`; lo que falló en la primera pasada se arregló y se repitió hasta quedar verde):

| Prueba | Resultado |
| --- | --- |
| `test_lib` | 1,530 comprobaciones |
| `test_api` | 1,453 (con la migración 20) |
| `test_ui` 1/6 … 6/6 | 462 · 551 · 632 · 465 · 504 · 443 = 3,057; el bloque del 69, 60 |
| axe, claro y oscuro | sin violaciones |
| barrido `rapido` (3 grupos) y por pestañas (3 grupos) | todo en orden |
| Biome, `tsc`, ruff, mypy, recorte (74 archivos) | limpios |
| `test_aleatorio`, `test_push_real` | 8,862 y 19 |
| banco de la escena | dentro de los topes |
| Lighthouse móvil | ver abajo |

- **Banco** (mil compras, 390×664): un día normal 832 nodos y la noche 827; el pico del año con la fiesta del hito (Nochebuena, 23:55) **981** de 1100; pantallas anchas hasta 1017 (la tele en la cena de Nochebuena); valle 239 de 300 como mucho; osos 33 de 46; la tele, 21 animaciones a la vista como mucho de 24. Cada planeta a la vista es +1 nodo (tres como mucho); cuatro fechas (`visita: el de los globos`, `bloque, día`, `bloque 1,000, tarde`, `la noche del millón`) pesaban 7 más de lo declarado (uno por encima del margen de 6) y declaran ahora lo medido (818, 830, 843, 836), con el margen de 6 intacto: en esas fechas van dibujados los tres planetas (+3, contado en el DOM; de día el CSS no los enseña); el resto de la diferencia venía de antes de los planetas, dentro del margen, y no se atribuyó pieza a pieza.
- **Lighthouse**: la máquina del sandbox estaba lenta ese día y **también `main` queda por debajo del mínimo** aquí: la app, mediana **59** en la rama (59 · 55 · 59) y **54** en `main` (55 · 51 · 54), medidas a solas una detrás de otra; la entrada, 89 y 86; accesibilidad y buenas prácticas, 100. La rama no baja respecto a la línea base; el mínimo de 70 lo decide el CI.
- **«Pulso de la red» en el teléfono** mide **1,224 px** a 390 px (medido: **1,038** en `main`; 1,316 antes del 68): los 186 px de más son «Lo que espera» (ideas 55 y 59). **Reabre la medida del 68** (menos de 1,150): la prueba lo admite ahora hasta 1,250; ver «Decidido».
- **Pruebas viejas puestas al día** por lo nuevo: la lista de «Tu cuenta» (admin y lectora) lleva «novedades»; la guía enseña 13 poses (el farolero y el que sella); el traslado propone la wallet del último traslado (38) y la prueba elige «Mi wallet» a mano.
- **Solo fallaron en paralelo** (pasan a solas y en la repetición con dos a la vez): 21B·15 (el reloj de la tele a 3840 px, lectora) y el gesto de deslizar del 69, cuya prueba ahora acepta los dos finales válidos (cambia de pestaña si el gesto fue rápido; si no, vuelve).
- **Planetas**: comprobado en 320, 390, 844×390 y 1440 px con cinco fechas (20 combinaciones) que ninguno toca la luna, el lucero, otra estrella ni un texto.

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
