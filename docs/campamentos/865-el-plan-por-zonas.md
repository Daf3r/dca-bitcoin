# 865 · El plan, zona por zona

Lo que sigue después de los tres rincones ([860](860-el-rincon-de-la-laguna.md) a [864](864-los-rincones-corregidos.md)), si el dueño dice «así sí». **Es un plan: nada de esto está hecho.**

**La regla:** cada zona sustituye lo que hay. El mapa completo cabe en 3.6 millones de triángulos en la portada y el cuadro no pasa de un 10 % más que en la versión de partida, con todo hecho.

Cuánto ocupa cada zona se midió con una cuadrícula de 128 × 62 rayos sobre la portada de 1920 × 925. Los triángulos son los de un cuadro completo: la vista, la sombra y el reflejo. Los topes y los KB son estimados con lo que costaron los rincones.

| Zona | % de la portada (valle · reino · remendado) | Qué sustituye | Valle, miles | Reino, miles | Remendado, miles | KB por mapa | Turno |
|---|---|---|---|---|---|---|---|
| Prado y ladera baja | 17 · 18 · 12 | Las matas de bolitas y las flores sueltas, por el zacate en hebras y el suelo de los rincones | 480 → 440 | 362 → 360 | 440 → 400 | +1 | 2 |
| Lago, sierra y horizonte | 19 · 14 · 16 | Casi nada: menos caras en el castillo de la isla y el color del agua, igual al de la laguna | 232 → 230 | 345 → 320 | 296 → 290 | 0 | 7 |
| Roca y laderas altas | 9 · 18 · 16 | El liso de la ladera y los peñascos, por la piedra del río y de la puerta; en el reino, también los muros y las ventanas de arriba. La forma no cambia | 53 → 130 | 367 → 370 | 281 → 300 | +2 | 3 |
| Pueblo y plaza | 7 · 7 · 7 | Paredes, techos y puertas planas, casa por casa. Los vecinos y sus sitios no se mueven | 391 → 440 | 370 → 400 | 329 → 380 | +5 | 4 |
| Pinos y árboles | 5 · 3 · 2 | Los conos lisos y las copas de bolas, por ramas en capas; los de lejos, con la mitad de caras | 701 → 460 | 616 → 420 | 391 → 300 | +1 | 1 |
| Teleférico y escuela | 3 · 3 · 4 | La pintura lisa de las estaciones, la escuela y la pizarra, por madera y piedra con veta | 82 → 110 | 76 → 100 | 56 → 90 | +2 | 5 |
| Tren, muelle y faro | 3 · 3 · 3 | La piedra pintada del puente y del faro, por sillares con junta; se va lo que no se ve | 278 → 240 | 169 → 170 | 152 → 160 | +2 | 6 |
| **El mapa completo** | | Con todo hecho | 3027 → 2860 | 3407 → 3240 | 2961 → 2940 | +13 | |

- **El cielo** es casi un tercio de la imagen y se queda como está. Los osos (2 %) no se tocan. Los rincones hechos ocupan 3, 3 y 7 %.
- **Los árboles van primero** aunque ocupen poco: son lo que más pesa, y lo que se les quita paga lo demás.
- **El peso del archivo es lo justo.** El reino y el remendado están a menos de 1 KB de lo que pueden pesar sobre el valle (168 y 120, `tests/la_malla.mjs`). Lo nuevo va al archivo que comparten los mapas o reemplaza algo suyo. El pueblo es el único que podría no caber así: si pasa, se dice la cifra antes.
- **Quedan de reserva** unos 150 000 triángulos de los pinos de la derecha, que asoman al cuadro por una orilla, y 86 000 de lo que va dentro de la cabina del teleférico, que desde la portada mide unos veinte píxeles.
