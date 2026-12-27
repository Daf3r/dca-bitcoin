# 695 · La portada, despejada

El 26 dic 2026, después de aprobar la [tele despejada](680-la-tele-despejada.md), el dueño pidió lo mismo para la portada. Escogió la propuesta B, el letrero, entre [tres](../pulido-visual/portada-despejada/LEEME.md).
**Decidido el 26 dic 2026: la B, con dos tablas y sin la variante. No se vuelve a preguntar.**

![Antes y después](../pulido-visual/697/antes-y-despues.webp)

## La regla
**En el cielo va solo tu saldo y lo que vale.** Lo demás está en el paisaje o a un toque, y nada se dice dos veces. Quien quiera añadir algo arriba tiene que quitar otra cosa.

## Dónde quedó cada cosa

| Antes en la portada | Ahora |
|---|---|
| La marca, tu nombre, tu saldo, el ojo y la unidad | se quedan |
| Lo que vale y la ganancia | se quedan, en texto y sin cápsula |
| «Buenos días, …» | se quitó: tu nombre ya está al lado. Sale los días que dice algo, como un cumpleaños |
| El precio de 1 BTC | en la tabla de arriba del letrero; en el teléfono, arriba a la derecha y sin tarjeta [697](697-el-letrero-del-prado.md) |
| De quién es el precio, hace cuánto llegó y el cambio desde ayer | al tocar el precio [696](696-a-un-toque.md). En la portada, solo si el precio es viejo o falta |
| «Faltan … sats para …» | una sola vez, en el letrero |
| Costo promedio | al tocar el precio |
| Racha | bajando un poco, en «Constancia» |
| La línea pequeña de la ganancia y «Ya realizaste …» | en Gráficos, «Resultado» |
| Compras (cuántas) | en Movimientos, junto al título [696](696-a-un-toque.md) |
| 100k, 1M y 2.5M en la montaña | la bandera se queda; el número sale al señalarla [696](696-a-un-toque.md) |

Los cálculos y los datos no cambiaron. Anotar una compra cuesta los mismos toques.

## Por qué está hecho así
- **El precio y la parada son los mismos elementos de siempre** (`#cotizacion` y `#m-parada`): cambia dónde se ponen. Por eso el lector de pantalla los lee en el mismo orden, y la ventana del precio y la orilla se abren igual.
- **La ganancia va en `.saldo`, en un renglón con lo que vale.** Con saldos muy grandes baja al siguiente. El saldo y el valor nunca se abrevian.
- **A quien solo mira** se le dice «Saldo del libro» y quién lo anota.
- En una tableta acostada la montaña queda al lado del saldo, no debajo: con el cielo más libre, la cumbre se le venía encima.

## Dos fallos que ya estaban
- **Al girar el teléfono con la orilla abierta, un renglón se montaba sobre el saldo.** Le pasaba a quien solo mira. La causa era que ese renglón estaba puesto a mano sobre la escena, con medidas de un solo tamaño. Ya no existe.
- **En el reino sin 3D, tres banderas no recibían el toque** porque otro botón les quedaba encima.

Los dos los vigila `tests/portada_despejada.mjs`.
