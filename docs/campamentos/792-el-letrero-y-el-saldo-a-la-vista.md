# 792 · El letrero y el saldo, a la vista

El jardín, las islas y la tarima del Reino llegaron juntos con la villa en
movimiento (772 a 791). En la revisión en imagen se vio que tapaban tres cosas
que se leen todos los días. Aquí se corrigen, sin quitar ninguna pieza.

## Qué pasaba

| Dónde | Qué tapaba | Ahora |
|---|---|---|
| Tele, Reino y Valle | Las jardineras escondían los centavos de «hoy valen»; los lupinos pisaban las letras de abajo | Las flores de ese tramo se guardan bajo el pasto cuando sale el letrero y vuelven cuando se va |
| Remendado, en la computadora y en la tele | Las islas de hielo y de lava quedaban detrás del saldo, de la hora y del precio | Flotan más abajo y más lejos, entre las nubes, debajo del texto |
| Reino, en la computadora y en la tele | La tarima quedaba pegada a la última cifra y a «sats»; con más cifras las pisaba | Flota a la derecha del castillo |
| Reino, en el teléfono y la tablet de pie | El rótulo «1 BTC» se montaba sobre la tarima | La tarima queda a la izquierda del rótulo |

![El letrero de la tele, antes y ahora](792/letrero.webp)

![El saldo en la computadora, antes y ahora](792/saldo.webp)

## Las flores que hacen sitio

`bancales.js` parte el jardín en tramos y `letrero-tele.js` dice cuánto se
guarda cada uno (`guarda`, de 0 a 1). Con el letrero en su claro de siempre se
guarda el de la izquierda; en el claro de la laguna, los dos. Las plantas bajan
antes de que asomen las tablas, y su sombra en el suelo se va con ellas.

Cada mapa siembra distinto, así que el corte no es un número fijo: `cortes`
busca el claro entre dos matas más cercano, para que ninguna quede partida.
No se agregó ninguna malla ni ningún dibujo.

## Por qué la tarima va a la derecha

El saldo crece hacia la derecha con cada cifra y la regla es que nada lo toque,
con cualquier saldo. Entre el saldo y el castillo no hay un sitio que valga
para todos; a la derecha del castillo sí, y ahí ninguna letra llega. Se miró
con once cifras. También queda a más de nueve metros de todos los vuelos de la
cámara hasta «Tú» (681) y fuera de la ruta del globo, que antes pasaba debajo.

Con el teléfono acostado baja unos metros, porque en esa esquina va el precio.
De pie queda a la izquierda del rótulo de la cima; los teléfonos bajitos dejan
más sitio a ese lado y ahí se corre un poco más. La proporción que cuenta es la
de la escena (ancho entre alto sin la barra), no la de la pantalla.

## Cómo probarlo

- `node tests/paisajes_de_la_villa.mjs`: ninguna mata partida y nada delante de
  las tablas en los tres claros, en los tres mapas.
- `node tests/mirador_del_reino.mjs`: la tarima entera, a la derecha del
  castillo y dentro del lienzo, en cinco proporciones.
