# Campamento 436 · Los cuatro de la montaña (22 dic 2026)

Los tres de la cumbre y «Tú» pasan al dibujo de los vecinos ([435](435-osos-del-valle.md)), y también la familia cuando baja a jugar a la plaza. El dueño eligió los dibujos en el boceto y pidió: «Pasa los cuatro a la app».

## Decidido (no se vuelve a preguntar)

- **Todos los osos son blancos.**
- **El de la izquierda** (`mameluco`) lleva **solo una camisita**: sin nada abajo y sin copete.
- **El chiquitín** (`chico`) va **sin ropa**, todo blanco. Conserva su mechón.
- El grande lleva abrigo, banda y botas. «Tú» lleva la mochila y el traje de su campamento.
- **La cumbre y la bandera de la meta no se tocan**: los osos ocupan el sitio de siempre.
- **Sin motor siguen los de siempre**, con las mismas condiciones del 435.

## Cómo funciona

`montana.js` sigue dibujando el SVG y decidiendo qué hace cada uno (relevos, traje, dormir, celebrar). Lo nuevo lee esas mismas clases y las pinta encima. Nada se decide dos veces.

| Archivo | Qué hace |
|---|---|
| `arte-cumbre.js` | Los cuatro, en tres vistas: `figura` (en la montaña, sentados) y `enLaPlaza` (de pie). Trajes de los campamentos, mochila con parches y lo que llevan en la mano |
| `cumbre-viva.js` | `montarOsos`: un lienzo para la familia, otro para «Tú» y otro para el eco de hace un año. `posturaCumbre` y `posturaTu` dan los gestos |
| `motor.js: acompanar` | Avisa después de cada cuadro de la sierra: los osos usan ese mismo reloj, sin otro bucle |
| `osos-calle.js` | En la plaza, `familiar` da el dibujo nuevo a guía, grande, mameluco y chico. Lo que llevan lo sigue pintando `arte-recreo.js` |

- **El relevo.** Con el primer cuadro pintado, `.montana[data-osos="motor"]` esconde los osos del SVG. Si el motor se retira, la marca se quita y vuelven.
- **Dentro de la montaña.** La familia usa la talla más grande que cabe con aire (1, 0.92, 0.84 o 0.77 de la suya). En el teléfono puede salir más pequeña que en el monitor.
- **Los gestos.** Cada once segundos, uno hace un gesto corto; los demás respiran. Un relevo, una celebración o la noche mandan sobre eso.
- **El compás.** Quietos se pintan uno de cada dos cuadros de la sierra; andando o celebrando, todos.
- **La carpa** esconde a «Tú», como antes. Las zetas buscan un sitio que no tape ninguna cara.

## Coste

En este servidor, sin tarjeta gráfica: pintar a los cuatro, 1.1 ms cada vez a 1920 × 1080 y 0.64 ms a 390 px con triple densidad (quietos, uno de cada dos cuadros). Prepararlos cuesta unos 28 ms, una vez, después de que la montaña ya se ve. No añade nodos a la escena, solo tres lienzos.

## Pruebas

`tests/diecinueve_osos.mjs`: las figuras sin `style` en línea; blancos; el de la camisita sin copete ni nada abajo; el chiquitín sin ropa; gestos por turnos; tallas; un solo juego de osos a la vista; carpa, ocaso y vuelta al SVG.

Sin probar aquí: una tarjeta gráfica real con la app completa y Safari de iOS.

## Queda para otro campamento

Los osos de las tarjetas (Próxima parada, Constancia, Diario, Observatorio, Álbum, película) y los de la montaña sin motor siguen con el dibujo anterior.
