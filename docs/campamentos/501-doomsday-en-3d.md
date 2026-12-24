# 501 · «Doomsday» en el valle en 3D

El botón «Activar Doomsday» (en los retratos del valle) solo cambiaba la escena SVG: con el 3D encendido no hacía nada. Ahora el valle se queda en una noche verde, a cualquier hora.

- **El portal**, junto a la cumbre: un mundo a oscuras con su grieta de luz, el filo encendido y dos anillos. Su resplandor suma luz sin escribir alfa.
- **La torre Baxter**, en un islote del lago, a la izquierda; **el castillo de Latveria**, sobre su peñasco, a la derecha.
- Los fondos de pantalla («Portal») y el paseo de la tele usan una foto de esa noche: `foto-fondo-portal` y su `-alta`. El dibujo que tenían se quitó.

## Cómo está hecho
- `valle3d/fuente/incursion.js` modela las tres piezas y se arma la primera vez que alguien la activa: quien no la use no paga nada.
- La luz es `HORAS.incursion` (`horas.js`), una noche con el horizonte verde. `paisaje-3d.js` la pide en vez de la hora del reloj mientras `#montana` lleve `data-incursion`, y
  `incursion.js` avisa con `libro:incursion` al pulsar el botón.
- En un cuadro ancho, los sitios son fijos: libres del saldo, de las tarjetas y del teleférico a 1920. De pie, salen de la cámara de la portada, y el portal se cuenta desde la cumbre.
- La foto se rehace con `node postales.mjs fondos.json <carpeta>` (hora `incursion`) y `fotos.py`. Su miniatura es la última de `foto-luces.webp`.
- El respaldo sin 3D conserva su dibujo (`orillas.svg`).

Pruebas: `decima_cartas`, `novena_sala` y `tele_3d`.
