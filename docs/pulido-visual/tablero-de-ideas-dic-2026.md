# Tablero de ideas (2 dic 2026): de dónde salió el pulido del nodo, los menús y la app

El dueño pidió buscar inspiración antes de rediseñar («veo mucha simpleza: buscamos que sea intuitiva y bien pro, moderna»). Esto es **solo inspiración**: no se copió ni una imagen, fuente, código ni marca; la app sigue sin recursos de terceros (CSP `'self'`). Las búsquedas fueron genéricas (ningún dato del libro, de la familia ni del nodo salió en ninguna consulta). Cada idea está traducida al lenguaje propio de la app: la montaña, los osos, el bronce del nodo, Fraunces y la «Hora dorada».

## Qué se miró
| Tema | Dónde | Qué dicen (resumen propio) |
|---|---|---|
| Navegación inferior en el móvil | Guías de diseño de barras de pestañas ([Smashing Magazine](https://smashingmagazine.com/2016/11/the-golden-rules-of-mobile-navigation-design), [UXPin](https://www.uxpin.com/studio/blog/mobile-navigation-examples/), [UX Planet](https://uxplanet.org/bottom-tab-bar-navigation-design-best-practices-48d46a3b0c36), [Visa Design System](https://design.visa.com/components/tab-bar/usage/)) | De tres a cinco destinos, icono **con** nombre, zona del pulgar, la activa evidente por más de una señal (forma, color y peso), respuesta inmediata al tocar |
| Datos de bloques y de la mempool | Lo que se escribe sobre los exploradores de bloques ([guía de visualización de la mempool](https://www.spark.money/tools/bitcoin-mempool-visualization-guide), [mempool.space en Wikipedia](https://en.wikipedia.org/wiki/Mempool.space), [el rediseño del explorador de Blockstream](https://cryptobriefing.com/blockstream-rebuilds-bitcoin-liquid-block-explorer/)) | El bloque como pieza física (un cubo), el tiempo de izquierda a derecha, las comisiones en bandas, y contención: pocos colores y números grandes |
| Tableros de finanzas | Artículos de tendencias de 2026 ([Ramotion](https://www.ramotion.com/blog/fintech-dashboard-design-examples/), [Onething](https://www.onething.design/post/top-10-fintech-ux-design-practices-2026), [Eleken](https://eleken.co/blog-posts/modern-fintech-design-guide)) | Una tarjeta responde una pregunta; jerarquía tipográfica fuerte; profundidad con sombras suaves y pocos bordes; el estado vacío explica qué habrá ahí |

Además, lo que ya se sabe de oficio (sin fuente concreta): los relojes y widgets de los teléfonos (un dato grande, un anillo que dice «cuánto falta»), los electrocardiogramas (un pulso es una línea con picos) y los tableros de estaciones de tren (filas con hora y destino).

## Ideas que se tomaron, traducidas
1. **El pulso es un pulso.** La tarjeta se llama «Pulso de la red» y no tenía ninguno. → Una **línea de latidos** de bronce a lo largo de la última hora: plana cuando no pasa nada y con un pico en el minuto de cada bloque; los bloques de piedra siguen encima. Es la firma de la tarjeta.
2. **Un anillo que dice cuánto falta.** De los widgets. → **El minutero**: diez cuentas de bronce, una por minuto desde el último bloque (la red apunta a uno cada diez), y **el porcentaje recorrido** en cada fecha de la red. Los anillos como tales no entraron: tres anillos más tres barras decían lo mismo dos veces.
3. **El bloque como pieza física.** De los exploradores. → Ya estaba (los cubos de piedra, el último de bronce). Se añade **la emisión**: cuántas monedas existen ya de los 21 millones y la recompensa de cada bloque, con las eras de los halvings como tramos de una barra tallada. Todo sale de la altura: no pide nada más al nodo.
4. **Contención de color.** → El bronce sigue siendo el único color del nodo; nada dice «bueno» ni «malo», ni las comisiones ni el ritmo.
5. **La pestaña activa, por más de una señal.** → En el dock la activa ya tenía fondo, peso, su dibujo lleno y la rayita; ahora además **se levanta un punto** (filo de luz y sombra corta) y todo **responde al tocar** (la pestaña y «Anotar» se hunden un punto). «Anotar» gana volumen.
6. **Respuesta inmediata al tocar**, en toda la app. → El botón secundario, «Guardar» y el selector de «Tu historia» se hunden al pulsarlos; la fila de «Movimientos» bajo el puntero se marca.

## Lo que no se tomó (y por qué)
- **Vidrio esmerilado y desenfoques** (muy de moda en barras flotantes): lo prohíbe el rendimiento medido en el iPhone (`backdrop-filter`).
- **Bandas de comisiones de colores** (verde a rojo): dirían «barato» o «caro». La app informa y no recomienda.
- **Bloques «proyectados»** (lo que viene en la mempool): pide más datos del nodo y es terreno de un explorador, no de un libro de familia.
- **Gráficos en vivo que se mueven siempre**: una sola animación pequeña por tarjeta, y solo con la tarjeta a la vista.
- **«Una tarjeta, una pregunta; el vacío explica»** aplicado a «Historia», «Tu cuenta» y las hojas: se miró y no se hizo en esta tanda (pide su campamento; ver el [50](../campamentos/50-cambios-grandes-al-paisaje.md), «Lo que no se hizo»).
