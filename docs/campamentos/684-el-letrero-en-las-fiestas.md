# 684 · Dónde se planta el letrero en las fiestas

El letrero de la tele ([680](680-la-tele-despejada.md)) se planta donde no le tapa el cuerpo a nadie. El valle sabe qué hay esa noche en el prado y le dice en cuál de sus tres claros cabe; la app solo pregunta.

![La fogata, las Gemínidas y el circo; abajo a la derecha, la fogata en el reino](../pulido-visual/680/fiestas.webp)

| Claro | Cuándo | Por qué |
|---|---|---|
| `a`, bajo la plaza | casi siempre | el prado queda libre |
| `b`, junto a la laguna | los viernes de fogata y las noches de las Gemínidas | la leña y el osezno, o la manta de los tres, están justo en el otro |
| `c`, un paso a la izquierda | la semana del circo | el público de la función llega hasta el borde |
| ninguno | una fogata en la semana del circo | los dos lados están ocupados: los datos suben al cielo, bajo el saldo |

- **Pasa de un claro a otro** sin que falte un dato: se hunde en uno y brota en el otro, y mientras tanto no se escribe nada en el cielo.
- **Los animales del claro esperan.** Esa semana, y con el letrero junto a la laguna, quedarían justo detrás: en la tele no salen al prado hasta que se quita. El perro, el gato y los de la plaza siguen igual. En la portada no cambia nada.
- El resto del año (posada, desfile, bombas, cohetes, fin de año, Semana Santa) no hay que moverlo: todo eso pasa en la plaza o en el cielo.

## Dónde está
`valle3d/fuente/letrero-tele.js: CLAROS`, `montar.js: tele.claro` (cuál toca) y `tv-letrero.js: planta`. `tests/calendario_tele.mjs` recorre los 171 ratos distintos del año en los tres mapas y mide cuánto le tapa el letrero a cada oso: nunca más del 12 % (un pie).
