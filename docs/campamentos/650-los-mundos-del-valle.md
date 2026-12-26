# 650 · Los mundos del valle

El valle en 3D ya sabe cambiar de mapa. El de siempre sale igual, foto a foto; el otro, por ahora el reino, solo se ve con `?mundo=reino`. Es el primer paso del lote 20, y el mecanismo que usarán los mapas que sigan.

| Dirección | Qué se ve |
|---|---|
| `/` | El mapa que diga el servidor: hoy, el valle de siempre ([656](656-el-dia-del-cambio.md)) |
| `/?mundo=reino` | El reino. Sigue al recargar, en la tele y en el Modo ambiental, mientras dure la pestaña |
| `/?mundo=valle` | Otra vez el de siempre |

Un nombre que no existe da el del servidor. No se guarda nada en el servidor ni en el aparato: `sessionStorage`, en `efectos.js`.

## Cómo está hecho
- **Un mismo código, y en su carpeta lo que cada mapa pone distinto.** `valle3d/fuente/` es el valle; `valle3d/fuente/reino/x.js` toma el lugar de `fuente/x.js` cuando se compila el reino. Quien importa `./x.js` no se entera. (`valle3d/mundos.mjs`)
- **Desde la carpeta de un mundo**, `./x.js` es lo del mundo o, si no lo tiene, lo común; `../x.js` es el de siempre. A un módulo con reemplazo solo lo puede pedir su reemplazo, y si no, la compilación falla: así nunca hay dos copias, cada una con su estado.
- **Lo que solo cambia de número** va en `mundo.js`: a dónde llega el cable, dónde van las cifras y los letreros, cómo gira «Tú», dónde se esconde el gato. Lo que solo cambia de ropa o de gesto, en `ropa-mundo.js` y `gestos-mundo.js`.
- **Lo que era de la montaña y estaba mezclado** salió a su propio archivo, sin cambiar nada: `monte.js` (la forma y el camino), `ladera.js` (los campamentos), `postes.js` y `cintas.js`.

## Qué baja cada quien
| | El valle | El reino |
|---|---|---|
| El código, comprimido | 675 KB | 702 KB |
| `reino.bin`, la peña ya esculpida, comprimida | – | 98 KB (eran 159; [660](660-lo-que-comparten-los-mapas.md)) |

- Cada mapa es otro archivo y **solo se baja el que toca**: quien ve el valle de siempre no baja un byte del reino.
- **`reino.bin` se pide a la vez que el código**, con su `preload`. Sin la peña no hay montaña, así que si no llega se queda la foto fija del reino. [656]
- **Se sirve sin sesión**, como los módulos. El encargo decía que no, pero una visita (263) no tiene sesión y vería un valle sin montaña. Es solo piedra: no lleva ningún dato. (`server.py: RECURSO_PUBLICO`)

## Cocer la peña
Esculpirla al abrir costaría seis segundos. `valle3d/cuece.mjs` la esculpe una vez, le quita los triángulos que desde el valle no se ven y guarda las mallas. `compilar.mjs --app` la vuelve a cocer solo si cambió algo de lo que sale de ahí: lo sabe por una huella del código, en `cocidos.json`. El CI comprueba que corresponden.

## Las herramientas
Todas las de `valle3d/` (postales, giros, vueltas, caras, movimiento…) dibujan el mundo que diga `MUNDO`: `MUNDO=reino node postales.mjs …`. **Sin eso dibujan el valle de siempre.** Las pruebas en 3D, igual.

## Un arreglo de paso
Montar el valle dos veces en la misma página (de la portada a la tele) repetía las ventanas y los libros del reino. Ya no.

## Cómo se comprueba
- `node tests/el_reino.mjs`: qué archivos baja cada dirección, que el mundo sigue al recargar, que se vuelve, y que sin `reino.bin` queda la foto del reino.
- `tests/test_api.py`: `reino.bin` se sirve sin sesión, comprimido y para siempre con su `?v=`.
- **El de siempre, idéntico**: diez fotos (la portada de día, de noche y en el teléfono, los tres campamentos, la maqueta, la espalda, el río y la nieve) comparadas punto por punto con `main`.
