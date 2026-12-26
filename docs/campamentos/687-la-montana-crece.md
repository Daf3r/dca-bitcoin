# 687 · La montaña crece, en la tele

Al pasar de 100 mil, de 1M, de 10M o de 1 BTC la montaña se rehace: la cumbre es la siguiente potencia de diez y «Tú» queda más abajo. La app lo hacía en cuanto entraba la compra, así que en la tele el valle se desmontaba justo cuando la cámara iba a salir: no había vuelo y se veía el dibujo unos segundos.

![La meta, la fiesta y el fundido a la montaña nueva](../pulido-visual/680/crece.webp)

- **Ahora crece al final.** «Tú» llega a la cumbre de la montaña de siempre, sale la cifra, la cámara alza la mirada («Se llegó a 1M»), se acaba la fiesta y entonces sale la nueva.
- **De una a otra se pasa con un fundido.** La última imagen de la montaña vieja se queda encima mientras se arma la nueva, y se va en segundo y medio. El saldo no se mueve y el letrero sale ya plantado.
- Si no hubo vuelo (la tele dormía, o había otra cosa a la vista), la montaña cambia enseguida, con el mismo fundido.
- Fuera de la tele todo sigue igual.

## Lo que apareció al mirarlo
- **Al llegar a 1 BTC la fiesta se cortaba al empezar**, y quedaba como ya vista: la familia no la veía. El saldo, con una cifra más, cambia de alto, y la escena se vuelve a dibujar cuando acaba la subida; ese aviso no volvía a mirar si mientras tanto había empezado la fiesta. Ahora espera (`pintar.js: redibujar`).
- **Los textos del letrero se encimaban en el fundido, y la escena caía 21 px más abajo.** La montaña nueva se armaba con el letrero en otro turno, sin contar la franja de los botones y con el vaivén de la cámara desde cero. Ahora la tabla no gira mientras dura (`tele.quieta`), la nueva dice lo mismo que la vieja, y el encuadre y el reloj pasan de una a otra: caen a menos de dos píxeles.
- **El fundido duraba un cuarto de segundo**, y el del saldo también: una regla de «Recorrer el valle» pesaba más que las de la tele. Ahora duran 1.6 y 0.9 segundos.

## Dónde está
`app/static/paisaje-3d.js: creceLuego` y `tele.crece` (`tresd.js`), que le dice al letrero que se espere. `tests/crece_tele.mjs` llega a 1 BTC con la tele encendida y comprueba el orden: vuelo, meta, fiesta entera, foto y montaña nueva. También que los dos letreros digan lo mismo, que las dos montañas caigan en el mismo sitio y que la hora y el precio nunca se lean a la vez en el cielo y en el letrero.
