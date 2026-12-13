# Vida en la plaza

Último tramo de la [decimotercera expedición](219-decimotercera-expedicion.md), tras [la estación, el calendario y el cielo del pueblo](226-estacion-y-calendario.md).

| Campamento | Qué revisar |
| --- | --- |
| 232 | La iglesia, el kiosco verde y el teleférico al pie de la montaña |
| 233 | La gente que trabaja, sale de paseo o se encuentra en la calle |
| 234 | El pino, el nacimiento y la iluminación del 1 de diciembre al 6 de enero |
| 235 | Las cuatro paradas del paseo y sus celebraciones |
| 236 | El ciclo del año, el movimiento y el coste de dibujarlo |

## 232 · Una calle entre el atrio y el kiosco

La iglesia tenía sitio para 30 unidades, aunque la nave llegaba hasta la 41. Al reflejarla, las once sobrantes podían salir por el borde izquierdo. Con la luz del otro lado, el techo verde del kiosco tapaba la nave. Sus ventanas se pintaban después y parecían agujeros en la cubierta verde. La línea de foquitos cruzaba el rosetón y el primer soporte de la cabina caía dentro del arco de la campana.

La torre, la fachada y la nave en perspectiva caben en la misma parcela de antes. Las dos orientaciones y el reparto del atrio usan el mismo plano. La iglesia tiene teja curva, tambor de piedra, linterna bajo la cruz, vitrales y portón de dos hojas. En la glorieta, los arcos dejan libre el centro para la banda. El primer tramo de las luces une la linterna del kiosco con el farol más próximo. En la loma, dos apoyos propios sostienen el cable y la cabina sigue haciendo su recorrido en una sola capa.

- `node tests/test_lib.mjs` compara los contornos dibujados con la parcela en teléfono, tableta y escritorio, incluidas las dos direcciones de la luz. En el teléfono de referencia se conservan las casas y el límite de 120 nodos para el pueblo.
- `BLOQUE='campamento 32:' node tests/test_ui.mjs` comprueba la separación de la torre, el sendero y el viaje de la cabina, de 390 a 2,560 px.
- Los bloques `pulido del pueblo:` y `pulido de la iglesia y el paisaje bajo:` comprueban los tejados, el contacto con el suelo y el primer farol en Nochebuena.
