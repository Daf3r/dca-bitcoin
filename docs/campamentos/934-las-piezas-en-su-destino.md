# 934 · Una sola copia al juntar las piezas

B3 conserva la forma, los materiales y la animación. Cambia cómo se construyen las mallas que agrupan piezas móviles. La primera comparación es con `b74d8ba6`. Tras la integración de A se repitió el cotejo de mallas con `3465d8c8`.

## Qué se repetía

En `vecindad-junta.js`, cada vecino se copiaba entero para sumar la cantidad de huesos de los vecinos anteriores a su índice de hueso. La unión hacía otra copia de las posiciones, las normales, el color y la ropa, aunque esos datos no necesitaban la primera. Además, los índices del contorno se reunían en una lista intermedia de números.

En `una-pieza.js`, al encontrarse por primera vez un material pendiente de compilar, se construía un grupo, se pedía su programa y se destruían la geometría y el esqueleto temporales. Las piezas se seguían dibujando por separado hasta que estuviera listo. Después se volvía a construir el grupo.

## Qué se ensaya

1. Se conservan los moldes originales. Three r188 copia los atributos directamente al almacenamiento final mediante `mergeAttributes`. Ahí se desplaza el índice de hueso de cada vecino. El contorno sigue compartiendo las posiciones con la piel.
2. `indicesJuntos` reserva la longitud exacta y escribe primero las caras que proyectan sombra y luego las demás, con los mismos desplazamientos de cada pieza. El contorno conserva su orden. Si sobran posiciones al final, el índice solo usa 32 bits cuando las caras llegan al valor reservado 65 535. La elección sigue el criterio de `three/src/utils.js`.
3. En la consulta de un programa nuevo se presta la primera geometría del grupo con la clase y el material que se van a usar. No se desecha el molde prestado. Las piezas continúan sueltas mientras se prepara el programa. Cuando está listo se vuelve a mirar quién sigue presente y se construye la unión real. No se reutiliza una lista de prendas que podría haber cambiado.
4. La lógica para decidir qué se dibuja junto, cuándo se separa y cómo se actualiza cada hueso sigue intacta. También se conservan la inversión de caras al reflejar una pieza, los pesos y la escala de las normales del contorno.

## Cómo intentar romperlo

```bash
ANTES=../referencia node docs/campamentos/934/sondas/uniones.mjs
```

[La comparación](934/sondas/uniones.mjs) contrasta el índice de color y de sombra con la concatenación de Three y una reordenación independiente. Incluye 40 combinaciones con y sin separación de sombras, 65 534, 65 535 y 65 536 posiciones, índices dispersos y contornos que no llegan al último punto.

Al pasar la ruta de la referencia se comprueban también 14 estados de mallas y esqueletos. Hay piezas sin índice, escalas invertidas, materiales de dos orientaciones, prendas con huesos, ocultación, movimiento, altas y una segunda unión de los once vecinos. Se cotejan los bytes de los atributos y de los índices, las matrices de los huesos, sus inversas, las capas y las sombras. Se comprueba además que los moldes no quedaron modificados.

Los 40 casos y los 14 estados coincidieron con las dos bases. En el conjunto sintético, las posiciones entregadas a `setAttribute` mientras se agrupaban bajaron de 495 104 a 327 488. La reducción del 33,9 % corresponde a estas uniones. En la escena completa del Valle, la reducción de posiciones entregadas fue del 4,1 % ([933](933-donde-se-arman-las-formas.md)). Ninguna cifra mide el tiempo ganado.

## Cómo repetir B3

El [parche de las uniones](934/sondas/uniones.patch) contiene los tres archivos de fuentes que se usaron en B3. Se conserva para reproducir la prueba. La [comparación en la computadora de destino](935-la-calle-detras-de-la-foto.md#qué-decidió-la-prueba-en-la-computadora-de-destino) descartó B3. Véase la [preparación de las dos copias](935-la-calle-detras-de-la-foto.md#repetir-los-ensayos). Para probar solo B3 con su tamaño propio se aplica únicamente el parche de las uniones y se ejecuta `uniones.mjs`. Para comparar también B4 se aplican los dos. La prueba de la calle requiere el segundo.
