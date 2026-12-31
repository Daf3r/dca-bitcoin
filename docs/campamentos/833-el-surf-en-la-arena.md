# 833 · El surf en la arena

Lote 31, segunda entrega. El juego propio de la montaña tortuga, como las espadas del reino o el avioncito del valle (`juego-propio.js`, `hermanos-3d.js: PROPIO`).

Hay cuatro tablas en la arena y ninguna ola. Puppy avisa «ahí viene», los cuatro brincan a su tabla, se agachan, abren los brazos y aguantan; hay tres olas por vuelta. A media vuelta el más chico le presta su tabla a Puppy y es él quien avisa. Al final celebran todos. Dura 57 segundos y vuelve a empezar.

- **Los pies van sobre la tabla**, no dentro: se cuenta su alto (19 cm).
- **La mata que crecía ahí se quitó** (`flora-suya.js: LIBRE`).
- **El archivo de los juegos pesa un poco más aquí**: 54 KB contra 52 del tope de los demás, porque lleva también las dos escenas de Puppy. `los_cinco_juntos.mjs` tiene un tope propio para la tortuga.

## Medir un rato de los hermanos
```bash
MUNDO=tortuga node valle3d/movimiento.mjs --fino rato=surf            # o pozas, nacen, cuerda, pesca, espadas…
MUNDO=tortuga node valle3d/movimiento.mjs --fino rato=nacen:2027-03-03
MUNDO=tortuga node tests/los_cinco_juntos.mjs
```
`rato=` es nuevo y sirve en los cuatro mapas: mide pasos, manos y saltos de los cinco en ese rato, el día que se le pida.
