# 693 · Una compra con los hermanos de camino

Lote 21, dentro del D2. Dos arreglos que quedaron del lote 22: los tres hermanos se le cruzaban a «Tú», y la orilla del mundo remendado pesaba de más.

## El fallo
A las 7:30 los tres bajan a saludar a «Tú», y entre las 8:15 y las 8:28 vuelven a casa. Si en ese rato se guardaba una compra, «Tú» subía por el mismo camino y les pasaba por encima. Ocurría en los tres mapas.

## Qué hacen ahora

| Cuándo llega la compra | Qué hacen |
|---|---|
| Todavía no salen de su nieve | Esperan, y salen ya hacia donde él va a quedar |
| Van bajando y se van a cruzar con él | Se voltean, suben delante de él y lo saludan arriba |
| No caben los cuatro (cerca de su nieve) | Corren a su casa y lo saludan desde ahí |
| Vuelven a casa y él les viene detrás | Siguen corriendo delante hasta que se detiene |
| Van y vienen sin tocarlo | Siguen con lo suyo |

![En el valle: el de la camisita llega a su lado y saluda; el guía baja detrás](../pulido-visual/693/los-siguen.webp)
![En el remendado, con una compra grande: lo saludan desde su nieve](../pulido-visual/693/se-quedan.webp)

- Nadie se voltea de golpe: giran poco a poco (`tres.js: P.giro`).
- El guía, que lleva al chiquitín a hombros, deja más aire en las vueltas cerradas.
- Todo sale de `tres.js: cruce` (¿se van a encontrar?) y `atiende` (dejan su camino y lo siguen). `tres-camino.js: metroDe` dice en qué metro del camino está cada uno.

## El peso de la orilla remendada
Nochebuena a las 20:00, desde la escalinata, con los guardianes y los tres hermanos.

| Qué | Antes | Ahora | Tope |
|---|---|---|---|
| Triángulos en la orilla, 1920 × 1080 | 3.70 M | 3.55 M | 3.6 M |
| Llamadas en la orilla | 284 | 274 | 320 |
| Triángulos en la portada | 3.47 M | 3.41 M | 3.6 M |
| Peor cuadro al ir, 844 × 390 | 377 | 335 | 320 |
| Peor cuadro al volver, 844 × 390 | 440 | 353 | 320 |

- La milpa no se refleja en el agua: de noche cambian 423 puntos de la pantalla, y no se nota.
- Quien no sale en el cuadro solo se dibuja para la sombra si su sombra entra.
- Lo pesado se refleja desde la mitad del lago, no desde el principio.
- Cuando se rehacen todas las sombras a medio vuelo, el reflejo espera un cuadro o dos.

**Se queda así:** en el remendado, tres cuadros sueltos a la ida y uno a la vuelta pasan de 320. Es cuando se rehacen las sombras de una vez. El valle y el reino no pasan de 319.

## Un arreglo pequeño
Cuando el letrero de «Tú» cambiaba de lado, la cifra de la próxima etapa miraba de dónde salía y no a dónde iba, y quedaba un momento debajo. (`rotulos-3d.js: ladoEtapa`)

## Cómo se comprueba
- `node tests/los_tres_hermanos.mjs`, con `MUNDO=reino` y `MUNDO=remiendo`: en cada mapa, cinco o seis compras «a la mala hora». Nadie queda a menos de un metro de otro ni salta más de cuatro en un cuadro.
- `sombras_vuelven`, `un_dibujo`, `orilla_viva`, `los_rotulos`.
- **Quedan cinco casos raros**, de 92 compras probadas por mapa:
  - Dos roces de menos de un metro en el valle: al anular una compra muy grande, y en la vuelta cerrada de la cueva a las 8:28.
  - Tres pasos de 5 a 7 metros en un cuadro (dos en el reino, uno en el remendado), al anular una compra muy grande justo cuando ellos vienen.
- **Falta** verlo con tarjeta gráfica, en un iPhone y en la tele.
