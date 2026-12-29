# 805 · La parrilla de la tele

Qué se ve en la tele a cada hora. Cada diez minutos (a las :05, :15, :25…) el valle hace un programa de cuarenta segundos sin que la pantalla cambie de sitio; entre uno y otro sigue el valle de siempre, con su saldo, su letrero y sus paseos.

**El día entero, minuto a minuto:** [parrilla.html](../pulido-visual/tele-en-vivo/entrega-1/parrilla.html). La escribe `node docs/pulido-visual/tele-en-vivo/entrega-1/parrilla.mjs [AAAA-MM-DD]` con la misma cuenta que usa la tele, y un libro inventado.

- **Nada vuelve antes de dos horas** (doce turnos), y nunca van seguidos dos de la misma familia. Entre un recuerdo y otro pasa al menos una hora: aunque el día sea distinto, el gesto es el mismo, y hay quien tiene la tele puesta todo el día ([810](810-la-tele-todo-el-dia.md)).
- **Van repartidos.** Mientras no estén todos montados sale uno cada veinte minutos: a las :05 un recuerdo, a las :25 «Un rato con…» y a las :45 otro, y así no se juntan al empezar la hora
- **Sale del calendario y del libro.** A la misma hora, todas las teles ven lo mismo. No se guarda nada.
- **Primero lo que pide el rato**: la lluvia, la neblina, la fiesta. Después, lo que lleva más sin salir. Entre iguales decide la suerte del día, así que mañana el orden es otro.
- **«Hace un año»**: si hoy se cumple un aniversario del libro, sale tres veces, a las 8:15, a las 12:45 y a las 7:35 de la noche.
- **Hora fija**: el pueblo amanece a las 5:05 y se despide a las 10:55 de la noche.
- **Sin nada que poner, el valle tranquilo.** Un libro sin compras no tiene recuerdos, y no se inventan.
- **Una compra gana siempre.** Lo que se esté viendo le deja el sitio en cualquier segundo.
- **Con el 3D, el álbum ya no se abre solo a las 6:01**: tapaba el valle. A mano sigue igual, y sin 3D todo sigue como estaba.

## Dónde está
`app/static/tele-parrilla.js` (`PROGRAMAS`, `FIJOS`, `parrillaDelDia`, `turnoDeHora`), y la llama `tele-3d.js: turno`. Un programa nuevo se añade a `PROGRAMAS`; con `hecho: false` sale en la página y no en la tele. `tests/tele_parrilla.mjs` recorre un año entero con cuatro libros.
