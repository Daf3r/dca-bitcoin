# 877 · Cuatro cosas de la pantalla

Las cuatro propuestas del [867](867-el-recorrido-de-la-familia.md), que el dueño aprobó. Son de la app normal: **el modo TV no cambia**. No dependen del mapa: valen en los tres.

| | Antes | Ahora |
|---|---|---|
| **El osito de la barra** | Al bajar quedaba encima de un título o de un botón | Se agacha detrás de la barra; arriba del todo vuelve a asomarse |
| **La tarjeta de una bandera** (computadora) | Tapaba a «Tú», medio camino y, con la de 100k, el saldo | Se abre a un lado de la montaña |
| **El número de la cima** | Blanco sobre nubes blancas | En tinta con el cielo claro, y blanco con el oscuro, igual que el saldo |
| **La frase del paseo** (teléfono) | Ocupaba media vista todo el rato | Se va sola a los cinco segundos; quedan el título y los botones |

## El osito
![Se agacha y vuelve a asomarse](877/el-osito.webp)

- Se agacha al pasar de 40 px y vuelve al bajar de 12: un roce no lo mueve.
- Al cambiar de pestaña asoma, lleva su luz caminando y se vuelve a agachar. Así no se pierde el paseo del 440.
- No se toca ni se lee (`aria-hidden`), así que no hay foco que perder.
- Con los efectos en «ninguno» cambia sin gesto.

## La tarjeta
![Los tres mapas a 1920 × 1080](877/la-tarjeta.webp)

`montana.js: aUnLado` mide lo que hay en la pantalla y escoge: a la derecha de las banderas y de «Tú»; a la izquierda si ahí tapa menos (en el remendado, donde el camino se va a la derecha); o por debajo de ellos si no cabe de otra forma. No pisa el saldo, el precio, la meta ni la barra. Al pasar de una bandera a otra se queda en su sitio, así que las flechas no se mueven debajo del puntero. Desde 1100 × 560; más chico, como estaba.

## El número
![Al amanecer, al atardecer y a mediodía con alto contraste](877/el-numero.webp)

Usa la misma señal que el saldo (`html[data-tinta]`, que `cielo.js` decide por contraste con el cielo de cada hora). El dibujo sin 3D ya lo hacía.

## La frase
![Se va y vuelve](877/la-frase.webp)

- `frase-paseo.js`. Vuelve al tocar el título, que lleva una flechita. Lo ya leído no reaparece cuando el cartel se rehace; una frase nueva, sí.
- **Para un lector de pantalla nunca se va**: solo deja de verse. Con el teclado en uso, o con el dedo encima, espera.
- El alto no se anima: se corren los botones y un trozo de placa del mismo color.
- El mirador del reino se queda como estaba, porque su cámara mide el cartel para encuadrar.
- Con los efectos en «ninguno» no hay valle en 3D, y por eso tampoco paseo.

## Lo que se probó
`tests/pantalla_del_pulido.mjs`: el osito a 1440 y 390 px y sin efectos; todas las banderas en los tres mapas, de 1110 × 620 a 1920 × 1080; el número a siete horas; y la frase, con su regreso y su espera. El gesto se miró cuadro por cuadro: en la primera vuelta la placa dejaba una franja oscura y el resplandor del farol salía antes que el osito.

**No se probó** en un iPhone ni con VoiceOver de verdad.

## Para el PR
Entrada de `cambios.js` (falta ponerla, va con el PR):
- «Al bajar por las tarjetas, el osito de la barra se agacha y ya no tapa lo que lees.»
- «En la computadora, la tarjeta de una bandera se abre a un lado y deja ver la montaña.»
- «En el teléfono, la frase del paseo se va sola. Toca el título y vuelve.»
