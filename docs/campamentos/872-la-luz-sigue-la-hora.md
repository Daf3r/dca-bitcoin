# 872 · La luz sigue la hora

El dueño deja el valle abierto en la tele casi todo el día, y el paisaje tiene que verse bien a toda hora. Hasta aquí había cuatro luces fijas (amanecer, día, tarde y noche) y se pasaba de una a otra en 2.4 segundos: de las 7:00 a las 16:30 nada cambiaba.

**Estado: está en la rama y se enseña primero en el valle.** El reino y el remendado la reciben por lo común; falta darle a cada uno sus colores y mirarlos.

![De 5:00 a 23:00, hora por hora](872/horas.webp)

![De 16:00 a 19:25, cada cinco minutos](872/atardecer.webp)

## Qué cambia
- **Los cuatro momentos de siempre quedan iguales**, cada uno a su hora: 5:37 a 6:24, 10:00, 16:33 a 17:48 y desde las 19:30. La prueba los compara número por número.
- **Entre ellos hay seis nuevos**: la madrugada (4:24), el alba rosada (5:07), la mañana de sol bajo (7:36), el mediodía alto (12:12), la tarde dorada (15:24) y la hora azul (18:36). El alba está porque la noche y el amanecer, mezclados, daban gris.
- **El sol y la luna se mueven.** Salen por la derecha, suben y se esconden por donde salieron, que es el lado desde donde mejor se ve el valle. La luna sale por el mismo lugar y viaja al suyo, así que nunca hay relevo a la vista. Con ellos cambian la dirección y el largo de las sombras, el brillo del lago y el lado encendido de las laderas.
- **Con lluvia**, al caer la tarde las nubes dejan pasar algo del color de la hora. Antes, a las 17:30 llovía con luz de mediodía.

## Lo que no se toca
- Lo que pregunta por la hora en cuatro clases (faroles, ventanas, animales, sonido, guiones, los colores de los paneles) cambia cuando cambiaba.
- **El cielo cruza de claro a oscuro justo cuando la app cambia el color de las letras** (`cielo.js: tinta`): a las 5:01 y a las 16:30. Por eso esas dos llaves van donde van. Donde va el saldo, la letra nunca se lee menos que en la tarde de siempre.
- Las fotos y las herramientas piden «dia», «tarde» o «noche» y reciben lo mismo de antes. Si piden un número, reciben la luz de esa hora (`cuadro({ horas: [15.5] })`, o `--horas 15.5` en `rincones.mjs`).
- La película y «Un día en medio minuto» siguen con su propio sol, que cruza por encima de la montaña (`horas.js: luzDelPaso`).

## Cómo está hecho
- `luz-del-dia.js`: `MAS` son los momentos nuevos, escritos como lo que cambia de uno de `horas.js`; `LLAVES`, a qué hora va cada uno; `SUBE` y `CORRE`, por dónde va el sol. `luzDeLaHora(h)` mezcla los dos vecinos.
- En `montar.js`, `deAhora()` da la luz del reloj, y la de la franja si alguien pide otra (el Modo ambiental, la incursión). Se recalcula **cada cinco segundos**, con números y sin tocar una forma. Si el reloj brinca más de doce minutos, se pasa de una a otra en 2.4 segundos, como siempre.
- Sale de `cielo.js: hora()`: a la misma hora, todos los aparatos ven lo mismo.

## Lo que se midió
En cinco segundos, lo más que cambia un color es 1.3 tonos de 255, y la sombra gira a lo sumo 0.06 grados. En la plaza, con el encuadre de la tele, entre un paso y el siguiente cambian más de seis tonos el 0.15 % de los puntos. No hay ni una llamada ni un triángulo más.

`tests/la_luz_de_la_hora.mjs` revisa, en los tres mapas, los cuatro momentos, el tamaño de cada paso, que el sol y la luna no brinquen y que la letra se lea.

## Lo que falta
- Verlo un día entero en la tele de verdad.
- Los colores propios del reino y del remendado.
