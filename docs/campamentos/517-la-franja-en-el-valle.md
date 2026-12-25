# 517 · La orilla, dentro del valle

El sitio de las paradas: una franja de prado, sendero y agua al otro lado del lago, con la montaña detrás. La portada no cambia.

## Cómo está hecho
- **La cámara no se mueve; se desliza la franja.** Por eso la montaña queda siempre en el mismo sitio del cuadro, mirando cualquier lugar. La franja está en
  `X0 = 18`, `Z0 = 217` (`valle3d/fuente/orilla.js`) y su metro 0 es el centro del primer lugar.
- **Los lugares encajan.** Cada uno mide 18 o 36 metros y trae su suelo, su agua, su tramo de sendero, sus plantas y su letrero. En los bordes, el suelo de dos
  vecinos sale de la misma cuenta y coincide. Antes del primero y después del último hay prado.
- **Solo está armado lo que se ve**, más uno de reserva a cada lado. Se arma por pasos (`prepara(ms)`): en los ratos libres con el valle ya en pantalla, y nunca
  mientras la cámara viaja. Si alguien va antes de tiempo, la cámara espera a que esté. Tres lugares cuestan 0.3 s en el teléfono y 0.6 s en el PC, en
  trozos de unos milisegundos. Al llegar a una parada solo se arma la que asoma: lo que no cambió se queda.
- **«Tú» es uno solo.** A medio vuelo deja de estar en la montaña y aparece en la orilla, con el traje de su última parada.
- El camino del agua: la costa del valle (`terreno.js: COSTA`) se cortó en curva para que el lago se vea entre la plaza y la orilla. Desde la portada no se nota:
  cambia menos del 0.4 % de los puntos, y son brillos del agua.
- El sol alumbra lo que se mira: en la portada, el valle; en la orilla, la franja y el valle (`montar.js: abarca`).

## Lo que se ahorra
El tope son 320 llamadas de dibujo por cuadro, y la orilla suma dos paisajes. Para que quepa:
- La ropa y el gorro de Navidad de los osos de la orilla van **cosidos** (`oso(…, { con })`): cada uno sigue siendo dos mallas.
- Los halos, el resplandor de la brasa y las sombras de los pies son una sola pieza para toda la franja.
- Nada de la orilla se refleja en el lago, y su suelo no da sombra.
- Desde la orilla, el pueblo queda a más de cien metros: los ositos, las matas y lo que mide menos de tres metros no dan sombra ni se reflejan
  (`montar.js: deLejos`). Al volver, todo queda como estaba.
- **Quien queda fuera del cuadro no se dibuja**, y su sombra tampoco (`orilla.js: cuadro`). Cuánto cabe depende de lo lejos que está cada uno, así que nadie desaparece a la vista.
- **De lejos, los osos del pueblo van sin contorno.** Si estando en la orilla llega algo al pueblo (el tren, el circo), se le aplica lo mismo (`montar.js: revisa`).
- **Lo que mide menos de setenta centímetros** (la mecha de una vela, una copa) no se dibuja desde tan lejos; su resplandor sí (`montar.js: chispa`).

Se probaron los 119 momentos del pueblo vistos desde el vado, de noche, con la acampada y pantalla ancha. En el orden en que pasan de verdad, lo peor son **313** llamadas, la noche del 24 en la misa. Antes de los tres últimos puntos, con las visitas del tren, eran 343.
Lo recién salido a la plaza se mide otra vez cuando ya llegaron todos: mientras crece, aún no se sabe cuánto ocupa.

## Pruebas
`PARTE=orilla node tests/valle_3d.mjs` recorre los ocho lugares, de pie y a lo ancho, con y sin Navidad: ninguno pasa de 320, nadie le tapa la cara a otro, el
letrero de la que sigue cabe y no tapa a «Tú», y al volver a pasar no quedan piezas de más. `PESA=1` enseña lo que pesa cada uno.
