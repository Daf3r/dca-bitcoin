# 476 · El modo foto

Idea 45 de [la próxima versión](../proxima-version.md). En el Modo ambiental, con el valle en 3D, un botón congela a todos: se mueven la cámara y la luz, se elige
el formato y se guarda. Sirve para el fondo de pantalla o para mandarla a la familia.

- **La foto es solo el paisaje**: ni saldo, ni reloj, ni letreros. Se hace en el aparato y no se manda a ningún lado; «Compartir» abre la hoja del sistema, si la hay.
- **Los formatos** (`modo-foto.js: dePantalla`): «Monitor» y «Teléfono» toman el tamaño de esta pantalla si va en ese sentido (hasta 3840 px de lado); si no, 1920 × 1080
  y 1170 × 2532. Además, cuadrada y postal.
- **Lo que se ve en el marco es lo que sale.** `montar.js: retrata` pinta solo el trozo de cámara del marco (`setViewOffset`) al tamaño pedido y vuelve a la pantalla en el
  mismo cuadro: no se nota.
- **Quieto** (`montar.js: congela`): el reloj del valle no avanza. La luz va con `pasaElDia`, así que a las diez de la noche siguen en la plaza los que estaban por la mañana.
- **La cámara** se coge al arrastrar o con la rueda, desde cualquiera de los siete lugares. Con el teclado: flechas para girar, más y menos para acercar.
- Con el dibujo no sale: ahí está «Explorar el valle». En la sala tampoco.

Prueba: `tests/modo_foto.mjs`.
