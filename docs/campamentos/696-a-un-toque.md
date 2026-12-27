# 696 · A un toque

Lo que salió de la portada [695](695-la-portada-despejada.md) y no se leía en ningún otro sitio.

- **El cambio desde ayer** va en la ventana del precio, debajo de la cifra (`#dpr-ayer`, en `precio.js`). Compara con el cierre de ayer que ya trae `/api/historico`; si no lo hay, el renglón no sale. Antes esa ventana solo decía 7 días, 30 días y un año.
- **Cuántas compras van**, junto al título de Movimientos (`#l-cuantas`, en `lista.js`). Es el total del libro: no cambia al filtrar la lista. En el teléfono va debajo del título, para que «Mes» siga en su renglón y la lista no baje.
- **Los números de las banderas** (100k, 1M, 2.5M…). A la vista quedan «Tú» y la meta. Los demás salen todos juntos al pasar el ratón por una bandera, al llegar a ella con el teclado o al tocarla, y se van solos. Es igual con el valle en 3D, con el dibujo y con la foto del reino.
  Salen juntos porque la montaña se entiende comparando alturas, no de una en una.

La ventana del precio se abre desde donde se tocó. En el monitor el precio está abajo, así que se abre hacia arriba.
