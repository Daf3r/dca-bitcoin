# 647 · De una pestaña a otra

**De la medida del [640](640-que-se-mueve-y-como.md), el número 7:** entre pestañas, lo de antes se cortaba, lo nuevo empujaba y «Resumen» brincaba. Al mirarlo cuadro por cuadro, ya con la cámara del lote 11 [563], salieron cinco causas.

| Qué se veía | Antes | Ahora |
|---|---|---|
| Un hueco vacío entre lo de antes y lo nuevo | de 2 a 4 cuadros | ninguno |
| En el teléfono, la barra de abajo brincaba | hasta 35 px | 0 |
| «Resumen» llegaba con un tirón | 14 a 16 px | 0 |
| La luz del dock llegaba antes que el osito, y él se daba la vuelta de un salto | 80 px de cuerpo | van juntos |
| La primera vez, lo que carga tarde empujaba | gráfico, 125 px; libro de «Historia», 319 px (540 en el teléfono) | 0 (en 320 px, un renglón) |

**Lo que cuesta.** El primer cuadro tras el toque sale igual que antes en un teléfono (unos 140 ms con el procesador frenado cuatro veces). A 1920 son 37 ms en vez de 30, porque pinta las dos pestañas a la vez.

![En el teléfono, de Gráficos a Resumen: antes y ahora](../pulido-visual/647/de-una-a-otra.webp)

Las cifras de la imagen son del libro de prueba.

## Cómo va
- **Lo de antes se va mientras lo nuevo llega** (`relevo.js`). La pestaña cambia en el mismo toque: para el dedo, para el código y para quien lee la pantalla, ya es la nueva. Las tarjetas que se veían se quedan 160 ms donde estaban, sin recibir toques, y se desvanecen hacia su lado. Son las mismas, no una copia: lo que se mueve dentro no vuelve a empezar.
- **Con prisa no se espera.** Se puede tocar otra pestaña a medio camino. Si se vuelve a una que todavía se estaba yendo, regresa desde donde iba.
- **Lo que entra de lado no ensancha la página.** Eran 16 px de más durante un instante, y en el teléfono el navegador recolocaba la barra.
- **Una tarjeta dentro de otra llega con ella.** Las de «Esta semana» tenían además su propio paso: venían del doble de lejos y el doble de tenues.
- **El farol y el osito van con el mismo tiempo y la misma curva** (`--pe-ms`, `--m-cambia`). A la pestaña de al lado tarda 0.38 s y a la última 0.56, y da de uno a tres pasos según el camino. Para ir hacia el otro lado se agacha tras la barra y asoma ya mirando hacia allá.
- **Lo que tarda ya tiene su sitio guardado:** el alto del gráfico, sus tres cifras, «Medir un tramo», el botón «Valor», el libro abierto y los renglones de su índice.

## Decidido
- **La cámara del valle no se toca.** La lleva su resorte [563]; aquí no hay otra transición encima. El contenido no la espera.
- **No se usa la transición del navegador** (`startViewTransition`). Para una pestaña obligaría a fotografiar la escena en 3D y a tapar un momento la barra.
- **La página no forma capa propia mientras dura el paso** (`z-index`, `transform` ni `opacity` en `.cuerpo`). La barra vive dentro de ella, y el fundido de abajo la tapaba entera. La prueba lo mira.
- **Lo que se va no lleva `inert`**: hace repasar los estilos de todo lo que hay dentro. Deja pasar los toques con `pointer-events`, que sale barato.
- **Un `:has()` sobre `.cuerpo` o una columna, con más selector detrás, sale caro**: cada cambio de pestaña repasaba la página entera. Los seis que había miran ahora solo a su vecino, `#capsulas:has(~ #diario…)`.
- **Con «Esenciales» solo se desvanece, sin correrse. Con «Ninguno», o si el aparato pide menos movimiento, el estado final.**

## Pruebas
`tests/relevo.mjs`, a 1920 y a 390, con la red lenta a propósito. Falla si aparece un cuadro casi vacío, si la barra se mueve un píxel o queda tapada, si la luz y el osito se separan, si algo que llega tarde empuja, o si al cambiar muy rápido queda algo a medias.
