# 642 · Una sola manera de abrir y cerrar

**De la lista del [640](640-que-se-mueve-y-como.md):** las ventanas se cerraban de golpe (2), no salían de donde se tocaba (3), «Anotar» se borraba a medio cerrar (6), interrumpir una la reiniciaba (14), la foto de «Tu cuenta» llegaba tarde (15) y la hoja y el buscador brincaban (19). Es una sola pieza, y vale para las 57 ventanas sin que ninguna haga nada.

![«Tu cuenta» al abrir y al cerrar, antes y ahora, en monitor y en teléfono](../pulido-visual/642/abrir-y-cerrar.webp)

## Qué hace ahora una ventana
| Momento | Qué se ve |
|---|---|
| Al abrir | Sale de lo que se tocó: crece un poco y viene desde ahí. En el teléfono, una hoja sube del borde de abajo; una que llena la pantalla solo se aclara |
| Al cerrar | Vuelve a donde está ahora ese botón, más rápido de lo que llegó |
| A medio camino | Sigue desde donde iba, en los dos sentidos |
| Con prisa | **Cerrada es cerrada desde el primer instante:** lo que se ve irse no recibe toques y lo de debajo ya responde |
| Con un atajo de teclado | No hay sitio del que salir: viene del centro |
| Al arrastrar la hoja | El fondo se aclara con el dedo, y al soltar sigue bajando desde donde quedó |
| Con «ninguno», o con los importes ocultos | El estado final, sin nada en medio |

## Los tiempos y las curvas, con nombre
| | Cuánto | Para qué |
|---|---|---|
| `--m-corto`, `CORTO` | 160 ms | Irse, un botón |
| `--m-medio`, `MEDIO` | 260 ms | Llegar; una hoja que se va |
| `--m-largo`, `LARGO` | 340 ms | Una hoja que sube entera |
| `--m-llega`, `LLEGA` | frena | Todo lo que llega |
| `--m-va`, `VA` | acelera | Todo lo que se va |

Están en `styles.css` y en `movimiento.js`, y `tests/ventanas.mjs` comprueba que digan lo mismo. Son de la interfaz: la escena sigue con los suyos (`--t-…`, [39b](39b-el-tempo.md)).

## Cómo está hecho
- **`ventanas.js`** mira el atributo `open` de cada `<dialog>` y la mueve con `transform` y `opacity`. `close()` no se retrasa: el evento, el foco y lo que guarde cada ventana van cuando siempre.
- **La que se va lleva `data-se-va`** y conserva la forma que tenía abierta. Por eso una regla de la ventana abierta se escribe `#d-algo:is([open], [data-se-va])`.
- **`alIrse(d, fn)`** es para el `close` de una ventana que se vacía: lo que quita lo que se ve corre cuando ya se fue. Si se toca otra cosa antes, corre en ese momento.
- **Donde el navegador no sabe dejar una ventana cerrada encima (Safari)**, se le pone un `z-index` y un fondo propio. Si debajo hay otra abierta, ahí se cierra sin más: no hay forma de verla por encima.
- **La hoja de anotar** no es un `<dialog>`, pero usa los mismos tiempos y el mismo sitio de salida (`desdeElToque`).
- **La foto de «Tu cuenta»** se pide al acercarse al botón, al enfocarlo o al apoyar el dedo.

## Lo que se dejó y por qué
- **El gráfico ampliado y la orilla** ya tenían su paso: uno crece desde su tarjeta y la otra es la cámara del valle.
- **Las que llevan el valle dentro** (el recorrido, el antes y después, la película, la casa por dentro) se cierran sin salida: al cerrarse devuelven el valle a la portada, y solo puede haber una escena viva.
- **El valle no baja el ritmo mientras se mueve una ventana.** La ventana la mueve el compositor, no nuestro código; el valle pide 5 a 10 ms por cuadro aquí, y pararlo se notaría más que lo que ahorra.

## Cómo se comprueba
- `node tests/ventanas.mjs`: sale de donde se tocó y vuelve, sin saltos al interrumpirla, lo de debajo responde enseguida, con Escape y con su botón, sin `overlay` (el camino de Safari) y sin efectos.
- **Falta en un aparato real:** Safari de iPhone. Aquí se prueba su camino en Chrome.
