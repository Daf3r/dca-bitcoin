# 687 · La montaña crece, en la tele

Al pasar de 100 mil, de 1M, de 10M o de 1 BTC la montaña se rehace: la cumbre es la siguiente potencia de diez y «Tú» queda más abajo. La app lo hacía en cuanto entraba la compra, así que en la tele el valle se desmontaba justo cuando la cámara iba a salir: no había vuelo y se veía el dibujo unos segundos.

![La meta, la fiesta y el fundido a la montaña nueva](../pulido-visual/680/crece.webp)

- **Ahora crece al final.** «Tú» llega a la cumbre de la montaña de siempre, sale la cifra, la cámara alza la mirada («Se llegó a 1M»), se acaba la fiesta y entonces sale la nueva.
- **De una a otra se pasa con un fundido.** La última imagen de la montaña vieja se queda encima mientras se arma la nueva, y se va en segundo y medio. El saldo no se mueve y el letrero sale ya plantado.
- Si no hubo vuelo (la tele dormía, o había otra cosa a la vista), la montaña cambia enseguida, con el mismo fundido.
- Fuera de la tele todo sigue igual.

## Dónde está
`app/static/paisaje-3d.js: creceLuego` y `tele.crece` (`tresd.js`), que le dice al letrero que se espere.
