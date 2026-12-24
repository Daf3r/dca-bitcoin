# 500 · Lo que quedaba dibujado

La última ronda de [todo en 3D](../todo-en-3d.md): los dibujos que solo salían al abrir una ventana.

- **Los refugios por dentro** (`interiores.js`): doce cuartos modelados (`valle3d/fuente/cuartos.js`, `cuartos.json`) con la ventana transparente. Detrás va el lago a la hora
  que sea: `vista-lago.js` tiene siete cielos y funde el de ahora con el que viene.
- **El cielo de hoy** usa el mismo lago; el mirador dibujado se retiró.
- **La postal de una invitación** (`postal-valle.js`) es la foto de la entrada con el osito de cada momento: el cartero, los que saludan, el dormido.
- **«Siguiente paso»**, con una o dos compras, lleva un mapa de papel doblado (`pz-mapa`).
- El rótulo de la montaña, el farol del cumpleaños y el libro de cumbre también son fotos.

## Lo que muerde
- Los cuartos van sin el cielo pintado: el hueco es transparente. Una foto con fondo tapa el lago.
- `vista-lago.js` se importa al abrir, así que lleva su `modulepreload`.
- El respaldo sin 3D (la escena SVG, el Modo ambiental dibujado y el lente) se queda como está.
