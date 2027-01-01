# 904 · Las islas en la tele, y la maqueta en su frasco

Lote 34. La tele en vivo (800 a 816) recorre las islas igual que los otros cuatro mapas. Lo que hacía falta va en archivos propios de `valle3d/fuente/islas/`; los comunes no se tocaron.

## La tele
| Qué | Cómo queda | Dónde |
|---|---|---|
| Sus lugares | La torre del reloj, las dos casas que despiertan, por dónde llega la gente, los tejados, la hilera de casas y dónde sale la luna | `tomas-lugares.js` |
| «Detrás de las ventanas» | Los ojos de buey se abren: cortina, luz y la sombra de quien vive ahí. La cámara va por delante de los árboles | `casas.js: ojoDeBuey`, `tomas-lugares.js: NOCHE` |
| «Buenas noches» | La última luz es la de la casa junto a la librería. Por ahí la cámara no pasa bajo ningún toldo ni rótulo | `tomas-lugares.js: DUERME` |
| «Cuesta abajo» | Lo que rueda es un barril, y una gaviota lo sigue | `rueda-viva.js` |
| «Una luz por cada semana» | Las luces dibujan un velero en el cielo | `aire-viva.js` |
| El recuerdo, cuando el saldo vuelve atrás | Un barquito de papel con luz, que deja una estela lila | `recuerdo-mundo.js` |
| El letrero del prado | Tablas pintadas de azul marino con cabos | `piel-letrero.js` |
| Los vidrios de día | Cada ventana refleja el cielo entera, sin partirse en dos tonos. Lo usa también la tortuga | `fuente/vidrio-de-dia.js` |

**La cámara de la plaza se corrió** (`mundo.js: VISTAS.plaza`). Desde la de antes, la maestra le tapaba la cara a la abuela en los globos y quedaba bajo el toldo en el mercado. Lo encontró `caras.mjs`, que recorre las 134 escenas.

**Mirar a la playa no daba nada.** `VISTAS.playa` era un objeto y la app la pide como función. No se notaba más que en la consola.

## La maqueta
Aquí la maqueta es un barco dentro de su botella, con el corcho puesto. Tenía dos defectos:
- **El canto del vidrio salía roto en los hombros.** Se escoge por la inclinación de cada punto, y la botella tenía pocas caras. Ahora el perfil es una curva y la inclinación sale de ella, no de las caras (`maqueta-corte.js: puntoDelFrasco`).
- **El cuello y el corcho quedaban fuera de la pantalla.** El cuello es más corto, y al llegar la cámara cuenta también la botella (`maqueta-suya.js: cabe`; el valle y los demás mapas no lo llevan y quedan igual). De pie, en el teléfono, se prefiere ver las islas grandes: el corcho aparece al girar.

## Qué se midió
- **Un día entero de tele**, de las 4:54 a las 5:54 del día siguiente, un 12 de diciembre (`valle3d/un-dia.mjs`): sin un error. La memoria pasa de 65 a 76 MB conforme llegan las piezas de cada hora, y la página termina con los mismos nodos con que empezó.
- **Lo que pesa**: 118.4 KB más que el valle, de 120 (`tests/la_malla.mjs`). El cuadro más cargado, 3.59 de 3.6 millones de triángulos (la maqueta, en Nochebuena y con el pueblo lleno) y 297 de 320 llamadas (la misma, en el teléfono).
- Con `MUNDO=islas`: `tomas_tele`, `tele_en_vivo`, `cuotas_tele`, `cielo_tele`, `tele_no_crece`, `tele_3d`, `director_camara`, `calendario_tele`, `cartero_tele`, `reyes_en_la_tele`, `hermanos_tele`, `vuelo_tele`, `un_solo_motor`, `la_maqueta` y `la_cena_no_asoma`.
- **Los hermanos saludan a «Tú» desde su islote.** El camino no pasa por ahí, así que en el vuelo de una compra salen solo cuando la cámara queda de ese lado; `hermanos_tele` lo sabe.
